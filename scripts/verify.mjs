/**
 * Is the built page fit to publish?
 *
 *   npm run build && npx vite preview     then     npm run verify
 *   (another address: A11Y_URL=http://localhost:4173)
 *
 * Every task holds at most one page at a time, so LANES is also the number of open pages.
 */
import { readFileSync } from 'node:fs'
import { chromium, firefox, webkit } from 'playwright'
import sharp from 'sharp'

const BASE = new URL(process.env.A11Y_URL ?? 'http://localhost:4173').href
const LANES = 4
const MAX_FIRST_LOAD = 300 * 1024
const SECTIONS = ['top', 'evaluate', 'samples', 'map', 'projects', 'where', 'skills', 'contact']
// addresses shared before the page was reordered
const OLD = ['#rhb', '#cortexiq', '#work', '#rhb-pass', '#rhb-684', '#rhb-team']
const CASES = ['shut', 'open', 'shut', 'open'] // the gate for each demo customer, in page order
const csp = JSON.parse(readFileSync(new URL('../firebase.json', import.meta.url))).hosting.headers
  .flatMap((h) => h.headers).find((h) => h.key === 'Content-Security-Policy').value

const SPACING = '*{line-height:1.5!important;letter-spacing:.12em!important;word-spacing:.16em!important}p{margin-bottom:2em!important}'

const tasks = []
const task = (name, fn, engine = chromium) => tasks.push({ name, fn, engine })

/* ---- helpers ------------------------------------------------------------- */

const seen = () => { try { sessionStorage.setItem('crewSeen', '1') } catch { /* blocked */ } }

// a selector that matches nothing throws, so no check can pass by finding nothing
const helpers = () => {
  window.all = (s, root = document) => {
    const found = [...root.querySelectorAll(s)]
    if (!found.length) throw new Error(`nothing matches ${s}`)
    return found
  }
  window.one = (s, root) => window.all(s, root)[0]
}

const state = (page) => page.evaluate(() => {
  const vis = (s) => one(s).checkVisibility({ visibilityProperty: true })
  const video = one('#top video')
  return {
    opening: document.documentElement.classList.contains('opening'),
    actors: document.querySelectorAll('.stage .actor').length,
    left: document.querySelectorAll('.stage > *, .letters > *, .drawn .wipe').length,
    crew: all('.mate').every((m) => getComputedStyle(m).visibility === 'visible'),
    name: getComputedStyle(one('#top h1')).color !== 'rgba(0, 0, 0, 0)',
    skip: vis('.skip'),
    replay: vis('.replay'),
    pause: vis('.motion-btn'),
    focus: document.activeElement?.className || document.activeElement?.tagName,
    film: { on: video.classList.contains('on'), paused: video.paused },
  }
})
const finished = (s) => !s.opening && s.left === 0 && s.crew && s.name
const started = (page) => page.waitForSelector('.stage .actor', { state: 'attached' })
const ended = (page, timeout = 20000) =>
  page.waitForFunction(() => !document.documentElement.classList.contains('opening') && !document.querySelector('.stage > *, .letters > *'), null, { timeout })
const filmShown = (page) =>
  page.waitForFunction(() => {
    const v = one('#top video')
    return v.classList.contains('on') && !v.paused && getComputedStyle(v).opacity === '1'
  })
const frames = (page) => page.evaluate(() => all('.stage > .sp, .letters > *').map((e) => e.style.transform).join())

// body clips sideways overflow, so scrollWidth alone never shows it
const sideways = (page) => page.evaluate(() => {
  const out = all('a, button, summary, input, label, h1, h2, h3, h4, p, li, img, figure, .demo')
    .filter((e) => {
      if (e.closest('dialog, .skip-link, .sr-only')) return false
      const r = e.getBoundingClientRect()
      return r.width > 1 && e.checkVisibility({ visibilityProperty: true }) && (r.right > innerWidth + 1 || r.left < -1)
    })
    .map((e) => `${e.tagName}.${e.getAttribute('class')} "${e.textContent.trim().slice(0, 24)}"`)
  if (document.documentElement.scrollWidth > innerWidth + 1) out.push('the page scrolls sideways')
  return out.slice(0, 4)
})

/* Every piece of visible text: its colour, size and boxes in page coordinates. */
const texts = (page) => page.evaluate(() => {
  const ctx = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true })
  const rgba = (colour) => {
    ctx.clearRect(0, 0, 1, 1)
    ctx.fillStyle = colour
    ctx.fillRect(0, 0, 1, 1)
    return [...ctx.getImageData(0, 0, 1, 1).data]
  }
  const found = []
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
  for (let node; (node = walk.nextNode());) {
    const el = node.parentElement
    // .asleep holds the decorative z z z
    if (!node.textContent.trim() || el.closest('.sr-only, .skip-link, .asleep, script, noscript, dialog:not([open])')) continue
    // on a wide screen the CortexIQ way list is for screen readers only, the drawn map shows it
    if (el.closest('#cortexiq .way') && innerWidth >= 960) continue
    if (!el.checkVisibility({ visibilityProperty: true, opacityProperty: true })) continue
    const style = getComputedStyle(el)
    const svg = el.ownerSVGElement
    const range = document.createRange()
    range.selectNodeContents(node)
    const rects = [...range.getClientRects()]
      .map((r) => ({ x: r.left + scrollX, y: r.top + scrollY, w: r.width, h: r.height }))
      .filter((r) => r.w > 2 && r.h > 2 && r.x + r.w > 0 && r.y >= 0)
    if (!rects.length) continue
    const colour = rgba(svg ? style.fill : style.color)
    // an outlined, see-through name is drawn by its stroke
    if (!colour[3]) continue
    for (let e = el; e; e = e.parentElement) colour[3] *= Number(getComputedStyle(e).opacity)
    const size = parseFloat(style.fontSize) * (svg ? el.getScreenCTM().a : 1)
    const large = size >= 24 || (size >= 18.66 && Number(style.fontWeight) >= 700)
    // what is under the letters on paper: white, unless a box insists on printing its colour
    let paper = [255, 255, 255]
    for (let e = el; e; e = e.parentElement) {
      const s = getComputedStyle(e)
      if (s.printColorAdjust === 'exact' && rgba(s.backgroundColor)[3] === 255) {
        paper = rgba(s.backgroundColor)
        break
      }
    }
    found.push({ text: node.textContent.trim().slice(0, 30), colour, paper, halo: style.textShadow !== 'none', need: large ? 3 : 4.5, rects })
  }
  if (!found.length) throw new Error('no visible text found')
  return found
})

