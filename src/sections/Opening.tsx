import { Fragment, useEffect, useRef } from 'react'
import { CREW } from '../content/crew'
import { LINKS, SITE } from '../content/site'
import { Crew } from '../crew/Crew'
import { figure } from '../crew/figure'
import { watch } from '../motion/motion'
import { startOpening, STAY } from '../opening/opening'

// who says which of the four words
const SPEAKERS = { Precision: 'facts', Judgement: 'judge', Ownership: 'librarian', Leadership: 'rav' } as const

/* One of the five who stay. Inline, not <use>, so the idle gestures can move its parts. */
function Mate({ id }: { id: keyof typeof STAY }) {
  const { name, job } = CREW.find((m) => m.id === id)!
  const { sit, dir, pose } = STAY[id]
  const art = figure(id, { ...pose, sit })
  const svg = useRef<SVGSVGElement>(null)
  useEffect(() => watch(svg.current!, 'crew'), []) // the same life as the crew further down
  return (
    <div className={`mate m-${id}`}>
      <button type="button" aria-label={`${name}. ${job}`} onClick={(e) => e.currentTarget.focus()}>
        <svg ref={svg} data-crew={id} viewBox="-29 -58 58 58" aria-hidden="true" dangerouslySetInnerHTML={{ __html: dir < 0 ? `<g transform="scale(-1 1)">${art}</g>` : art }} />
        <span className="tip" aria-hidden="true">
          <b>{name}</b>
          {job}
        </span>
      </button>
    </div>
  )
}

