import { useEffect, useRef } from 'react'
import { prefersReducedMotion } from './prefersReducedMotion'

/**
 * Enables sticky card stacking only when the cards actually fit the viewport.
 *
 * Why this is measured rather than a media query: a sticky element taller than
 * the viewport sticks the moment its top reaches the offset — while its bottom
 * is still below the fold. The lower part of the card then becomes unreachable,
 * because scrolling no longer moves it. The reader simply never sees it.
 *
 * A width/height media query cannot catch that, because card height depends on
 * content and on the container query inside the card. A 1280x800 laptop passed
 * a `min-height: 45rem` guard while rendering 876px cards — exactly the broken
 * case the guard existed to prevent.
 *
 * So: measure the tallest card, compare against the usable viewport, and set
 * `data-stack` accordingly. Recomputed on resize via ResizeObserver, which also
 * covers font loading and orientation changes.
 */
/** Matches the CSS `top: calc(var(--header-h) + var(--spacing-s))`, plus a little breathing room. */
export function useStackable<T extends HTMLElement>(offsetPx = 84) {
  const ref = useRef<T>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    if (prefersReducedMotion()) {
      el.removeAttribute('data-stack')
      return
    }

    let raf = 0

    const measure = () => {
      raf = 0
      const cards = Array.from(el.children) as HTMLElement[]
      if (cards.length === 0) return

      // offsetHeight ignores the scroll-driven scale transform, so the
      // measurement stays stable while cards are mid-animation.
      const tallest = Math.max(...cards.map((c) => c.offsetHeight))
      const usable = window.innerHeight - offsetPx

      // Needs at least two cards for stacking to mean anything.
      const fits = tallest <= usable && cards.length > 1
      if (fits) el.setAttribute('data-stack', 'true')
      else el.removeAttribute('data-stack')
    }

    const schedule = () => {
      raf ||= requestAnimationFrame(measure)
    }

    schedule()

    const ro = new ResizeObserver(schedule)
    ro.observe(el)
    for (const child of Array.from(el.children)) ro.observe(child)
    window.addEventListener('resize', schedule, { passive: true })

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      window.removeEventListener('resize', schedule)
    }
  }, [offsetPx])

  return ref
}
