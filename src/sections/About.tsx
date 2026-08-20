import { Section, Container, Eyebrow } from '../primitives/Layout'
import { RevealHeading } from '../motion/RevealHeading'
import { RevealWords } from '../motion/RevealWords'
import { Reveal } from '../motion/Reveal'
import { PORTRAIT } from '../content/site'

/**
 * NOTE — flagged for confirmation: the copy says "Three and a half years", but
 * Jun 2023 -> Aug 2026 is 3 years 2 months. Left verbatim rather than silently
 * edited, because it is a factual claim, not a formatting one.
 */
const BIO =
  'Three and a half years building production AI: three at Tata Consultancy Services across banking, pharmaceutical and automotive clients, and now at RHB Banking Group in Kuala Lumpur, where I own evaluation strategy for the division’s LLM applications. The work I care about is the unglamorous half — deciding what has to be true before a system is allowed near a customer.'

export function About() {
  return (
    <Section id="about">
      <Container>
        <div className="rounded-(--radius-card) bg-surface-1 px-(--spacing-s) py-(--spacing-xl) @container sm:px-(--spacing-l)">
          <div className="flex flex-col items-center gap-(--spacing-l) text-center">
            <Eyebrow>Agentic AI</Eyebrow>

            <RevealHeading
              as="h2"
              size="5xl"
              center
              className="measure mx-auto"
              segments={[
                { text: 'I am Ravindra Kupatkar,', className: 'text-fg' },
                { text: 'an agentic AI engineer.', className: 'font-serif italic text-fg' },
                {
                  text: 'I build systems that have to survive auditors, adversaries and latency budgets.',
                  className: 'text-fg',
                },
              ]}
            />

            {/* Portrait renders only once PORTRAIT is set in content/site.ts.
                Explicit width/height reserve the box so CLS stays under budget. */}
            {PORTRAIT && (
              <Reveal className="shrink-0">
                <img
                  src={PORTRAIT.src}
                  width={PORTRAIT.width}
                  height={PORTRAIT.height}
                  alt={PORTRAIT.alt}
                  loading="lazy"
                  decoding="async"
                  className="size-40 rounded-(--radius-pill) border border-line object-cover sm:size-48"
                />
              </Reveal>
            )}

            <RevealWords
              text={BIO}
              className="measure mx-auto text-base leading-relaxed text-fg-muted"
            />
          </div>
        </div>
      </Container>
    </Section>
  )
}
