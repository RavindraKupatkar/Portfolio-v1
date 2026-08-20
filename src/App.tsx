import { useRef, useState } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { ArrowRight, Check, Mail, Download, Menu, X } from 'lucide-react'
import { GithubMark, LinkedInMark } from './primitives/icons/BrandIcons'
import { WordsPullUp, WordsPullUpMultiStyle, FadeUp } from './components/Motion'
import Diagram from './components/Diagram'
import { HERO_VIDEO, NAV, PROJECTS, EXPERIENCE, SKILLS, LINKS } from './data'

const CREAM = '#E1E0CC'
const EASE = [0.16, 1, 0.3, 1] as const

/* ---------------------------------- Hero --------------------------------- */
function Hero() {
  const [open, setOpen] = useState(false)
  return (
    <section className="h-screen p-4 md:p-6" id="top">
      <div className="relative h-full w-full overflow-hidden rounded-2xl md:rounded-[2rem] hero-fallback">
        <video
          className="absolute inset-0 h-full w-full object-cover"
          autoPlay loop muted playsInline preload="metadata" aria-hidden="true"
        >
          <source src={HERO_VIDEO} type="video/mp4" />
        </video>
        <div className="noise-overlay pointer-events-none absolute inset-0 opacity-[0.7] mix-blend-overlay" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/30 via-transparent to-black/60" />

        {/* Navbar — pill hanging from the top edge */}
        <nav className="absolute left-1/2 top-0 z-20 -translate-x-1/2">
          <div className="hidden rounded-b-2xl bg-black px-4 py-2 md:flex md:rounded-b-3xl md:px-8">
            <ul className="flex items-center gap-3 sm:gap-6 md:gap-12 lg:gap-14">
              {NAV.map((n) => (
                <li key={n.href}>
                  <a href={n.href}
                    className="text-[10px] transition-colors sm:text-xs md:text-sm"
                    style={{ color: 'rgba(225,224,204,0.8)' }}
                    onMouseEnter={(e) => (e.currentTarget.style.color = CREAM)}
                    onMouseLeave={(e) => (e.currentTarget.style.color = 'rgba(225,224,204,0.8)')}
                  >{n.label}</a>
                </li>
              ))}
            </ul>
          </div>
          <button
            onClick={() => setOpen(!open)}
            aria-label={open ? 'Close menu' : 'Open menu'}
            className="rounded-b-2xl bg-black px-5 py-3 md:hidden"
            style={{ color: CREAM }}
          >
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </nav>

        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
            className="absolute inset-x-4 top-16 z-30 rounded-2xl bg-black/95 p-5 md:hidden"
          >
            <ul className="flex flex-col gap-4">
              {NAV.map((n) => (
                <li key={n.href}>
                  <a href={n.href} onClick={() => setOpen(false)}
                    className="text-sm" style={{ color: CREAM }}>{n.label}</a>
                </li>
              ))}
            </ul>
          </motion.div>
        )}

        {/* Bottom-aligned hero content */}
        <div className="absolute bottom-0 left-0 right-0 px-4 pb-4 md:px-8 md:pb-8">
          <div className="grid grid-cols-1 items-end gap-4 lg:grid-cols-12 lg:gap-6">
            <div className="lg:col-span-8">
              <h1
                className="font-medium leading-[0.85] tracking-[-0.07em] text-[19vw] sm:text-[17vw] md:text-[15vw] lg:text-[13vw] xl:text-[12vw]"
                style={{ color: CREAM }}
              >
                <WordsPullUp text="Ravindra" showAsterisk />
              </h1>
              <motion.p
                initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.55, duration: 0.8, ease: EASE }}
                className="mt-1 text-[10px] uppercase tracking-[0.28em] text-primary/70 sm:text-xs"
              >
                Agentic AI Engineer — Multi-agent systems, evaluation, guardrails
              </motion.p>
            </div>

            <div className="flex flex-col gap-4 lg:col-span-4 lg:pb-4">
              <motion.p
                initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.5, duration: 0.8, ease: EASE }}
                className="text-xs text-primary/70 sm:text-sm md:text-base"
                style={{ lineHeight: 1.2 }}
              >
                I build multi-agent LLM systems for banks and regulated industries, and I own the
                part most teams skip — proving the agent behaves before it ships.
              </motion.p>
              <motion.div
                initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.7, duration: 0.8, ease: EASE }}
                className="flex flex-wrap items-center gap-3"
              >
                <a href="#projects"
                  className="group flex items-center gap-2 rounded-full bg-primary py-1.5 pl-5 pr-1.5 text-sm font-medium text-black transition-all hover:gap-3 sm:text-base">
                  See the work
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-black transition-transform group-hover:scale-110 sm:h-10 sm:w-10">
                    <ArrowRight size={16} style={{ color: CREAM }} />
                  </span>
                </a>
                <a href={LINKS.resume} download
                  className="flex items-center gap-2 rounded-full border border-primary/40 px-4 py-2.5 text-sm text-primary transition-colors hover:bg-primary/10">
                  <Download size={15} /> Resume
                </a>
              </motion.div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

