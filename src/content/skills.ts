const used = (names: string[], ...projects: string[]) => names.map((name) => ({ name, projects }))

export const SKILLS: { layer: string; skills: { name: string; projects: string[] }[] }[] = [
  { layer: 'Reading input', skills: [...used(['Vertex AI'], 'contracts'), ...used(['Bill-photo extraction'], 'rhb')] },
  {
    layer: 'Agent core',
    skills: [
      ...used(['LangGraph'], 'cortexiq', 'agentic-rag'),
      ...used(['LangChain'], 'bank-search'),
      ...used(['Azure AI Foundry'], 'rhb'),
      ...used(['Gemini', 'A2A', 'Agent Lightning'], 'cortexiq'),
      ...used(['Claude'], 'qa-generator'),
    ],
  },
  {
    layer: 'Memory and search',
    skills: [...used(['Redis'], 'cortexiq'), ...used(['RAG'], 'bank-search'), ...used(['ChromaDB'], 'agentic-rag')],
  },
  {
    layer: 'Tools and security',
    skills: [
      ...used(['PentAGI'], 'rhb', 'agentshield'),
      ...used(['Prompt-injection testing'], 'rhb'),
      ...used(['MITRE ATT&CK', 'CVSS', 'Threat modeling'], 'agentshield'),
    ],
  },
  { layer: 'Guardrails', skills: used(['PII/PHI redaction', 'Fine-tuned Qwen2.5-14B'], 'cortexiq') },
  { layer: 'Judge and gate', skills: used(['LLM-as-Judge', 'LLM user simulation', 'Scenario testing', 'TypeScript'], 'rhb') },
  {
    layer: 'Platform',
    skills: [
      ...used(['AWS Lambda, SQS, S3'], 'qa-generator'),
      ...used(['Grafana'], 'cortexiq', 'agentic-rag'),
      ...used(['Docker'], 'agentic-rag'),
      ...used(['Python'], 'complaints', 'contracts'),
    ],
  },
]

export const ALSO_IN_CV: string[] = [
  'MCP', 'CrewAI', 'AutoGen', 'Ragas', 'DeepEval', 'Promptfoo', 'DSPy', 'LangSmith', 'vLLM', 'Ollama',
  'LiteLLM', 'pgvector', 'FAISS', 'Pinecone', 'Neo4j', 'Langfuse', 'AWS Bedrock',
]
