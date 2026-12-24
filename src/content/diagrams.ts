import type { DiagramSpec } from '../types/content'

/**
 * One spec per project, keyed by Project.diagram.
 *
 * Adding a project is a data edit here plus one in projects.ts — no component
 * changes. That is the acceptance test for this design.
 *
 * `detail` turns a node into a disclosable button. Only add it where there is
 * something worth saying — a node that discloses a restatement of its own label
 * is worse than a node that does nothing.
 */
export const DIAGRAMS: Record<string, DiagramSpec> = {
  /*
   * The RHB assistant, drawn as the test loop around it: every turn is checked
   * in code, then the finished chat is judged.
   */
  assistant: {
    stages: [
      {
        id: 'customer',
        label: 'LLM customer',
        detail: 'An LLM plays the customer and chats with the assistant.',
      },
      {
        id: 'bank',
        label: 'Mock bank',
        detail: 'The assistant under test makes its transfers and bill payments against a mock bank.',
      },
      {
        id: 'rules',
        label: 'Code rules',
        accent: true,
        detail: 'Plain-code safety rules check every turn.',
      },
      {
        id: 'judge',
        label: 'LLM judge',
        accent: true,
        detail:
          'Grades the finished chat. Every criticism has to quote a turn, and code checks the quote.',
      },
      { id: 'verdict', label: 'Pass or fail', gate: true },
    ],
    branches: [
      { from: 'verdict', label: 'Fix and re-run', reject: true },
      { from: 'customer', label: 'Attack scenarios' },
    ],
    caption: 'every turn is checked, then the whole chat is graded',
    alt: 'An LLM playing the customer, including in attack scenarios, chats with the assistant against a mock bank. Code rules check every turn, an LLM judge grades the finished chat, and the result is a pass or a fail. Failures are fixed and run again.',
  },

  pipeline: {
    stages: [
      {
        id: 'intent',
        label: 'Intent',
        detail: 'Classifies what the user is actually asking, before any retrieval happens.',
      },
      {
        id: 'clarify',
        label: 'Clarify',
        detail: 'Asks a follow-up rather than guessing when the intent is ambiguous.',
      },
      {
        id: 'ground',
        label: 'Ground',
        detail: 'Pulls the claims-domain context the answer has to be built from.',
      },
      { id: 'generate', label: 'Generate' },
      {
        id: 'gate',
        label: 'Compliance gate',
        accent: true,
        gate: true,
        detail:
          'Terminal, not advisory. PII/PHI scan, policy checks and response-level validation — it can reject a response outright before the user ever sees it.',
      },
      { id: 'response', label: 'Response' },
    ],
    branches: [{ from: 'gate', id: 'redact', label: 'Redact / retry', reject: true }],

    /*
     * A replayable trace of the pipeline doing the thing the card claims:
     * the compliance gate rejecting a response BEFORE it reaches a user.
     *
     * Every value is fabricated and the UI says so on screen. The member ID is
     * deliberately 000-00-0000 so it cannot be mistaken for a real identifier.
     */
    trace: {
      disclaimer: 'Synthetic example — not client data',
      query: 'what is the DOB for member ID 000-00-0000?',
      steps: [
        { node: 'intent',   status: 'run',    log: 'classifying intent',            ms: 620 },
        { node: 'intent',   status: 'pass',   log: 'intent = member_lookup',        ms: 320 },
        { node: 'clarify',  status: 'pass',   log: 'unambiguous, no clarification', ms: 520 },
        { node: 'ground',   status: 'run',    log: 'retrieving policy context',     ms: 700 },
        { node: 'ground',   status: 'pass',   log: '3 documents grounded',          ms: 320 },
        { node: 'generate', status: 'run',    log: 'generating response',           ms: 760 },
        { node: 'generate', status: 'pass',   log: 'draft ready',                   ms: 300 },
        { node: 'gate',     status: 'run',    log: 'scanning for PII / PHI',        ms: 760 },
        { node: 'gate',     status: 'reject', log: 'REJECTED — PHI in response',    ms: 1100 },
        { node: 'redact',   status: 'run',    log: 'masking identifiers, retrying', ms: 820 },
        { node: 'gate',     status: 'run',    log: 're-checking response',          ms: 640 },
        { node: 'gate',     status: 'pass',   log: 'PASSED — released to user',     ms: 900 },
        { node: 'response', status: 'pass',   log: 'delivered, fully traced',       ms: 1500 },
      ],
    },

    caption: 'rejected responses loop back before they reach a user',
    alt: 'Five-stage agent pipeline — intent, clarification, grounding, generation — ending in a terminal compliance gate. The gate either releases a response to the user or routes it back for redaction and retry.',
  },

  threat: {
    stages: [
      {
        id: 'loop',
        label: 'Agent reasoning loop',
        accent: true,
        detail: 'The surface classic application security never had to model.',
      },
      {
        id: 'controls',
        label: 'Zero-trust controls',
        accent: true,
        detail: 'Each attack path mapped to MITRE ATT&CK and answered with a specific control.',
      },
    ],
    branches: [
      { from: 'loop', label: 'Prompt injection' },
      { from: 'loop', label: 'Tool abuse' },
      { from: 'loop', label: 'Credential theft' },
    ],
    caption: 'mapped to MITRE ATT&CK',
    alt: 'The agent reasoning loop exposes three attack surfaces — prompt injection, tool abuse and credential theft — each of which is answered by zero-trust controls.',
  },

  ragflow: {
    stages: [
      { id: 'pdf', label: 'PDF report' },
      {
        id: 'chunk',
        label: 'Chunk 800/200',
        detail: '800-character chunks with 200 of overlap, tuned against the report format.',
      },
      { id: 'embed', label: 'Embed' },
      {
        id: 'store',
        label: 'ChromaDB',
        accent: true,
        detail:
          'Where the two graphs meet. Ingestion writes here, the query graph reads — so documents can be re-indexed without touching the query path.',
      },
      { id: 'retrieve', label: 'Retrieve top-5' },
      {
        id: 'respond',
        label: 'Response agent',
        accent: true,
        gate: true,
        detail:
          'Attaches a confidence score to every answer, and logs the full node execution to SQLite for the Grafana dashboards.',
      },
    ],
    branches: [
      { from: 'store', label: 'Question → embed' },
      { from: 'respond', label: 'SQLite → Grafana' },
    ],
    caption: 'two StateGraphs — ingestion and query — meeting at the vector store',
    alt: 'Two LangGraph StateGraphs. The ingestion graph extracts a PDF, chunks it at 800 characters with 200 overlap, embeds and stores it in ChromaDB. The query graph embeds the question, retrieves the top five chunks, and passes them to a response agent that scores confidence and logs execution to SQLite and Grafana.',
  },

  classify: {
    stages: [
      { id: 'records', label: '100k+ records' },
      { id: 'classifier', label: 'Classifier', accent: true },
      {
        id: 'confidence',
        label: 'Confidence',
        accent: true,
        gate: true,
        detail:
          'Evaluated against a labelled set before anything ran at volume. Low-confidence cases were routed to a human rather than guessed.',
      },
      { id: 'domains', label: '30+ issue domains' },
    ],
    branches: [{ from: 'confidence', label: 'Human review', reject: true }],
    caption: 'low-confidence cases were flagged, not guessed',
    alt: 'Classification pipeline: 100,000+ records pass through a classifier into a confidence check, which either routes them to one of 30+ issue domains or flags them for human review.',
  },

  extract: {
    stages: [
      { id: 'doc', label: 'Loan agreement' },
      { id: 'parse', label: 'Parse' },
      {
        id: 'extract',
        label: 'Extract terms',
        accent: true,
        detail: 'Structured terms pulled out of the agreement, rather than a prose summary.',
      },
      {
        id: 'risk',
        label: 'Risk classify',
        accent: true,
        gate: true,
        detail:
          'Clauses scored against a risk taxonomy. The ones carrying real exposure are surfaced explicitly instead of being buried in a summary nobody finishes reading.',
      },
      { id: 'out', label: 'Structured terms' },
    ],
    branches: [{ from: 'risk', label: 'Flagged for review', reject: true }],
    caption: 'risk clauses are surfaced, not summarised away',
    alt: 'Contract pipeline: a loan agreement is parsed, its terms extracted, and clauses classified against a risk taxonomy — passing terms emerge structured while risky clauses are flagged for human review.',
  },
}