/* --------------------------------- About --------------------------------- */
function AnimatedLetter({ char, index, total, progress }:
  { char: string; index: number; total: number; progress: any }) {
  const p = index / total
  const opacity = useTransform(progress, [p - 0.1, p + 0.05], [0.2, 1])
  return <motion.span style={{ opacity }}>{char}</motion.span>
}

function About() {
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.8', 'end 0.2'] })
  const body =
    'Three and a half years building production AI: three at Tata Consultancy Services across banking, pharmaceutical and automotive clients, and now at RHB Banking Group in Kuala Lumpur, where I own evaluation strategy for the division\u2019s LLM applications. The work I care about is the unglamorous half — deciding what has to be true before a system is allowed near a customer.'
  const chars = body.split('')

  return (
    <section id="about" className="bg-black px-4 py-20 md:px-8 md:py-32">
      <div className="mx-auto max-w-6xl rounded-2xl bg-[#101010] px-5 py-14 text-center md:px-12 md:py-24">
        <p className="text-[10px] uppercase tracking-[0.3em] text-primary sm:text-xs">Agentic AI</p>
        <WordsPullUpMultiStyle
          className="mx-auto mt-6 max-w-3xl text-3xl leading-[0.95] sm:text-4xl sm:leading-[0.9] md:text-5xl lg:text-6xl xl:text-7xl"
          segments={[
            { text: 'I am Ravindra Kupatkar,', className: 'font-normal text-primary' },
            { text: 'an agentic AI engineer.', className: 'italic font-serif text-primary' },
            { text: 'I build systems that have to survive auditors, adversaries and latency budgets.', className: 'font-normal text-primary' },
          ]}
        />
        <div ref={ref} className="mx-auto mt-10 max-w-2xl text-xs sm:text-sm md:text-base" style={{ color: '#DEDBC8' }}>
          <p>
            {chars.map((c, i) => (
              <AnimatedLetter key={i} char={c} index={i} total={chars.length} progress={scrollYProgress} />
            ))}
          </p>
        </div>
      </div>
    </section>
  )
}

