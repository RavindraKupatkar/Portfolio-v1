import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { cardId, PROJECTS } from '../src/content/projects.ts'
import { SKILLS } from '../src/content/skills.ts'
import { NAV, SITE } from '../src/content/site.ts'

const ids = PROJECTS.map((p) => p.id)

test('8 projects with unique ids', () => {
  assert.deepEqual(ids, ['rhb', 'cortexiq', 'bank-search', 'contracts', 'complaints', 'qa-generator', 'agentshield', 'agentic-rag'])
})

test('no phone number in src/content', () => {
  const dir = new URL('../src/content/', import.meta.url)
  for (const file of readdirSync(dir)) {
    assert.doesNotMatch(readFileSync(new URL(file, dir), 'utf8'), /\+\d{1,3}[ -]?\d|\b\d[\d -]{7,}\d\b/, file)
  }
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

test('four words on the first screen, in this order, each with its own sentence and no link', () => {
  assert.deepEqual(SITE.proofs.map((p) => p.word), ['Precision', 'Judgement', 'Ownership', 'Leadership'])
  for (const p of SITE.proofs) assert.deepEqual([Object.keys(p), !!p.line], [['word', 'line'], true], p.word)
})

// that each link has its target is verify.mjs's job: "In-page links" runs on the built page
test('the menu follows the order of the page', () => {
  assert.deepEqual(NAV.map((n) => `${n.label} ${n.href}`), ['How I evaluate #evaluate', 'Work samples #samples', 'Projects #projects', 'Experience #where', 'Skills #skills', 'Contact #contact'])
})

test('only the two large projects have a card with problem, own part, results and a sample', () => {
  const large = PROJECTS.filter((p) => p.problem)
  assert.deepEqual(large.map((p) => [p.id, p.sample.href, cardId(p)]), [['rhb', '#rhb', 'project-rhb'], ['cortexiq', '#cortexiq', 'project-cortexiq']])
  for (const p of large) assert.ok(p.did.length && p.results.length, p.id)
  assert.equal(cardId(PROJECTS[2]), 'bank-search')
})

test('first screen: the chosen title, tagline and team line, word for word', () => {
  assert.equal(SITE.role, 'AI Engineer')
  assert.deepEqual(SITE.titles, ['AI Engineer', 'Agentic AI Engineer', 'Gen AI Engineer'])
  assert.equal(SITE.tagline, 'You say “something with AI”. I hear an agentic system in production.')
  assert.equal(SITE.say, 'Judgement finds what you really need. Precision builds the workflow. Ownership keeps it running. Leadership gets the whole team there.')
  assert.equal(SITE.team, 'I lead a team of 3 at RHB Banking Group. Before that, I led a team of 4 at TCS.')
  assert.equal(PROJECTS.find((p) => p.id === 'cortexiq').did.at(-1), 'Led a team of 4.')
})

test('search and share texts carry the new sentence, none the old one', () => {
  const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8')
  const share = 'AI Engineer in Kuala Lumpur. I turn vague requirements into agentic systems that run in production.'
  assert.equal(read('index.html').split(`content="${share}"`).length - 1, 3)
  assert.equal(JSON.parse(read('public/site.webmanifest')).description, share)
  for (const file of ['index.html', 'public/site.webmanifest', 'design-system/MASTER.md', 'src/content/site.ts']) assert.doesNotMatch(read(file), /catch(es)? their mistakes/, file)
})
