import { useEffect, useRef, useState } from 'react'
import { BOXES, REQUESTS, stateOf, type BoxId } from '../content/cortex.ts'
import { Crew } from '../crew/Crew.tsx'
import { motion } from '../motion/motion.ts'
import { follow } from '../motion/route.ts'

const STEP_MS = 1100
const SCROLL_KEYS = ['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' ']

// column and row of each box on the wide map; rows 2, 4 and 6 hold the lines
const AT: Record<BoxId, [number, number]> = {
  you: [1, 1], orchestrator: [2, 1], safety: [3, 1], intent: [4, 1], confidence: [5, 1],
  context: [2, 3], followup: [4, 3], judge: [5, 3],
  precheck: [1, 5], agent: [2, 5], gate: [3, 5], save: [4, 5], reply: [5, 5],
  store: [1, 7],
}

function Face({ box, state, note, again }: { box: BoxId; state: string; note?: string; again?: boolean }) {
  const { name, text, crew } = BOXES[box]
  return (
    <>
      <Crew id={crew} size={52} />
      <div>
        <p className="name">
          {name}
          {again && ', again'}
        </p>
        <p>{text}</p>
        {note && <p className="said">{note}</p>}
        {state === 'quiet' && <p className="unused">Not used this time</p>}
        {state === 'now' && (
          <p className="here">
            <span aria-hidden="true">▶ </span>Here now
          </p>
        )}
      </div>
      {state === 'done' && (
        <span className="tick">
          <span aria-hidden="true">✓</span>
          <span className="sr-only">passed</span>
        </span>
      )}
    </>
  )
}

export function CortexRoute() {
  // before the script runs, the clear request shows finished and there are no controls
  const [ready, setReady] = useState(false)
  const [run, setRun] = useState({ id: REQUESTS[0].id, step: REQUESTS[0].route.length - 1, auto: false })
  const root = useRef<HTMLDivElement>(null)
  const moved = useRef(false)
  const following = useRef(false)
  useEffect(() => setReady(true), [])

  // once the visitor scrolls, the page is theirs until they press a button again
  useEffect(() => {
    const let_go = (e: Event) => {
      if (!(e instanceof KeyboardEvent) || SCROLL_KEYS.includes(e.key)) following.current = false
    }
    const types = ['wheel', 'touchmove', 'keydown']
    types.forEach((t) => addEventListener(t, let_go, { passive: true }))
    return () => types.forEach((t) => removeEventListener(t, let_go))
  }, [])

  // paused, or reduced motion switched on, during a run: straight to its end
  useEffect(
    () =>
      motion.subscribe(() => {
        if (motion.allowed()) return
        setRun((v) => {
          const end = REQUESTS.find((x) => x.id === v.id)!.route.length - 1
          return v.auto && v.step < end ? { ...v, step: end } : v
        })
      }),
    [],
  )

  const r = REQUESTS.find((x) => x.id === run.id)!
  const last = r.route.length - 1
  const done = run.step === last
  const now = r.route[run.step]
  const line = now ? now.says : 'Ready. Press Run, or Next step.'
  const seen = r.route.slice(0, run.step + 1)

  // the only timer: a new run, the other request or leaving the page cancels it
  useEffect(() => {
    if (!run.auto || done) return
    const timer = setTimeout(() => setRun({ ...run, step: run.step + 1 }), motion.allowed() ? STEP_MS : 100)
    return () => clearTimeout(timer)
  }, [run, done])

  // on a phone the map is taller than the screen, so the page follows the request
  useEffect(() => {
    if (!following.current || (run.auto && !motion.allowed())) return
    // at the end it goes on to the reply, which would otherwise sit under the bar
    const boxes = [...root.current!.querySelectorAll(done ? '.answer' : '[data-now]')]
    boxes.find((e) => e.getBoundingClientRect().width > 1)?.scrollIntoView({ block: 'nearest' })
  }, [run])

  useEffect(() => {
    const from = r.route[run.step - 1]?.box
    if (moved.current && from) return follow(root.current!, from, r.route[run.step].box)
  }, [run])

  const go = (step: number, auto: boolean) => {
    moved.current = following.current = true
    setRun({ id: r.id, step, auto })
  }
  const lineClass = (box: BoxId) => {
    const s = stateOf(r, run.step, box)
    return s === 'quiet' ? 'quiet' : s === 'todo' ? undefined : 'on'
  }

  return (
    <div className="follow" ref={root}>
      <fieldset hidden={!ready}>
        <legend>Pick a request</legend>
        {REQUESTS.map((x) => (
          <label key={x.id}>
            <input
              type="radio"
              name="cortex-request"
              autoComplete="off"
              checked={x.id === r.id}
              onChange={() => {
                moved.current = following.current = false
                setRun({ id: x.id, step: -1, auto: false })
              }}
            />
            <span>
              <b>{x.label}</b> “{x.ask}”
            </span>
          </label>
        ))}
      </fieldset>

      <div>
        {/* the way of this request in order: the column on a phone, and what a screen reader hears */}
        <ol className="way" aria-label={`The way of the ${r.id} request`}>
          {r.route.map((s, i) => {
            const state = i > run.step ? 'todo' : i === run.step && !done ? 'now' : 'done'
            const again = r.route.findIndex((x) => x.box === s.box) < i
            return (
              <li key={`${r.id} ${i}`} data-box={s.box} data-now={i === run.step || undefined} className={`node ${state}${BOXES[s.box].check ? ' check' : ''}`}>
                <Face box={s.box} state={state} note={i <= run.step ? s.note : undefined} again={again} />
                {s.box === 'precheck' && (
                  <p className="store">
                    <span aria-hidden="true">⇄ </span>
                    <b>{BOXES.store.name}:</b> {BOXES.store.text}
                  </p>
                )}
              </li>
            )
          })}
        </ol>

        <div className="chart" aria-hidden="true">
          {(Object.keys(AT) as BoxId[]).map((box) => {
            const state = box === 'store' ? 'store' : stateOf(r, run.step, box)
            return (
              <div
                key={box}
                data-box={box}
                data-now={now?.box === box || undefined}
                className={`node ${state}${BOXES[box].check ? ' check' : ''}`}
                style={{ gridColumn: AT[box][0], gridRow: AT[box][1] }}
              >
                <Face box={box} state={state} note={seen.filter((s) => s.box === box).at(-1)?.note} />
              </div>
            )
          })}
          {/* x runs from 0 to 1000 over five equal columns, y is in pixels */}
          <div className="wires fork">
            <svg viewBox="0 0 1000 88" preserveAspectRatio="none">
              <path className={lineClass('context')} data-way="confidence-context" d="M830 0V24H300V88" />
              <path className={lineClass('followup')} data-way="confidence-followup" d="M858 0V56H700V88" />
              <path className={lineClass('judge')} data-way="confidence-judge" d="M886 0V88" />
              <path className={lineClass('judge')} data-way="judge-confidence" d="M918 88V0" />
            </svg>
            <span style={{ left: '31%', top: 2 }}>sure enough</span>
            <span style={{ left: '71%', top: 34 }}>still not sure</span>
            <span style={{ right: '12.1%', top: 62 }}>not sure</span>
            <span style={{ left: '92.6%', top: 34 }}>tries again</span>
            <i className="tip down" style={{ left: '30%' }} />
            <i className="tip down" style={{ left: '70%' }} />
            <i className="tip down" style={{ left: '88.6%' }} />
            <i className="tip up" style={{ left: '91.8%' }} />
          </div>
          <div className="wires merge">
            <svg viewBox="0 0 1000 48" preserveAspectRatio="none">
              {/* the untaken line first, so its dashes never lie over the taken one */}
              {(r.id === 'clear' ? (['followup', 'context'] as const) : (['context', 'followup'] as const)).map((box) => (
                <path key={box} data-way={`${box}-precheck`} className={lineClass(box)} d={`M${box === 'context' ? 300 : 700} 0V22H100V48`} />
              ))}
            </svg>
            <i className="tip down" style={{ left: '10%' }} />
          </div>
          <div className="wires both">
            <svg viewBox="0 0 1000 36" preserveAspectRatio="none">
              <path className="on" d="M100 0V36" />
            </svg>
            <i className="tip up" style={{ left: '10%' }} />
            <i className="tip down" style={{ left: '10%' }} />
          </div>
        </div>

        <div className="chat">
          <p className="ask">
            <b>You</b>
            {r.ask}
          </p>
          <p className={done ? 'answer' : 'answer wait'}>
            <b>CortexIQ</b>
            {r.reply}
            {r.after && <em>{r.after}</em>}
          </p>
        </div>

        <div className="bar">
          <p className="line" aria-hidden="true">
            {line}
          </p>
          <div hidden={!ready}>
            {/* paused or reduced motion: one step short, so the status still changes and the result is announced */}
            <button type="button" className="go" data-count="cortexiq-demo" onClick={() => go(motion.allowed() ? 0 : last - 1, true)}>
              Run
            </button>
            <button type="button" data-count="cortexiq-demo" onClick={() => go(done ? 0 : run.step + 1, false)}>
              Next step
            </button>
          </div>
        </div>
      </div>
      {/* a run is not read out box by box: only its start, a step asked for by hand, and the result */}
      <p role="status" className="sr-only">
        {done ? `Result: ${r.reply} ${r.after ?? ''}` : run.auto ? 'Following the request.' : line}
      </p>
      <p className="small">Made-up requests with fixed logic. No AI is called.</p>
      <p className="small">A rejected answer never reaches the person: they get a safe standard reply instead.</p>
    </div>
  )
}
