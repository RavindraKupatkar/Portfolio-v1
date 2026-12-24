import { test } from 'node:test'
import assert from 'node:assert/strict'
import { CREW } from '../src/content/crew.ts'
import { createRig, figure } from '../src/crew/figure.ts'

test('25 characters, unique, 8/8/5/3/1 per team', () => {
  assert.equal(CREW.length, 25)
  assert.equal(new Set(CREW.map((m) => m.id)).size, 25)
  const count = {}
  for (const m of CREW) count[m.team] = (count[m.team] ?? 0) + 1
  assert.deepEqual(count, { builder: 8, tester: 8, troublemaker: 5, watcher: 3, ravindra: 1 })
})

test('every figure draws without a browser and has no "undefined" or "NaN"', () => {
  assert.equal(typeof globalThis.document, 'undefined')
  for (const { id } of CREW)
    for (const sit of [false, true]) {
      const svg = figure(id, { sit })
      assert.match(svg, /<path class="lL" [^>]*d="M/, id)
      assert.doesNotMatch(svg, /undefined|NaN/, `${id} sit=${sit}`)
    }
})

test('no skin tone belongs to one team', () => {
  const tones = {}
  for (const { id, team } of CREW) (tones[team] ??= []).push(figure(id).match(/--sk:(#\w+)/)[1])
  for (const [team, list] of Object.entries(tones))
    if (list.length >= 3) assert.ok(new Set(list).size >= 3, `${team}: ${list}`)
})

const POSES = [{ ph: 0.3, stride: 40, lift: 6, dip: 2, nod: 5 }, { ph: 0.8 }, ...['up', 'point', 'hang', 'cheer', 'type'].map((arms) => ({ arms }))]

test('every walking and arm pose draws without "undefined" or "NaN"', () => {
  for (const { id } of CREW)
    for (const pose of POSES) assert.doesNotMatch(figure(id, pose), /undefined|NaN/, `${id} ${JSON.stringify(pose)}`)
})

test('every part createRig moves has its element in the drawing', () => {
  for (const { id } of CREW)
    for (const sit of [false, true]) {
      // enough of an <g> for createRig: it finds its parts by class and sets attributes on them
      const g = {
        querySelector(selector) {
          if (!this.innerHTML.includes(`class="${selector.slice(1)}"`)) return null
          return { setAttribute: (name, value) => assert.doesNotMatch(String(value), /undefined|NaN/, `${id} ${selector} ${name}`) }
        },
      }
      const move = createRig(g, id, sit)
      for (const pose of POSES) move(pose)
    }
})
