import { SITE } from '../content/site'
import { Container } from '../primitives/Layout'

/** Build-time year. A runtime new Date() would be frozen by prerendering and
 *  drift after New Year; see BUILD_YEAR in vite.config.ts. */
declare const __BUILD_YEAR__: string

/**
 * Previously nested INSIDE <section id="contact">, which is not what a footer
 * is. Now a sibling of <main>.
 */
export function Footer() {
  return (
    <footer className="px-(--spacing-gutter) pb-(--spacing-l)">
      <Container className="flex flex-col items-center justify-between gap-(--spacing-2xs) border-t border-line pt-(--spacing-s) font-mono text-2xs text-fg-faint sm:flex-row">
        <span>
          © {__BUILD_YEAR__} {SITE.name}
        </span>
        <span>
          {SITE.location} · {SITE.timezone}
        </span>
      </Container>
    </footer>
  )
}
