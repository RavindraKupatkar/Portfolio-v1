import { CREW, type CrewId, type Team } from '../content/crew.ts'

export type Pose = {
  ph?: number
  stride?: number
  lift?: number
  nod?: number
  sit?: boolean
  noProp?: boolean
  arms?: 'up' | 'point' | 'cheer' | 'type' | 'push'
}

// [colour, shade]
export const TEAM: Record<Team, [string, string]> = {
  builder: ['#f4a53a', '#c9761c'],
  tester: ['#35bfae', '#1d8c81'],
  troublemaker: ['#b76bd6', '#86439f'],
  watcher: ['#6fa9f2', '#4374c2'],
  ravindra: ['#ee6f5b', '#b9453a'],
}

const O = '#2b1730'
const CREAM = '#fff1da'
// light, tan, brown, dark brown
const TONES = ['#ffdfbb', '#e6ae7c', '#b87850', '#80503a']
// [width, torso height, leg length]
const SHAPES = {
  std: [1, 1, 13],
  tall: [0.82, 1.18, 18],
  round: [1.28, 0.94, 9],
  broad: [1.3, 1.08, 13],
  small: [0.86, 0.82, 10],
}

const P = (d: string, f: string, w = 1.5, s = O) => `<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}"/>`
const C = (x: number, y: number, r: number, f: string, w = 1.5, s = O) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${s}" stroke-width="${w}"/>`
const R = (x: number, y: number, w: number, h: number, f: string, rx = 1.5, sw = 1.4) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}" stroke="${O}" stroke-width="${sw}"/>`
const L = (d: string, w = 1.5, s = O) => P(d, 'none', w, s)

// hat and prop get team colour and shade
type Draw = (c: string, d: string) => string
// face: g glasses, b beard, w brows, h smiling eyes, o wide eyes
type Look = [tone: number, shape: keyof typeof SHAPES, face: string, hat: Draw, prop: Draw, back?: Draw | null, mood?: 'sly' | 'calm']

