import { useEffect, useRef, useState } from 'react'
import type { EffectDefinition } from '../../types'
import { effectArt } from '../../lib/photos'
import { useAnimationFrame, useElementSize, usePrefersReducedMotion } from '../../lib/scroll'

type RegionId = 'us-east' | 'eu-central' | 'ap-south' | 'edge-mesh'
type Phase = 'primary' | 'standby' | 'deploying'

const REGIONS: readonly { id: RegionId; label: string; x: number; y: number }[] = [
  { id: 'us-east', label: 'US-East', x: 0.2, y: 0.64 },
  { id: 'eu-central', label: 'EU-Central', x: 0.48, y: 0.52 },
  { id: 'ap-south', label: 'AP-South', x: 0.76, y: 0.6 },
  { id: 'edge-mesh', label: 'Edge Mesh', x: 0.36, y: 0.8 },
]

/** Click a region to fail over while packet arcs and a throughput sparkline stay live. */
export function CloudCommand({ src = effectArt('cloud-command'), className }: { src?: string; className?: string }) {
  const hostRef = useRef<HTMLDivElement>(null)
  const arcRef = useRef<HTMLCanvasElement>(null)
  const sparkRef = useRef<HTMLCanvasElement>(null)
  const samples = useRef<number[]>([22, 24, 21, 26, 23, 28, 25, 27])
  const primaryRef = useRef<RegionId>('eu-central')
  const size = useElementSize(hostRef)
  const reduced = usePrefersReducedMotion()
  const [primary, setPrimary] = useState<RegionId>('eu-central')
  const [phase, setPhase] = useState<Phase>('primary')
  const [note, setNote] = useState('EU-Central holding primary')
  primaryRef.current = primary

  const timer = useRef(0)
  useEffect(() => () => window.clearTimeout(timer.current), [])

  function deploy(id: RegionId) {
    if (id === primary && phase !== 'deploying') return
    const label = REGIONS.find((item) => item.id === id)?.label ?? id
    setPhase('deploying')
    setNote(`Shifting primary to ${label}`)
    samples.current = [...samples.current.slice(-24), 64]
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => {
      setPrimary(id)
      setPhase('primary')
      setNote(`${label} is primary`)
      samples.current = [...samples.current.slice(-24), 30 + Math.round(Math.random() * 8)]
    }, reduced ? 0 : 700)
  }

  const drawRef = useRef<(time: number) => void>(() => {})
  const clock = useRef(0)
  drawRef.current = (time: number) => {
    const canvas = arcRef.current
    if (!canvas || size.width < 2) return
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const w = Math.max(2, Math.round(size.width * dpr))
    const h = Math.max(2, Math.round(size.height * dpr))
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w
      canvas.height = h
    }
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    ctx.clearRect(0, 0, w, h)
    const pts = REGIONS.map((region) => ({ ...region, px: region.x * w, py: region.y * h }))
    for (let i = 0; i < pts.length; i += 1) {
      for (let j = i + 1; j < pts.length; j += 1) {
        const a = pts[i]
        const b = pts[j]
        const hot = a.id === primaryRef.current || b.id === primaryRef.current
        const mx = (a.px + b.px) / 2
        const my = Math.min(a.py, b.py) - h * 0.12
        ctx.beginPath()
        ctx.moveTo(a.px, a.py)
        ctx.quadraticCurveTo(mx, my, b.px, b.py)
        ctx.strokeStyle = hot ? 'rgba(150, 255, 190, 0.9)' : 'rgba(110, 190, 255, 0.35)'
        ctx.lineWidth = (hot ? 2 : 1) * dpr
        ctx.stroke()
        const t = ((time / 1400) + i * 0.17 + j * 0.11) % 1
        const u = 1 - t
        const x = u * u * a.px + 2 * u * t * mx + t * t * b.px
        const y = u * u * a.py + 2 * u * t * my + t * t * b.py
        ctx.beginPath()
        ctx.arc(x, y, 3.2 * dpr, 0, Math.PI * 2)
        ctx.fillStyle = hot ? '#d6ff6a' : '#8fd4ff'
        ctx.fill()
      }
    }

    const spark = sparkRef.current
    if (!spark) return
    const sw = Math.max(2, Math.round(180 * dpr))
    const sh = Math.max(2, Math.round(48 * dpr))
    if (spark.width !== sw || spark.height !== sh) {
      spark.width = sw
      spark.height = sh
    }
    const sctx = spark.getContext('2d')
    if (!sctx) return
    sctx.clearRect(0, 0, sw, sh)
    const data = samples.current
    sctx.beginPath()
    data.forEach((value, index) => {
      const x = (index / Math.max(1, data.length - 1)) * sw
      const y = sh - (value / 80) * sh
      if (index === 0) sctx.moveTo(x, y)
      else sctx.lineTo(x, y)
    })
    sctx.strokeStyle = '#9dffc8'
    sctx.lineWidth = 1.6 * dpr
    sctx.stroke()
    if (!reduced && Math.round(time / 500) !== Math.round((time - 16) / 500)) {
      const next = 18 + Math.round(12 + Math.sin(time / 400) * 6)
      samples.current = [...data.slice(-28), phase === 'deploying' ? 70 : next]
    }
  }

  useAnimationFrame((time) => {
    clock.current = time
    drawRef.current(time)
  })

  useEffect(() => {
    drawRef.current(clock.current)
  }, [phase, primary, reduced, size.height, size.width])

  return (
    <div ref={hostRef} className={className} style={{ position: 'relative', width: '100%', height: '100%', minHeight: 480, overflow: 'hidden', background: '#02040a', color: '#e7f6ff' }}>
      <img src={src} alt="Global infrastructure" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', filter: 'brightness(0.72) contrast(1.12) saturate(1.15)' }} />
      <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(0,0,0,0.55), transparent 32%)', pointerEvents: 'none' }} />
      <canvas ref={arcRef} aria-label="Packet arcs" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }} />
      <header style={{ position: 'absolute', left: 18, top: 16 }}>
        <div style={{ font: '500 11px Outfit, system-ui, sans-serif', letterSpacing: '0.2em', textTransform: 'uppercase', color: '#8dfff0' }}>Multi-region</div>
        <div style={{ fontFamily: 'Fraunces, Georgia, serif', fontSize: 32 }}>Cloud Ops Command</div>
        <div style={{ marginTop: 4, font: '500 13px Outfit, system-ui, sans-serif', color: '#d5fff0' }}>{note}</div>
      </header>
      {REGIONS.map((region) => {
        const on = primary === region.id
        return (
          <button
            key={region.id}
            type="button"
            onClick={() => deploy(region.id)}
            style={{
              position: 'absolute',
              left: `${region.x * 100}%`,
              top: `${region.y * 100}%`,
              transform: 'translate(-50%, -50%)',
              cursor: 'pointer',
              borderRadius: 999,
              border: `1px solid ${on ? '#d6ff6a' : 'rgba(180,255,230,0.45)'}`,
              background: on ? 'rgba(18, 40, 28, 0.82)' : 'rgba(4, 12, 20, 0.62)',
              color: '#f3fff8',
              padding: '6px 10px',
              font: '600 11px Outfit, system-ui, sans-serif',
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              boxShadow: on ? '0 0 18px rgba(180, 255, 120, 0.45)' : 'none',
            }}
          >
            {region.label}
            {on ? ' · primary' : ''}
          </button>
        )
      })}
      <div style={{ position: 'absolute', right: 16, bottom: 16, width: 200, background: 'rgba(2,8,14,0.7)', border: '1px solid rgba(150,255,210,0.28)', borderRadius: 14, padding: 10 }}>
        <div style={{ font: '500 10px Outfit, system-ui, sans-serif', letterSpacing: '0.16em', textTransform: 'uppercase' }}>Throughput</div>
        <canvas ref={sparkRef} style={{ width: 180, height: 48, display: 'block', marginTop: 4 }} />
      </div>
    </div>
  )
}

export const cloudCommand: EffectDefinition = {
  id: 'cloud-command',
  name: 'Cloud Ops Command',
  summary: 'Click a region to simulate failover while packet arcs and a throughput sparkline stay live.',
  drivers: ['pointer', 'time'],
  componentName: 'CloudCommand',
  Component: CloudCommand,
}
