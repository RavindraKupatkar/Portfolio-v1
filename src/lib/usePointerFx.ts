import { useEffect, useRef } from 'react'
import { hasFinePointer, prefersReducedMotion } from './prefersReducedMotion'

/**
 * Pointer-driven flourishes.
 *
 * Both hooks share the same discipline:
 *   - passive `pointermove` listeners, rAF-throttled to one write per frame
 *   - they write CSS custom properties only, so React never re-renders
 *   - inert on touch devices and under reduced motion
 *
 * That last point is why these are hooks rather than inline handlers: the
 * listener is never attached at all when it would not be wanted, instead of
 * being attached and then doing nothing.
 */

/** Tracks the pointer within an element as `--mx` / `--my` percentages. */
export function useSpotlight<T extends HTMLElement>() {
  const ref = useRef<T>(null)

  useEffect(() => {
    const el = ref.current
    if (!el || !hasFinePointer() || prefersReducedMotion()) return

    let raf = 0
    let x = 0
    let y = 0

    const write = () => {
      raf = 0
      el.style.setProperty('--mx', `${x}%`)
      el.style.setProperty('--my', `${y}%`)
    }

    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect()
      x = ((e.clientX - r.left) / r.width) * 100
      y = ((e.clientY - r.top) / r.height) * 100
      raf ||= requestAnimationFrame(write)
    }

    el.addEventListener('pointermove', onMove, { passive: true })
    return () => {
      el.removeEventListener('pointermove', onMove)
      cancelAnimationFrame(raf)
    }
  }, [])

  return ref
}

/**
 * Pulls an element gently toward the pointer when it is nearby.
 *
 * `strength` is the fraction of the cursor offset applied as translation;
 * `radius` is how far outside the element's own box the pull starts.
 */
export function useMagnetic<T extends HTMLElement>(strength = 0.28, radius = 44) {
  const ref = useRef<T>(null)

  useEffect(() => {
    const el = ref.current
    if (!el || !hasFinePointer() || prefersReducedMotion()) return

    let raf = 0
    let tx = 0
    let ty = 0

    const write = () => {
      raf = 0
      el.style.transform = tx || ty ? `translate3d(${tx}px, ${ty}px, 0)` : ''
    }

    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect()
      const cx = r.left + r.width / 2
      const cy = r.top + r.height / 2
      const dx = e.clientX - cx
      const dy = e.clientY - cy

      const withinX = Math.abs(dx) < r.width / 2 + radius
      const withinY = Math.abs(dy) < r.height / 2 + radius

      if (withinX && withinY) {
        tx = dx * strength
        ty = dy * strength
      } else {
        tx = 0
        ty = 0
      }
      raf ||= requestAnimationFrame(write)
    }

    const onLeave = () => {
      tx = 0
      ty = 0
      raf ||= requestAnimationFrame(write)
    }

    // Listen on the window so the pull begins *before* the cursor arrives —
    // that anticipation is the whole effect.
    window.addEventListener('pointermove', onMove, { passive: true })
    el.addEventListener('pointerleave', onLeave, { passive: true })

    return () => {
      window.removeEventListener('pointermove', onMove)
      el.removeEventListener('pointerleave', onLeave)
      cancelAnimationFrame(raf)
      el.style.transform = ''
    }
  }, [strength, radius])

  return ref
}
