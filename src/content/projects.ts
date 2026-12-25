import type { Project } from '../types/content'

/* a large card gets its own anchor: #rhb and #cortexiq are the work samples */
export const cardId = (p: Project) => (p.problem ? `project-${p.id}` : p.id)

export const PROJECTS: Project[] = [
  {
    id: 'rhb',
    title: 'Retail banking assistant',
    org: 'RHB Banking Group',
    period: 'Jul 2026 to now',
    summary:
      'A chat assistant that sends transfers and pays bills, in pilot with real customers. I built the harness that tests the whole chat, up to the payment.',
    numbers: [],
    stack: ['TypeScript', 'Azure AI Foundry', 'LLM user simulation', 'LLM-as-Judge', 'PentAGI'],
    problem:
      'Customers should be able to send money and pay bills by simply writing a message. The bank needed proof that the assistant moves money only as the customer asked.',
    did: ['Built the Scenario Eval Harness in TypeScript.', 'Set up production monitoring and production evals for the pilot.', 'Compared two models over 684 chats and kept the small one.', 'Red-teamed the assistant with PentAGI.', 'Lead a team of 3 engineers.'],
    results: [
      { value: '82% to 96% or higher', label: 'pass rate in three weeks' },
      { value: 'About 7 minutes', label: 'for a full test round, estimated 9 to 19 hours by hand' },
      { value: '20+', label: 'verified product fixes' },
    ],
    sample: { href: '#rhb', label: 'Try the harness' },
  },
  {
    id: 'cortexiq',
    title: 'CortexIQ',
    org: 'Tata Consultancy Services',
    period: 'Oct 2025 to Jun 2026',
    summary:
      'A pharmacy assistant with a hard stop. Every step is traced, and a final compliance gate can reject an answer.',
    numbers: [],
    stack: ['LangGraph', 'Gemini', 'Qwen2.5-14B', 'Redis', 'Agent Lightning', 'A2A', 'Grafana'],
    problem: 'Patients and pharmacy staff needed quick, safe answers about medicines and orders.',
    did: [
      'Designed the LangGraph flow, from the first safety check to the final compliance gate.',
      'Moved short-term memory to Redis and added token and semantic caching.',
      'Fine-tuned Qwen2.5-14B to find personal data, in place of Presidio.',
      'Set up guardrails, tracing and answer evaluation.',
      'Tried RLHF with Microsoft Agent Lightning, and designed a feedback loop that collects data for it.',
      'Led a team of 4.',
    ],
    results: [
      { value: 'About 7 s to 3 s', label: 'wait for an answer' },
      { value: 'Every step traced', label: 'from question to reply' },
    ],
    sample: { href: '#cortexiq', label: 'Follow a request' },
  },
  {
    id: 'bank-search',
    title: 'Bank product search',
    org: 'Tata Consultancy Services',
    summary: 'Search over bank products with RAG, replacing a keyword search.',
    numbers: [
      { value: '10,000+', label: 'queries a month' },
      { value: 'about 40%', label: 'better contextual accuracy' },
    ],
    stack: ['LangChain', 'RAG'],
  },
  {
    id: 'contracts',
    title: 'Contract extraction and risk detection',
    org: 'Tata Consultancy Services',
    period: '2023 to 2024',
    summary: 'Pulls the terms out of loan agreements and flags the risky clauses.',
    numbers: [
      { value: '60%', label: 'less review time' },
      { value: '35%', label: 'higher extraction accuracy' },
    ],
    stack: ['Vertex AI', 'Python'],
  },
  {
    id: 'complaints',
    title: 'Vehicle complaint classification',
    org: 'Tata Consultancy Services',
    period: '2024 to 2025',
    summary: 'Sorts NHTSA vehicle complaints into issue types.',
    numbers: [
      { value: '90%+', label: 'accuracy across 30+ issue domains' },
      { value: '100,000+', label: 'records classified' },
      { value: '70%', label: 'less manual categorisation' },
    ],
    stack: ['Python'],
  },
  {
    id: 'qa-generator',
    title: 'QA scenario generator',
    org: 'Tata Consultancy Services',
    summary: 'User stories in, 10 to 15 test cases out.',
    numbers: [{ value: '65%', label: 'less manual test writing' }],
    stack: ['Claude Sonnet 3.7', 'AWS Lambda', 'SQS', 'S3'],
  },
  {
    id: 'agentshield',
    title: 'AgentShield',
    org: 'Own time, separate from RHB',
    summary: 'I extended PentAGI to attack AI apps I built myself.',
    numbers: [],
    stack: ['PentAGI', 'MITRE ATT&CK', 'CVSS', 'Threat modeling'],
  },
  {
    id: 'agentic-rag',
    title: 'Agentic RAG over financial reports',
    org: 'Own time',
    summary: 'One LangGraph graph indexes reports, a second answers questions with a confidence score.',
    numbers: [{ value: 'about 2.3 s', label: 'end to end' }],
    stack: ['LangGraph', 'ChromaDB', 'Grafana', 'Docker'],
    repo: 'https://github.com/RavindraKupatkar/Agentic-RAG-with-OKF-support-with-observability-by-Grafana',
  },
]