const LOOK: Record<CrewId, Look> = {
  intent: [1, 'tall', '',
    (c, d) => L('M-13 -38C-16 -57 16 -57 13 -38', 3.2, d) + R(-17, -43, 7, 12, c, 3.5) + R(10, -43, 7, 12, c, 3.5),
    () => P('M9 -27h13a3 3 0 0 1 3 3v7a3 3 0 0 1-3 3h-8l-5 4v-4a3 3 0 0 1-2-3v-7a3 3 0 0 1 2-3z', CREAM) + L('M13 -20.5h8m-3-3 3 3-3 3', 1.8)],
  clarify: [3, 'small', 'h',
    () => P('M-12 -43C-12 -55 6 -56 11 -47C4 -49 -4 -46 -12 -43z', '#5a3327') + P('M1 -51c-2-9 8-10 7-4c-1 3-5 1-3-1', 'none', 2.6, '#5a3327'),
    (_, d) => L('M14 -19L20 -34', 2.4) + C(21, -42, 9, CREAM) + L('M18 -45c0-5 8-4 6 0c-1 2-3 2-3 4', 2.2, d) + C(21, -37.5, 1.3, d, 0)],
  facts: [0, 'broad', 'b',
    (c, d) => P('M-14 -45C-12 -58 12 -58 14 -45z', c) + P('M-18 -45h36l-3 3h-30z', d) + C(0, -55, 2.2, d),
    () => L('M13 -17L19 -24', 3.6, '#7a4a2b') + C(21, -31, 8, 'rgba(200,238,255,.55)', 2.6, '#ffd36b') + L('M17.5 -34q2-3 5-2', 1.6, '#fff')],
  writer: [2, 'round', '',
    (_, d) => P('M-14 -46C-16 -58 10 -60 15 -50C10 -46 -4 -45 -14 -46z', d) + L('M1 -56l2 -4', 2.4),
    () => `<g transform="rotate(28 14 -24)">` + R(10.5, -40, 7, 26, '#ffd04d', 1) + P('M10.5 -14h7l-3.5 8z', '#ffdfbb') + P('M12.6 -9h2.8l-1.4 3z', O, 0) + R(10.5, -45, 7, 6, '#f28b9a', 2) + `</g>`],
  memory: [0, 'round', 'g',
    () => P('M-12 -44C-10 -55 10 -55 12 -44C6 -49 -6 -49 -12 -44z', '#c9ced8') + C(9, -53, 4, '#c9ced8'),
    () => R(7, -24, 17, 6, CREAM, 1) + R(8, -30, 17, 6, '#ffd9d0', 1) + R(7, -36, 17, 6, CREAM, 1) + L('M10 -33h9m-8 6h9m-10 6h9', 1, '#8a7b8f'),
    () => R(-23, -33, 14, 22, '#d24a3f', 5) + L('M-22 -26h11m-11 8h11', 1.6, '#8f2b25')],
  librarian: [3, 'tall', 'g',
    () => C(-2, -53, 6, '#3a2320') + P('M-13 -40C-14 -54 14 -54 13 -41C6 -50 -6 -48 -13 -40z', '#3a2320'),
    () => R(7, -18, 19, 6, '#4d8fe0', 1) + R(9, -24, 16, 6, '#e2574c', 1) + R(8, -30, 18, 6, '#57b36a', 1) + L('M11 -15h9m-7-12h10', 1.4, CREAM)],
  sorter: [1, 'broad', 'w',
    (c, d) => P('M-13 -44C-12 -55 12 -55 13 -44z', c) + P('M4 -45q15-2 19 3q-12 2-19 0z', d),
    () => P('M5 -19h24l-3 8h-18z', '#c9ced8') + R(8, -27, 6, 8, '#e2574c') + R(15, -30, 6, 11, '#ffd04d') + R(22, -25, 5, 6, '#57b36a')],
  redact: [2, 'small', 'o',
    (c) => P('M-14 -43C-14 -57 10 -57 14 -47L18 -43z', '#4a3a55') + L('M-12 -46h23', 2, c),
    () => R(7, -34, 19, 23, CREAM, 2) + L('M10 -29h13', 1.2, '#8a7b8f') + R(10, -26, 13, 4, '#111', 0, 0) + L('M10 -18h6', 1.2, '#8a7b8f') + R(17, -20, 7, 4, '#111', 0, 0) + `<g transform="rotate(38 24 -20)">` + R(21, -33, 7, 19, '#2b2233', 2.5) + P('M21.5 -14h6l-2 6h-2z', '#111') + `</g>`],
  customer: [2, 'round', 'h',
    (_, d) => P('M-11 -47C-9 -59 9 -59 11 -47z', '#f2d28a') + P('M-19 -45q19-7 38 0q-19 5-38 0z', '#f2d28a') + L('M-10.5 -48q10.500-3 21 0', 2.6, d),
    () => R(10, -33, 11, 19, '#33283f', 2.5) + R(11.500, -30, 8, 12, '#9fe8ff', 1, 0) + L('M13 -26h5m-5 4h4', 1.2)],
  changer: [0, 'small', 'o',
    (c) => P('M-12 -44C-10 -56 10 -56 12 -44z', '#ffd04d') + P('M-6 -52q6-4 12 0l-1 7h-10z', c, 1) + L('M0 -54v-4', 1.8) + P('M0 -59q-10-5-12 0q4 4 12 0q10-5 12 0q-4 4-12 0z', '#e2574c', 1.2),
    (_, d) => R(6, -34, 21, 17, CREAM, 3) + L('M10 -29h12l-3-3m3 3-3 3M23 -22H11l3-3m-3 3 3 3', 2, d) + L('M15 -17v7', 2.2)],
  banker: [3, 'broad', 'b',
    (c) => P('M-11 -47C-11 -62 11 -62 11 -47z', '#2f2a3d') + R(-16, -48, 32, 4, '#2f2a3d', 2) + L('M-10 -50h20', 2.4, c) + P('M-6 -25l6 3 6-3v6l-6-3-6 3z', '#e2574c', 1.2),
    () => R(8, -27, 21, 14, '#ffd36b', 3) + L('M8 -23h21', 2.6, '#8a5a12') + R(11, -19, 6, 4, CREAM, 1, 0.8) + C(25, -33, 4.500, '#ffd36b')],
  rules: [1, 'tall', 'w',
    () => P('M-14 -45C-14 -61 14 -61 14 -45z', '#ffd04d') + R(-17, -46, 34, 4, '#ffd04d', 2) + L('M0 -57v10', 3, '#e0a10c'),
    (_, d) => R(7, -33, 17, 21, CREAM, 2) + R(12, -35, 7, 4, '#8a7b8f', 1) + L('M10 -27l2 2 3-4m-5 10 2 2 3-4m2-4h5m-5 8h5', 1.5, d)],
  judge: [1, 'broad', '',
    () => [[-13, -44], [-14, -37], [-12, -30.500], [14, -43], [14.500, -36]].map((p) => C(p[0], p[1], 4.200, '#e9e6f2', 1.300)).join('') + P('M-15 -40C-19 -59 19 -59 15 -42C11 -48 7 -50 0 -50C-8 -50 -12 -47 -15 -40z', '#e9e6f2') + L('M-6 -54q6 3 12 0', 1.4, '#8d86a8') + P('M-6 -25h12l-2 9h-3l-1-6-1 6h-3z', '#fff', 1),
    () => L('M11 -17L22 -29', 3, '#9a623a') + `<g transform="rotate(40 24 -32)">` + R(16, -37, 16, 9, '#b87a48', 2.5) + L('M20 -37v9m8-9v9', 1.4) + `</g>`,
    null, 'calm'],
  quote: [3, 'small', 'o',
    () => P('M-13 -42C-12 -57 12 -57 13 -44C4 -52 -5 -50 -13 -42z', '#7a3b22') + P('M-11 -48C-24 -50 -23 -33 -17 -29C-18 -37 -16 -42 -11 -42z', '#7a3b22'),
    (_, d) => R(6, -34, 22, 18, CREAM, 6) + L('M14 -29q-4 2-3 8m0 0a2 2 0 1 0 .1 0M22 -29q-4 2-3 8m0 0a2 2 0 1 0 .1 0', 2.4, d)],
  outcome: [0, 'tall', 'h',
    () => P('M-13 -44C-12 -57 12 -57 13 -44C4 -50 -4 -50 -13 -44z', '#2b1d1a') + L('M-13 -45q13-6 26 0', 3.6, '#fff') + L('M-13 -45l-5 4m5-4-6-1', 2, '#fff'),
    () => C(20, -24, 10, CREAM) + C(20, -24, 6, '#e2574c', 0) + C(20, -24, 2.500, CREAM, 0) + L('M20 -24l8-9m-2 0h3v3', 1.8)],
  gate: [2, 'broad', 'b',
    () => P('M-13 -46C-13 -58 13 -58 13 -46z', '#2e4a86') + R(-13, -48, 26, 4, '#1d2f59', 1) + P('M2 -44q13-1 15 4q-9 1-15-1z', '#1d2f59') + C(0, -52, 2.600, '#ffd36b'),
    () => L('M15 -5V-47', 4.500, CREAM) + L('M15 -40v5m0 6v5m0 6v5', 4.500, '#e2574c') + C(15, -48, 3, '#e2574c')],
  forger: [0, 'small', '',
    (_, d) => P('M-12 -45C-12 -53 -6 -56 -3 -52L1 -60L4 -52C10 -55 13 -50 12 -45C4 -50 -4 -50 -12 -45z', d),
    () => L('M13 -18q8 0 7-8', 1.2, CREAM) + P('M15 -38h10l4 5v12h-14z', CREAM) + C(20, -34, 1.400, O, 0) + L('M18 -28l3 3 5-7', 2.200, '#86439f'),
    null, 'sly'],
  hider: [3, 'round', 'g',
    (c, d) => P('M-13 -44C-12 -55 12 -55 13 -44C4 -50 -4 -50 -13 -44z', '#3b2150') + P('M-2 -52q-14-10-13 2q4 5 13-2q9 7 13 2q1-12-13-2z', c) + C(-2, -52, 3, d),
    () => P('M7 -27l16-6 6 14-16 6z', '#fff6b0') + L('M12 -26l9-3m-7 8 10-4', 1.2, '#8a7a2a'),
    null, 'sly'],
  boss: [1, 'broad', 'b',
    () => P('M-12 -46L-14 -61L-6 -53L0 -63L6 -53L14 -61L12 -46z', '#ffd36b') + L('M-11 -49h22', 1.400, '#b07c10') + C(0, -52, 2, '#e2574c', 0),
    () => P('M-2 -26h6l-1 3 3 10-5 5-5-5 3-10z', '#e2574c', 1.200) + C(16, -26, 7.500, '#ffd36b') + L('M16 -30v8m-3-6h5m-5 4h5', 1.600) + P('M12 -20l-2 8 5-3 3 4 1-8z', '#e2574c', 1.200),
    null, 'sly'],
  coder: [2, 'tall', 'g',
    (_, d) => P('M-12 -45C-10 -54 10 -54 12 -45C4 -50 -4 -50 -12 -45z', d) + L('M-2 -51c-10-4-4-12 1-9s-1 7-3 4M5 -51c8-2 9-12 2-10', 2.200, d),
    () => R(8, -33, 20, 20, CREAM, 3) + R(10, -31, 6, 6, '#e2574c', 1, 0.8) + R(20, -31, 6, 6, '#4d8fe0', 1, 0.8) + R(15, -24, 6, 6, '#ffd04d', 1, 0.8) + R(10, -18, 6, 4, '#57b36a', 1, 0.8) + R(21, -19, 5, 5, '#86439f', 1, 0.8),
    null, 'sly'],
  thief: [0, 'std', 'w',
    () => P('M-11 -48C-9 -59 9 -59 11 -48L17 -43q-17-5-34 0z', '#6f8f4a') + L('M-10 -49h20', 1.600, '#3f5527'),
    () => L('M8 -14L34 -44', 2.400, '#c08a52') + L('M34 -44V-8', 1, CREAM) + L('M34 -8v5q-5 2-5-3', 1.800, '#d9dde6') + C(12, -17, 3, '#d9dde6'),
    null, 'sly'],
  hollow: [1, 'tall', 'o',
    (c) => P('M-13 -42C-13 -57 13 -57 13 -42C8 -52 -8 -52 -13 -42z', '#27324f') + L('M-11 -48q11-5 22 0', 3, c),
    () => L('M13 -17l8-6', 3, '#9a623a') + C(23, -31, 10, 'none', 5.500) + C(23, -31, 10, 'none', 2.800, '#ffd36b') + L('M19 -31h8', 1.600, CREAM)],
  monitor: [3, 'round', '',
    (_, d) => L('M-13 -38C-15 -57 15 -57 13 -38', 2.600, d) + R(-16, -42, 6, 10, d, 3) + L('M-13 -33q3 6 12 5', 1.800) + C(0, -28, 2, d),
    () => R(6, -34, 25, 19, '#1f2a44', 3) + `<path class="trace" d="M9 -21l5-5 4 3 4-8 3 5 3-2" fill="none" stroke="#7fe3d2" stroke-width="2" stroke-linecap="round"/>` + L('M18 -15v4m-6 0h12', 2)],
  cost: [0, 'small', 'g',
    () => P('M-12 -45C-11 -55 11 -55 12 -45z', '#6b4a35') + P('M-16 -44q16-8 32 0l-3 3q-13-6-26 0z', '#4fbf6b'),
    () => R(6, -34, 23, 20, '#9a623a', 2) + R(8.500, -31.500, 18, 15, CREAM, 1, 0.8) + L('M8.500 -27h18m-18 6h18', 0.9) + [[12, -27], [16, -27], [21, -21], [24, -27], [13, -21]].map((p) => C(p[0], p[1], 2.200, '#e2574c', 0.7)).join('')],
  rav: [2, 'std', '',
    () => P('M-13.500 -38C-17 -54 -4 -56 3 -53C13 -54 16 -46 13 -41C9 -47 1 -46 -4 -49C-6 -44 -10 -43 -13.500 -38z', '#17100f'),
    () => P('M5 -25h19l-3 13h-19z', '#d5dae4') + C(13, -18.500, 2, '#8a92a5', 0) + R(1, -13, 24, 3.500, '#aab1c0', 1.500)],
}

