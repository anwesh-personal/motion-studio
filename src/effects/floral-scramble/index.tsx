import { useRef } from 'react'
import type { EffectDefinition } from '../../types'
import { effectArt } from '../../lib/photos'
import { useAnimationFrame } from '../../lib/scroll'

type Petal = { x: number; y: number; ox: number; oy: number; rot: number; z: number; size: number; color: string }

const initialPetals: Petal[] = [
  { x: 16, y: 26, ox: 0, oy: 0, rot: -18, z: 1, size: 68, color: '#f3b7ca' },
  { x: 82, y: 24, ox: 0, oy: 0, rot: 24, z: 4, size: 78, color: '#f8e3be' },
  { x: 28, y: 74, ox: 0, oy: 0, rot: 12, z: 4, size: 64, color: '#e7ff6a' },
  { x: 74, y: 72, ox: 0, oy: 0, rot: -30, z: 1, size: 74, color: '#e59a7a' },
  { x: 48, y: 44, ox: 0, oy: 0, rot: 8, z: 4, size: 58, color: '#fff3e8' },
  { x: 14, y: 60, ox: 0, oy: 0, rot: -14, z: 2, size: 54, color: '#b4d6e8' },
  { x: 60, y: 20, ox: 0, oy: 0, rot: 36, z: 1, size: 60, color: '#f2c0d2' },
  { x: 86, y: 54, ox: 0, oy: 0, rot: -22, z: 2, size: 62, color: '#d8ef9d' },
]

function Blossom({ color, size }: { color: string; size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 80 80" aria-hidden="true" style={{ filter: 'drop-shadow(0 10px 18px rgba(0,0,0,0.45))' }}>
      {[0, 60, 120, 180, 240, 300].map((deg) => (
        <ellipse key={deg} cx="40" cy="21" rx="11" ry="18" fill={color} fillOpacity="0.92" transform={`rotate(${deg} 40 40)`} />
      ))}
      <circle cx="40" cy="40" r="8" fill="#231c14" />
      <circle cx="40" cy="40" r="4" fill="#e7ff6a" />
    </svg>
  )
}

/** Layered botanical blossoms sit behind and in front of editorial typography and scatter smoothly from the pointer. */
export function FloralScramble({ src = effectArt('floral-scramble'), className }: { src?: string; className?: string }) {
  const hostRef = useRef<HTMLDivElement>(null)
  const pointer = useRef({ x: 0.5, y: 0.5, active: false })
  const state = useRef<Petal[]>(initialPetals.map((p) => ({ ...p })))
  const nodes = useRef<(HTMLSpanElement | null)[]>([])

  useAnimationFrame((time) => {
    const host = hostRef.current
    if (!host) return
    const rect = host.getBoundingClientRect()
    state.current.forEach((p, idx) => {
      const node = nodes.current[idx]
      if (!node) return
      const bx = (p.x / 100) * rect.width
      const by = (p.y / 100) * rect.height
      const mx = pointer.current.x * rect.width
      const my = pointer.current.y * rect.height
      const dx = bx - mx
      const dy = by - my
      const dist = Math.hypot(dx, dy) || 1
      const force = pointer.current.active && dist < 210 ? ((1 - dist / 210) ** 1.4) * 110 : 0
      const breezeX = Math.sin(time / 1200 + idx) * 10
      const breezeY = Math.cos(time / 1000 + idx * 1.4) * 8
      const aimX = (dx / dist) * force + breezeX
      const aimY = (dy / dist) * force + breezeY
      p.ox += (aimX - p.ox) * 0.14
      p.oy += (aimY - p.oy) * 0.14
      const spin = p.rot + p.ox * 0.45 + Math.sin(time / 1500 + idx) * 12
      node.style.transform = `translate(-50%, -50%) translate3d(${p.ox.toFixed(1)}px, ${p.oy.toFixed(1)}px, 0) rotate(${spin.toFixed(1)}deg)`
    })
  })

  return (
    <div
      ref={hostRef}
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
      style={{ position: 'relative', width: '100%', height: '100%', minHeight: 480, background: '#0b0e0b', color: '#f4f1ea', overflow: 'hidden' }}
    >
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          background: `center / cover no-repeat url(${src})`,
          filter: 'brightness(0.45) saturate(1.15)',
        }}
      />
      {initialPetals.map((petal, index) => (
        <span
          key={index}
          ref={(node) => {
            nodes.current[index] = node
          }}
          style={{
            position: 'absolute',
            left: `${petal.x}%`,
            top: `${petal.y}%`,
            zIndex: petal.z,
            pointerEvents: 'none',
            willChange: 'transform',
          }}
        >
          <Blossom color={petal.color} size={petal.size} />
        </span>
      ))}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'grid',
          placeItems: 'center',
          zIndex: 3,
          pointerEvents: 'none',
          fontFamily: 'Fraunces, Georgia, serif',
          fontSize: 'clamp(52px, 9vw, 108px)',
          letterSpacing: '-0.03em',
          textShadow: '0 14px 40px rgba(0, 0, 0, 0.72)',
        }}
      >
        In bloom
      </div>
      <div
        style={{
          position: 'absolute',
          left: 16,
          bottom: 16,
          zIndex: 5,
          background: 'rgba(8, 10, 14, 0.7)',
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
        Sweep pointer to scatter blossoms
      </div>
    </div>
  )
}

export const floralScramble: EffectDefinition = {
  id: 'floral-scramble',
  name: 'Floral scramble',
  summary: 'Botanical blossoms drift both behind and in front of the headline and scatter with rotational spring physics.',
  drivers: ['pointer'],
  componentName: 'FloralScramble',
  Component: FloralScramble,
}
