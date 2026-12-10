import { useRef, type ReactNode } from 'react'
import type { EffectDefinition } from '../../types'
import { effectArt } from '../../lib/photos'
import { useAnimationFrame } from '../../lib/scroll'

/** Live 24fps cinema film grain over a pointer-reactive aurora color wash blended with the artwork. */
export function GrainyGradient({
  src = effectArt('grainy-gradient'),
  children,
  className,
}: {
  src?: string
  children?: ReactNode
  className?: string
}) {
  const grainRef = useRef<HTMLCanvasElement>(null)
  const glowRef = useRef<HTMLDivElement>(null)
  const lastFrame = useRef(0)
  const pointer = useRef({ x: 50, y: 45 })

  useAnimationFrame((time) => {
    const canvas = grainRef.current
    if (!canvas || time - lastFrame.current < 42) return
    lastFrame.current = time
    const w = 180
    const h = 120
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w
      canvas.height = h
    }
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const img = ctx.createImageData(w, h)
    const d = img.data
    for (let i = 0; i < d.length; i += 4) {
      const v = (Math.random() * 255) | 0
      d[i] = v
      d[i + 1] = v
      d[i + 2] = v
      d[i + 3] = 54
    }
    ctx.putImageData(img, 0, 0)
  })

  return (
    <div
      className={className}
      onPointerMove={(event) => {
        const rect = event.currentTarget.getBoundingClientRect()
        const x = ((event.clientX - rect.left) / rect.width) * 100
        const y = ((event.clientY - rect.top) / rect.height) * 100
        pointer.current = { x, y }
        if (glowRef.current) {
          glowRef.current.style.background = `radial-gradient(circle 340px at ${x.toFixed(1)}% ${y.toFixed(1)}%, rgba(231, 255, 106, 0.35), rgba(140, 120, 255, 0.25) 45%, rgba(12, 14, 24, 0.65) 85%)`
        }
      }}
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        minHeight: 480,
        overflow: 'hidden',
        background: `center / cover no-repeat url(${src})`,
        color: '#f4f1ea',
      }}
    >
      <div
        ref={glowRef}
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'radial-gradient(circle 340px at 50% 45%, rgba(231, 255, 106, 0.32), rgba(140, 120, 255, 0.24) 45%, rgba(12, 14, 24, 0.6) 85%)',
          mixBlendMode: 'soft-light',
        }}
      />
      <canvas
        ref={grainRef}
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          opacity: 0.9,
          mixBlendMode: 'overlay',
          pointerEvents: 'none',
        }}
      />
      <div
        style={{
          position: 'relative',
          zIndex: 1,
          height: '100%',
          display: 'grid',
          placeItems: 'center',
          textAlign: 'center',
          padding: 24,
        }}
      >
        <div>
          <div style={{ font: '600 11px ui-monospace, monospace', letterSpacing: '0.24em', color: '#e7ff6a', textTransform: 'uppercase' }}>
            35mm Analog Wash · 24fps
          </div>
          <div style={{ fontFamily: 'Fraunces, Georgia, serif', fontSize: 'clamp(48px, 8vw, 96px)', lineHeight: 0.95, marginTop: 8, textShadow: '0 12px 36px rgba(0,0,0,0.55)' }}>
            {children ?? 'Grain'}
          </div>
        </div>
      </div>
    </div>
  )
}

export const grainyGradient: EffectDefinition = {
  id: 'grainy-gradient',
  name: 'Grainy gradient',
  summary: 'Live 24fps film grain and a pointer-reactive aurora wash shimmer softly over the artwork.',
  drivers: ['time', 'pointer'],
  componentName: 'GrainyGradient',
  Component: GrainyGradient,
}
