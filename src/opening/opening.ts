/* The 9-second opening and the film. Owns .stage, .letters and .drawn; React never re-renders them. */
import type { CrewId } from '../content/crew.ts'
import { createRig, lift, type Pose } from '../crew/figure.ts'
import { motion } from '../motion/motion.ts'
import { bubbles } from './bubbles.ts'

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
const END = 8.75
const BASELINE = 0.765 // how far down its box a letter's baseline sits
const WORDS = '.role, .tagline, .say, .team, .where, .actions, .proofs' // the texts that wait for the name
const HEAD = 57 // head height of a standing figure, in drawing units

type Span = [number, number]
type Track = [t: number, x: number, y: number, kind?: 'walk' | 'hop' | 'push'][]
type ActorOptions = {
  dir?: 1 | -1
  gone?: number
  stay?: keyof typeof STAY
  size?: (t: number) => number
  up?: Span // both arms up: a letter has just come out
  cheer?: Span
  point?: Span
  bang?: Span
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
const bump = (t: number, a: number, b: number) => Math.sin(prog(t, a, b) * Math.PI)
/* how far a heavy thing has got: it moves, slips back a little, moves again, and a last heave brings it home */
const GRIP = [[0, 0], [0.2, 0.24], [0.29, 0.17], [0.5, 0.52], [0.58, 0.47], [0.74, 0.72], [0.84, 0.69], [1, 1]]
function heave(p: number) {
  const i = Math.max(1, GRIP.findIndex(([at]) => at >= p))
  const [[a, from], [b, to]] = [GRIP[i - 1], GRIP[i]]
  return lerp(from, to, ease(prog(p, a, b)))
}

/* Position on a track. The kind names the segment ending there: 'walk' keeps feet planted, 'hop' arcs. */
function at(tr: Track, t: number, arc: number) {
  const still = (x: number, y: number, dist: number) => ({ x, y, dist, kind: undefined, moving: false, dir: 0, len: 0, dur: 1 })
  if (t <= tr[0][0]) return still(tr[0][1], tr[0][2], 0)
  let dist = 0
  for (let i = 1; i < tr.length; i++) {
    const [t0, x0, y0] = tr[i - 1]
    const [t1, x1, y1, kind] = tr[i]
    if (t < t1) {
      const p = (t - t0) / (t1 - t0)
      const q = kind === 'walk' ? p : kind === 'push' ? heave(p) : ease(p)
      const x = lerp(x0, x1, q)
      let y = lerp(y0, y1, q)
      if (kind === 'hop') y -= Math.sin(p * Math.PI) * Math.min(110, arc + Math.abs(x1 - x0) * 0.08)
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
  const say = bubbles(q('.proofs'))
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  const events = new AbortController()
  const { signal } = events

  let T = 0
  let last = 0
  let raf = 0
  let scene: ((t: number) => void) | null = null
  let waiting = false // for the font
  let off = true // until the observer says the first screen is in view

  clearTimeout((window as Window & { openingTimer?: number }).openingTimer)

  const mayMove = () => !reduce.matches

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

    /* glyph boxes, measured from the real heading so the typed letters sit exactly on it */
    const range = document.createRange()
    const glyphs = [...hero.querySelectorAll('.ln')].map((ln) =>
      [...ln.textContent!.trim()].map((txt, i) => {
        range.setStart(ln.firstChild!, i)
        range.setEnd(ln.firstChild!, i + 1)
        const b = rel(range.getBoundingClientRect())
        return { txt, ...b, base: b.y + b.h * BASELINE }
      }),
    )
    type Glyph = (typeof glyphs)[number][number]
    const lastG = glyphs[1][glyphs[1].length - 1]
    const base2 = lastG.base
    const capH = fs * 0.71
    const typed = [...glyphs[0], ...glyphs[1].slice(0, -1)]

    /* the keyboard takes what the screen has under the name, so it never hides a letter */
    const view = Math.min(H, innerHeight)
    const phone = small && view > W // a phone held upright gets the keyboard it knows
    const cols = phone ? 10 : 12
    const rowCount = phone ? 4 : 3
    const pad = phone ? 4 : 8
    const under = view - base2 - fs * 0.22
    const fit = (spare: number) => {
      const u = Math.min(phone ? Infinity : 82, (W - (phone ? 8 : 24) - pad * 2) / cols)
      const rh = Math.max(22, Math.min(phone ? u * 1.42 : 66, (under - 24) / (rowCount + spare), phone ? Infinity : ((W - 24) / cols) * 1.1))
      return { rh, u: phone ? u : Math.min(u, rh * 1.5) }
    }
    let { rh, u } = fit(phone ? 0.9 : 0.45)
    const beside = !phone && (W - cols * u - pad * 2) / 2 >= rh * 1.12 // room to stand next to the keyboard
    if (!phone && !beside) ({ rh, u } = fit(1)) // if not, its top edge is kept free to stand on
    const cs = phone ? Math.min(rh * 0.95, u * 1.35) : rh * 1.12 // the height of a crew member on the keys
    const k = cs / 58
    const kbW = cols * u + pad * 2
    const kbH = rowCount * rh + pad * 2
    const kbX = (W - kbW) / 2
    const kbY = view - kbH - 10
    const floor = view - 8
    const rowY = (row: number) => kbY + pad + rh * (row + 0.5) // where feet go
    const left = -cs
    const right = W + cs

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
    const place = (e: HTMLElement, x: number, y: number, sc = 1, rot = 0, op?: number, squash = 1) => {
      e.style.transform = `translate(${x}px,${y}px) rotate(${rot}deg) scale(${sc},${sc * squash})`
      if (op != null) e.style.opacity = String(op)
    }

    /* real key order, and no key looks special until it is pressed */
    const rows: [string, number][] = phone ? [['QWERTYUIOP', 0], ['ASDFGHJKL', 0.5], ['ZXCVBNM', 1.5]] : [['QWERTYUIOP', 0], ['ASDFGHJKL', 0.35], ['ZXCVBNM', 0.8]]
    const gap = phone ? 3 : 4
    const board = el('kb', letters, `left:${kbX}px;top:${kbY}px;width:${kbW}px;height:${kbH}px;font-size:${phone ? Math.min(u * 0.6, rh * 0.45) : rh * 0.4}px`)
    const keys: Record<string, { n: HTMLElement; x: number; y: number; at: number[] }> = {}
    const key = (name: string, label: string, cls: string, col: number, row: number, w = 1, h = 1) => {
      const n = el(`key ${cls}`, board, `left:${pad + col * u + gap / 2}px;top:${pad + row * rh + 2}px;width:${w * u - gap}px;height:${h * rh - 7}px`)
      n.textContent = label
      keys[name] = { n, x: kbX + pad + (col + w / 2) * u, y: rowY(row), at: [] }
    }
    rows.forEach(([chars, off], row) => [...chars].forEach((c, i) => key(c, c, c === 'Z' ? 'bad' : '', off + i, row)))
    const enter = phone ? { col: 7.2, row: 3, w: 2.8, h: 1 } : { col: 9.5, row: 1, w: 2.5, h: 2 }
    if (phone) {
      key('back', '\u2190', 'tool', 8.5, 2, 1.5)
      key('space', 'space', '', 2, 3, 5)
    } else {
      key('back', '\u2190 Backspace', 'tool', 10, 0, 2)
      keys.back.n.style.fontSize = `${Math.min(rh * 0.3, u * 0.23)}px`
    }
    key('enter', 'Enter \u21b5', 'tool', enter.col, enter.row, enter.w, enter.h)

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
    /* x is the middle of the letter, y its baseline */
    const put = (n: HTMLElement, gl: Glyph, x: number, y: number, rot = 0, sc = 1, op = 1) => place(n, x - gl.w / 2, y - gl.h * BASELINE, sc, rot, op)
    /* where the baseline of a letter is when it rests on the head of a character standing at `feet` */
    const onHead = (id: CrewId, feet: number) => feet - (HEAD - lift(id)) * k - 2

    /* a pressed key sends its letter up to the crew member's hands, then across to its place in the name */
    const FLY = 0.36
    const sc0 = Math.min(1, (rh * 0.55) / capH)
    const type = (n: HTMLElement, gl: Glyph, id: CrewId, name: string, t0: number, t: number) => {
      const from = keys[name]
      const tx = gl.x + gl.w / 2
      const hy = onHead(id, from.y)
      n.classList.toggle('fly', t < t0 + FLY)
      if (t < t0) return put(n, gl, tx, gl.base, 0, 1, 0)
      if (t < t0 + 0.12) {
        const e = ease(prog(t, t0, t0 + 0.12))
        return put(n, gl, from.x, lerp(from.y + rh * 0.35, hy, e), 0, sc0 * (1 + e * 0.25))
      }
      if (t < t0 + FLY) {
        const e = prog(t, t0 + 0.12, t0 + FLY)
        return put(n, gl, lerp(from.x, tx, e), lerp(hy, gl.base, ease(e)) - Math.sin(e * Math.PI) * 26 * s, 0, lerp(sc0 * 1.25, 1, e))
      }
      put(n, gl, tx, gl.base + bump(t, t0 + FLY, t0 + FLY + 0.16) * 5)
    }
    const press = (name: string, t: number) => keys[name].at.push(t)

    /* the moments of the story */
    const WRONG = 4.35
    const BACK = 4.95
    const RIGHT = 5.15
    const PUSH = 5.85
    const HOME = 7.1
    const ENTER = 7.65

    /* the last letter comes out large and heavy, and lands where the crew has to push it from */
    /* beside the name they push it sideways; a phone has no room there, so they get under it and heave it up */
    const slotX = lastG.x + lastG.w / 2
    const heavy = phone ? 1.9 : 1.6
    const half = (lastG.w * heavy) / 2
    const step = cs * 0.55 // between the ranks of pushers
    const fromX = phone ? slotX + cs * 0.4 : Math.max(slotX + half * 0.6, Math.min(slotX + ch * 2.6, W - half - cs - 3 * step - 4))
    const fromY = base2 + (phone ? cs * 1.25 : 0)
    const shove = fromX - slotX
    const rise = fromY - base2
    /* where pusher number i stands, at the start and at the end */
    const scrum = (i: number): [[number, number], [number, number]] => {
      let x: number, y: number
      if (phone) {
        const rank = i < 3 ? 0 : i < 7 ? 1 : 2
        const place = i - [0, 3, 7][rank]
        x = Math.min(fromX, W - cs * 1.1) + (place - (rank ? 1.5 : 1)) * cs * 0.55
        y = fromY + cs * (1.12 + rank * 0.42)
      } else {
        const row = i % 3 // three abreast, leaning on the letter
        x = fromX + half + cs * 0.36 + Math.floor(i / 3) * step + (row === 1 ? 0 : cs * 0.12)
        y = fromY + (row - 1) * cs * 0.36
      }
      return [[x, y], [x - shove, y - rise]]
    }
    const push = (i: number): Track => {
      const [a, b] = scrum(i)
      return [[PUSH, ...a, 'walk'], [HOME, ...b, 'push']]
    }
    /* afterwards: four on Enter, the others cheering next to the keyboard */
    const onEnter = (i: number): [number, number] => [kbX + pad + (enter.col + ((i + 0.5) * enter.w) / 4) * u, rowY(enter.row) + (phone ? 0 : rh * 0.45)]
    const nameR = Math.max(...glyphs.flat().map((g) => g.r))
    const cheerAt = (i: number, stays: boolean): [number, number] => {
      const side = stays ? 1 : -1
      const edge = side < 0 ? kbX : kbX + kbW
      if (beside) return [Math.max(cs * 0.35, Math.min(W - cs * 0.35, edge + side * cs * (0.55 + i * 0.55))), floor]
      return [stays ? W - cs * (0.4 + i * 0.5) : kbX + cs * (0.6 + i * 1.1), kbY + 3]
    }
    const offSide = (x: number) => (x < W / 2 ? left : right)

    const spotOf = (id: keyof typeof STAY): Span => {
      const r = q(`.m-${id}`).getBoundingClientRect()
      return [r.left - hr.left, r.top - hr.top]
    }

    const isStayer = (id: CrewId): id is keyof typeof STAY => id in STAY
    /* big beside the name, key-sized with the others, then the size of its seat */
    const sized = (id: CrewId) => (t: number) => {
      const own = id === 'judge' && t < PUSH ? lerp(s * big, k, prog(t, 5.45, PUSH)) : k
      return isStayer(id) ? lerp(own, s, prog(t, 7.85, 8.35)) : own
    }
    /* after the last letter: stayers hop to their seats, the rest leave before any text shows */
    /* seats on top of the name are reached from above: up the right side first */
    const leave = (id: CrewId, from: [number, number]): Track => {
      if (!isStayer(id)) return [[8.2, offSide(from[0]), floor, 'hop']]
      const seat: Track = [[8.35, ...spotOf(id), 'hop']]
      return id === 'monitor' || id === 'gate' ? seat : [[8.05, Math.min(W - cs * 0.5, nameR + cs * 0.8), glyphs[0][0].base - capH - cs * 0.3, 'hop'], ...seat]
    }

    /* four jumpers, one of each colour, type the name one key after the other */
    const jumpers: CrewId[] = ['intent', 'customer', 'cost', 'rav']
    const pressAt = (i: number) => (i < 8 ? 0.75 + i * 0.23 : 2.66 + (i - 8) * 0.23) // a breath between the two words
    jumpers.forEach((id, j) => {
      const side = j < 2 ? -1 : 1
      const start = kbX + ((j + 0.5) / 4) * kbW
      const tr: Track = [[0.2, side < 0 ? left - j * cs : right + (j - 2) * cs, rowY(0)], [0.62, start, rowY(0), 'walk']]
      let [x, y] = [start, rowY(0)]
      const mine = typed.map((gl, i) => ({ gl, i, t: pressAt(i) })).filter((m) => m.i % 4 === j)
      for (const m of mine) {
        const name = m.gl.txt.toUpperCase()
        tr.push([m.t - 0.26, x, y])
        ;[x, y] = [keys[name].x, keys[name].y]
        tr.push([m.t, x, y, 'hop'])
        press(name, m.t)
      }
      const done = mine[mine.length - 1].t
      const rest: [number, number] = [kbX + kbW + cs * (0.6 + j * 0.6), floor] // to the right, where they will push from
      tr.push([done + 0.3, x, y], [done + 0.65, ...rest, 'hop'], [5.35, ...rest], ...push(4 + j), [7.3, ...scrum(4 + j)[1]], [ENTER, ...onEnter(j), 'hop'], [7.8, ...onEnter(j)], ...leave(id, onEnter(j)))
      const a = actor(id, tr, { cheer: [ENTER + 0.02, 7.8], size: sized(id), gone: isStayer(id) ? undefined : 8.2, stay: isStayer(id) ? id : undefined })
      for (const m of mine) {
        const n = letter(m.gl, m.gl.txt)
        load(n, (t) => {
          type(n, m.gl, id, m.gl.txt.toUpperCase(), m.t, t)
          if (t >= m.t && t < m.t + 0.2) a.up = [m.t, m.t + 0.2]
        })
      }
    })

    /* the troublemaker hits a wrong key */
    const z = keys.Z
    actor('forger', [[3.65, left, z.y], [3.98, z.x - u * 1.2, z.y, 'walk'], [WRONG - 0.22, z.x - u * 1.2, z.y], [WRONG, z.x, z.y, 'hop'], [4.9, z.x, z.y], [5.35, left, z.y, 'walk']],
      { cheer: [WRONG + 0.05, 4.75], gone: 5.35, size: () => k * 1.2 })
    press('Z', WRONG)

    /* the judge watches from beside the name and points at the wrong letter */
    const big = small ? 1.05 : 1.2
    const jx = small ? W - 36 : Math.min(W - ch * 0.7, lastG.r + ch * 2.4)
    /* who they all are, front of the scrum first */
    const crew: [CrewId, Track][] = [
      ['memory', [[4.45, right, keys.back.y], [4.7, keys.back.x, keys.back.y, 'walk'], [BACK, keys.back.x - cs * 0.3, keys.back.y, 'hop'], [5.4, keys.back.x - cs * 0.3, keys.back.y]]],
      ['rules', [[4.55, left, keys.R.y], [4.85, keys.R.x - u * 1.2, keys.R.y, 'walk'], [RIGHT - 0.22, keys.R.x - u * 1.2, keys.R.y], [RIGHT, keys.R.x, keys.R.y, 'hop'], [5.45, keys.R.x, keys.R.y]]],
      ['librarian', [[4.5, right + cs, keys.back.y], [4.75, keys.back.x + cs * 0.3, keys.back.y, 'walk'], [BACK, keys.back.x + cs * 0.3, keys.back.y, 'hop'], [5.45, keys.back.x + cs * 0.3, keys.back.y]]],
      ['judge', [[3.6, right, base2], [4.1, jx, base2, 'walk'], [5.45, jx, base2]]],
      ['gate', [[5.3, right, floor], [5.35, right, floor]]],
      ['thief', [[5.35, right + cs, floor], [5.4, right + cs, floor]]],
      ['monitor', [[5.4, right + cs * 2, floor], [5.45, right + cs * 2, floor]]],
    ]
    press('back', BACK)
    press('R', RIGHT)

    const count = [0, 0] // cheerers so far on each side
    crew.forEach(([id, before], n) => {
      const i = n < 4 ? n : n + 4 // the four typists stand in the middle of the scrum
      const at7 = cheerAt(count[+isStayer(id)]++, isStayer(id))
      /* to the far side: down first, then along the floor or the top edge, never across the name */
      const under: Track = isStayer(id) ? [] : [[7.36, phone ? scrum(i)[1][0] : Math.max(scrum(i)[1][0], nameR + cs * 0.5), at7[1], 'walk']]
      actor(id, [...before, ...push(i), [7.25, ...scrum(i)[1]], ...under, [7.6, ...at7, 'walk'], [7.8, ...at7], ...leave(id, at7)],
        {
          dir: -1, cheer: [7.6, 7.8], size: sized(id), gone: isStayer(id) ? undefined : 8.2, stay: isStayer(id) ? id : undefined,
          up: id === 'rules' ? [RIGHT, RIGHT + 0.25] : undefined,
          point: id === 'judge' ? [4.75, 5.2] : undefined,
          bang: id === 'judge' ? [4.75, 5.15] : undefined,
        })
    })
    press('enter', ENTER)

    const wrong = letter(lastG, 'z', '#ff4d5e')
    const fixed = letter(lastG, lastG.txt)
    wrong.style.textShadow = '0 0 2px #fff,0 0 14px rgba(255,60,80,.9)'
    load(wrong, (t) => {
      if (t < BACK + 0.05) {
        type(wrong, lastG, 'forger', 'Z', WRONG, t)
        if (t > 4.75) wrong.style.transform += ` translateX(${Math.sin(t * 46) * 3}px)`
        return
      }
      const e = prog(t, BACK + 0.05, BACK + 0.4)
      wrong.classList.add('fly')
      put(wrong, lastG, slotX + e * 40, lastG.base + e * e * (H - lastG.base) * 0.9, e * 70, 1 - e * 0.3, 1 - prog(e, 0.6, 1))
    })
    load(fixed, (t) => {
      const from = keys.R
      const hy = onHead('rules', from.y)
      fixed.classList.toggle('fly', t < HOME)
      if (t < RIGHT) return put(fixed, lastG, slotX, base2, 0, 1, 0)
      if (t < RIGHT + 0.14) {
        const e = ease(prog(t, RIGHT, RIGHT + 0.14))
        return put(fixed, lastG, from.x, lerp(from.y + rh * 0.35, hy, e), 0, lerp(sc0, 1, e))
      }
      if (t < RIGHT + 0.45) {
        const e = prog(t, RIGHT + 0.14, RIGHT + 0.45)
        return put(fixed, lastG, lerp(from.x, fromX, e), lerp(hy, fromY, ease(e)) - Math.sin(e * Math.PI) * 40 * s, 0, lerp(1, heavy, e))
      }
      const q = heave(prog(t, PUSH, HOME))
      /* it rocks while they strain, and pops into its real size as it drops into the gap */
      const tilt = t > PUSH && t < HOME ? Math.sin(t * 24) * 4 - 4 : 0
      const size = lerp(heavy, 1, ease(prog(t, HOME - 0.08, HOME)))
      put(fixed, lastG, lerp(fromX, slotX, q), lerp(fromY, base2, q) + bump(t, HOME, HOME + 0.18) * 6, tilt, size)
    })

    /* ring, pointer line and stamp */
    /* on phones the stamp goes above the judge; on their sides beside the name; else under him, clear of the buttons on top */
    const beneath = base2 - ch * big - 56 < 150
    const roomy = W - lastG.r > 240
    const crowded = !small && W - 130 < jx + 170 // no room beside the judge: the stamp goes over his head
    const sx = !small ? Math.min(W - 130, jx + ch * 2.3) : roomy ? lastG.r + 110 : W - 60
    const sy = crowded && base2 - ch * big - 90 > 150 ? base2 - ch * big - 90 : !small || roomy ? base2 - capH * 0.75 : beneath ? base2 + 48 : base2 - ch * big - 56
    const rx = Math.max(lastG.w * 0.95, fs * 0.36)
    const ry = capH * 0.72
    const rcy = base2 - capH * 0.45
    const oval = (c: string) => sprite(`<ellipse rx="${rx}" ry="${ry}" fill="none" stroke="${c}" stroke-width="${small ? 3.5 : 5}"/>`)
    const red = oval('#ff4d5e')
    const green = oval('#6ff0a8')
    const beam = sprite(`<path d="M${jx - 30 * s * big} ${base2 - 34 * s * big}L${slotX + rx + 6} ${rcy}" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="2 9"/>`)
    const stampS = small ? 0.5 : view < 500 ? 0.7 : 1.15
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

    const words = [...hero.querySelectorAll<HTMLElement>(WORDS)]

    return function draw(t: number) {
      const w = (1 - ease(prog(t, 0, 1))) * 100
      wipe.style.transform = `translateX(${-w}%)`
      art.style.transform = `translateX(${w}%)`
      wipe.style.opacity = String(0.8 * (1 - prog(t, 1.4, 2.2)))
      shapes.style.opacity = String(ease(prog(t, 0.25, 1)))
      drawn.style.opacity = String(1 - ease(prog(t, 7.85, 8.6)))
      for (const e of words) e.style.opacity = String(ease(prog(t, 8.36, 8.72)))

      /* the keyboard slides in with a small overshoot, shakes when the heavy letter lands, and drops away after Enter */
      const hidden = view - kbY + 16
      board.style.transform = `translateY(${(1 - ease(prog(t, 0, 0.45)) - bump(t, 0.36, 0.6) * 0.05) * hidden + bump(t, RIGHT + 0.45, RIGHT + 0.6) * 5 + ease(prog(t, 7.85, 8.2)) * hidden}px)`
      for (const cap of Object.values(keys)) {
        const hit = cap.at.filter((p) => p <= t).pop()
        const d = hit == null ? 1 : t - hit
        cap.n.style.transform = `translateY(${d < 0.06 ? (d / 0.06) * rh * 0.12 : (1 - ease(prog(d, 0.06, 0.24))) * rh * 0.12}px)`
        cap.n.classList.toggle('lit', d < 0.32)
      }

      for (const fn of loads) fn(t)

      for (const a of actors) {
        const gone = t < a.tr[0][0] || (a.gone != null && t >= a.gone)
        a.g.style.display = gone ? 'none' : ''
        if (gone) continue
        const p = at(a.tr, t, phone ? rh * 0.4 : rh) // lower jumps where the name is close above
        const o: Pose = { noProp: true }
        let dir: number = a.dir
        if (p.kind && p.dir) dir = p.dir
        if (p.moving) {
          const speed = p.len / p.dur / k
          const stride = Math.min(58, Math.max(22, speed * 0.13))
          o.ph = (p.dist / k / stride) % 1
          o.stride = stride
          o.lift = Math.min(9, 4 + speed / 90)
        }
        let y = p.y
        const during = (span?: Span) => !!span && t > span[0] && t < span[1]
        if (p.kind === 'hop' || during(a.cheer)) o.arms = 'cheer'
        if (!a.stay && t > HOME && t < 7.3) o.arms = 'cheer'
        if (during(a.cheer)) y -= Math.abs(Math.sin((t - a.cheer![0]) * 14)) * rh * 0.12
        if (during(a.up)) o.arms = 'up'
        if (during(a.point)) o.arms = 'point'
        /* shoulders to the letter: leaning, feet working, arms out */
        let lean = 0
        if (p.kind === 'push') {
          const i = a.tr[1][0] // any number that differs between pushers keeps their feet out of step
          o.arms = phone ? 'up' : 'push'
          o.ph = (t * 3.2 + i + p.x / 40) % 1
          o.stride = 26
          dir = -1
          lean = phone ? Math.sin(t * 13 + p.x) * 5 : -15 - Math.sin(t * 13 + p.y) * 4
        }
        /* knees bend before a jump and on landing */
        let squash = 1
        for (let i = 1; i < a.tr.length; i++)
          if (a.tr[i][3] === 'hop') squash -= 0.18 * (bump(t, a.tr[i - 1][0] - 0.08, a.tr[i - 1][0]) + bump(t, a.tr[i][0], a.tr[i][0] + 0.1))
        /* stayers change to their seated pose on the way down */
        if (a.stay) {
          const stay = STAY[a.stay]
          const land = a.tr[a.tr.length - 1][0]
          if (t >= (a.stay === 'gate' ? land : land - 0.16)) {
            dir = stay.dir
            delete o.arms
            Object.assign(o, stay.pose, { sit: stay.sit, noProp: false })
          }
        }
        a.pose(o)
        place(a.g, p.x, y, a.size ? a.size(t) : k, lean, undefined, squash)
        a.g.style.zIndex = String(Math.round(p.y)) // whoever stands lower is in front
        if (a.flip !== dir) {
          a.flip = dir
          a.inner.setAttribute('transform', `scale(${dir} 1)`)
        }
        const ex = during(a.bang) ? `<g transform="translate(0 -74) scale(${1 + Math.max(0, 1 - (t - a.bang![0]) * 7) * 0.8})"><circle r="10" fill="#ff4d5e" stroke="#fff" stroke-width="1.6"/><path d="M0 -5.500v6" stroke="#fff" stroke-width="3.400" stroke-linecap="round"/><circle cy="5.500" r="1.900" fill="#fff"/></g>` : ''
        if (a.ex !== ex) {
          a.ex = ex
          a.extra.innerHTML = ex
        }
      }

      const ringIn = ease(prog(t, 4.75, 5))
      place(red, slotX, rcy, 1.5 - 0.5 * ringIn, -8, (t > 4.75 ? 1 : 0) * (1 - prog(t, BACK + 0.2, BACK + 0.4)))
      place(green, slotX, rcy, 1 + bump(t, HOME, HOME + 0.25) * 0.25, -8, (t > HOME ? 1 : 0) * (1 - prog(t, 7.6, 7.8)))
      beam.style.opacity = t > 4.8 && t < 5.2 ? '1' : '0'
      const sp = prog(t, 7.18, 7.32)
      place(stamp, sx, sy, stampS * (1 + (1 - sp * sp) * (small ? 0.5 : 1.2) - Math.sin(prog(t, 7.32, 7.44) * Math.PI) * 0.08), -11 - (1 - sp) * 14,
        (t > 7.18 ? Math.min(1, sp * 2) : 0) * (1 - prog(t, 7.7, 7.85)))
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
    if (!motion.paused() && !off && !document.hidden) video.play().catch(() => {})
  }

  function clear() {
    stage.innerHTML = ''
    letters.innerHTML = ''
    drawn.querySelector('.wipe')?.remove()
    hero.querySelectorAll<HTMLElement>(WORDS).forEach((e) => (e.style.opacity = ''))
  }

  /* natural: the opening ran to its end, so the four sentences are still to be said */
  function finish(natural?: unknown) {
    if (natural !== true) say.done()
    const held = document.activeElement as HTMLElement | null
    cancelAnimationFrame(raf)
    scene = null
    waiting = false
    root.classList.remove('opening')
    hero.classList.toggle('live', mayMove())
    clear()
    drawn.style.opacity = ''
    skipB.hidden = true
    replayB.hidden = !mayMove()
    // a control that just went must not take the keyboard's place with it
    if (held && [skipB, replayB].some((b) => b === held && b.hidden))
      (replayB.hidden ? q('.btn.go') : replayB).focus({ preventScroll: true })
    if (!mayMove()) {
      video.pause()
      video.classList.remove('on')
    } else if (!off) startFilm()
    if (natural === true) say.play()
  }

  function tick(now: number) {
    raf = requestAnimationFrame(tick)
    if (now - last < 15.5) return // 60 fps cap
    T += Math.min(0.05, (now - last) / 1000)
    last = now
    if (T >= END) return finish(true)
    if (T > 7.85 && video.paused) startFilm()
    scene!(T)
  }

  function run() {
    cancelAnimationFrame(raf)
    const stopped = motion.paused() || off || document.hidden
    if (scene && !stopped) {
      last = performance.now()
      raf = requestAnimationFrame(tick)
    }
    hero.classList.toggle('paused', stopped)
    if (stopped) video.pause()
    else if (!scene && !waiting) startFilm()
  }

  function play() {
    waiting = false
    video.pause()
    video.classList.remove('on')
    if (video.getAttribute('src')) video.currentTime = 0
    root.classList.add('opening')
    hero.classList.remove('live')
    skipB.hidden = false
    replayB.hidden = true
    say.arm()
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
      hero.classList.remove('paused') // Replay while paused has just unpaused the page
      return finish() // never leave the name outlined and the crew hidden
    }
    run()
  }

  const cutShort = () => {
    if (scene || waiting) finish()
  }
  const on = (target: EventTarget, type: string, fn: (e: Event) => void) => target.addEventListener(type, fn, { signal })
  on(skipB, 'click', (e) => {
    if ((e as MouseEvent).detail > 1) return // Skip takes Replay's place, so a double press lands on both
    finish()
    replayB.focus({ preventScroll: true })
  })
  on(replayB, 'click', () => {
    motion.set(false) // asking to see it again is asking for motion
    play()
    ;(scene ? skipB : replayB).focus({ preventScroll: true })
  })
  const unsubscribe = motion.subscribe(run)
  for (const a of hero.querySelectorAll('.btn.go')) on(a, 'click', cutShort)
  // a link reached by keyboard must be seen
  on(hero, 'focusin', (e) => (e.target as Element).closest('.actions a') && cutShort())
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
  // every place was measured once: after a new height or a late font it is measured again
  const remeasure = () => {
    if (!scene) return
    try {
      scene = build()
      scene(T)
    } catch (error) {
      console.error(error)
      finish()
    }
  }
  on(document.fonts, 'loadingdone', remeasure)
  on(window, 'resize', () => {
    if (innerWidth === width) return remeasure()
    width = innerWidth
    cutShort()
  })
  on(document, 'visibilitychange', run)
  on(reduce, 'change', finish)
  const io = new IntersectionObserver((entries) => {
    off = !entries.at(-1)!.isIntersecting // one call may hold several reports, oldest first
    if (off) cutShort() // the words under the first screen must not wait for an opening nobody sees
    run()
  })
  io.observe(stage) // the first screen, not the hero: under it there may be only words, and the film can rest

  if (mayMove() && !motion.paused() && root.classList.contains('opening') && !location.hash) {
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
    unsubscribe()
    say.stop()
    io.disconnect()
    cancelAnimationFrame(raf)
    video.pause()
    clear()
  }
}
