/**
 * The PNG app icons, the same RK monogram as public/favicon.svg. Run: npm run icons
 * PNGs are needed because iOS ignores an SVG apple-touch-icon and Chrome wants 192 and 512 to install.
 */
import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'

const file = (path) => fileURLToPath(new URL(`../${path}`, import.meta.url))
const font = await readFile(file('node_modules/@fontsource/almarai/files/almarai-latin-700-normal.woff2'), 'base64')

// name, size, corner radius and glyph size as fractions of the size
const outputs = [
  // iOS rounds the corners itself, so it ships full-bleed.
  ['apple-touch-icon.png', 180, 0, 0.44],
  ['icon-192.png', 192, 0.22, 0.44],
  ['icon-512.png', 512, 0.22, 0.44],
  // maskable: the platform may crop to the inner 80% circle
  ['icon-maskable-512.png', 512, 0, 0.32],
]

const browser = await chromium.launch()
const page = await browser.newPage()
for (const [name, size, radius, glyph] of outputs) {
  await page.setViewportSize({ width: size, height: size })
  await page.setContent(`<!doctype html>
    <style>
      @font-face { font-family: Almarai; font-weight: 700; src: url(data:font/woff2;base64,${font}); }
      html, body { margin: 0; background: transparent; }
      div { display: flex; align-items: center; justify-content: center; width: ${size}px; height: ${size}px; border-radius: ${size * radius}px;
        background: #152033; color: #fff; font: 700 ${size * glyph}px Almarai; letter-spacing: ${-size * 0.02}px; }
    </style>
    <div>RK</div>`)
  await page.evaluate(() => document.fonts.ready)
  await page.screenshot({ path: file(`public/${name}`), omitBackground: true })
  console.log(`icons: public/${name}`)
}
await browser.close()
