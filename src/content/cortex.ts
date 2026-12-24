import type { CrewId } from './crew.ts'

export type BoxId =
  | 'you' | 'orchestrator' | 'safety' | 'intent' | 'confidence' | 'judge' | 'context' | 'followup'
  | 'precheck' | 'agent' | 'gate' | 'save' | 'reply' | 'store'
export type Step = { box: BoxId; says: string; note?: string }
export type Request = { id: 'clear' | 'unclear'; label: string; ask: string; reply: string; after?: string; route: Step[] }

export const BOXES: Record<BoxId, { name: string; text: string; crew: CrewId; check?: true }> = {
  you: { name: 'You', text: 'Ask a question', crew: 'customer' },
  orchestrator: { name: 'Orchestrator', text: 'LangGraph runs the steps', crew: 'sorter' },
  safety: { name: 'Safety precheck', text: 'Masks personal data, blocks attacks and unsafe requests', crew: 'rules', check: true },
  intent: { name: 'Intent classifier', text: 'What does the person want?', crew: 'intent' },
  confidence: { name: 'Confidence checker', text: 'Sure enough?', crew: 'outcome', check: true },
  judge: { name: 'LLM as judge', text: 'Tries again', crew: 'judge', check: true },
  context: { name: 'Context builder', text: 'Collects what the answer needs', crew: 'facts' },
  followup: { name: 'Follow-up question', text: 'Asks instead of guessing', crew: 'clarify' },
  precheck: { name: 'Response safety precheck', text: 'Fetches and checks knowledge, memory and API data, checks pharmacy rules, masks personal and health data', crew: 'redact', check: true },
  agent: { name: 'Response agent', text: 'Writes the reply', crew: 'writer' },
  gate: { name: 'Compliance gate', text: 'Leaked personal or health data, or a broken pharmacy rule? Then a safe standard reply', crew: 'gate', check: true },
  save: { name: 'Update memory', text: 'Saves the chat', crew: 'memory' },
  reply: { name: 'You', text: 'Get the reply', crew: 'customer' },
  store: { name: 'Knowledge base (RAG) and Memory', text: 'Memory: short-term in Redis, long-term in MongoDB', crew: 'librarian' },
}

const start = (ask: string): Step[] => [
  { box: 'you', says: `You ask: “${ask}”` },
  { box: 'orchestrator', says: 'The orchestrator starts the steps.' },
  { box: 'safety', says: 'Safety comes first: nothing unsafe here.' },
]
const end = (written: string): Step[] => [
  { box: 'precheck', says: 'It fetches the facts and memory, checks them and masks personal and health data.' },
  { box: 'agent', says: written },
  { box: 'gate', says: 'The answer is checked before it is sent. It passes.' },
  { box: 'save', says: 'The chat is saved to memory.' },
  { box: 'reply', says: 'The reply reaches you.' },
]

const CLEAR = 'When will my refill be ready?'
const UNCLEAR = 'Can I get the other one instead?'

// made-up requests with fixed ways through the map
export const REQUESTS: Request[] = [
  {
    id: 'clear',
    label: 'Clear',
    ask: CLEAR,
    reply: 'Your refill is ready on Friday after 2 pm.',
    route: [
      ...start(CLEAR),
      { box: 'intent', says: 'You want to know when a refill is ready.' },
      { box: 'confidence', says: 'Sure enough, so it goes on.', note: 'Sure enough' },
      { box: 'context', says: 'It collects what the answer needs.' },
      ...end('The reply is written.'),
    ],
  },
  {
    id: 'unclear',
    label: 'Unclear',
    ask: UNCLEAR,
    reply: 'Which medicine do you mean?',
    after: 'Your answer starts again from the top.',
    route: [
      ...start(UNCLEAR),
      { box: 'intent', says: 'What does “the other one” mean?' },
      { box: 'confidence', says: 'Not sure, so an LLM judge takes another look.', note: 'Not sure' },
      { box: 'judge', says: 'The judge tries again. It is still not clear.', note: 'Still not clear' },
      { box: 'confidence', says: 'Still not sure, so it will not guess.', note: 'Still not sure' },
      { box: 'followup', says: 'It asks you a question instead.' },
      ...end('The question is written as the reply.'),
    ],
  },
]

export function stateOf({ route }: Request, step: number, box: BoxId): 'quiet' | 'todo' | 'now' | 'done' {
  const first = route.findIndex((s) => s.box === box)
  if (first < 0) return 'quiet'
  if (route[step]?.box === box && step < route.length - 1) return 'now'
  return first <= step ? 'done' : 'todo'
}
