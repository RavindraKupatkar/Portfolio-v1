/**
 * Accessibility regression check for the rules axe does NOT cover.
 *
 * axe-core does not test WCAG 2.5.8 (Target Size) by default, which is exactly
 * why 18px nav links and 19x19 social icons survived every earlier review. This
 * script pins the checks that caught them so they cannot silently come back.
 *
 * Covers:
 *   2.5.8  Target Size (Minimum)   — every control >= 24x24 CSS px
 *   2.4.11 Focus Not Obscured      — focus stays visible once scroll settles
 *   1.4.12 Text Spacing            — no clipping under user spacing overrides
 *   Layout — no horizontal overflow from 320px up
 *
 * Usage:  npm run build && npm run preview &   then   npm run verify:a11y
 *         (override the target with A11Y_URL=http://localhost:4173)
 */
import { chromium } from 'playwright'

const URL = process.env.A11Y_URL ?? 'http://localhost:4173'
const fails = []
const pass = (m) => console.log(`  ✓ ${m}`)
const fail = (m) => { console.log(`  ✗ ${m}`); fails.push(m) }
// Inconclusive, not wrong. Reported but does not fail the run — see the
// external-URL loop for why a third party's flakiness must not break a build.
const warn = (m) => console.log(`  ! ${m}`)

const browser = await chromium.launch({ args: ['--no-sandbox'] })

/**
 * Open the page and let it settle.
 *
 * NOT `waitUntil: 'networkidle'`. The hero streams a looping video from
 * CloudFront, so the network never goes idle and every goto in this file used
 * to sit until the 30s timeout and take the whole run down with it. `load` plus
 * a fixed settle is both faster and actually reachable.
 */
const open = async (page) => {
  await page.goto(URL, { waitUntil: 'load' })
  await page.waitForTimeout(600)
  return page
}

/* ---- 2.5.8 Target Size --------------------------------------------------- */
{
  console.log('\nWCAG 2.5.8 — Target Size (24x24)')
  const p = await (await browser.newContext({ viewport: { width: 390, height: 844 } })).newPage()
  await open(p)
  await p.evaluate(() =>
    document.querySelectorAll('.reveal,.reveal-stagger,.diagram').forEach((e) => e.setAttribute('data-inview', 'true'))
  )
  await p.waitForTimeout(700)
  const small = await p.evaluate(() => {
    const out = []
    for (const el of document.querySelectorAll('a,button,[role=button],input,select')) {
      if (el.classList.contains('sr-only')) continue
      const r = el.getBoundingClientRect()
      if (!r.width || !r.height) continue
      if (r.width < 24 || r.height < 24) {
        out.push(`${el.tagName} "${(el.getAttribute('aria-label') || el.textContent || '').trim().slice(0, 28)}" ${Math.round(r.width)}x${Math.round(r.height)}`)
      }
    }
    return out
  })
  small.length ? small.forEach(fail) : pass('all interactive targets >= 24x24')
}

/* ---- 2.4.11 Focus Not Obscured ------------------------------------------- */
{
  console.log('\nWCAG 2.4.11 — Focus Not Obscured')
  const p = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage()
  await open(p)
  const bad = []
  for (let i = 0; i < 26; i++) {
    await p.keyboard.press('Tab')
    // Smooth scrolling is on, so wait for scrollY to settle before measuring —
    // measuring mid-animation reports false failures.
    await p.evaluate(() => new Promise((res) => {
      let last = -1, same = 0
      const t = () => { const y = Math.round(scrollY)
        if (y === last) { if (++same > 4) return res() } else { same = 0; last = y }
        requestAnimationFrame(t) }
      requestAnimationFrame(t)
    }))
    const r = await p.evaluate(() => {
      const el = document.activeElement
      if (!el || el === document.body) return null
      const b = el.getBoundingClientRect()
      return b.bottom > 0 && b.top < innerHeight
        ? null
        : `${el.tagName} "${(el.getAttribute('aria-label') || el.textContent || '').trim().slice(0, 28)}"`
    })
    if (r) bad.push(r)
  }
  bad.length ? bad.forEach(fail) : pass('focus stayed visible across 26 tab stops')
}

