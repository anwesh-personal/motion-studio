import { useEffect, useRef, useState } from 'react'
import type { EffectDefinition } from '../../types'
import { effectArt } from '../../lib/photos'
import { useElementSize, usePrefersReducedMotion } from '../../lib/scroll'

export type SpiralItem = {
  id: string
  title: string
  meta: string
  background: string
}

const sampleItems: SpiralItem[] = [
  'left top',
  '30% 20%',
  'center',
  '70% 30%',
  'right top',
  'left bottom',
  'center bottom',
  'right bottom',
].map((position, index) => ({
  id: `study-${index + 1}`,
  title: ['Ridge', 'Harbor', 'Kiln', 'North', 'Archive', 'Field', 'Signal', 'Atlas'][index],
  meta: `Plate 0${index + 1}`,
  background: `${position} / cover no-repeat url(${effectArt('spiral-gallery')})`,
}))

/** Photographic plates orbit a floating headline on a 3D helix with smooth drag/wheel momentum. */
export function SpiralGallery({
  items = sampleItems,
  headline = 'Selected work',
  className,
}: {
  items?: SpiralItem[]
  headline?: string
  className?: string
}) {
  const hostRef = useRef<HTMLDivElement>(null)
  const drag = useRef(false)
  const velocity = useRef(0)
  const [rotation, setRotation] = useState(0)
  const [tiltY, setTiltY] = useState(0)
  const reduced = usePrefersReducedMotion()
  const size = useElementSize(hostRef)
  const orbitX = Math.min(310, Math.max(100, size.width * 0.3))
  const orbitZ = orbitX * 0.62
  const spreadY = Math.min(250, Math.max(90, size.height * 0.34))

  useEffect(() => {
    if (reduced) return
    let frame = 0
    let last = performance.now()
    const loop = (now: number) => {
      const dt = Math.min(32, now - last)
      last = now
      if (!drag.current) {
        velocity.current *= 0.94
        setRotation((value) => value + dt * 0.00022 + velocity.current)
      }
      frame = requestAnimationFrame(loop)
    }
    frame = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(frame)
  }, [reduced])

  useEffect(() => {
    const host = hostRef.current
    if (!host) return
    const onWheel = (event: WheelEvent) => {
      event.preventDefault()
      velocity.current += event.deltaY * 0.00024
    }
    host.addEventListener('wheel', onWheel, { passive: false })
    return () => host.removeEventListener('wheel', onWheel)
  }, [])

  return (
    <div
      ref={hostRef}
      className={className}
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        minHeight: 480,
        overflow: 'hidden',
        background: 'radial-gradient(circle at 50% 45%, #161b26, #07080c 72%)',
        color: '#f4f1ea',
        touchAction: 'none',
        cursor: 'grab',
      }}
      onPointerDown={(event) => {
        drag.current = true
        velocity.current = 0
        event.currentTarget.setPointerCapture(event.pointerId)
      }}
      onPointerUp={() => {
        drag.current = false
      }}
      onPointerCancel={() => {
        drag.current = false
      }}
      onPointerMove={(event) => {
        const rect = event.currentTarget.getBoundingClientRect()
        setTiltY(((event.clientY - rect.top) / rect.height - 0.5) * -14)
        if (!drag.current) return
        const delta = event.movementX * 0.0065
        velocity.current = delta * 0.65
        setRotation((value) => value + delta)
      }}
    >
      <div style={{ position: 'absolute', inset: 0, perspective: 1200 }}>
        <div
          style={{
            position: 'absolute',
            inset: 0,
            transformStyle: 'preserve-3d',
            transform: `rotateX(${tiltY.toFixed(1)}deg)`,
            transition: 'transform 160ms ease-out',
          }}
        >
          {items.map((item, index) => {
            const angle = rotation + (index / items.length) * Math.PI * 2
            const x = Math.sin(angle) * orbitX
            const z = Math.cos(angle) * orbitZ
            const y = (index / Math.max(items.length - 1, 1) - 0.5) * spreadY
            const depth = (z + orbitZ) / Math.max(orbitZ * 2, 1)
            return (
              <article
                key={item.id}
                onClick={(e) => {
                  e.stopPropagation()
                  const target = -(index / items.length) * Math.PI * 2
                  setRotation(target)
                }}
                style={{
                  position: 'absolute',
                  left: '50%',
                  top: '50%',
                  width: 158,
                  height: 204,
                  marginLeft: -79,
                  marginTop: -102,
                  transform: `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, ${z.toFixed(1)}px) rotateY(${(-angle * 12).toFixed(1)}deg) scale(${(0.76 + depth * 0.36).toFixed(3)})`,
                  zIndex: Math.round(z + 400),
                  opacity: 0.35 + depth * 0.65,
                  borderRadius: 16,
                  overflow: 'hidden',
                  background: item.background,
                  border: '1px solid rgba(255,255,255,0.2)',
                  boxShadow: '0 22px 44px rgba(0,0,0,0.55)',
                  display: 'flex',
                  alignItems: 'flex-end',
                  padding: 14,
                  cursor: 'pointer',
                }}
              >
                <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, transparent 40%, rgba(8,10,14,0.84) 100%)' }} />
                <div style={{ position: 'relative', zIndex: 1 }}>
                  <div style={{ font: '600 10px ui-monospace, monospace', letterSpacing: '0.14em', textTransform: 'uppercase', color: '#e7ff6a' }}>
                    {item.meta}
                  </div>
                  <div style={{ fontFamily: 'Fraunces, Georgia, serif', fontSize: 26, letterSpacing: '-0.02em' }}>{item.title}</div>
                </div>
              </article>
            )
          })}
        </div>
      </div>
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: '50%',
          transform: 'translate(-50%, -50%)',
          zIndex: 200,
          pointerEvents: 'none',
          textAlign: 'center',
          fontFamily: 'Fraunces, Georgia, serif',
          fontSize: 'clamp(40px, 6vw, 84px)',
          letterSpacing: '-0.04em',
          lineHeight: 0.9,
          textShadow: '0 14px 44px rgba(0,0,0,0.8)',
        }}
      >
        {headline}
      </div>
      <div
        style={{
          position: 'absolute',
          left: 16,
          bottom: 16,
          zIndex: 600,
          background: 'rgba(8, 10, 14, 0.72)',
          border: '1px solid rgba(244,241,234,0.14)',
          borderRadius: 999,
          padding: '6px 12px',
          font: '500 11px Outfit, sans-serif',
          letterSpacing: '0.12em',
          textTransform: 'uppercase',
          pointerEvents: 'none',
        }}
      >
        Drag or wheel to spin · Click card to center
      </div>
    </div>
  )
}

export const spiralGallery: EffectDefinition = {
  id: 'spiral-gallery',
  name: 'Spiral gallery',
  summary: 'Photographic plates orbit the headline on a 3D helix with smooth drag inertia and wheel momentum.',
  drivers: ['drag'],
  componentName: 'SpiralGallery',
  Component: SpiralGallery,
}
