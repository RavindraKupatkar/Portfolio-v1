import { Check } from 'lucide-react'
import { Section, Container } from '../primitives/Layout'
import { DecodeHeading } from '../motion/DecodeHeading'
import { Reveal } from '../motion/Reveal'
import { EXPERIENCE } from '../content/experience'

export function Experience() {
  return (
    <Section id="experience">
      <Container>
        <DecodeHeading
          as="h2"
          size="3xl"
          segments={[
            { text: 'Where the work happened.', className: 'text-fg' },
            { text: 'Banking, pharma, automotive.', className: 'text-fg-subtle' },
          ]}
        />

        <div className="mt-(--spacing-l) flex flex-col">
          {EXPERIENCE.map((entry, i) => (
            <Reveal key={entry.org} delay={i * 0.08}>
              {/* Container query, not a media query: the row responds to its own
                  width, so it is correct wherever it is placed. */}
              <div className="@container border-t border-line py-(--spacing-m)">
                <div className="grid gap-(--spacing-s) @2xl:grid-cols-[minmax(0,1fr)_minmax(0,2.2fr)] @2xl:gap-(--spacing-l)">
                  <div>
                    <p className="font-mono text-2xs uppercase tracking-[0.16em] text-fg-subtle">
                      {entry.period}
                    </p>
                    <p className="mt-[0.15rem] font-mono text-2xs text-fg-faint">{entry.place}</p>
                  </div>

                  <div>
                    <h3 className="text-xl text-fg">{entry.role}</h3>
                    <p className="mt-[0.15rem] text-sm text-fg-muted">
                      {entry.org}
                      {entry.note && <span className="text-fg-faint"> · {entry.note}</span>}
                    </p>

                    <ul className="mt-(--spacing-s) space-y-(--spacing-3xs)">
                      {entry.points.map((point) => (
                        <li
                          key={point}
                          className="flex items-start gap-(--spacing-2xs) text-sm text-fg-muted"
                        >
                          <Check
                            size={14}
                            className="mt-[0.28em] shrink-0 text-signal"
                            aria-hidden="true"
                          />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </Container>
    </Section>
  )
}
