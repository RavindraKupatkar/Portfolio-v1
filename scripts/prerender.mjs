/**
 * Prerenders the app to static HTML and injects it into dist/index.html.
 *
 * Deliberately NOT using a prerender plugin:
 *   - @prerenderer/rollup-plugin peers on rollup ^3||^4, and Vite 8 runs on
 *     Rolldown, so Rollup-plugin-based tooling is out.
 *   - react-snap is effectively unmaintained.
 *   - vike / Next are whole frameworks for what is a single route.
 *
 * One route needs no dependency at all: build an SSR bundle, call it, splice the
 * result in. Nothing extra to keep up to date.
 */
import { readFile, writeFile, rm } from 'node:fs/promises'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { dirname, resolve } from 'node:path'

const here = dirname(fileURLToPath(import.meta.url))
const root = resolve(here, '..')

const htmlPath = resolve(root, 'dist/index.html')
const serverEntry = resolve(root, 'dist-ssr/entry-server.js')

const { render, jsonLd } = await import(pathToFileURL(serverEntry).href)

const appHtml = render()
const structuredData = jsonLd()

let html = await readFile(htmlPath, 'utf8')

if (!html.includes('<div id="root"></div>')) {
  console.error('✘ prerender: could not find an empty <div id="root"></div> to fill')
  process.exit(1)
}

html = html.replace('<div id="root"></div>', `<div id="root">${appHtml}</div>`)

// Structured data, generated from the same modules the page renders from.
html = html.replace(
  '</head>',
  `  <script type="application/ld+json">${structuredData}</script>\n  </head>`
)

await writeFile(htmlPath, html, 'utf8')

// The SSR bundle is a build artefact, not something to ship.
await rm(resolve(root, 'dist-ssr'), { recursive: true, force: true })

const kb = (Buffer.byteLength(appHtml, 'utf8') / 1024).toFixed(1)
console.log(`✔ prerender: injected ${kb} kB of static HTML + JSON-LD into dist/index.html`)
