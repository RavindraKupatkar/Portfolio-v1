import type { CSSProperties } from 'react'

/**
 * The hero H1.
 *
 * Runs on LOAD, in pure CSS — not on scroll, and not gated behind hydration.
 * The previous version rendered every word at opacity:0 until useInView fired
 * after React hydrated, which meant the page's LCP element was invisible until
 * JavaScript executed. Prerendering would have made that worse, not better:
 * a crawler would have received an opacity:0 headline.
 *
 * Here opacity stays 1 throughout and the words translate inside an
 * `overflow: clip` mask, so first paint counts immediately.
 */
export function HeroHeadline({ text, showAsterisk = false }: { text: string; showAsterisk?: boolean }) {
  const words = text.split(' ')

  return (
    <span className="hero-line">
      {words.map((word, i) => (
        <span key={`${word}-${i}`} className="hero-word" style={{ '--i': i } as CSSProperties}>
          {word}
          {i === words.length - 1 && showAsterisk && (
            // Decorative only. Marked aria-hidden so screen readers stop
            // announcing "Ravindra asterisk" — there is no footnote anywhere on
            // the page for it to refer to.
            <span className="absolute top-[0.62em] -right-[0.28em] text-[0.3em]" aria-hidden="true">
              *
            </span>
          )}
          {i < words.length - 1 && ' '}
        </span>
      ))}
    </span>
  )
}
