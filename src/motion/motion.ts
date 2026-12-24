/* One observer, one pause state, one reduced-motion test. Text stays as React wrote it: effects
   are data-fx="wait" | "play" on an element (motion.css), and no attribute means finished. */
import { startCrew, stir } from './crew.ts'
import { startGuide } from './guide.ts'

const KEY = 'motionPaused'
const subscribers = new Set<() => void>()
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches
let stopped = false
try {
  stopped = !!sessionStorage.getItem(KEY)
} catch {
  /* blocked, or the server */
}

export const motion = {
  paused: () => stopped,
  allowed: () => !stopped && !reduced(),
  set(value: boolean) {
    stopped = value
    try {
      if (value) sessionStorage.setItem(KEY, '1')
      else sessionStorage.removeItem(KEY)
    } catch {
      /* blocked: kept until reload */
    }
    apply()
  },
  subscribe(fn: () => void) {
    subscribers.add(fn)
    return () => void subscribers.delete(fn)
  },
}

/* The text of a figure part way through its count, written the way the final one is. */
export function running(final: string, p: number): string {
  const places = final.split('.')[1]?.length ?? 0
  const t = Math.min(1, Math.max(0, p))
  const to = Number(final.replaceAll(',', ''))
  // from the smallest figure of the same length, so the count never leaves a gap beside it
  const digits = String(Math.trunc(to)).length
  const from = digits > 1 ? 10 ** (digits - 1) : 0
  const value = from + (to - from) * (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2)
  // not toLocaleString: it builds a formatter on every call, and this runs each frame
  const [whole, part] = value.toFixed(places).split('.')
  const grouped = final.includes(',') ? whole.replace(/\B(?=(\d{3})+$)/g, ',') : whole
  return part ? `${grouped}.${part}` : grouped
}

/* ---- copies drawn over the text while it plays ----------------------------- */

function layer(like: Element) {
  const box = document.createElement('div')
  box.className = like.closest('.night') ? 'fx-layer night-keys' : 'fx-layer'
  box.setAttribute('aria-hidden', 'true')
  const { font, color, letterSpacing } = getComputedStyle(like)
  Object.assign(box.style, { font, color, letterSpacing })
  document.body.append(box)
  return box
}

/* The words are generated content, so find in page, copy and screen readers never meet them.
   All places are read before anything is added, or each copy would cost a layout. */
function copies(box: HTMLElement, found: { range: Range; text: string }[]) {
  const places = found.map((f) => f.range.getBoundingClientRect())
  const [x, y] = [scrollX, scrollY]
  return places.map((r, i) => {
    const span = box.appendChild(document.createElement('span'))
    span.dataset.c = found[i].text
    Object.assign(span.style, { left: `${r.left + x}px`, top: `${r.top + y}px`, width: `${r.width}px`, height: `${r.height}px`, lineHeight: `${r.height}px` })
    return span
  })
}

function pieces(el: Element, pattern: RegExp) {
  const found: { range: Range; text: string }[] = []
  const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT)
  for (let node; (node = walk.nextNode()); )
    for (const m of node.textContent!.matchAll(pattern)) {
      const range = document.createRange()
      range.setStart(node, m.index)
      range.setEnd(node, m.index + m[0].length)
      found.push({ range, text: m[0] })
    }
  return found
}

type Undo = (() => void) | void

function keys(el: HTMLElement): Undo {
  const letters = pieces(el, /\S/g)
  const box = layer(el)
  const step = 540 / Math.max(1, letters.length - 1)
  copies(box, letters).forEach((span, i) => {
    span.className = 'press'
    span.style.setProperty('--at', `${i * step}ms`)
  })
  el.classList.add('typing')
  return () => {
    box.remove()
    el.classList.remove('typing')
  }
}

// without the highlight API the figures simply stand finished
let hidden: Highlight | undefined

