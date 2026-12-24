/* Life for the crew in view: blinks, eyes on the pointer, a wave. Breathing and the hop are in motion.css. */
import type { CrewId } from '../content/crew.ts'
import { figure } from '../crew/figure.ts'
import { motion } from './motion.ts'

/* A <use> cannot be reached into, so a figure that has been seen gets its own drawing beside it. */
function enliven(svg: SVGSVGElement) {
  if (svg.querySelector(':scope > g')) return
  const id = svg.dataset.crew as CrewId
  svg.setAttribute('viewBox', '-28 -76 70 80')
  svg.querySelector('use')!.style.display = 'none'
  svg.insertAdjacentHTML('beforeend', figure(id))
  // drawn at different moments, so no two breathe in step
  svg.style.setProperty('--breath', `${(2.6 + Math.random() * 1.6).toFixed(2)}s`)
  svg.style.setProperty('--late', `${(-Math.random() * 4).toFixed(2)}s`)

  const wave = () => {
    const arm = svg.querySelector<SVGGElement>('.armL')!
    if (!motion.allowed() || arm.getAnimations().length) return
    const rest = arm.innerHTML
    arm.innerHTML = figure(id, { arms: 'up' }).match(/<g class="armL">(.*?)<\/g>/)![1]
    arm.style.transformOrigin = '-9px -24px'
    arm.animate([-55, 8, -22, 8, -22, 0, -55].map((a) => ({ transform: `rotate(${a}deg)` })), { duration: 1200, easing: 'ease-in-out' }).onfinish = () => (arm.innerHTML = rest)
  }
  svg.addEventListener('pointerenter', wave)
  svg.addEventListener('click', wave)
}

/* Drawing and breathing wait until the page rests, a few at a time, so scrolling pays for neither. */
let resting = 0
function wake() {
  if (!motion.allowed()) return
  const asleep = [...document.querySelectorAll<SVGSVGElement>('svg[data-crew][data-live]:not([data-awake])')]
  for (const svg of asleep.slice(0, 3)) {
    if (svg.dataset.crew) enliven(svg)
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
  // one blink at a time, somewhere: nothing to pay between blinks
  const blinking = setInterval(() => {
    if (document.hidden || !motion.allowed()) return
    const all = awake()
    for (let n = Math.ceil(all.length / 12); n-- > 0 && all.length; ) {
      const eyes = all[Math.floor(Math.random() * all.length)].querySelector('.eyes')
      eyes?.classList.add('blink')
      setTimeout(() => eyes?.classList.remove('blink'), 140)
    }
  }, 350)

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
