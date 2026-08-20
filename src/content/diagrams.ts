import type { DiagramSpec } from '../types/content'

/**
 * One spec per project, keyed by Project.diagram.
 *
 * Adding a fifth project is a data edit here plus one in projects.ts — no
 * component changes. That is the acceptance test for this refactor.
 */
export const DIAGRAMS: Record<string, DiagramSpec> = {
  pipeline: {
    stages: [
      { id: 'intent', label: 'Intent' },
      { id: 'clarify', label: 'Clarify' },
      { id: 'ground', label: 'Ground' },
      { id: 'generate', label: 'Generate' },
      { id: 'gate', label: 'Compliance gate', accent: true, gate: true },
      { id: 'response', label: 'Response' },
    ],
    branches: [{ from: 'gate', label: 'Redact / retry', reject: true }],
    caption: 'rejected responses loop back before they reach a user',
    alt: 'Five-stage agent pipeline — intent, clarification, grounding, generation — ending in a terminal compliance gate. The gate either releases a response to the user or routes it back for redaction and retry.',
  },

  threat: {
    stages: [
      { id: 'loop', label: 'Agent reasoning loop', accent: true },
      { id: 'controls', label: 'Zero-trust controls', accent: true },
    ],
    branches: [
      { from: 'loop', label: 'Prompt injection' },
      { from: 'loop', label: 'Tool abuse' },
      { from: 'loop', label: 'Credential theft' },
    ],
    caption: 'mapped to MITRE ATT&CK',
    alt: 'The agent reasoning loop exposes three attack surfaces — prompt injection, tool abuse and credential theft — each of which is answered by zero-trust controls.',
  },

  retrieval: {
    stages: [
      { id: 'query', label: 'Query' },
      { id: 'rewrite', label: 'Rewrite' },
      { id: 'hybrid', label: 'Hybrid search', accent: true },
      { id: 'rerank', label: 'Rerank' },
      { id: 'assemble', label: 'Assemble' },
    ],
    branches: [{ from: 'hybrid', label: 'Vector store' }],
    caption: 'accuracy comes from these stages, not from a larger model',
    alt: 'Retrieval pipeline: a query is rewritten, run through hybrid dense-plus-keyword search against a vector store, reranked, and then assembled into the context window.',
  },

  classify: {
    stages: [
      { id: 'records', label: '100k+ records' },
      { id: 'classifier', label: 'Classifier', accent: true },
      { id: 'confidence', label: 'Confidence', accent: true, gate: true },
      { id: 'domains', label: '30+ issue domains' },
    ],
    branches: [{ from: 'confidence', label: 'Human review', reject: true }],
    caption: 'low-confidence cases were flagged, not guessed',
    alt: 'Classification pipeline: 100,000+ records pass through a classifier into a confidence check, which either routes them to one of 30+ issue domains or flags them for human review.',
  },
}