/* ---- 1.4.12 Text Spacing ------------------------------------------------- */
{
  console.log('\nWCAG 1.4.12 — Text Spacing override')
  const p = await (await browser.newContext({ viewport: { width: 390, height: 844 } })).newPage()
  await open(p)
  await p.addStyleTag({ content: `*{line-height:1.5!important;letter-spacing:.12em!important;word-spacing:.16em!important}p{margin-bottom:2em!important}` })
  await p.waitForTimeout(800)
  const r = await p.evaluate(() => {
    const clipped = []
    for (const el of document.querySelectorAll('h1,h2,h3,p,li,figcaption')) {
      if (el.classList.contains('sr-only') || el.closest('.sr-only')) continue
      const cs = getComputedStyle(el)
      const hides = ['hidden', 'clip'].includes(cs.overflowY) || ['hidden', 'clip'].includes(cs.overflow)
      if (hides && el.scrollHeight > el.clientHeight + 2) clipped.push(`${el.tagName}.${String(el.className).slice(0, 30)}`)
    }
    return { overflowX: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1, clipped }
  })
  r.overflowX ? fail('horizontal overflow under text-spacing override') : pass('no horizontal overflow')
  r.clipped.length ? r.clipped.forEach((c) => fail(`text clipped: ${c}`)) : pass('no text clipped')
}

/* ---- Horizontal overflow sweep ------------------------------------------ */
{
  console.log('\nLayout — horizontal overflow sweep')
  for (const w of [320, 375, 390, 768, 1024, 1440, 2560]) {
    const p = await (await browser.newContext({ viewport: { width: w, height: 900 } })).newPage()
    await open(p)
    const over = await p.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1)
    over ? fail(`horizontal overflow at ${w}px`) : pass(`${w}px clean`)
  }
}

/* ---- Click reachability -------------------------------------------------- */
/*
  The check that would have caught the invisible fixed header.

  <header> was `fixed inset-x-0 top-0` with no `pointer-events: none`, so it
  spanned the full viewport width and swallowed every click in a 3.5rem band —
  silently, because it is transparent until it sticks. Nothing in an axe run or
  a target-size check sees that: the control is the right size, in the right
  place, perfectly visible, and simply not clickable.

  Hit-testing each control at its own centre is the only thing that catches it.

  Two distinct assertions, because they are not the same claim:

  A. The header must not intercept anywhere it is not actually drawn. This is
     the real defect — the bar spans the viewport, the nav inside it does not,
     so the gutters were transparent and still ate clicks.

  B. Controls that are NOT under the header band must be clickable. Content
     passing beneath a visible fixed header is normal and deliberately excluded;
     flagging that would just be complaining about the design.

  (B) is swept down the whole page rather than tested once at the top, because a
  control can only collide with an overlay after it has scrolled under one — and
  the Contact email pill, the control actually reported as broken, is not on
  screen at scroll 0 at all. Smooth scrolling is disabled first so each
  measurement lands at a settled position rather than mid-animation.
*/
{
  console.log('\nInteraction — every control is clickable at its own centre')
  for (const [w, h] of [[390, 844], [1440, 900]]) {
    const p = await (await browser.newContext({ viewport: { width: w, height: h } })).newPage()
    await open(p)
    await p.addStyleTag({ content: 'html{scroll-behavior:auto!important}' })
    await p.evaluate(() =>
      document.querySelectorAll('.reveal,.reveal-stagger,.diagram').forEach((e) => e.setAttribute('data-inview', 'true'))
    )
    await p.waitForTimeout(700)

    /* -- A. the header intercepts only where it is drawn -------------------- */
    const leaks = await p.evaluate(() => {
      const header = document.querySelector('header')
      const nav = header?.querySelector('nav')
      if (!header || !nav) return ['no <header>/<nav> found — update this check']

      const hb = header.getBoundingClientRect()
      const nb = nav.getBoundingClientRect()
      const y = hb.top + hb.height / 2
      const out = []

      for (let i = 0; i <= 40; i++) {
        const x = (innerWidth - 2) * (i / 40) + 1
        // Inside the nav's own box the header is genuinely painted; skip.
        if (x >= nb.left && x <= nb.right) continue

        const hit = document.elementFromPoint(x, y)
        if (hit && (hit === header || header.contains(hit))) {
          out.push(`header intercepts at x=${Math.round(x)} (outside the nav box) — transparent strip is eating clicks`)
          break
        }
      }
      return out
    })
    leaks.length ? leaks.forEach((l) => fail(`${w}px: ${l}`)) : pass(`${w}px — header intercepts only inside the nav`)

    /* -- B. controls clear of the header band are clickable ----------------- */
    const steps = await p.evaluate(() => Math.ceil(document.body.scrollHeight / innerHeight) + 1)
    const seen = new Set()
    const blocked = []

    for (let i = 0; i < steps; i++) {
      await p.evaluate((n) => scrollTo(0, n * innerHeight * 0.85), i)
      await p.waitForTimeout(350)

      const found = await p.evaluate(() => {
        const out = []
        const header = document.querySelector('header')
        const hb = header.getBoundingClientRect()

        for (const el of document.querySelectorAll('a,button,[role=button]')) {
          if (el.classList.contains('sr-only') || el.closest('.sr-only')) continue
          if (header.contains(el)) continue

          const r = el.getBoundingClientRect()
          if (!r.width || !r.height) continue
          // Judge only what is fully on screen — a control half off the bottom
          // edge legitimately has its centre outside the viewport.
          if (r.top < 0 || r.bottom > innerHeight) continue
          // Under the fixed header is a design decision, not a defect.
          if (r.top < hb.bottom) continue

          const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)
          if (!hit) continue
          // A descendant (icon, span) counts — the click still reaches the control.
          if (hit === el || el.contains(hit)) continue

          const name = (el.getAttribute('aria-label') || el.textContent || '').trim().slice(0, 32)
          out.push(`${el.tagName} "${name}" blocked by <${hit.tagName.toLowerCase()} class="${String(hit.className).slice(0, 40)}">`)
        }
        return out
      })

      for (const f of found) if (!seen.has(f)) { seen.add(f); blocked.push(f) }
    }

    blocked.length
      ? blocked.forEach((b) => fail(`${w}px: ${b}`))
      : pass(`${w}px — every control clear of the header is clickable across ${steps} scroll positions`)
  }
}

