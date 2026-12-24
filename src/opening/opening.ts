/* The 5-second opening and the film. Owns .stage, .letters and .drawn; React never re-renders them. */
import { CREW, type CrewId } from '../content/crew.ts'
import { createRig, lift, TEAM, type Pose } from '../crew/figure.ts'

/* The five who stay, in the pose they keep. Opening.tsx draws them; the script lands them there. */
export const STAY: Record<'rav' | 'judge' | 'thief' | 'monitor' | 'gate', { sit: boolean; dir: 1 | -1; pose: Pose }> = {
  rav: { sit: true, dir: 1, pose: { arms: 'type' } },
  judge: { sit: true, dir: 1, pose: {} },
  thief: { sit: true, dir: 1, pose: {} },
  monitor: { sit: true, dir: 1, pose: {} },
  gate: { sit: false, dir: -1, pose: {} },
}

// Pexels video 6989020, Pexels License, re-cut to loop.
const FILM = '/media/clouds.mp4'
const END = 5
const O = '#2b1730'
const CREAM = '#fff1da'
const BASELINE = 0.765 // how far down its box a letter's baseline sits
const HEAD = 57 // head height of a standing figure, in drawing units

type Span = [number, number]
type Track = [t: number, x: number, y: number, kind?: 'walk' | 'hop'][]
type ActorOptions = {
  arms?: 'up' | 'hang' | 'type'
  balloon?: boolean
  show?: boolean
  dir?: 1 | -1
  gone?: number
  fade?: number
  until?: number
  noPropUntil?: number // the prop is put away before this moment; Infinity for those who leave with it away
  stay?: keyof typeof STAY
  size?: (t: number) => number
  cheer?: Span
  point?: Span
  bang?: Span | null
  kick?: Span
  nod?: Span
  carry?: number
  alarm?: number
}
type Actor = ActorOptions & {
  id: CrewId
  tr: Track
  g: HTMLElement
  extra: SVGGElement
  inner: SVGGElement
  pose: (pose?: Pose) => void
  dir: 1 | -1
  flip: number
  ex: string
}

const clamp = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v)
const prog = (t: number, a: number, b: number) => clamp((t - a) / (b - a))
const ease = (p: number) => p * p * (3 - 2 * p)
const lerp = (a: number, b: number, p: number) => a + (b - a) * p

/* Position on a track. The kind names the segment ending there: 'walk' keeps feet planted, 'hop' arcs. */
function at(tr: Track, t: number) {
  const still = (x: number, y: number, dist: number) => ({ x, y, dist, kind: undefined, moving: false, dir: 0, len: 0, dur: 1 })
  if (t <= tr[0][0]) return still(tr[0][1], tr[0][2], 0)
  let dist = 0
  for (let i = 1; i < tr.length; i++) {
    const [t0, x0, y0] = tr[i - 1]
    const [t1, x1, y1, kind] = tr[i]
    if (t < t1) {
      const p = (t - t0) / (t1 - t0)
      const q = kind === 'walk' ? p : ease(p)
      const x = lerp(x0, x1, q)
      let y = lerp(y0, y1, q)
      if (kind === 'hop') y -= Math.sin(p * Math.PI) * Math.min(110, 60 + Math.abs(x1 - x0) * 0.08)
      return {
        x, y, kind,
        dir: Math.sign(x1 - x0),
        moving: kind === 'walk' && x0 !== x1,
        dist: dist + (kind === 'walk' ? Math.abs(x - x0) : 0),
        len: Math.abs(x1 - x0),
        dur: t1 - t0,
      }
    }
    if (kind === 'walk') dist += Math.abs(x1 - x0)
  }
  const e = tr[tr.length - 1]
  return still(e[1], e[2], dist)
}

