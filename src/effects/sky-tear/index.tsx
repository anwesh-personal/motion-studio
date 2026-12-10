import { useRef, useState } from 'react'
import type { EffectDefinition } from '../../types'
import { drawCover, useLoadedImage } from '../../lib/image'
import { effectArt } from '../../lib/photos'
import { PictureStatus, useAnimationFrame, useElementSize } from '../../lib/scroll'

type TearNode = { x: number; y: number; r: number; age: number; angle: number }

/** Move or drag to rip open the twilight veil and reveal the world underneath. */
export function SkyTear({ src = effectArt('sky-tear'), className }: { src?: string; className?: string }) {
  const hostRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const nodes = useRef<TearNode[]>([])
  const pointer = useRef({ x: 0.5, y: 0.45, active: false, down: false })
  const size = useElementSize(hostRef)
  const loaded = useLoadedImage(src)
  const [tornCount, setTornCount] = useState(0)

  useAnimationFrame((time) => {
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

    // 1. Draw the full vivid hidden artwork
    drawCover(ctx, image, w, h)

    // 2. Build the atmospheric twilight sky veil on an offscreen layer so we can rip clean holes in it
    const veil = document.createElement('canvas')
    veil.width = w
    veil.height = h
    const vctx = veil.getContext('2d')
    if (!vctx) return

    const grad = vctx.createLinearGradient(0, 0, w * 0.35, h)
    grad.addColorStop(0, '#0c1324')
    grad.addColorStop(0.55, '#192840')
    grad.addColorStop(1, '#263952')
    vctx.fillStyle = grad
    vctx.fillRect(0, 0, w, h)

    // Subtle drifting cloud bands on the veil
    for (let i = 0; i < 6; i += 1) {
      const cx = ((i * 230 + time * 0.015 * (i % 2 ? 1 : -1)) % (w + 300)) - 150
      const cy = h * (0.14 + i * 0.14)
      const cloud = vctx.createRadialGradient(cx, cy, 10, cx, cy, w * 0.32)
      cloud.addColorStop(0, 'rgba(180, 206, 232, 0.12)')
      cloud.addColorStop(1, 'rgba(180, 206, 232, 0)')
      vctx.fillStyle = cloud
      vctx.fillRect(0, 0, w, h)
    }

    // Seed a gentle inviting tear in the center before user interacts
    const activeNodes = nodes.current
    const px = pointer.current.x * w
    const py = pointer.current.y * h

    // Slowly heal oldest hover nodes (dragged tears stay longer)
    for (let i = activeNodes.length - 1; i >= 0; i -= 1) {
      activeNodes[i].age += 1
      if (activeNodes[i].age > 240) activeNodes.splice(i, 1)
    }

    const drawJaggedBlob = (
      target: CanvasRenderingContext2D,
      cx: number,
      cy: number,
      radius: number,
      seed: number,
    ) => {
      const steps = 18
      target.beginPath()
      for (let i = 0; i <= steps; i += 1) {
        const a = (i / steps) * Math.PI * 2
        const jag =
          1 +
          Math.sin(a * 5 + seed * 3.1) * 0.16 +
          Math.cos(a * 9 - seed * 2.3) * 0.09
        const rx = cx + Math.cos(a) * radius * jag * 1.25
        const ry = cy + Math.sin(a) * radius * jag * 0.85
        if (i === 0) target.moveTo(rx, ry)
        else target.lineTo(rx, ry)
      }
      target.closePath()
    }

    // Cut out jagged tears from the veil (must use opaque #000 fillStyle for destination-out!)
    vctx.save()
    vctx.globalCompositeOperation = 'destination-out'
    vctx.fillStyle = '#000'

    if (!pointer.current.active && activeNodes.length === 0) {
      // Idle pulsing slit in the sky so the effect is unmistakable on frame 1
      const idleR = (86 + Math.sin(time / 650) * 16) * dpr
      drawJaggedBlob(vctx, w * 0.5, h * 0.48, idleR, time / 1800)
      vctx.fill()
    }

    for (const node of activeNodes) {
      const life = 1 - node.age / 240
      const radius = node.r * dpr * Math.min(1, life * 3)
      drawJaggedBlob(vctx, node.x * w, node.y * h, radius, node.angle)
      vctx.fill()
    }

    if (pointer.current.active) {
      const liveR = (pointer.current.down ? 104 : 74) * dpr
      drawJaggedBlob(vctx, px, py, liveR, time / 900)
      vctx.fill()
    }
    vctx.restore()

    // Composite the torn sky veil over the vivid artwork FIRST
    ctx.drawImage(veil, 0, 0)

    // Draw glowing torn-paper rim ON TOP of the fracture seam
    ctx.save()
    const drawRim = (cx: number, cy: number, radius: number, seed: number, alpha: number) => {
      drawJaggedBlob(ctx, cx, cy, radius + 2 * dpr, seed)
      ctx.strokeStyle = `rgba(244, 241, 234, ${alpha * 0.85})`
      ctx.lineWidth = 2.6 * dpr
      ctx.shadowColor = 'rgba(231, 255, 106, 0.75)'
      ctx.shadowBlur = 18 * dpr
      ctx.stroke()
    }

    if (!pointer.current.active && activeNodes.length === 0) {
      const idleR = (86 + Math.sin(time / 650) * 16) * dpr
      drawRim(w * 0.5, h * 0.48, idleR, time / 1800, 0.9)
    }
    for (const node of activeNodes) {
      const life = 1 - node.age / 240
      drawRim(node.x * w, node.y * h, node.r * dpr * Math.min(1, life * 3), node.angle, life * 0.7)
    }
    if (pointer.current.active) {
      const liveR = (pointer.current.down ? 104 : 74) * dpr
      drawRim(px, py, liveR, time / 900, 0.95)
    }
    ctx.restore()
  })

  function addTear(clientX: number, clientY: number, rect: DOMRect, big: boolean) {
    const x = (clientX - rect.left) / rect.width
    const y = (clientY - rect.top) / rect.height
    const last = nodes.current[nodes.current.length - 1]
    if (!last || Math.hypot(last.x - x, last.y - y) > 0.022) {
      nodes.current.push({
        x,
        y,
        r: big ? 84 + Math.random() * 26 : 44 + Math.random() * 22,
        age: 0,
        angle: Math.random() * 10,
      })
      if (nodes.current.length > 48) nodes.current.shift()
      setTornCount(nodes.current.length)
    }
  }

  return (
    <div
      ref={hostRef}
      className={className}
      onPointerDown={(event) => {
        const rect = event.currentTarget.getBoundingClientRect()
        pointer.current = {
          x: (event.clientX - rect.left) / rect.width,
          y: (event.clientY - rect.top) / rect.height,
          active: true,
          down: true,
        }
        addTear(event.clientX, event.clientY, rect, true)
      }}
      onPointerUp={() => {
        pointer.current.down = false
      }}
      onPointerMove={(event) => {
        const rect = event.currentTarget.getBoundingClientRect()
        pointer.current.x = (event.clientX - rect.left) / rect.width
        pointer.current.y = (event.clientY - rect.top) / rect.height
        pointer.current.active = true
        addTear(event.clientX, event.clientY, rect, pointer.current.down)
      }}
      onPointerLeave={() => {
        pointer.current.active = false
        pointer.current.down = false
      }}
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        minHeight: 480,
        overflow: 'hidden',
        background: '#0c1324',
        cursor: 'crosshair',
        touchAction: 'none',
      }}
    >
      <canvas ref={canvasRef} aria-label="Sky tear" style={{ width: '100%', height: '100%', display: 'block' }} />
      {loaded.status !== 'ready' ? <PictureStatus status={loaded.status === 'failed' ? 'failed' : 'loading'} /> : null}
      <div
        style={{
          position: 'absolute',
          left: 16,
          bottom: 16,
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          zIndex: 4,
        }}
      >
        <span
          style={{
            background: 'rgba(8, 12, 20, 0.65)',
            backdropFilter: 'blur(10px)',
            border: '1px solid rgba(244,241,234,0.16)',
            borderRadius: 999,
            padding: '6px 12px',
            color: '#f4f1ea',
            letterSpacing: '0.12em',
            textTransform: 'uppercase',
            font: '500 11px Outfit, system-ui, sans-serif',
          }}
        >
          Move or drag to rip the sky
        </span>
        {tornCount > 0 ? (
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation()
              nodes.current = []
              setTornCount(0)
            }}
            style={{
              background: 'rgba(231, 255, 106, 0.9)',
              color: '#0b0c0e',
              border: 0,
              borderRadius: 999,
              padding: '6px 12px',
              font: '600 11px Outfit, system-ui, sans-serif',
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
              cursor: 'pointer',
            }}
          >
            Heal
          </button>
        ) : null}
      </div>
    </div>
  )
}

export const skyTear: EffectDefinition = {
  id: 'sky-tear',
  name: 'Sky tear',
  summary: 'Move or drag to rip the twilight sky apart and reveal the luminous world underneath.',
  drivers: ['pointer'],
  componentName: 'SkyTear',
  Component: SkyTear,
}
