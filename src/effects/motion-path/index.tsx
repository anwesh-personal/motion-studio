import { useRef } from 'react'
import type { EffectDefinition } from '../../types'
import { effectArt } from '../../lib/photos'
import { useAnimationFrame } from '../../lib/scroll'

/** A framed miniature artwork card banks smoothly along a live luminous bezier trajectory bent by your pointer. */
export function MotionPath({ src = effectArt('motion-path'), className }: { src?: string; className?: string }) {
  const pathRef = useRef<SVGPathElement>(null)
  const glowRef = useRef<SVGPathElement>(null)
  const riderRef = useRef<HTMLDivElement>(null)
  const pointer = useRef({ x: 0.5, y: 0.35, active: false })
  const smooth = useRef({ x: 0.5, y: 0.35 })

  useAnimationFrame((time) => {
    if (!pointer.current.active) {
      pointer.current.x = 0.5 + Math.cos(time / 1800) * 0.16
      pointer.current.y = 0.45 + Math.sin(time / 1300) * 0.24
    }
    smooth.current.x += (pointer.current.x - smooth.current.x) * 0.1
    smooth.current.y += (pointer.current.y - smooth.current.y) * 0.1

    const p0 = { x: 80, y: 260 }
    const p1 = { x: 180 + smooth.current.x * 160, y: 30 + smooth.current.y * 220 }
    const p2 = { x: 580 - smooth.current.x * 120, y: 360 - smooth.current.y * 240 }
    const p3 = { x: 720, y: 120 }
    const d = `M ${p0.x} ${p0.y} C ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}, ${p3.x} ${p3.y}`
    if (pathRef.current) pathRef.current.setAttribute('d', d)
    if (glowRef.current) glowRef.current.setAttribute('d', d)

    // Evaluate cubic bezier position & tangent for buttery banking motion
    const raw = (time / 3600) % 2
    const t = raw <= 1 ? raw : 2 - raw
    const u = 1 - t
    const x = u * u * u * p0.x + 3 * u * u * t * p1.x + 3 * u * t * t * p2.x + t * t * t * p3.x
    const y = u * u * u * p0.y + 3 * u * u * t * p1.y + 3 * u * t * t * p2.y + t * t * t * p3.y
    const dx = 3 * u * u * (p1.x - p0.x) + 6 * u * t * (p2.x - p1.x) + 3 * t * t * (p3.x - p2.x)
    const dy = 3 * u * u * (p1.y - p0.y) + 6 * u * t * (p2.y - p1.y) + 3 * t * t * (p3.y - p2.y)
    const deg = (Math.atan2(dy, dx) * 180) / Math.PI * (raw <= 1 ? 1 : -1)

    if (riderRef.current) {
      riderRef.current.style.left = `${((x / 800) * 100).toFixed(2)}%`
      riderRef.current.style.top = `${((y / 380) * 100).toFixed(2)}%`
      riderRef.current.style.transform = `translate(-50%, -50%) rotate(${(deg * 0.45).toFixed(1)}deg)`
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
        overflow: 'hidden',
        background: '#07080d',
      }}
    >
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          background: `center / cover no-repeat url(${src})`,
          filter: 'blur(18px) brightness(0.28) saturate(1.2)',
          transform: 'scale(1.08)',
        }}
      />

      <svg viewBox="0 0 800 380" preserveAspectRatio="none" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
        <path ref={glowRef} d="" fill="none" stroke="rgba(231, 255, 106, 0.25)" strokeWidth="10" strokeLinecap="round" />
        <path ref={pathRef} d="" fill="none" stroke="#e7ff6a" strokeWidth="2" strokeDasharray="6 6" />
      </svg>

      {/* Banking miniature artwork card riding the path */}
      <div
        ref={riderRef}
        style={{
          position: 'absolute',
          left: '50%',
          top: '50%',
          width: 112,
          height: 76,
          borderRadius: 12,
          background: `center / cover no-repeat url(${src})`,
          border: '1.5px solid #e7ff6a',
          boxShadow: '0 16px 36px rgba(0, 0, 0, 0.7), 0 0 24px rgba(231, 255, 106, 0.35)',
          pointerEvents: 'none',
          willChange: 'left, top, transform',
        }}
      />

      <div
        style={{
          position: 'absolute',
          left: 16,
          bottom: 16,
          background: 'rgba(8, 10, 14, 0.72)',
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
        Move to warp bezier trajectory
      </div>
    </div>
  )
}

export const motionPath: EffectDefinition = {
  id: 'motion-path',
  name: 'Motion path',
  summary: 'A framed artwork rider banks smoothly along a glowing bezier route that bends live with your pointer.',
  drivers: ['time', 'pointer'],
  componentName: 'MotionPath',
  Component: MotionPath,
}