const lum = (r, g, b) => [r, g, b]
  .map((v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
  .reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0)
const ratio = ([r, g, b, a], bg) => {
  const k = a / 255
  const [x, y] = [lum(r * k + bg[0] * (1 - k), g * k + bg[1] * (1 - k), b * k + bg[2] * (1 - k)), lum(...bg)].sort((m, n) => n - m)
  return (x + 0.05) / (y + 0.05)
}

/*
  Photographs the page with its letters and without them. The pixels that differ are the letters, so
  what is measured is what lies under them. Text with a shadow is read the way the eye reads it (WCAG
  counts a halo): against the pixels 2px around each letter. The worst 2% are dropped, counted over
  all the letter pixels of one piece of text.
  Not measured: tooltips, the menu, the solid header and the moving film.
*/
async function contrast(page) {
  await page.evaluate(() => document.querySelectorAll('details').forEach((d) => (d.open = true)))
  await page.evaluate(() => document.fonts.ready)
  // a stuck bar is photographed over text that scrolls out from under it
  await page.evaluate(() => document.querySelectorAll('#cortexiq .bar').forEach((e) => (e.style.position = 'static')))
  const found = await texts(page)
  const shoot = async () => sharp(await page.screenshot({ fullPage: true }), { limitInputPixels: false }).raw().toBuffer({ resolveWithObject: true })
  const inked = await shoot()
  // not addStyleTag: it never returns when JavaScript is off
  await page.evaluate(() => document.head.appendChild(Object.assign(document.createElement('style'), {
    textContent: '*, *::before, *::after { -webkit-text-fill-color: transparent !important; -webkit-text-stroke: 0 !important; text-decoration-color: transparent !important; transition: none !important } svg text { fill: transparent !important }',
  })).sheet)
  const { data, info } = await shoot()
  const at = (px, py) => (py * info.width + px) * info.channels
  const isLetter = (i) => Math.abs(data[i] - inked.data[i]) + Math.abs(data[i + 1] - inked.data[i + 1]) + Math.abs(data[i + 2] - inked.data[i + 2]) > 8
  const around = [[-2, 0], [2, 0], [0, -2], [0, 2]]
  const low = []
  for (const { text, colour, need, halo, rects } of found) {
    const ratios = []
    for (const { x, y, w, h } of rects)
      for (let py = Math.max(2, Math.ceil(y)); py < Math.min(info.height - 2, y + h); py++)
        for (let px = Math.max(2, Math.ceil(x)); px < Math.min(info.width - 2, x + w); px++) {
          if (!isLetter(at(px, py))) continue
          const under = halo ? around.map(([dx, dy]) => at(px + dx, py + dy)).filter((i) => !isLetter(i)) : [at(px, py)]
          const source = halo ? inked.data : data
          for (const i of under) ratios.push(ratio(colour, [source[i], source[i + 1], source[i + 2]]))
        }
    const worst = ratios.sort((a, b) => a - b)[Math.floor(ratios.length * 0.02)]
    if (worst === undefined) low.push(`"${text}" cannot be seen at all`)
    else if (worst < need) low.push(`"${text}" ${worst.toFixed(2)}:1, needs ${need}`)
  }
  return { count: found.length, low }
}

/* ---- the opening --------------------------------------------------------- */

task('Opening: plays once, then Skip, Replay, Escape', async ({ open, ok }) => {
  const page = await open()
  await started(page)
  ok((await state(page)).skip, 'Skip is offered while it plays')
  await ended(page)
  await filmShown(page)
  const s = await state(page)
  ok(finished(s) && !s.skip && s.replay && s.pause, 'plays once and finishes, film showing', JSON.stringify(s))
  await page.reload()
  await page.waitForSelector('.replay:visible')
  await page.evaluate(helpers)
  const again = await state(page)
  ok(finished(again) && !again.actors && !again.skip, 'does not play again in the same session')

  await page.click('.replay')
  await started(page)
  ok((await state(page)).opening, 'Replay plays it again')
  await page.click('.skip')
  const skipped = await state(page)
  ok(finished(skipped) && !skipped.skip && skipped.focus === 'replay', 'Skip ends it and focus goes to Replay', skipped.focus)
  await page.click('.replay')
  await started(page)
  await page.keyboard.press('Escape')
  ok(finished(await state(page)), 'Escape ends it')
  await page.click('.replay')
  await ended(page)
  await filmShown(page)
  ok(finished(await state(page)), 'film is visible again after a full Replay')
})

task('Opening: each letter is typed, the wrong one is corrected', async ({ open, ok }) => {
  const page = await open({
    init: () => {
      // what the name says, read from the letters that have come to rest on the heading
      window.read = []
      const look = () => {
        requestAnimationFrame(look)
        const h = document.querySelector('#top h1')?.getBoundingClientRect()
        if (!h) return
        const text = [...document.querySelectorAll('.letters .ltr:not(.fly)')]
          .filter((e) => e.style.opacity !== '0')
          .map((e) => ({ c: e.textContent, r: e.getBoundingClientRect() }))
          .filter(({ r }) => r.top + r.height / 2 > h.top && r.top + r.height / 2 < h.bottom)
          .sort((a, b) => (Math.abs(a.r.top - b.r.top) > a.r.height / 2 ? a.r.top - b.r.top : a.r.left - b.r.left))
          .map(({ c }) => c)
          .join('')
        if (text && window.read.at(-1) !== text) window.read.push(text)
      }
      requestAnimationFrame(look)
    },
  })
  await ended(page, 20000)
  const read = await page.evaluate(() => window.read)
  const typed = Array.from('RavindraKupatka', (_, i) => 'RavindraKupatka'.slice(0, i + 1))
  const missed = typed.filter((part) => !read.includes(part))
  ok(!missed.length, 'the name is typed one letter at a time', missed.slice(0, 4).join(' '))
  const wrong = read.indexOf('RavindraKupatkaz')
  ok(wrong >= 0, 'the wrong letter lands in the name first', read.slice(-4).join(' '))
  ok(wrong >= 0 && read.at(-1) === 'RavindraKupatkar', 'at the end of typing the name reads "Ravindra Kupatkar"', read.at(-1))
})

task('Opening on a phone: full keyboard, the crew pushes the last letter, texts come last', async ({ open, ok }) => {
  const page = await open({
    width: 390,
    height: 844,
    init: () => {
      window.seen = { rest: null, pushers: 0, early: 0, sampled: 0 }
      const look = () => {
        requestAnimationFrame(look)
        const keys = [...document.querySelectorAll('.kb .key')]
        if (!keys.length) return
        const letters = keys.filter((k) => /^[A-Z]$/.test(k.textContent))
        window.seen.rest ??= {
          letters: new Set(letters.map((k) => k.textContent)).size,
          colours: new Set(letters.map((k) => getComputedStyle(k).backgroundColor)).size,
        }
        const actors = [...document.querySelectorAll('.stage .actor')].filter((e) => e.style.display !== 'none').map((e) => e.getBoundingClientRect())
        const heavy = [...document.querySelectorAll('.ltr.fly')].find((e) => e.textContent === 'r' && e.style.opacity !== '0' && e.getBoundingClientRect().width > e.offsetWidth * 1.2)
        if (heavy) {
          const r = heavy.getBoundingClientRect()
          window.seen.pushers = Math.max(window.seen.pushers, actors.filter((a) => a.left > r.left && Math.abs(a.top - r.bottom) < 90).length)
        }
        // once a text shows, every figure left has to be on its seat
        if (Number(document.querySelector('#top .actions').style.opacity) > 0.05) {
          window.seen.sampled++
          const seats = [...document.querySelectorAll('#top .mate')].map((m) => m.getBoundingClientRect())
          window.seen.early = Math.max(window.seen.early, actors.filter((a) => !seats.some((m) => Math.hypot(a.left - m.left, a.top - m.top) < 40)).length)
        }
      }
      requestAnimationFrame(look)
    },
  })
  await ended(page, 20000)
  const r = await page.evaluate(() => window.seen)
  ok(r.rest?.letters === 26, 'all 26 letters are on the keyboard', String(r.rest?.letters))
  ok(r.rest?.colours === 1, 'no key stands out before it is pressed', String(r.rest?.colours))
  ok(r.pushers >= 8, 'the crew pushes the last letter', `${r.pushers} behind it`)
  ok(r.sampled > 0 && r.early === 0, 'no figure is still on its way when the texts appear', `${r.early} of ${r.sampled} frames`)
})

task('Opening: a double press on Replay plays it', async ({ open, ok }) => {
  const page = await open({ init: seen })
  await page.dblclick('.replay')
  await page.waitForTimeout(300)
  ok((await state(page)).opening, 'still playing after the second press')
})

task('Opening: the window gets shorter while the name is typed', async ({ open, ok }) => {
  const page = await open()
  // letters that have come to rest
  const typed = () => page.locator('.letters .ltr:not(.fly):visible').count()
  await page.waitForFunction(() => document.querySelectorAll('.letters .ltr:not(.fly)').length && [...document.querySelectorAll('.letters .ltr:not(.fly)')].filter((e) => e.style.opacity !== '0').length >= 5, null, { timeout: 20000 })
  await page.setViewportSize({ width: 1440, height: 620 })
  await page.waitForTimeout(150)
  const off = await page.evaluate(() => {
    const h = one('#top h1').getBoundingClientRect()
    const slack = parseFloat(getComputedStyle(one('#top .namewrap')).fontSize) * 0.2
    return all('.letters .ltr:not(.fly)')
      .filter((e) => e.style.opacity !== '0')
      .map((e) => [e.textContent, e.getBoundingClientRect()])
      .filter(([, r]) => { const x = r.left + r.width / 2, y = r.top + r.height / 2; return x < h.left - slack || x > h.right + slack || y < h.top - slack || y > h.bottom + slack })
      .map(([c]) => c)
      .join('')
  })
  ok((await state(page)).opening && (await typed()) > 0 && !off, 'the typed letters stay on the name', off)
})

const sentences = (page) => page.evaluate(() => all('#top .proofs span').every((e) => e.checkVisibility({ opacityProperty: true })) && ![...(CSS.highlights.get('untyped') ?? [])].some((r) => !r.collapsed))
for (const [width, height, during] of [[390, 844, true], [844, 390, false], [320, 256, false]])
  task(`Sentences: visible after ${during ? 'scrolling away mid-opening' : 'the opening'} at ${width}x${height}`, async ({ open, ok }) => {
    const page = await open({ width, height })
    await started(page)
    if (during) await page.waitForTimeout(1200)
    else await ended(page, 20000)
    // mid-opening: past the whole first screen; after it: down to the words (at 400% zoom the list is taller than the screen)
    await page.evaluate((past) => scrollTo({ top: past ? one('#top .stage').offsetHeight + 2 : one('#top .proofs').getBoundingClientRect().top + scrollY, behavior: 'instant' }), during || height === 390)
    if (!during) {
      // while they are being said, not only once the typing has ended and released them
      await page.waitForTimeout(1200)
      ok(await page.evaluate(() => one('#top .proofs span').checkVisibility({ opacityProperty: true })), 'the first bubble is up a second later')
    }
    await page.waitForTimeout(during ? 800 : 4300)
    ok(await sentences(page), 'all four can be read')
  })

task('Opening: Pause and Play', async ({ open, ok }) => {
  const page = await open()
  await started(page)
  await page.waitForTimeout(1200)
  ok((await state(page)).opening, 'the opening is still running')
  await page.click('.motion-btn')
  const a = await frames(page)
  await page.waitForTimeout(500) // nothing must happen, so there is no event to wait for
  ok((await frames(page)) === a, 'Pause freezes the opening')
  await page.click('.motion-btn')
  await page.waitForFunction((was) => all('.stage > .sp, .letters > *').map((e) => e.style.transform).join() !== was, a)
  ok(true, 'Play resumes it')
  await page.click('.skip')
  await filmShown(page)
  await page.click('.motion-btn')
  const after = await page.evaluate(() => ({ film: one('#top video').paused, idle: getComputedStyle(one('.m-rav .armR')).animationPlayState }))
  ok(after.film && after.idle === 'paused', 'Pause stops the film and the gestures', JSON.stringify(after))
})

task('Opening: a tap where the hidden buttons are does nothing', async ({ open, ok }) => {
  const page = await open({ width: 390, height: 844 })
  await started(page)
  await page.waitForTimeout(1200)
  ok((await state(page)).opening, 'the opening is still running')
  for (const button of ['.actions .btn.go', '.actions .btn:not(.go)']) {
    const box = await page.locator(button).boundingBox()
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2)
  }
  await page.waitForTimeout(500) // nothing must happen, so there is no event to wait for
  ok((await state(page)).opening && !page.url().includes('#') && page.context().pages().length === 1, 'still playing, no jump, no resume tab', page.url())
})

task('Opening: a link reached by keyboard', async ({ open, ok }) => {
  const page = await open()
  await started(page)
  await page.focus('.actions .btn:not(.go)')
  ok(finished(await state(page)) && (await page.evaluate(() => getComputedStyle(one('#top .actions')).opacity)) === '1', 'ends the opening, so the link can be seen')
})

