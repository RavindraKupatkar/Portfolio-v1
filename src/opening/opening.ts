/* The 8-second opening and the film. Owns .stage, .letters and .drawn; React never re-renders them. */
import type { CrewId } from '../content/crew.ts'
import { createRig, lift, type Pose } from '../crew/figure.ts'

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
const END = 8
const BASELINE = 0.765 // how far down its box a letter's baseline sits
const HEAD = 57 // head height of a standing figure, in drawing units

type Span = [number, number]
type Track = [t: number, x: number, y: number, kind?: 'walk' | 'hop'][]
type ActorOptions = {
  dir?: 1 | -1
  gone?: number
  stay?: keyof typeof STAY
  size?: (t: number) => number
  up?: Span // both arms up: a letter has just been thrown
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
      const q = kind === 'walk' ? p : ease(p)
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
    const cols = small ? 6 : 12
    const pad = 8
    const rh = Math.max(24, Math.min(66, (view - base2 - fs * 0.22 - 30) / 3.45, ((W - 24) / cols) * 1.1))
    const u = Math.min(82, (W - 24 - pad * 2) / cols, rh * 1.5)
    const cs = rh * (small ? 1.02 : 1.12) // the height of a crew member on the keys
    const k = cs / 58
    const kbW = cols * u + pad * 2
    const kbH = 3 * rh + pad * 2
    const kbX = (W - kbW) / 2
    const kbY = view - kbH - 10
    const floor = view - 8
    const rowY = (row: number) => kbY + pad + rh * (row + 0.5) // where feet go
    const left = -cs
    const right = W + cs
    /* a waiting place beside the keyboard: off the screen where there is no room */
    const beside = (n: number, side: 1 | -1) => (side < 0 ? kbX - cs * (0.5 + n * 0.65) : kbX + kbW + cs * (0.5 + n * 0.65))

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

    /* real key order. Phones keep only the letters of the name and one wrong one */
    const rows: [string, number][] = small ? [['RTUIP', 0], ['ADK', 0.25], ['ZVN', 0.45]] : [['QWERTYUIOP', 0], ['ASDFGHJKL', 0.35], ['ZXCVBNM', 0.8]]
    const board = el('kb', letters, `left:${kbX}px;top:${kbY}px;width:${kbW}px;height:${kbH}px;font-size:${rh * 0.4}px`)
    const keys: Record<string, { n: HTMLElement; x: number; y: number; at: number[] }> = {}
    const key = (name: string, label: string, cls: string, col: number, row: number, w = 1, h = 1) => {
      const n = el(`key ${cls}`, board, `left:${pad + col * u + 2}px;top:${pad + row * rh + 2}px;width:${w * u - 4}px;height:${h * rh - 7}px`)
      n.textContent = label
      keys[name] = { n, x: kbX + pad + (col + w / 2) * u, y: rowY(row), at: [] }
    }
    rows.forEach(([chars, off], row) => [...chars].forEach((c, i) => key(c, c, 'RAVINDKUPT'.includes(c) ? '' : c === 'Z' ? 'spare bad' : 'spare', off + i, row)))
    key('back', small ? '\u2190' : '\u2190 Backspace', 'back', small ? 5 : 10, 0, small ? 1 : 2)
    if (!small) keys.back.n.style.fontSize = `${Math.min(rh * 0.3, u * 0.23)}px`
    const enterCol = small ? 3.5 : 9.5
    key('enter', 'Enter \u21b5', 'enter', enterCol, 1, 2.5, 2)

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
    const FLY = 0.38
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

    /* all of them jump on Enter: five at the back of the key, four in front */
    const onEnter = (i: number): [number, number] => {
      const x = kbX + pad + enterCol * u
      return i < 5 ? [x + (i + 0.5) * u * 0.5, rowY(1) + rh * 0.12] : [x + (i - 4) * u * 0.5, rowY(2)]
    }
    const ENTER = 7.1

    /* four jumpers type the name, one key after the other */
    const jumpers: CrewId[] = ['intent', 'clarify', 'facts', 'writer']
    const pressAt = (i: number) => (i < 8 ? 1.05 + i * 0.17 : 2.65 + (i - 8) * 0.17) // a breath between the two words
    jumpers.forEach((id, j) => {
      const side = j < 2 ? -1 : 1
      const start = kbX + ((j + 0.5) / 4) * kbW
      const tr: Track = [[0.4, side < 0 ? left - j * cs : right + (j - 2) * cs, rowY(0)], [0.92, start, rowY(0), 'walk']]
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
      const rest = beside(j % 2, side)
      const [ex, ey] = onEnter(j)
      tr.push([done + 0.3, x, y], [done + 0.65, rest, floor, 'hop'], [6.75, rest, floor], [ENTER, ex, ey, 'hop'], [7.25, ex, ey], [7.75, side < 0 ? left : right, floor, 'hop'])
      const a = actor(id, tr, { gone: 7.75 })
      for (const m of mine) {
        const n = letter(m.gl, m.gl.txt)
        load(n, (t) => {
          type(n, m.gl, id, m.gl.txt.toUpperCase(), m.t, t)
          if (t >= m.t && t < m.t + 0.18) a.up = [m.t, m.t + 0.18]
        })
      }
    })

    /* the troublemaker hits a wrong key, two jump on Backspace, the right key is pressed */
    const big = small ? 1.05 : 1.2
    const jx = small ? W - 36 : Math.min(W - ch * 0.7, lastG.r + ch * 2.4)
    /* on phones the stamp goes above the judge; on their sides beside the name; else under him, clear of the buttons on top */
    const beneath = base2 - ch * big - 56 < 150
    const roomy = W - lastG.r > 240
    const crowded = !small && W - 130 < jx + 170 // no room beside the judge: the stamp goes over his head
    const sx = !small ? Math.min(W - 130, jx + ch * 2.3) : roomy ? lastG.r + 110 : W - 60
    const sy = crowded ? base2 - ch * big - 90 : !small || roomy ? base2 - capH * 0.75 : beneath ? base2 + 48 : base2 - ch * big - 56
    const WRONG = 4.45
    const BACK = 5.35
    const RIGHT = 5.75
    const z = keys.Z
    actor('forger', [[3.75, left, z.y], [4.15, z.x - u * 0.9, z.y, 'walk'], [WRONG - 0.22, z.x - u * 0.9, z.y], [WRONG, z.x, z.y, 'hop'], [5.3, z.x, z.y], [5.75, left, z.y, 'walk']],
      { cheer: [WRONG + 0.05, 4.9], gone: 5.75, size: () => k * 1.2 })
    press('Z', WRONG)

    const bk = keys.back
    ;(['memory', 'librarian'] as const).forEach((id, i) => {
      const x = bk.x + (i ? 0.3 : -0.3) * cs
      const from = x - (small ? u * 0.4 : u * 1.6)
      actor(id, [[4.7, right + i * cs, bk.y], [5.05, from + i * cs * 0.6, bk.y, 'walk'], [BACK - 0.24, from + i * cs * 0.6, bk.y], [BACK, x, bk.y, 'hop'], [5.8, x, bk.y], [6.25, right + i * cs, bk.y, 'walk']],
        { cheer: [BACK, 5.75], gone: 6.25 })
    })
    press('back', BACK)

    const rk = keys.R
    const checker = actor('rules', [[5.25, left, rk.y], [5.5, rk.x + u * 1.2, rk.y, 'walk'], [RIGHT - 0.24, rk.x + u * 1.2, rk.y], [RIGHT, rk.x, rk.y, 'hop'], [6.15, rk.x, rk.y], [6.5, left, rk.y, 'walk']],
      { up: [RIGHT, RIGHT + 0.2], gone: 6.5 })
    press('R', RIGHT)

    const wrong = letter(lastG, 'z', '#ff4d5e')
    const fixed = letter(lastG, lastG.txt)
    wrong.style.textShadow = '0 0 2px #fff,0 0 14px rgba(255,60,80,.9)'
    load(wrong, (t) => {
      if (t < BACK + 0.05) {
        type(wrong, lastG, 'forger', 'Z', WRONG, t)
        if (t > 4.9) wrong.style.transform += ` translateX(${Math.sin(t * 46) * 3}px)`
        return
      }
      const e = prog(t, BACK + 0.05, BACK + 0.55)
      wrong.classList.add('fly')
      put(wrong, lastG, lastG.x + lastG.w / 2 + e * 40, lastG.base + e * e * (H - lastG.base) * 0.9, e * 70, 1 - e * 0.3, 1 - prog(e, 0.6, 1))
    })
    load(fixed, (t) => type(fixed, lastG, checker.id, 'R', RIGHT, t))

    /* the judge watches from beside the name, points at the wrong letter, and later joins the others */
    const spotOf = (id: keyof typeof STAY): Span => {
      const r = q(`.m-${id}`).getBoundingClientRect()
      return [r.left - hr.left, r.top - hr.top]
    }
    /* big beside the name, key-sized on Enter, then the size of its seat */
    const sized = (first: number) => (t: number) => (t < 7.25 ? lerp(first, k, prog(t, 6.75, ENTER)) : lerp(k, s, prog(t, 7.25, 7.85)))
    const toSeat = (id: keyof typeof STAY, i: number): Track => {
      const [ex, ey] = onEnter(i)
      return [[ENTER, ex, ey, 'hop'], [7.25, ex, ey], [7.85, ...spotOf(id), 'hop']]
    }
    actor('judge', [[3.8, right, base2], [4.35, jx, base2, 'walk'], [6.75, jx, base2], ...toSeat('judge', 4)],
      { dir: -1, point: [4.9, 5.5], bang: [4.9, 5.35], cheer: [6.25, 6.55], stay: 'judge', size: sized(s * big) })
    /* the others who stay wait at the sides until Enter */
    ;(['rav', 'thief', 'monitor', 'gate'] as const).forEach((id, i) => {
      const side = i < 2 ? -1 : 1
      const x = beside(1.6 + (i % 2), side)
      actor(id, [[0.3 + i * 0.05, side < 0 ? left * 2 : W + cs * 2, floor], [1.1 + i * 0.05, x, floor, 'walk'], [6.75, x, floor], ...toSeat(id, 5 + i)],
        { dir: side < 0 ? 1 : -1, stay: id, cheer: id === 'gate' ? [6.25, 6.55] : undefined, size: sized(k) })
    })
    press('enter', ENTER)

    /* ring, pointer line and stamp */
    const slotX = lastG.x + lastG.w / 2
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

    const words = [...hero.querySelectorAll<HTMLElement>('.role, .say, .where, .actions, .proofs')]

    return function draw(t: number) {
      const w = (1 - ease(prog(t, 0, 1))) * 100
      wipe.style.transform = `translateX(${-w}%)`
      art.style.transform = `translateX(${w}%)`
      wipe.style.opacity = String(0.8 * (1 - prog(t, 1.4, 2.2)))
      shapes.style.opacity = String(ease(prog(t, 0.25, 1)))
      drawn.style.opacity = String(1 - ease(prog(t, 7, 7.9)))
      for (const e of words) e.style.opacity = String(ease(prog(t, 7.35, 7.85)))

      /* the keyboard slides in with a small overshoot and drops away after Enter */
      const hidden = view - kbY + 16
      board.style.transform = `translateY(${(1 - ease(prog(t, 0, 0.5)) - bump(t, 0.4, 0.65) * 0.05) * hidden + ease(prog(t, 7.3, 7.8)) * hidden}px)`
      for (const cap of Object.values(keys)) {
        const hit = cap.at.filter((p) => p <= t).pop()
        const d = hit == null ? 1 : t - hit
        cap.n.style.transform = `translateY(${d < 0.06 ? (d / 0.06) * rh * 0.14 : (1 - ease(prog(d, 0.06, 0.24))) * rh * 0.14}px)`
        cap.n.classList.toggle('lit', d < 0.32)
      }

      for (const fn of loads) fn(t)

      for (const a of actors) {
        const gone = t < a.tr[0][0] || (a.gone != null && t >= a.gone)
        a.g.style.display = gone ? 'none' : ''
        if (gone) continue
        const p = at(a.tr, t, rh)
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
        if (during(a.cheer)) y -= Math.abs(Math.sin((t - a.cheer![0]) * 14)) * rh * 0.12
        if (during(a.up)) o.arms = 'up'
        if (during(a.point)) o.arms = 'point'
        /* knees bend before a jump and on landing; everyone holds still and low before Enter */
        let squash = t > 6.55 && t < 6.75 ? 0.82 : 1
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
        place(a.g, p.x, y, a.size ? a.size(t) : k, 0, undefined, squash)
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

      const fix = prog(t, RIGHT + FLY, RIGHT + FLY + 0.1)
      const ringOp = (t > 4.9 ? 1 : 0) * (1 - prog(t, 6.55, 6.8))
      place(red, slotX, rcy, 1.5 - 0.5 * ease(prog(t, 4.9, 5.15)), -8, ringOp * (1 - fix))
      place(green, slotX, rcy, 1, -8, ringOp * fix)
      beam.style.opacity = t > 4.95 && t < 5.45 ? '1' : '0'
      const sp = prog(t, 6.2, 6.38)
      place(stamp, sx, sy, stampS * (1 + (1 - sp * sp) * 1.5 - Math.sin(prog(t, 6.38, 6.5) * Math.PI) * 0.08), -11 - (1 - sp) * 14,
        (t > 6.2 ? Math.min(1, sp * 2) : 0) * (1 - prog(t, 7, 7.25)))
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
    hero.querySelectorAll<HTMLElement>('.role, .say, .where, .actions, .proofs').forEach((e) => (e.style.opacity = ''))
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
    if (T > 7 && video.paused) startFilm()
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
  // a link reached by keyboard must be seen
  on(hero, 'focusin', (e) => (e.target as Element).closest('.actions a, .proofs a') && cutShort())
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
