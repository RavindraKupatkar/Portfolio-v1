import { useEffect, useRef } from 'react'
import type { CSSProperties, ElementType, ReactNode } from 'react'
import { cn } from '../lib/cn'
import { observeReveal } from '../lib/reveal'

type RevealProps = {
  children: ReactNode
  className?: string
  /** Stagger delay in seconds, matching the old FadeUp API. */
  delay?: number
  as?: ElementType
}

/**
 * Fade-and-rise on first view. Replaces FadeUp, which spun up its own
 * useInView (and therefore its own IntersectionObserver + React state) per
 * instance. This holds no state at all — the observer sets a data attribute
 * and CSS does the rest, so nothing re-renders.
 */
export function Reveal({ children, className, delay = 0, as }: RevealProps) {
  const ref = useRef<HTMLElement>(null)
  const Tag = (as ?? 'div') as ElementType

  useEffect(() => observeReveal(ref.current), [])

  return (
    <Tag
      ref={ref}
      className={cn('reveal', className)}
      style={{ '--reveal-delay': `${delay * 1000}ms` } as CSSProperties}
    >
      {children}
    </Tag>
  )
}
