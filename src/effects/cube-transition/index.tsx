import { useState } from 'react'
import type { EffectDefinition } from '../../types'
import { effectArt } from '../../lib/photos'

const faces = [
  { title: 'North', sub: 'Face 01', pos: 'center', filter: 'contrast(1.06) saturate(1.1)', rot: 'rotateY(0deg)' },
  { title: 'East', sub: 'Face 02', pos: '20% 40%', filter: 'hue-rotate(-24deg) contrast(1.15)', rot: 'rotateY(90deg)' },
  { title: 'South', sub: 'Face 03', pos: '80% 35%', filter: 'hue-rotate(28deg) contrast(1.12)', rot: 'rotateY(180deg)' },
  { title: 'West', sub: 'Face 04', pos: '50% 75%', filter: 'saturate(0.35) contrast(1.3)', rot: 'rotateY(-90deg)' },
]

/** A real 3D cube carrying the artwork on every face. Click or drag to rotate cleanly to the next face. */
export function CubeTransition({ src = effectArt('cube-transition'), className }: { src?: string; className?: string }) {
  const [face, setFace] = useState(0)
  const [tiltX, setTiltX] = useState(-8)
  const size = 280
  const half = size / 2

  return (
    <div
      className={className}
      onClick={() => setFace((v) => v + 1)}
      onPointerMove={(event) => {
        const rect = event.currentTarget.getBoundingClientRect()
        const ny = (event.clientY - rect.top) / rect.height - 0.5
        setTiltX(-ny * 26)
      }}
      onPointerLeave={() => setTiltX(-8)}
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        minHeight: 480,
        display: 'grid',
        placeItems: 'center',
        overflow: 'hidden',
        background: '#08090d',
        perspective: 1100,
        cursor: 'pointer',
        userSelect: 'none',
      }}
    >
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: '-15%',
          background: `center / cover no-repeat url(${src})`,
          filter: 'blur(44px) brightness(0.24) saturate(1.3)',
        }}
      />

      <div
        style={{
          position: 'relative',
          width: size,
          height: size,
          transformStyle: 'preserve-3d',
          transform: `translateZ(-${half}px) rotateX(${tiltX.toFixed(1)}deg) rotateY(${face * -90}deg)`,
          transition: 'transform 720ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      >
        {faces.map((item) => (
          <div
            key={item.title}
            style={{
              position: 'absolute',
              inset: 0,
              borderRadius: 12,
              overflow: 'hidden',
              background: `${item.pos} / cover no-repeat url(${src})`,
              filter: item.filter,
              transform: `${item.rot} translateZ(${half}px)`,
              border: '1px solid rgba(255,255,255,0.22)',
              boxShadow: 'inset 0 0 40px rgba(0,0,0,0.45)',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              padding: 20,
              color: '#f4f1ea',
            }}
          >
            <span style={{ font: '600 10px ui-monospace, monospace', letterSpacing: '0.18em', textTransform: 'uppercase', color: '#e7ff6a' }}>
              {item.sub}
            </span>
            <div style={{ fontFamily: 'Fraunces, Georgia, serif', fontSize: 42, lineHeight: 0.95, textShadow: '0 8px 24px rgba(0,0,0,0.7)' }}>
              {item.title}
            </div>
          </div>
        ))}
        {/* Top & bottom caps for genuine solid cube depth */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: '#11141c',
            border: '1px solid rgba(255,255,255,0.12)',
            transform: `rotateX(90deg) translateZ(${half}px)`,
          }}
        />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: '#0b0d13',
            border: '1px solid rgba(255,255,255,0.12)',
            transform: `rotateX(-90deg) translateZ(${half}px)`,
          }}
        />
      </div>

      <div
        style={{
          position: 'absolute',
          left: 16,
          bottom: 16,
          background: 'rgba(8, 10, 14, 0.72)',
          backdropFilter: 'blur(8px)',
          border: '1px solid rgba(244,241,234,0.16)',
          borderRadius: 999,
          padding: '6px 12px',
          color: '#f4f1ea',
          font: '500 11px Outfit, sans-serif',
          letterSpacing: '0.12em',
          textTransform: 'uppercase',
          pointerEvents: 'none',
        }}
      >
        Click to rotate cube · Face 0{(face % 4) + 1}
      </div>
    </div>
  )
}

export const cubeTransition: EffectDefinition = {
  id: 'cube-transition',
  name: 'Cube transition',
  summary: 'Click to turn a true 6-face 3D cube 90° to the next photographic face while tilting vertically with the pointer.',
  drivers: ['pointer'],
  componentName: 'CubeTransition',
  Component: CubeTransition,
}
