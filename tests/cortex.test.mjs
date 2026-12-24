import { test } from 'node:test'
import assert from 'node:assert/strict'
import { BOXES, REQUESTS, stateOf } from '../src/content/cortex.ts'

const [clear, unclear] = REQUESTS
const way = (r) => r.route.map((s) => s.box).join(' ')

test('each request takes its own way through the map', () => {
  assert.equal(way(clear), 'you orchestrator safety intent confidence context precheck agent gate save reply')
  assert.equal(way(unclear), 'you orchestrator safety intent confidence judge confidence followup precheck agent gate save reply')
  for (const r of REQUESTS) assert.equal(BOXES[r.route.at(-1).box].name, 'You')
})

test('a box is quiet off the way, then waiting, current, passed', () => {
  assert.equal(stateOf(clear, 0, 'judge'), 'quiet')
  assert.equal(stateOf(unclear, -1, 'you'), 'todo')
  assert.equal(stateOf(unclear, 5, 'confidence'), 'done')
  assert.equal(stateOf(unclear, 6, 'confidence'), 'now')
  assert.equal(stateOf(unclear, 6, 'followup'), 'todo')
  // the end is finished, not "here now"
  assert.equal(stateOf(clear, clear.route.length - 1, 'reply'), 'done')
})

test('no score and no threshold is published', () => {
  assert.doesNotMatch(JSON.stringify([BOXES, REQUESTS]), /threshold|score|0\.\d|\d%/i)
})