function count(el: HTMLElement, ms: number): Undo {
  if (!('highlights' in CSS)) return
  if (!hidden) CSS.highlights.set('counting', (hidden = new Highlight()))
  const text = el.querySelector<HTMLElement>(':scope > p, :scope > b')!
  const found = pieces(text, /\d+(,\d{3})*(\.\d+)?/g)
  if (!found.length) return
  const box = layer(text)
  const spans = copies(box, found)
  spans.forEach((s, i) => (s.dataset.c = running(found[i].text, 0)))
  found.forEach((f) => hidden!.add(f.range))
  let frame = 0
  let began: number | undefined
  const step = (now: number) => {
    const p = (now - (began ??= now)) / ms
    spans.forEach((s, i) => (s.dataset.c = running(found[i].text, p)))
    if (p < 1) frame = requestAnimationFrame(step)
  }
  frame = requestAnimationFrame(step)
  return () => {
    cancelAnimationFrame(frame)
    box.remove()
    found.forEach((f) => hidden!.delete(f.range))
  }
}

/* The marker crosses the marked words one after another, at one speed. */
function mark(el: HTMLElement): Undo {
  const strokes = [...el.querySelectorAll<HTMLElement>('.mk i')]
  const total = strokes.reduce((sum, i) => sum + i.offsetWidth, 0)
  let at = 100
  for (const i of strokes) {
    const ms = (1100 * i.offsetWidth) / total
    Object.assign(i.style, { animationDelay: `${at}ms`, animationDuration: `${ms}ms` })
    at += ms
  }
}

function dots(el: HTMLElement): Undo {
  el.querySelectorAll<HTMLElement>('i').forEach((dot, i) => {
    dot.style.setProperty('--c', String((i % 18) * 7 % 18))
    dot.style.setProperty('--r', String(5 - Math.floor(i / 18)))
  })
}

/* Once round the loop, behind the cards, on the wide layout only: a column has no way round. */
function round(loop: HTMLElement): Undo {
  const cards = [...loop.querySelectorAll<HTMLElement>('ol > li')]
  const back = loop.querySelector<HTMLElement>('.again')!
  if (innerWidth < 900) return
  const base = loop.getBoundingClientRect()
  const centre = (e: Element) => {
    const r = e.getBoundingClientRect()
    return [r.left + r.width / 2 - base.left, r.top + r.height / 2 - base.top]
  }
  const [first, last, low] = [centre(cards[0]), centre(cards[cards.length - 1]), centre(back)[1]]
  const route = [first, last, [last[0], low], [first[0], low], first]
  const lengths = route.map((p, i) => (i ? Math.hypot(p[0] - route[i - 1][0], p[1] - route[i - 1][1]) : 0))
  const total = lengths.reduce((a, b) => a + b)
  let gone = 0
  const dot = loop.appendChild(document.createElement('i'))
  dot.className = 'fx-dot'
  const timing = { delay: 1100, duration: 1500, fill: 'both' as const }
  const moving = [dot.animate(route.map(([x, y], i) => ({ translate: `${x}px ${y}px`, offset: (gone += lengths[i]) / total || 0 })), timing)]
  // each card gives a little as the dot reaches it
  for (const card of cards)
    moving.push(card.animate([{ scale: 1 }, { scale: 1.05 }, { scale: 1 }], { delay: timing.delay + (timing.duration * (centre(card)[0] - first[0])) / total - 130, duration: 300, easing: 'ease-in-out' }))
  return () => {
    moving.forEach((a) => a.cancel())
    dot.remove()
  }
}

const hop = (el: HTMLElement): Undo => {
  const family = el.closest('ol, ul, .opts, .asleep')
  const among = family ? [...family.querySelectorAll('[data-crew]')] : []
  el.style.setProperty('--i', String(Math.max(0, among.indexOf(el)) % 6))
}
const order = (el: HTMLElement): Undo => el.style.setProperty('--i', String([...el.parentElement!.children].indexOf(el)))

const EFFECTS = {
  keys: { ms: 820, play: keys },
  mark: { ms: 1300, play: mark },
  bar: { ms: 1100, play: (el: HTMLElement) => count(el, 1050) },
  count: { ms: 900, play: (el: HTMLElement) => count(el, 900) },
  dots: { ms: 2500, play: dots },
  arrow: { ms: 2000, play: order },
  loop: { ms: 2650, play: round },
  crew: { ms: 1500, play: hop },
}
export type Kind = keyof typeof EFFECTS

