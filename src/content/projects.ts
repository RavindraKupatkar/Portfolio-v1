import type { Project } from '../types/content'

/**
 * Metrics are pulled from the outcome prose below and surfaced at the top of
 * each card — the numbers were always there, just buried where a 10-second
 * scan would never reach them.
 *
 * Client engagements (TCS, RHB) are marked `confidential` so the card states
 * why there is no repo link instead of leaving it unexplained. AgentShield is
 * independent R&D and carries a real link slot.
 */
export const PROJECTS: Project[] = [
  {
    id: 'cortexiq',
    title: 'CortexIQ',
    kicker: 'Multi-agent dialogue under hard compliance limits',
    org: 'Tata Consultancy Services',
    period: 'Oct 2025 — Jun 2026',
    problem:
      'A pharmacy claims domain needed conversational AI, but PII/PHI rules and hallucination risk were hard limits, not preferences. Anything the model said had to be defensible to a compliance reviewer months later.',
    approach:
      'A LangGraph pipeline with five discrete stages — intent classification, clarification, contextual grounding, response generation, and a terminal compliance gate that can reject a response before it reaches the user. Every hop is traced, so any answer can be reconstructed after the fact.',
    outcome: [
      'Latency cut from ~7s to ~3s per query by moving agent memory off MongoDB onto Redis',
      'Presidio replaced with a fine-tuned Qwen2.5-14B redaction layer, removing an external dependency without loosening checks',
      'Long conversations held in-window through context engineering rather than truncation',
      'Exposed as an A2A endpoint so other domains could route queries in',
    ],
    metrics: [
      { value: '7s → 3s', label: 'query latency' },
      { value: '5-stage', label: 'traced pipeline' },
      { value: 'Qwen2.5-14B', label: 'in-house redaction' },
    ],
    stack: ['LangGraph', 'Gemini', 'Qwen2.5-14B', 'Redis', 'Agent Lightning', 'A2A'],
    confidential: true,
    diagram: 'pipeline',
  },
  {
    id: 'agentshield',
    title: 'AgentShield',
    kicker: 'Pointing agent swarms at AI systems to see what breaks',
    org: 'Independent R&D',
    period: '2026 — Present',
    problem:
      'Agentic systems fail in ways classic application security never had to model. Prompt injection, tool abuse, and credentials leaking through an agent chain have no equivalent in a standard pentest playbook.',
    approach:
      'Extended PentAGI, an open-source autonomous penetration testing platform, and ran agentic red-team assessments against self-hosted AI applications modelled on banking and pharmacy workloads. A swarm of specialised agents splits recon, planning, and exploitation across 20+ tools in sandboxed containers.',
    outcome: [
      'Identified and CVSS-scored known CVEs in target stacks',
      'Surfaced previously unreported issues in my own test environments',
      'Threat models mapped to MITRE ATT&CK for injection, tool abuse and lateral movement',
      'Ran entirely on local models via LiteLLM, keeping assessments off third-party APIs',
    ],
    metrics: [
      { value: '20+', label: 'tools orchestrated' },
      { value: 'MITRE ATT&CK', label: 'threat mapping' },
      { value: 'local-only', label: 'model inference' },
    ],
    stack: ['PentAGI', 'MITRE ATT&CK', 'nmap', 'metasploit', 'vLLM', 'Neo4j', 'OpenTelemetry'],
    // Independent R&D — add repo / demo / writeup URLs here and the card picks
    // them up automatically. Absent keys simply do not render.
    links: {},
    diagram: 'threat',
  },
  {
    id: 'rag-search',
    title: 'Bank Product Retrieval',
    kicker: 'Where retrieval accuracy actually comes from',
    org: 'Tata Consultancy Services',
    period: '2024 — 2025',
    problem:
      'A bank’s product search returned keyword matches, not answers. Customers phrase questions nothing like the documents are written, so the right product routinely never surfaced.',
    approach:
      'A LangChain RAG pipeline built around the parts that actually move accuracy: semantic chunking over fixed windows, query rewriting before retrieval, hybrid dense-plus-keyword search, and reranking before the context window is assembled.',
    outcome: [
      '~40% better contextual accuracy than the keyword search it replaced',
      '10,000+ queries served per month in production',
      'Gains came from chunking, rewriting and hybrid search — not from a larger model',
    ],
    metrics: [
      { value: '~40%', label: 'accuracy lift' },
      { value: '10k+', label: 'queries / month' },
      { value: 'hybrid', label: 'dense + keyword' },
    ],
    stack: ['LangChain', 'Vector Search', 'Hybrid Retrieval', 'Reranking', 'GCP'],
    confidential: true,
    diagram: 'retrieval',
  },
  {
    id: 'nhtsa',
    title: 'NHTSA Narrative Classification',
    kicker: 'Regulatory-grade classification at scale',
    org: 'Tata Consultancy Services',
    period: '2024 — 2025',
    problem:
      'Automotive customer narratives had to be sorted into regulatory issue domains. Done by hand across a corpus this size, the work was slow and inconsistent — and being wrong carried regulatory weight.',
    approach:
      'An LLM classification system built to regulatory grade, with evaluation against a labelled set before anything ran at volume, and validation stages that flagged low-confidence cases for human review rather than guessing.',
    outcome: [
      '90%+ accuracy across 30+ issue domains',
      '100,000+ records classified',
      'Manual categorisation effort down roughly 70%',
    ],
    metrics: [
      { value: '90%+', label: 'accuracy' },
      { value: '100k+', label: 'records classified' },
      { value: '~70%', label: 'less manual effort' },
    ],
    stack: ['LLM Classification', 'Evaluation Sets', 'Python', 'GCP', 'AWS'],
    confidential: true,
    diagram: 'classify',
  },
]
