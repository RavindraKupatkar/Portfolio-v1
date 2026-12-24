import { Section, Container } from '../primitives/Layout'
import { RevealHeading } from '../motion/RevealHeading'
import { Reveal } from '../motion/Reveal'
import { useStackable } from '../lib/useStackable'
import { ProjectCard } from './ProjectCard'
import { PROJECTS } from '../content/projects'

/**
 * The heading counts the cards out loud, so the number has to come from the
 * array rather than the copy. It said "Five of them" while five was true and
 * would have quietly started lying the moment a sixth was added.
 */
const COUNT_WORDS = [
  'None', 'One', 'Two', 'Three', 'Four', 'Five',
  'Six', 'Seven', 'Eight', 'Nine', 'Ten',
]
const countWord = (n: number) => COUNT_WORDS[n] ?? String(n)

export function Projects() {
  // Enables sticky stacking only when the cards actually fit the viewport.
  const stackRef = useStackable<HTMLDivElement>()

  return (
    <Section id="projects" noise>
      <Container>
        <RevealHeading
          as="h2"
          size="3xl"
          segments={[
            { text: 'Systems built where being wrong is expensive.', className: 'text-fg' },
            {
              text: `${countWord(PROJECTS.length)} of them, with the trade-offs left in.`,
              className: 'text-fg-subtle',
            },
          ]}
        />

        {/*
          `card-stack` makes each card sticky so they pile up on scroll, but
          only once useStackable has measured that the tallest card fits the
          viewport — see the comment in lib/useStackable.ts for why that has to
          be measured rather than expressed as a media query.

          The Reveal sits INSIDE the sticky wrapper so its transform never
          applies to the sticky element itself.
        */}
        <div
          ref={stackRef}
          className="card-stack mt-(--spacing-xl) flex flex-col gap-(--spacing-s)"
        >
          {PROJECTS.map((project) => (
            <div key={project.id}>
              <Reveal>
                <ProjectCard project={project} />
              </Reveal>
            </div>
          ))}
        </div>
      </Container>
    </Section>
  )
}
