/* The owner's cartoon on the line between two sections. There is only one of him, so only one is ever seen. */
import { figure } from '../crew/figure.ts'
import { motion } from './motion.ts'

export function startGuide(signal: AbortSignal) {
  const guide = document.createElement('div')
  guide.className = 'fx-guide'
  guide.setAttribute('aria-hidden', 'true')
  const poses = [...Array.from({ length: 8 }, (_, i) => ({ ph: i / 8, noProp: true })), { noProp: true }]
  guide.innerHTML = poses.map((pose) => `<svg viewBox="-28 -76 70 80">${figure('rav', pose)}</svg>`).join('')
  const frames = [...guide.children]
  let shown: Element | undefined
  const show = (i: number) => {
    if (shown === frames[i]) return
    shown?.classList.remove('on')
    ;(shown = frames[i]).classList.add('on')
  }
  document.body.append(guide)

  const sections = [...document.querySelectorAll<HTMLElement>('main > section:not(#top) ~ section')]
  let at: HTMLElement | undefined
  let frame = 0
  let placed = ''
  const place = () => {
    frame = 0
    guide.hidden = matchMedia('(prefers-reduced-motion: reduce)').matches
    if (guide.hidden) return
    // the line nearest below the header; between two lines he stays on the last one
    at = sections.find((s) => { const top = s.getBoundingClientRect().top; return top > 56 && top < innerHeight }) ?? at
    if (!at) return void (guide.hidden = true)
    const wide = innerWidth >= 900
    // beside a heading he keeps his place on the page, so there is nothing to work out again
    if (!wide && placed === `${at.id} ${innerWidth} ${document.body.offsetHeight}`) return
    placed = wide ? '' : `${at.id} ${innerWidth} ${document.body.offsetHeight}`
    const top = at.getBoundingClientRect().top
    const h2 = at.querySelector('h2')!
    const wrap = h2.parentElement!.getBoundingClientRect()
    const padding = parseFloat(getComputedStyle(at).paddingTop)
    let height = Math.min(84, padding)
    let width = (height * 70) / 80
    let left = wrap.right - 20 - width
    let feet = top + scrollY
    if (!wide) {
      // beside the heading where its lines leave room, else on the line above it
      const text = document.createRange()
      text.selectNodeContents(h2)
      const lines = [...text.getClientRects()]
      if (wrap.right - 20 - Math.max(...lines.map((l) => l.right)) >= 56) {
        height = 62
        width = (height * 70) / 80
        left = wrap.right - 20 - width
        feet = h2.getBoundingClientRect().bottom + scrollY + 6
      }
      show(8)
      guide.classList.remove('back')
    } else {
      // he sets off from the right as the line comes up and arrives at the heading
      const p = motion.paused() ? 1 : Math.min(1, Math.max(0, (innerHeight - top) / (innerHeight * 0.65)))
      const far = left - (wrap.left + 20)
      left -= far * p
      show(p > 0.999 || p < 0.001 ? 8 : Math.floor(((far * p) / (width * 0.67)) * 8) % 8)
      guide.classList.toggle('back', p < 0.999)
    }
    // the drawing keeps a little room under the feet
    Object.assign(guide.style, { width: `${width}px`, height: `${height}px`, translate: `${left + scrollX}px ${feet - height * 0.95}px` })
  }
  const ask = () => (frame ||= requestAnimationFrame(place))
  addEventListener('scroll', ask, { passive: true, signal })
  addEventListener('resize', ask, { signal })
  const resized = new ResizeObserver(ask)
  resized.observe(document.body)
  const unsubscribe = motion.subscribe(ask)
  return () => {
    cancelAnimationFrame(frame)
    resized.disconnect()
    unsubscribe()
    guide.remove()
  }
}