task('Opening: slow connection, the script arrives after 2.5 s', async ({ open, ok }) => {
  const page = await open({
    init: () => {
      window.late = false
      let gaveUp = false
      new MutationObserver(() => {
        const opening = document.documentElement?.classList.contains('opening')
        if (!opening && document.querySelector('#top')) gaveUp = true
        if (gaveUp && (opening || document.querySelector('.stage .actor'))) window.late = true
      }).observe(document, { subtree: true, childList: true, attributes: true, attributeFilter: ['class'] })
    },
    before: (page) => page.route('**/assets/*.js', async (route) => {
      await new Promise((r) => setTimeout(r, 2500))
      await route.continue()
    }),
    waitUntil: 'commit',
  })
  await page.waitForFunction(() => document.querySelector('#top') && !document.documentElement.classList.contains('opening'), null, { timeout: 4000 })
  ok((await page.locator('#top h1').isVisible()) && !(await page.locator('.replay').isVisible()), 'the finished page shows before the script')
  await page.waitForSelector('.replay:visible')
  await page.evaluate(helpers)
  await page.waitForTimeout(900) // longer than the script waits for the font before it starts
  ok(finished(await state(page)) && !(await page.evaluate(() => window.late)), 'the opening does not start late')
})

task('Opening: phone turned sideways', async ({ open, ok }) => {
  const page = await open({ width: 390, height: 844 })
  await started(page)
  await page.waitForTimeout(1500)
  ok((await state(page)).opening, 'the opening is still running')
  await page.setViewportSize({ width: 844, height: 390 })
  await ended(page, 2000)
  const s = await state(page)
  ok(finished(s) && !s.actors, 'jumps to the finished page, no character left over')
})

task('Opening: storage blocked', async ({ open, ok }) => {
  const page = await open({ init: () => Object.defineProperty(window, 'sessionStorage', { get() { throw new DOMException('blocked', 'SecurityError') } }) })
  await started(page)
  await ended(page)
  ok(finished(await state(page)), 'plays and finishes')
})

task('Opening: fonts blocked', async ({ open, ok }) => {
  const page = await open({ allow: /Failed to load resource|downloadable font/, before: (p) => p.route(/\.woff2?$/, (r) => r.abort()) })
  await started(page)
  await ended(page)
  ok(finished(await state(page)), 'the opening still ends on the finished page')
})

task('Opening: a #section link', async ({ open, ok }) => {
  const film = []
  const page = await open({ path: '#rhb', before: (p) => p.on('request', (r) => r.url().endsWith('.mp4') && film.push(r.url())) })
  await page.waitForSelector('.replay:not([hidden])', { state: 'attached' })
  await page.waitForTimeout(800) // the film would be requested by now
  const s = await state(page)
  ok(finished(s) && !s.actors && !s.skip, 'no opening')
  ok(!film.length, 'the film is not requested')
})

task('Opening: reduced motion', async ({ open, ok }) => {
  const film = []
  let page = await open({ motion: 'reduce', before: (p) => p.on('request', (r) => r.url().endsWith('.mp4') && film.push(r.url())) })
  await page.waitForSelector('.site-head.on') // React's effects have run, the opening's among them
  // the film would start from the observer's first report, which leaves nothing to wait for when it does nothing
  await page.waitForTimeout(800)
  const s = await state(page)
  ok(finished(s) && !s.actors && !s.skip && !s.replay && !s.pause && !film.length, 'from the start: finished page, no controls, no film')
  await page.context().close()

  page = await open()
  await started(page)
  await page.focus('.skip')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.waitForSelector('.skip', { state: 'hidden' })
  const on = await state(page)
  ok(finished(on) && !on.replay && !on.pause && !on.film.on, 'switched on mid-opening: it ends and the controls go')
  ok(on.focus === 'btn go', 'focus on Skip moves to "See the work"', on.focus)
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await filmShown(page)
  ok((await state(page)).replay, 'switched off again: controls and film return')
  for (const button of ['.replay']) {
    await page.focus(button)
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.waitForSelector(button, { state: 'hidden' })
    const now = await state(page)
    ok(now.focus === 'btn go' && !now.film.on, `focus on ${button} moves to "See the work", film gone`, now.focus)
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await page.waitForSelector(button)
  }
})

task('Opening: data saver', async ({ open, ok }) => {
  const film = []
  const page = await open({
    init: () => Object.defineProperty(navigator, 'connection', { get: () => ({ saveData: true }) }),
    before: (p) => p.on('request', (r) => r.url().endsWith('.mp4') && film.push(r.url())),
  })
  await started(page)
  await ended(page)
  ok(finished(await state(page)) && !film.length, 'plays, and the film is not requested')
})

task('Opening: error during a Replay pressed while paused', async ({ open, ok }) => {
  const page = await open({ init: seen, allow: /forced by verify/ })
  await page.click('.motion-btn')
  await page.evaluate(() => { document.createRange = () => { throw new Error('forced by verify') } })
  await page.click('.replay')
  const s = await state(page)
  const paused = await page.evaluate(() => [one('#top').classList.contains('paused'), one('.motion-btn').getAttribute('aria-pressed')])
  ok(finished(s) && s.replay, 'ends on the finished page')
  ok(!paused[0] && paused[1] === 'false', 'the page moves again, as the button says', String(paused))
})

task('First screen: crew tooltips', async ({ open, ok }) => {
  const page = await open({ init: seen })
  const mates = page.locator('.mate button')
  const count = await mates.count()
  const problems = []
  for (let i = 0; i < count; i++) {
    const button = mates.nth(i)
    const tip = button.locator('.tip')
    const name = await button.getAttribute('aria-label')
    const want = async (visible, when) => (await tip.isVisible()) === visible || problems.push(`${name.split('.')[0]}: tip ${visible ? 'missing' : 'still there'} ${when}`)
    await button.hover()
    await want(true, 'on hover')
    const [b, t] = [await button.boundingBox(), await tip.boundingBox()]
    if (b && t) {
      await page.mouse.move(b.x + b.width / 2, b.y - 3)
      await want(true, 'in the gap above the figure')
      await page.mouse.move(b.x + b.width / 2, t.y + t.height / 2)
      await want(true, 'with the pointer on it')
    }
    await page.keyboard.press('Escape')
    await want(false, 'after Escape (hover)')
    await page.mouse.move(2, 400)
    await button.hover()
    await want(true, 'on a second hover')
    await page.mouse.move(2, 400)
    await button.focus()
    await want(true, 'on focus')
    await page.keyboard.press('Escape')
    await want(false, 'after Escape (focus)')
    await button.blur()
  }
  ok(count === 5 && !problems.length, `${count} tooltips: reachable with the pointer, closed by Escape`, problems.join('; '))
})

const TAGLINE = 'You say “something with AI”. I hear an agentic system in production.'
task('First screen: the tagline shows after the opening, "See the work" stays in view', async ({ open, ok }) => {
  const page = await open({ width: 390, height: 844 })
  await started(page)
  ok(await page.evaluate(() => getComputedStyle(one('#top .tagline')).opacity === '0' && getComputedStyle(one('#top .team')).opacity === '0'), 'hidden while the name is typed')
  await page.keyboard.press('Escape')
  for (const [width, height] of [[320, 568], [390, 844], [667, 375], [768, 1024], [1100, 640], [1440, 900]]) {
    await page.setViewportSize({ width, height })
    const r = await page.evaluate(() => {
      scrollTo(0, 0)
      const line = one('#top .tagline')
      const size = (s) => parseFloat(getComputedStyle(one(s)).fontSize)
      return {
        text: line.textContent,
        shown: ['.tagline', '.team'].every((s) => one(`#top ${s}`).checkVisibility({ opacityProperty: true })),
        lead: size('#top .tagline') >= size('#top .role') && size('#top .tagline') > size('#top .say'),
        see: Math.round(one('#top .btn.go').getBoundingClientRect().bottom),
      }
    })
    ok(r.text === TAGLINE && r.shown && r.lead, `the tagline leads at ${width}x${height}`, JSON.stringify(r))
    ok(r.see <= height, `"See the work" in the first screen at ${width}x${height}`, `ends at ${r.see}`)
  }
})

// both sides of the width and height where the words move beside the name, and the widest squeeze (1320)
task('First screen: the four words touch nothing', async ({ open, ok }) => {
  const page = await open({ init: seen })
  const sizes = [[320, 568], [320, 640], [568, 320], [667, 375], [374, 700], [390, 844], [600, 900], [768, 1024], [844, 390], [1024, 768], [1099, 900], [1100, 640], [1100, 900], [1280, 720], [1320, 1000], [1440, 900], [1920, 1080]]
  // last, with the text spacing a reader may set (WCAG 1.4.12)
  for (const [width, height, spaced] of [...sizes, [1440, 900, true], [1100, 640, true]]) {
    await page.setViewportSize({ width, height })
    if (spaced) await page.addStyleTag({ content: SPACING })
    const { sound, hit, hidden } = await page.evaluate(() => {
      scrollTo(0, 0) // a new size or style can move the scroll position
      const head = one('.site-head').getBoundingClientRect().bottom
      const hidden = [...all('#top h1'), ...['rav', 'judge', 'thief', 'monitor', 'gate'].flatMap((m) => all(`#top .m-${m} svg > *`))]
        .filter((e) => { const r = e.getBoundingClientRect(); return r.height && r.top < head })
        .map((e) => e.closest('.mate, h1').getAttribute('class') ?? 'name')
      const parts = [...all('#top .proofs b'), ...all('#top .proofs span'), ...all('#top .proofs svg')]
      const words = parts.map((e) => e.getBoundingClientRect())
      const tips = all('#top .tip')
      tips.forEach((t) => (t.style.display = 'block'))
      // a paragraph's box is as wide as its column, so the lines of text are measured instead
      const boxes = (e) => {
        if (e.tagName !== 'P') return [e.getBoundingClientRect()]
        const range = document.createRange()
        range.selectNodeContents(e)
        return [...range.getClientRects()]
      }
      // one selector each, so a renamed class fails here instead of dropping out
      const found = ['.role > span', '.tagline', '.say', '.team', '.where', '.actions .btn.go', '.actions .btn:not(.go)',
        '.m-rav svg > *', '.m-judge svg > *', '.m-thief svg > *', '.m-monitor svg > *', '.m-gate svg > *',
        '.tip', '.ctrl .skip', '.ctrl .replay']
        .flatMap((s) => all(`#top ${s}`))
        .filter((e) => boxes(e).some((r) => words.some((w) => r.width && r.left < w.right && r.right > w.left && r.top < w.bottom && r.bottom > w.top)))
      tips.forEach((t) => (t.style.display = ''))
      return {
        sound: parts.length === 12 && all('#top .proofs li').length === 4 && words.every((w) => w.width > 1 && w.height > 1),
        hidden: [...new Set(hidden)],
        hit: found.map((e) => e.closest('.mate, p, a, .ctrl').getAttribute('class')),
      }
    })
    const at = `${width}x${height}${spaced ? ' with text spacing' : ''}`
    ok(sound && !hit.length, at, sound ? [...new Set(hit)].join(', ') : 'not four words, each with a box')
    if (!spaced) ok(!hidden.length, `${at}: name and crew clear of the header`, hidden.join(', '))
  }
})

