import { ArrowRight, Download, Mail } from 'lucide-react'
import { GithubMark, LinkedInMark } from '../primitives/icons/BrandIcons'
import { Section, Container, Eyebrow } from '../primitives/Layout'
import { RevealHeading } from '../motion/RevealHeading'
import { useMagnetic } from '../lib/usePointerFx'
import { SITE, LINKS } from '../content/site'

export function Contact() {
  const emailRef = useMagnetic<HTMLAnchorElement>()

  return (
    <Section id="contact">
      <Container>
        <div className="flex flex-col items-center gap-(--spacing-m) rounded-(--radius-card) bg-surface-1 px-(--spacing-s) py-(--spacing-xl) text-center sm:px-(--spacing-l)">
          <Eyebrow>{SITE.availability}</Eyebrow>

          <RevealHeading
            as="h2"
            size="5xl"
            center
            className="measure mx-auto"
            segments={[
              { text: 'If you are building agents that', className: 'text-fg' },
              { text: 'have to hold up', className: 'font-serif italic text-fg' },
              { text: 'in production, we should talk.', className: 'text-fg' },
            ]}
          />

          <p className="measure-narrow text-sm text-fg-muted">{SITE.availabilityDetail}</p>

          <div className="mt-(--spacing-2xs) flex flex-wrap items-center justify-center gap-(--spacing-2xs)">
            <a
              ref={emailRef}
              href={`mailto:${LINKS.email}`}
              className="group flex items-center gap-(--spacing-2xs) rounded-(--radius-pill) bg-cream py-[0.35rem] pl-(--spacing-s) pr-[0.35rem] text-sm font-bold text-ink transition-[gap] hover:gap-(--spacing-xs)"
            >
              {LINKS.email}
              <span className="flex size-9 items-center justify-center rounded-(--radius-pill) bg-ink text-cream transition-transform group-hover:scale-110">
                <ArrowRight size={16} aria-hidden="true" />
              </span>
            </a>

            <a
              href={LINKS.resume}
              download
              className="flex items-center gap-(--spacing-2xs) rounded-(--radius-pill) border border-line-strong px-(--spacing-s) py-(--spacing-2xs) text-sm text-fg transition-colors hover:bg-cream/10"
            >
              <Download size={15} aria-hidden="true" /> Download resume
            </a>
          </div>

          <ul className="flex items-center justify-center gap-(--spacing-s)">
            <li>
              <a
                href={`mailto:${LINKS.email}`}
                aria-label="Email"
                className="block p-(--spacing-2xs) -m-(--spacing-2xs) text-fg-subtle transition-colors hover:text-fg"
              >
                <Mail size={19} aria-hidden="true" />
              </a>
            </li>
            <li>
              <a
                href={LINKS.linkedin}
                target="_blank"
                rel="noreferrer"
                aria-label="LinkedIn"
                className="block p-(--spacing-2xs) -m-(--spacing-2xs) text-fg-subtle transition-colors hover:text-fg"
              >
                <LinkedInMark size={19} />
              </a>
            </li>
            <li>
              <a
                href={LINKS.github}
                target="_blank"
                rel="noreferrer"
                aria-label="GitHub"
                className="block p-(--spacing-2xs) -m-(--spacing-2xs) text-fg-subtle transition-colors hover:text-fg"
              >
                <GithubMark size={19} />
              </a>
            </li>
          </ul>
        </div>
      </Container>
    </Section>
  )
}
