import { useRef, useState, type MouseEvent } from 'react'
import type { EffectDefinition } from '../../types'
import { drawCover, useLoadedImage } from '../../lib/image'
import { effectArt } from '../../lib/photos'
import { PictureStatus, useAnimationFrame, useElementSize } from '../../lib/scroll'

type Shard = {
  pts: [number, number][]
  cx: number
  cy: number
  x: number
  y: number
  vx: number
  vy: number
  rot: number
  vr: number
  scale: number
}

/** Click anywhere on the photograph to shatter it into tumbling glass shards radiating from the impact point. */
export function Shatter({ src = effectArt('shatter'), className }: { src?: string; className?: string }) {
  const hostRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const shardsRef = useRef<Shard[] | null>(null)
  const reassembling = useRef(false)
  const [cracked, setCracked] = useState(false)
  const size = useElementSize(hostRef)
  const loaded = useLoadedImage(src)

  useAnimationFrame(() => {
    const canvas = canvasRef.current
    const image = loaded.image
    if (!canvas || !image || size.width < 2 || size.height < 2) return
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const w = Math.round(size.width * dpr)
    const h = Math.round(size.height * dpr)
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w
      canvas.height = h
    }
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    ctx.fillStyle = '#07080c'
    ctx.fillRect(0, 0, w, h)

    const shards = shardsRef.current
    if (!shards) {
      drawCover(ctx, image, w, h)
      return
    }

    let settled = true
    for (const s of shards) {
      if (reassembling.current) {
        s.x += (0 - s.x) * 0.16
        s.y += (0 - s.y) * 0.16
        s.rot += (0 - s.rot) * 0.16
        s.scale += (1 - s.scale) * 0.16
        if (Math.hypot(s.x, s.y) > 0.6 || Math.abs(s.rot) > 0.01) settled = false
      } else {
        s.x += s.vx
        s.y += s.vy
        s.vy += 0.32 * dpr
        s.vx *= 0.985
        s.vy *= 0.985
        s.rot += s.vr
        s.vr *= 0.985
        s.scale = Math.max(0.75, s.scale * 0.996)
      }

      ctx.save()
      ctx.translate(s.cx * w + s.x, s.cy * h + s.y)
      ctx.rotate(s.rot)
      ctx.scale(s.scale, s.scale)
      ctx.translate(-s.cx * w, -s.cy * h)

      ctx.beginPath()
      s.pts.forEach(([px, py], i) => {
        if (i === 0) ctx.moveTo(px * w, py * h)
        else ctx.lineTo(px * w, py * h)
      })
      ctx.closePath()
      ctx.save()
      ctx.clip()
      drawCover(ctx, image, w, h)
      ctx.restore()

      // Specular glass edge highlight
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.42)'
      ctx.lineWidth = 1.4 * dpr
      ctx.stroke()
      ctx.restore()
    }

    if (reassembling.current && settled) {
      shardsRef.current = null
      reassembling.current = false
      setCracked(false)
    }
  })

  function handleClick(event: MouseEvent<HTMLDivElement>) {
    if (shardsRef.current && !reassembling.current) {
      reassembling.current = true
      return
    }
    const rect = event.currentTarget.getBoundingClientRect()
    const ix = (event.clientX - rect.left) / rect.width
    const iy = (event.clientY - rect.top) / rect.height

    // Build a 6×4 jittered grid split into crisp triangular shards
    const cols = 6
    const rows = 4
    const grid: [number, number][][] = []
    for (let r = 0; r <= rows; r += 1) {
      const rowPts: [number, number][] = []
      for (let c = 0; c <= cols; c += 1) {
        const edge = r === 0 || r === rows || c === 0 || c === cols
        const jx = edge ? 0 : (Math.random() - 0.5) * 0.08
        const jy = edge ? 0 : (Math.random() - 0.5) * 0.09
        rowPts.push([c / cols + jx, r / rows + jy])
      }
      grid.push(rowPts)
    }

    const next: Shard[] = []
    const addTri = (a: [number, number], b: [number, number], c: [number, number]) => {
      const cx = (a[0] + b[0] + c[0]) / 3
      const cy = (a[1] + b[1] + c[1]) / 3
      const dx = cx - ix
      const dy = cy - iy
      const dist = Math.hypot(dx, dy) || 0.05
      const impulse = Math.min(26, 6 + 6 / (dist + 0.15))
      next.push({
        pts: [a, b, c],
        cx,
        cy,
        x: 0,
        y: 0,
        vx: (dx / dist) * impulse + (Math.random() - 0.5) * 4,
        vy: (dy / dist) * impulse - 4 + (Math.random() - 0.5) * 4,
        rot: 0,
        vr: (Math.random() - 0.5) * 0.16,
        scale: 1,
      })
    }

    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        const tl = grid[r][c]
        const tr = grid[r][c + 1]
        const bl = grid[r + 1][c]
        const br = grid[r + 1][c + 1]
        if ((r + c) % 2 === 0) {
          addTri(tl, tr, br)
          addTri(tl, br, bl)
        } else {
          addTri(tl, tr, bl)
          addTri(tr, br, bl)
        }
      }
    }

    reassembling.current = false
    shardsRef.current = next
    setCracked(true)
  }

  return (
    <div
      ref={hostRef}
      className={className}
      onClick={handleClick}
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        minHeight: 480,
        background: '#07080c',
        overflow: 'hidden',
        cursor: 'pointer',
      }}
    >
      <canvas ref={canvasRef} aria-label="Shatter" style={{ width: '100%', height: '100%', display: 'block' }} />
      {loaded.status !== 'ready' ? <PictureStatus status={loaded.status === 'failed' ? 'failed' : 'loading'} /> : null}
      <div
        style={{
          position: 'absolute',
          left: 16,
          bottom: 16,
          background: 'rgba(8, 10, 14, 0.72)',
          backdropFilter: 'blur(8px)',
          border: '1px solid rgba(244,241,234,0.16)',
          borderRadius: 999,
          padding: '6px 12px',
          color: '#f4f1ea',
          font: '500 11px Outfit, sans-serif',
          letterSpacing: '0.12em',
          textTransform: 'uppercase',
          pointerEvents: 'none',
        }}
      >
        {cracked ? 'Click to magnetically reassemble' : 'Click anywhere to shatter'}
      </div>
    </div>
  )
}

export const shatter: EffectDefinition = {
  id: 'shatter',
  name: 'Shatter',
  summary: 'Click anywhere on the photograph to fracture it into 48 glass shards radiating from the impact point.',
  drivers: ['pointer'],
  componentName: 'Shatter',
  Component: Shatter,
}
