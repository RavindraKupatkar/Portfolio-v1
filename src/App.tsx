import { SkipLink } from './chrome/SkipLink'
import { SiteHeader } from './chrome/SiteHeader'
import { Footer } from './chrome/Footer'
import { CrewSprite } from './crew/Crew'
import { Opening } from './sections/Opening'
import { AgentMap } from './sections/AgentMap'
import { RhbCase } from './sections/RhbCase'
import { Cortex } from './sections/Cortex'
import { MoreWork } from './sections/MoreWork'
import { Where } from './sections/Where'
import { Skills } from './sections/Skills'
import { Contact } from './sections/Contact'

export default function App() {
  return (
    <>
      <CrewSprite />
      <SkipLink />
      <SiteHeader />
      <main>
        <Opening />
        <AgentMap />
        <RhbCase />
        <Cortex />
        <MoreWork />
        <Where />
        <Skills />
        <Contact />
      </main>
      <Footer />
    </>
  )
}
