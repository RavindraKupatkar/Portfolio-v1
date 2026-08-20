import { motion, useInView } from 'framer-motion'
import { useRef, ReactNode } from 'react'

const EASE = [0.16, 1, 0.3, 1] as const

/** Splits a string into words that slide up on first view. */
export function WordsPullUp({
  text,
  className = '',
  showAsterisk = false,
}: { text: string; className?: string; showAsterisk?: boolean }) {
  const words = text.split(' ')
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true })
  return (
    <span ref={ref} className={`inline-flex flex-wrap ${className}`}>
      {words.map((word, i) => {
        const isLast = i === words.length - 1
        return (
          <motion.span
            key={i}
            initial={{ y: 20, opacity: 0 }}
            animate={inView ? { y: 0, opacity: 1 } : {}}
            transition={{ delay: i * 0.08, duration: 0.7, ease: EASE }}
            className="relative inline-block"
          >
            {word}
            {isLast && showAsterisk && (
              <span className="absolute top-[0.65em] -right-[0.3em] text-[0.31em]">*</span>
            )}
            {!isLast && '\u00A0'}
          </motion.span>
        )
      })}
    </span>
  )
}

export type Segment = { text: string; className?: string }

/** Same pull-up, but each segment keeps its own type treatment. */
export function WordsPullUpMultiStyle({
  segments,
  className = '',
  center = true,
}: { segments: Segment[]; className?: string; center?: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true })
  const words: Segment[] = []
  segments.forEach((seg) =>
    seg.text.split(' ').forEach((w) => words.push({ text: w, className: seg.className }))
  )
  return (
    <div ref={ref} className={className}>
      <span className={`inline-flex flex-wrap ${center ? 'justify-center' : ''}`}>
        {words.map((w, i) => (
          <motion.span
            key={i}
            initial={{ y: 20, opacity: 0 }}
            animate={inView ? { y: 0, opacity: 1 } : {}}
            transition={{ delay: i * 0.05, duration: 0.7, ease: EASE }}
            className={`inline-block ${w.className ?? ''}`}
          >
            {w.text}&nbsp;
          </motion.span>
        ))}
      </span>
    </div>
  )
}

/** Generic fade-up wrapper used for body copy, cards and CTAs. */
export function FadeUp({
  children,
  delay = 0,
  className = '',
  y = 20,
}: { children: ReactNode; delay?: number; className?: string; y?: number }) {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, margin: '-80px' })
  return (
    <motion.div
      ref={ref}
      initial={{ y, opacity: 0 }}
      animate={inView ? { y: 0, opacity: 1 } : {}}
      transition={{ delay, duration: 0.8, ease: EASE }}
      className={className}
    >
      {children}
    </motion.div>
  )
}
