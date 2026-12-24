import { CERTIFICATES, DEGREE, EXPERIENCE } from '../content/experience.ts'
import { cardId, PROJECTS } from '../content/projects.ts'
import { PORTRAIT } from '../content/site.ts'

/* months counted from Jun 2023 up to Dec 2026. A period given only in years covers those whole years. */
// shortcut: these repeat the dates in projects.ts and "now" ends at Dec 2026, update both when a date changes
const MONTHS = 43
const BARS: Record<string, [start: number, end: number]> = {
  contracts: [0, 19],
  complaints: [7, 31],
  cortexiq: [28, 37],
  rhb: [37, MONTHS],
}
const YEARS = [
  { year: 'Jun 2023', month: 0 },
  { year: 2024, month: 7 },
  { year: 2025, month: 19 },
  { year: 2026, month: 31 },
]
const percent = (months: number) => `${(100 * months) / MONTHS}%`

export function Where() {
  return (
    <section id="where" className="band paper">
      <div className="wrap">
        <h2>Where the work happened</h2>
        <div className="cols">
          <div>
            <p className="axis" aria-hidden="true">
              {YEARS.map((y) => (
                <span key={y.year} style={{ left: percent(y.month) }}>
                  {y.year}
                </span>
              ))}
            </p>
            {EXPERIENCE.map((job) => (
              <div key={job.org} className="job">
                <h3>{job.org}</h3>
                <p>
                  {job.role}
                  {job.note && ` (${job.note})`}
                  <br />
                  {job.period}, {job.place}
                </p>
                <ul>
                  {job.projects.map((id) => {
                    const p = PROJECTS.find((x) => x.id === id)!
                    const bar = BARS[id]
                    return (
                      <li key={id}>
                        <a href={`#${cardId(p)}`}>{p.title}</a>
                        {bar && (
                          <>
                            <span> {p.period}</span>
                            <div className="track" aria-hidden="true">
                              <div style={{ left: percent(bar[0]), width: percent(bar[1] - bar[0]) }} />
                            </div>
                          </>
                        )}
                      </li>
                    )
                  })}
                </ul>
              </div>
            ))}
          </div>
          <aside>
            <picture>
              <source type="image/avif" srcSet={PORTRAIT.avif} />
              <source type="image/webp" srcSet={PORTRAIT.webp} />
              <img src={PORTRAIT.jpg} width={PORTRAIT.width} height={PORTRAIT.height} alt={PORTRAIT.alt} loading="lazy" />
            </picture>
            <h3>Degree</h3>
            <p>{DEGREE}</p>
            <h3>Certificates</h3>
            <ul>
              {CERTIFICATES.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
          </aside>
        </div>
      </div>
    </section>
  )
}