/* ---- the four sentences, and the one button -------------------------------- */

// how each bubble stands: whole, or how many letters are still to come
const bubbles = (page) => page.evaluate(() => ({
  state: one('#top .proofs').dataset.say ?? 'finished',
  shown: all('#top .proofs span, #top .proofs i').every((e) => e.checkVisibility({ opacityProperty: true })),
  untyped: [...(CSS.highlights.get('untyped') ?? [])].length,
}))
const whole = (b) => b.state === 'finished' && b.shown && !b.untyped

for (const [width, height] of [[390, 844], [1440, 900]])
  task(`Bubbles: said in turn after the opening at ${width}`, async ({ open, ok }) => {
    const page = await open({ width, height })
    const lines = await page.locator('#top .proofs span').allTextContents()
    await ended(page)
    await page.evaluate(() => {
      window.first = [0, 0, 0, 0]
      window.partly = false
      window.began = 0
      const look = () => {
        const list = one('#top .proofs')
        if (list.dataset.say === 'play') window.began ||= performance.now()
        all('span', list).forEach((e, i) => window.began && e.checkVisibility({ opacityProperty: true }) && (window.first[i] ||= performance.now()))
        for (const r of CSS.highlights.get('untyped') ?? []) {
          // past the first word, but not all of it: it is typing
          window.partly ||= r.startOffset > r.startContainer.data.indexOf(' ') && !r.collapsed
          if (r.startOffset === 0 && !r.collapsed && r.startContainer.parentElement.checkVisibility({ opacityProperty: true })) window.empty = true
        }
        if (window.began && !list.dataset.say) window.took = performance.now() - window.began
        else requestAnimationFrame(look)
      }
      look()
      one('#top .proofs').scrollIntoView({ block: 'center', behavior: 'instant' })
    })
    await page.waitForFunction(() => window.took, null, { timeout: 15000 })
    const r = await page.evaluate(() => ({ first: window.first, partly: window.partly, took: window.took, empty: !!window.empty }))
    ok(r.first.every((t, i) => t && (!i || t > r.first[i - 1] + 500)), 'one speaker after another', r.first.map((t) => Math.round(t - r.first[0])).join(' '))
    ok(r.partly, 'the sentences type out')
    ok(!r.empty, 'no bubble stands empty')
    ok(r.took < 4500, 'all said in about 4.5 s', `${Math.round(r.took)} ms`)
    ok(whole(await bubbles(page)) && String(await page.locator('#top .proofs span').allTextContents()) === String(lines), 'all four stay, each sentence whole')
  })

// a browser may hand one call several reports for one element, oldest first: here every "out of view" waits for the next one
const lateReports = () => {
  window.held = []
  window.together = []
  const Observer = window.IntersectionObserver
  window.IntersectionObserver = class extends Observer {
    constructor(report, options) {
      const waiting = []
      super((entries, observer) => {
        if (entries.every((e) => !e.isIntersecting && e.target.matches('.proofs, .stage'))) {
          window.held.push(...entries.map((e) => e.target))
          return void waiting.push(...entries)
        }
        if (waiting.length) window.together.push(entries[0].target)
        report([...waiting.splice(0), ...entries], observer)
      }, options)
    }
  }
}

task('Bubbles: two reports in one call, the newest one counts', async ({ open, ok }) => {
  const page = await open({ width: 390, height: 844, init: lateReports })
  await ended(page)
  await filmShown(page)
  const handed = (list, selector) => page.waitForFunction(([l, s]) => window[l].some((e) => e.matches(s)), [list, selector])
  await page.evaluate(() => one('#top .proofs').scrollIntoView({ block: 'center', behavior: 'instant' }))
  await handed('together', '.proofs')
  await page.waitForFunction(() => !one('#top .proofs').dataset.say).catch(() => {}) // judged below
  const said = await bubbles(page)
  ok(whole(said), 'the sentences are said', JSON.stringify(said))
  await page.evaluate(() => scrollTo({ top: document.body.scrollHeight, behavior: 'instant' }))
  await handed('held', '.stage')
  await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }))
  await handed('together', '.stage')
  ok(await page.evaluate(() => !one('#top video').paused), 'the film plays again on the first screen')
})

task('Bubbles: finished at once when the opening is not watched to the end', async ({ open, ok }) => {
  let page = await open({ init: seen })
  ok(whole(await bubbles(page)), 'returning visitor')
  await page.context().close()
  page = await open()
  await started(page)
  await page.click('.skip')
  ok(whole(await bubbles(page)), 'Skip')
  await page.click('.replay')
  await started(page)
  await page.emulateMedia({ media: 'print' })
  ok(await page.evaluate(() => all('#top .proofs span, #top .proofs i').every((e) => e.checkVisibility({ opacityProperty: true }))), 'print')
  await page.context().close()
  for (const [name, options] of [['reduced motion', { motion: 'reduce' }], ['no JavaScript', { js: false }]]) {
    page = await open(options)
    ok(whole(await bubbles(page)), name)
    await page.context().close()
  }
})

task('One Pause motion button for the whole page', async ({ open, ok }) => {
  const page = await open({ width: 320, height: 568, init: seen })
  await page.waitForSelector('.site-head.on')
  const named = await page.getByRole('button', { name: /pause motion|play motion/i }).count()
  ok(named === 1, 'one button', String(named))
  const head = await page.evaluate(() => ['.brand', '.motion-btn', '.menu-btn'].map((s) => one(`.site-head ${s}`).getBoundingClientRect().top))
  ok(Math.max(...head) - Math.min(...head) < 16, 'name, pause and menu on one line at 320', head.map(Math.round).join(' '))
  await filmShown(page)
  const covered = await page.evaluate(() => {
    const boxes = (s) => all(s).map((e) => e.getBoundingClientRect())
    const over = [...boxes('.site-head'), ...boxes('#top .ctrl button:not([hidden])')]
    return ['rav', 'judge', 'thief', 'monitor'].filter((m) => boxes(`.m-${m} svg > *`).some((r) => over.some((o) => r.height && r.left < o.right && r.right > o.left && r.top < o.bottom && r.bottom > o.top)))
  })
  ok(!covered.length, 'no seated crew behind a button at 320x568', covered.join(', '))
  await page.click('.motion-btn')
  ok(await page.evaluate(() => one('#top video').paused && one('#top').classList.contains('paused') && document.documentElement.classList.contains('still')), 'it stops the first screen and the rest')
  await page.setViewportSize({ width: 667, height: 375 })
  await page.evaluate(() => scrollTo(0, 0))
  const see = await page.evaluate(() => one('#top .btn.go').getBoundingClientRect().bottom)
  ok(see <= 375, '"See the work" fully visible at 667x375', String(Math.round(see)))
})

/* ---- demo and waits ------------------------------------------------------ */

const gateClass = (page) => page.evaluate(() => one('#rhb .box.gate').className.split(' ').pop())
const pick = (page, i) => page.locator('#rhb .pick input').nth(i).check()
const runChat = (page) => page.click('#rhb .runbar button')
const decided = (page) => page.waitForSelector('#rhb .box.gate:not(.wait)')

async function demoRun(page, i) {
  await pick(page, i)
  await runChat(page)
  await decided(page)
  return gateClass(page)
}

task('RHB demo: the four gates', async ({ open, ok }) => {
  const page = await open({ path: '#rhb', width: 390, height: 844 })
  const radios = await page.locator('#rhb .pick input').count()
  ok(radios === CASES.length, `${CASES.length} test customers`, String(radios))
  for (let i = 0; i < CASES.length; i++) {
    await pick(page, i)
    // the first customer is selected from the start and shows its finished chat
    if (i) ok((await gateClass(page)) === 'wait', `customer ${i + 1}: gate waits for the run`)
    const gate = await demoRun(page, i)
    ok(gate === CASES[i], `customer ${i + 1}: gate ${CASES[i]}`, gate)
  }
})

task('RHB demo: switching customer during a run', async ({ open, ok }) => {
  const page = await open({ path: '#rhb' })
  const chat = () => page.evaluate(() => all('#rhb .msg.said, #rhb .msg.reply').map((p) => p.lastChild.textContent))
  await pick(page, 0)
  const old = await chat()
  await runChat(page)
  await page.waitForSelector('#rhb .mark:not(.off)')
  await pick(page, 1)
  const status = await page.locator('#rhb [role=status]').textContent()
  await page.waitForTimeout(1500) // three steps of the cancelled run
  const now = await chat()
  const long = old.filter((line) => line.length > 20)
  ok(long.length && !long.some((line) => now.includes(line)), 'no line of the old chat is left')
  ok((await gateClass(page)) === 'wait' && (await page.locator('#rhb [role=status]').textContent()) === status, 'the old run does not move on')
  await runChat(page)
  await page.waitForSelector('#rhb .mark:not(.off)')
  const gate = await demoRun(page, 2)
  await page.waitForTimeout(1500)
  ok(gate === CASES[2] && (await gateClass(page)) === CASES[2], 'the result belongs to the customer now selected', gate)
})

