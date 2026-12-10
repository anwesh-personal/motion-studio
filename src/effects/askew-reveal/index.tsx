import { effectArt } from '../../lib/photos'
import { useRef, useState } from 'react'
import type { EffectDefinition } from '../../types'

const line = 'detail  coordinate  14.2  grain  note  '

/** Tiny background text comes into focus only around the pointer. */
export function AskewReveal({ className }: { className?: string }) {
  const [spot, setSpot] = useState({ x: 50, y: 50 })
  const hostRef = useRef<HTMLDivElement>(null)
  const text = Array.from({ length: 18 }, () => line).join('\n')
  return (
    <div
      ref={hostRef}
      className={className}
      onPointerMove={(event) => {
        const rect = event.currentTarget.getBoundingClientRect()
        setSpot({ x: ((event.clientX - rect.left) / rect.width) * 100, y: ((event.clientY - rect.top) / rect.height) * 100 })
      }}
      style={{ position: 'relative', width: '100%', height: '100%', minHeight: 480, overflow: 'hidden', background: `center / cover no-repeat url(${effectArt('askew-reveal')})`, color: '#f4f1ea' }}
    >
      <pre style={{ margin: 0, font: '11px ui-monospace, monospace', lineHeight: 1.4, filter: 'blur(3px)', whiteSpace: 'pre-wrap' }}>{text}</pre>
      <pre
        style={{
          position: 'absolute',
          inset: 0,
          margin: 0,
          font: '11px ui-monospace, monospace',
          lineHeight: 1.4,
          whiteSpace: 'pre-wrap',
          WebkitMaskImage: `radial-gradient(circle 90px at ${spot.x}% ${spot.y}%, #000 0 60%, transparent 72%)`,
          maskImage: `radial-gradient(circle 90px at ${spot.x}% ${spot.y}%, #000 0 60%, transparent 72%)`,
        }}
      >
        {text}
      </pre>
    </div>
  )
}

export const askewReveal: EffectDefinition = {
  id: 'askew-reveal',
  name: 'Askew reveal',
  summary: 'Tiny background text comes into focus only around the pointer.',
  drivers: ['pointer'],
  componentName: 'AskewReveal',
  Component: AskewReveal,
}
