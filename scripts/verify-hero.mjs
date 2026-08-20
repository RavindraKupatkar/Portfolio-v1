/**
 * Asserts the protected hero video block has not drifted.
 *
 * The landing-page background video is explicitly out of scope for the
 * redesign. Rather than rely on remembering that, this script pins the exact
 * markup and fails the build if a single character changes — including via a
 * codemod, a formatter, or a well-meaning refactor.
 *
 * (Tailwind's own v4 upgrade codemod did exactly this: it silently rewrote
 * `bg-gradient-to-b` to `bg-linear-to-b` inside this block. The v3 name still
 * emits identical CSS in v4, so it was reverted and the block preserved.)
 *
 * Run: npm run verify:hero
 */
import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'

const here = dirname(fileURLToPath(import.meta.url))
const target = resolve(here, '../src/sections/HeroMedia.tsx')

const BEGIN = '{/* --- BEGIN PROTECTED BLOCK --- */}'
const END = '{/* --- END PROTECTED BLOCK --- */}'

/** Byte-for-byte, as it appeared in the original src/App.tsx lines 17-24. */
const EXPECTED = `<video
        className="absolute inset-0 h-full w-full object-cover"
        autoPlay loop muted playsInline preload="metadata" aria-hidden="true"
      >
        <source src={HERO_VIDEO} type="video/mp4" />
      </video>
      <div className="noise-overlay pointer-events-none absolute inset-0 opacity-[0.7] mix-blend-overlay" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/30 via-transparent to-black/60" />`

const source = await readFile(target, 'utf8')

const start = source.indexOf(BEGIN)
const end = source.indexOf(END)

if (start === -1 || end === -1) {
  console.error('✘ verify-hero: protected block markers are missing from HeroMedia.tsx')
  process.exit(1)
}

const actual = source.slice(start + BEGIN.length, end).trim()

if (actual !== EXPECTED) {
  console.error('✘ verify-hero: the protected hero video block has been modified.\n')
  console.error('--- expected ---')
  console.error(EXPECTED)
  console.error('\n--- found ---')
  console.error(actual)
  process.exit(1)
}

console.log('✔ verify-hero: protected video block is byte-for-byte intact')
