/**
 * The impact strip.
 *
 * Research on technical hiring is consistent that recruiters spend 7–10 seconds
 * on a first visit and that portfolios with measurable outcomes get materially
 * more callbacks. These numbers already existed in the project copy — they were
 * just buried three paragraphs into a card where a 10-second scan never reached
 * them. Every value here traces to a claim in content/projects.ts.
 */
export type ImpactMetric = { value: string; label: string; note: string }

export const IMPACT: ImpactMetric[] = [
  { value: '100k+', label: 'records classified', note: 'NHTSA narratives' },
  { value: '10k+', label: 'queries / month', note: 'in production' },
  { value: '~40%', label: 'retrieval accuracy lift', note: 'over keyword search' },
  { value: '7s → 3s', label: 'agent query latency', note: 'CortexIQ' },
]
