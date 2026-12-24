import { useEffect, useRef, useState } from 'react'
import { ArrowRight, Check, Copy, Download, Mail } from 'lucide-react'
import { GithubMark, LinkedInMark } from '../primitives/icons/BrandIcons'
import { Section, Container, Eyebrow } from '../primitives/Layout'
import { RevealHeading } from '../motion/RevealHeading'
import { useMagnetic } from '../lib/usePointerFx'
import { SITE, LINKS } from '../content/site'

/**
 * Copy to clipboard, with a fallback for insecure contexts.
 *
 * `navigator.clipboard` is undefined on plain http (and can reject when the
 * document is not focused), so the deprecated `execCommand` path stays as a
 * backstop. Returns whether it worked, because the UI must not claim success
 * it did not have.
 */
async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text)
      return true
    }
  } catch {
    // fall through to the legacy path
  }

  try {
    const ta = document.createElement('textarea')
    ta.value = text
    ta.setAttribute('readonly', '')
    // Off-screen rather than display:none — a hidden element cannot be selected.
    ta.style.cssText = 'position:fixed;top:-9999px;opacity:0'
    document.body.appendChild(ta)
    ta.select()
    const ok = document.execCommand('copy')
    document.body.removeChild(ta)
    return ok
  } catch {
    return false
  }
}

export function Contact() {
  const emailRef = useMagnetic<HTMLAnchorElement>()

  /** null = idle, true = copied, false = the copy failed. */
  const [copied, setCopied] = useState<boolean | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  useEffect(() => () => clearTimeout(timer.current), [])

  const onCopy = async () => {
    const ok = await copyText(LINKS.email)
    setCopied(ok)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setCopied(null), 2400)
  }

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

            {/*
              A `mailto:` does nothing at all on a machine with no registered
              mail handler — no error, no dialog — which is indistinguishable
              from a broken link. This is the escape hatch, and deliberately
              NOT magnetic: it is the control people reach for once the pill
              has already appeared to fail.
            */}
            <button
              type="button"
              onClick={onCopy}
              className="flex items-center gap-(--spacing-2xs) rounded-(--radius-pill) border border-line-strong px-(--spacing-s) py-(--spacing-2xs) text-sm text-fg transition-colors hover:bg-cream/10"
            >
              {copied === true ? (
                <Check size={15} aria-hidden="true" />
              ) : (
                <Copy size={15} aria-hidden="true" />
              )}
              {copied === true && 'Copied'}
              {copied === false && 'Press Ctrl+C'}
              {copied === null && 'Copy address'}
            </button>

            <a
              href={LINKS.resume}
              download
              className="flex items-center gap-(--spacing-2xs) rounded-(--radius-pill) border border-line-strong px-(--spacing-s) py-(--spacing-2xs) text-sm text-fg transition-colors hover:bg-cream/10"
            >
              <Download size={15} aria-hidden="true" /> Download resume
            </a>
          </div>

          {/*
            Sighted feedback is the button's own label swap; this carries the
            same news to assistive tech. It is sr-only rather than a visible
            paragraph because the card is a flex column with `gap-(--spacing-m)`
            — a visible node would add a full gap of dead space while idle.
          */}
          <p role="status" className="sr-only">
            {copied === true && `${LINKS.email} copied to clipboard`}
            {copied === false && 'Could not copy automatically. The address is shown above.'}
          </p>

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
