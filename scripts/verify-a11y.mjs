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

const browser = await chromium.launch({ args: ['--no-sandbox'] })

/* ---- 2.5.8 Target Size --------------------------------------------------- */
{
  console.log('\nWCAG 2.5.8 — Target Size (24x24)')
  const p = await (await browser.newContext({ viewport: { width: 390, height: 844 } })).newPage()
  await p.goto(URL, { waitUntil: 'networkidle' })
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
  await p.goto(URL, { waitUntil: 'networkidle' })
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
  await p.goto(URL, { waitUntil: 'networkidle' })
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
    await p.goto(URL, { waitUntil: 'networkidle' })
    const over = await p.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1)
    over ? fail(`horizontal overflow at ${w}px`) : pass(`${w}px clean`)
  }
}

await browser.close()

console.log('')
if (fails.length) {
  console.error(`✗ verify-a11y: ${fails.length} failure(s)`)
  process.exit(1)
}
console.log('✓ verify-a11y: all checks passed')
