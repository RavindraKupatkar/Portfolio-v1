import type { ReactNode } from 'react'
import { cardId, PROJECTS } from '../content/projects.ts'

/* a sheet of paper with a folded corner and a few lines of text */
const Sheet = ({ x, y, w = 56, h = 74, lines = true }: { x: number; y: number; w?: number; h?: number; lines?: boolean }) => (
  <>
    <path className="pt" d={`M${x} ${y}h${w - 14}l14 14v${h - 14}h${-w}z`} />
    <path className="ln" d={`M${x + w - 14} ${y}v14h14`} />
    {lines && [0.4, 0.57, 0.74].map((f, i) => <path key={f} className="faint" d={`M${x + 9} ${y + h * f}h${(w - 18) * [1, 0.7, 0.5][i]}`} />)}
  </>
)

const arrow = (x: number, y: number, length: number, cls = 'ln') => (
  <path className={cls} d={`M${x} ${y}h${length}m-8-5l8 5-8 5`} />
)

const app = (x: number, y: number) => (
  <g transform={`translate(${x} ${y})`}>
    <rect className="key" width="84" height="68" rx="14" />
    <circle cx="28" cy="28" r="6" />
    <circle cx="56" cy="28" r="6" />
    <path className="ln" d="M26 46q16 10 32 0M42 0v-14" />
    <circle className="pt" cx="42" cy="-18" r="5" />
  </g>
)

const DRAWINGS: Record<string, { alt: string; art: ReactNode }> = {
  'bank-search': {
    alt: 'A question goes to the product documents and an answer comes back',
    art: (
      <>
        <rect className="pt" x="6" y="36" width="140" height="40" rx="20" />
        <text x="76" y="61" textAnchor="middle">a question</text>
        {arrow(152, 56, 44)}
        <Sheet x={206} y={6} />
        <Sheet x={232} y={20} />
        <Sheet x={258} y={34} />
        <path className="ln" d="M248 114v30m-5-8l5 8 5-8" />
        <rect className="key" x="130" y="148" width="204" height="40" rx="6" />
        <text className="b" x="232" y="173" textAnchor="middle">answer</text>
      </>
    ),
  },
  contracts: {
    alt: 'A loan agreement goes in, its terms come out as data and a risky clause is flagged',
    art: (
      <>
        <Sheet x={6} y={6} w={120} h={180} lines={false} />
        <path className="faint" d="M20 44h86M20 58h66M20 72h86M20 138h86M20 152h56M20 166h76" />
        <rect className="no" x="14" y="88" width="104" height="32" rx="4" />
        <text className="b red" x="66" y="109" textAnchor="middle">risk clause</text>
        {arrow(132, 48, 40)}
        <rect className="pt" x="178" y="20" width="156" height="60" rx="6" />
        <text x="256" y="45" textAnchor="middle">terms as</text>
        <text x="256" y="66" textAnchor="middle">structured data</text>
        <path className="stop" d="M126 104l60 36m-10-1l10 1-5-9" />
        <path className="flag" d="M202 176v-54h34l-9 12 9 12h-34" />
        <text className="b red" x="246" y="140">risk</text>
        <text className="b red" x="246" y="160">flagged</text>
      </>
    ),
  },
  complaints: {
    alt: 'A pile of vehicle complaints is sorted into issue types',
    art: (
      <>
        <Sheet x={6} y={20} w={66} h={86} />
        <Sheet x={14} y={32} w={66} h={86} />
        <Sheet x={22} y={44} w={66} h={86} />
        <text x="55" y="158" textAnchor="middle">complaints</text>
        {arrow(96, 80, 30)}
        <path className="key" d="M134 40l64 26v28l-64 26z" />
        {arrow(206, 80, 24)}
        {[0, 1, 2].map((row) =>
          [0, 1, 2].map((col) => (
            <g key={`${row}${col}`} transform={`translate(${238 + col * 34} ${32 + row * 34})`}>
              <rect className="pt" width="28" height="28" rx="4" />
              <path className="ln" d={['M14 8a6 6 0 1 0 .1 0', 'M8 8h12v12H8z', 'M14 7l7 13H7z'][(row + col) % 3]} />
            </g>
          )),
        )}
        <text x="286" y="158" textAnchor="middle">issue types</text>
      </>
    ),
  },
  'qa-generator': {
    alt: 'One user story goes to a model and a list of test cases comes out',
    art: (
      <>
        <Sheet x={6} y={50} w={76} h={96} />
        <text x="44" y="170" textAnchor="middle">user story</text>
        {arrow(90, 98, 28)}
        {app(128, 68)}
        {arrow(222, 98, 24)}
        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => (
          <g key={i} transform={`translate(256 ${6 + i * 17})`}>
            <rect className="pt" width="78" height="13" rx="3" />
            <path className="faint" d="M18 7h50M6 7h4" />
          </g>
        ))}
        <text x="292" y="194" textAnchor="middle">test cases</text>
      </>
    ),
  },
  agentshield: {
    alt: 'PentAGI, extended, attacks an AI app I built and reports findings',
    art: (
      <>
        <rect className="pt" x="6" y="54" width="112" height="76" rx="8" />
        <text className="b" x="62" y="88" textAnchor="middle">PentAGI,</text>
        <text className="b" x="62" y="110" textAnchor="middle">extended</text>
        {[68, 92, 116].map((y) => <g key={y}>{arrow(126, y, 60, 'stop')}</g>)}
        <text className="red" x="157" y="48" textAnchor="middle">attacks</text>
        <rect className="own" x="196" y="30" width="138" height="124" rx="10" />
        {app(223, 66)}
        <text x="265" y="178" textAnchor="middle">my own AI app</text>
        <path className="ln" d="M196 144h-54v28h-20m8-5l-8 5 8 5" />
        <text x="112" y="177" textAnchor="end">findings</text>
      </>
    ),
  },
  'agentic-rag': {
    alt: 'One graph indexes a PDF into a vector store, a second searches it and answers with a score',
    art: (
      <>
        <text className="b" x="6" y="14">Indexing graph</text>
        <Sheet x={10} y={24} w={52} h={66} />
        <text x="36" y="108" textAnchor="middle">PDF</text>
        {arrow(70, 56, 30)}
        <rect className="pt" x="108" y="36" width="86" height="40" rx="6" />
        <text x="151" y="61" textAnchor="middle">index</text>
        <path className="ln" d="M198 56l44 26m-10-1l10 1-5-9" />
        {[118, 104, 90].map((cy) => <ellipse key={cy} className="key" cx="280" cy={cy} rx="34" ry="11" />)}
        <text x="276" y="148" textAnchor="middle">vector store</text>
        <text className="b" x="6" y="148">Answer graph</text>
        <rect className="pt" x="6" y="158" width="92" height="40" rx="6" />
        <text x="52" y="183" textAnchor="middle">question</text>
        {arrow(102, 178, 18)}
        <rect className="pt" x="124" y="158" width="80" height="40" rx="6" />
        <text x="164" y="183" textAnchor="middle">search</text>
        <path className="ln" d="M244 112l-50 40m3-10l-3 10 10-2" />
        {arrow(208, 178, 18)}
        <rect className="key" x="230" y="158" width="104" height="40" rx="6" />
        <text className="b" x="282" y="183" textAnchor="middle">answer</text>
        <text x="282" y="218" textAnchor="middle">with a score</text>
      </>
    ),
  },
}

