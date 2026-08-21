import { useEffect, useRef, useState } from 'react'
import { observeReveal } from '../lib/reveal'
import { prefersReducedMotion } from '../lib/prefersReducedMotion'
import type { Metric } from '../types/content'

const DURATION = 1100

/** easeOutExpo — matches --ease-out-expo, so numbers settle like everything else. */
function ease(t: number): number {
  return t === 1 ? 1 : 1 - Math.pow(2, -10 * t)
}

/**
 * Counts a metric up from zero when it scrolls into view.
 *
 * Renders `metric.value` — the finished string — as its initial state, so the
 * prerendered HTML, the no-JS case and the reduced-motion case are all correct
 * before a single frame runs. The animation is strictly an enhancement on top,
 * and it lands exactly on the authored string rather than on a computed one.
 *
 * Only metrics carrying an explicit `countTo` animate. That is deliberate:
 * parsing the first number out of `value` would count "7s → 3s" up to 7 and
 * stop, and would do something arbitrary with "Grafana".
 */
export function CountUp({ metric, className }: { metric: Metric; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const [display, setDisplay] = useState(metric.value)

  useEffect(() => {
    const target = metric.countTo
    if (target === undefined || prefersReducedMotion()) return

    const el = ref.current
    if (!el) return

    const decimals = metric.decimals ?? 0
    const prefix = metric.prefix ?? ''
    const suffix = metric.suffix ?? ''
    let raf = 0

    const stop = observeReveal(el, () => {
      const start = performance.now()
      const tick = (now: number) => {
        const t = Math.min((now - start) / DURATION, 1)
        if (t < 1) {
          setDisplay(`${prefix}${(target * ease(t)).toFixed(decimals)}${suffix}`)
          raf = requestAnimationFrame(tick)
        } else {
          setDisplay(metric.value)
        }
      }
      raf = requestAnimationFrame(tick)
    })

    return () => {
      cancelAnimationFrame(raf)
      stop()
    }
  }, [metric])

  return (
    <span ref={ref} className={className}>
      {display}
    </span>
  )
}
