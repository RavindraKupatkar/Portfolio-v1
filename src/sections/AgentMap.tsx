import type { ReactNode } from 'react'
import { CREW, TEAM_NAMES, type CrewId, type Team } from '../content/crew.ts'
import { Crew } from '../crew/Crew.tsx'
import { TEAM } from '../crew/figure.ts'

type Layer = {
  title: string
  text: string
  crew: CrewId
  role?: string
  href: string
  link: string
  check?: boolean
  icon: ReactNode
}

// icons are drawn around the centre of the layer's top face
const LAYERS: Layer[] = [
  {
    title: 'What goes in', text: 'Chat messages, bill photos, documents', crew: 'intent', href: '#rhb', link: 'See bill reading at RHB',
    icon: (
      <>
        <path className="face" d="M-38 2L8-30L44-6L-2 26Z" />
        <path d="M-20-2L8-21M-9 5L19-14M2 12L17 2" />
      </>
    ),
  },
  {
    title: 'Agent core', text: 'The models and the graph that decide the next step', crew: 'clarify', href: '#cortexiq', link: 'See CortexIQ',
    icon: (
      <>
        <path d="M-40 4L-4-18L36-2L0 20ZM-40 4L36-2" />
        {[[-40, 4], [-4, -18], [36, -2], [0, 20]].map(([x, y]) => <circle key={x} className="face" cx={x} cy={y} r="7" />)}
      </>
    ),
  },
  {
    title: 'Memory and search', text: 'What the agent keeps and what it looks up', crew: 'librarian', href: '#bank-search', link: 'See bank product search',
    icon: [-30, 24].map((x) => [8, -2, -12].map((y) => <ellipse key={`${x} ${y}`} className="face" cx={x} cy={y} rx="22" ry="9" />)),
  },
  {
    title: 'Tools', text: 'Actions the agent can take, and how they are attacked', crew: 'forger', role: 'attacking it', href: '#agentshield', link: 'See AgentShield',
    icon: [[-44, -4], [-6, -22], [-6, 14], [32, -4]].map(([x, y]) => (
      <path key={`${x} ${y}`} className="face" d={`M${x} ${y}l14-8 14 8-14 8zM${x} ${y}v11l14 8v-11M${x + 28} ${y}v11l-14 8`} />
    )),
  },
  {
    title: 'Guardrails', text: 'Personal data masked, unsafe replies rejected', crew: 'redact', href: '#cortexiq', link: 'See the CortexIQ gate', check: true,
    icon: <path d={[0, 1, 2, 3, 4, 5, 6].map((i) => `M${18 * i - 88} ${7.6 * i - 9}l60-30M${18 * i - 88} ${9 - 7.6 * i}l60 30`).join('')} />,
  },
  {
    title: 'Judge', text: 'A model grades the whole chat and must quote it for each criticism', crew: 'judge', href: '#rhb', link: 'See the RHB eval harness', check: true,
    icon: (
      <>
        <ellipse className="face" cx="-8" cy="-8" rx="30" ry="17" />
        <path className="thick" d="M16 2l30 20M-20-9l9 6 15-13" />
      </>
    ),
  },
  {
    title: 'Gate', text: '8 release checks before the assistant is deployed', crew: 'gate', href: '#rhb', link: 'See the RHB release gate', check: true,
    icon: <path className="thick" d="M-42 10v-40M42 10v-40M-42-22h84M-42-10h84M-42 2h84" />,
  },
]

export function AgentMap() {
  return (
    <section id="map" className="band paper">
      <div className="wrap">
        <h2>An AI agent, taken apart</h2>
        <p className="map-lede">Seven layers, each with a crew member and the work that proves it. The teal layers are checks that stop a mistake.</p>
        <ol className="layers">
          {LAYERS.map((l, i) => {
            const name = CREW.find((m) => m.id === l.crew)!.name
            return (
              <li key={l.title} className={l.check ? 'check' : undefined}>
                <div className="art">
                  {/* upper layers are drawn over lower ones */}
                  <svg className="plate" viewBox="-140 -60 280 135" style={{ zIndex: LAYERS.length - i }} aria-hidden="true">
                    <path className="side" d="M-138 0L0 58v15L-138 15Z" />
                    <path className="side" d="M138 0L0 58v15L138 15Z" />
                    <path className="top" d="M0-58L138 0L0 58L-138 0Z" />
                    <g className="icon" transform="scale(1.15)">{l.icon}</g>
                  </svg>
                  <Crew id={l.crew} className="on-layer" />
                </div>
                <div className="label">
                  <h3>
                    {l.title}
                    {l.check && (
                      <>
                        {' '}
                        <span className="tag">Check</span>
                      </>
                    )}
                  </h3>
                  <p>{l.text}</p>
                  <p className="who">
                    {name}
                    {l.role && `, ${l.role}`}
                  </p>
                  <a href={l.href}>{l.link}</a>
                </div>
              </li>
            )
          })}
        </ol>

        <details className="crew-all">
          <summary>Meet all {CREW.length}</summary>
          <p className="crew-lede">{CREW.length - 1} crew members and me, in four teams.</p>
          {(Object.keys(TEAM_NAMES) as Team[]).map((team) => {
            const members = CREW.filter((m) => m.team === team)
            return (
              <div key={team} style={{ borderColor: team === 'ravindra' ? 'var(--color-ink)' : TEAM[team][0] }} className="team">
                <h3>
                  {TEAM_NAMES[team]}
                  {team !== 'ravindra' && ` (${members.length})`}
                </h3>
                <ul>
                  {members.map((m) => (
                    <li key={m.id}>
                      <Crew id={m.id} />
                      <p>
                        <b>{m.name}</b> {m.job}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            )
          })}
        </details>
      </div>
    </section>
  )
}
