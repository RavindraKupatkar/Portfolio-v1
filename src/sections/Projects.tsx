import { Section, Container } from '../primitives/Layout'
import { DecodeHeading } from '../motion/DecodeHeading'
import { Reveal } from '../motion/Reveal'
import { useStackable } from '../lib/useStackable'
import { ProjectCard } from './ProjectCard'
import { PROJECTS } from '../content/projects'

export function Projects() {
  // Enables sticky stacking only when the cards actually fit the viewport.
  const stackRef = useStackable<HTMLDivElement>()

  return (
    <Section id="projects" noise>
      <Container>
        <DecodeHeading
          as="h2"
          size="3xl"
          segments={[
            { text: 'Systems built where being wrong is expensive.', className: 'text-fg' },
            { text: 'Five of them, with the trade-offs left in.', className: 'text-fg-subtle' },
          ]}
        />

        {/*
          `card-stack` makes each card sticky so they pile up on scroll, but
          only once useStackable has measured that the tallest card fits the
          viewport — see the comment in lib/useStackable.ts for why that has to
          be measured rather than expressed as a media query.

          The Reveal sits INSIDE the sticky wrapper deliberately: the wrapper
          carries the scroll-driven recede transform, and stacking two
          transforms on one element would have them fight.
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
