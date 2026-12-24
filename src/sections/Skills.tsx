import { Fragment } from 'react'
import { cardId, PROJECTS } from '../content/projects.ts'
import { ALSO_IN_CV, SKILLS } from '../content/skills.ts'

const SHORT: Record<string, string> = {
  rhb: 'RHB',
  cortexiq: 'CortexIQ',
  'bank-search': 'bank search',
  contracts: 'contracts',
  complaints: 'complaints',
  'qa-generator': 'QA generator',
  agentshield: 'AgentShield',
  'agentic-rag': 'RAG reports',
}

/* which plate of the agent drawing lights up, top is input. The platform is around all of them. */
const PLATE: Record<string, number> = {
  'Reading input': 0,
  'Agent core': 1,
  'Memory and search': 2,
  'Tools and security': 3,
  Guardrails: 4,
  'Judge and gate': 5,
}

/* neighbours used in the same work share one set of links */
function grouped(skills: (typeof SKILLS)[number]['skills']) {
  const groups: { names: string[]; projects: string[] }[] = []
  for (const s of skills) {
    const last = groups.at(-1)
    if (last && last.projects.join() === s.projects.join()) last.names.push(s.name)
    else groups.push({ names: [s.name], projects: s.projects })
  }
  return groups
}

export function Skills() {
  return (
    <section id="skills" className="band paper">
      <div className="wrap">
        <h2>Skills, on the part where I used them</h2>
        <svg width="0" height="0" aria-hidden="true" style={{ position: 'absolute' }}>
          <symbol id="plate" viewBox="0 0 68 34">
            <path d="M34 1L66 15L34 29L2 15ZM2 15v4l32 14 32-14v-4L34 29Z" />
          </symbol>
        </svg>
        <ul className="layers">
          {SKILLS.map(({ layer, skills }) => {
            const lit = PLATE[layer]
            return (
              <li key={layer} className={layer === 'Guardrails' || layer === 'Judge and gate' ? 'check' : undefined}>
                <svg viewBox="0 0 80 112" aria-hidden="true">
                  {/* bottom plate first; a gap opens above the lit one so its top shows */}
                  {[5, 4, 3, 2, 1, 0].map((i) => (
                    <use key={i} href="#plate" x="6" y={4 + i * 11 + (lit === undefined ? 6 : i < lit ? 0 : 12)} width="68" height="34" className={i === lit ? 'on' : undefined} />
                  ))}
                  {lit === undefined && <rect x="1" y="1" width="78" height="110" rx="10" />}
                </svg>
                <h3>{layer}</h3>
                <ul>
                  {grouped(skills).map((g) => (
                    <li key={g.names[0]}>
                      <b>{g.names.join(', ')}</b>
                      {g.projects.map((id) => (
                        <Fragment key={id}>
                          {' '}
                          <a href={`#${cardId(PROJECTS.find((p) => p.id === id)!)}`}>{SHORT[id]}</a>
                        </Fragment>
                      ))}
                    </li>
                  ))}
                </ul>
              </li>
            )
          })}
        </ul>
        <p className="also">Also in my CV: {ALSO_IN_CV.join(', ')}.</p>
      </div>
    </section>
  )
}
