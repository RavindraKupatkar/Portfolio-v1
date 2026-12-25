/* The line to the next box of the CortexIQ map draws itself, and a dot goes along it. */
import { motion } from './motion.ts'

const MS = 450
type Point = [number, number]

/* the arrows are pseudo-elements, so their place is read from their style */
function arrow(node: Element, pseudo: '::before' | '::after', down: boolean): Point[] {
  const s = getComputedStyle(node, pseudo)
  const r = node.getBoundingClientRect()
  const [x, y, w, h] = [r.left + node.clientLeft + parseFloat(s.left), r.top + node.clientTop + parseFloat(s.top), parseFloat(s.width), parseFloat(s.height)]
  return down ? [[x + w / 2, y], [x + w / 2, y + h]] : [[x, y + h / 2], [x + w, y + h / 2]]
}

export function follow(root: HTMLElement, from: string, to: string) {
  if (!motion.allowed()) return () => {}
  let points: Point[]
  let under: Element
  let pseudoElement: '::before' | '::after' | undefined
  const chart = root.querySelector('.chart')!
  if (chart.getBoundingClientRect().width) {
    const path = chart.querySelector<SVGPathElement>(`path[data-way="${from}-${to}"]`)
    if (path) {
      const m = path.getScreenCTM()!
      const length = path.getTotalLength()
      points = Array.from({ length: 49 }, (_, i) => {
        const p = path.getPointAtLength((length * i) / 48).matrixTransform(m)
        return [p.x, p.y]
      })
      under = path
    } else {
      under = chart.querySelector(`[data-box="${from}"]`)!
      pseudoElement = '::after'
      points = arrow(under, pseudoElement, false)
    }
  } else {
    under = root.querySelector('.way li[data-now]')!
    pseudoElement = '::before'
    points = arrow(under, pseudoElement, true)
  }

  const ns = 'http://www.w3.org/2000/svg'
  const svg = document.body.appendChild(document.createElementNS(ns, 'svg'))
  svg.setAttribute('class', 'fx-way')
  svg.setAttribute('aria-hidden', 'true')
  const at = points.map(([x, y]) => [x + scrollX, y + scrollY])
  const line = svg.appendChild(document.createElementNS(ns, 'polyline'))
  line.setAttribute('points', at.join(' '))
  line.setAttribute('pathLength', '1')
  const dot = svg.appendChild(document.createElementNS(ns, 'circle'))
  dot.setAttribute('r', '7')
  const lengths = at.map((p, i) => (i ? Math.hypot(p[0] - at[i - 1][0], p[1] - at[i - 1][1]) : 0))
  const total = lengths.reduce((a, b) => a + b)
  let gone = 0
  const moving = [
    line.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: MS, fill: 'both' }),
    dot.animate(at.map(([x, y], i) => ({ translate: `${x}px ${y}px`, offset: Math.min(1, (gone += lengths[i]) / total || 0) })), { duration: MS, fill: 'both' }),
    under.animate([{ opacity: 0 }, { opacity: 0, offset: 0.99 }, { opacity: 1 }], { duration: MS, pseudoElement }),
  ]
  const end = () => {
    moving.forEach((a) => a.cancel())
    svg.remove()
    unsubscribe()
  }
  const unsubscribe = motion.subscribe(() => motion.allowed() || end())
  const timer = setTimeout(end, MS + 250)
  return () => {
    clearTimeout(timer)
    end()
  }
}
