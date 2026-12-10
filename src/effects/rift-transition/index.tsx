import { useState } from 'react'
import type { EffectDefinition } from '../../types'
import { effectArt } from '../../lib/photos'
import { EffectHint, ScrollScene } from '../../lib/scroll'

const shards = [
  { clip: 'polygon(0 0, 52% 0, 42% 48%, 0 42%)', dx: -1, dy: -0.65, rot: -5 },
  { clip: 'polygon(52% 0, 100% 0, 100% 46%, 42% 48%)', dx: 1, dy: -0.55, rot: 4 },
  { clip: 'polygon(0 42%, 42% 48%, 56% 100%, 0 100%)', dx: -0.9, dy: 0.7, rot: 5 },
  { clip: 'polygon(42% 48%, 100% 46%, 100% 100%, 56% 100%)', dx: 0.95, dy: 0.6, rot: -4 },
]

function Rift({ progress, src }: { progress: number; src: string }) {
  const [hoverOpen, setHoverOpen] = useState(0)
  const open = Math.max(Math.sin(progress * Math.PI), hoverOpen)

  return (
    <div
      onPointerMove={(event) => {
        const rect = event.currentTarget.getBoundingClientRect()
        const d = Math.hypot((event.clientX - rect.left) / rect.width - 0.5, (event.clientY - rect.top) / rect.height - 0.5)
        setHoverOpen(Math.max(0, 1 - d * 2.1) * 0.85)
      }}
      onPointerLeave={() => setHoverOpen(0)}
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        overflow: 'hidden',
        background: 'radial-gradient(circle at 50% 50%, #e7ff6a 0%, #3a4a24 22%, #07080c 68%)',
      }}
    >
      {/* Revealed inner sanctuary behind the rift */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'grid',
          placeItems: 'center',
          textAlign: 'center',
          color: '#f4f1ea',
          transform: `scale(${0.86 + open * 0.18})`,
          transition: 'transform 120ms linear',
        }}
      >
        <div>
          <div style={{ font: '600 11px ui-monospace, monospace', letterSpacing: '0.2em', textTransform: 'uppercase', color: '#e7ff6a' }}>
            Beyond the Fracture
          </div>
          <div style={{ fontFamily: 'Fraunces, Georgia, serif', fontSize: 'clamp(36px, 6vw, 68px)', lineHeight: 1, marginTop: 6 }}>
            Rift Open
          </div>
        </div>
      </div>

      {/* Four interlocking tectonic plates of the artwork */}
      {shards.map((s, idx) => (
        <div
          key={idx}
          style={{
            position: 'absolute',
            inset: 0,
            clipPath: s.clip,
            background: `center / cover no-repeat url(${src})`,
            transform: `translate3d(${(s.dx * open * 24).toFixed(1)}%, ${(s.dy * open * 20).toFixed(1)}%, 0) rotate(${(s.rot * open).toFixed(1)}deg)`,
            transition: 'transform 160ms ease-out',
            filter: `drop-shadow(0 0 ${Math.round(open * 24)}px rgba(231, 255, 106, 0.45))`,
          }}
        />
      ))}

      <EffectHint style={{ opacity: progress < 0.08 && hoverOpen < 0.1 ? 1 : 0 }}>Scroll or hover center to tear</EffectHint>
    </div>
  )
}

/** Scroll or hover to tear the artwork apart along glowing tectonic fracture lines. */
export function RiftTransition({ src = effectArt('rift-transition'), progress, className }: { src?: string; progress?: number; className?: string }) {
  if (typeof progress === 'number') {
    return (
      <div className={className} style={{ height: '100%', minHeight: 480 }}>
        <Rift progress={progress} src={src} />
      </div>
    )
  }
  return <ScrollScene className={className}>{(value) => <Rift progress={value} src={src} />}</ScrollScene>
}

export const riftTransition: EffectDefinition = {
  id: 'rift-transition',
  name: 'Rift transition',
  summary: 'Scroll or hover the center to crack the photograph into glowing tectonic plates that part open.',
  drivers: ['scroll', 'pointer'],
  componentName: 'RiftTransition',
  Component: RiftTransition,
}
