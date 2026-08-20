import { Section, Container } from '../primitives/Layout'
import { RevealHeading } from '../motion/RevealHeading'
import { Reveal } from '../motion/Reveal'
import { ProjectCard } from './ProjectCard'
import { PROJECTS } from '../content/projects'

export function Projects() {
  return (
    <Section id="projects" noise>
      <Container>
        <RevealHeading
          as="h2"
          size="3xl"
          segments={[
            { text: 'Systems built where being wrong is expensive.', className: 'text-fg' },
            { text: 'Four of them, with the trade-offs left in.', className: 'text-fg-subtle' },
          ]}
        />

        <div className="mt-(--spacing-xl) flex flex-col gap-(--spacing-s)">
          {PROJECTS.map((project, i) => (
            <Reveal key={project.id} delay={i * 0.06}>
              <ProjectCard project={project} />
            </Reveal>
          ))}
        </div>
      </Container>
    </Section>
  )
}
