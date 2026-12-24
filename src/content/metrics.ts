import type { Metric } from '../types/content'

/**
 * The impact strip: two RHB numbers, then two from TCS. Every value is in the CV
 * and in content/projects.ts. scripts/og.mjs repeats some of them.
 */
export type ImpactMetric = Metric & { note: string }

export const IMPACT: ImpactMetric[] = [
  {
    // Not animated: the value is a range.
    value: '82% → 96%+',
    label: 'scenario pass rate in three weeks',
    note: 'RHB assistant',
  },
  {
    value: '~7 min',
    label: 'for 57 test scenarios, against an estimated 9 to 19 hours by hand',
    note: 'RHB assistant',
    countTo: 7,
    prefix: '~',
    suffix: ' min',
  },
  {
    // Not animated: a first-number parser would count to 7 and stop.
    value: '7s → 3s',
    label: 'agent query latency',
    note: 'CortexIQ, TCS',
  },
  {
    value: '-60%',
    label: 'document review time',
    note: 'contract extraction, TCS',
    countTo: 60,
    prefix: '-',
    suffix: '%',
  },
]
