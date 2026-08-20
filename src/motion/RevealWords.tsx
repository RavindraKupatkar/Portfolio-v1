import type { CSSProperties } from 'react'
import { cn } from '../lib/cn'

/**
 * Word-by-word colour reveal tied to scroll position.
 *
 * This replaces AnimatedLetter, which split the paragraph into 372 individual
 * <motion.span> elements, each subscribing its own useTransform to a shared
 * useScroll value. That meant 372 style writes per scroll frame, on the main
 * thread, inside React's render tree — the site's INP problem in one component.
 *
 * Here there are ~62 static spans and ZERO JavaScript per frame: a CSS
 * view-timeline drives the colour, which Chromium runs off the main thread.
 * Browsers without `animation-timeline` simply show the finished paragraph —
 * see the @supports guard in motion.css, which is load-bearing. Without it,
 * those browsers would ignore only the timeline property and fire the whole
 * reveal instantly on load.
 */
export function RevealWords({ text, className }: { text: string; className?: string }) {
  const words = text.split(' ')

  return (
    <p
      className={cn('reveal-words', className)}
      style={{ '--n': words.length } as CSSProperties}
    >
      {words.map((word, i) => (
        <span key={`${word}-${i}`} style={{ '--i': i } as CSSProperties}>
          {word}
          {i < words.length - 1 ? ' ' : ''}
        </span>
      ))}
    </p>
  )
}
