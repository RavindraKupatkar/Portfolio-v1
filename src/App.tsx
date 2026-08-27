import { SkipLink } from './chrome/SkipLink'
import { SiteHeader } from './chrome/SiteHeader'
import { ScrollProgress } from './chrome/ScrollProgress'
import { Footer } from './chrome/Footer'
import { Hero } from './sections/Hero'
import { Metrics } from './sections/Metrics'
import { About } from './sections/About'
import { Projects } from './sections/Projects'
import { PullQuote } from './sections/PullQuote'
import { Experience } from './sections/Experience'
import { Skills } from './sections/Skills'
import { Notes } from './sections/Notes'
import { Contact } from './sections/Contact'

/**
 * Composition only.
 *
 * This file was 368 lines holding all six sections, the animation helpers and
 * every design token as inline styles.
 */
export default function App() {
  return (
    <>
      <SkipLink />
      <ScrollProgress />
      <SiteHeader />

      <main className="bg-ink">
        <Hero />
        <Metrics />
        <About />
        <Projects />
        <PullQuote />
        <Experience />
        <Skills />
        <Notes />
        <Contact />
      </main>

      <Footer />
    </>
  )
}
