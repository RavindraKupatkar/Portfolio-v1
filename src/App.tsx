import { useEffect } from 'react'
import { start } from './motion/motion.ts'
import { SkipLink } from './chrome/SkipLink'
import { SiteHeader } from './chrome/SiteHeader'
import { Footer } from './chrome/Footer'
import { CrewSprite } from './crew/Crew'
import { Opening } from './sections/Opening'
import { AgentMap } from './sections/AgentMap'
import { Evaluate } from './sections/RhbCase'
import { Samples } from './sections/Samples'
import { Projects } from './sections/Projects'
import { Where } from './sections/Where'
import { Skills } from './sections/Skills'
import { Contact } from './sections/Contact'

export default function App() {
  useEffect(start, [])
  return (
    <>
      <CrewSprite />
      <SkipLink />
      <SiteHeader />
      <main>
        <Opening />
        <Evaluate />
        <Samples />
        <AgentMap />
        <Projects />
        <Where />
        <Skills />
        <Contact />
      </main>
      <Footer />
    </>
  )
}