/* -------------------------------- Projects ------------------------------- */
function Projects() {
  return (
    <section id="projects" className="relative min-h-screen bg-black px-4 py-20 md:px-8 md:py-28">
      <div className="bg-noise pointer-events-none absolute inset-0 opacity-[0.15]" />
      <div className="relative mx-auto max-w-6xl">
        <WordsPullUpMultiStyle
          className="text-xl font-normal sm:text-2xl md:text-3xl lg:text-4xl"
          center={false}
          segments={[
            { text: 'Systems built where being wrong is expensive.', className: 'text-primary' },
            { text: 'Four of them, with the trade-offs left in.', className: 'text-gray-500' },
          ]}
        />

        <div className="mt-14 flex flex-col gap-4">
          {PROJECTS.map((p, i) => (
            <FadeUp key={p.id} delay={i * 0.08}>
              <article className="rounded-2xl bg-[#212121] p-5 sm:p-8 md:p-10">
                <div className="grid gap-8 lg:grid-cols-12 lg:gap-12">
                  <div className="lg:col-span-7">
                    <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                      <h3 className="text-2xl text-primary sm:text-3xl md:text-4xl">{p.title}</h3>
                      <span className="font-serif text-base italic text-primary/60 sm:text-lg">{p.kicker}</span>
                    </div>
                    <p className="mt-1 text-[10px] uppercase tracking-[0.2em] text-gray-500 sm:text-xs">
                      {p.org} · {p.period}
                    </p>

                    <div className="mt-6 space-y-4 text-xs text-gray-400 sm:text-sm">
                      <div>
                        <span className="text-primary/80">The problem. </span>{p.problem}
                      </div>
                      <div>
                        <span className="text-primary/80">What I built. </span>{p.approach}
                      </div>
                    </div>

                    <ul className="mt-6 space-y-2">
                      {p.outcome.map((o) => (
                        <li key={o} className="flex items-start gap-2.5 text-xs text-gray-400 sm:text-sm">
                          <Check size={14} className="mt-0.5 shrink-0 text-primary" />
                          <span>{o}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="mt-6 flex flex-wrap gap-2">
                      {p.stack.map((s) => (
                        <span key={s} className="rounded-full border border-primary/20 px-2.5 py-1 text-[10px] text-primary/70 sm:text-xs">
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="lg:col-span-5">
                    <div className="rounded-xl border border-primary/10 bg-black/40 p-3 sm:p-5">
                      <Diagram kind={p.diagram} />
                    </div>
                  </div>
                </div>
              </article>
            </FadeUp>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ------------------------------- Experience ------------------------------ */
function Experience() {
  return (
    <section id="experience" className="bg-black px-4 py-20 md:px-8 md:py-28">
      <div className="mx-auto max-w-6xl">
        <WordsPullUpMultiStyle
          className="text-xl font-normal sm:text-2xl md:text-3xl lg:text-4xl"
          center={false}
          segments={[
            { text: 'Where the work happened.', className: 'text-primary' },
            { text: 'Banking, pharma, automotive.', className: 'text-gray-500' },
          ]}
        />
        <div className="mt-12 flex flex-col">
          {EXPERIENCE.map((e, i) => (
            <FadeUp key={e.org} delay={i * 0.1}>
              <div className="grid gap-4 border-t border-primary/15 py-8 md:grid-cols-12 md:gap-8">
                <div className="md:col-span-4">
                  <p className="text-[10px] uppercase tracking-[0.2em] text-gray-500 sm:text-xs">{e.period}</p>
                  <p className="mt-1 text-[10px] text-gray-500 sm:text-xs">{e.place}</p>
                </div>
                <div className="md:col-span-8">
                  <h3 className="text-lg text-primary sm:text-xl md:text-2xl">{e.role}</h3>
                  <p className="mt-0.5 text-xs text-gray-400 sm:text-sm">
                    {e.org}{e.note && <span className="text-gray-500"> · {e.note}</span>}
                  </p>
                  <ul className="mt-4 space-y-2">
                    {e.points.map((pt) => (
                      <li key={pt} className="flex items-start gap-2.5 text-xs text-gray-400 sm:text-sm">
                        <Check size={14} className="mt-0.5 shrink-0 text-primary" />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </FadeUp>
          ))}
        </div>
      </div>
    </section>
  )
}

/* --------------------------------- Skills -------------------------------- */
function Skills() {
  return (
    <section id="skills" className="relative bg-black px-4 py-20 md:px-8 md:py-28">
      <div className="bg-noise pointer-events-none absolute inset-0 opacity-[0.15]" />
      <div className="relative mx-auto max-w-6xl">
        <WordsPullUpMultiStyle
          className="text-xl font-normal sm:text-2xl md:text-3xl lg:text-4xl"
          center={false}
          segments={[
            { text: 'The stack, grouped by what it actually does.', className: 'text-primary' },
          ]}
        />
        <div className="mt-12 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {SKILLS.map((s, i) => (
            <FadeUp key={s.group} delay={i * 0.06}>
              <div className="h-full rounded-2xl bg-[#212121] p-5 sm:p-6">
                <h3 className="text-sm text-primary sm:text-base">{s.group}</h3>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {s.items.map((it) => (
                    <span key={it} className="rounded-full border border-primary/15 px-2.5 py-1 text-[10px] text-gray-400 sm:text-xs">
                      {it}
                    </span>
                  ))}
                </div>
              </div>
            </FadeUp>
          ))}
        </div>
      </div>
    </section>
  )
}

/* -------------------------------- Contact -------------------------------- */
function Contact() {
  return (
    <section id="contact" className="bg-black px-4 pb-10 pt-20 md:px-8 md:pt-28">
      <div className="mx-auto max-w-6xl rounded-2xl bg-[#101010] px-5 py-16 text-center md:px-12 md:py-24">
        <p className="text-[10px] uppercase tracking-[0.3em] text-primary sm:text-xs">Open to senior &amp; lead roles</p>
        <WordsPullUpMultiStyle
          className="mx-auto mt-6 max-w-3xl text-3xl leading-[0.95] sm:text-4xl md:text-5xl lg:text-6xl"
          segments={[
            { text: 'If you are building agents that', className: 'font-normal text-primary' },
            { text: 'have to hold up', className: 'italic font-serif text-primary' },
            { text: 'in production, we should talk.', className: 'font-normal text-primary' },
          ]}
        />
        <p className="mx-auto mt-6 max-w-xl text-xs text-gray-400 sm:text-sm">
          Europe, India, APAC or remote. Kuala Lumpur based, one month notice.
        </p>

        <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
          <a href={`mailto:${LINKS.email}`}
            className="group flex items-center gap-2 rounded-full bg-primary py-1.5 pl-5 pr-1.5 text-sm font-medium text-black transition-all hover:gap-3">
            {LINKS.email}
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-black transition-transform group-hover:scale-110">
              <ArrowRight size={16} style={{ color: CREAM }} />
            </span>
          </a>
          <a href={LINKS.resume} download
            className="flex items-center gap-2 rounded-full border border-primary/40 px-5 py-2.5 text-sm text-primary transition-colors hover:bg-primary/10">
            <Download size={15} /> Download resume
          </a>
        </div>

        <div className="mt-8 flex items-center justify-center gap-5">
          <a href={`mailto:${LINKS.email}`} aria-label="Email" className="text-primary/60 transition-colors hover:text-primary"><Mail size={19} /></a>
          <a href={LINKS.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn" className="text-primary/60 transition-colors hover:text-primary"><LinkedInMark size={19} /></a>
          <a href={LINKS.github} target="_blank" rel="noreferrer" aria-label="GitHub" className="text-primary/60 transition-colors hover:text-primary"><GithubMark size={19} /></a>
        </div>
      </div>

      <footer className="mx-auto mt-8 flex max-w-6xl flex-col items-center justify-between gap-2 pb-6 text-[10px] text-gray-600 sm:flex-row sm:text-xs">
        <span>© {new Date().getFullYear()} Ravindra Kupatkar</span>
        <span>Kuala Lumpur, Malaysia · UTC+8</span>
      </footer>
    </section>
  )
}

export default function App() {
  return (
    <main className="bg-black">
      <Hero />
      <About />
      <Projects />
      <Experience />
      <Skills />
      <Contact />
    </main>
  )
}
