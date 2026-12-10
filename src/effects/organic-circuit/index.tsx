import { useEffect, useRef, useState } from 'react'
import type { EffectDefinition } from '../../types'
import { drawCover, useLoadedImage } from '../../lib/image'
import { effectArt } from '../../lib/photos'
import { PictureStatus, useAnimationFrame, useElementSize } from '../../lib/scroll'

type Point = { x: number; y: number }
type Tendril = { pts: Point[]; gold: boolean }
type Spark = { x: number; y: number; life: number }

const BOARDS: readonly Point[] = [
  { x: 0.18, y: 0.3 },
  { x: 0.32, y: 0.46 },
  { x: 0.48, y: 0.34 },
  { x: 0.58, y: 0.58 },
  { x: 0.74, y: 0.4 },
  { x: 0.84, y: 0.62 },
]

function makeTendrils(): Tendril[] {
  return [
    { gold: false, pts: [{ x: 0.08, y: 0.2 }] },
    { gold: true, pts: [{ x: 0.12, y: 0.78 }] },
    { gold: false, pts: [{ x: 0.92, y: 0.22 }] },
    { gold: true, pts: [{ x: 0.88, y: 0.8 }] },
    { gold: false, pts: [{ x: 0.5, y: 0.08 }] },
    { gold: true, pts: [{ x: 0.42, y: 0.92 }] },
  ]
}

