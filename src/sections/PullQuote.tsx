import { Section, Container } from '../primitives/Layout'
import { Reveal } from '../motion/Reveal'

/**
 * A single editorial beat between Projects and Experience.
 *
 * Deliberately one, and deliberately drawn from the About copy rather than
 * invented: it restates the site's thesis at the point where a reader has just
 * finished five dense project cards and needs somewhere to rest.
 *
 * <blockquote> + <cite> rather than a styled <p>, so the quotation is
 * structurally a quotation.
 */
export function PullQuote() {
  return (
    <Section>
      <Container width="measure" className="text-center">
        <Reveal>
          <figure className="m-0 border-y border-line py-(--spacing-xl)">
            <blockquote className="m-0">
              <p className="font-serif text-3xl italic leading-tight text-fg">
                “The work I care about is the unglamorous half — deciding what has to
                be true before a system is allowed near a customer.”
              </p>
            </blockquote>
            <figcaption className="mt-(--spacing-s) font-mono text-2xs uppercase tracking-[0.2em] text-fg-faint">
              On evaluation strategy
            </figcaption>
          </figure>
        </Reveal>
      </Container>
    </Section>
  )
}
