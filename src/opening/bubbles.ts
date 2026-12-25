/* After the opening, four of the crew say the four sentences. Finished is the plain markup. */
import { motion } from '../motion/motion.ts'

const TURN = 1050 // ms from one speaker to the next, as in opening.css
const TYPE_AT = 180 // the bubble starts to open here (opening.css)
const TYPE_FOR = 800

export function bubbles(list: HTMLElement) {
  const items = [...list.children] as HTMLElement[]
  // highlighted letters are see-through: the text stays whole in the page, in its place
  const untyped = 'highlights' in CSS ? new Highlight() : undefined
  if (untyped) CSS.highlights.set('untyped', untyped)
  let frame = 0
  let seen: IntersectionObserver | undefined

  function done() {
    cancelAnimationFrame(frame)
    seen?.disconnect()
    untyped?.clear()
    list.removeAttribute('data-say')
  }

  function type() {
    const texts = items.map((item) => item.querySelector('span')!.firstChild as Text)
    const ranges = texts.map((text) => {
      const range = document.createRange()
      range.selectNodeContents(text)
      untyped?.add(range)
      return range
    })
    list.dataset.say = 'play'
    let began: number | undefined
    const step = (now: number) => {
      const t = now - (began ??= now)
      texts.forEach((text, i) => ranges[i].setStart(text, Math.max(text.data.indexOf(' '), Math.round(text.length * Math.min(1, Math.max(0, (t - i * TURN - TYPE_AT) / TYPE_FOR))))))
      if (t < (texts.length - 1) * TURN + TYPE_AT + TYPE_FOR) frame = requestAnimationFrame(step)
      else done()
    }
    frame = requestAnimationFrame(step)
  }

  const unsubscribe = motion.subscribe(() => motion.allowed() || done())
  addEventListener('beforeprint', done)
  return {
    /* before the opening: the words fade in without their bubbles */
    arm() {
      done()
      if (motion.allowed()) list.dataset.say = 'wait'
    },
    /* after it: once the four are in view, which on a phone is after a little scrolling */
    play() {
      if (list.dataset.say !== 'wait') return
      seen = new IntersectionObserver((entries) => {
        if (!entries.at(-1)!.isIntersecting) return // one call may hold several reports, oldest first
        seen!.disconnect()
        type()
      }, { threshold: Math.min(0.6, (0.6 * innerHeight) / list.offsetHeight) }) // at high zoom the list is taller than the screen
      seen.observe(list)
    },
    done,
    stop() {
      done()
      unsubscribe()
      removeEventListener('beforeprint', done)
    },
  }
}
