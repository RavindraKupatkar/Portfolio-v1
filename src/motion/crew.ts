/* Life for the crew in view: blinks, eyes on the pointer, a wave. Breathing and the hop are in motion.css. */
import type { CrewId } from '../content/crew.ts'
import { figure } from '../crew/figure.ts'
import { motion } from './motion.ts'

/* A <use> cannot be reached into, so a figure that has been seen gets its own drawing beside it.
   The seated crew on the first screen are drawn already, inside a button that takes the pointer. */
function enliven(svg: SVGSVGElement) {
  const id = svg.dataset.crew as CrewId
  if (!svg.querySelector(':scope > g')) {
    svg.setAttribute('viewBox', '-28 -76 70 80')
    svg.querySelector('use')!.style.display = 'none'
    svg.insertAdjacentHTML('beforeend', figure(id))
  }
  const target: Element = svg.closest('button') ?? svg

  const wave = () => {
    const arm = svg.querySelector<SVGGElement>('.armL')!
    // a seated figure's own CSS gesture does not count as a wave
    if (!motion.allowed() || arm.getAnimations().some((a) => !('animationName' in a))) return
    const rest = arm.innerHTML
    arm.innerHTML = figure(id, { arms: 'up' }).match(/<g class="armL">(.*?)<\/g>/)![1]
    arm.style.transformOrigin = '-9px -24px'
    arm.animate([-55, 8, -22, 8, -22, 0, -55].map((a) => ({ transform: `rotate(${a}deg)` })), { duration: 1200, easing: 'ease-in-out' }).onfinish = () => (arm.innerHTML = rest)
  }
  target.addEventListener('pointerenter', wave)
  target.addEventListener('click', wave)
}

/* Drawing and breathing wait until the page rests, a few at a time, so scrolling pays for neither. */
let resting = 0
function wake() {
  if (!motion.allowed()) return
  const asleep = [...document.querySelectorAll<SVGSVGElement>('svg[data-crew][data-live]:not([data-awake])')]
  for (const svg of asleep.slice(0, 3)) {
    if (svg.dataset.crew && !svg.dataset.alive) enliven(svg)
    svg.dataset.alive = '1'
    svg.setAttribute('data-awake', '')
  }
  if (asleep.length > 3) resting = window.setTimeout(wake, 60)
}
export function stir() {
  clearTimeout(resting)
  resting = window.setTimeout(wake, 250)
}

const awake = () => document.querySelectorAll<SVGSVGElement>('svg[data-awake]:not([data-crew=""])')

export function startCrew(signal: AbortSignal) {
  addEventListener('scroll', stir, { passive: true, signal })
  const unsubscribe = motion.subscribe(stir)
  // one blink and one breath at a time, somewhere: nothing to pay in between
  let next = 0
  const blinking = setInterval(() => {
    if (document.hidden || !motion.allowed()) return
    const all = awake()
    for (let n = Math.ceil(all.length / 8); n-- > 0 && all.length; ) all[next++ % all.length].classList.toggle('in')
    for (let n = Math.ceil(all.length / 12); n-- > 0 && all.length; ) {
      const eyes = all[Math.floor(Math.random() * all.length)].querySelector('.eyes')
      eyes?.classList.add('blink')
      setTimeout(() => eyes?.classList.remove('blink'), 140)
    }
  }, 700)

  let frame = 0
  let x = 0
  let y = 0
  const look = () => {
    frame = 0
    const seen = [...awake()].map((svg) => [svg, svg.getBoundingClientRect()] as const)
    for (const [svg, r] of seen) {
      const dx = x - (r.x + r.width / 2)
      const dy = y - (r.y + r.height / 2)
      const d = Math.hypot(dx, dy) || 1
      const k = Math.min(1, d / 120) / d
      svg.querySelectorAll<SVGElement>('.look').forEach((e) => (e.style.translate = `${dx * k * 1.2}px ${dy * k * 1.3}px`))
      const head = svg.querySelector<SVGElement>('.head')
      if (head) head.style.rotate = `${dx * k * 5}deg`
    }
  }
  if (matchMedia('(pointer: fine)').matches)
    addEventListener(
      'pointermove',
      (e) => {
        if (!motion.allowed()) return
        ;[x, y] = [e.clientX, e.clientY]
        frame ||= requestAnimationFrame(look)
      },
      { passive: true, signal },
    )
  return () => {
    clearInterval(blinking)
    clearTimeout(resting)
    unsubscribe()
    cancelAnimationFrame(frame)
  }
}