/* ---- Link integrity ------------------------------------------------------ */
{
  console.log('\nLinks — internal anchors resolve, external URLs are alive')
  const p = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage()
  await open(p)

  const { dead, external } = await p.evaluate(() => {
    const dead = []
    const external = new Set()
    for (const a of document.querySelectorAll('a[href]')) {
      const href = a.getAttribute('href')
      if (href.startsWith('#')) {
        if (!document.getElementById(href.slice(1))) dead.push(href)
      } else if (/^https?:/.test(href)) {
        external.add(href)
      }
    }
    return { dead, external: [...external] }
  })

  dead.length ? dead.forEach((d) => fail(`internal anchor has no target: ${d}`)) : pass('every #anchor resolves')

  // The resume PDF and the hero video are same-origin / referenced outside <a>,
  // so they are appended explicitly rather than scraped from the DOM.
  const assets = ['/Ravindra_Kupatkar_Agentic_AI_Engineer.pdf', '/og.png', '/site.webmanifest', '/apple-touch-icon.png']
  for (const path of assets) {
    // globalThis.URL — the module-level `URL` const shadows the constructor.
    const res = await p.request.get(new globalThis.URL(path, URL).href).catch(() => null)
    !res || !res.ok() ? fail(`asset missing: ${path} (${res?.status() ?? 'no response'})`) : pass(`asset ${path}`)
  }

  for (const url of external) {
    // LinkedIn answers 999 to anything that is not a browser session. Treating
    // that as a failure would make this check permanently red for no reason.
    if (/(^|\.)linkedin\.com/.test(new globalThis.URL(url).hostname)) {
      pass(`${url} (skipped — LinkedIn returns 999 to non-browser clients)`)
      continue
    }
    /*
      Two outcomes are treated very differently.

      A response that arrives and says 4xx/5xx is a broken link — that is the
      whole point of this check, and it fails the run.

      A transport timeout proves nothing. GitHub rate-limits repeated automated
      requests and starts hanging rather than answering, which made this check
      fail on URLs that curl resolves in under a second. Failing a build over
      someone else's throttling is worse than useless, so that path warns.
    */
    let res
    for (let attempt = 0; attempt < 3; attempt++) {
      if (attempt) await new Promise((r) => setTimeout(r, 1500 * attempt))
      res = await p.request.get(url, { maxRedirects: 5, timeout: 20000 }).catch((e) => e)
      if (!(res instanceof Error)) break
    }

    if (res instanceof Error) warn(`${url} — unreachable after 3 tries (${res.message.split('\n')[0].slice(0, 50)}) — not treated as a failure`)
    else if (res.status() >= 400) fail(`${url} — HTTP ${res.status()}`)
    else pass(`${url} — HTTP ${res.status()}`)
  }
}

