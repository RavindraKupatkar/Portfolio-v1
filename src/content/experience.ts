import type { ExperienceEntry } from '../types/content'

/* Oldest first, the order the timeline reads. */
export const EXPERIENCE: ExperienceEntry[] = [
  {
    role: 'Generative AI Engineer / Agentic AI Engineer',
    org: 'Tata Consultancy Services',
    period: 'Jun 2023 to Jun 2026',
    place: 'Pune, India',
    projects: ['bank-search', 'contracts', 'complaints', 'qa-generator', 'cortexiq'],
  },
  {
    role: 'Agentic AI Engineer',
    org: 'RHB Banking Group',
    note: 'via Accord Innovations',
    period: 'Jul 2026 to now',
    place: 'Kuala Lumpur, Malaysia',
    projects: ['rhb'],
  },
]

export const DEGREE = 'B.Tech in Computer Science and Engineering, 2019 to 2023'

export const CERTIFICATES: string[] = [
  'IBM: Advanced RAG',
  'IBM: Agentic AI with LangChain and LangGraph',
  'IBM: Agentic AI with LangGraph, CrewAI and AutoGen',
  'Google Cloud: Applying AI Principles',
]
