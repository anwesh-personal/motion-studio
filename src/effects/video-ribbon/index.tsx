import { useRef } from 'react'
import type { EffectDefinition } from '../../types'
import { effectArt } from '../../lib/photos'
import { useAnimationFrame } from '../../lib/scroll'

const SLICES = 28

/** A continuous 28-slice photographic ribbon twists through 3D space and ripples where the pointer sweeps. */
export function VideoRibbon({ src = effectArt('video-ribbon'), className }: { src?: string; className?: string }) {
  const hostRef = useRef<HTMLDivElement>(null)
  const pointer = useRef({ x: 0.5, y: 0.5, active: false })

  useAnimationFrame((time) => {
    const host = hostRef.current
    if (!host) return
    const segments = host.querySelectorAll<HTMLElement>('[data-seg]')
    const px = pointer.current.x
    const py = pointer.current.y - 0.5
    segments.forEach((segment, index) => {
      const u = index / (SLICES - 1)
      const dist = Math.abs(u - px)
      const boost = pointer.current.active ? Math.max(0, 1 - dist * 3.2) * 34 : 0
      const phase = time / 460 + index * 0.28
      const y = Math.sin(phase) * (34 + boost * 0.6) + py * boost * 1.4
      const rx = Math.cos(phase) * (32 + boost * 0.8)
      const ry = Math.sin(phase * 0.7) * 18
      const shade = 0.75 + Math.cos(phase) * 0.25
      segment.style.transform = `translate3d(0, ${y.toFixed(1)}px, ${(Math.sin(phase) * 40).toFixed(1)}px) rotateX(${rx.toFixed(1)}deg) rotateY(${ry.toFixed(1)}deg)`
      segment.style.filter = `brightness(${shade.toFixed(2)})`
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
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        minHeight: 480,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
        background: '#07080c',
        perspective: 960,
      }}
    >
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: '-15%',
          background: `center / cover no-repeat url(${src})`,
          filter: 'blur(52px) brightness(0.22) saturate(1.3)',
        }}
      />
      <div
        style={{
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          width: 'min(92%, 780px)',
          height: 240,
          transformStyle: 'preserve-3d',
        }}
      >
        {Array.from({ length: SLICES }, (_, index) => (
          <span
            key={index}
            data-seg=""
            style={{
              flex: 1,
              height: '100%',
              backgroundImage: `url(${src})`,
              backgroundSize: `${SLICES * 100}% 100%`,
              backgroundPosition: `${(index / (SLICES - 1)) * 100}% 50%`,
              boxShadow: '0 24px 36px rgba(0, 0, 0, 0.45)',
              willChange: 'transform',
            }}
          />
        ))}
      </div>
      <div
        style={{
          position: 'absolute',
          left: 16,
          bottom: 16,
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
        Sweep pointer to bend ribbon
      </div>
    </div>
  )
}

export const videoRibbon: EffectDefinition = {
  id: 'video-ribbon',
  name: 'Video ribbon',
  summary: 'Twenty-eight contiguous photographic slices twist through 3D perspective and ripple with the pointer.',
  drivers: ['time', 'pointer'],
  componentName: 'VideoRibbon',
  Component: VideoRibbon,
}