/* ---- Content freshness --------------------------------------------------- */
/*
  Copy that counts or dates itself drifts the moment the data behind it moves.
  Both of these have already gone wrong once: the projects heading hardcoded
  "Five of them", and the timeline carried three simultaneous "Present" entries.
*/
{
  console.log('\nContent — self-referential copy still matches the data')
  const p = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage()
  await open(p)

  const r = await p.evaluate(() => {
    const WORDS = ['none', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten']
    const heading = document.querySelector('#projects h2')?.textContent ?? ''
    const claimed = heading.match(/\b(none|one|two|three|four|five|six|seven|eight|nine|ten)\s+of\s+them\b/i)
    const experience = document.querySelector('#experience')?.textContent ?? ''
    return {
      claimed: claimed ? WORDS.indexOf(claimed[1].toLowerCase()) : null,
      cards: document.querySelectorAll('#projects article').length,
      present: (experience.match(/Present/g) ?? []).length,
    }
  })

  if (r.claimed === null) fail('projects heading no longer states a count — update this check or the copy')
  else if (r.claimed !== r.cards) fail(`projects heading claims ${r.claimed} but ${r.cards} cards render`)
  else pass(`projects heading count matches ${r.cards} rendered cards`)

  r.present === 1
    ? pass('exactly one experience entry is marked Present')
    : fail(`${r.present} experience entries say "Present" — only the current role should`)
}

/* ---- Repairs: hero height, heading text, card opacity -------------------- */
for (const [width, height] of [[844, 390], [932, 430], [640, 360], [720, 450]]) {
  console.log(`\nHero — visible on the first screen at ${width}x${height}`)
  const p = await (await browser.newContext({ viewport: { width, height } })).newPage()
  await open(p)
  const bad = await p.evaluate(() => {
    const card = document.querySelector('.hero-card').getBoundingClientRect()
    const els = [...document.querySelectorAll('#top h1, #top p.measure, #top a')]
    const boxes = els.map((e) => e.getBoundingClientRect())
    const hit = (a, b) => a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1
    const out = card.height > 0 ? [] : ['hero card has height 0']
    boxes.forEach((a, i) => {
      if (a.top < card.top || a.bottom > Math.min(card.bottom, innerHeight)) out.push(`${els[i].tagName} is off the first screen`)
      if (boxes.slice(i + 1).some((b) => hit(a, b))) out.push(`${els[i].tagName} overlaps another hero element`)
    })
    return out
  })
  bad.length ? bad.forEach(fail) : pass('name, sentence and buttons visible without overlap')
}
{
  console.log('\nContent — heading text is stated once, with real spaces')
  const p = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage()
  await open(p)
  const flat = (s) => s.replace(/\s+/g, ' ').trim()
  // Accessible name, as Chromium computes it.
  const names = []
  for (const h of await p.locator('h1,h2').all()) {
    const quoted = (await h.ariaSnapshot()).match(/"(?:[^"\\]|\\.)*"/)
    names.push(quoted ? JSON.parse(quoted[0]) : '')
  }
  const hydrated = await p.locator('h1,h2').allTextContents()
  const prerendered = await p.evaluate(async () => {
    const html = await (await fetch('/')).text()
    return [...new DOMParser().parseFromString(html, 'text/html').querySelectorAll('h1,h2')].map((h) => h.textContent)
  })
  for (const [label, texts] of [['prerendered', prerendered], ['hydrated', hydrated]]) {
    const wrong = names.filter((n, i) => flat(texts[i] ?? '') !== n)
    wrong.length || texts.length !== names.length
      ? wrong.forEach((n) => fail(`${label} heading text differs from "${n}"`))
      : pass(`${label}: ${names.length} headings match`)
  }
}
{
  console.log('\nProjects — a card is fully opaque while being read')
  for (const [w, h] of [[390, 844], [1440, 900]]) {
    const p = await (await browser.newContext({ viewport: { width: w, height: h } })).newPage()
    await open(p)
    await p.addStyleTag({ content: 'html{scroll-behavior:auto!important}.reveal{transition:none!important}' })
    const faded = []
    for (const [i, card] of (await p.locator('#projects article').all()).entries()) {
      await card.evaluate((el) => el.scrollIntoView({ block: 'center' }))
      await p.waitForFunction((el) => el.closest('.reveal').dataset.inview, await card.elementHandle())
      const opacity = await card.evaluate((el) => {
        let o = 1
        for (let e = el; e; e = e.parentElement) o *= Number(getComputedStyle(e).opacity)
        return o
      })
      if (opacity < 0.99) faded.push(`card ${i + 1} opacity ${opacity.toFixed(2)}`)
    }
    faded.length ? faded.forEach((f) => fail(`${w}px: ${f}`)) : pass(`${w}px — every card at opacity 1`)
  }
}

await browser.close()

console.log('')
if (fails.length) {
  console.error(`✗ verify-a11y: ${fails.length} failure(s)`)
  process.exit(1)
}
console.log('✓ verify-a11y: all checks passed')