task('RHB: the production loop without figures, then the two results', async ({ open, ok }) => {
  const page = await open({ path: '#rhb', init: seen })
  const { items, text, loop } = await page.evaluate(() => ({ items: all('#rhb-live li').length, text: one('#rhb-live').textContent, loop: one('#rhb-live .loop').textContent }))
  ok(items === 5, 'five stations', String(items))
  ok(['Hallucination rate', 'Success rate', 'Failure rate'].every((r) => text.includes(r)), 'the three rates are named')
  ok(!/[\d%]/.test(loop), 'no digit and no percent sign in the loop', loop.match(/[\d%]/)?.[0])
  ok(['Planted errors caught: 1,226 of 1,232', 'Clean test chats flagged by mistake: 7 of 1,071'].every((r) => text.includes(r)), 'the two development results are stated')
  ok(text.includes('Tested again in the harness'), 'the way back is labelled')
})

task('CortexIQ: the lines of the wide map leave the confidence checker', async ({ open, ok }) => {
  const page = await open({ width: 960, init: seen })
  for (const width of [960, 1440]) {
    await page.setViewportSize({ width, height: 900 })
    const off = await page.evaluate(() => {
      const box = one('#cortexiq .chart [data-box=confidence]').getBoundingClientRect()
      return all('#cortexiq .fork path').filter((p) => {
        // judge-confidence is drawn upwards, so it meets the box at its end
        const at = p.getPointAtLength(p.dataset.way === 'judge-confidence' ? p.getTotalLength() : 0).matrixTransform(p.getScreenCTM())
        return at.x < box.left + 12 || at.x > box.right - 12 // 12px: the rounded corner
      }).map((p) => p.dataset.way)
    })
    ok(!off.length, `every line starts on the box at ${width}`, off.join(', '))
  }
})

for (const width of [390, 1440])
  task(`Arrows between cards: the head is on the line at ${width}`, async ({ open, ok }) => {
    const page = await open({ width, init: seen })
    const off = await page.evaluate((wide) => all(':is(.method, .loop) li + li').map((li) => {
      const head = getComputedStyle(li, '::after')
      const line = getComputedStyle(li, '::before')
      // the middle of a pseudo-element across the way the arrow points
      const middle = (s) => parseFloat(wide ? s.top : s.left) + (s.boxSizing === 'border-box' ? parseFloat(wide ? s.height : s.width) : parseFloat(wide ? s.height : s.width) + 3) / 2
      const shaft = parseFloat(wide ? line.top : line.left) + 1.5
      return Math.abs(middle(head) - shaft)
    }).filter((d) => d > 0.2).length, width >= 900)
    ok(!off, 'every head is centred', `${off} off`)
  })

task('CortexIQ: the two waits', async ({ open, ok }) => {
  const page = await open({ path: '#cortexiq' })
  await page.waitForSelector('#cortexiq .play-btn:visible')
  await page.evaluate(() => {
    window.said = []
    const status = one('#cortexiq .waits + [role=status]')
    new MutationObserver(() => status.textContent.trim() && window.said.push(status.textContent)).observe(status, { subtree: true, childList: true, characterData: true })
  })
  await page.click('#cortexiq .play-btn')
  const replies = () => page.evaluate(() => all('#cortexiq .reply').map((p) => getComputedStyle(p).opacity))
  await page.waitForFunction(() => getComputedStyle(all('#cortexiq .reply')[1]).opacity === '1')
  const [long, short] = await replies()
  ok(long === '0' && short === '1' && !(await page.evaluate(() => window.said.length)), 'the short wait finishes first, with nothing announced yet')
  await page.waitForFunction(() => window.said.length)
  await page.waitForTimeout(500)
  const said = await page.evaluate(() => window.said.length)
  ok((await replies())[0] === '1' && said === 1, 'the status appears once, after the long wait', `${said} times`)
})

const WAY = 'you orchestrator safety intent confidence context precheck agent gate save reply'
const LOOP = WAY.replace('confidence context', 'confidence judge confidence followup')
for (const [width, height] of [[390, 844], [1440, 900]])
  task(`CortexIQ: follow both requests at ${width}`, async ({ open, ok }) => {
    const page = await open({ path: '#cortexiq', width, height, motion: 'reduce' })
    await page.waitForSelector('#cortexiq .follow .go:visible')
    const read = () => page.evaluate(() => ({
      passed: [...document.querySelectorAll('#cortexiq .way li.done')].map((e) => e.dataset.box).join(' '),
      answer: one('#cortexiq .answer').checkVisibility({ visibilityProperty: true }) ? one('#cortexiq .answer').textContent : '',
      said: one('#cortexiq .follow [role=status]').textContent,
      chart: one('#cortexiq .chart').checkVisibility(),
    }))
    const first = await read()
    ok(first.passed === WAY && first.chart === width >= 960, 'the clear way shows finished at the start', first.passed)
    for (const [i, way, reply] of [[1, LOOP, 'Which medicine do you mean?'], [0, WAY, 'Your refill is ready on Friday after 2 pm.']]) {
      await page.locator('#cortexiq .follow input').nth(i).check()
      const picked = await read()
      ok(!picked.passed && !picked.answer, `request ${i + 1}: nothing passed before the run`, picked.passed)
      await page.click('#cortexiq .follow .go')
      await page.waitForSelector('#cortexiq .answer:not(.wait)')
      const r = await read()
      ok(r.passed === way && r.answer.includes(reply) && r.said.includes(reply), `request ${i + 1}: Run takes its way and answers`, `${r.passed} | ${r.said}`)
    }
    const next = () => page.click('#cortexiq .follow button:has-text("Next step")')
    await page.locator('#cortexiq .follow input').nth(1).check()
    for (let i = 0; i < 5; i++) await next()
    await page.waitForTimeout(400) // a step must not move on by itself
    const r = await read()
    ok(r.passed === 'you orchestrator safety intent' && r.said.startsWith('Not sure'), 'Next step goes one box at a time', `${r.passed} | ${r.said}`)
    const out = await sideways(page)
    ok(!out.length, 'no overflow', out.join(', '))
  })

const runPage = async (open) => {
  const page = await open({ path: '#cortexiq', width: 390, height: 844, init: seen })
  await page.waitForSelector('#cortexiq .follow .go:visible')
  return page
}
const walking = (page) => page.waitForSelector('#cortexiq .way li[data-box="orchestrator"][data-now]', { state: 'attached' })
const here = (page) => page.evaluate(() => ({ y: Math.round(scrollY), box: one('#cortexiq .way li[data-now]').dataset.box }))

task('CortexIQ: a run lets go of the page once the visitor scrolls', async ({ open, ok }) => {
  const page = await runPage(open)
  for (const [name, scroll] of [
    ['wheel', () => page.mouse.wheel(0, -900)],
    ['scroll key', () => page.keyboard.press('PageUp')],
    ['touch', () => page.evaluate(() => { dispatchEvent(new Event('touchmove')); scrollBy({ top: -900, behavior: 'instant' }) })],
  ]) {
    await page.click('#cortexiq .follow .go')
    await walking(page)
    await page.waitForTimeout(400) // the following scroll of this step has to settle
    await scroll()
    await page.waitForTimeout(700)
    const before = await here(page)
    await page.waitForTimeout(2400) // two more steps
    const after = await here(page)
    ok(after.box !== before.box && after.y === before.y, `${name}: the run goes on, the page stays`, `${before.box} at ${before.y}, ${after.box} at ${after.y}`)
  }
})

task('CortexIQ: Pause motion ends a run, and Run obeys it', async ({ open, ok }) => {
  const page = await runPage(open)
  const answered = () => page.waitForSelector('#cortexiq .answer:not(.wait)', { timeout: 1500 }).then(() => true, () => false)
  await page.click('#cortexiq .follow .go')
  await walking(page)
  await page.click('.motion-btn')
  ok(await answered(), 'paused during a run: it jumps to the end')
  await page.locator('#cortexiq .follow input').nth(1).check()
  await page.click('#cortexiq .follow .go')
  ok(await answered(), 'Run while paused: the finished route at once')
})

task('CortexIQ: the line to the next box is drawn and goes away', async ({ open, ok }) => {
  for (const [width, height] of [[390, 844], [1440, 900]]) {
    const page = await open({ path: '#cortexiq', width, height, init: seen })
    await page.waitForSelector('#cortexiq .follow .go:visible')
    const next = () => page.click('#cortexiq .follow button:has-text("Next step")')
    await next() // from the finished route back to the first box
    await next()
    const drawn = await page.locator('.fx-way').count()
    ok(drawn === 1, `${width}: one line is drawn`, String(drawn))
    ok(await page.waitForSelector('.fx-way', { state: 'detached', timeout: 3000 }).then(() => true, () => false), `${width}: and it goes away`)
    await page.context().close()
  }
})

/* ---- without JavaScript, and on paper ------------------------------------ */

for (const [width, height] of [[390, 844], [1440, 900]])
  task(`JavaScript off at ${width}`, async ({ open, ok }) => {
    const page = await open({ width, height, js: false })
    const r = await page.evaluate((ids) => {
      const shown = (e) => e.checkVisibility({ visibilityProperty: true, opacityProperty: true })
      return {
        missing: ids.filter((id) => !document.getElementById(id) || !shown(document.getElementById(id))),
        // the crew buttons show their tooltip on focus, so they do work
        dead: [...document.querySelectorAll('button, input, select')].filter((e) => shown(e) && !e.closest('.mate')).map((e) => `${e.tagName} "${(e.textContent || e.type).trim().slice(0, 20)}"`),
        unfinished: [
          ...[...all('#rhb .demo *')].filter((e) => e.classList.contains('off')).map((e) => `demo part hidden: ${e.tagName}`),
          ...[...all('#cortexiq .reply')].filter((e) => !shown(e)).map(() => 'CortexIQ reply hidden'),
          ...(one('#rhb .box.gate').classList.contains('wait') ? ['gate still waiting'] : []),
          ...(document.documentElement.classList.contains('opening') || getComputedStyle(one('#top h1')).color === 'rgba(0, 0, 0, 0)' ? ['first screen unfinished'] : []),
        ],
      }
    }, SECTIONS)
    ok(!r.missing.length, 'every section shows', r.missing.join(', '))
    ok(!r.dead.length, 'no control that does nothing', r.dead.join(', '))
    ok(!r.unfinished.length, 'every section is in its finished state', r.unfinished.slice(0, 4).join(', '))
  })

