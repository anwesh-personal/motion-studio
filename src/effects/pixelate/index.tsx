import { useRef, useState } from 'react'
import type { EffectDefinition } from '../../types'
import { drawCover, useLoadedImage } from '../../lib/image'
import { effectArt } from '../../lib/photos'
import { PictureStatus, useAnimationFrame, useElementSize } from '../../lib/scroll'

const levels = [32, 18, 10, 5, 1]

/** Pixelated artwork with a live sharp pointer loupe; click to step the global pixel resolution up or down. */
export function Pixelate({ src = effectArt('pixelate'), className }: { src?: string; className?: string }) {
  const hostRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [levelIdx, setLevelIdx] = useState(0)
  const blockTarget = useRef(levels[0])
  blockTarget.current = levels[levelIdx]
  const currentBlock = useRef(levels[0])
  const pointer = useRef({ x: 0.5, y: 0.5, active: false })
  const size = useElementSize(hostRef)
  const loaded = useLoadedImage(src)

  useAnimationFrame(() => {
    const canvas = canvasRef.current
    const image = loaded.image
    if (!canvas || !image || size.width < 2 || size.height < 2) return
    const w = Math.min(820, Math.round(size.width))
    const h = Math.min(540, Math.round(size.height))
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w
      canvas.height = h
    }
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    currentBlock.current += (blockTarget.current - currentBlock.current) * 0.15
    const b = Math.max(1, Math.round(currentBlock.current))

    if (b <= 1) {
      ctx.imageSmoothingEnabled = true
      drawCover(ctx, image, w, h)
    } else {
      const sw = Math.max(1, Math.round(w / b))
      const sh = Math.max(1, Math.round(h / b))
      const tiny = document.createElement('canvas')
      tiny.width = sw
      tiny.height = sh
      const tctx = tiny.getContext('2d')
      if (!tctx) return
      drawCover(tctx, image, sw, sh)
      ctx.imageSmoothingEnabled = false
      ctx.drawImage(tiny, 0, 0, sw, sh, 0, 0, w, h)
    }

    // Live sharp focus loupe around pointer
    if (pointer.current.active && b > 1) {
      const lx = pointer.current.x * w
      const ly = pointer.current.y * h
      const r = Math.min(w, h) * 0.22
      ctx.save()
      ctx.beginPath()
      ctx.arc(lx, ly, r, 0, Math.PI * 2)
      ctx.clip()
      ctx.imageSmoothingEnabled = true
      drawCover(ctx, image, w, h)
      ctx.restore()

      ctx.strokeStyle = 'rgba(231, 255, 106, 0.85)'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.arc(lx, ly, r, 0, Math.PI * 2)
      ctx.stroke()
    }
  })

  return (
    <div
      ref={hostRef}
      className={className}
      onClick={() => setLevelIdx((v) => (v + 1) % levels.length)}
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
      style={{ position: 'relative', width: '100%', height: '100%', minHeight: 480, background: '#090a0d', overflow: 'hidden', cursor: 'pointer' }}
    >
      <canvas ref={canvasRef} aria-label="Pixelated picture" style={{ width: '100%', height: '100%', display: 'block', objectFit: 'cover' }} />
      {loaded.status !== 'ready' ? <PictureStatus status={loaded.status === 'failed' ? 'failed' : 'loading'} /> : null}
      <div
        style={{
          position: 'absolute',
          left: 16,
          bottom: 16,
          background: 'rgba(8, 10, 14, 0.75)',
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
        Hover for sharp loupe · Click to step blocks ({levels[levelIdx]}px)
      </div>
    </div>
  )
}

export const pixelate: EffectDefinition = {
  id: 'pixelate',
  name: 'Pixelate',
  summary: 'Hover to inspect full sharpness through a clarity loupe; click to smoothly step the pixel block size.',
  drivers: ['pointer'],
  componentName: 'Pixelate',
  Component: Pixelate,
}
