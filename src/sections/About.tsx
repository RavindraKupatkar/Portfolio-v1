import { Section, Container, Eyebrow } from '../primitives/Layout'
import { RevealHeading } from '../motion/RevealHeading'
import { RevealWords } from '../motion/RevealWords'
import { Reveal } from '../motion/Reveal'
import { PORTRAIT } from '../content/site'

/**
 * "Three and a half years" checks out once the TCS internship is counted:
 * Feb 2023 -> Jun 2026 at TCS is 3y 5m, plus RHB from Jul 2026 — about 3y 7m
 * total, so the claim is if anything conservative.
 *
 * "three at TCS" was the inaccurate part and is now "most of it", since TCS
 * alone is already three and a half years.
 */
const BIO =
  'Three and a half years building production AI: most of it at Tata Consultancy Services across banking, pharmaceutical and automotive clients, and now at RHB Banking Group in Kuala Lumpur, where I own evaluation strategy for the division’s LLM applications. The work I care about is the unglamorous half — deciding what has to be true before a system is allowed near a customer.'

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
                  text: 'Built it — multi-agent systems for banks, pharma and automotive. Broke it — red-teaming agentic AI as independent research. Now I decide what’s allowed to ship.',
                  className: 'text-fg',
                },
              ]}
            />

            {/* Renders only once PORTRAIT is set in content/site.ts.
                Explicit width/height reserve the box so the load costs no CLS. */}
            {PORTRAIT && (
              <Reveal className="shrink-0">
                <picture>
                  <source srcSet={PORTRAIT.avif} type="image/avif" />
                  <source srcSet={PORTRAIT.webp} type="image/webp" />
                  <img
                    src={PORTRAIT.jpg}
                    width={PORTRAIT.width}
                    height={PORTRAIT.height}
                    alt={PORTRAIT.alt}
                    loading="lazy"
                    decoding="async"
                    className="size-36 rounded-(--radius-pill) border border-line object-cover sm:size-44"
                  />
                </picture>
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
