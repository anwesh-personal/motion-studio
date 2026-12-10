import { useEffect, useRef, useState, type CSSProperties } from 'react'
import type { EffectDefinition } from '../../types'
import { drawCover, useLoadedImage } from '../../lib/image'
import { effectArt } from '../../lib/photos'
import { PictureStatus, useAnimationFrame, useElementSize } from '../../lib/scroll'

/** Pointer-steered aurora over the monolith, with a glass command bar and magnetic call to action. */
export function AuroraMonolith({ src = effectArt('aurora-monolith'), className }: { src?: string; className?: string }) {
  const hostRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const pointer = useRef({ x: 0.42, y: 0.35 })
  const flags = useRef({ limb: true, reflect: true, wide: false })
  const size = useElementSize(hostRef)
  const loaded = useLoadedImage(src)
  const [limb, setLimb] = useState(true)
  const [reflect, setReflect] = useState(true)
  const [wide, setWide] = useState(false)
  const [pull, setPull] = useState({ x: 0, y: 0 })
  flags.current = { limb, reflect, wide }

  const drawRef = useRef<(time: number) => void>(() => {})
  const clock = useRef(0)
  drawRef.current = (time: number) => {
    const canvas = canvasRef.current
    const image = loaded.image
    if (!canvas || !image || size.width < 2 || size.height < 2) return
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const w = Math.max(2, Math.round(size.width * dpr))
    const h = Math.max(2, Math.round(size.height * dpr))
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w
      canvas.height = h
    }
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    drawCover(ctx, image, w, h)
    const { limb: showLimb, reflect: showReflect, wide: isWide } = flags.current
    const count = isWide ? 6 : 4
    const origin = pointer.current.y * h * 0.55
    ctx.save()
    ctx.globalCompositeOperation = 'screen'
    for (let i = 0; i < count; i += 1) {
      ctx.beginPath()
      const amp = (28 + i * 10) * dpr * (showLimb ? 1.35 : 0.75)
      const y0 = origin + i * 28 * dpr
      for (let x = 0; x <= w; x += 12 * dpr) {
        const y = y0 + Math.sin(x * 0.008 + time / 700 + pointer.current.x * 3 + i) * amp
        if (x === 0) ctx.moveTo(x, y)
        else ctx.lineTo(x, y)
      }
      const hue = i % 2 === 0 ? 'rgba(90, 255, 190, 0.45)' : i % 3 === 0 ? 'rgba(180, 140, 255, 0.4)' : 'rgba(255, 186, 110, 0.35)'
      ctx.strokeStyle = hue
      ctx.lineWidth = (10 + i * 2) * dpr
      ctx.shadowColor = hue
      ctx.shadowBlur = 18 * dpr
      ctx.stroke()
      if (showReflect) {
        ctx.save()
        ctx.globalAlpha = 0.45
        ctx.translate(0, h * 0.72)
        ctx.scale(1, -0.35)
        ctx.stroke()
        ctx.restore()
      }
    }
    ctx.restore()
  }

  useAnimationFrame((time) => {
    clock.current = time
    drawRef.current(time)
  })

  useEffect(() => {
    drawRef.current(clock.current)
  }, [limb, loaded.image, reflect, size.height, size.width, wide])

  return (
    <div
      ref={hostRef}
      className={className}
      onPointerMove={(event) => {
        const rect = event.currentTarget.getBoundingClientRect()
        pointer.current = { x: (event.clientX - rect.left) / rect.width, y: (event.clientY - rect.top) / rect.height }
        drawRef.current(clock.current)
      }}
      style={{ position: 'relative', width: '100%', height: '100%', minHeight: 480, overflow: 'hidden', background: '#05070d', color: '#f6f3ff' }}
    >
      <canvas ref={canvasRef} aria-label="Aurora monolith" style={{ width: '100%', height: '100%', display: 'block' }} />
      {loaded.status !== 'ready' ? <PictureStatus status={loaded.status === 'failed' ? 'failed' : 'loading'} /> : null}
      <div style={{ position: 'absolute', left: 28, top: '16%', maxWidth: 420, pointerEvents: 'none' }}>
        <div style={{ font: '500 12px Outfit, system-ui, sans-serif', letterSpacing: '0.22em', textTransform: 'uppercase', color: '#c8ffe6' }}>Quiet machinery</div>
        <h2 style={{ margin: '8px 0 0', fontFamily: 'Fraunces, Georgia, serif', fontWeight: 520, fontSize: 'clamp(42px, 6vw, 76px)', lineHeight: 0.92, letterSpacing: '-0.04em' }}>
          Hold the sky still.
        </h2>
      </div>
      <div
        style={{
          position: 'absolute',
          left: '50%',
          bottom: 22,
          transform: 'translateX(-50%)',
          display: 'flex',
          gap: 8,
          alignItems: 'center',
          padding: 8,
          borderRadius: 999,
          background: 'rgba(10, 14, 22, 0.46)',
          border: '1px solid rgba(255,255,255,0.18)',
          backdropFilter: 'blur(16px)',
        }}
      >
        <button type="button" aria-pressed={limb} onClick={() => setLimb((value) => !value)} style={pill(limb)}>Dim the limb</button>
        <button type="button" aria-pressed={reflect} onClick={() => setReflect((value) => !value)} style={pill(reflect)}>Pin the reflection</button>
        <button type="button" aria-pressed={wide} onClick={() => setWide((value) => !value)} style={pill(wide)}>Widen the band</button>
        <button
          type="button"
          onPointerMove={(event) => {
            const rect = event.currentTarget.getBoundingClientRect()
            const x = event.clientX - (rect.left + rect.width / 2)
            const y = event.clientY - (rect.top + rect.height / 2)
            setPull({ x: Math.max(-14, Math.min(14, x * 0.35)), y: Math.max(-8, Math.min(8, y * 0.35)) })
          }}
          onPointerLeave={() => setPull({ x: 0, y: 0 })}
          style={{
            ...pill(true),
            background: '#f4efe8',
            color: '#14120f',
            transform: `translate(${pull.x}px, ${pull.y}px)`,
          }}
        >
          Enter the quiet
        </button>
      </div>
    </div>
  )
}

function pill(on: boolean): CSSProperties {
  return {
    cursor: 'pointer',
    borderRadius: 999,
    border: '1px solid rgba(255,255,255,0.16)',
    background: on ? 'rgba(255,255,255,0.16)' : 'transparent',
    color: '#f6f3ff',
    padding: '8px 12px',
    font: '600 12px Outfit, system-ui, sans-serif',
  }
}

export const auroraMonolith: EffectDefinition = {
  id: 'aurora-monolith',
  name: 'Aurora Monolith',
  summary: 'Steer a volumetric aurora across the monolith, then pull the glass bar and magnetic call to action.',
  drivers: ['pointer', 'hover', 'time'],
  componentName: 'AuroraMonolith',
  Component: AuroraMonolith,
}
