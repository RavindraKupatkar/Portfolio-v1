import type { ElementType, ReactNode, ComponentPropsWithoutRef } from 'react'
import { cn } from '../lib/cn'

/**
 * Polymorphic props helper.
 *
 * React 19 makes `ref` a normal prop, so components can take an `as` prop
 * without any forwardRef machinery.
 */
export type Poly<E extends ElementType, P = object> = P &
  Omit<ComponentPropsWithoutRef<E>, keyof P | 'as'> & { as?: E }

/* -------------------------------------------------------------------------- */
/*  Section                                                                   */
/* -------------------------------------------------------------------------- */
/**
 * Owns vertical rhythm and the page gutter. Between this and Container, every
 * `px-4 md:px-8 py-20 md:py-28 mx-auto max-w-6xl` chain in the old App.tsx
 * disappears — a large share of the 96 breakpoint prefixes it used to carry.
 */
export function Section({
  id,
  children,
  className,
  noise = false,
  deferred = true,
}: {
  id?: string
  children: ReactNode
  className?: string
  noise?: boolean
  deferred?: boolean
}) {
  return (
    <section
      id={id}
      className={cn(
        'relative px-(--spacing-gutter) py-(--spacing-section)',
        deferred && 'deferred',
        className
      )}
    >
      {noise && (
        <div className="bg-noise pointer-events-none absolute inset-0 opacity-[0.15]" aria-hidden="true" />
      )}
      <div className="relative">{children}</div>
    </section>
  )
}

/* -------------------------------------------------------------------------- */
/*  Container                                                                 */
/* -------------------------------------------------------------------------- */
const widths = {
  content: 'max-w-(--container-content)',
  measure: 'measure',
  narrow: 'measure-narrow',
  full: '',
} as const

export function Container({
  children,
  width = 'content',
  className,
}: {
  children: ReactNode
  width?: keyof typeof widths
  className?: string
}) {
  return <div className={cn('mx-auto w-full', widths[width], className)}>{children}</div>
}

/* -------------------------------------------------------------------------- */
/*  Heading                                                                   */
/* -------------------------------------------------------------------------- */
const headingSizes = {
  display: 'text-(length:--text-display) leading-[0.85] tracking-[-0.055em]',
  '6xl': 'text-6xl',
  '5xl': 'text-5xl',
  '4xl': 'text-4xl',
  '3xl': 'text-3xl',
  '2xl': 'text-2xl',
  xl: 'text-xl',
  lg: 'text-lg',
  base: 'text-base',
} as const

/**
 * Defaults to <h2>, which is the level that was missing entirely — the old
 * headline component hardcoded <div>, so the document jumped h1 -> h3 with no
 * h2 anywhere.
 */
export function Heading<E extends ElementType = 'h2'>({
  as,
  size = '4xl',
  className,
  children,
  ...rest
}: Poly<E, { size?: keyof typeof headingSizes; children?: ReactNode }>) {
  const Tag = (as ?? 'h2') as ElementType
  return (
    <Tag className={cn(headingSizes[size], className)} {...rest}>
      {children}
    </Tag>
  )
}

/* -------------------------------------------------------------------------- */
/*  Eyebrow                                                                   */
/* -------------------------------------------------------------------------- */
/** The small uppercase label above a headline. Was `text-[10px]` — now floored at 12px. */
export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p
      className={cn(
        'font-mono text-2xs uppercase tracking-[0.22em] text-fg-subtle',
        className
      )}
    >
      {children}
    </p>
  )
}

/* -------------------------------------------------------------------------- */
/*  Pill                                                                      */
/* -------------------------------------------------------------------------- */
export function Pill({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-(--radius-pill) border border-line px-(--spacing-2xs) py-[0.25em] font-mono text-2xs text-fg-subtle',
        className
      )}
    >
      {children}
    </span>
  )
}