export function startOpening(hero: HTMLElement): () => void {
  const root = document.documentElement
  const q = <E extends Element = HTMLElement>(s: string) => hero.querySelector<E>(s)!
  const stage = q('.stage')
  const letters = q('.letters')
  const drawn = q('.drawn')
  const video = q<HTMLVideoElement>('video')
  const skipB = q<HTMLButtonElement>('.skip')
  const replayB = q<HTMLButtonElement>('.replay')
  const pauseB = q<HTMLButtonElement>('.pause')
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  const events = new AbortController()
  const { signal } = events

  let T = 0
  let last = 0
  let raf = 0
  let scene: ((t: number) => void) | null = null
  let waiting = false // for the font
  let paused = false
  let off = true // until the observer says the first screen is in view

  clearTimeout((window as Window & { openingTimer?: number }).openingTimer)

  const mayMove = () => !reduce.matches
  const buttons = () => [...hero.querySelectorAll<HTMLElement>('.actions .btn')]

  function build() {
    const hr = hero.getBoundingClientRect()
    const W = hr.width
    const H = stage.offsetHeight // the first screen: the hero is taller when the four words sit under it
    const small = W < 600
    const rel = (r: DOMRect) => ({ x: r.left - hr.left, y: r.top - hr.top, w: r.width, h: r.height, r: r.right - hr.left, b: r.bottom - hr.top })
    const fs = parseFloat(getComputedStyle(q('.namewrap')).fontSize)
    const ch = parseFloat(getComputedStyle(q('.copy')).getPropertyValue('--ch'))
    const s = ch / 58
    clear()

    /* glyph boxes, measured from the real heading so the dropped letters sit exactly on it */
    const range = document.createRange()
    const glyphs = [...hero.querySelectorAll('.ln')].map((ln) => {
      const parts = ln.textContent!.trim() === 'Ravindra' ? ['Ra', 'vi', 'nd', 'ra'] : ['Ku', 'pa', 'tk', 'a', 'r'] // chunks keep the crowd small
      let i = 0
      return parts.map((txt) => {
        range.setStart(ln.firstChild!, i)
        range.setEnd(ln.firstChild!, (i += txt.length))
        const b = rel(range.getBoundingClientRect())
        return { txt, ...b, base: b.y + b.h * BASELINE }
      })
    })
    type Glyph = (typeof glyphs)[number][number]
    const lastG = glyphs[1][glyphs[1].length - 1]
    const base2 = lastG.base
    const capH = fs * 0.71
    const btns = buttons().map((el) => ({ el, ...rel(el.getBoundingClientRect()) }))
    const floor = H - 10

    const lines: { x1: number; y1: number; x2: number; y2: number; flat: boolean; t0: number; n: HTMLElement; pen: HTMLElement }[] = []
    const loads: ((t: number) => void)[] = []
    const el = (cls: string, parent: Element = stage, css = '') => {
      const e = document.createElement('div')
      e.className = cls
      e.style.cssText = css
      parent.appendChild(e)
      return e
    }
    const sprite = (html: string) => {
      const e = el('sp')
      e.innerHTML = `<svg overflow="visible">${html}</svg>`
      return e
    }
    const place = (e: HTMLElement, x: number, y: number, sc = 1, rot = 0, op?: number) => {
      e.style.transform = `translate(${x}px,${y}px) rotate(${rot}deg) scale(${sc})`
      if (op != null) e.style.opacity = String(op)
    }

    /* sketch lines: straight segments that grow from their start point */
    const guides = el('guides')
    const seg = (x1: number, y1: number, x2: number, y2: number, t0: number) => {
      const flat = y1 === y2
      const len = Math.abs(flat ? x2 - x1 : y2 - y1)
      lines.push({ x1, y1, x2, y2, flat, t0, n: el('seg', guides, flat ? `width:${len}px;height:2px` : `width:2px;height:${len}px`), pen: el('pen', guides) })
    }
    const g1 = glyphs[0]
    const g1r = g1[g1.length - 1].r
    const top1 = g1[0].base - capH
    seg(g1[0].x - 30, g1[0].base + 2, small ? W : g1r + 30, g1[0].base + 2, 0.05)
    seg(glyphs[1][0].x - 30, base2 + 2, W, base2 + 2, 0.2) // runs to the edge: the walkers stand on it
    seg(g1[0].x - 6, top1 - 6, g1r + 6, top1 - 6, 0.3)
    seg(g1r + 6, top1 - 6, g1r + 6, g1[0].base + 10, 0.5)
    seg(g1[0].x - 12, top1 - 18, g1[0].x - 12, base2 + 14, 0.1)
    seg(btns[0].x - 20, btns[0].b + 4, Math.min(W - 8, btns[1].r + (small ? 70 : 300)), btns[0].b + 4, 0.35)
    btns.forEach((b, i) => {
      const t = 0.4 + i * 0.12
      const [x, y, x2, y2] = [b.x - 5, b.y - 5, b.r + 5, b.b + 5]
      seg(x, y, x2, y, t)
      seg(x2, y, x2, y2, t + 0.15)
      seg(x, y2, x2, y2, t + 0.2)
      seg(x, y, x, y2, t + 0.1)
    })
    if (!small) seg(40, floor, W - 40, floor, 0.25)

    const actors: Actor[] = []
    function actor(id: CrewId, tr: Track, o: ActorOptions = {}): Actor {
      const g = sprite('<g></g><g></g>')
      const [extra, inner] = g.firstElementChild!.children as unknown as SVGGElement[]
      g.classList.add('actor')
      const a: Actor = { ...o, id, tr, g, extra, inner, pose: createRig(inner, id), dir: o.dir ?? 1, flip: 0, ex: '' }
      actors.push(a)
      return a
    }
    const load = (node: HTMLElement, fn: (t: number) => void) => {
      letters.appendChild(node)
      loads.push(fn)
    }
    const letter = (gl: Glyph, txt: string, color?: string) => {
      const n = document.createElement('span')
      n.className = 'ltr'
      n.textContent = txt
      n.style.cssText = `font-size:${fs}px;line-height:${gl.h}px;${color ? 'color:' + color : ''}`
      return n
    }
    const put = (n: HTMLElement, x: number, y: number, rot = 0, sc = 1, op = 1) => place(n, x, y, sc, rot, op)
    /* the top of a letter that rests on a character's head */
    const onHead = (gl: Glyph, id: CrewId, size = 1) => base2 - (HEAD - lift(id)) * s * size - gl.h * BASELINE

    /* one thing to watch at a time: "Ravindra" floats down, then "Kupatka" walks in, then the buttons */
    const riders: CrewId[] = ['intent', 'clarify', 'facts', 'writer']
    g1.forEach((gl, i) => {
      const t0 = 0.02 + i * 0.1
      const t1 = t0 + 0.55
      const x = gl.x + gl.w / 2
      const hang = gl.base - capH - 10 * s
      const sway = (i % 2 ? 1 : -1) * 24
      const a = actor(riders[i], [[t0, x + sway, -20], [t1, x, hang], [t1 + 0.06, x, hang + 4], [t1 + 0.3, x + sway * 2.5, -ch * 2.5]],
        { arms: 'hang', balloon: true, dir: sway > 0 ? -1 : 1, gone: t1 + 0.3, fade: t1 + 0.1 })
      const n = letter(gl, gl.txt)
      load(n, (t) => {
        if (t < t0) return put(n, 0, 0, 0, 1, 0)
        if (t < t1) {
          const p = at(a.tr, t)
          put(n, p.x - gl.w / 2, gl.y + (p.y - hang), Math.sin(t * 7 + i) * 5 * (1 - prog(t, t0, t1)))
        } else put(n, gl.x, gl.y + Math.sin(prog(t, t1, t1 + 0.18) * Math.PI) * 5)
      })
    })

    /* line 2: walkers carry letters in from the left, farthest slot first */
    const walkers: CrewId[] = ['customer', 'changer', 'banker', 'quote']
    const line2 = glyphs[1].slice(0, -1)
    const carried = small ? 0.42 : 0.5
    line2.forEach((gl, i) => {
      const x = gl.x + gl.w / 2
      const t1 = 0.98 + (line2.length - 1 - i) * 0.13
      const t0 = Math.max(0.3, t1 - (x + 50) / 700)
      const out = t1 + 0.1
      const exit = out + 0.4
      const a = actor(walkers[i], [[t0, -60, base2], [t1, x, base2, 'walk'], [out, x, base2], [exit, -70, base2, 'walk']],
        { arms: 'up', until: t1, gone: exit, noPropUntil: Infinity })
      const n = letter(gl, gl.txt)
      const up = onHead(gl, walkers[i])
      load(n, (t) => {
        if (t < t0) return put(n, 0, 0, 0, 1, 0)
        if (t < t1) {
          const p = at(a.tr, t)
          put(n, p.x - gl.w / 2, up - Math.abs(Math.sin(p.dist / 14)) * 3, Math.sin(p.dist / 22) * 6, carried)
        } else {
          const k = prog(t, t1, t1 + 0.2)
          put(n, gl.x, lerp(up, gl.y, k * k) + (k === 1 ? Math.sin(prog(t, t1 + 0.2, t1 + 0.34) * Math.PI) * 4 : 0), 0, lerp(carried, 1, k))
        }
      })
    })

    /* the two buttons, two carriers each */
    btns.forEach((b, i) => {
      const t1 = i ? 1.74 : 1.62
      const t0 = t1 - 0.55
      const out = t1 + 0.12
      const x = b.x + b.w / 2
      const k = small ? 0.5 : 0.7
      const top = floor - (b.h * (1 + k)) / 2 - 6
      const pair: CrewId[] = i ? ['sorter', 'redact'] : ['memory', 'librarian']
      const [lead] = pair.map((who, j) => {
        const end = j ? b.r - 16 : b.x + 16
        const from = i ? W + 60 + j * 50 : -110 + j * 50
        return actor(who, [[t0, from, floor], [t1, end, floor, 'walk'], [out, end, floor], [out + 0.35, from, floor, 'walk']],
          { arms: 'type', gone: out + 0.35, noPropUntil: Infinity, size: () => (small ? 0.7 : 1) })
      })
      const n = document.createElement('span') // not a clone: a link without href cannot be crawled
      n.className = `${b.el.className} ghostbtn done`
      n.textContent = b.el.textContent
      n.style.width = b.w + 'px'
      load(n, (t) => {
        const landed = t >= t1 + 0.18
        b.el.classList.toggle('done', landed)
        if (t < t0 || landed) return put(n, 0, 0, 0, 1, 0)
        if (t < t1) {
          const p = at(lead.tr, t)
          put(n, p.x + (x - lead.tr[1][1]) - b.w / 2, top, Math.sin(p.dist / 26) * 3, k)
        } else {
          const e = ease(prog(t, t1, t1 + 0.18))
          put(n, b.x, lerp(top, b.y, e), 0, lerp(k, 1, e))
        }
      })
    })

    /* the catch */
    const slotX = lastG.x + lastG.w / 2
    const big = small ? 1.05 : 1.25
    const cx = lastG.r + (small ? 26 : ch * 0.9)
    const jx = small ? W - 36 : Math.min(W - ch * 0.7, lastG.r + ch * 2.4)
    const away = small ? W + 60 : jx + ch * 1.5
    const sx = small ? W - 56 : Math.min(W - 130, jx + ch * 2.3)
    const sy = small ? base2 - ch * big - 56 : base2 - capH * 0.75
    const forger = actor('forger', [[1.45, W + 50, base2], [1.98, slotX + 4, base2, 'walk'], [2.12, slotX + 4, base2], [2.5, away, base2, 'walk'], [2.95, away, base2], [3.2, W + 90, base2, 'walk']],
      { arms: 'up', until: 1.98, noPropUntil: 2.14, dir: -1, cheer: [2.55, 2.92], gone: 3.2, size: () => big })
    const judge = actor('judge', [[1.55, W + 70, base2], [2.12, jx, base2, 'walk'], [4, jx, base2], [4.55, 0, 0, 'hop']],
      { dir: -1, point: [2.22, 3.15], stay: 'judge', bang: [2.22, 2.7], size: (t) => lerp(big, 1, prog(t, 4, 4.55)) })
    const checker = actor('rules', [[2.3, W + 60, base2], [2.82, cx, base2, 'walk'], [3.3, cx, base2], [3.45, cx + (small ? 4 : 14), base2], [3.85, cx + (small ? 4 : 14), base2], [4.5, W + 80, base2, 'walk']],
      { dir: -1, carry: 2.95, kick: [2.82, 3.05], noPropUntil: 3.3, gone: 4.5, size: () => big })
    const wrong = letter(lastG, 'z', '#ff4d5e')
    const right = letter(lastG, lastG.txt)
    wrong.style.textShadow = '0 0 2px #fff,0 0 14px rgba(255,60,80,.9)'
    load(wrong, (t) => {
      if (t < 1.45) return put(wrong, 0, 0, 0, 1, 0)
      const top = onHead(lastG, 'forger', big)
      if (t < 1.98) {
        const p = at(forger.tr, t)
        return put(wrong, p.x - lastG.w / 2, top, Math.sin(p.dist / 18) * 9, 0.75)
      }
      if (t < 2.95) {
        const k = prog(t, 1.98, 2.14)
        const shake = t > 2.22 ? Math.sin(t * 46) * 3 : 0
        return put(wrong, lastG.x + shake + fs * 0.05, lerp(top, lastG.y - fs * 0.04, k * k), lerp(0, 19, k), lerp(0.75, 1.06, k))
      }
      const k = prog(t, 2.95, 3.45)
      put(wrong, lastG.x + k * (small ? 90 : 330), lastG.y - Math.sin(k * 2.3) * fs * 1.2, 19 + k * 560, 1 - k * 0.5, 1 - prog(t, 3.25, 3.45))
    })
    load(right, (t) => {
      if (t < 2.3) return put(right, 0, 0, 0, 1, 0)
      const top = onHead(lastG, 'rules', big)
      if (t < 2.95) {
        const p = at(checker.tr, t)
        return put(right, p.x - lastG.w / 2, top - (t > 2.82 ? fs * 0.2 * prog(t, 2.82, 2.95) : 0), 0, 0.7)
      }
      const k = prog(t, 2.95, 3.14)
      put(right, lerp(cx - lastG.w / 2, lastG.x, k), lerp(top - fs * 0.2, lastG.y, k * k) + (k === 1 ? Math.sin(prog(t, 3.14, 3.28) * Math.PI) * 5 : 0), 0, lerp(0.7, 1, k))
    })

    /* troublemakers who pop up along the bottom and get spotted */
    ;(['boss', 'coder', 'hider'] as const).forEach((id, i) => {
      const x = small ? W - 34 - i * ch * 0.7 : W * 0.55 + i * ch * 1.4
      const t0 = 1.9 + i * 0.05
      actor(id, [[t0, x, H + ch * 1.3], [t0 + 0.3, x, floor], [2.6, x, floor], [3.2 + i * 0.05, W + 90 + i * 40, floor, 'walk']],
        { dir: -1, bang: small ? null : [2.3, 2.6], gone: 3.3, alarm: 2.6, size: () => (small ? 0.7 : 1) })
    })
    /* the rest of the crew drops by on balloons, over open sky */
    ;(['outcome', 'hollow', 'cost'] as const).forEach((id, i) => {
      const short = H < 500
      const x = W * (short ? 0.66 : small ? 0.3 : 0.6) + i * W * (small ? 0.24 : 0.11)
      const y = (short ? H * 0.6 : top1 - ch * 0.7) - (i % 2) * 24
      const t0 = (short ? 3.95 : 3.4) + i * 0.06
      actor(id, [[t0, x, -ch * 0.5], [t0 + 0.45, x, y], [4.5 + i * 0.04, x, y - 6], [4.95, x + 20, -ch * 2.5]],
        { arms: 'hang', balloon: true, show: true, dir: -1, gone: 4.98 })
    })

    /* the nod, the gate, and who stays */
    const spotOf = (id: keyof typeof STAY): Span => {
      const r = q(`.m-${id}`).getBoundingClientRect()
      return [r.left - hr.left, r.top - hr.top]
    }
    const landing = judge.tr[judge.tr.length - 1]
    ;[landing[1], landing[2]] = spotOf('judge')
    const ravX = Math.min(W - ch * 0.6, small ? jx : sx + 190)
    const ravY = small ? g1[0].base : base2 // phones: a line higher, so neither the walk nor the hop crosses "Open resume"
    actor('rav', [[3.05, W + 60, ravY], [3.7, ravX, ravY, 'walk'], [4.08, ravX, ravY], [4.65, ...spotOf('rav'), 'hop']], { dir: -1, stay: 'rav', nod: [3.72, 4.05] })
    const [gx, gy] = spotOf('gate')
    const barLen = small ? 72 : Math.min(280, W * 0.24)
    const side = small ? -1 : 1
    const by = floor - ch * 0.5
    const bx = small ? W - 16 : Math.max(W * 0.63, jx - 20)
    const keeper = small ? gx : bx - side * 22 * s // phones: never left of its own spot, beside the buttons
    actor('gate', [[2.95, W + 60, floor], [3.5, keeper, floor, 'walk'], [4.3, keeper, floor], [4.85, gx, gy, small ? undefined : 'hop']], { dir: -1, stay: 'gate', cheer: [3.8, 4.3] })
    actor('thief', [[3.9, W + 60, spotOf('thief')[1] + 90], [4.6, ...spotOf('thief'), 'hop']], { dir: -1, stay: 'thief' })
    actor('monitor', [[3.95, W + 60, spotOf('monitor')[1] + 60], [4.7, ...spotOf('monitor'), 'hop']], { dir: -1, stay: 'monitor' })

    /* barrier on open ground, so the raised pole never crosses the copy */
    const post = sprite(`<rect x="-6" y="0" width="12" height="${floor - by}" rx="3" fill="#cfd3dd" stroke="${O}" stroke-width="1.5"/>`)
    const x0 = side > 0 ? 0 : -barLen
    let pole = `<rect x="${x0}" y="-6" width="${barLen}" height="13" rx="6.5" fill="${CREAM}" stroke="${O}" stroke-width="1.5"/>`
    for (let i = 14; i < barLen - 18; i += 34) pole += `<path d="M${x0 + i} -5h14l-7 11h-14z" fill="#e2574c"/>`
    const arm = sprite(pole + `<circle r="6" fill="#ffd36b" stroke="${O}" stroke-width="1.5"/>`)
    place(post, bx, by)

    /* ring, pointer line and stamp */
    const rx = Math.max(lastG.w * 0.95, fs * 0.36)
    const ry = capH * 0.72
    const rcy = base2 - capH * 0.45
    const oval = (c: string) => sprite(`<ellipse rx="${rx}" ry="${ry}" fill="none" stroke="${c}" stroke-width="${small ? 3.5 : 5}"/>`)
    const red = oval('#ff4d5e')
    const green = oval('#6ff0a8')
    const beam = sprite(`<path d="M${jx - 30 * s * big} ${base2 - 34 * s * big}L${slotX + rx + 6} ${rcy}" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="2 9"/>`)
    const stampS = small ? 0.5 : 1.15
    const stamp = sprite(`<g><rect x="-108" y="-42" width="216" height="84" rx="14" fill="#0f3b2a" stroke="#6ff0a8" stroke-width="6"/><rect x="-99" y="-33" width="198" height="66" rx="8" fill="none" stroke="#6ff0a8" stroke-width="1.6"/><path d="M-84 1l13 14 24-30" fill="none" stroke="#6ff0a8" stroke-width="9"/><text x="24" y="14" text-anchor="middle" font-family="Almarai,sans-serif" font-weight="800" font-size="40" fill="#6ff0a8">PASS</text></g>`)

    const shapes = drawn.querySelector<SVGSVGElement>('.shapes')!
    const wipe = el('wipe', drawn)
    const art = shapes.cloneNode(true) as SVGSVGElement
    art.removeAttribute('class')
    art.removeAttribute('style')
    art.querySelector('defs')!.remove()
    art.querySelectorAll('path').forEach((p) => {
      if (!p.matches('.ink')) return p.remove()
      p.setAttribute('fill', 'none')
      p.setAttribute('stroke', '#ffe9c4')
      p.setAttribute('stroke-width', '1.6')
    })
    art.style.cssText = 'width:100%;height:100%'
    wipe.appendChild(art)

    return function draw(t: number) {
      for (const l of lines) {
        const k = ease(prog(t, l.t0, l.t0 + 0.6))
        l.n.style.transform = `translate(${l.x1}px,${l.y1}px) scale(${l.flat ? k : 1},${l.flat ? 1 : k})`
        l.pen.style.transform = `translate(${lerp(l.x1, l.x2, k)}px,${lerp(l.y1, l.y2, k)}px)`
        l.pen.style.opacity = k > 0 && k < 1 ? '1' : '0'
      }
      guides.style.opacity = String(0.9 * (1 - prog(t, 4.3, 4.7)))
      const w = (1 - ease(prog(t, 0, 1))) * 100
      wipe.style.transform = `translateX(${-w}%)`
      art.style.transform = `translateX(${w}%)`
      wipe.style.opacity = String(0.8 * (1 - prog(t, 1.4, 2.2)))
      shapes.style.opacity = String(ease(prog(t, 0.25, 1)))
      drawn.style.opacity = String(1 - ease(prog(t, 3.85, 4.8)))

      for (const a of actors) {
        const hidden = t < a.tr[0][0] || (a.gone != null && t >= a.gone)
        a.g.style.display = hidden ? 'none' : ''
        if (hidden) continue
        const p = at(a.tr, t)
        const o: Pose = {}
        let dir: number = a.dir
        if (p.moving) {
          dir = p.dir
          const speed = p.len / p.dur / s
          const stride = Math.min(58, Math.max(22, speed * 0.13))
          o.ph = (p.dist / s / stride) % 1
          o.stride = stride
          o.lift = Math.min(9, 4 + speed / 90)
        }
        if (a.arms === 'hang') o.arms = 'hang'
        if (a.arms === 'up' && t < a.until!) o.arms = 'up'
        if (a.arms === 'type') o.arms = 'type'
        if (a.carry && t < a.carry) o.arms = 'up'
        o.noProp = t < (a.noPropUntil ?? 0)
        if (a.arms === 'hang' && !a.show) o.noProp = true
        let y = p.y
        const during = (span?: Span) => !!span && t > span[0] && t < span[1]
        if (during(a.point)) {
          o.arms = 'point'
          o.noProp = true
        }
        if (during(a.cheer)) {
          o.arms = 'cheer'
          y -= Math.abs(Math.sin((t - a.cheer![0]) * 14)) * (small ? 3 : 9) * s
        }
        if (during(a.kick)) y -= Math.sin(prog(t, ...a.kick!) * Math.PI) * 16 * s
        if (a.alarm && during([2.3, a.alarm])) {
          o.arms = 'cheer'
          y -= Math.sin(prog(t, 2.3, a.alarm) * Math.PI) * (small ? 6 : 18) * s
        }
        if (during(a.nod)) o.nod = Math.sin(prog(t, ...a.nod!) * Math.PI * 3) * 13
        /* stayers change to their seated pose on the way down */
        if (a.stay) {
          const stay = STAY[a.stay]
          const land = a.tr[a.tr.length - 1][0]
          if (a.stay === 'gate') {
            if (t >= land) {
              dir = stay.dir
              delete o.arms
            } else if (p.kind === 'hop') o.arms = 'cheer'
          } else if (t > land - 0.16) {
            dir = stay.dir
            Object.assign(o, stay.pose, { sit: stay.sit, noProp: false })
          } else if (p.kind === 'hop') o.arms = 'cheer'
        }
        a.pose(o)
        place(a.g, p.x, y, s * (a.size ? a.size(t) : 1), 0, a.fade ? 1 - prog(t, a.fade, a.gone!) : 1)
        if (a.flip !== dir) {
          a.flip = dir
          a.inner.setAttribute('transform', `scale(${dir} 1)`)
        }
        /* balloon or exclamation mark */
        let ex = ''
        if (a.balloon) {
          const [colour, shade] = TEAM[CREW.find((m) => m.id === a.id)!.team]
          ex = `<g transform="translate(0 ${lift(a.id)})"><path d="M${-9 * dir} -60Q${-14 * dir} -72 ${-6 * dir} -84" fill="none" stroke="${CREAM}" stroke-width="1.2"/><ellipse cx="${-4 * dir}" cy="-101" rx="14" ry="17" fill="${colour}" stroke="${O}" stroke-width="1.6"/><path d="M${-4 * dir - 7} -108q3-6 9-6" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".8"/><path d="M${-6 * dir - 2} -84h8l-4-4z" fill="${shade}"/>${a.show ? '' : `<path d="M0 -8V14" stroke="${CREAM}" stroke-width="1.2"/>`}</g>`
        }
        if (during(a.bang ?? undefined)) ex = `<g transform="translate(0 -74) scale(${1 + Math.max(0, 1 - (t - a.bang![0]) * 7) * 0.8})"><circle r="10" fill="#ff4d5e" stroke="#fff" stroke-width="1.6"/><path d="M0 -5.500v6" stroke="#fff" stroke-width="3.400" stroke-linecap="round"/><circle cy="5.500" r="1.900" fill="#fff"/></g>`
        if (a.ex !== ex) {
          a.ex = ex
          a.extra.innerHTML = ex
        }
      }
      for (const fn of loads) fn(t)

      const up = ease(prog(t, 3.8, 4.3))
      const show = ease(prog(t, 2.9, 3.15)) * (1 - prog(t, 4.55, 4.95))
      place(arm, bx, by, 1, side * (-78 * up + Math.sin(prog(t, 4.3, 4.55) * Math.PI) * 6), show)
      post.style.opacity = String(show)
      const rp = ease(prog(t, 2.2, 2.45))
      const fix = prog(t, 3.1, 3.2)
      const ringOp = (t > 2.2 ? 1 : 0) * (1 - prog(t, 3.6, 3.9))
      place(red, slotX, rcy, 1.5 - 0.5 * rp, -8, ringOp * (1 - fix))
      place(green, slotX, rcy, 1, -8, ringOp * fix)
      beam.style.opacity = t > 2.3 && t < 2.85 ? '1' : '0'
      const sp = prog(t, 3.22, 3.4)
      place(stamp, sx, sy, stampS * (1 + (1 - sp * sp) * 1.5 - Math.sin(prog(t, 3.4, 3.52) * Math.PI) * 0.08), -11 - (1 - sp) * 14,
        (t > 3.22 ? Math.min(1, sp * 2) : 0) * (1 - prog(t, 4.15, 4.45)))
    }
  }

  function startFilm() {
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData
    if (!mayMove() || saveData) return
    if (!video.getAttribute('src')) {
      video.muted = true
      video.src = FILM
      // every time, as Replay and reduced motion remove .on; the event can arrive after motion was switched off
      video.addEventListener('playing', () => video.classList.toggle('on', mayMove()), { signal })
    }
    if (!paused && !off && !document.hidden) video.play().catch(() => {})
  }

  function clear() {
    stage.innerHTML = ''
    letters.innerHTML = ''
    drawn.querySelector('.wipe')?.remove()
    buttons().forEach((b) => b.classList.remove('done'))
  }

  function finish() {
    const held = document.activeElement as HTMLElement | null
    cancelAnimationFrame(raf)
    scene = null
    waiting = false
    root.classList.remove('opening')
    hero.classList.toggle('live', mayMove())
    clear()
    drawn.style.opacity = ''
    skipB.hidden = true
    replayB.hidden = pauseB.hidden = !mayMove()
    // a control that just went must not take the keyboard's place with it
    if (held && [skipB, replayB, pauseB].some((b) => b === held && b.hidden))
      (replayB.hidden ? q('.btn.go') : replayB).focus({ preventScroll: true })
    if (!mayMove()) {
      video.pause()
      video.classList.remove('on')
    } else if (!off) startFilm()
  }

  function tick(now: number) {
    raf = requestAnimationFrame(tick)
    if (now - last < 15.5) return // 60 fps cap
    T += Math.min(0.05, (now - last) / 1000)
    last = now
    if (T >= END) return finish()
    if (T > 3.85 && video.paused) startFilm()
    scene!(T)
  }

  function run() {
    cancelAnimationFrame(raf)
    const stopped = paused || off || document.hidden
    if (scene && !stopped) {
      last = performance.now()
      raf = requestAnimationFrame(tick)
    }
    hero.classList.toggle('paused', stopped)
    if (stopped) video.pause()
    else if (!scene && !waiting) startFilm()
  }

  function setPaused(value: boolean) {
    paused = value
    pauseB.setAttribute('aria-pressed', String(value))
    pauseB.textContent = value ? 'Play motion' : 'Pause motion'
  }

  function play() {
    waiting = false
    setPaused(false)
    video.pause()
    video.classList.remove('on')
    if (video.getAttribute('src')) video.currentTime = 0
    root.classList.add('opening')
    hero.classList.remove('live')
    skipB.hidden = false
    replayB.hidden = true
    pauseB.hidden = false
    try {
      sessionStorage.setItem('crewSeen', '1')
    } catch {
      // storage blocked: the opening simply plays again next time
    }
    T = 0
    try {
      scene = build()
      scene(0)
    } catch (error) {
      console.error(error)
      hero.classList.remove('paused') // Replay pressed while paused: the button already reads "Pause motion" again
      return finish() // never leave the name outlined and the crew hidden
    }
    run()
  }

  const cutShort = () => {
    if (scene || waiting) finish()
  }
  const on = (target: EventTarget, type: string, fn: (e: Event) => void) => target.addEventListener(type, fn, { signal })
  on(skipB, 'click', () => {
    finish()
    replayB.focus({ preventScroll: true })
  })
  on(replayB, 'click', () => {
    play()
    ;(scene ? skipB : replayB).focus({ preventScroll: true })
  })
  on(pauseB, 'click', () => {
    setPaused(!paused)
    run()
  })
  for (const a of hero.querySelectorAll('.btn.go, .proofs a')) on(a, 'click', cutShort)
  on(window, 'hashchange', cutShort)
  // smooth scrolling only once the visitor acts, see base.css
  for (const type of ['pointerdown', 'keydown']) on(window, type, () => root.classList.add('smooth'))
  const tipped = [...hero.querySelectorAll('.mate button')]
  on(window, 'keydown', (e) => {
    if ((e as KeyboardEvent).key !== 'Escape') return
    cutShort()
    for (const b of tipped) if (b.matches(':hover, :focus')) b.classList.add('shut')
  })
  // the next hover, focus or tap opens the tooltip again
  for (const b of tipped) for (const type of ['pointerenter', 'focus', 'click']) on(b, type, () => b.classList.remove('shut'))
  let width = innerWidth
  /* shortcut: a width change mid-build jumps to the end, re-layout the timeline if that ever matters */
  on(window, 'resize', () => {
    if (innerWidth === width) return
    width = innerWidth
    cutShort()
  })
  on(document, 'visibilitychange', run)
  on(reduce, 'change', finish)
  const io = new IntersectionObserver(([e]) => {
    off = !e.isIntersecting
    run()
  })
  io.observe(stage) // the first screen, not the hero: under it there may be only words, and the film can rest

  if (mayMove() && root.classList.contains('opening') && !location.hash) {
    waiting = true
    skipB.hidden = false
    // a font that fails must not stop the opening: it plays in the fallback font
    Promise.race([document.fonts.load('800 80px Almarai'), new Promise((r) => setTimeout(r, 600))]).catch(() => {}).then(() => {
      if (waiting && !signal.aborted) play()
    })
  } else finish()

  // leaves the html class alone, so React's development double-run still plays
  return () => {
    events.abort()
    io.disconnect()
    cancelAnimationFrame(raf)
    video.pause()
    clear()
  }
}
