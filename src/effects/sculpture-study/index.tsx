import { useEffect, useRef, useState } from 'react'
import type { EffectDefinition } from '../../types'
import { drawCover, useLoadedImage } from '../../lib/image'
import { effectArt } from '../../lib/photos'
import { PictureStatus, clamp, useAnimationFrame, useElementSize, usePrefersReducedMotion } from '../../lib/scroll'

type Finish = 'obsidian' | 'titanium' | 'alabaster'

const FINISHES: readonly { id: Finish; label: string; filter: string; spot: string }[] = [
  { id: 'obsidian', label: 'Obsidian', filter: 'contrast(1.14) brightness(0.9) saturate(0.75)', spot: 'rgba(255, 236, 214, 0.55)' },
  { id: 'titanium', label: 'Titanium', filter: 'contrast(1.2) brightness(1.05) saturate(0.15)', spot: 'rgba(226, 238, 246, 0.7)' },
  { id: 'alabaster', label: 'Alabaster', filter: 'contrast(0.96) brightness(1.28) saturate(0.28) sepia(0.18)', spot: 'rgba(255, 250, 240, 0.8)' },
]

/** Drag the pedestal, steer the specular angle, and switch the specimen finish. */
export function SculptureStudy({ src = effectArt('sculpture-study'), className }: { src?: string; className?: string }) {
  const hostRef = useRef<HTMLDivElement>(null)
  const frameRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const drag = useRef<{ x: number; y: number } | null>(null)
  const held = useRef(false)
  const pose = useRef({ x: 8, y: -14 })
  const light = useRef({ x: 0.72, y: 0.28 })
  const size = useElementSize(hostRef)
  const loaded = useLoadedImage(src)
  const reduced = usePrefersReducedMotion()
  const [finish, setFinish] = useState<Finish>('obsidian')
  const [readout, setReadout] = useState({ az: -14, el: 8, lux: 72 })

  function applyPose(x: number, y: number) {
    pose.current = { x, y }
    const frame = frameRef.current
    if (frame) frame.style.transform = `rotateX(${x.toFixed(2)}deg) rotateY(${y.toFixed(2)}deg)`
    setReadout({ az: Math.round(y), el: Math.round(x), lux: Math.round(light.current.x * 100) })
  }

  useAnimationFrame((time) => {
    if (held.current || reduced) return
    const x = 8 + Math.sin(time / 3800) * 2.5
    const y = Math.sin(time / 2600) * 12
    pose.current = { x, y }
    const frame = frameRef.current
    if (frame) frame.style.transform = `rotateX(${x.toFixed(2)}deg) rotateY(${y.toFixed(2)}deg)`
  })

  useEffect(() => {
    const canvas = canvasRef.current
    const image = loaded.image
    if (!canvas || !image || size.width < 2 || size.height < 2) return
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const w = Math.max(2, Math.round(size.width * 0.72 * dpr))
    const h = Math.max(2, Math.round(size.height * 0.78 * dpr))
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w
      canvas.height = h
    }
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const spec = FINISHES.find((item) => item.id === finish) ?? FINISHES[0]
    drawCover(ctx, image, w, h)
    const lx = light.current.x * w
    const ly = light.current.y * h
    const shade = ctx.createRadialGradient(lx, ly, w * 0.05, w * 0.45, h * 0.55, w * 0.75)
    shade.addColorStop(0, 'rgba(255,255,255,0.05)')
    shade.addColorStop(1, 'rgba(12, 10, 8, 0.45)')
    ctx.globalCompositeOperation = 'multiply'
    ctx.fillStyle = shade
    ctx.fillRect(0, 0, w, h)
    const spot = ctx.createRadialGradient(lx, ly, 0, lx, ly, w * 0.28)
    spot.addColorStop(0, spec.spot)
    spot.addColorStop(0.45, 'rgba(255,255,255,0.08)')
    spot.addColorStop(1, 'rgba(255,255,255,0)')
    ctx.globalCompositeOperation = 'screen'
    ctx.fillStyle = spot
    ctx.fillRect(0, 0, w, h)
    ctx.globalCompositeOperation = 'source-over'
  }, [finish, loaded.image, readout, size.height, size.width])

  const spec = FINISHES.find((item) => item.id === finish) ?? FINISHES[0]

  return (
    <div
      ref={hostRef}
      className={className}
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        minHeight: 480,
        overflow: 'hidden',
        backgroundColor: '#e6e0d4',
        backgroundImage:
          'linear-gradient(rgba(28,26,22,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(28,26,22,0.08) 1px, transparent 1px)',
        backgroundSize: '48px 48px',
        color: '#1c1a16',
      }}
    >
      <div style={{ position: 'absolute', left: 20, top: 16, font: '500 11px Outfit, system-ui, sans-serif', letterSpacing: '0.2em', textTransform: 'uppercase' }}>
        Specimen FS-14
      </div>
      <div style={{ position: 'absolute', right: 20, top: 16, textAlign: 'right', font: '500 12px JetBrains Mono, ui-monospace, monospace' }}>
        <div>AZ {readout.az}°</div>
        <div>EL {readout.el}°</div>
        <div>LUX {readout.lux}</div>
      </div>
      <div style={{ position: 'absolute', inset: '64px 7% 76px', perspective: 1200 }}>
        <div ref={frameRef} style={{ width: '100%', height: '100%', transformStyle: 'preserve-3d', transform: 'rotateX(8deg) rotateY(-14deg)' }}>
          <div
            onPointerDown={(event) => {
              held.current = true
              const rect = event.currentTarget.getBoundingClientRect()
              drag.current = { x: (event.clientX - rect.left) / rect.width, y: (event.clientY - rect.top) / rect.height }
              event.currentTarget.setPointerCapture(event.pointerId)
            }}
            onPointerMove={(event) => {
              const rect = event.currentTarget.getBoundingClientRect()
              const x = (event.clientX - rect.left) / rect.width
              const y = (event.clientY - rect.top) / rect.height
              light.current = { x: clamp(x, 0.04, 0.96), y: clamp(y, 0.04, 0.96) }
              if (!drag.current) {
                setReadout((prev) => ({ ...prev, lux: Math.round(x * 100) }))
                return
              }
              applyPose(
                clamp(pose.current.x + (y - drag.current.y) * -28, -26, 26),
                clamp(pose.current.y + (x - drag.current.x) * 42, -46, 46),
              )
              drag.current = { x, y }
            }}
            onPointerUp={() => {
              drag.current = null
            }}
            style={{
              width: '100%',
              height: '100%',
              borderRadius: 18,
              overflow: 'hidden',
              cursor: 'grab',
              touchAction: 'none',
              boxShadow: '0 30px 70px rgba(40, 32, 24, 0.28)',
              border: '1px solid rgba(255,255,255,0.7)',
              background: '#111',
            }}
          >
            <canvas ref={canvasRef} aria-label="Kinetic form study" style={{ width: '100%', height: '100%', display: 'block', filter: spec.filter }} />
            {loaded.status !== 'ready' ? <PictureStatus status={loaded.status === 'failed' ? 'failed' : 'loading'} /> : null}
          </div>
        </div>
      </div>
      <div style={{ position: 'absolute', left: 16, right: 16, bottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 12 }}>
        <div style={{ font: '500 12px Outfit, system-ui, sans-serif', letterSpacing: '0.08em', textTransform: 'uppercase' }}>Drag to orbit · move to light</div>
        <div style={{ display: 'flex', gap: 8 }}>
          {FINISHES.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={finish === item.id}
              onClick={() => setFinish(item.id)}
              style={{
                cursor: 'pointer',
                borderRadius: 999,
                border: `1px solid ${finish === item.id ? '#1c1a16' : 'rgba(28,26,22,0.25)'}`,
                background: finish === item.id ? '#1c1a16' : 'rgba(255,252,247,0.72)',
                color: finish === item.id ? '#f4efe6' : '#1c1a16',
                padding: '8px 14px',
                font: '600 12px Outfit, system-ui, sans-serif',
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
              }}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

export const sculptureStudy: EffectDefinition = {
  id: 'sculpture-study',
  name: 'Kinetic Form Study',
  summary: 'Orbit the pedestal, steer the specular light, and switch obsidian, titanium, or alabaster.',
  drivers: ['pointer', 'drag', 'time'],
  componentName: 'SculptureStudy',
  Component: SculptureStudy,
}
