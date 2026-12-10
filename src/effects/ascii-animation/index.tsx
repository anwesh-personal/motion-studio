import { useEffect, useRef, useState } from 'react'
import type { EffectDefinition } from '../../types'
import { useLoadedImage } from '../../lib/image'
import { effectArt } from '../../lib/photos'
import { PictureStatus, useElementSize, usePrefersReducedMotion } from '../../lib/scroll'

const charset = ' .:-=+*#%@'

function drawHorse(ctx: CanvasRenderingContext2D, w: number, h: number, time: number) {
  ctx.fillStyle = '#0b0b0a'
  ctx.fillRect(0, 0, w, h)
  ctx.fillStyle = '#f2efe8'
  const cycle = time / 700
  const bob = Math.sin(cycle * Math.PI * 2) * h * 0.03
  const cx = w * 0.48
  const cy = h * 0.52 + bob
  ctx.beginPath()
  ctx.ellipse(cx, cy, w * 0.16, h * 0.12, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.beginPath()
  ctx.moveTo(cx + w * 0.06, cy)
  ctx.lineTo(cx + w * 0.16, cy - h * 0.2)
  ctx.lineTo(cx + w * 0.22, cy - h * 0.16)
  ctx.lineTo(cx + w * 0.12, cy + h * 0.05)
  ctx.fill()
  ctx.beginPath()
  ctx.ellipse(cx + w * 0.22, cy - h * 0.2, w * 0.07, h * 0.045, -0.3, 0, Math.PI * 2)
  ctx.fill()
  ctx.beginPath()
  ctx.moveTo(cx + w * 0.2, cy - h * 0.24)
  ctx.lineTo(cx + w * 0.21, cy - h * 0.32)
  ctx.lineTo(cx + w * 0.25, cy - h * 0.22)
  ctx.fill()
  const legs = [
    { x: -0.1, phase: 0 },
    { x: -0.02, phase: Math.PI },
    { x: 0.05, phase: Math.PI * 0.45 },
    { x: 0.12, phase: Math.PI * 1.45 },
  ]
  for (const leg of legs) {
    const swing = Math.sin(cycle * Math.PI * 2 + leg.phase) * 0.65
    ctx.save()
    ctx.translate(cx + w * leg.x, cy + h * 0.08)
    ctx.rotate(swing)
    ctx.fillRect(-w * 0.012, 0, w * 0.025, h * 0.22)
    ctx.restore()
  }
  ctx.strokeStyle = '#f2efe8'
  ctx.lineWidth = Math.max(1, w * 0.018)
  ctx.beginPath()
  ctx.moveTo(cx - w * 0.15, cy)
  ctx.quadraticCurveTo(cx - w * 0.26, cy + Math.sin(cycle * 8) * h * 0.04, cx - w * 0.18, cy + h * 0.16)
  ctx.stroke()
  ctx.fillRect(0, h * 0.82, w, 1)
}

/** Redraw a moving picture as text characters. Pass a video src or a draw function. */
export function AsciiAnimation({
  src,
  draw = drawHorse,
  cols = 96,
  rows = 40,
  className,
}: {
  src?: string
  draw?: (ctx: CanvasRenderingContext2D, w: number, h: number, time: number) => void
  cols?: number
  rows?: number
  className?: string
}) {
  const hostRef = useRef<HTMLDivElement>(null)
  const preRef = useRef<HTMLPreElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const size = useElementSize(hostRef)
  const reduced = usePrefersReducedMotion()
  const picture = useLoadedImage(effectArt('ascii-animation'))
  const [videoStatus, setVideoStatus] = useState<'empty' | 'loading' | 'ready' | 'failed'>(src ? 'loading' : 'empty')

  useEffect(() => {
    const video = videoRef.current
    if (!src || !video) {
      setVideoStatus('empty')
      return
    }
    setVideoStatus('loading')
    const onReady = () => setVideoStatus('ready')
    const onError = () => setVideoStatus('failed')
    video.addEventListener('loadeddata', onReady)
    video.addEventListener('error', onError)
    video.src = src
    return () => {
      video.removeEventListener('loadeddata', onReady)
      video.removeEventListener('error', onError)
    }
  }, [src])

  useEffect(() => {
    const pre = preRef.current
    if (!pre) return
    const sample = document.createElement('canvas')
    sample.width = cols
    sample.height = rows
    const ctx = sample.getContext('2d', { willReadFrequently: true })
    if (!ctx) return
    let frame = 0
    const render = (time: number) => {
      const video = videoRef.current
      ctx.fillStyle = '#0b0b0a'
      ctx.fillRect(0, 0, cols, rows)
      if (src && video && video.readyState >= 2) {
        ctx.drawImage(video, 0, 0, cols, rows)
      } else if (picture.image) {
        ctx.drawImage(picture.image, 0, 0, cols, rows)
      } else if (!src) {
        draw(ctx, cols, rows, reduced ? 0 : time)
      }
      let text = ''
      try {
        const data = ctx.getImageData(0, 0, cols, rows).data
        for (let y = 0; y < rows; y += 1) {
          for (let x = 0; x < cols; x += 1) {
            const i = (y * cols + x) * 4
            const lum = (data[i] * 0.299 + data[i + 1] * 0.587 + data[i + 2] * 0.114) / 255
            text += charset[Math.min(charset.length - 1, Math.floor(lum * charset.length))]
          }
          text += '\n'
        }
      } catch {
        text = 'Image failed to load'
      }
      pre.textContent = text
      if (!reduced) frame = requestAnimationFrame(render)
    }
    if (reduced) render(0)
    else frame = requestAnimationFrame(render)
    return () => cancelAnimationFrame(frame)
  }, [cols, draw, picture.image, reduced, rows, src, videoStatus])

  const fontSize = size.width > 0 ? Math.min(size.width / (cols * 0.62), size.height / rows) : 12

  return (
    <div
      ref={hostRef}
      className={className}
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        minHeight: 480,
        background: '#0b0b0a',
        color: '#f2efe8',
        display: 'grid',
        placeItems: 'center',
        overflow: 'hidden',
      }}
    >
      {src ? <video ref={videoRef} muted playsInline loop autoPlay style={{ display: 'none' }} /> : null}
      {videoStatus === 'failed' ? <PictureStatus status="failed" /> : null}
      {videoStatus === 'loading' ? <PictureStatus status="loading" /> : null}
      <pre
        ref={preRef}
        aria-label="ASCII animation"
        style={{
          margin: 0,
          fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
          fontSize,
          lineHeight: 1,
          letterSpacing: 0,
          whiteSpace: 'pre',
        }}
      />
    </div>
  )
}

export const asciiAnimation: EffectDefinition = {
  id: 'ascii-animation',
  name: 'ASCII animation',
  summary: 'A moving picture redrawn with text characters.',
  drivers: ['time'],
  componentName: 'AsciiAnimation',
  Component: AsciiAnimation,
}
