import type { ExperienceEntry } from '../types/content'

export const EXPERIENCE: ExperienceEntry[] = [
  {
    role: 'Agentic AI Engineer',
    org: 'RHB Banking Group — Digital Division',
    note: 'via Accord Innovations',
    period: 'Jul 2026 — Present',
    place: 'Kuala Lumpur, Malaysia',
    points: [
      'Build agentic AI for digital banking workflows on Azure OpenAI and Azure AI Foundry, inside a regulated environment.',
      'Own evaluation strategy for the division’s LLM applications — metric definition, test frameworks, and the gates an application passes before release.',
      'Audit and rework agent prompts across production applications, using DSPy where a prompt is worth optimising programmatically.',
    ],
  },
  {
    role: 'Generative AI Engineer / Agentic AI Engineer',
    org: 'Tata Consultancy Services',
    period: 'Jun 2023 — Jun 2026',
    place: 'Pune, India',
    points: [
      'Owned Generative AI delivery end to end for banking, pharmaceutical and automotive clients — architecture through production handover.',
      'Built the LLM safety and guardrails stack for regulated clients: deterministic PII/PHI detection, policy-based checks, response-level validation before unmasking.',
      'Ran event-driven GCP and AWS pipelines processing 100,000+ records a month with observability built in from the start.',
    ],
  },
]
