import { useCallback, useEffect, useRef, useState } from 'react'
import { prefersReducedMotion } from './prefersReducedMotion'
import type { DiagramTrace } from '../types/content'

const LOOP_GAP = 2200

/**
 * Drives a looping agent-trace replay.
 *
 * Runs on setTimeout rather than rAF because the steps are seconds apart, not
 * frames — a rAF loop here would wake 60x/second to do nothing.
 *
 * Auto-playing motion that lasts more than five seconds needs a pause control
 * (WCAG 2.2.2), so `toggle` is exposed and the component renders a button.
 * It also pauses off-screen and on a hidden tab, so an idle background tab
 * isn't running timers.
 *
 * Under reduced motion it never starts: `index` is pinned to the last step, so
 * the component renders the completed trace as a static, fully-legible result.
 */
export function useTrace(trace: DiagramTrace | undefined, hostRef: React.RefObject<HTMLElement | null>) {
  const reduced = typeof window !== 'undefined' && prefersReducedMotion()
  const total = trace?.steps.length ?? 0

  const [index, setIndex] = useState(() => (reduced ? total - 1 : -1))
  const [paused, setPaused] = useState(reduced)

  const userPaused = useRef(reduced)
  const visible = useRef(false)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const clear = () => {
    if (timer.current) clearTimeout(timer.current)
    timer.current = null
  }

  const toggle = useCallback(() => {
    userPaused.current = !userPaused.current
    setPaused(userPaused.current)
  }, [])

  useEffect(() => {
    if (!trace || reduced) return
    const host = hostRef.current
    if (!host) return

    const io = new IntersectionObserver(
      ([e]) => {
        visible.current = !!e?.isIntersecting
        setPaused(userPaused.current || !visible.current || document.hidden)
      },
      { threshold: 0.25 }
    )
    io.observe(host)

    const onVis = () => setPaused(userPaused.current || !visible.current || document.hidden)
    document.addEventListener('visibilitychange', onVis)

    return () => {
      io.disconnect()
      document.removeEventListener('visibilitychange', onVis)
      clear()
    }
  }, [trace, reduced, hostRef])

  useEffect(() => {
    if (!trace || reduced || paused) {
      clear()
      return
    }
    const next = index + 1
    if (next >= total) {
      // Hold the finished trace briefly, then replay from the top.
      timer.current = setTimeout(() => setIndex(-1), LOOP_GAP)
      return
    }
    const step = trace.steps[next]
    timer.current = setTimeout(() => setIndex(next), next === 0 ? 400 : (trace.steps[index]?.ms ?? step.ms ?? 600))
    return clear
  }, [trace, reduced, paused, index, total])

  return { index, paused, toggle, reduced }
}
