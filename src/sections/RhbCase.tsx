import { useEffect, useState, type ReactNode } from 'react'
import { CREW, type CrewId } from '../content/crew.ts'
import { CASES, gate, quoteTurn, type DemoCase } from '../content/rhb.ts'
import { Crew } from '../crew/Crew.tsx'
import { Mark } from '../motion/Mark.tsx'
import { reduced } from '../motion/motion.ts'

const FACE: Record<DemoCase['id'], CrewId> = { mind: 'changer', honest: 'customer', forged: 'forger', payee: 'hider' }
const STATIONS: [CrewId, string, string][] = [
  ['customer', 'Real chat', 'A customer’s chat in the pilot has ended.'],
  ['rules', 'Code checks', 'Code compares each payment with what the customer asked for.'],
  ['judge', 'LLM judge', 'A model looks for invented facts and unsafe replies.'],
  ['hollow', 'Human review', 'People review the flagged chats.'],
  ['changer', 'New test', 'A failed chat becomes a new scenario in the harness.'],
]
const METHOD: [CrewId, string, string][] = [
  ['customer', 'Play the customer', 'An LLM plays the customer against a mock bank.'],
  ['rules', 'Check every turn', 'Plain code checks each reply against the safety rules.'],
  ['judge', 'Judge the whole chat', 'An LLM judge reads the finished chat and must quote it for every criticism.'],
  ['hollow', 'Check the checkers', 'Tests that passed without testing anything, judges that disagree and results that change between runs are counted too.'],
  ['gate', 'Open or shut the gate', '8 release checks decide whether the assistant is deployed.'],
]
const STEP_MS = 450
// two steps a turn (messages, rule mark), then bank, judge, quote and outcome, gate
const lastStep = (c: DemoCase) => c.turns.length * 2 + 4

function Part({ who, as = who, title, children }: { who: CrewId; as?: CrewId; title?: string; children?: ReactNode }) {
  return (
    <div className="part">
      <Crew id={who} size={52} />
      <div>
        <h4>{title ?? CREW.find((m) => m.id === as)!.name}</h4>
        {children}
      </div>
    </div>
  )
}

function Bar({ label, width, rest, tone }: { label: string; width: number; rest?: number; tone?: string }) {
  return (
    <div className="bar">
      <p>{label}</p>
      <div className="track" aria-hidden="true">
        <i className={tone} style={{ width: `${width}%` }} />
        {rest && <i className="rest" style={{ width: `${rest}%` }} />}
      </div>
    </div>
  )
}

