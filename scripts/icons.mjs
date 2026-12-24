/**
 * Generates the raster app icons from the same RK monogram as public/favicon.svg.
 *
 * The SVG favicon alone was not enough:
 *   - iOS ignores an SVG `apple-touch-icon` entirely, so an added-to-home-screen
 *     bookmark fell back to a screenshot of the page.
 *   - Chrome's install criteria want a 192 and a 512 PNG, so the manifest with
 *     only an SVG icon never qualified as installable.
 *
 * Built with satori + resvg, the same pair scripts/og.mjs uses, and fed the same
 * self-hosted Almarai TTF the site renders with — rasterising favicon.svg
 * directly would have depended on whatever system font happened to resolve.
 *
 * Run: npm run icons
 */
import { readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'
import satori from 'satori'
import { Resvg } from '@resvg/resvg-js'

const here = dirname(fileURLToPath(import.meta.url))
const root = resolve(here, '..')

const CREAM = '#DEDBC8'
const INK = '#050505'

const almaraiBold = await readFile(
  resolve(root, 'node_modules/@fontsource/almarai/files/almarai-latin-700-normal.woff')
)

const h = (type, props, ...children) => ({
  type,
  props: { ...props, children: children.length === 1 ? children[0] : children },
})

/**
 * @param size   output edge length in px
 * @param radius corner radius as a fraction of `size`
 * @param glyph  cap height as a fraction of `size` — dropped for the maskable
 *               variant, whose safe zone is only the inner 80% circle
 */
async function icon(size, { radius, glyph }) {
  const svg = await satori(
    h(
      'div',
      {
        style: {
          width: size,
          height: size,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: INK,
          borderRadius: size * radius,
          fontFamily: 'Almarai',
        },
      },
      h(
        'div',
        {
          style: {
            display: 'flex',
            fontSize: size * glyph,
            fontWeight: 700,
            color: CREAM,
            letterSpacing: -size * 0.02,
          },
        },
        'RK'
      )
    ),
    { width: size, height: size, fonts: [{ name: 'Almarai', data: almaraiBold, weight: 700, style: 'normal' }] }
  )

  return new Resvg(svg, { fitTo: { mode: 'width', value: size } }).render().asPng()
}

const outputs = [
  // iOS masks this into a squircle itself, so it ships full-bleed.
  ['apple-touch-icon.png', 180, { radius: 0, glyph: 0.44 }],
  ['icon-192.png', 192, { radius: 0.22, glyph: 0.44 }],
  ['icon-512.png', 512, { radius: 0.22, glyph: 0.44 }],
  // `purpose: maskable` — the platform may crop to the inner 80% circle.
  ['icon-maskable-512.png', 512, { radius: 0, glyph: 0.32 }],
]

for (const [name, size, opts] of outputs) {
  const png = await icon(size, opts)
  await writeFile(resolve(root, 'public', name), png)
  console.log(`✔ icons: wrote public/${name} (${size}x${size}, ${(png.length / 1024).toFixed(1)} kB)`)
}