/* the two large cards: every row is one part, so the two line up side by side */
function Large() {
  return (
    <div className="large">
      {PROJECTS.filter((p) => p.problem).map((p) => (
        <article key={p.id} id={cardId(p)}>
          <div>
            <h3>{p.title}</h3>
            <p className="meta">
              {p.org}, {p.period}
            </p>
          </div>
          <div>
            <h4>The problem</h4>
            <p>{p.problem}</p>
          </div>
          <div>
            <h4>What I did</h4>
            <ul className="did">
              {p.did!.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </div>
          <div className="results">
            <h4>Results</h4>
            <ul>
              {p.results!.map((r) => (
                <li key={r.label}>
                  <b>{r.value}</b> {r.label}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4>Tools</h4>
            <p className="meta">{p.stack.join(', ')}</p>
          </div>
          <a href={p.sample!.href}>{p.sample!.label}</a>
        </article>
      ))}
    </div>
  )
}

export function Projects() {
  return (
    <section id="projects" className="band grey">
      {/* the old address of this section */}
      <div id="work" className="wrap">
        <h2>Projects</h2>
        <Large />
        <div className="grid">
          {PROJECTS.filter((p) => p.id in DRAWINGS).map((p) => (
            <article key={p.id} id={p.id}>
              <h3>{p.title}</h3>
              <p className="meta">
                {p.org}
                {p.period && `, ${p.period}`}
              </p>
              <svg viewBox="0 0 340 224" role="img" aria-label={DRAWINGS[p.id].alt}>
                {DRAWINGS[p.id].art}
              </svg>
              <p>{p.summary}</p>
              {p.numbers.length > 0 && (
                <ul className="numbers">
                  {p.numbers.map((n) => (
                    <li key={n.label}>
                      <b>{n.value}</b> {n.label}
                    </li>
                  ))}
                </ul>
              )}
              <p className="meta">{p.stack.join(', ')}</p>
              {p.repo && (
                <a href={p.repo} target="_blank" rel="noopener">
                  Code on GitHub
                </a>
              )}
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
