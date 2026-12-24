/**
 * public/og.png, the card a shared link shows. Run: npm run og
 */
import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'
import sharp from 'sharp'
import { SITE } from '../src/content/site.ts'
import { figure } from '../src/crew/figure.ts'

const file = (path) => new URL(`../${path}`, import.meta.url)
const dataUrl = async (type, path) => `data:${type};base64,${await readFile(file(path), 'base64')}`

const fonts = await Promise.all(
  [400, 700, 800].map(async (weight) => {
    const src = await dataUrl('font/woff2', `node_modules/@fontsource/almarai/files/almarai-latin-${weight}-normal.woff2`)
    return `@font-face { font-family: Almarai; font-weight: ${weight}; src: url(${src}); }`
  }),
)

const crew = (id, height, pose) =>
  `<svg viewBox="-28 -76 70 80" width="${(height * 70) / 80}" height="${height}">${figure(id, pose)}</svg>`

const html = `<!doctype html>
<style>
  ${fonts.join('\n')}
  body { position: relative; width: 1200px; height: 630px; margin: 0; overflow: hidden; font-family: Almarai; color: #fff3df;
    background: url(${await dataUrl('image/jpeg', 'public/media/still.jpg')}) center top / cover; }
  .row { position: absolute; left: 0; right: 0; top: 40px; height: 270px; display: flex; justify-content: center; align-items: flex-end; }
  .row > svg { flex: none; margin-inline: -1px; }
  .row .rav { margin-inline: 4px; margin-bottom: -36px; }
  .copy { position: absolute; left: 64px; right: 64px; bottom: 34px; text-shadow: 0 2px 14px #130f0d; }
  h1 { margin: 0; font-size: 96px; font-weight: 800; line-height: 1.1; letter-spacing: -0.015em; }
  .role { margin: 4px 0 10px; font-size: 46px; font-weight: 700; color: #ffc46b; }
  .tagline { margin: 0; max-width: 1000px; font-size: 44px; font-weight: 800; line-height: 1.22; text-wrap: balance; }
</style>
<div class="row">
  ${['intent', 'librarian', 'redact', 'judge'].map((id) => crew(id, 140)).join('')}
  <div class="rav">${crew('rav', 260)}</div>
  ${['gate', 'rules', 'forger', 'monitor'].map((id) => crew(id, 140)).join('')}
</div>
<div class="copy">
  <h1>${SITE.name}</h1>
  <p class="role">${SITE.role}</p>
  <p class="tagline">${SITE.tagline}</p>
</div>`

const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } })
await page.setContent(html)
await page.evaluate(() => document.fonts.ready)
const shot = await page.screenshot()
await browser.close()

// a palette PNG: the full-colour photo sky is far over the size a share card should be
const { size } = await sharp(shot).png({ palette: true, quality: 90, effort: 10 }).toFile(fileURLToPath(file('public/og.png')))
console.log(`og: public/og.png ${(size / 1024).toFixed(0)} kB`)
if (size > 300 * 1024) throw new Error('og.png is over 300 kB')
