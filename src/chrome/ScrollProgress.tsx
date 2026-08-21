/**
 * Reading-progress rail.
 *
 * Entirely CSS — `animation-timeline: scroll(root block)` drives the scale, so
 * there is no scroll listener and no JS at all. See `.progress-rail` in
 * motion.css.
 *
 * `aria-hidden` because it is decorative: the header already exposes position
 * semantically via `aria-current` on the active nav link, and announcing a
 * continuously-changing progress value would be noise.
 */
export function ScrollProgress() {
  return (
    <div className="progress-rail" aria-hidden="true">
      <span />
    </div>
  )
}
