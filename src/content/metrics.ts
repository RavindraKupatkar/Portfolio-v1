import type { Metric } from '../types/content'

/**
 * The impact strip.
 *
 * Research on technical hiring is consistent that recruiters spend 7–10 seconds
 * on a first visit and that portfolios with measurable outcomes get materially
 * more callbacks. These numbers already existed in the project copy — they were
 * just buried three paragraphs into a card where a 10-second scan never reached
 * them. Every value here traces to a claim in content/projects.ts.
 *
 * One number per engagement, so the strip shows range rather than one project
 * repeated. (The previous "10k+ queries/month" and "~40% accuracy lift"
 * belonged to a TCS project that turned out to be misattributed and has since
 * been removed — see the Agentic RAG card.)
 */
export type ImpactMetric = Metric & { note: string }

export const IMPACT: ImpactMetric[] = [
  {
    value: '100k+',
    label: 'records classified',
    note: 'NHTSA narratives',
    countTo: 100,
    suffix: 'k+',
  },
  {
    // Not animated — a first-number parser would count to 7 and stop.
    value: '7s → 3s',
    label: 'agent query latency',
    note: 'CortexIQ',
  },
  {
    value: '-60%',
    label: 'document review time',
    note: 'contract extraction',
    countTo: 60,
    prefix: '-',
    suffix: '%',
  },
  {
    value: '90%+',
    label: 'classification accuracy',
    note: '30+ issue domains',
    countTo: 90,
    suffix: '%+',
  },
]
