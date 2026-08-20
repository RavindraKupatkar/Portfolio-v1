import { Fragment, useEffect, useRef } from 'react'
import type { CSSProperties } from 'react'
import { cn } from '../lib/cn'
import { observeReveal } from '../lib/reveal'
import { DIAGRAMS } from '../content/diagrams'

/**
 * Project schematic.
 *
 * One data-driven component replacing four hardcoded if-branches full of magic
 * pixel coordinates.
 *
 * The important change is that nodes are HTML, not SVG <text>. The old version
 * set fontSize="8.5" inside viewBox="0 0 520 150" — SVG *user space*, which the
 * viewBox transform scales. At a card's real ~300px mobile width that resolved
 * to roughly 4.9 effective px, and no CSS unit could fix it, because font-size
 * on SVG text is scaled by the viewBox too. As HTML, labels inherit the fluid
 * type scale and its 12px floor, and are selectable, translatable and readable
 * by screen readers.
 *
 * Connectors are elements laid out by flexbox, so the schematic reflows from a
 * horizontal chain to a vertical one through a container query — no geometry
 * recalculation, no ResizeObserver, no JS.
 *
 * "The Gate": on entering view, stages activate in sequence and the gate stage
 * visibly rejects down its branch. Pure CSS transitions on colour and transform,
 * triggered by one shared IntersectionObserver.
 */
export function Diagram({ kind }: { kind: string }) {
  const ref = useRef<HTMLElement>(null)
  const spec = DIAGRAMS[kind]

  useEffect(() => observeReveal(ref.current), [])

  if (!spec) return null

  return (
    <figure ref={ref} className="diagram m-0">
      <div className="diagram-flow" role="img" aria-label={spec.alt}>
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
                <div
                  className={cn(
                    'diagram-node',
                    stage.accent && 'is-accent',
                    stage.gate && 'is-gate'
                  )}
                >
                  {stage.label}
                </div>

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

      <figcaption className="mt-(--spacing-s) font-mono text-2xs text-fg-faint">
        {spec.caption}
      </figcaption>
    </figure>
  )
}
