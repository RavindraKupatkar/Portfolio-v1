import { useEffect, useRef } from 'react'
import { CREW, type CrewId } from '../content/crew.ts'
import { watch } from '../motion/motion.ts'
import { figure } from './figure.ts'

/* Render once per page. Zero-size rather than display:none, which stops some browsers drawing <use>. */
export function CrewSprite() {
  return (
    <svg width="0" height="0" aria-hidden="true" style={{ position: 'absolute' }}>
      {CREW.map(({ id }) => (
        <symbol key={id} id={`crew-${id}`} viewBox="-28 -76 70 80" dangerouslySetInnerHTML={{ __html: figure(id) }} />
      ))}
    </svg>
  )
}

export function Crew({ id, size = 76, className }: { id: CrewId; size?: number; className?: string }) {
  const svg = useRef<SVGSVGElement>(null)
  useEffect(() => watch(svg.current!, 'crew'), [id])
  return (
    // keyed: the motion module draws into this element, so another character needs a new one
    <svg key={id} ref={svg} data-crew={id} width={size} height={size} className={className} aria-hidden="true">
      <use href={`#crew-${id}`} />
    </svg>
  )
}