type Attrs = Record<string, Record<string, string | number>>

/* The one place a pose becomes limb positions, keyed by the class of the element each set of attributes goes on. */
function limbs(id: CrewId, o: Pose): Attrs {
  const [w, , legLen] = SHAPES[LOOK[id][1]]
  const sitting = o.sit ?? false
  const S = o.stride || 24
  const at: Attrs = {}
  let bob = 0
  for (const [k, hx, off] of [['L', -4, 0], ['R', 4, 0.5]] as const) {
    let d: string, fx: number, fy: number
    if (sitting) {
      // legs out along the top: nothing hangs over the letter
      fx = hx + 12
      fy = 0
      d = `M${hx} -5Q${hx + 6} -10 ${fx - 1} -4`
    } else {
      let rel = 0
      let lift = 0
      if (o.ph != null) {
        const p = (o.ph + off) % 1
        if (p < 0.5) rel = S / 4 - p * S
        else {
          rel = -S / 4 + (p - 0.5) * S
          lift = Math.sin((p - 0.5) * 2 * Math.PI) * (o.lift || 6)
        }
        bob = -Math.abs(Math.sin(o.ph * 2 * Math.PI)) * 2.2
      }
      fx = hx + rel
      fy = -lift
      d = `M${hx} ${-legLen}Q${(hx + fx) / 2 + (lift ? 4 : 1.5)} ${(fy - legLen) / 2} ${fx} ${fy - 3}`
    }
    at['l' + k] = at['l' + k + 'o'] = { d }
    at['s' + k] = { cx: fx + 1.5, cy: fy - 2.8 }
  }
  at.up = { transform: `translate(0 ${sitting ? 8.5 : 13 - legLen + bob})` }
  at.head = { transform: `rotate(${o.nod || 0} 0 -28)` }
  at.prop = { style: o.noProp ? 'display:none' : '' }

  const sw = o.ph != null ? Math.sin(o.ph * 2 * Math.PI) * 5 : 0
  let left = [-13 - sw, -15]
  let right = [13 + sw, -18]
  if (o.arms === 'up') [left, right] = [[-16, -53], [16, -53]]
  if (o.arms === 'point') right = [29, -33]
  if (o.arms === 'cheer') [left, right] = [[-17, -45], [18, -46]]
  if (o.arms === 'type') [left, right] = [[6, -14], [16, -14]]
  if (o.arms === 'push') [left, right] = [[15, -28], [21, -20]]
  for (const [k, side, [x, y]] of [['L', -1, left], ['R', 1, right]] as const) {
    const sx = side * 8 * w
    const d = `M${sx} -24Q${(sx + x) / 2 + side * (o.arms === 'up' ? 11 : 4)} ${(y - 24) / 2 + 3} ${x} ${y}`
    at['a' + k] = at['a' + k + 'o'] = { d }
    at['h' + k] = { cx: x, cy: y }
  }
  return at
}