task('Print', async ({ open, ok }) => {
  const page = await open({ init: seen })
  await page.emulateMedia({ media: 'print' })
  const blank = await page.evaluate((ids) => ids.filter((id) => {
    const s = document.getElementById(id)
    return !s || !s.checkVisibility() || s.offsetHeight < 80 || s.innerText.trim().length < 40
  }), SECTIONS)
  ok(!blank.length, 'all sections present, none blank', blank.join(', '))
  // backgrounds are not printed, so every letter has to read on white paper
  const pale = (await texts(page)).filter((t) => ratio(t.colour, t.paper) < t.need).map((t) => `"${t.text}" ${ratio(t.colour, t.paper).toFixed(2)}`)
  ok(!pale.length, 'dark on light', [...new Set(pale)].slice(0, 6).join(', '))
})

/* ---- contrast, layout, controls ------------------------------------------ */

for (const [width, height, js] of [[390, 844, true], [1440, 900, true], [320, 640, false], [1440, 900, false]])
  task(`Contrast at ${width}${js ? '' : ' without JavaScript'}`, async ({ open, ok }) => {
    // reduced motion: the finished page over the still picture
    const page = await open({ width, height, js, motion: 'reduce' })
    const { count, low } = await contrast(page)
    ok(!low.length, `${count} pieces of text at 4.5:1 (large 3:1)`, low.slice(0, 8).join(', '))
  })

task('Layout: no sideways overflow from 320 to 1920', async ({ open, ok }) => {
  const page = await open({ init: seen })
  for (const width of [320, 375, 390, 640, 641, 768, 844, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: width === 844 ? 390 : 900 })
    const out = await sideways(page)
    ok(!out.length, `${width}px`, out.join(', '))
  }
})

task('Layout: text spacing set by the reader (WCAG 1.4.12)', async ({ open, ok }) => {
  const page = await open({ width: 390, height: 844, init: seen })
  await page.addStyleTag({ content: SPACING })
  const out = await sideways(page)
  ok(!out.length, 'no sideways overflow', out.join(', '))
  const clipped = await page.evaluate(() => all('h1, h2, h3, h4, p, li, figcaption, button, summary, a')
    .filter((e) => !e.closest('.sr-only') && e.checkVisibility())
    .filter((e) => /hidden|clip/.test(getComputedStyle(e).overflow) && (e.scrollHeight > e.clientHeight + 2 || e.scrollWidth > e.clientWidth + 2))
    .map((e) => `${e.tagName}.${e.getAttribute('class')}`))
  ok(!clipped.length, 'no text clipped', clipped.join(', '))
})

for (const [width, height] of [[320, 640], [390, 844]])
  task(`Target size at ${width} (WCAG 2.5.8)`, async ({ open, ok }) => {
    const page = await open({ width, height, init: seen })
    await page.click('.menu-btn')
    const inMenu = await page.evaluate(() => all('dialog a, dialog button').map((e) => e.getBoundingClientRect()).filter((r) => r.width < 24 || r.height < 24).length)
    await page.keyboard.press('Escape')
    ok(!inMenu, 'every control in the menu is at least 24x24')
    const small = await page.evaluate(() => all('a, button, summary, input, select')
      .map((e) => (e.type === 'radio' ? e.closest('label') : e))
      .filter((e) => e.checkVisibility({ visibilityProperty: true }) && !e.closest('dialog'))
      .map((e) => [e, e.getBoundingClientRect()])
      .filter(([, r]) => r.width < 24 || r.height < 24)
      .map(([e, r]) => `${e.tagName} "${(e.getAttribute('aria-label') || e.textContent).trim().slice(0, 24)}" ${Math.round(r.width)}x${Math.round(r.height)}`))
    ok(!small.length, 'every control is at least 24x24', small.join(', '))
  })

for (const [width, height] of [[390, 844], [844, 390], [1440, 900]])
  task(`Every control can be clicked at ${width}x${height}`, async ({ open, ok }) => {
    const page = await open({ width, height, init: seen })
    await page.evaluate(() => document.querySelectorAll('details').forEach((d) => (d.open = true)))
    await page.addStyleTag({ content: 'html { scroll-behavior: auto !important }' })
    const blocked = await page.evaluate(async () => {
      const controls = all('a, button, summary, input').filter((e) => !e.closest('.site-head, dialog, .skip-link, .sr-only'))
      const bad = new Set()
      const checked = new Set()
      for (let y = 0; y <= document.documentElement.scrollHeight; y += innerHeight * 0.5) {
        scrollTo(0, y)
        await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))
        const under = one('.site-head').getBoundingClientRect().bottom
        for (const e of controls) {
          const r = e.getBoundingClientRect()
          // only what is fully on screen; once scrolled, passing under the header is expected
          if (!r.width || !r.height || r.top < (y ? Math.max(0, under) : 0) || r.bottom > innerHeight || !e.checkVisibility({ visibilityProperty: true })) continue
          checked.add(e)
          const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)
          if (hit !== e && !e.contains(hit) && !e.closest('label')?.contains(hit))
            bad.add(`${e.tagName} "${(e.getAttribute('aria-label') || e.textContent).trim().slice(0, 24)}" under ${hit?.tagName}.${hit?.getAttribute('class')}`)
        }
      }
      for (const e of controls) if (e.checkVisibility({ visibilityProperty: true }) && !checked.has(e)) bad.add(`${e.tagName} "${e.textContent.trim().slice(0, 24)}" never fully on screen`)
      return { bad: [...bad].slice(0, 6), count: checked.size }
    })
    ok(!blocked.bad.length, `${blocked.count} controls clear of anything on top of them`, blocked.bad.join(', '))
    const header = await page.evaluate(() => {
      scrollTo(0, 0)
      const shown = all('.site-head a, .site-head button').filter((e) => !e.closest('dialog') && e.checkVisibility({ visibilityProperty: true }))
      const bad = shown.filter((e) => {
        const r = e.getBoundingClientRect()
        return !e.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2))
      })
      return { count: shown.length, bad: bad.map((e) => e.textContent.trim()) }
    })
    ok(header.count && !header.bad.length, `${header.count} header controls not covered`, header.bad.join(', '))
  })

for (const [width, height] of [[390, 844], [1440, 900]])
  task(`Keyboard focus at ${width} (WCAG 2.4.7 and 2.4.11)`, async ({ open, ok }) => {
    const page = await open({ width, height, init: seen })
    await page.addStyleTag({ content: 'html { scroll-behavior: auto !important }' })
    // every visible control has to be a stop; a radio group is one
    const expected = await page.evaluate(() => new Set(all('a[href], button, input, select, textarea, summary, [tabindex]:not([tabindex="-1"])')
      .filter((e) => !e.disabled && e.checkVisibility({ visibilityProperty: true }))
      .map((e) => (e.type === 'radio' ? e.name : e))).size)
    const bad = []
    let stops = 0
    while (stops < 200) {
      await page.keyboard.press('Tab')
      const r = await page.evaluate(() => {
        const e = document.activeElement
        if (!e || e === document.body || e.dataset.tabbed) return null
        e.dataset.tabbed = '1'
        const shape = e.type === 'radio' ? e.closest('label') : e
        const box = shape.getBoundingClientRect()
        const hit = document.elementFromPoint(box.left + box.width / 2, box.top + Math.min(box.height / 2, 12))
        const problems = []
        if (box.bottom <= 0 || box.top >= innerHeight) problems.push('off screen')
        else if (!shape.contains(hit)) problems.push('covered')
        if (getComputedStyle(shape).outlineStyle === 'none' && getComputedStyle(e).outlineStyle === 'none') problems.push('no focus ring')
        return problems.length ? `${e.tagName} "${(e.getAttribute('aria-label') || shape.textContent).trim().slice(0, 24)}" ${problems}` : ''
      })
      if (r === null) break
      stops++
      if (r) bad.push(r)
    }
    ok(stops === expected && !bad.length, `focus visible across ${stops} of ${expected} tab stops`, bad.slice(0, 6).join(', '))
  })

task('Headings are stated once, with real spaces', async ({ open, ok }) => {
  const page = await open({ init: seen })
  const flat = (s) => s.replace(/\s+/g, ' ').trim()
  const names = []
  for (const h of await page.locator('h1, h2').all()) {
    const quoted = (await h.ariaSnapshot()).match(/"(?:[^"\\]|\\.)*"/)
    names.push(quoted ? JSON.parse(quoted[0]) : '')
  }
  const hydrated = await page.locator('h1, h2').allTextContents()
  const prerendered = await page.evaluate(async () => [...new DOMParser().parseFromString(await (await fetch('/')).text(), 'text/html').querySelectorAll('h1, h2')].map((h) => h.textContent))
  for (const [label, found] of [['prerendered', prerendered], ['hydrated', hydrated]]) {
    const wrong = names.filter((n, i) => flat(found[i] ?? '') !== n)
    ok(names.length >= SECTIONS.length && found.length === names.length && !wrong.length, `${label}: ${names.length} headings match what is read out`, wrong.join(', '))
  }
})

task('Headings step down one level at a time', async ({ open, ok }) => {
  const page = await open({ init: seen })
  const jumps = await page.evaluate(() => {
    let last = 0
    return all('h1, h2, h3, h4, h5, h6').filter((h) => {
      const level = Number(h.tagName[1])
      const jump = level > last + 1
      last = level
      return jump
    }).map((h) => `${h.tagName} "${h.textContent.trim().slice(0, 30)}"`)
  })
  ok(!jumps.length, 'no heading level is skipped', jumps.join(', '))
})

/* ---- motion -------------------------------------------------------------- */

