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
 * Here opacity stays 1 throughout and each line rises inside an `overflow: clip`
 * mask, so first paint counts immediately.
 *
 * Lines are stacked rather than wrapped: at display size a two-word name will
 * not fit one line on any realistic viewport, and stacking is the stronger
 * editorial treatment anyway.
 */
export function HeroHeadline({ lines }: { lines: readonly string[] }) {
  return (
    <>
      {lines.map((line, i) => (
        <span key={line} className="hero-line">
          <span className="hero-word" style={{ '--i': i } as CSSProperties}>
            {line}
          </span>
          {/* Real space between lines. Without it the accessible name and any
              text extraction read "RavindraKupatkar". A trailing space at the
              end of a line box is collapsed, so this costs nothing visually. */}
          {i < lines.length - 1 && ' '}
        </span>
      ))}
    </>
  )
}
