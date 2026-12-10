import { useEffect, useRef, useState } from 'react'
import type { EffectDefinition } from '../../types'
import { useElementSize, usePrefersReducedMotion } from '../../lib/scroll'

export type SpiralItem = {
  id: string
  title: string
  meta: string
  background: string
}

const sampleItems: SpiralItem[] = [
  { id: 'ridge', title: 'Ridge', meta: 'Study', background: 'linear-gradient(160deg, #8ea4b8, #24343f)' },
  { id: 'harbor', title: 'Harbor', meta: 'Study', background: 'linear-gradient(160deg, #1d4e5f, #d8c3a5)' },
  { id: 'kiln', title: 'Kiln', meta: 'Study', background: 'linear-gradient(160deg, #c47a5a, #2a211e)' },
  { id: 'north', title: 'North', meta: 'Study', background: 'linear-gradient(160deg, #d6deea, #1a222e)' },
  { id: 'archive', title: 'Archive', meta: 'Study', background: 'linear-gradient(160deg, #6e8f55, #1c1916)' },
  { id: 'field', title: 'Field', meta: 'Study', background: 'linear-gradient(160deg, #e7d7b1, #3d4a32)' },
  { id: 'signal', title: 'Signal', meta: 'Study', background: 'linear-gradient(160deg, #d6ff6a, #243024)' },
  { id: 'atlas', title: 'Atlas', meta: 'Study', background: 'linear-gradient(160deg, #efeae2, #3a342c)' },
]

/** Project cards orbit a headline. Drag, or use the wheel. */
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
  const [rotation, setRotation] = useState(0)
  const reduced = usePrefersReducedMotion()
  const size = useElementSize(hostRef)
  const orbitX = Math.min(280, Math.max(90, size.width * 0.28))
  const orbitZ = orbitX * 0.58
  const spreadY = Math.min(240, Math.max(80, size.height * 0.34))

  useEffect(() => {
    if (reduced) return
    let frame = 0
    let last = performance.now()
    const loop = (now: number) => {
      const dt = Math.min(32, now - last)
      last = now
      if (!drag.current) setRotation((value) => value + dt * 0.00018)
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
      setRotation((value) => value + event.deltaY * 0.002)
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
        minHeight: 0,
        overflow: 'hidden',
        background: '#0c0c0b',
        color: '#f4f1ea',
        touchAction: 'none',
        cursor: 'grab',
      }}
      onPointerDown={(event) => {
        drag.current = true
        event.currentTarget.setPointerCapture(event.pointerId)
      }}
      onPointerUp={() => {
        drag.current = false
      }}
      onPointerCancel={() => {
        drag.current = false
      }}
      onPointerMove={(event) => {
        if (!drag.current) return
        setRotation((value) => value + event.movementX * 0.006)
      }}
    >
      <div style={{ position: 'absolute', inset: 0, perspective: 1100 }}>
        <div style={{ position: 'absolute', inset: 0, transformStyle: 'preserve-3d' }}>
          {items.map((item, index) => {
            const angle = rotation + (index / items.length) * Math.PI * 2
            const x = Math.sin(angle) * orbitX
            const z = Math.cos(angle) * orbitZ
            const y = (index / Math.max(items.length - 1, 1) - 0.5) * spreadY
            const depth = (z + orbitZ) / Math.max(orbitZ * 2, 1)
            return (
              <article
                key={item.id}
                style={{
                  position: 'absolute',
                  left: '50%',
                  top: '50%',
                  width: 150,
                  height: 196,
                  marginLeft: -75,
                  marginTop: -98,
                  transform: `translate3d(${x}px, ${y}px, ${z}px) scale(${0.78 + depth * 0.32})`,
                  zIndex: Math.round(z + 400),
                  opacity: 0.4 + depth * 0.6,
                  borderRadius: 16,
                  overflow: 'hidden',
                  background: item.background,
                  boxShadow: '0 18px 40px rgba(0,0,0,0.35)',
                  display: 'flex',
                  alignItems: 'flex-end',
                  padding: 14,
                }}
              >
                <div>
                  <div style={{ font: '500 11px ui-sans-serif, system-ui, sans-serif', letterSpacing: '0.14em', textTransform: 'uppercase', opacity: 0.8 }}>{item.meta}</div>
                  <div style={{ fontFamily: 'Iowan Old Style, Palatino, Georgia, serif', fontSize: 28, letterSpacing: '-0.03em' }}>{item.title}</div>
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
          fontFamily: 'Iowan Old Style, Palatino, Georgia, serif',
          fontSize: 'clamp(40px, 6vw, 84px)',
          letterSpacing: '-0.045em',
          lineHeight: 0.9,
        }}
      >
        {headline}
      </div>
      <div style={{ position: 'absolute', left: 16, bottom: 16, zIndex: 6, font: '500 12px ui-sans-serif, system-ui, sans-serif', letterSpacing: '0.14em', textTransform: 'uppercase' }}>
        {reduced ? 'Drag' : 'Drag or wheel'}
      </div>
    </div>
  )
}

export const spiralGallery: EffectDefinition = {
  id: 'spiral-gallery',
  name: 'Spiral gallery',
  summary: 'Projects orbit the headline. Drag, or turn the wheel.',
  drivers: ['drag'],
  componentName: 'SpiralGallery',
  Component: SpiralGallery,
}
