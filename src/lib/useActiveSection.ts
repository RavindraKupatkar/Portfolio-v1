import { useEffect, useState } from 'react'

/**
 * Scroll-spy for the sticky header.
 *
 * One shared IntersectionObserver across all sections. The band
 * (-45% / -45%) means a section becomes "active" only once it occupies the
 * middle of the viewport, which avoids the flicker you get from top-edge
 * detection.
 */
export function useActiveSection(ids: string[]): string | null {
  const [active, setActive] = useState<string | null>(null)

  useEffect(() => {
    const targets = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null)

    if (targets.length === 0) return

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(entry.target.id)
        }
      },
      { rootMargin: '-45% 0px -45% 0px', threshold: 0 }
    )

    targets.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [ids])

  return active
}
