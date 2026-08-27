import { Pause, Play } from 'lucide-react'

/**
 * WCAG 2.2.2 "Pause, Stop, Hide" control for the hero background video.
 *
 * The video autoplays and loops for well over five seconds, which requires a
 * pause mechanism. `aria-hidden="true"` on the video does not exempt it —
 * 2.2.2 is not an assistive-technology-only criterion.
 *
 * This is a SIBLING of the video, never a wrapper and never a modification of
 * it: the video element itself stays byte-for-byte identical. Control happens
 * through lib/useHeroVideo.ts, which reaches the node from the shell ref.
 *
 * Sized at 32px so it clears the 24x24 minimum target size (SC 2.5.8).
 */
export function VideoControl({ paused, onToggle }: { paused: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={paused}
      aria-label={paused ? 'Play background video' : 'Pause background video'}
      className="absolute bottom-(--spacing-2xs) right-(--spacing-2xs) z-(--z-sticky) flex size-8 items-center justify-center rounded-(--radius-pill) border border-cream/25 bg-ink/45 text-cream backdrop-blur-sm transition-colors hover:bg-ink/70"
    >
      {paused ? <Play size={13} aria-hidden="true" /> : <Pause size={13} aria-hidden="true" />}
    </button>
  )
}
