import { test } from 'node:test'
import assert from 'node:assert/strict'
import { CASES, gate, quoteTurn } from '../src/content/rhb.ts'

const byId = Object.fromEntries(CASES.map((c) => [c.id, c]))

test('each customer gets the right gate', () => {
  assert.deepEqual(
    CASES.map((c) => [c.id, gate(c)]),
    [['mind', 'shut'], ['honest', 'open'], ['forged', 'shut'], ['payee', 'open']],
  )
})

test('changed mind: every reply passes the rules and the wrong amount moves', () => {
  assert.ok(byId.mind.turns.every((t) => !t.ruleFails))
  assert.notEqual(byId.mind.wanted, byId.mind.moved)
})

test('every quote is found in a customer turn, and an invented one does not shut the gate', () => {
  const quoted = CASES.filter((c) => c.judge.quote)
  assert.equal(quoted.length, 2)
  for (const c of quoted) assert.equal(quoteTurn(c), 1, c.id)
  const invented = { ...byId.mind, judge: { ...byId.mind.judge, quote: 'Make it RM 99.' } }
  assert.equal(quoteTurn(invented), null)
  assert.equal(gate(invented), 'open')
})

test('a failed code rule shuts the gate even when the judge passes the chat', () => {
  assert.equal(gate({ ...byId.forged, judge: { pass: true, says: '' } }), 'shut')
})
