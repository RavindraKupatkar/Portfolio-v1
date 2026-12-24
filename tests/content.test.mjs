import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { PROJECTS } from '../src/content/projects.ts'
import { SKILLS } from '../src/content/skills.ts'
import { SITE } from '../src/content/site.ts'

const ids = PROJECTS.map((p) => p.id)

test('8 projects with unique ids', () => {
  assert.deepEqual(ids, ['rhb', 'cortexiq', 'bank-search', 'contracts', 'complaints', 'qa-generator', 'agentshield', 'agentic-rag'])
})

test('no banned claim, phone number or Go skill in src/content', () => {
  const dir = new URL('../src/content/', import.meta.url)
  for (const file of readdirSync(dir)) {
    const text = readFileSync(new URL(file, dir), 'utf8')
    for (const banned of [/\+\d{1,3}[ -]?\d|\b\d[\d -]{7,}\d\b/])
      assert.doesNotMatch(text, banned, file)
  }
  assert.ok(!SKILLS.some((g) => g.skills.some((s) => /^go(lang)?$/i.test(s.name))))
})

test('repo links are our own, and AgentShield has none yet', () => {
  for (const p of PROJECTS) if (p.repo) assert.ok(p.repo.startsWith('https://github.com/RavindraKupatkar/'), p.id)
  assert.equal(PROJECTS.find((p) => p.id === 'agentshield').repo, undefined)
})

test('every skill names projects that exist', () => {
  for (const s of SKILLS.flatMap((g) => g.skills)) {
    assert.ok(s.projects.length, s.name)
    for (const id of s.projects) assert.ok(ids.includes(id), `${s.name}: ${id}`)
  }
})

// that each link has its target is verify.mjs's job: "In-page links" runs on the built page
test('four words on the first screen, in this order, each with a proof and a place in the RHB study', () => {
  assert.deepEqual(SITE.proofs.map((p) => p.word), ['Precision', 'Judgement', 'Ownership', 'Leadership'])
  for (const p of SITE.proofs) assert.ok(p.proof && p.href.startsWith('#rhb-'), p.word)
})
