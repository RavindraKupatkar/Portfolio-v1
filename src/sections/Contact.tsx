import { LINKS, SITE } from '../content/site.ts'
import { figure } from '../crew/figure.ts'

/* these three are drawn with closed, smiling eyes */
const SLEEPERS = ['clarify', 'customer', 'outcome'] as const
const STARS = [[4, 30], [11, 8], [19, 55], [27, 20], [38, 6], [47, 40], [56, 14], [63, 52], [71, 26], [86, 44], [93, 12], [97, 60]]

export function Contact() {
  return (
    <section id="contact" className="band night">
      <svg className="stars" width="100%" height="100%" aria-hidden="true">
        {STARS.map(([x, y], i) => <circle key={x} cx={`${x}%`} cy={`${y}%`} r={i % 3 ? 1.2 : 2} />)}
        <path d="M30 0a30 30 0 1 0 22 46a24 24 0 0 1-22-46z" />
      </svg>
      <div className="wrap">
        <h2>Talk to me about a role</h2>
        <p>
          {SITE.location} ({SITE.timezone}). Open to relocation and remote. {SITE.notice}.
        </p>
        <p className="mail">
          <a data-count="email" href={`mailto:${LINKS.email}`}>{LINKS.email}</a>
        </p>
        <ul>
          <li>
            <a className="main" data-count="email" href={`mailto:${LINKS.email}`}>Email me</a>
          </li>
          {[['LinkedIn', LINKS.linkedin], ['GitHub', LINKS.github], ['Resume (PDF)', LINKS.resume]].map(([label, href]) => (
            <li key={label}>
              <a data-count={href === LINKS.resume ? 'resume' : undefined} href={href} target="_blank" rel="noopener">
                {label}
              </a>
            </li>
          ))}
        </ul>
        <div className="asleep" aria-hidden="true">
          {SLEEPERS.map((id) => (
            <svg key={id} viewBox="-28 -76 70 80" data-crew="">
              <g dangerouslySetInnerHTML={{ __html: figure(id, { sit: true, nod: 14, noProp: true }) }} />
              <text x="16" y="-46">z</text>
              <text x="24" y="-58">z</text>
              <text x="33" y="-68">z</text>
            </svg>
          ))}
        </div>
      </div>
    </section>
  )
}
