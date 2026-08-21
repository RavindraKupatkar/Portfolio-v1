import { Fragment, useEffect, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import { cn } from '../lib/cn'
import { observeReveal } from '../lib/reveal'
import { DIAGRAMS } from '../content/diagrams'
import type { DiagramStage } from '../types/content'

/**
 * Project schematic.
 *
 * One data-driven component replacing four hardcoded if-branches full of magic
 * pixel coordinates.
 *
 * Nodes are HTML, not SVG <text>. The old version set fontSize="8.5" inside
 * viewBox="0 0 520 150" — SVG *user space*, which the viewBox transform scales.
 * At a card's real ~300px mobile width that resolved to roughly 4.9 effective
 * px, and no CSS unit could fix it. As HTML, labels inherit the fluid type
 * scale and its 12px floor, and are selectable, translatable and readable by
 * screen readers.
 *
 * Connectors are elements laid out by flexbox, so the schematic reflows from a
 * horizontal chain to a vertical one through a container query — no geometry
 * recalculation, no ResizeObserver, no JS.
 *
 * Stages carrying `detail` become real <button>s that disclose what that stage
 * actually does — the one interaction here that adds information rather than
 * decoration. It is a click target, not a hover tooltip, so it works on touch.
 */
function StageNode({
  stage,
  index,
  open,
  onToggle,
  panelId,
}: {
  stage: DiagramStage
  index: number
  open: boolean
  onToggle: () => void
  panelId: string
}) {
  const classes = cn(
    'diagram-node',
    stage.accent && 'is-accent',
    stage.gate && 'is-gate',
    stage.detail && 'is-interactive',
    open && 'is-open'
  )
  const style = { '--i': index } as CSSProperties

  if (!stage.detail) {
    return (
      <div className={classes} style={style}>
        {stage.label}
      </div>
    )
  }

  return (
    <button
      type="button"
      className={classes}
      style={style}
      onClick={onToggle}
      aria-expanded={open}
      aria-controls={panelId}
    >
      {stage.label}
      <span className="diagram-node-hint" aria-hidden="true" />
    </button>
  )
}

export function Diagram({ kind }: { kind: string }) {
  const ref = useRef<HTMLElement>(null)
  const [openId, setOpenId] = useState<string | null>(null)
  const spec = DIAGRAMS[kind]

  useEffect(() => observeReveal(ref.current), [])

  if (!spec) return null

  const openStage = spec.stages.find((s) => s.id === openId)

  return (
    <figure ref={ref} className="diagram m-0">
      <div className="diagram-flow" role="group" aria-label={spec.alt}>
        {spec.stages.map((stage, i) => {
          const branches = spec.branches.filter((b) => b.from === stage.id)
          return (
            <Fragment key={stage.id}>
              {i > 0 && (
                <span
                  className="diagram-arrow"
                  style={{ '--i': i } as CSSProperties}
                  aria-hidden="true"
                />
              )}
              <div className="diagram-cell" style={{ '--i': i } as CSSProperties}>
                <StageNode
                  stage={stage}
                  index={i}
                  open={openId === stage.id}
                  onToggle={() => setOpenId(openId === stage.id ? null : stage.id)}
                  panelId={`${kind}-detail`}
                />

                {branches.length > 0 && (
                  <ul className="diagram-branches">
                    {branches.map((branch) => (
                      <li
                        key={branch.label}
                        className={cn('diagram-branch', branch.reject && 'is-reject')}
                      >
                        {branch.label}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </Fragment>
          )
        })}
      </div>

      {/*
        One shared panel rather than one per node: it keeps the schematic's
        geometry stable when a detail opens, instead of pushing a column taller
        than its neighbours.
      */}
      <div id={`${kind}-detail`} className="diagram-detail" data-open={openStage ? 'true' : undefined}>
        <p>{openStage?.detail}</p>
      </div>

      <figcaption className="mt-(--spacing-s) font-mono text-2xs text-fg-faint">
        {spec.caption}
      </figcaption>
    </figure>
  )
}