/** Living tendrils and circuit nodes grow toward the pointer and fire pulses. */
export function OrganicCircuit({ src = effectArt('organic-circuit'), className }: { src?: string; className?: string }) {
  const hostRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const tendrils = useRef<Tendril[]>(makeTendrils())
  const sparks = useRef<Spark[]>([])
  const pointer = useRef({ x: 0.55, y: 0.48, on: false })
  const size = useElementSize(hostRef)
  const loaded = useLoadedImage(src)
  const [pulses, setPulses] = useState(0)

  function grow(tx: number, ty: number, burst: boolean) {
    for (const tendril of tendrils.current) {
      const head = tendril.pts[0]
      head.x += (tx - head.x) * (burst ? 0.22 : 0.07)
      head.y += (ty - head.y) * (burst ? 0.22 : 0.07)
      tendril.pts.unshift({ x: head.x, y: head.y })
      if (tendril.pts.length > 36) tendril.pts.pop()
    }
    if (burst) {
      sparks.current.push({ x: tx, y: ty, life: 1 })
      if (sparks.current.length > 24) sparks.current.shift()
      setPulses((count) => count + 1)
    }
  }

  const drawRef = useRef<(time: number) => void>(() => {})
  const clock = useRef(0)
  drawRef.current = () => {
    if (!pointer.current.on) {
      const t = performance.now()
      grow(0.5 + Math.sin(t / 1700) * 0.18, 0.48 + Math.cos(t / 2100) * 0.12, false)
    }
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
    const veil = ctx.createRadialGradient(pointer.current.x * w, pointer.current.y * h, 20, w * 0.5, h * 0.5, w * 0.7)
    veil.addColorStop(0, 'rgba(0,0,0,0)')
    veil.addColorStop(1, 'rgba(0,0,0,0.28)')
    ctx.fillStyle = veil
    ctx.fillRect(0, 0, w, h)

    ctx.save()
    ctx.globalCompositeOperation = 'lighter'
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    for (let i = 0; i < BOARDS.length - 1; i += 1) {
      const a = BOARDS[i]
      const b = BOARDS[i + 1]
      ctx.beginPath()
      ctx.moveTo(a.x * w, a.y * h)
      ctx.lineTo(b.x * w, a.y * h)
      ctx.lineTo(b.x * w, b.y * h)
      ctx.strokeStyle = 'rgba(230, 195, 106, 0.55)'
      ctx.lineWidth = 1.2 * dpr
      ctx.stroke()
    }
    for (const tendril of tendrils.current) {
      ctx.beginPath()
      tendril.pts.forEach((pt, index) => {
        const x = pt.x * w
        const y = pt.y * h
        if (index === 0) ctx.moveTo(x, y)
        else ctx.lineTo(x, y)
      })
      ctx.strokeStyle = tendril.gold ? 'rgba(255, 214, 120, 0.9)' : 'rgba(80, 255, 170, 0.9)'
      ctx.lineWidth = 2.1 * dpr
      ctx.shadowColor = tendril.gold ? '#e6c36a' : '#3dff9a'
      ctx.shadowBlur = 12 * dpr
      ctx.stroke()
    }
    for (const board of BOARDS) {
      ctx.shadowBlur = 16 * dpr
      ctx.fillStyle = '#f0d48a'
      ctx.fillRect(board.x * w - 4 * dpr, board.y * h - 4 * dpr, 8 * dpr, 8 * dpr)
    }
    for (let i = sparks.current.length - 1; i >= 0; i -= 1) {
      const spark = sparks.current[i]
      spark.life -= 0.02
      if (spark.life <= 0) {
        sparks.current.splice(i, 1)
        continue
      }
      ctx.beginPath()
      ctx.arc(spark.x * w, spark.y * h, (8 + (1 - spark.life) * 36) * dpr, 0, Math.PI * 2)
      ctx.strokeStyle = `rgba(180, 255, 210, ${spark.life})`
      ctx.lineWidth = 1.5 * dpr
      ctx.stroke()
    }
    ctx.restore()
  }

  useAnimationFrame((time) => {
    clock.current = time
    drawRef.current(time)
  })

  useEffect(() => {
    drawRef.current(clock.current)
  }, [loaded.image, pulses, size.height, size.width])

  return (
    <div
      ref={hostRef}
      className={className}
      onPointerMove={(event) => {
        const rect = event.currentTarget.getBoundingClientRect()
        const x = (event.clientX - rect.left) / rect.width
        const y = (event.clientY - rect.top) / rect.height
        const prev = pointer.current
        const moved = Math.hypot(prev.x - x, prev.y - y) > 0.03
        pointer.current = { x, y, on: true }
        if (moved) grow(x, y, true)
        drawRef.current(clock.current)
      }}
      onPointerLeave={() => {
        pointer.current.on = false
        drawRef.current(clock.current)
      }}
      onClick={(event) => {
        const rect = event.currentTarget.getBoundingClientRect()
        grow((event.clientX - rect.left) / rect.width, (event.clientY - rect.top) / rect.height, true)
        drawRef.current(clock.current)
      }}
      style={{ position: 'relative', width: '100%', height: '100%', minHeight: 480, overflow: 'hidden', background: '#030806', cursor: 'crosshair' }}
    >
      <canvas ref={canvasRef} aria-label="Organic circuitry" style={{ width: '100%', height: '100%', display: 'block' }} />
      {loaded.status !== 'ready' ? <PictureStatus status={loaded.status === 'failed' ? 'failed' : 'loading'} /> : null}
      <div style={{ position: 'absolute', left: 16, top: 16, color: '#e9fff4', pointerEvents: 'none' }}>
        <div style={{ font: '500 11px Outfit, system-ui, sans-serif', letterSpacing: '0.2em', textTransform: 'uppercase', color: '#7dffa8' }}>Bio-digital</div>
        <div style={{ fontFamily: 'Fraunces, Georgia, serif', fontSize: 32 }}>Organic Circuitry</div>
      </div>
      <div style={{ position: 'absolute', right: 16, bottom: 16, color: '#d9ffe8', font: '500 12px JetBrains Mono, ui-monospace, monospace', background: 'rgba(0,0,0,0.45)', border: '1px solid rgba(120,255,180,0.3)', borderRadius: 999, padding: '6px 12px' }}>
        Pulses {pulses}
      </div>
    </div>
  )
}

export const organicCircuit: EffectDefinition = {
  id: 'organic-circuit',
  name: 'Organic Circuitry',
  summary: 'Emerald tendrils and gold circuit nodes grow toward the pointer and fire synaptic pulses.',
  drivers: ['pointer', 'time'],
  componentName: 'OrganicCircuit',
  Component: OrganicCircuit,
}
