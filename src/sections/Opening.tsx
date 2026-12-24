import { LINKS, SITE } from '../content/site'

export function Opening() {
  return (
    <section id="top" className="hero">
      <div className="copy">
        <h1>
          <span className="ln">{`${SITE.nameLines[0]} `}</span>
          <span className="ln">{SITE.nameLines[1]}</span>
        </h1>
        <p className="role">{SITE.role}</p>
        <p className="say">{SITE.say}</p>
        <p className="where">{SITE.where}</p>
        <div className="actions">
          <a className="btn go" href="#map">See the work</a>
          <a className="btn" href={LINKS.resume} target="_blank" rel="noopener">Open resume</a>
        </div>
      </div>
    </section>
  )
}