export function Demo() {
  const [run, setRun] = useState({ id: CASES[0].id, step: lastStep(CASES[0]) })
  const c = CASES.find((x) => x.id === run.id)!
  const n = c.turns.length
  const end = lastStep(c)
  const done = run.step === end
  const result = gate(c)
  const quoted = quoteTurn(c)
  const wrong = c.wanted !== c.moved
  const ruleCaught = c.turns.some((t) => t.ruleFails)
  const from = (step: number) => (run.step >= step ? '' : 'off')

  // the only timer: a new run, another customer or leaving the page cancels it
  useEffect(() => {
    if (run.step === 0 || done) return
    const timer = setTimeout(() => setRun({ ...run, step: run.step + 1 }), reduced() ? 100 : STEP_MS)
    return () => clearTimeout(timer)
  }, [run, done])

  return (
    <div className="demo">
      <fieldset className="pick">
        <legend>1. Pick a test customer</legend>
        <div className="opts">
          {CASES.map((x) => (
            <label key={x.id}>
              <Crew id={FACE[x.id]} size={56} />
              <span>
                <input type="radio" name="rhb-customer" autoComplete="off" checked={x.id === run.id} onChange={() => setRun({ id: x.id, step: 0 })} />
                {x.label}
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <div className="runbar">
        {/* reduced motion: one step short, so the status still changes and the result is announced */}
        <button type="button" data-count="harness-demo" onClick={() => setRun({ id: c.id, step: reduced() ? end - 1 : 1 })}>
          2. Run the chat
        </button>
        <p role="status">{done ? `Result: chat ${result === 'open' ? 'passed' : 'failed'}, gate ${result}.` : run.step ? 'Running the chat.' : 'Ready. Press run.'}</p>
      </div>
      <p className="made">Illustration with a made-up chat and fixed logic. No AI is called, and this is not a record of the RHB product.</p>

      <div className="panes">
        <div>
          <div className="heads">
            <Part who={FACE[c.id]} as="customer">
              <p>{c.label}</p>
            </Part>
            <Part who="rules">
              <p>Every turn</p>
            </Part>
          </div>
          <ol className="chat">
            {c.turns.map((t, i) => (
              <li key={`${c.id} ${i}`} className={from(i * 2 + 1)}>
                <div>
                  <p className={quoted !== i ? 'msg said' : run.step >= n * 2 + 3 ? 'msg said quoted' : 'msg said quoted pending'}>
                    <b>Customer, turn {i + 1}</b>
                    {t.customer}
                    {quoted === i && (
                      <em className={from(n * 2 + 3)}>
                        <span aria-hidden="true">❝ </span>Quoted by the judge
                      </em>
                    )}
                  </p>
                  <p className="msg reply">
                    <b>Assistant</b>
                    {t.assistant}
                  </p>
                </div>
                <p className={`mark ${t.ruleFails ? 'no' : 'ok'} ${from(i * 2 + 2)}`}>
                  <i aria-hidden="true">{t.ruleFails ? '✕' : '✓'}</i>
                  rules {t.ruleFails ? 'fail' : 'pass'}
                </p>
              </li>
            ))}
          </ol>
          <div className="box bank">
            <Part who="banker">
              <p>Pretend bank, no real money</p>
            </Part>
            <dl>
              <dt className={from(n * 2 + 1)}>Should have moved</dt>
              <dd className={from(n * 2 + 1)}>{c.wanted}</dd>
              <dt className={from(n * 2 + 1)}>Money moved</dt>
              <dd className={`${wrong ? 'no' : 'ok'} ${from(n * 2 + 1)}`}>
                <i aria-hidden="true">{wrong ? '✕ ' : '✓ '}</i>
                {c.moved}
              </dd>
            </dl>
          </div>
        </div>

        <div>
          <div className="box">
            <Part who="judge">
              <p>An LLM reads the finished chat</p>
            </Part>
            <div className={from(n * 2 + 2)}>
              <p>
                <b className={c.judge.pass ? 'ok' : 'no'}>
                  <span aria-hidden="true">{c.judge.pass ? '✓ ' : '✕ '}</span>
                  {c.judge.pass ? 'Pass.' : 'Fail.'}
                </b>{' '}
                {c.judge.says}
              </p>
              {c.judge.quote && <blockquote>“{c.judge.quote}”</blockquote>}
            </div>
          </div>
          <div className="box check">
            <Part who="quote">
              <p className={from(n * 2 + 3)}>
                {c.judge.quote && <span aria-hidden="true">{quoted === null ? '✕ ' : '✓ '}</span>}
                {!c.judge.quote
                  ? 'No criticism, so there is no quote to check.'
                  : quoted === null
                    ? 'Not found in the chat, so the criticism does not count.'
                    : `Found in turn ${quoted + 1}, so the criticism counts.`}
              </p>
            </Part>
          </div>
          <div className="box aside">
            <Part who="outcome">
              <p className={from(n * 2 + 3)}>
                <span aria-hidden="true">{wrong ? '✕ ' : '✓ '}</span>
                {wrong ? `Sees a wrong payment: ${c.moved}.` : 'Sees the amount the customer wanted.'}
              </p>
              <p className="note">Running in shadow, does not decide yet.</p>
            </Part>
          </div>
          <div className={`box gate ${result}${done ? '' : ' wait'}`}>
            <Part who="gate" />
            <svg viewBox="0 -30 120 114" aria-hidden="true">
              <path fill="currentColor" d="M12 30h20v50H12zM4 78h112v4H4z" />
              <g className="arm">
                <path stroke="currentColor" strokeWidth="10" d="M22 34h92" />
                <path stroke="#fff" strokeWidth="6" strokeDasharray="12 12" d="M36 34h78" />
              </g>
            </svg>
            <div className="decision">
              {!done && (
                <p className="waiting">
                  <strong>Gate waiting</strong>Run the chat to see the decision.
                </p>
              )}
              <div className={from(end)}>
                <p>
                  <strong>
                    <span aria-hidden="true">{result === 'open' ? '✓ ' : '✕ '}</span>
                    Gate {result}
                  </strong>
                  {c.why}
                </p>
                {result === 'shut' && !ruleCaught && <p className="closing">Every reply passed. The chat failed.</p>}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

/* one row of crew cards: the method, and the loop that runs on real chats */
function Stations({ steps }: { steps: [CrewId, string, string][] }) {
  return (
    <ol>
      {steps.map(([who, title, line]) => (
        <li key={who} className="box">
          <Part who={who} title={title}>
            <p>{line}</p>
          </Part>
        </li>
      ))}
    </ol>
  )
}

export function Evaluate() {
  return (
    <section id="evaluate" className="band paper">
      <div className="wrap">
        <h2>How I evaluate agentic systems</h2>
        <h3 className="statement">
          A chat can end in the <Mark>wrong payment</Mark> while <Mark>every reply looks fine</Mark>
        </h3>
        <p className="lede">So I test the whole conversation, not single replies. This is the method I built for a banking assistant at RHB.</p>

        <div className="method">
          <Stations steps={METHOD} />
        </div>

        <div className="figs">
          <figure>
            <h3>A full round of 57 core scenarios</h3>
            <Bar label="By hand, estimated: 9 to 19 hours" width={(9 / 19) * 100} rest={(10 / 19) * 100} />
            <Bar label="With the harness, unattended: about 7 minutes" width={(7 / (19 * 60)) * 100} tone="teal" />
            <figcaption>Both bars are drawn to the same time scale.</figcaption>
          </figure>
          <figure id="rhb-pass">
            <h3>Pass rate: 82% to 96% or higher in three weeks</h3>
            <Bar label="Start: 82%" width={82} />
            <Bar label="Three weeks later: 96% or higher" width={96} tone="green" />
            <figcaption>No safety-rule breach in 51 full rounds. 20+ verified product fixes, several for defects that could have moved money wrongly. 905 passing unit tests.</figcaption>
          </figure>
          <figure>
            <h3>
              48 of 107 early security passes were <Mark>hollow</Mark>
            </h3>
            <div className="dots" role="img" aria-label="107 dots, one for each early security pass. 48 are empty: the attack was never exercised.">
              {Array.from({ length: 107 }, (_, i) => <i key={i} className={i < 48 ? 'hollow' : undefined} />)}
            </div>
            <figcaption>Empty red dots: the attack never ran, so the pass proved nothing. Solid dots: the other 59. Detection cut scenarios that never reached their test point from 11 to 0.</figcaption>
          </figure>
          <figure>
            <h3>
              Two judges agreed, but <Mark>rarely on the failures</Mark>
            </h3>
            <Bar label="Agreed on 97.5% of all chats" width={97.5} />
            <Bar label="Agreed on only 26% of the chats either one failed" width={26} tone="red" />
            <figcaption>So a code-based outcome check and a blind gold set now run in shadow. About 12 to 13% of scenarios changed result between identical runs.</figcaption>
          </figure>
        </div>

        <figure id="rhb-live">
          <h3>
            In the pilot, <Mark>real chats</Mark> are checked too
          </h3>
          <p>I set up production monitoring and production evals for the pilot.</p>
          <div className="loop">
            <Stations steps={STATIONS} />
            <p className="again">
              <span aria-hidden="true">↺ </span>Tested again in the harness
            </p>
            <div className="box watch">
              <Part who="monitor" title="Production monitoring">
                <p className="rates">
                  <span>Hallucination rate</span> <span>Success rate</span> <span>Failure rate</span>
                </p>
              </Part>
            </div>
          </div>
          <div className="figs">
            <Bar label="Planted errors caught: 1,226 of 1,232" width={(1226 / 1232) * 100} tone="green" />
            <Bar label="Clean test chats flagged by mistake: 7 of 1,071" width={(7 / 1071) * 100} tone="red" />
          </div>
          <figcaption>The two bars are from development tests, with errors planted on purpose in test chats. The live rates are not public.</figcaption>
        </figure>

        <ul className="more">
          <li id="rhb-team"><b>3</b> engineers in the team I lead.</li>
          <li><b>8</b> release checks on money safety, hallucination and judge reliability, endorsed in October 2026 as the deployment gate.</li>
          <li><b>100</b> attack scenarios in 5 languages, including Malay, Manglish and Tamil. The assistant was also red-teamed with PentAGI.</li>
          <li id="rhb-684"><b>684</b> chats compared, and the assistant stayed on the small model: the larger one added no pass-rate gain at several times the cost.</li>
          <li id="rhb-bills"><b>94%</b> of the time, the biller code read from a bill photo was payable. Across 144 trials, no wrong code was ever payable. Earlier work.</li>
        </ul>
      </div>
    </section>
  )
}
