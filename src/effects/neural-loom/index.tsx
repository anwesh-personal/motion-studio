import { useEffect, useRef, useState } from 'react'
import type { EffectDefinition } from '../../types'
import { drawCover, useLoadedImage } from '../../lib/image'
import { effectArt } from '../../lib/photos'
import { PictureStatus, useAnimationFrame, useElementSize } from '../../lib/scroll'

type Pulse = { a: number; b: number; t: number; hot: boolean }

const NODES: readonly { x: number; y: number }[] = [
  { x: 0.16, y: 0.56 },
  { x: 0.26, y: 0.4 },
  { x: 0.34, y: 0.54 },
  { x: 0.44, y: 0.38 },
  { x: 0.52, y: 0.52 },
  { x: 0.62, y: 0.4 },
  { x: 0.7, y: 0.55 },
  { x: 0.82, y: 0.44 },
]

const EDGES: readonly [number, number][] = [
  [0, 1],
  [1, 2],
  [0, 2],
  [2, 3],
  [1, 3],
  [3, 4],
  [2, 4],
  [4, 5],
  [3, 5],
  [5, 6],
  [4, 6],
  [6, 7],
  [5, 7],
]

const CAPS = [
  {
    id: 'pipes',
    label: 'Autonomous Pipelines',
    copy: 'Jobs braid themselves from intent to release, and pause only where a person must judge.',
    node: 7,
  },
  {
    id: 'gates',
    label: 'Deterministic Gates',
    copy: 'The same evidence always resolves to the same verdict, with the branch written down.',
    node: 5,
  },
  {
    id: 'route',
    label: 'Zero-Latency Routing',
    copy: 'A pulse picks the live path before the frame that asked for it has finished.',
    node: 2,
  },
  {
    id: 'audit',
    label: 'Audit Lineage',
    copy: 'Every hop leaves a receipt you can walk backward to the node that started it.',
    node: 0,
  },
] as const

