/**
 * Renders the app from the SSR bundle into dist/index.html with its structured data, so that
 * visitors and crawlers without JavaScript get the whole page. One route needs no plugin.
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

// <lastmod> is stamped at build time: a date checked into public/sitemap.xml would go stale
const sitemapPath = resolve(root, 'dist/sitemap.xml')
const today = new Date().toISOString().slice(0, 10)
let sitemap = await readFile(sitemapPath, 'utf8')

sitemap = sitemap.replace(/(<\/loc>)/g, `$1\n    <lastmod>${today}</lastmod>`)

await writeFile(sitemapPath, sitemap, 'utf8')

// The SSR bundle is a build artefact, not something to ship.
await rm(resolve(root, 'dist-ssr'), { recursive: true, force: true })

const kb = (Buffer.byteLength(appHtml, 'utf8') / 1024).toFixed(1)
console.log(`✔ prerender: injected ${kb} kB of static HTML + JSON-LD into dist/index.html`)
console.log(`✔ prerender: stamped sitemap <lastmod> as ${today}`)
