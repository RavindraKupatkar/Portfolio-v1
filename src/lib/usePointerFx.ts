import { useEffect, useRef } from 'react'
import { hasFinePointer, prefersReducedMotion } from './prefersReducedMotion'

/**
 * Pointer-driven flourishes.
 *
 * Both hooks share the same discipline:
 *   - passive `pointermove` listeners, rAF-throttled to one measure + one
 *     write per frame — the layout read lives inside the rAF too, not on the
 *     raw event, so a high-polling-rate mouse cannot force a reflow per event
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
    // The translation currently written to the element. Tracked here rather
    // than read back off the node, because getBoundingClientRect() reports the
    // box *with* this transform already applied.
    let tx = 0
    let ty = 0
    // Last known pointer position, so scroll and resize can recompute without
    // waiting for the pointer to move.
    let px = 0
    let py = 0
    let tracking = false

    /**
     * One measurement and one write per frame.
     *
     * `tx`/`ty` are subtracted back out of the measured rect to recover the
     * element's *resting* centre. That subtraction is the whole correctness
     * argument: without it the pull is measured from the already-moved box but
     * assigned as an absolute translate, which turns the update into a feedback
     * loop. A stale transform plus one micro-move could then slide the control
     * clear of the pointer inside a single frame — and if that lands between
     * mousedown and mouseup, the click dispatches on the parent instead of the
     * control. On the Contact email pill that meant the mailto silently never
     * fired.
     */
    const frame = () => {
      raf = 0

      if (tracking) {
        const r = el.getBoundingClientRect()
        const cx = r.left + r.width / 2 - tx
        const cy = r.top + r.height / 2 - ty
        const dx = px - cx
        const dy = py - cy

        const within =
          Math.abs(dx) < r.width / 2 + radius && Math.abs(dy) < r.height / 2 + radius

        tx = within ? dx * strength : 0
        ty = within ? dy * strength : 0
      } else {
        tx = 0
        ty = 0
      }

      el.style.transform = tx || ty ? `translate3d(${tx}px, ${ty}px, 0)` : ''
    }

    const schedule = () => {
      raf ||= requestAnimationFrame(frame)
    }

    // Listen on the window so the pull begins *before* the cursor arrives —
    // that anticipation is the whole effect.
    const onMove = (e: PointerEvent) => {
      px = e.clientX
      py = e.clientY
      tracking = true
      schedule()
    }

    // Scrolling moves the element under a stationary pointer. Without this the
    // transform stays frozen against geometry that no longer exists.
    const onReflow = () => {
      if (tracking) schedule()
    }

    // `relatedTarget` is null only when the pointer leaves the window entirely.
    const onOut = (e: PointerEvent) => {
      if (e.relatedTarget === null) {
        tracking = false
        schedule()
      }
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('scroll', onReflow, { passive: true })
    window.addEventListener('resize', onReflow, { passive: true })
    document.addEventListener('pointerout', onOut, { passive: true })

    return () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('scroll', onReflow)
      window.removeEventListener('resize', onReflow)
      document.removeEventListener('pointerout', onOut)
      cancelAnimationFrame(raf)
      el.style.transform = ''
    }
  }, [strength, radius])

  return ref
}
