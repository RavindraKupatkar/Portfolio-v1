import { Pause, Play } from 'lucide-react'
import type { DiagramSpec, TraceStep } from '../types/content'

/**
 * The trace log beside the schematic.
 *
 * Accessibility notes:
 *  - Only the LOG LINES are aria-hidden. They rewrite roughly twice a second on
 *    a loop, and announcing that would flood a screen reader. The static
 *    <figcaption> and the diagram's `alt` already describe the same behaviour.
 *  - The container itself is NOT aria-hidden: it holds a focusable pause
 *    button, and a focusable control inside aria-hidden is its own violation.
 *  - The disclaimer is real DOM text, not a tooltip, so everyone sees that the
 *    example is fabricated.
 */
export function LiveTrace({
  spec,
  index,
  paused,
  onToggle,
  reduced,
}: {
  spec: DiagramSpec
  index: number
  paused: boolean
  onToggle: () => void
  reduced: boolean
}) {
  const trace = spec.trace
  if (!trace) return null

  const shown: TraceStep[] = trace.steps.slice(0, Math.max(index + 1, 0))
  const glyph = (s: TraceStep['status']) => (s === 'pass' ? '✓' : s === 'reject' ? '✗' : '●')

  return (
    <div className="trace-log">
      <div className="trace-head">
        <span className="trace-disclaimer">{trace.disclaimer}</span>
        {!reduced && (
          <button
            type="button"
            onClick={onToggle}
            aria-pressed={paused}
            aria-label={paused ? 'Play the agent trace' : 'Pause the agent trace'}
            className="trace-toggle"
          >
            {paused ? <Play size={11} aria-hidden="true" /> : <Pause size={11} aria-hidden="true" />}
          </button>
        )}
      </div>

      <p className="trace-query">
        <span className="trace-prompt" aria-hidden="true">&gt;</span> {trace.query}
      </p>

      <ol className="trace-lines" aria-hidden="true">
        {shown.map((step, i) => (
          <li key={i} className={`trace-line is-${step.status}`}>
            <span className="trace-glyph">{glyph(step.status)}</span>
            <span>{step.log}</span>
          </li>
        ))}
      </ol>
    </div>
  )
}
