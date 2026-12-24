import { useEffect, useState } from 'react'
import { PROJECTS } from '../content/projects.ts'
import { Crew } from '../crew/Crew.tsx'
import { motion } from '../motion/motion.ts'
import { CortexRoute } from './CortexRoute.tsx'

const { stack } = PROJECTS.find((p) => p.id === 'cortexiq')!

const WAITS = [
  { label: 'Before, memory in MongoDB', seconds: 7 },
  { label: 'After, Redis and caching', seconds: 3 },
]

export function Cortex() {
  // the button needs the script, so the server does not show it
  const [ready, setReady] = useState(false)
  const [run, setRun] = useState(0)
  const [done, setDone] = useState(false)
  useEffect(() => setReady(true), [])
  // paused bars stand full and end no animation, so the result is announced from here
  useEffect(() => motion.subscribe(() => run && motion.paused() && setDone(true)), [run])

  return (
    <div id="cortexiq">
      <h3>CortexIQ: follow a request</h3>

      <p>Pick a request and watch it travel through the assistant.</p>
      <CortexRoute />

      <h4>The wait for an answer</h4>
      <p>Short-term agent memory moved from MongoDB to Redis, then token and semantic caching were added.</p>
      <button
        type="button"
        className="play-btn"
        hidden={!ready}
        onClick={() => {
          setDone(motion.paused())
          setRun(run + 1)
        }}
      >
        Play both waits
      </button>
      {/* a new key restarts both bars from zero */}
      <div key={run} className={run ? 'waits play' : 'waits'}>
        {WAITS.map(({ label, seconds }) => (
          <div key={seconds} style={{ '--t': `${seconds}s`, '--w': seconds / WAITS[0].seconds } as React.CSSProperties}>
            <p>
              {label} <b>about {seconds} s</b>
            </p>
            <div className="track">
              <div className="fill" onAnimationEnd={seconds === WAITS[0].seconds ? () => setDone(true) : undefined} />
            </div>
            <p className="reply">Answer arrives.</p>
          </div>
        ))}
      </div>
      <p role="status" className="sr-only">
        {done && 'Both answers arrived: about 7 seconds before, about 3 seconds after.'}
      </p>

      <h4>Personal data is masked</h4>
      <div className="redact">
        <figure>
          <figcaption>Before</figcaption>
          <p>Member Jane Sample, ID 000-00-0000, asked about an order.</p>
        </figure>
        <p className="by">
          <Crew id="redact" />
          <span>A fine-tuned Qwen2.5-14B finds it, in place of Presidio</span>
        </p>
        <figure>
          <figcaption>After</figcaption>
          <p>
            Member{' '}
            <span className="mask">
              <span className="sr-only">name hidden</span>
            </span>
            , ID{' '}
            <span className="mask">
              <span className="sr-only">number hidden</span>
            </span>
            , asked about an order.
          </p>
        </figure>
      </div>
      <p className="small">The name and ID are made up.</p>
      <p className="small">Built with {stack.filter((s) => s !== 'Grafana').join(', ')}. Traced in Grafana with Tempo and Loki.</p>
    </div>
  )
}
