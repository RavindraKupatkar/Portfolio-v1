/**
 * Generates public/og.png — the social share card.
 *
 * The site previously had NO og:image at all, so every link shared to LinkedIn,
 * Slack or X rendered as a bare text row. Combined with client-side-only
 * rendering, a shared link showed essentially nothing.
 *
 * Built with satori (JSX -> SVG) + resvg (SVG -> PNG), fed the same self-hosted
 * TTFs the site uses, so the card is typographically identical to the page.
 *
 * Run: npm run og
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
const SIGNAL = '#9EE8C0'

const [almarai, almaraiBold, serifItalic] = await Promise.all([
  readFile(resolve(root, 'node_modules/@fontsource/almarai/files/almarai-latin-400-normal.woff')),
  readFile(resolve(root, 'node_modules/@fontsource/almarai/files/almarai-latin-700-normal.woff')),
  readFile(
    resolve(
      root,
      'node_modules/@fontsource/instrument-serif/files/instrument-serif-latin-400-italic.woff'
    )
  ),
])

/** satori takes React-shaped objects; no JSX needed in a .mjs script. */
const h = (type, props, ...children) => ({
  type,
  props: { ...props, children: children.length === 1 ? children[0] : children },
})

/**
 * Must stay in step with IMPACT in src/content/metrics.ts.
 *
 * Three tiles, because a fourth does not fit the 1200x630 row. Almarai has no
 * U+2192 glyph and satori is given no fallback font, so arrows rasterise as
 * tofu. Everything here must be renderable in Almarai alone.
 */
const metrics = [
  ['96%+', 'scenario pass rate, from 82%'],
  ['~7 min', '57 test scenarios'],
  ['-60%', 'document review time'],
]

const tree = h(
  'div',
  {
    style: {
      width: 1200,
      height: 630,
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
      background: INK,
      padding: 72,
      fontFamily: 'Almarai',
      // Warm radial wash, echoing .hero-fallback behind the video
      backgroundImage:
        'radial-gradient(120% 80% at 78% 12%, #241f18 0%, transparent 58%), radial-gradient(90% 70% at 12% 92%, #1a1713 0%, transparent 55%)',
    },
  },
  h(
    'div',
    { style: { display: 'flex', flexDirection: 'column' } },
    h(
      'div',
      {
        style: {
          display: 'flex',
          fontSize: 22,
          letterSpacing: 6,
          textTransform: 'uppercase',
          color: CREAM,
          opacity: 0.55,
        },
      },
      'AI Engineer'
    ),
    h(
      'div',
      {
        style: {
          display: 'flex',
          marginTop: 18,
          fontSize: 118,
          fontWeight: 700,
          letterSpacing: -5,
          color: CREAM,
          lineHeight: 1,
        },
      },
      'Ravindra Kupatkar'
    ),
    h(
      'div',
      {
        style: {
          display: 'flex',
          marginTop: 26,
          maxWidth: 880,
          fontSize: 30,
          lineHeight: 1.35,
          color: CREAM,
          opacity: 0.72,
        },
      },
      'Multi-agent LLM systems for banks and regulated industries.'
    ),
    h(
      'div',
      {
        style: {
          display: 'flex',
          fontSize: 34,
          fontFamily: 'Instrument Serif',
          fontStyle: 'italic',
          color: CREAM,
          marginTop: 4,
        },
      },
      'Evaluation, guardrails and red teaming.'
    )
  ),

  h(
    'div',
    { style: { display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between' } },
    h(
      'div',
      { style: { display: 'flex', gap: 56 } },
      ...metrics.map(([value, label]) =>
        h(
          'div',
          { style: { display: 'flex', flexDirection: 'column' } },
          h('div', { style: { display: 'flex', fontSize: 40, color: SIGNAL } }, value),
          h(
            'div',
            { style: { display: 'flex', fontSize: 20, color: CREAM, opacity: 0.5, marginTop: 4 } },
            label
          )
        )
      )
    ),
    h(
      'div',
      { style: { display: 'flex', fontSize: 22, color: CREAM, opacity: 0.45 } },
      'Kuala Lumpur · UTC+8'
    )
  )
)

const svg = await satori(tree, {
  width: 1200,
  height: 630,
  fonts: [
    { name: 'Almarai', data: almarai, weight: 400, style: 'normal' },
    { name: 'Almarai', data: almaraiBold, weight: 700, style: 'normal' },
    { name: 'Instrument Serif', data: serifItalic, weight: 400, style: 'italic' },
  ],
})

const png = new Resvg(svg, { fitTo: { mode: 'width', value: 1200 } }).render().asPng()
await writeFile(resolve(root, 'public/og.png'), png)

console.log(`✔ og: wrote public/og.png (${(png.length / 1024).toFixed(0)} kB)`)
