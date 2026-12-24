import { useEffect, useMemo, useRef, useState } from 'react'
import { Menu, X } from 'lucide-react'
import { cn } from '../lib/cn'
import { NAV, SITE } from '../content/site'
import { useActiveSection } from '../lib/useActiveSection'

/**
 * Sticky site header.
 *
 * Previously the nav lived INSIDE the Hero section, so it scrolled away
 * permanently — there was no way back to the top and no active-section state.
 * It is now a real <header> sibling of <main>.
 *
 * The mobile drawer uses the native popover API instead of a React state
 * machine: top-layer stacking, Escape to dismiss, light-dismiss and focus
 * return all come from the platform. The old implementation had none of them.
 */
export function SiteHeader() {
  const sentinelRef = useRef<HTMLDivElement>(null)
  const [stuck, setStuck] = useState(false)
  const [drawerOpen, setDrawerOpen] = useState(false)

  const ids = useMemo(() => NAV.map((n) => n.href.slice(1)), [])
  const active = useActiveSection(ids)

  // A 1px sentinel at the very top: when it leaves the viewport the header has
  // "stuck". Cheaper and smoother than a scroll listener.
  useEffect(() => {
    const el = sentinelRef.current
    if (!el) return
    const io = new IntersectionObserver(([entry]) => setStuck(!entry?.isIntersecting), {
      threshold: 0,
    })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  const closeDrawer = () => {
    const el = document.getElementById('nav-drawer') as HTMLElement | null
    el?.hidePopover?.()
  }

  return (
    <>
      <div ref={sentinelRef} aria-hidden="true" className="absolute top-0 h-px w-full" />

      {/*
        `fixed`, not `sticky`. A sticky header participates in layout and adds
        its own height to the page — which pushed the 100svh hero down by
        exactly that much and clipped the CTAs off the bottom of the viewport,
        reintroducing the very bug the svh change was meant to fix. Overlaying
        also restores the original design intent of nav sitting on the video.
      */}
      <header
        className={cn(
          /* `pointer-events-none` on the bar, restored on the nav below.
             The header spans the full viewport width and ~3.5rem of height,
             and it is fully transparent until `stuck` — so without this it
             silently swallows every click in that band, gutters included.
             That is not hypothetical: it ate clicks on the Contact section. */
          'pointer-events-none fixed inset-x-0 top-0 z-(--z-header) flex justify-center transition-colors duration-300',
          stuck && 'bg-ink/85 backdrop-blur-md'
        )}
      >
        <nav
          aria-label="Primary"
          className="pointer-events-auto flex w-full max-w-(--container-content) items-center justify-between px-(--spacing-gutter) py-(--spacing-2xs)"
        >
          <a
            href="#top"
            /* py/-my expands the hit area to clear WCAG 2.5.8 (24px) without
               moving anything visually — the text sits exactly where it did. */
            className="font-mono text-2xs uppercase tracking-[0.2em] text-fg-muted transition-colors hover:text-fg py-(--spacing-2xs) -my-(--spacing-2xs)"
          >
            {SITE.firstName}
          </a>

          {/* Desktop */}
          <ul className="hidden items-center gap-(--spacing-m) md:flex">
            {NAV.map((item) => {
              const isActive = active === item.href.slice(1)
              return (
                <li key={item.href}>
                  <a
                    href={item.href}
                    aria-current={isActive ? 'true' : undefined}
                    className={cn(
                      'font-mono text-2xs uppercase tracking-[0.16em] transition-colors',
                      // Hit area only — see the home link above (WCAG 2.5.8).
                      'py-(--spacing-2xs) -my-(--spacing-2xs)',
                      // Hover AND focus-visible, in CSS. The old version wrote
                      // .style.color in onMouseEnter, so keyboard focus never
                      // triggered it at all (WCAG 2.4.7).
                      'hover:text-fg focus-visible:text-fg',
                      isActive ? 'text-fg' : 'text-fg-subtle'
                    )}
                  >
                    {item.label}
                  </a>
                </li>
              )
            })}
          </ul>

          {/* Mobile trigger */}
          <button
            type="button"
            popoverTarget="nav-drawer"
            aria-label="Open menu"
            className="flex items-center justify-center rounded-(--radius-pill) border border-line p-(--spacing-2xs) text-fg transition-colors hover:bg-cream/10 md:hidden"
          >
            <Menu size={18} aria-hidden="true" />
          </button>
        </nav>
      </header>

      {/* Drawer — native popover, so Escape / light-dismiss / focus return are free */}
      <div
        id="nav-drawer"
        popover="auto"
        onToggle={(e) => setDrawerOpen(e.newState === 'open')}
        className="nav-drawer"
      >
        <div className="flex items-center justify-between border-b border-line px-(--spacing-s) py-(--spacing-xs)">
          <span className="font-mono text-2xs uppercase tracking-[0.2em] text-fg-subtle">Menu</span>
          <button
            type="button"
            popoverTarget="nav-drawer"
            popoverTargetAction="hide"
            aria-label="Close menu"
            className="rounded-(--radius-pill) p-(--spacing-3xs) text-fg"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <ul className="flex flex-col gap-(--spacing-xs) p-(--spacing-s)">
          {NAV.map((item) => (
            <li key={item.href}>
              <a
                href={item.href}
                onClick={closeDrawer}
                tabIndex={drawerOpen ? 0 : -1}
                className="block text-xl text-fg-muted transition-colors hover:text-fg"
              >
                {item.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </>
  )
}
