/**
 * Derives web-optimised portrait assets from the source photo.
 *
 * The original is 960x1280 / 144 kB but is shown at most 280 CSS px wide, so
 * shipping it as-is would waste most of its bytes. This emits a square crop at
 * about 1.7x that size in AVIF and WebP, plus a JPEG fallback.
 *
 * The crop is biased upward (`position: north`) because a centre crop on a
 * standing portrait cuts through the chin.
 *
 * Run: npm run portrait
 */
import { readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'
import sharp from 'sharp'

const here = dirname(fileURLToPath(import.meta.url))
const root = resolve(here, '..')

const SOURCE = resolve(root, 'scripts/portrait-source.jpeg')
const SIZE = 480 // about 1.7x the 280px maximum render width

/**
 * Explicit crop window into the 960x1280 source, in source pixels.
 *
 * A generic `position: north` cover-crop keeps far too much of the ceiling
 * decor and leaves the face occupying maybe a third of the frame — fine for a
 * banner, wrong for a portrait at most 280px wide (a rounded rectangle) where
 * the face needs to read at a glance. These bounds frame head and shoulders.
 *
 * If the source photo is ever swapped, re-check these numbers.
 */
const CROP = { left: 150, top: 220, width: 660, height: 660 }

const input = await readFile(SOURCE)

const base = sharp(input)
  .rotate() // honour EXIF orientation before cropping
  .extract(CROP)
  .resize(SIZE, SIZE, { fit: 'cover' })

const outputs = [
  ['portrait.avif', base.clone().avif({ quality: 62, effort: 6 })],
  ['portrait.webp', base.clone().webp({ quality: 76 })],
  ['portrait.jpg', base.clone().jpeg({ quality: 80, mozjpeg: true })],
]

for (const [name, pipeline] of outputs) {
  const buf = await pipeline.toBuffer()
  await writeFile(resolve(root, 'public', name), buf)
  console.log(`✔ portrait: public/${name} — ${(buf.length / 1024).toFixed(0)} kB`)
}

console.log(`  (source portrait-source.jpeg was ${(input.length / 1024).toFixed(0)} kB at 960x1280)`)
