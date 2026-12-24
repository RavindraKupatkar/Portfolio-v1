import { test } from 'node:test'
import assert from 'node:assert/strict'
import { running } from '../src/motion/motion.ts'

test('a running figure starts at zero and ends written as the final one', () => {
  for (const final of ['3', '82', '97.5', '1,226', '100']) {
    assert.match(running(final, 0), /^0(\.0)?$/)
    assert.equal(running(final, 1), final)
    assert.equal(running(final, 2), final)
  }
  assert.equal(running('100', 0.5), '50')
})
