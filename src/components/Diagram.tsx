import { motion, useInView } from 'framer-motion'
import { useRef } from 'react'

const C = '#DEDBC8'
const DIM = 'rgba(222,219,200,0.35)'

function Node({ x, y, w, h, label, i, accent = false }:
  { x: number; y: number; w: number; h: number; label: string; i: number; accent?: boolean }) {
  return (
    <motion.g
      initial={{ opacity: 0, y: 8 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: 0.12 * i, duration: 0.5 }}
    >
      <rect x={x} y={y} width={w} height={h} rx={7}
        fill={accent ? 'rgba(222,219,200,0.10)' : 'rgba(255,255,255,0.03)'}
        stroke={accent ? C : DIM} strokeWidth={accent ? 1.4 : 1} />
      <text x={x + w / 2} y={y + h / 2 + 3.5} textAnchor="middle"
        fill={accent ? C : 'rgba(222,219,200,0.75)'} fontSize="9.5" letterSpacing="0.4">
        {label}
      </text>
    </motion.g>
  )
}

function Flow({ x1, y1, x2, y2, i }: { x1: number; y1: number; x2: number; y2: number; i: number }) {
  return (
    <motion.line
      x1={x1} y1={y1} x2={x2} y2={y2} stroke={DIM} strokeWidth="1" className="flow-line"
      initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}
      transition={{ delay: 0.12 * i + 0.2, duration: 0.4 }}
    />
  )
}

/** Small animated schematics — one per case study, drawn from the real system. */
export default function Diagram({ kind }: { kind: 'pipeline' | 'threat' | 'retrieval' | 'classify' }) {
  const ref = useRef<HTMLDivElement>(null)
  useInView(ref, { once: true })

  const box = 'w-full h-auto'

  if (kind === 'pipeline') {
    const stages = ['Intent', 'Clarify', 'Ground', 'Generate']
    return (
      <div ref={ref}>
        <svg viewBox="0 0 520 150" className={box} role="img" aria-label="Five-stage agent pipeline ending in a compliance gate">
          {stages.map((s, i) => (
            <g key={s}>
              <Node x={8 + i * 100} y={30} w={84} h={32} label={s} i={i} />
              <Flow x1={92 + i * 100} y1={46} x2={108 + i * 100} y2={46} i={i} />
            </g>
          ))}
          <Node x={408} y={30} w={104} h={32} label="Compliance gate" i={4} accent />
          <Flow x1={460} y1={62} x2={460} y2={92} i={5} />
          <Node x={408} y={92} w={104} h={28} label="Response" i={6} />
          <Flow x1={408} y1={106} x2={100} y2={106} i={7} />
          <Node x={8} y={92} w={84} h={28} label="Redact / retry" i={8} />
          <text x={250} y={132} textAnchor="middle" fill="rgba(222,219,200,0.4)" fontSize="8.5">
            rejected responses loop back before they reach a user
          </text>
        </svg>
      </div>
    )
  }

  if (kind === 'threat') {
    const threats = ['Prompt injection', 'Tool abuse', 'Credential theft']
    return (
      <div ref={ref}>
        <svg viewBox="0 0 520 165" className={box} role="img" aria-label="Agent attack surface and zero-trust controls">
          <Node x={200} y={12} w={120} h={30} label="Agent reasoning loop" i={0} accent />
          {threats.map((t, i) => (
            <g key={t}>
              <Flow x1={260} y1={42} x2={80 + i * 180} y2={68} i={i} />
              <Node x={22 + i * 180} y={68} w={116} h={28} label={t} i={i + 1} />
              <Flow x1={80 + i * 180} y1={96} x2={260} y2={118} i={i + 2} />
            </g>
          ))}
          <Node x={188} y={118} w={144} h={30} label="Zero-trust controls" i={4} accent />
          <text x={260} y={161} textAnchor="middle" fill="rgba(222,219,200,0.4)" fontSize="8.5">
            mapped to MITRE ATT&amp;CK
          </text>
        </svg>
      </div>
    )
  }

  if (kind === 'retrieval') {
    const chain = ['Rewrite', 'Hybrid search', 'Rerank', 'Assemble']
    return (
      <div ref={ref}>
        <svg viewBox="0 0 520 140" className={box} role="img" aria-label="Retrieval pipeline from query rewriting to context assembly">
          <Node x={8} y={52} w={70} h={30} label="Query" i={0} />
          <Flow x1={78} y1={67} x2={96} y2={67} i={0} />
          {chain.map((s, i) => (
            <g key={s}>
              <Node x={96 + i * 96} y={52} w={80} h={30} label={s} i={i + 1} accent={i === 1} />
              {i < chain.length - 1 && <Flow x1={176 + i * 96} y1={67} x2={192 + i * 96} y2={67} i={i + 1} />}
            </g>
          ))}
          <Node x={196} y={104} w={80} h={26} label="Vector store" i={5} />
          <Flow x1={236} y1={104} x2={236} y2={82} i={5} />
          <text x={260} y={26} textAnchor="middle" fill="rgba(222,219,200,0.4)" fontSize="8.5">
            accuracy comes from these stages, not from a larger model
          </text>
        </svg>
      </div>
    )
  }

  return (
    <div ref={ref}>
      <svg viewBox="0 0 520 140" className={box} role="img" aria-label="Classification pipeline with confidence routing">
        <Node x={8} y={54} w={92} h={30} label="100k+ records" i={0} />
        <Flow x1={100} y1={69} x2={118} y2={69} i={0} />
        <Node x={118} y={54} w={92} h={30} label="Classifier" i={1} accent />
        <Flow x1={210} y1={69} x2={228} y2={69} i={1} />
        <Node x={228} y={54} w={92} h={30} label="Confidence" i={2} />
        <Flow x1={320} y1={60} x2={340} y2={34} i={2} />
        <Flow x1={320} y1={78} x2={340} y2={104} i={3} />
        <Node x={340} y={20} w={116} h={28} label="30+ issue domains" i={3} />
        <Node x={340} y={90} w={116} h={28} label="Human review" i={4} />
        <text x={260} y={132} textAnchor="middle" fill="rgba(222,219,200,0.4)" fontSize="8.5">
          low-confidence cases were flagged, not guessed
        </text>
      </svg>
    </div>
  )
}
