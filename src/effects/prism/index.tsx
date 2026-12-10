import { useRef } from 'react'
import type { EffectDefinition } from '../../types'
import { effectArt } from '../../lib/photos'
import { useAnimationFrame } from '../../lib/scroll'

/** A floating frosted glass prism refracts white light into a spectral rainbow and RGB split across the photograph. */
export function Prism({ src = effectArt('prism'), className }: { src?: string; className?: string }) {
  const beamRef = useRef<HTMLDivElement>(null)
  const prismRef = useRef<HTMLDivElement>(null)
  const chromaRef = useRef<HTMLDivElement>(null)
  const pointer = useRef({ x: 0.5, y: 0.45, active: false })
  const smooth = useRef({ x: 0.5, y: 0.45 })

  useAnimationFrame((time) => {
    if (!pointer.current.active) {
      pointer.current.x = 0.5 + Math.cos(time / 1700) * 0.22
      pointer.current.y = 0.48 + Math.sin(time / 1300) * 0.14
    }
    smooth.current.x += (pointer.current.x - smooth.current.x) * 0.12
    smooth.current.y += (pointer.current.y - smooth.current.y) * 0.12

    const dx = smooth.current.x - 0.5
    const dy = smooth.current.y - 0.5
    const angle = (Math.atan2(dy, dx) * 180) / Math.PI

    if (beamRef.current) {
      beamRef.current.style.transform = `translate(-50%, -50%) rotate(${(angle * 0.45 - 12).toFixed(1)}deg)`
    }
    if (prismRef.current) {
      prismRef.current.style.transform = `rotateX(${(-dy * 24).toFixed(1)}deg) rotateY(${(dx * 28).toFixed(1)}deg)`
    }
    if (chromaRef.current) {
      chromaRef.current.style.transform = `translate(${(dx * 16).toFixed(1)}px, ${(dy * 12).toFixed(1)}px) scale(1.03)`
    }
  })

  return (
    <div
      className={className}
      onPointerMove={(event) => {
        const rect = event.currentTarget.getBoundingClientRect()
        pointer.current = {
          x: (event.clientX - rect.left) / rect.width,
          y: (event.clientY - rect.top) / rect.height,
          active: true,
        }
      }}
      onPointerLeave={() => {
        pointer.current.active = false
      }}
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        minHeight: 480,
        display: 'grid',
        placeItems: 'center',
        overflow: 'hidden',
        background: '#07080c',
        perspective: 900,
      }}
    >
      {/* Base artwork */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: `center / cover no-repeat url(${src})`,
          filter: 'brightness(0.56) contrast(1.15)',
        }}
      />
      {/* Subtle shifted chromatic ghost layer */}
      <div
        ref={chromaRef}
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          background: `center / cover no-repeat url(${src})`,
          filter: 'hue-rotate(55deg) saturate(1.8) brightness(0.7)',
          mixBlendMode: 'screen',
          opacity: 0.34,
          pointerEvents: 'none',
        }}
      />

      {/* Volumetric rainbow dispersion fan */}
      <div
        ref={beamRef}
        aria-hidden="true"
        style={{
          position: 'absolute',
          left: '50%',
          top: '50%',
          width: '160%',
          height: 220,
          transformOrigin: 'center center',
          background:
            'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.4) 44%, rgba(255,80,120,0.42) 52%, rgba(255,205,70,0.38) 60%, rgba(110,255,170,0.36) 70%, rgba(90,190,255,0.38) 80%, rgba(175,110,255,0.34) 90%, transparent 100%)',
          filter: 'blur(18px)',
          mixBlendMode: 'screen',
          pointerEvents: 'none',
        }}
      />

      {/* 3D Frosted Glass Prism Wedge */}
      <div
        ref={prismRef}
        style={{
          position: 'relative',
          width: 210,
          height: 210,
          clipPath: 'polygon(50% 6%, 94% 88%, 6% 88%)',
          background:
            'linear-gradient(135deg, rgba(255,255,255,0.38) 0%, rgba(190,225,255,0.14) 42%, rgba(255,150,210,0.22) 72%, rgba(255,255,255,0.12) 100%)',
          backdropFilter: 'blur(8px) saturate(1.6)',
          boxShadow: 'inset 0 0 30px rgba(255,255,255,0.35), 0 24px 60px rgba(0,0,0,0.55)',
          filter: 'drop-shadow(0 0 24px rgba(180,220,255,0.45))',
        }}
      />

      <div
        style={{
          position: 'absolute',
          left: 16,
          bottom: 16,
          background: 'rgba(8, 10, 14, 0.72)',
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
        Move to steer optical dispersion
      </div>
    </div>
  )
}

export const prism: EffectDefinition = {
  id: 'prism',
  name: 'Prism',
  summary: 'A frosted glass wedge refracts light into a sweeping rainbow dispersion fan and chromatic shift across the artwork.',
  drivers: ['pointer'],
  componentName: 'Prism',
  Component: Prism,
}