/* origin = feet (standing) or seat (sitting), facing right */
function markup(id: CrewId, at: Attrs): string {
  const [tone, shape, face, hat, prop, back, mood] = LOOK[id]
  const [c, d] = TEAM[CREW.find((m) => m.id === id)!.team]
  const [w, h] = SHAPES[shape]
  const has = (k: string) => face.includes(k)
  const set = (cls: string) =>
    `class="${cls}" ` + Object.entries(at[cls]).map(([k, v]) => `${k}="${v}"`).join(' ')

  const leg = (k: 'L' | 'R') =>
    `<g class="leg${k}"><path ${set(`l${k}o`)} fill="none" stroke="${O}" stroke-width="7"/><path ${set(`l${k}`)} fill="none" stroke="#8c74a3" stroke-width="4"/><ellipse ${set(`s${k}`)} rx="5" ry="3" fill="${d}" stroke="${O}" stroke-width="1.400"/></g>`
  const up = (x: string) => `<g transform="translate(0 ${-(h - 1) * 18})">${x}</g>`
  const arm = (k: 'L' | 'R') =>
    up(`<g class="arm${k}"><path ${set(`a${k}o`)} fill="none" stroke="${O}" stroke-width="6.500"/><path ${set(`a${k}`)} fill="none" stroke="${c}" stroke-width="3.800"/><circle ${set(`h${k}`)} r="3.200" style="fill:var(--sk)" stroke="${O}" stroke-width="1.300"/></g>`)
  const oval = (x: number, y: number, rx: number, ry: number, f: string) =>
    `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}"/>`
  const eye = (x: number) =>
    has('h')
      ? L(`M${x - 2.6} -37q2.600-4 5.200 0`, 1.9)
      : oval(x, -37.8, has('o') ? 3.6 : 2.9, has('o') ? 4.2 : 3.3, '#fff') +
        '<g class="look">' + oval(x + 0.5, -37.5, has('o') ? 2.3 : 1.9, has('o') ? 2.7 : 2.3, O) +
        C(x + 1.1, -38.6, 0.8, '#fff', 0) + '</g>' +
        (mood === 'sly' ? L(`M${x - 3.4} -42l6.800 2.400`, 1.9)
          : mood === 'calm' ? L(`M${x - 3} -42.500h6`, 1.8)
          : has('w') ? L(`M${x - 3} -42q3-2.600 6-.4`, 2.1)
          : '')
  const mouth =
    mood === 'sly' ? L('M2 -30.500q5 3 9-2', 1.6)
    : mood === 'calm' ? L('M4 -30h5', 1.6)
    : L('M3.500 -31.500q3 3.200 6.500 0', 1.6)

  // round caps and joins live here so the drawing needs no stylesheet
  return `<g style="--sk:${TONES[tone]}" stroke-linecap="round" stroke-linejoin="round">` +
    leg('L') + leg('R') +
    `<g ${set('up')}><g class="bob">` +
    (back ? up(back(c, d)) : '') +
    arm('L') +
    `<g transform="translate(0 -10) scale(${w} ${h}) translate(0 10)">` +
    P('M-9.500 -28C-6 -30.500 6 -30.500 9.500 -28C13 -22 13.500 -13 10 -11C4 -8.500 -4 -8.500 -10 -11C-13.500 -13 -13 -22 -9.500 -28z', c) +
    P('M-9.500 -13q9.500 3 19 0', 'none', 2.4, d) +
    `</g>` +
    up(
      `<g ${set('head')}><circle cx="0" cy="-39" r="13.200" style="fill:var(--sk)" stroke="${O}" stroke-width="1.500"/>` +
      '<g class="eyes">' + eye(2.8) + eye(10.2) + '</g>' +
      (has('b') ? P('M-10.500 -33Q-9 -23 2 -23Q12 -23.500 13 -34Q9 -28 4 -27.500Q-4 -28 -10.500 -33z', '#2b1a18', 1.2) : '') +
      mouth +
      (has('g') ? L('M2.600 -42.400a4.600 4.600 0 1 0 .1 0M11 -42.400a4.600 4.600 0 1 0 .1 0M6.800 -38.500h.2', 1.4) : '') +
      `<ellipse cx="-2" cy="-32.800" rx="2.400" ry="1.600" fill="#f0706f" opacity=".5"/>` +
      hat(c, d) +
      `</g><g ${set('prop')}>` + prop(c, d) + `</g>`,
    ) +
    arm('R') +
    `</g></g></g>`
}

export function figure(id: CrewId, pose: Pose = {}): string {
  return markup(id, limbs(id, pose))
}

/* Draws into g and returns a function that moves the same elements. */
export function createRig(g: SVGGElement, id: CrewId, sit = false): (pose?: Pose) => void {
  g.innerHTML = figure(id, { sit })
  const parts = Object.keys(limbs(id, {})).map((cls) => [cls, g.querySelector('.' + cls)!] as const)
  let done: string | undefined
  return (pose = {}) => {
    const key = JSON.stringify(pose)
    if (key === done) return // nothing moved: do not repaint
    done = key
    const at = limbs(id, { ...pose, sit: pose.sit ?? sit })
    for (const [cls, el] of parts)
      for (const [k, v] of Object.entries(at[cls])) el.setAttribute(k, String(v))
  }
}

/* How far a standing character's head sits from the standard height, for whatever it holds up. */
export function lift(id: CrewId): number {
  const [, h, leg] = SHAPES[LOOK[id][1]]
  return 13 - leg - (h - 1) * 18
}
