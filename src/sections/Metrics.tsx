import { Container } from '../primitives/Layout'
import { Reveal } from '../motion/Reveal'
import { CountUp } from '../motion/CountUp'
import { IMPACT } from '../content/metrics'

/**
 * The impact strip.
 *
 * Sits directly under the hero so the hard numbers land inside the 7–10 second
 * window a recruiter actually spends on a first visit. Every figure here is
 * already claimed in content/projects.ts — this just stops them being buried
 * three paragraphs into a card.
 *
 * Set in mono so numbers read as instrument output rather than marketing.
 */
export function Metrics() {
  if (IMPACT.length === 0) return null

  return (
    <section
      aria-label="Impact at a glance"
      className="border-y border-line px-(--spacing-gutter) py-(--spacing-l)"
    >
      <Container>
        <ul className="grid grid-cols-2 gap-(--spacing-m) lg:grid-cols-4">
          {IMPACT.map((metric, i) => (
            <Reveal
              as="li"
              key={metric.label}
              delay={i * 0.06}
              className="flex flex-col gap-[0.15rem]"
            >
              <CountUp metric={metric} className="font-mono text-2xl text-signal tabular-nums" />
              <span className="text-xs text-fg-muted">{metric.label}</span>
              <span className="font-mono text-2xs text-fg-faint">{metric.note}</span>
            </Reveal>
          ))}
        </ul>
      </Container>
    </section>
  )
}
