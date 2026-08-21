import { Section, Container, Pill } from '../primitives/Layout'
import { DecodeHeading } from '../motion/DecodeHeading'
import { Reveal } from '../motion/Reveal'
import { SKILLS } from '../content/skills'

export function Skills() {
  return (
    <Section id="skills" noise>
      <Container>
        <DecodeHeading
          as="h2"
          size="3xl"
          segments={[{ text: 'The stack, grouped by what it actually does.', className: 'text-fg' }]}
        />

        {/* `grid-cards` is intrinsic — repeat(auto-fit, minmax(min(100%, 20rem), 1fr)).
            It reflows 1 -> 2 -> 3 -> 4 columns continuously from 320px to 4K with
            no breakpoints at all, replacing `sm:grid-cols-2 lg:grid-cols-3`. */}
        <div className="mt-(--spacing-l) grid-cards">
          {SKILLS.map((group, i) => (
            <Reveal key={group.group} delay={i * 0.05}>
              <div className="h-full rounded-(--radius-card) bg-surface-2 p-(--spacing-s)">
                <h3 className="text-base text-fg">{group.group}</h3>
                <div className="mt-(--spacing-s) flex flex-wrap gap-(--spacing-3xs)">
                  {group.items.map((item) => (
                    <Pill key={item}>{item}</Pill>
                  ))}
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </Container>
    </Section>
  )
}
