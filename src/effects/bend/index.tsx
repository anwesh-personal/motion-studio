import { useRef, type ReactNode } from 'react'
import type { EffectDefinition } from '../../types'
import { effectArt } from '../../lib/photos'
import { useAnimationFrame } from '../../lib/scroll'

/** A floating glossy art plate bends smoothly in 3D perspective toward the pointer with live specular glare. */
export function BendCard({
  src = effectArt('bend'),
  children,
  className,
}: {
  src?: string
  children?: ReactNode
  className?: string
}) {
  const cardRef = useRef<HTMLDivElement>(null)
  const glareRef = useRef<HTMLDivElement>(null)
  const aim = useRef({ x: 0, y: 0, active: false })
  const smooth = useRef({ x: 0, y: 0 })

  useAnimationFrame((time) => {
    if (!aim.current.active) {
      aim.current.x = Math.cos(time / 1500) * 0.22
      aim.current.y = Math.sin(time / 1200) * 0.16
    }
    smooth.current.x += (aim.current.x - smooth.current.x) * 0.12
    smooth.current.y += (aim.current.y - smooth.current.y) * 0.12
    const rx = -smooth.current.y * 32
    const ry = smooth.current.x * 36
    if (cardRef.current) {
      cardRef.current.style.transform = `rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) scale(${aim.current.active ? 1.04 : 1})`
    }
    if (glareRef.current) {
      const gx = (smooth.current.x + 0.5) * 100
      const gy = (smooth.current.y + 0.5) * 100
      glareRef.current.style.background = `radial-gradient(circle 220px at ${gx.toFixed(1)}% ${gy.toFixed(1)}%, rgba(255,255,255,0.34), transparent 72%)`
    }
  })

  return (
    <div
      className={className}
      onPointerMove={(event) => {
        const rect = event.currentTarget.getBoundingClientRect()
        aim.current = {
          x: (event.clientX - rect.left) / rect.width - 0.5,
          y: (event.clientY - rect.top) / rect.height - 0.5,
          active: true,
        }
      }}
      onPointerLeave={() => {
        aim.current.active = false
      }}
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        minHeight: 480,
        display: 'grid',
        placeItems: 'center',
        overflow: 'hidden',
        background: '#08090d',
        perspective: 960,
      }}
    >
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: '-15%',
          background: `center / cover no-repeat url(${src})`,
          filter: 'blur(46px) brightness(0.26) saturate(1.25)',
        }}
      />
      <div
        ref={cardRef}
        style={{
          position: 'relative',
          width: 'min(78vw, 310px)',
          height: 390,
          borderRadius: 22,
          overflow: 'hidden',
          transformStyle: 'preserve-3d',
          background: `center / cover no-repeat url(${src})`,
          border: '1px solid rgba(255, 255, 255, 0.24)',
          boxShadow: '0 34px 70px rgba(0, 0, 0, 0.7), inset 0 1px 0 rgba(255, 255, 255, 0.35)',
        }}
      >
        <div ref={glareRef} style={{ position: 'absolute', inset: 0, pointerEvents: 'none', mixBlendMode: 'screen' }} />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'linear-gradient(180deg, transparent 55%, rgba(8,10,14,0.82) 100%)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'flex-end',
            padding: 22,
            color: '#f4f1ea',
            transform: 'translateZ(26px)',
          }}
        >
          <span style={{ font: '600 10px ui-monospace, monospace', letterSpacing: '0.16em', textTransform: 'uppercase', color: '#e7ff6a' }}>
            3D Optical Plate
          </span>
          <div style={{ fontFamily: 'Fraunces, Georgia, serif', fontSize: 34, lineHeight: 1.05, marginTop: 4 }}>
            {children ?? 'Bend'}
          </div>
        </div>
      </div>
      <div
        style={{
          position: 'absolute',
          left: 16,
          bottom: 16,
          background: 'rgba(8, 10, 14, 0.68)',
          border: '1px solid rgba(244,241,234,0.14)',
          borderRadius: 999,
          padding: '6px 12px',
          color: '#f4f1ea',
          font: '500 11px Outfit, sans-serif',
          letterSpacing: '0.12em',
          textTransform: 'uppercase',
          pointerEvents: 'none',
        }}
      >
        Move to bend in 3D
      </div>
    </div>
  )
}

export const bendCard: EffectDefinition = {
  id: 'bend',
  name: '3D bend',
  summary: 'A floating glossy artwork plate tilts toward the pointer with spring inertia and a moving specular sheen.',
  drivers: ['pointer'],
  componentName: 'BendCard',
  Component: BendCard,
}
