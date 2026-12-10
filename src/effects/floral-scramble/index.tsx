import { useRef } from 'react'
import type { EffectDefinition } from '../../types'
import { effectArt } from '../../lib/photos'
import { useAnimationFrame } from '../../lib/scroll'

type Bloom = { x: number; y: number; ox: number; oy: number; z: number; color: string }

const blooms: Bloom[] = [
  { x: 18, y: 30, ox: 0, oy: 0, z: 1, color: '#e7b4c8' },
  { x: 78, y: 22, ox: 0, oy: 0, z: 3, color: '#f2e2c4' },
  { x: 30, y: 70, ox: 0, oy: 0, z: 2, color: '#d6ff6a' },
  { x: 70, y: 68, ox: 0, oy: 0, z: 1, color: '#c47a5a' },
  { x: 50, y: 46, ox: 0, oy: 0, z: 4, color: '#f4f1ea' },
  { x: 12, y: 54, ox: 0, oy: 0, z: 2, color: '#8ea4b8' },
]

/** Flowers sit in front of and behind the headline, and scatter from the pointer. */
export function FloralScramble({ className }: { className?: string }) {
  const hostRef = useRef<HTMLDivElement>(null)
  const pointer = useRef({ x: 0.5, y: 0.5, active: false })
  const nodes = useRef<HTMLSpanElement[]>([])

  useAnimationFrame(() => {
    const host = hostRef.current
    if (!host) return
    const rect = host.getBoundingClientRect()
    blooms.forEach((bloom, index) => {
      const node = nodes.current[index]
      if (!node) return
      const px = (bloom.x / 100) * rect.width
      const py = (bloom.y / 100) * rect.height
      const mx = pointer.current.x * rect.width
      const my = pointer.current.y * rect.height
      const dx = px - mx
      const dy = py - my
      const dist = Math.hypot(dx, dy) || 1
      const force = pointer.current.active && dist < 180 ? (1 - dist / 180) * 70 : 0
      const aimX = (dx / dist) * force
      const aimY = (dy / dist) * force
      bloom.ox += (aimX - bloom.ox) * 0.16
      bloom.oy += (aimY - bloom.oy) * 0.16
      node.style.transform = `translate(${bloom.ox}px, ${bloom.oy}px)`
    })
  })

  return (
    <div
      ref={hostRef}
      className={className}
      onPointerMove={(event) => {
        const rect = event.currentTarget.getBoundingClientRect()
        pointer.current = { x: (event.clientX - rect.left) / rect.width, y: (event.clientY - rect.top) / rect.height, active: true }
      }}
      onPointerLeave={() => {
        pointer.current.active = false
      }}
      style={{ position: 'relative', width: '100%', height: '100%', minHeight: 480, background: `#141810 center / cover url(${effectArt('floral-scramble')})`, color: '#f4f1ea', overflow: 'hidden' }}
    >
      {blooms.map((bloom, index) => (
        <span
          key={bloom.color}
          ref={(node) => {
            if (node) nodes.current[index] = node
          }}
          style={{ position: 'absolute', left: `${bloom.x}%`, top: `${bloom.y}%`, width: 54, height: 54, borderRadius: '50%', background: `radial-gradient(circle at 30% 30%, #fff6, ${bloom.color})`, zIndex: bloom.z, boxShadow: '0 8px 16px rgba(0,0,0,0.25)' }}
        />
      ))}
      <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', zIndex: 3, pointerEvents: 'none', fontFamily: 'Iowan Old Style, Palatino, Georgia, serif', fontSize: 'clamp(48px, 8vw, 96px)' }}>In bloom</div>
    </div>
  )
}

export const floralScramble: EffectDefinition = {
  id: 'floral-scramble',
  name: 'Floral scramble',
  summary: 'Flowers sit in front of and behind the headline, and scatter from the pointer.',
  drivers: ['pointer'],
  componentName: 'FloralScramble',
  Component: FloralScramble,
}
