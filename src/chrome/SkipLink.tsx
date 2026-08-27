/** Keyboard users can jump past the header straight to content. */
export function SkipLink() {
  return (
    <a
      href="#about"
      className="sr-only focus:not-sr-only focus:absolute focus:left-(--spacing-s) focus:top-(--spacing-s) focus:z-(--z-top) focus:rounded-(--radius-pill) focus:bg-cream focus:px-(--spacing-s) focus:py-(--spacing-2xs) focus:text-sm focus:text-ink"
    >
      Skip to content
    </a>
  )
}