// what is not in its finished state
const unfinished = (page) => page.evaluate(() => {
  const out = all('[data-crew]').filter((e) => e.checkVisibility() && !e.closest('.quiet') && getComputedStyle(e).opacity !== '1').map(() => 'a crew member unseen')
  if (document.querySelector('.fx-layer, .fx-dot, .fx-way, .typing')) out.push('a copy left over the page')
  for (const e of all('#evaluate .figs .track i, .mk i')) if (getComputedStyle(e).transform !== 'none') out.push('a bar or marker not full')
  for (const e of all('#evaluate .dots i')) if (getComputedStyle(e).opacity !== '1') out.push('a dot unseen')
  for (const e of all('#evaluate li, #rhb-live .loop', one('#evaluate'))) if (getComputedStyle(e, '::before').clipPath !== 'none') out.push('an arrow not drawn')
  return [...new Set(out)]
})
const playing = (page) => page.evaluate(() => [...document.querySelectorAll('[data-fx], .fx-layer')].length)
// walks down the page a screen part at a time, as a wheel does
const wheel = (page, until) => page.evaluate(async (until) => {
  for (let y = scrollY; y <= document.querySelector(until).getBoundingClientRect().top + scrollY - innerHeight * 0.55; y += 120) {
    scrollTo({ top: y, behavior: 'instant' })
    await new Promise((r) => setTimeout(r, 30))
  }
}, until)

for (const [label, options] of [['reduced motion', { motion: 'reduce' }], ['no JavaScript', { js: false }]])
  task(`Motion: finished state with ${label}`, async ({ open, ok }) => {
    const page = await open(options)
    if (options.js !== false) await wheel(page, '#contact')
    const left = await unfinished(page)
    ok(!left.length, 'everything stands finished', left.join(', '))
    ok(!(await page.locator('.motion-btn').isVisible()), 'no Pause motion button, nothing moves')
  })

for (const [width, height] of [[390, 844], [1440, 900]])
  task(`Motion: plays on scrolling, moves no layout, ends finished at ${width}`, async ({ open, ok }) => {
    const page = await open({
      width, height, init: () => {
        sessionStorage.setItem('crewSeen', '1')
        window.shift = 0
        new PerformanceObserver((l) => l.getEntries().forEach((e) => (window.shift += e.value))).observe({ type: 'layout-shift', buffered: true })
        window.played = new Set()
        new MutationObserver((list) => list.forEach((m) => m.target.dataset.fx === 'play' && window.played.add(m.target)))
          .observe(document, { subtree: true, attributes: true, attributeFilter: ['data-fx'] })
      },
    })
    await page.waitForSelector('html.motion')
    await page.evaluate(() => (window.shift = 0))
    await wheel(page, '.site-foot')
    await page.evaluate(() => scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }))
    await page.waitForTimeout(2800)
    const r = await page.evaluate(() => ({ shift: window.shift, played: window.played.size }))
    ok(r.played > 20, `${r.played} elements played`)
    ok(r.shift < 0.001, 'no layout shift', String(r.shift))
    ok(!(await playing(page)), 'nothing is left playing')
  })

for (const [width, height] of [[390, 844], [1440, 900]])
  task(`Motion: a figure with a third showing is complete at ${width}`, async ({ open, ok }) => {
    const page = await open({ width, height, init: seen })
    await page.waitForSelector('html.motion')
    for (const [name, selector] of [
      ['crew member of the third method card', '#evaluate .method li:nth-child(3) svg[data-crew]'],
      ['pass-rate bar', '#rhb-pass .bar:last-of-type'],
      ['dots', '#evaluate .dots'],
      ['first result', '.large .results li'],
    ]) {
      // the scroll stops with 30% of it above the foot of the screen
      await page.evaluate((s) => {
        const r = one(s).getBoundingClientRect()
        scrollTo({ top: r.top + scrollY - innerHeight + r.height * 0.3, behavior: 'instant' })
      }, selector)
      await page.waitForTimeout(3200)
      const left = await page.evaluate((s) => {
        const e = one(s)
        if (e.dataset.fx) return e.dataset.fx
        const parts = [e, ...e.querySelectorAll('i')]
        return parts.every((p) => getComputedStyle(p).opacity === '1' && (!p.closest('.track') || getComputedStyle(p).transform === 'none')) ? '' : 'a part unseen'
      }, selector)
      ok(!left, name, left)
    }
  })

task('Header: solid as soon as the page scrolls under it', async ({ open, ok }) => {
  const page = await open({ width: 390, height: 844, init: seen })
  await page.waitForSelector('.site-head.on')
  ok(!(await page.locator('.site-head.solid').count()), 'clear over the sky at the top')
  await page.evaluate(() => scrollTo({ top: 40, behavior: 'instant' }))
  ok(await page.waitForSelector('.site-head.solid', { timeout: 2000 }).then(() => true, () => false), 'its background after 40px')
})

task('Motion: a jump by link lands on the finished state', async ({ open, ok }) => {
  const page = await open({ init: seen })
  await page.click('.site-head nav a[href="#projects"]')
  await page.waitForFunction(() => Math.abs(one('#projects').getBoundingClientRect().top - 56) < 4)
  ok(!(await playing(page)), 'nothing waits or plays after the jump')
})

task('Motion: Pause stops everything and stays after a reload', async ({ open, ok }) => {
  const page = await open({ init: seen })
  await wheel(page, '#rhb-pass')
  await page.waitForSelector('[data-fx=play]', { state: 'attached' })
  await page.click('.motion-btn')
  const running = () => page.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running' && !a.effect.target.closest('#top, .site-head')).length)
  ok((await page.getAttribute('.motion-btn', 'aria-pressed')) === 'true' && !(await playing(page)) && !(await running()), 'pressed: running effects end, nothing animates')
  const left = await unfinished(page)
  ok(!left.length, 'everything stands finished', left.join(', '))
  await page.reload()
  await page.waitForSelector('.motion-btn[aria-pressed=true]')
  await page.evaluate(helpers)
  await wheel(page, '#contact')
  ok(!(await playing(page)) && !(await running()), 'still paused after a reload')
  await page.click('.motion-btn')
  ok((await page.getAttribute('.motion-btn', 'aria-pressed')) === 'false' && (await page.locator('html.motion').count()) === 1, 'pressed again: motion is back')
})

task('Motion: a heading reads as plain text while its keys press', async ({ open, ok }) => {
  const page = await open({ init: seen })
  await wheel(page, '#where h2')
  await page.waitForSelector('#where h2.typing')
  const name = await page.locator('#where h2').ariaSnapshot()
  ok(name.includes('"Where the work happened"') && (await page.locator('#where h2').textContent()) === 'Where the work happened', 'plain name and text', name)
})

/* ---- links, files, weight ------------------------------------------------ */

for (const [width, height] of [[390, 844], [1440, 900]])
  task(`In-page links at ${width}`, async ({ open, ok }) => {
    const page = await open({ width, height, motion: 'reduce' })
    await page.waitForSelector('.site-head.on')
    const links = await page.evaluate((old) => [...new Set([...all('a[href^="#"]').map((a) => a.getAttribute('href')), ...old])], OLD)
    const bad = []
    for (const href of links) {
      const r = await page.evaluate((href) => {
        const target = document.getElementById(href.slice(1))
        if (!target) return 'has no target'
        if (!target.checkVisibility({ visibilityProperty: true, opacityProperty: true }) || !target.offsetHeight) return 'target does not show'
        history.replaceState(null, '', location.pathname)
        scrollTo(0, 0)
        location.hash = href
        const top = Math.round(target.getBoundingClientRect().top)
        const atEnd = scrollY >= document.documentElement.scrollHeight - innerHeight - 1
        return Math.abs(top - 56) <= 2 || (href === '#top' && scrollY === 0) || (atEnd && top >= 54) ? '' : `lands ${top}px from the top`
      }, href)
      if (r) bad.push(`${href} ${r}`)
    }
    ok(!bad.length, `${links.length} links land under the 56px header`, bad.join(', '))
    const skip = await page.getAttribute('.skip-link', 'href')
    ok(skip === '#evaluate', 'Skip to content goes to the first section after the opening', skip)
  })

task('External links answer', async ({ open, ok, warn }) => {
  const page = await open({ motion: 'reduce' })
  const urls = await page.evaluate(() => [...new Set(all('a[href^="http"]').map((a) => a.href))])
  // LinkedIn answers 999 to anything that is not a browser session; no check may reach GoatCounter
  const countable = urls.filter((url) => !/(^|\.)(linkedin|goatcounter)\.com$/.test(new URL(url).hostname))
  if (!countable.length) ok(false, 'no external link to check')
  for (const url of countable) {
    const get = () => page.request.get(url, { timeout: 8000 }).catch((e) => e)
    let res = await get()
    if (res instanceof Error) res = await get()
    // a timeout proves nothing: GitHub slows down repeated automated requests
    if (res instanceof Error) warn(`${url} unreachable, not counted`)
    else ok(res.status() < 400, url, `HTTP ${res.status()}`)
  }
})

task('Files', async ({ open, ok }) => {
  const page = await open({ motion: 'reduce' })
  const home = await (await page.request.get(BASE)).text()
  // LinkedIn keeps one copy of the picture per address, so the address carries a version
  const shared = [...home.matchAll(/="(?:og|twitter):image" content="([^"]*)"/g)].map((m) => m[1])
  ok(shared.length === 2 && shared[0] === shared[1] && /\/og\.png\?v=\d+$/.test(shared[0]), 'both share tags name one versioned picture', shared.join(' '))
  // a missing file may be answered with the home page, so the type has to match as well
  for (const [path, type] of [
    ['Ravindra_Kupatkar_Agentic_AI_Engineer.pdf', 'application/pdf'],
    [shared[0]?.replace(LIVE, '') ?? 'og.png', 'image/png'],
    ['favicon.svg', 'image/svg+xml'],
    ['apple-touch-icon.png', 'image/png'],
    ['icon-192.png', 'image/png'],
    ['icon-512.png', 'image/png'],
    ['icon-maskable-512.png', 'image/png'],
    ['site.webmanifest', 'application/manifest+json'],
    ['robots.txt', 'text/plain'],
    ['sitemap.xml', 'xml'],
    ['media/still.jpg', 'image/jpeg'],
    ['media/clouds.mp4', 'video/mp4'],
    ['404.html', 'text/html'],
  ]) {
    const res = await page.request.get(new URL(path, BASE).href)
    const got = res.headers()['content-type'] ?? 'no type'
    const isHome = path === '404.html' && (await res.text()) === home
    ok(res.ok() && got.includes(type) && !isHome, path, isHome ? 'the server answered with the home page' : `HTTP ${res.status()} ${got}`)
  }
})

