import { HERO_VIDEO } from '../content/site'

/**
 * ============================================================================
 *  PROTECTED — DO NOT EDIT THE FENCED BLOCK BELOW
 * ============================================================================
 *
 *  The landing-page background video is explicitly out of scope for the
 *  redesign. The element, its source, both overlay layers and their classes are
 *  preserved byte-for-byte from the original implementation.
 *
 *  This file exists so that constraint is enforceable rather than remembered:
 *  `npm run verify:hero` asserts the fenced region still matches the original
 *  exactly, and fails the build if anything drifts.
 *
 *  Note there is deliberately NO ref on the video. The WCAG 2.2.2 pause control
 *  reaches it via querySelector from the hero shell instead (lib/useHeroVideo),
 *  precisely so this markup never has to change.
 *
 *  If the video is ever re-encoded or self-hosted, the only edit is HERO_VIDEO
 *  in content/site.ts — nothing here or anywhere else moves.
 * ============================================================================
 */
export function HeroMedia() {
  return (
    <>
      {/* --- BEGIN PROTECTED BLOCK --- */}
      <video
        className="absolute inset-0 h-full w-full object-cover"
        autoPlay loop muted playsInline preload="metadata" aria-hidden="true"
      >
        <source src={HERO_VIDEO} type="video/mp4" />
      </video>
      <div className="noise-overlay pointer-events-none absolute inset-0 opacity-[0.7] mix-blend-overlay" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/30 via-transparent to-black/60" />
      {/* --- END PROTECTED BLOCK --- */}
    </>
  )
}
