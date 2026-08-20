export const HERO_VIDEO =
  'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260405_170732_8a9ccda6-5cff-4628-b164-059c500a2b41.mp4'

export const NAV = [
  { label: 'About', href: '#about' },
  { label: 'Projects', href: '#projects' },
  { label: 'Experience', href: '#experience' },
  { label: 'Skills', href: '#skills' },
  { label: 'Contact', href: '#contact' },
]

export type Project = {
  id: string
  title: string
  kicker: string
  org: string
  period: string
  problem: string
  approach: string
  outcome: string[]
  stack: string[]
  diagram: 'pipeline' | 'threat' | 'retrieval' | 'classify'
}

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
    stack: ['LangGraph', 'Gemini', 'Qwen2.5-14B', 'Redis', 'Agent Lightning', 'A2A'],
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
    stack: ['PentAGI', 'MITRE ATT&CK', 'nmap', 'metasploit', 'vLLM', 'Neo4j', 'OpenTelemetry'],
    diagram: 'threat',
  },
  {
    id: 'rag-search',
    title: 'Bank Product Retrieval',
    kicker: 'Where retrieval accuracy actually comes from',
    org: 'Tata Consultancy Services',
    period: '2024 — 2025',
    problem:
      'A bank\u2019s product search returned keyword matches, not answers. Customers phrase questions nothing like the documents are written, so the right product routinely never surfaced.',
    approach:
      'A LangChain RAG pipeline built around the parts that actually move accuracy: semantic chunking over fixed windows, query rewriting before retrieval, hybrid dense-plus-keyword search, and reranking before the context window is assembled.',
    outcome: [
      '~40% better contextual accuracy than the keyword search it replaced',
      '10,000+ queries served per month in production',
      'Gains came from chunking, rewriting and hybrid search — not from a larger model',
    ],
    stack: ['LangChain', 'Vector Search', 'Hybrid Retrieval', 'Reranking', 'GCP'],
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
    stack: ['LLM Classification', 'Evaluation Sets', 'Python', 'GCP', 'AWS'],
    diagram: 'classify',
  },
]

export const EXPERIENCE = [
  {
    role: 'Agentic AI Engineer',
    org: 'RHB Banking Group — Digital Division',
    note: 'via Accord Innovations',
    period: 'Jul 2026 — Present',
    place: 'Kuala Lumpur, Malaysia',
    points: [
      'Build agentic AI for digital banking workflows on Azure OpenAI and Azure AI Foundry, inside a regulated environment.',
      'Own evaluation strategy for the division\u2019s LLM applications — metric definition, test frameworks, and the gates an application passes before release.',
      'Audit and rework agent prompts across production applications, using DSPy where a prompt is worth optimising programmatically.',
    ],
  },
  {
    role: 'Generative AI Engineer / Agentic AI Engineer',
    org: 'Tata Consultancy Services',
    note: '',
    period: 'Jun 2023 — Jun 2026',
    place: 'Pune, India',
    points: [
      'Owned Generative AI delivery end to end for banking, pharmaceutical and automotive clients — architecture through production handover.',
      'Built the LLM safety and guardrails stack for regulated clients: deterministic PII/PHI detection, policy-based checks, response-level validation before unmasking.',
      'Ran event-driven GCP and AWS pipelines processing 100,000+ records a month with observability built in from the start.',
    ],
  },
]

export const SKILLS = [
  {
    group: 'Agents & Orchestration',
    items: ['LangGraph', 'LangChain', 'CrewAI', 'AutoGen', 'Agent Lightning', 'MCP', 'A2A', 'Agent Memory', 'Context Engineering', 'Tool Calling'],
  },
  {
    group: 'Evaluation & Guardrails',
    items: ['Ragas', 'DeepEval', 'Promptfoo', 'DSPy', 'LangSmith', 'LLM-as-Judge', 'RLHF', 'Presidio', 'Responsible AI', 'AI Governance'],
  },
  {
    group: 'Models & Serving',
    items: ['Azure OpenAI', 'Azure AI Foundry', 'Claude', 'Gemini', 'GPT-4', 'Llama', 'Qwen', 'PEFT / LoRA', 'vLLM', 'Ollama', 'LiteLLM'],
  },
  {
    group: 'Retrieval',
    items: ['RAG', 'pgvector', 'FAISS', 'Pinecone', 'ChromaDB', 'Hybrid Search', 'Reranking', 'Chunking Strategies'],
  },
  {
    group: 'Cloud & Platform',
    items: ['Azure', 'GCP Vertex AI', 'AWS Bedrock', 'Lambda', 'SQS', 'Docker', 'PostgreSQL', 'Redis', 'Neo4j', 'OpenTelemetry', 'Langfuse'],
  },
  {
    group: 'Security',
    items: ['MITRE ATT&CK', 'Threat Modeling', 'CVE / CVSS', 'Red Teaming', 'Zero-Trust', 'Intel SGX', 'AWS Nitro Enclaves'],
  },
]

export const LINKS = {
  email: 'ravindra.kupatkar@gmail.com',
  linkedin: 'https://www.linkedin.com/in/ravindragk/',
  github: 'https://github.com/RavindraKupatkar',
  resume: '/Ravindra_Kupatkar_Agentic_AI_Engineer.pdf',
}
