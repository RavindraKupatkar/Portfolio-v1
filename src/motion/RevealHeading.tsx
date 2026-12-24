import { Fragment, useEffect, useRef } from 'react'
import type { CSSProperties, ElementType } from 'react'
import { cn } from '../lib/cn'
import { observeReveal } from '../lib/reveal'
import { Heading } from '../primitives/Layout'

export type Segment = { text: string; className?: string }

type Props = {
  segments: Segment[]
  /** Heading level. Defaults to h2 — the level the old component could not emit. */
  as?: ElementType
  size?: Parameters<typeof Heading>[0]['size']
  center?: boolean
  className?: string
}

/**
 * Section headline with per-segment type treatment and a word-by-word rise.
 *
 * Replaces WordsPullUpMultiStyle, which hardcoded a <div> — that single detail
 * is why the document had no <h2> anywhere and jumped straight from h1 to h3.
 * Rendering through the polymorphic Heading fixes the outline at the source.
 *
 * The stagger is CSS (one transition-delay per word, driven by --i) rather than
 * one motion component per word.
 */
export function RevealHeading({
  segments,
  as = 'h2',
  size = '4xl',
  center = false,
  className,
}: Props) {
  const ref = useRef<HTMLElement>(null)
  useEffect(() => observeReveal(ref.current), [])

  // Flatten segments to words, each keeping its segment's styling.
  const words: Segment[] = []
  for (const seg of segments) {
    for (const word of seg.text.split(' ')) {
      if (word) words.push({ text: word, className: seg.className })
    }
  }

  return (
    <Heading
      as={as}
      size={size}
      ref={ref}
      className={cn('reveal-stagger', center && 'text-center', className)}
    >
      {words.map((word, i) => (
        // The space sits between the inline-block spans so text reads as words.
        <Fragment key={`${word.text}-${i}`}>
          {i > 0 && ' '}
          <span className={word.className} style={{ '--i': i } as CSSProperties}>
            {word.text}
          </span>
        </Fragment>
      ))}
    </Heading>
  )
}
