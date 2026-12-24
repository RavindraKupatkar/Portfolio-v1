import type { ExperienceEntry } from '../types/content'

export const EXPERIENCE: ExperienceEntry[] = [
  {
    role: 'Agentic AI Engineer',
    org: 'RHB Banking Group — Digital Division',
    note: 'via Accord Innovations',
    period: 'Jul 2026 — Present',
    place: 'Kuala Lumpur, Malaysia',
    points: [
      'Build and run evaluation for RHB’s multi-agent chat banking assistant on Azure AI Foundry, now in pilot, where customers send transfers and pay bills by chatting.',
      'Wrote 8 release-acceptance checks for money safety, hallucination and judge reliability, endorsed in Oct 2026 as the deployment gate.',
      'Built monitoring for hallucination, success and failure rates, and red-teamed the assistant with PentAGI.',
      'Lead a team of 3 engineers in the digital division.',
    ],
  },
  {
    role: 'Generative AI Engineer / Agentic AI Engineer',
    org: 'Tata Consultancy Services',
    period: 'Jun 2023 — Jun 2026',
    place: 'Pune, India',
    points: [
      'Owned Generative AI delivery end to end for banking, automotive and pharmaceutical clients, through architecture and production handover.',
      'Built a LangChain RAG pipeline for bank product search serving 10,000+ queries a month, with roughly 40% better contextual accuracy than the keyword search it replaced.',
      'Built the guardrails stack for regulated clients: deterministic PII/PHI detection, policy-based LLM checks and response-level validation before anything is unmasked.',
      'Built LLM contract extraction on GCP Vertex AI, which cut review time by 60% and raised extraction accuracy by 35%.',
    ],
  },
]