for (const [width, height] of [[390, 844], [1440, 900]])
  task(`First load before the film at ${width}`, async ({ open, ok }) => {
    let total = 0
    let atFilm = 0
    const page = await open({
      width, height, csp: false,
      before: async (page) => {
        const cdp = await page.context().newCDPSession(page)
        await cdp.send('Network.enable')
        const films = new Set()
        cdp.on('Network.requestWillBeSent', (e) => {
          if (!e.request.url.endsWith('.mp4')) return
          films.add(e.requestId)
          atFilm ||= total
        })
        cdp.on('Network.loadingFinished', (e) => films.has(e.requestId) || (total += e.encodedDataLength))
      },
    })
    await page.waitForFunction(() => one('#top video').getAttribute('src'), null, { timeout: 20000 })
    await page.waitForTimeout(200)
    ok(atFilm > 0 && atFilm <= MAX_FIRST_LOAD, `at most 300 KB on the wire: ${(atFilm / 1024).toFixed(1)} KB`)
  })

/* ---- visit counting ------------------------------------------------------ */

const LIVE = 'https://ravindra-portfolio-v1.web.app/'
const COUNTER = 'https://ravindra-portfolio-09.goatcounter.com/count'
const PIXEL = Buffer.from('R0lGODlhAQABAAAAACw=', 'base64')

// The published host name, answered by the preview server: nothing reaches the live site or GoatCounter
async function counted(open, { webdriver = false, base = LIVE, block = false } = {}) {
  const sent = []
  const errors = []
  const page = await open({
    base, motion: 'reduce', csp: false, allow: block ? /Failed to load resource/ : undefined,
    init: `Object.defineProperty(Navigator.prototype, 'webdriver', { get: () => ${webdriver} })
      // links must be counted without leaving the page or opening a tab
      for (const type of ['click', 'auxclick']) addEventListener(type, (e) => e.target.closest('a') && e.preventDefault(), true)`,
    before: async (page) => {
      page.on('pageerror', (e) => errors.push(String(e)))
      await page.context().route((u) => u.href.startsWith(LIVE) || u.href === BASE, async (route) => {
        const { pathname, search, href } = new URL(route.request().url())
        const response = await route.fetch(href.startsWith(LIVE) ? { url: new URL(pathname.slice(1) + search, BASE).href } : {})
        await route.fulfill({ response, headers: { ...response.headers(), 'content-security-policy': csp } })
      })
      await page.context().route(/goatcounter\.com/, (route) => {
        sent.push(new URL(route.request().url()))
        return block ? route.abort() : route.fulfill({ contentType: 'image/gif', body: PIXEL })
      })
    },
  })
  await page.waitForSelector('.follow .go:visible') // hydrated
  return { page, sent, errors }
}

async function useEverything(page) {
  await page.click('#top .actions .btn:not(.go)', { button: 'middle' })
  for (const control of ['#top .actions .btn:not(.go)', '#contact li a:has-text("Resume")', '#contact .mail a', '#contact a.main',
    '#rhb .runbar button', '#rhb .runbar button', '#cortexiq .follow .go', '#cortexiq .follow button:has-text("Next step")'])
    await page.click(control)
  await page.waitForTimeout(500) // a request too many has to have time to show
}

task('Visits: one page view, each event once, only the documented parameters', async ({ open, ok }) => {
  const { page, sent } = await counted(open)
  await page.waitForTimeout(500)
  ok(sent.length === 1, 'one page view after load', String(sent.length))
  await page.locator('#cortexiq .follow input').nth(1).check()
  ok(sent.length === 1, 'other controls send nothing', String(sent.length))
  await useEverything(page)
  const paths = sent.map((u) => u.searchParams.get('p'))
  ok(String(paths) === '/,resume,email,harness-demo,cortexiq-demo', 'each event once', String(paths))
  ok(sent.every((u) => u.origin + u.pathname === COUNTER), 'all to the counter address')
  const [view, ...events] = sent.map((u) => Object.fromEntries(u.searchParams))
  ok(view && String(Object.keys(view).sort()) === 'p,q,r,rnd,s,t' && view.t === (await page.title()) && view.r === '' && view.q === '' && view.s === '1440,900,1', 'page view parameters', JSON.stringify(view))
  ok(events.length === 4 && events.every((e) => String(Object.keys(e).sort()) === 'e,p,rnd' && e.e === 'true'), 'event parameters', JSON.stringify(events))
  const cookies = await page.context().cookies()
  ok(!cookies.length, 'no cookie', JSON.stringify(cookies))
})

for (const [name, options] of [['on localhost', { base: BASE }], ['in an automated browser', { webdriver: true }]])
  task(`Visits: nothing is sent ${name}`, async ({ open, ok }) => {
    const { page, sent } = await counted(open, options)
    await useEverything(page)
    ok(!sent.length, 'no request', sent.join(' '))
  })

task('Visits: GoatCounter blocked', async ({ open, ok }) => {
  const { page, sent, errors } = await counted(open, { block: true })
  await useEverything(page)
  ok(sent.length === 5 && !errors.length, 'no error on the page', `${sent.length} requests, ${errors.join(' | ')}`)
  ok(await page.waitForSelector('#rhb .box.gate:not(.wait)').then(() => true, () => false), 'the demo still runs')
})

/* ---- the short set in the other engines ---------------------------------- */

for (const engine of [firefox, webkit])
  task(`${engine.name()}: load, opening, demo, overflow`, async ({ open, ok }) => {
    const page = await open()
    await started(page)
    await ended(page, 45000 /* headless WebKit draws this page slowly */)
    ok(finished(await state(page)), 'loads, and the opening finishes')
    const gate = await demoRun(page, 0)
    ok(gate === CASES[0], 'one demo run', gate)
    for (const [width, height] of [[390, 844], [1440, 900]]) {
      await page.setViewportSize({ width, height })
      const out = await sideways(page)
      ok(!out.length, `no overflow at ${width}`, out.join(', '))
    }
  }, engine)

/* ---- run ----------------------------------------------------------------- */

if (!(await fetch(BASE).then((r) => r.ok, () => false))) {
  console.error(`verify: nothing answers at ${BASE}`)
  process.exit(1)
}

const browsers = new Map()
const launch = (engine) => {
  if (!browsers.has(engine)) browsers.set(engine, engine.launch())
  return browsers.get(engine)
}

let passed = 0
let failed = 0
let skipped = 0

async function run({ name, fn, engine }) {
  const began = Date.now()
  const lines = []
  const errors = []
  const contexts = []
  const ok = (pass, label, info = '') => {
    pass ? passed++ : failed++
    lines.push(pass ? `  ok    ${label}` : `  FAIL  ${label}${info && `: ${info}`}`)
  }
  const warn = (message) => lines.push(`  warn  ${message}`)
  let allowed

  async function open({ base = BASE, path = '', width = 1440, height = 900, js = true, motion = 'no-preference', init, before, waitUntil = 'load', allow, csp: withCsp = true } = {}) {
    allowed = allow
    const context = await (await launch(engine)).newContext({ viewport: { width, height }, javaScriptEnabled: js, reducedMotion: motion })
    contexts.push(context)
    context.setDefaultTimeout(8000)
    // no check may count a visit; the visit tasks put their own catcher in front of this
    await context.route(/goatcounter\.com/, (route) => route.abort())
    const page = await context.newPage()
    page.on('console', (m) => ['error', 'warning'].includes(m.type()) && errors.push(m.text()))
    page.on('pageerror', (e) => errors.push(String(e)))
    // the preview server sends no headers of its own, so add the published security policy
    if (withCsp) await page.route((u) => u.pathname === '/', async (route) => {
      const response = await route.fetch()
      await route.fulfill({ response, headers: { ...response.headers(), 'content-security-policy': csp } })
    })
    if (init) await page.addInitScript(init)
    await before?.(page)
    await page.goto(base + path, { waitUntil })
    if (init === seen) await page.waitForSelector('.replay:visible')
    if (waitUntil !== 'commit') await page.evaluate(helpers)
    return page
  }

  try {
    await launch(engine)
  } catch (error) {
    // only a browser that was never downloaded may be skipped, and never in CI
    if (!process.env.CI && /Executable doesn't exist/.test(error.message)) {
      skipped++
      console.log(`\n${name}\n  SKIPPED: ${engine.name()} is not installed (npx playwright install ${engine.name()})`)
      return
    }
    ok(false, `${engine.name()} starts`, error.message.split('\n')[0])
    console.log(`\n${name}\n${lines.join('\n')}`)
    return
  }
  try {
    await fn({ open, ok, warn })
    if (!lines.length) ok(false, 'the task checked nothing')
  } catch (error) {
    ok(false, 'stopped', error.message.split('\n').slice(0, 2).join(' '))
  }
  const unexpected = errors.filter((e) => !allowed?.test(e))
  if (unexpected.length) ok(false, 'no console errors or warnings', [...new Set(unexpected)].slice(0, 3).join(' | '))
  await Promise.all(contexts.map((c) => c.close()))
  console.log(`\n${name} (${((Date.now() - began) / 1000).toFixed(1)} s)\n${lines.join('\n')}`)
}

const began = Date.now()
const queue = [...tasks]
await Promise.all(Array.from({ length: LANES }, async () => {
  while (queue.length) await run(queue.shift())
}))
for (const browser of browsers.values()) await browser.then((b) => b.close(), () => {})

console.log(`\nverify: ${passed} passed, ${failed} failed, ${skipped} skipped, ${((Date.now() - began) / 1000).toFixed(0)} s`)
process.exit(failed ? 1 : 0)
