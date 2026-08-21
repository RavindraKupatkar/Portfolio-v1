import { useRef } from 'react'
import { ArrowRight, Download } from 'lucide-react'
import { HeroMedia } from './HeroMedia'
import { HeroHeadline } from '../motion/HeroHeadline'
import { VideoControl } from '../chrome/VideoControl'
import { useHeroVideo } from '../lib/useHeroVideo'
import { useMagnetic } from '../lib/usePointerFx'
import { SITE, LINKS } from '../content/site'

/**
 * The hero.
 *
 * Everything here is rebuilt EXCEPT <HeroMedia />, which is protected.
 *
 * Two structural fixes from the original:
 *  - `h-screen` (100vh) became `.hero-shell` (100svh). With bottom-aligned
 *    content, 100vh meant mobile browser toolbars clipped the H1 and the CTAs.
 *  - The nav no longer lives in here; it is a sticky <header> sibling of <main>.
 *
 * `container-type: inline-size` on the card is what lets the H1 size itself in
 * `cqi` against its actual box rather than against the viewport — the viewport
 * overshoots by exactly the page gutter, which is itself fluid.
 */
export function Hero() {
  const shellRef = useRef<HTMLDivElement>(null)
  const { paused, toggle } = useHeroVideo(shellRef)
  // Applied to the primary CTA only — the effect reads as intent when it is
  // rare, and as noise when everything on the page does it.
  const ctaRef = useMagnetic<HTMLAnchorElement>()

  return (
    <section id="top" className="hero-shell p-(--spacing-2xs)">
      <div
        ref={shellRef}
        className="hero-card hero-fallback relative h-full w-full overflow-hidden rounded-(--radius-card) [container-type:inline-size]"
      >
        <HeroMedia />

        <VideoControl paused={paused} onToggle={toggle} />

        {/* Bottom-aligned content */}
        <div className="absolute inset-x-0 bottom-0 flex flex-col gap-(--spacing-s) p-(--spacing-s) @3xl:flex-row @3xl:items-end @3xl:justify-between @3xl:gap-(--spacing-l)">
          <div className="@3xl:flex-[1_1_62%]">
            <h1 className="text-(length:--text-display) font-bold leading-[0.82] tracking-[-0.045em] text-cream">
              <HeroHeadline lines={SITE.nameLines} />
            </h1>
            <p className="mt-(--spacing-2xs) font-mono text-2xs uppercase tracking-[0.2em] text-cream/75">
              {SITE.role} — {SITE.tagline}
            </p>
          </div>

          <div className="flex flex-col gap-(--spacing-s) @3xl:flex-[0_1_34%] @3xl:pb-(--spacing-2xs)">
            <p className="measure text-sm leading-snug text-cream/80">{SITE.intro}</p>

            <div className="flex flex-wrap items-center gap-(--spacing-2xs)">
              <a
                ref={ctaRef}
                href="#projects"
                className="group flex items-center gap-(--spacing-2xs) rounded-(--radius-pill) bg-cream py-[0.35rem] pl-(--spacing-s) pr-[0.35rem] text-sm font-bold text-ink transition-[gap] hover:gap-(--spacing-xs)"
              >
                See the work
                <span className="flex size-9 items-center justify-center rounded-(--radius-pill) bg-ink text-cream transition-transform group-hover:scale-110">
                  <ArrowRight size={16} aria-hidden="true" />
                </span>
              </a>

              <a
                href={LINKS.resume}
                download
                className="flex items-center gap-(--spacing-2xs) rounded-(--radius-pill) border border-cream/40 px-(--spacing-s) py-(--spacing-2xs) text-sm text-cream transition-colors hover:bg-cream/10"
              >
                <Download size={15} aria-hidden="true" /> Resume
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