/** Hover or pin a capability and amber pulses run the lattice toward that card. */
export function NeuralLoom({ src = effectArt('neural-loom'), className }: { src?: string; className?: string }) {
  const hostRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const pulses = useRef<Pulse[]>([])
  const activeRef = useRef<string | null>(null)
  const size = useElementSize(hostRef)
  const loaded = useLoadedImage(src)
  const [hover, setHover] = useState<string | null>(null)
  const [pinned, setPinned] = useState<string | null>(null)
  const active = hover ?? pinned
  activeRef.current = active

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

    drawCover(ctx, image, w, h, 0, 0, 1.02)
    const shade = ctx.createLinearGradient(0, 0, 0, h)
    shade.addColorStop(0, 'rgba(5, 6, 8, 0.55)')
    shade.addColorStop(0.28, 'rgba(5, 6, 8, 0.05)')
    shade.addColorStop(0.62, 'rgba(5, 6, 8, 0.08)')
    shade.addColorStop(1, 'rgba(5, 6, 8, 0.78)')
    ctx.fillStyle = shade
    ctx.fillRect(0, 0, w, h)

    const cap = CAPS.find((item) => item.id === activeRef.current)
    const target = cap ? cap.node : 4
    const list = pulses.current
    if (list.length < 16) {
      const edge = EDGES[Math.floor(((time / 180) + list.length * 3) % EDGES.length)]
      const da = Math.hypot(NODES[edge[0]].x - NODES[target].x, NODES[edge[0]].y - NODES[target].y)
      const db = Math.hypot(NODES[edge[1]].x - NODES[target].x, NODES[edge[1]].y - NODES[target].y)
      list.push({ a: edge[0], b: edge[1], t: 0, hot: Boolean(cap) && da !== db })
    }
    ctx.lineCap = 'round'
    for (const [a, b] of EDGES) {
      const hot = cap && (a === target || b === target || a === cap.node || b === cap.node)
      ctx.beginPath()
      ctx.moveTo(NODES[a].x * w, NODES[a].y * h)
      ctx.lineTo(NODES[b].x * w, NODES[b].y * h)
      ctx.strokeStyle = hot ? 'rgba(255, 186, 92, 0.95)' : 'rgba(255, 170, 70, 0.28)'
      ctx.lineWidth = (hot ? 2.4 : 1.1) * dpr
      ctx.shadowColor = 'rgba(255, 160, 60, 0.85)'
      ctx.shadowBlur = hot ? 16 * dpr : 0
      ctx.stroke()
    }
    ctx.shadowBlur = 0

    for (let i = list.length - 1; i >= 0; i -= 1) {
      const pulse = list[i]
      pulse.t += cap ? 0.012 : 0.006
      if (pulse.t >= 1) {
        list.splice(i, 1)
        continue
      }
      const from = NODES[pulse.a]
      const to = NODES[pulse.b]
      const x = (from.x + (to.x - from.x) * pulse.t) * w
      const y = (from.y + (to.y - from.y) * pulse.t) * h
      const glow = ctx.createRadialGradient(x, y, 0, x, y, 14 * dpr)
      glow.addColorStop(0, 'rgba(255, 244, 220, 0.95)')
      glow.addColorStop(0.45, cap ? 'rgba(255, 176, 64, 0.7)' : 'rgba(255, 176, 64, 0.35)')
      glow.addColorStop(1, 'rgba(255, 160, 40, 0)')
      ctx.fillStyle = glow
      ctx.beginPath()
      ctx.arc(x, y, 14 * dpr, 0, Math.PI * 2)
      ctx.fill()
    }

    for (const node of NODES) {
      const nx = node.x * w
      const ny = node.y * h
      ctx.beginPath()
      ctx.arc(nx, ny, 4.5 * dpr, 0, Math.PI * 2)
      ctx.fillStyle = '#1a120c'
      ctx.strokeStyle = '#ffc27a'
      ctx.lineWidth = 1.4 * dpr
      ctx.fill()
      ctx.stroke()
    }

    if (cap) {
      const node = NODES[cap.node]
      const slot = CAPS.findIndex((item) => item.id === cap.id)
      const cx = (0.125 + slot * 0.25) * w
      const cy = h * 0.86
      ctx.beginPath()
      ctx.moveTo(node.x * w, node.y * h)
      ctx.bezierCurveTo(node.x * w, h * 0.72, cx, h * 0.7, cx, cy)
      ctx.strokeStyle = 'rgba(255, 196, 120, 0.9)'
      ctx.lineWidth = 1.6 * dpr
      ctx.shadowColor = 'rgba(255, 170, 70, 0.8)'
      ctx.shadowBlur = 12 * dpr
      ctx.stroke()
      ctx.shadowBlur = 0
    }
  }

  useAnimationFrame((time) => {
    clock.current = time
    drawRef.current(time)
  })

  useEffect(() => {
    drawRef.current(clock.current)
  }, [active, loaded.image, size.height, size.width])

  return (
    <div
      ref={hostRef}
      className={className}
      style={{ position: 'relative', width: '100%', height: '100%', minHeight: 480, overflow: 'hidden', background: '#050608', color: '#f6efe4' }}
    >
      <canvas ref={canvasRef} aria-label="Neural lattice" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', display: 'block' }} />
      {loaded.status !== 'ready' ? <PictureStatus status={loaded.status === 'failed' ? 'failed' : 'loading'} /> : null}
      <header style={{ position: 'absolute', left: 22, top: 18, zIndex: 2, maxWidth: 360 }}>
        <div style={{ font: '500 11px Outfit, system-ui, sans-serif', letterSpacing: '0.22em', textTransform: 'uppercase', color: '#ffc58a' }}>
          Signal loom
        </div>
        <h2 style={{ margin: '6px 0 0', fontFamily: 'Fraunces, Georgia, serif', fontWeight: 500, fontSize: 36, letterSpacing: '-0.03em' }}>
          Neural Loom
        </h2>
      </header>
      <div
        style={{
          position: 'absolute',
          left: 16,
          right: 16,
          bottom: 16,
          zIndex: 2,
          display: 'grid',
          gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
          gap: 10,
        }}
      >
        {CAPS.map((cap) => {
          const on = active === cap.id
          return (
            <button
              key={cap.id}
              type="button"
              aria-pressed={pinned === cap.id}
              onPointerEnter={() => setHover(cap.id)}
              onPointerLeave={() => setHover((current) => (current === cap.id ? null : current))}
              onClick={() => setPinned((current) => (current === cap.id ? null : cap.id))}
              style={{
                textAlign: 'left',
                cursor: 'pointer',
                color: '#f8f1e7',
                background: on ? 'rgba(28, 16, 8, 0.82)' : 'rgba(8, 9, 12, 0.62)',
                border: `1px solid ${on ? 'rgba(255, 190, 110, 0.85)' : 'rgba(255, 236, 214, 0.14)'}`,
                borderRadius: 16,
                padding: '12px 12px 14px',
                boxShadow: on ? '0 0 28px rgba(255, 150, 50, 0.28)' : 'none',
                backdropFilter: 'blur(10px)',
              }}
            >
              <div style={{ font: '600 10px Outfit, system-ui, sans-serif', letterSpacing: '0.16em', textTransform: 'uppercase', color: '#ffbf74' }}>
                {on ? 'Routing' : 'Capability'}
              </div>
              <div style={{ marginTop: 6, fontFamily: 'Fraunces, Georgia, serif', fontSize: 16, lineHeight: 1.15 }}>{cap.label}</div>
              <p style={{ margin: '6px 0 0', font: '400 12px Outfit, system-ui, sans-serif', lineHeight: 1.4, color: 'rgba(246, 239, 228, 0.78)' }}>{cap.copy}</p>
            </button>
          )
        })}
      </div>
    </div>
  )
}

export const neuralLoom: EffectDefinition = {
  id: 'neural-loom',
  name: 'Neural Loom',
  summary: 'Hover a capability card and amber signal pulses race the obsidian lattice toward that route.',
  drivers: ['pointer', 'hover', 'time'],
  componentName: 'NeuralLoom',
  Component: NeuralLoom,
}
