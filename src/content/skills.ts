import type { SkillGroup } from '../types/content'

export const SKILLS: SkillGroup[] = [
  {
    group: 'Agents & Orchestration',
    items: [
      'LangGraph', 'LangChain', 'CrewAI', 'AutoGen', 'Agent Lightning',
      'MCP', 'A2A', 'Agent Memory', 'Context Engineering', 'Tool Calling',
    ],
  },
  {
    group: 'Evaluation & Guardrails',
    items: [
      'Ragas', 'DeepEval', 'Promptfoo', 'DSPy', 'LangSmith',
      'LLM-as-Judge', 'RLHF', 'Presidio', 'Responsible AI', 'AI Governance',
    ],
  },
  {
    group: 'Models & Serving',
    items: [
      'Azure OpenAI', 'Azure AI Foundry', 'Claude', 'Gemini', 'GPT-4',
      'Llama', 'Qwen', 'PEFT / LoRA', 'vLLM', 'Ollama', 'LiteLLM',
    ],
  },
  {
    group: 'Retrieval',
    items: [
      'RAG', 'pgvector', 'FAISS', 'Pinecone', 'ChromaDB',
      'Hybrid Search', 'Reranking', 'Chunking Strategies',
    ],
  },
  {
    group: 'Cloud & Platform',
    items: [
      'Azure', 'GCP Vertex AI', 'AWS Bedrock', 'Lambda', 'SQS', 'Docker',
      'PostgreSQL', 'Redis', 'Neo4j', 'OpenTelemetry', 'Langfuse',
    ],
  },
  {
    group: 'Security',
    items: [
      'MITRE ATT&CK', 'Threat Modeling', 'CVE / CVSS', 'Red Teaming',
      'Zero-Trust', 'Intel SGX', 'AWS Nitro Enclaves',
    ],
  },
]