/* No state: once mounted, the opening script owns .drawn, .stage and .letters. */
export function Opening() {
  const hero = useRef<HTMLElement>(null)
  useEffect(() => startOpening(hero.current!), [])

  return (
    <section id="top" className="hero" ref={hero}>
      <div className="ctrl">
        <button type="button" className="skip" hidden>Skip</button>
        <button type="button" className="replay" hidden>Replay</button>
      </div>

      <div className="sky" aria-hidden="true">
        <video muted loop playsInline preload="none" />
        <div className="drawn">
          <svg viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice">
            <defs>
              <linearGradient id="sky-base" x1="0" y1="0" x2="0" y2="720" gradientUnits="userSpaceOnUse">
                {[[0, '#76521a'], [0.14, '#a87824'], [0.21, '#bc8a2c'], [0.29, '#a0661a'], [0.36, '#6e3d0c'], [0.42, '#44240c'], [0.48, '#22170f'], [0.6, '#17130d'], [1, '#130f0c']].map(([o, c]) => (
                  <stop key={o} offset={o} stopColor={String(c)} />
                ))}
              </linearGradient>
              <radialGradient id="sky-glow" cx="700" cy="170" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(700 170) scale(520 270) translate(-700 -170)">
                <stop offset="0" stopColor="#fffcd4" />
                <stop offset=".2" stopColor="#fdea94" />
                <stop offset=".45" stopColor="#e4bc55" stopOpacity=".85" />
                <stop offset="1" stopColor="#d09c38" stopOpacity="0" />
              </radialGradient>
              <radialGradient id="sky-sun">
                <stop offset=".24" stopColor="#fffde0" />
                <stop offset=".44" stopColor="#fff088" />
                <stop offset="1" stopColor="#ffd860" stopOpacity="0" />
              </radialGradient>
            </defs>
            <path fill="url(#sky-base)" d="M0 0H1280V720H0z" />
            <path fill="url(#sky-glow)" d="M0 0H1280V300H0z" />
            <circle cx="700" cy="157" r="100" fill="url(#sky-sun)" />
          </svg>
          <svg className="shapes" viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice">
            <defs>
              <linearGradient id="sky-cloud" x1="0" y1="0" x2="1280" y2="0" gradientUnits="userSpaceOnUse">
                {[[0, '#6e3e10'], [0.22, '#a86414'], [0.42, '#d89c38'], [0.55, '#f2c658'], [0.72, '#cf8c2a'], [1, '#8a5614']].map(([o, c]) => (
                  <stop key={o} offset={o} stopColor={String(c)} />
                ))}
              </linearGradient>
              <linearGradient id="sky-fade" x1="0" y1="268" x2="0" y2="372" gradientUnits="userSpaceOnUse">
                <stop offset="0" stopColor="#1b120d" stopOpacity="0" />
                <stop offset=".45" stopColor="#3a200c" stopOpacity=".9" />
                <stop offset="1" stopColor="#16110d" />
              </linearGradient>
            </defs>
            <path className="ink" fill="#77501c" d="M0 162Q30 145 62 160Q75 138 110 150Q128 148 134 158Q150 128 182 138Q214 140 214 168Q240 166 256 186L256 250H0z" />
            <path className="ink" fill="#7c4a14" d="M150 246L250 181Q285 166 332 186L430 248z" />
            <path className="ink" fill="#60350e" d="M208 264L322 199Q345 188 368 201L462 254z" />
            <path className="ink" fill="#3a1f0a" d="M386 256L432 228Q448 217 470 222L514 219L556 248Q500 262 386 256z" />
            <path className="ink" fill="url(#sky-cloud)" d="M0 290Q40 266 92 278Q120 258 170 270Q215 254 262 266Q300 244 352 260Q392 244 436 258Q486 242 540 250Q570 234 622 248Q660 232 708 244Q756 230 806 240Q850 230 896 242Q940 232 985 240Q1030 228 1082 238Q1130 224 1168 236Q1186 222 1222 230Q1246 236 1280 244V380H0z" />
            <path fill="url(#sky-fade)" d="M0 300Q200 276 420 284Q620 264 800 276Q1000 264 1280 276V380H0z" />
            <path className="ink" fill="#150f0c" d="M0 356Q180 330 330 360Q520 384 700 346Q900 336 1090 320L1118 304L1132 310L1150 292L1166 298L1190 284L1208 290L1222 276L1246 282L1262 270L1280 274V720H0z" />
          </svg>
        </div>
        <div className="shade" />
      </div>

      <div className="copy">
        <div className="namewrap">
          <h1>
            <span className="ln">{`${SITE.nameLines[0]} `}</span>
            <span className="ln">{SITE.nameLines[1]}</span>
          </h1>
          <Mate id="rav" />
          <Mate id="judge" />
          <Mate id="thief" />
          <Mate id="monitor" />
        </div>
        <p className="role">
          {SITE.titles.map((title, i) => (
            <Fragment key={title}>
              {i > 0 && (
                <>
                  <span className="sr-only">,</span>
                  <i aria-hidden="true"> |</i>{' '}
                </>
              )}
              <span>{title}</span>
            </Fragment>
          ))}
        </p>
        <p className="tagline">{SITE.tagline}</p>
        <p className="say">
          {/* split on the four words: every second piece is one of them */}
          {SITE.say.split(/(Judgement|Precision|Ownership|Leadership)/).map((part, i) => (i % 2 ? <b key={part}>{part}</b> : part))}
        </p>
        <p className="team">{SITE.team}</p>
        <p className="where">{SITE.where}</p>
        <div className="actions">
          <a className="btn go" href="#samples">See the work</a>
          <a className="btn" data-count="resume" href={LINKS.resume} target="_blank" rel="noopener">Open resume</a>
          <Mate id="gate" />
        </div>
      </div>

      <ul className="proofs">
        {SITE.proofs.map(({ word, line }) => (
          <li key={word}>
            <b>{word}</b>{' '}
            <span>{line}</span>
            <i aria-hidden="true">
              <Crew id={SPEAKERS[word]} size={48} />
            </i>
          </li>
        ))}
      </ul>

      <div className="letters" aria-hidden="true" />
      <div className="stage" aria-hidden="true" />
    </section>
  )
}
