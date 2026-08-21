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
      // No countTo: a first-number parser would animate this to "7s" and stop.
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
      { value: '20+', label: 'tools orchestrated', countTo: 20, suffix: '+' },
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
    id: 'agentic-rag',
    title: 'Agentic RAG over Financial Reports',
    kicker: 'Two graphs, not one pipeline',
    org: 'Independent R&D',
    period: '2026 — Present',
    problem:
      'Company sales and finance reports arrive as unstructured PDFs. Pulling one figure out means reading the whole document, and any answer has to be traceable back to the passage it came from.',
    approach:
      'Two separate LangGraph StateGraphs rather than a single pipeline: an ingestion graph that extracts, chunks, embeds and stores, and a query graph that embeds the question, retrieves, and hands off to a response agent. Splitting them means documents can be re-indexed without touching the query path. Every node execution is logged to SQLite and surfaced in Grafana.',
    outcome: [
      '~2.3s end-to-end response, with a confidence score attached to every answer',
      'Node-level execution traced to SQLite and exposed through Grafana dashboards',
      '800/200 character chunking with top-5 retrieval, tuned against the report format',
      'Providers sit behind SOLID interfaces — embeddings, vector store and LLM are each swappable',
    ],
    metrics: [
      { value: '2.3s', label: 'end-to-end response', countTo: 2.3, suffix: 's', decimals: 1 },
      { value: '2 graphs', label: 'ingestion + query' },
      { value: 'Grafana', label: 'live observability' },
    ],
    stack: [
      'LangGraph', 'ChromaDB', 'Groq Llama-3.1-70B', 'Sentence-Transformers',
      'Streamlit', 'SQLite', 'Grafana', 'Docker',
    ],
    links: {
      repo: 'https://github.com/RavindraKupatkar/Agentic-RAG-with-OKF-support-with-observability-by-Grafana',
    },
    diagram: 'ragflow',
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
      { value: '90%+', label: 'accuracy', countTo: 90, suffix: '%+' },
      { value: '100k+', label: 'records classified', countTo: 100, suffix: 'k+' },
      { value: '~70%', label: 'less manual effort', countTo: 70, prefix: '~', suffix: '%' },
    ],
    stack: ['LLM Classification', 'Evaluation Sets', 'Python', 'GCP', 'AWS'],
    confidential: true,
    diagram: 'classify',
  },
  {
    id: 'contract-extraction',
    title: 'Contract Extraction & Risk Detection',
    kicker: 'Reading loan agreements at review speed',
    org: 'Tata Consultancy Services',
    period: '2023 — 2024',
    problem:
      'Loan agreements and credit terms were reviewed by hand. At volume that is slow, inconsistent between reviewers, and the clauses that carry actual risk are exactly the ones a tired reader skims past.',
    approach:
      'An LLM extraction and risk-detection system on GCP Vertex AI: pull the structured terms out of each agreement, classify clauses against a risk taxonomy, and surface the ones that need a human — rather than returning a summary and hoping someone reads it.',
    outcome: [
      'Document review time down 60%',
      'Extraction accuracy up 35% over the previous approach',
      'Risk clauses surfaced explicitly instead of being buried in a generated summary',
    ],
    metrics: [
      { value: '-60%', label: 'document review time', countTo: 60, prefix: '-', suffix: '%' },
      { value: '+35%', label: 'extraction accuracy', countTo: 35, prefix: '+', suffix: '%' },
    ],
    stack: ['GCP Vertex AI', 'LLM Extraction', 'Risk Classification', 'Python'],
    confidential: true,
    diagram: 'extract',
  },
]
