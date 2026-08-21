/**
 * Single source of truth for the motion preference.
 *
 * Guarded for SSR: this module is imported by components that render during
 * the build-time prerender, where `window` does not exist.
 */
export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

/** True only for devices with a precise, hovering pointer (i.e. a real mouse). */
export function hasFinePointer(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false
  return window.matchMedia('(hover: hover) and (pointer: fine)').matches
}