/* ---- the one observer ------------------------------------------------------ */

type Watched = { kind: Kind; reported?: boolean; done?: boolean; undo?: Undo; timer?: number }
const watched = new Map<HTMLElement, Watched>()
let observer: IntersectionObserver | undefined
let quietUntil = 0

function finish(el: HTMLElement) {
  const w = watched.get(el)!
  clearTimeout(w.timer)
  w.undo?.()
  w.undo = undefined
  w.done = true
  el.removeAttribute('data-fx')
}

function see(entries: IntersectionObserverEntry[]) {
  for (const { target, isIntersecting, intersectionRatio, intersectionRect, boundingClientRect } of entries) {
    const el = target as HTMLElement
    const w = watched.get(el)
    if (!w) continue
    if (w.kind === 'crew') {
      el.toggleAttribute('data-live', isIntersecting)
      if (isIntersecting) stir()
      else el.removeAttribute('data-awake')
    }
    const first = !w.reported
    w.reported = true
    if (w.done) continue
    const state = el.dataset.fx
    if (!isIntersecting) {
      // left by the top: it has been passed. Left by the bottom while waiting: it may still play
      if (state === 'play' || (state && boundingClientRect.top < 0)) finish(el)
      else el.removeAttribute('data-fx')
      continue
    }
    // on screen at load, jumped to, or scrolled in too fast to have come from below: it stands finished
    if (!motion.allowed() || (!state && (first || performance.now() < quietUntil || boundingClientRect.top < innerHeight * 0.45))) {
      finish(el)
      continue
    }
    if (!state) el.dataset.fx = 'wait'
    if (el.dataset.fx === 'wait' && (intersectionRatio >= 0.6 || intersectionRect.height >= innerHeight * 0.35)) {
      el.dataset.fx = 'play'
      w.undo = EFFECTS[w.kind].play(el)
      w.timer = window.setTimeout(finish, EFFECTS[w.kind].ms, el)
    }
  }
}

export function watch(element: Element, kind: Kind) {
  const el = element as HTMLElement
  observer ??= new IntersectionObserver(see, { threshold: [0, 0.2, 0.4, 0.6, 0.8, 1] })
  watched.set(el, { kind })
  observer.observe(el)
  return () => {
    if (watched.has(el)) finish(el)
    watched.delete(el)
    observer!.unobserve(el)
  }
}

function apply() {
  document.documentElement.classList.toggle('motion', motion.allowed())
  document.documentElement.classList.toggle('still', !motion.allowed())
  if (!motion.allowed()) for (const [el, w] of watched) if (w.reported && el.dataset.fx) finish(el)
  subscribers.forEach((fn) => fn())
}

const TARGETS: [Kind, string][] = [
  ['keys', 'main > section:not(#top) h2'],
  ['mark', '#evaluate h3:has(.mk)'],
  ['bar', '#evaluate .figs .bar'],
  ['count', '.large .results li, #evaluate .more li'],
  ['dots', '#evaluate .dots'],
  ['arrow', '#evaluate :is(.method, .loop) li'],
  ['loop', '#rhb-live .loop'],
  ['crew', '.asleep svg'],
]

export function start() {
  apply()
  const undo = TARGETS.flatMap(([kind, selector]) => [...document.querySelectorAll(selector)].map((el) => watch(el, kind)))
  const stop = new AbortController()
  const { signal } = stop
  // a jump by link leaves what it lands on finished
  const jump = () => {
    quietUntil = performance.now() + 1500
    for (const [el, w] of watched) if (!w.done && el.dataset.fx) finish(el)
  }
  addEventListener('click', (e) => (e.target as Element).closest?.('a[href^="#"]') && jump(), { capture: true, signal })
  addEventListener('hashchange', jump, { signal })
  addEventListener('beforeprint', jump, { signal })
  matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', apply, { signal })
  const endCrew = startCrew(signal)
  const endGuide = startGuide(signal)
  return () => {
    stop.abort()
    endCrew()
    endGuide()
    undo.forEach((f) => f())
  }
}
