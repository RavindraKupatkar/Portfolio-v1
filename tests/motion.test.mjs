import { test } from 'node:test'
import assert from 'node:assert/strict'
import { running } from '../src/motion/motion.ts'

test('a running figure is always as long as the final one, and ends written as it', () => {
  for (const final of ['3', '82', '97.5', '1,226', '100']) {
    for (const at of [0, 0.3, 0.7]) assert.equal(running(final, at).length, final.length)
    assert.equal(running(final, 1), final)
    assert.equal(running(final, 2), final)
  }
  assert.equal(running('82', 0.5), '46')
  assert.equal(running('3', 0), '0')
})
