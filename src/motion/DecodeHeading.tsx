import { useEffect, useRef, useState } from 'react'
import type { ElementType } from 'react'
import { cn } from '../lib/cn'
import { observeReveal } from '../lib/reveal'
import { prefersReducedMotion } from '../lib/prefersReducedMotion'
import { Heading } from '../primitives/Layout'

export type Segment = { text: string; className?: string }

/*
 * Glyph width is irrelevant to layout here: the animating layer is absolutely
 * positioned inside a word box sized by a hidden ghost, so nothing it contains
 * can push a line. (The first version had it in flow, and the heading re-wrapped
 * on almost every frame.) That freedom is what allows a denser, more
 * code-looking set than pure punctuation.
 */
const GLYPHS = '01<>=+*^?#%&|~/\\-_:;'
const FRAME_MS = 32
const TRAIL = 10

/**
 * Section headline that resolves out of scrambled glyphs on first view.
 *
 * LAYOUT — each word is an inline-block sized by a hidden copy of the real
 * word, with the scrambling layer absolutely positioned inside it. Word boxes
 * therefore never change size, so line breaks are fixed from first paint and
 * nothing reflows while the animation runs.
 *
 * ACCESSIBILITY — mutating text in place would have a screen reader announce
 * gibberish and would corrupt the accessible name mid-animation. The animating
 * layer is `aria-hidden` and the real string sits in a visually-hidden span
 * that never changes, so assistive tech and crawlers read a stable copy.
 *
 * Skipped entirely under reduced motion, and the resolved text is what renders
 * server-side — the prerendered HTML is always the real headline.
 */
export function DecodeHeading({
  segments,
  as = 'h2',
  size = '3xl',
  center = false,
  className,
}: {
  segments: Segment[]
  as?: ElementType
  size?: Parameters<typeof Heading>[0]['size']
  center?: boolean
  className?: string
}) {
  const ref = useRef<HTMLElement>(null)
  const plain = segments.map((s) => s.text).join(' ')
  const [frame, setFrame] = useState<number | null>(null)

  useEffect(() => {
    if (prefersReducedMotion()) return
    const el = ref.current
    if (!el) return

    let raf = 0
    let last = 0
    let step = 0
    const total = plain.length + TRAIL

    const stop = observeReveal(el, () => {
      const tick = (now: number) => {
        if (now - last >= FRAME_MS) {
          last = now
          step += 1
          if (step > total) {
            setFrame(null) // resolved — hand back to the plain render
            return
          }
          setFrame(step)
        }
        raf = requestAnimationFrame(tick)
      }
      raf = requestAnimationFrame(tick)
    })

    return () => {
      cancelAnimationFrame(raf)
      stop()
    }
  }, [plain])

  const running = frame !== null
  /** How far the resolve front has travelled, in characters. */
  const front = running ? frame : Number.POSITIVE_INFINITY

  let cursor = 0

  return (
    <Heading
      as={as}
      size={size}
      ref={ref}
      className={cn('decode-visual', center && 'text-center', className)}
    >
      {/* Stable copy for assistive technology and text extraction. */}
      <span className="sr-only">{plain}</span>

      <span aria-hidden="true">
        {segments.map((seg, si) => (
          <span key={si} className={seg.className}>
            {seg.text.split(' ').map((word, wi) => {
              const start = cursor
              cursor += word.length + 1
              return (
                <span key={wi} className="decode-word">
                  {/* Reserves the word's real width so nothing reflows. */}
                  <span className="decode-ghost">{word}</span>
                  <span className="decode-live">
                    {word.split('').map((char, ci) => {
                      const index = start + ci
                      if (!running || index < front) return char
                      return (
                        <span key={ci} className="decode-char">
                          {GLYPHS[(index * 7 + frame) % GLYPHS.length]}
                        </span>
                      )
                    })}
                  </span>{' '}
                </span>
              )
            })}
            {si < segments.length - 1 && ' '}
          </span>
        ))}
      </span>
    </Heading>
  )
}
