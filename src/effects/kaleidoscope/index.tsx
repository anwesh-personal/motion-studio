import { useRef, useState } from 'react'
import type { EffectDefinition } from '../../types'
import { useLoadedImage } from '../../lib/image'
import { effectArt } from '../../lib/photos'
import { PictureStatus, useAnimationFrame, useElementSize } from '../../lib/scroll'

const symmetryModes = [8, 12, 16]

/** Mirrored radial wedges sample the artwork in real time; move to steer zoom & angle, click to change symmetry. */
export function Kaleidoscope({ src = effectArt('kaleidoscope'), className }: { src?: string; className?: string }) {
  const hostRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const pointer = useRef({ x: 0.5, y: 0.5 })
  const smooth = useRef({ x: 0.5, y: 0.5 })
  const [modeIndex, setModeIndex] = useState(1)
  const slices = symmetryModes[modeIndex]
  const slicesRef = useRef(slices)
  slicesRef.current = slices
  const size = useElementSize(hostRef)
  const loaded = useLoadedImage(src)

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

    smooth.current.x += (pointer.current.x - smooth.current.x) * 0.08
    smooth.current.y += (pointer.current.y - smooth.current.y) * 0.08

    ctx.fillStyle = '#07080c'
    ctx.fillRect(0, 0, w, h)

    const cx = w / 2
    const cy = h / 2
    const radius = Math.hypot(cx, cy) + 8
    const count = slicesRef.current
    const step = (Math.PI * 2) / count
    const baseRot = time * 0.00022 + (smooth.current.x - 0.5) * 1.4
    const zoom = 1.15 + smooth.current.y * 0.65
    const panX = Math.cos(time * 0.00035) * 50 + (smooth.current.x - 0.5) * 140
    const panY = Math.sin(time * 0.00028) * 50 + (smooth.current.y - 0.5) * 140

    ctx.save()
    ctx.translate(cx, cy)
    for (let i = 0; i < count; i += 1) {
      ctx.save()
      ctx.rotate(baseRot + i * step)
      if (i % 2 === 1) ctx.scale(1, -1)
      ctx.beginPath()
      ctx.moveTo(0, 0)
      ctx.arc(0, 0, radius, -step * 0.52, step * 0.52)
      ctx.closePath()
      ctx.clip()

      const drawW = radius * zoom
      const drawH = (image.height / Math.max(1, image.width)) * drawW
      ctx.drawImage(image, -drawW * 0.25 + panX, -drawH * 0.5 + panY, drawW, drawH)
      ctx.restore()
    }
    ctx.restore()

    // Subtle radial optical vignette
    const vig = ctx.createRadialGradient(cx, cy, Math.min(w, h) * 0.25, cx, cy, radius)
    vig.addColorStop(0, 'rgba(0,0,0,0)')
    vig.addColorStop(1, 'rgba(5,6,10,0.68)')
    ctx.fillStyle = vig
    ctx.fillRect(0, 0, w, h)
  })

  return (
    <div
      ref={hostRef}
      className={className}
      onClick={() => setModeIndex((v) => (v + 1) % symmetryModes.length)}
      onPointerMove={(event) => {
        const rect = event.currentTarget.getBoundingClientRect()
        pointer.current = {
          x: (event.clientX - rect.left) / rect.width,
          y: (event.clientY - rect.top) / rect.height,
        }
      }}
      style={{ position: 'relative', width: '100%', height: '100%', minHeight: 480, background: '#07080c', overflow: 'hidden', cursor: 'pointer' }}
    >
      <canvas ref={canvasRef} aria-label="Kaleidoscope" style={{ width: '100%', height: '100%', display: 'block' }} />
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
        Move to refract · Click for {slices}-fold symmetry
      </div>
    </div>
  )
}

export const kaleidoscope: EffectDefinition = {
  id: 'kaleidoscope',
  name: 'Kaleidoscope',
  summary: 'Mirrored radial wedges refract the artwork live; move to steer zoom and rotation, click to cycle symmetry.',
  drivers: ['pointer', 'time'],
  componentName: 'Kaleidoscope',
  Component: Kaleidoscope,
}
