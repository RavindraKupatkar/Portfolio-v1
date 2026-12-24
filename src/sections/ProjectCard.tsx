import { Check, Lock, ExternalLink } from 'lucide-react'
import { GithubMark } from '../primitives/icons/BrandIcons'
import { Pill } from '../primitives/Layout'
import { Diagram } from '../diagram/Diagram'
import { CountUp } from '../motion/CountUp'
import { useSpotlight } from '../lib/usePointerFx'
import type { Project } from '../types/content'

export function ProjectCard({ project }: { project: Project }) {
  const links = project.links ?? {}
  const hasLinks = Boolean(links.repo || links.demo || links.writeup)
  // Writes --mx/--my only; no state, no re-renders. Inert on touch.
  const spotlightRef = useSpotlight<HTMLElement>()

  return (
    <article
      ref={spotlightRef}
      className="spotlight @container rounded-(--radius-card) bg-surface-2 p-(--spacing-s) sm:p-(--spacing-l)"
    >
      <div className="grid gap-(--spacing-l) @4xl:grid-cols-[7fr_5fr] @4xl:gap-(--spacing-xl)">
        {/* ------------------------------------------------------------- */}
        <div>
          <div className="flex flex-wrap items-baseline gap-x-(--spacing-2xs) gap-y-[0.15rem]">
            <h3 className="text-3xl text-fg">{project.title}</h3>
            <span className="font-serif text-lg italic text-fg-subtle">{project.kicker}</span>
          </div>

          <p className="mt-(--spacing-3xs) font-mono text-2xs uppercase tracking-[0.16em] text-fg-faint">
            {project.org}
            {project.period && ` · ${project.period}`}
          </p>

          {/* Headline numbers, above the prose rather than buried in it */}
          {project.metrics && project.metrics.length > 0 && (
            <ul className="mt-(--spacing-s) flex flex-wrap gap-x-(--spacing-m) gap-y-(--spacing-2xs)">
              {project.metrics.map((m) => (
                <li key={m.label} className="flex flex-col">
                  <CountUp metric={m} className="font-mono text-lg text-signal tabular-nums" />
                  <span className="text-2xs text-fg-faint">{m.label}</span>
                </li>
              ))}
            </ul>
          )}

          <div className="mt-(--spacing-s) space-y-(--spacing-2xs) text-sm text-fg-muted">
            <p>
              <span className="text-fg">The problem. </span>
              {project.problem}
            </p>
            <p>
              <span className="text-fg">What I built. </span>
              {project.approach}
            </p>
          </div>

          <ul className="mt-(--spacing-s) space-y-(--spacing-3xs)">
            {project.outcome.map((line) => (
              <li key={line} className="flex items-start gap-(--spacing-2xs) text-sm text-fg-muted">
                <Check size={14} className="mt-[0.28em] shrink-0 text-signal" aria-hidden="true" />
                <span>{line}</span>
              </li>
            ))}
          </ul>

          <div className="mt-(--spacing-s) flex flex-wrap gap-(--spacing-3xs)">
            {project.stack.map((tech) => (
              <Pill key={tech}>{tech}</Pill>
            ))}
          </div>

          {/* Proof links, or an explicit reason there are none. Silence reads
              like an oversight; saying so reads like a constraint. */}
          <div className="mt-(--spacing-s)">
            {hasLinks && (
              <div className="flex flex-wrap gap-(--spacing-xs)">
                {links.repo && (
                  <a
                    href={links.repo}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-(--spacing-3xs) py-(--spacing-3xs) -my-(--spacing-3xs) text-xs text-fg-muted underline underline-offset-4 transition-colors hover:text-fg"
                  >
                    <GithubMark size={14} /> Source
                  </a>
                )}
                {links.demo && (
                  <a
                    href={links.demo}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-(--spacing-3xs) py-(--spacing-3xs) -my-(--spacing-3xs) text-xs text-fg-muted underline underline-offset-4 transition-colors hover:text-fg"
                  >
                    <ExternalLink size={14} aria-hidden="true" /> Live demo
                  </a>
                )}
                {links.writeup && (
                  <a
                    href={links.writeup}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-(--spacing-3xs) py-(--spacing-3xs) -my-(--spacing-3xs) text-xs text-fg-muted underline underline-offset-4 transition-colors hover:text-fg"
                  >
                    <ExternalLink size={14} aria-hidden="true" /> Write-up
                  </a>
                )}
              </div>
            )}

            {!hasLinks && project.confidential && (
              <p className="flex items-center gap-(--spacing-3xs) font-mono text-2xs text-fg-faint">
                <Lock size={12} aria-hidden="true" />
                Client engagement — architecture shown, no public code
              </p>
            )}

            {!hasLinks && !project.confidential && project.linksNote && (
              <p className="flex items-center gap-(--spacing-3xs) font-mono text-2xs text-fg-faint">
                <Lock size={12} aria-hidden="true" />
                {project.linksNote}
              </p>
            )}
          </div>
        </div>

        {/* ------------------------------------------------------------- */}
        <div className="@4xl:pt-(--spacing-2xs)">
          <div className="rounded-(--radius-card) border border-line bg-ink/40 p-(--spacing-s)">
            <Diagram kind={project.diagram} />
          </div>
        </div>
      </div>
    </article>
  )
}
