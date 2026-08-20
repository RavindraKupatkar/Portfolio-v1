import { ArrowUpRight } from 'lucide-react'
import { Section, Container } from '../primitives/Layout'
import { RevealHeading } from '../motion/RevealHeading'
import { Reveal } from '../motion/Reveal'
import { NOTES } from '../content/notes'

/**
 * Short technical notes.
 *
 * Renders nothing at all while NOTES is empty, so the section can ship today
 * and appear the moment there is something real to put in it — no placeholder
 * content, no retrofit later.
 */
export function Notes() {
  if (NOTES.length === 0) return null

  return (
    <Section id="notes">
      <Container>
        <RevealHeading
          as="h2"
          size="3xl"
          segments={[
            { text: 'Notes.', className: 'text-fg' },
            { text: 'Things worth writing down.', className: 'text-fg-subtle' },
          ]}
        />

        <ul className="mt-(--spacing-l) flex flex-col">
          {NOTES.map((note, i) => (
            <Reveal as="li" key={note.slug} delay={i * 0.06}>
              <a
                href={note.href ?? `#${note.slug}`}
                className="group flex flex-col gap-(--spacing-3xs) border-t border-line py-(--spacing-m) transition-colors hover:bg-cream/[0.03]"
              >
                <span className="font-mono text-2xs uppercase tracking-[0.16em] text-fg-faint">
                  {note.date}
                </span>
                <span className="flex items-start gap-(--spacing-2xs) text-xl text-fg">
                  {note.title}
                  <ArrowUpRight
                    size={18}
                    aria-hidden="true"
                    className="mt-[0.2em] shrink-0 text-fg-subtle transition-transform group-hover:translate-x-[2px] group-hover:-translate-y-[2px]"
                  />
                </span>
                <span className="measure text-sm text-fg-muted">{note.summary}</span>
              </a>
            </Reveal>
          ))}
        </ul>
      </Container>
    </Section>
  )
}
