import { useEffect, useRef, useState } from 'react'
import type { EffectDefinition } from '../../types'
import { useAnimationFrame, useElementSize } from '../../lib/scroll'

type ShapeMode = 'nebula' | 'orb' | 'vortex' | 'wave'

type SwarmParticle = {
  x: number
  y: number
  vx: number
  vy: number
  homeX: number
  homeY: number
  hue: number
  size: number
  phase: number
}

const COUNT = 1400
const MODES: { id: ShapeMode; label: string }[] = [
  { id: 'nebula', label: 'Nebula' },
  { id: 'orb', label: '3D Orb' },
  { id: 'vortex', label: 'Vortex' },
  { id: 'wave', label: 'Wave' },
]

function buildHomes(mode: ShapeMode, count: number): { x: number; y: number; hue: number }[] {
  const out: { x: number; y: number; hue: number }[] = []
  for (let i = 0; i < count; i += 1) {
    const u = i / count
    if (mode === 'orb') {
      const phi = Math.acos(1 - 2 * u)
      const theta = Math.PI * (1 + Math.sqrt(5)) * i
      const r = 0.28
      const x = 0.5 + r * Math.sin(phi) * Math.cos(theta)
      const y = 0.5 + r * Math.cos(phi)
      out.push({ x, y, hue: 165 + (phi / Math.PI) * 110 })
    } else if (mode === 'vortex') {
      const arm = i % 3
      const r = Math.sqrt(u) * 0.36
      const angle = u * Math.PI * 10 + (arm * Math.PI * 2) / 3
      out.push({
        x: 0.5 + Math.cos(angle) * r * 0.85,
        y: 0.5 + Math.sin(angle) * r,
        hue: 75 + u * 190,
      })
    } else if (mode === 'wave') {
      const cols = 50
      const col = i % cols
      const row = Math.floor(i / cols)
      const rows = Math.ceil(count / cols)
      const nx = 0.1 + (col / (cols - 1)) * 0.8
      const ny = 0.22 + (row / Math.max(1, rows - 1)) * 0.56 + Math.sin(nx * Math.PI * 3) * 0.08
      out.push({ x: nx, y: ny, hue: 140 + nx * 130 })
    } else {
      const angle = i * 2.399963
      const radius = Math.sqrt(u) * 0.38
      out.push({
        x: 0.5 + Math.cos(angle) * radius * 0.9,
        y: 0.5 + Math.sin(angle) * radius * 0.8,
        hue: 70 + u * 210,
      })
    }
  }
  return out
}

/** Real-time webcam hand-gesture particle field using zero-dependency optical motion tracking, with instant pointer fallback. */
export function GestureParticles({ className }: { className?: string }) {
  const hostRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const previewRef = useRef<HTMLCanvasElement>(null)
  const prevFrameRef = useRef<Uint8ClampedArray | null>(null)
  const streamRef = useRef<MediaStream | null>(null)

  const [camState, setCamState] = useState<'idle' | 'starting' | 'live' | 'denied'>('idle')
  const [gestureLabel, setGestureLabel] = useState('Move pointer or enable camera')
  const [mode, setMode] = useState<ShapeMode>('orb')
  const modeRef = useRef<ShapeMode>(mode)
  modeRef.current = mode

  const size = useElementSize(hostRef)
  const particlesRef = useRef<SwarmParticle[]>([])
  const handRef = useRef({
    x: 0.5,
    y: 0.5,
    vx: 0,
    vy: 0,
    spread: 0.14,
    energy: 0,
    active: false,
    attracting: false,
  })
  const lastBurstRef = useRef(0)

  // Initialize or morph target particle homes whenever shape mode changes
  useEffect(() => {
    const homes = buildHomes(mode, COUNT)
    if (particlesRef.current.length === 0) {
      particlesRef.current = homes.map((h, i) => ({
        x: h.x,
        y: h.y,
        vx: 0,
        vy: 0,
        homeX: h.x,
        homeY: h.y,
        hue: h.hue,
        size: 1.4 + (i % 4) * 0.65,
        phase: i * 0.17,
      }))
    } else {
      particlesRef.current.forEach((p, i) => {
        p.homeX = homes[i].x
        p.homeY = homes[i].y
        p.hue = homes[i].hue
      })
    }
  }, [mode])

  // Clean up camera stream on unmount
  useEffect(() => {
    return () => {
      streamRef.current?.getTracks().forEach((t) => t.stop())
    }
  }, [])

  async function toggleCamera() {
    if (camState === 'live') {
      streamRef.current?.getTracks().forEach((t) => t.stop())
      streamRef.current = null
      prevFrameRef.current = null
      setCamState('idle')
      setGestureLabel('Camera off · Pointer active')
      return
    }
    if (!navigator.mediaDevices?.getUserMedia) {
      setCamState('denied')
      setGestureLabel('Camera API unavailable · Use pointer')
      return
    }
    try {
      setCamState('starting')
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 320 }, height: { ideal: 240 }, facingMode: 'user' },
        audio: false,
      })
      streamRef.current = stream
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        await videoRef.current.play()
      }
      prevFrameRef.current = null
      setCamState('live')
      setGestureLabel('Wave hands to sculpt particles')
    } catch {
      setCamState('denied')
      setGestureLabel('Camera blocked · Pointer fallback active')
    }
  }

  function triggerBurst(cx = handRef.current.x, cy = handRef.current.y) {
    for (const p of particlesRef.current) {
      const dx = p.x - cx
      const dy = p.y - cy
      const d = Math.hypot(dx, dy) || 0.01
      const force = Math.min(0.055, 0.012 / (d + 0.08))
      p.vx += (dx / d) * force + (Math.random() - 0.5) * 0.01
      p.vy += (dy / d) * force + (Math.random() - 0.5) * 0.01
    }
  }

  useAnimationFrame((time) => {
    const canvas = canvasRef.current
    if (!canvas || size.width < 2 || size.height < 2) return
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const w = Math.round(size.width * dpr)
    const h = Math.round(size.height * dpr)
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w
      canvas.height = h
    }
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    // 1. Live Webcam Hand-Motion Optical Tracking (zero-dep frame differencing)
    const video = videoRef.current
    const preview = previewRef.current
    if (camState === 'live' && video && video.readyState >= 2) {
      const mw = 80
      const mh = 60
      if (preview && (preview.width !== mw || preview.height !== mh)) {
        preview.width = mw
        preview.height = mh
      }
      const pctx = preview?.getContext('2d', { willReadFrequently: true })
      if (pctx) {
        // Mirror horizontally so hand moves intuitively like a mirror
        pctx.save()
        pctx.translate(mw, 0)
        pctx.scale(-1, 1)
        pctx.drawImage(video, 0, 0, mw, mh)
        pctx.restore()

        const frame = pctx.getImageData(0, 0, mw, mh).data
        const prev = prevFrameRef.current
        if (prev) {
          let sumX = 0
          let sumY = 0
          let sumW = 0
          let minX = mw
          let maxX = 0

          for (let y = 0; y < mh; y += 1) {
            for (let x = 0; x < mw; x += 1) {
              const i = (y * mw + x) * 4
              const diff =
                Math.abs(frame[i] - prev[i]) +
                Math.abs(frame[i + 1] - prev[i + 1]) +
                Math.abs(frame[i + 2] - prev[i + 2])
              if (diff > 68) {
                const weight = diff - 68
                sumX += x * weight
                sumY += y * weight
                sumW += weight
                if (x < minX) minX = x
                if (x > maxX) maxX = x
                // Paint faint neon motion trace onto PiP preview
                pctx.fillStyle = 'rgba(231, 255, 106, 0.55)'
                pctx.fillRect(x, y, 2, 2)
              }
            }
          }

          const hand = handRef.current
          if (sumW > 1800) {
            const nx = sumX / sumW / mw
            const ny = sumY / sumW / mh
            const vx = nx - hand.x
            const vy = ny - hand.y
            hand.x += vx * 0.35
            hand.y += vy * 0.35
            hand.vx = hand.vx * 0.55 + vx * 0.45
            hand.vy = hand.vy * 0.55 + vy * 0.45
            hand.spread = Math.max(0.1, (maxX - minX) / mw)
            hand.energy = Math.min(1, sumW / 55000)
            hand.active = true
            hand.attracting = hand.spread < 0.28

            // Draw live tracking reticle in PiP preview
            pctx.strokeStyle = '#38e8b0'
            pctx.lineWidth = 1.5
            pctx.beginPath()
            pctx.arc(hand.x * mw, hand.y * mh, Math.max(5, hand.spread * mw * 0.35), 0, Math.PI * 2)
            pctx.stroke()

            const speed = Math.hypot(hand.vx, hand.vy)
            if (hand.energy > 0.72 && time - lastBurstRef.current > 900) {
              lastBurstRef.current = time
              triggerBurst(hand.x, hand.y)
              setGestureLabel('Gesture: BURST WAVE')
            } else if (speed > 0.035) {
              setGestureLabel(hand.vx > 0 ? 'Gesture: SWIPE RIGHT →' : 'Gesture: ← SWIPE LEFT')
            } else if (hand.attracting) {
              setGestureLabel('Gesture: PINCH / VORTEX PULL')
            } else {
              setGestureLabel('Gesture: WIDE HAND EXPAND')
            }
          } else {
            hand.energy *= 0.88
            hand.vx *= 0.85
            hand.vy *= 0.85
            if (hand.energy < 0.04) hand.active = false
          }
        }
        prevFrameRef.current = new Uint8ClampedArray(frame)
      }
    }

    // 2. Render luminous particle swarm with soft motion trails
    ctx.fillStyle = 'rgba(6, 8, 13, 0.24)'
    ctx.fillRect(0, 0, w, h)

    const hand = handRef.current
    const hx = hand.x
    const hy = hand.y
    const radius = Math.max(0.18, hand.spread * 0.72)

    ctx.save()
    ctx.globalCompositeOperation = 'lighter'

    for (const p of particlesRef.current) {
      // Gentle living drift on home formation
      const driftX = Math.cos(time * 0.0008 + p.phase) * 0.008
      const driftY = Math.sin(time * 0.0009 + p.phase * 1.2) * 0.008
      const tx = p.homeX + driftX
      const ty = p.homeY + driftY

      // Spring toward target shape
      p.vx += (tx - p.x) * 0.016
      p.vy += (ty - p.y) * 0.016

      if (hand.active) {
        const dx = p.x - hx
        const dy = p.y - hy
        const dist = Math.hypot(dx, dy) || 0.001
        if (dist < radius) {
          const k = (1 - dist / radius) ** 1.6
          if (hand.attracting) {
            // Pinch / hold vortex pull + swirl
            p.vx += (-dx / dist) * k * 0.006 - (dy / dist) * k * 0.004
            p.vy += (-dy / dist) * k * 0.006 + (dx / dist) * k * 0.004
          } else {
            // Hand sweep push + directional wind carry
            p.vx += (dx / dist) * k * 0.008 + hand.vx * k * 0.45
            p.vy += (dy / dist) * k * 0.008 + hand.vy * k * 0.45
          }
        }
      }

      p.vx *= 0.89
      p.vy *= 0.89
      p.x += p.vx
      p.y += p.vy

      const speed = Math.hypot(p.vx, p.vy)
      const light = Math.min(82, 54 + speed * 1200)
      ctx.fillStyle = `hsla(${(p.hue + speed * 420) % 360}, 92%, ${light.toFixed(0)}%, 0.88)`
      const px = w * 0.5 + (p.x - 0.5) * Math.min(w, h) * 1.15
      const py = h * 0.5 + (p.y - 0.5) * Math.min(w, h) * 1.15
      const r = (p.size + Math.min(2.2, speed * 90)) * dpr
      ctx.fillRect(px - r * 0.5, py - r * 0.5, r, r)
    }

    // Glowing hand/pointer field halo
    if (hand.active) {
      const grad = ctx.createRadialGradient(hx * w, hy * h, 0, hx * w, hy * h, radius * Math.min(w, h) * 0.65)
      grad.addColorStop(0, hand.attracting ? 'rgba(56, 232, 176, 0.25)' : 'rgba(231, 255, 106, 0.22)')
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)')
      ctx.fillStyle = grad
      ctx.beginPath()
      ctx.arc(hx * w, hy * h, radius * Math.min(w, h) * 0.65, 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.restore()
  })

  return (
    <div
      ref={hostRef}
      className={className}
      onPointerMove={(event) => {
        if (camState === 'live') return
        const rect = event.currentTarget.getBoundingClientRect()
        const nx = (event.clientX - rect.left) / rect.width
        const ny = (event.clientY - rect.top) / rect.height
        const hand = handRef.current
        hand.vx = nx - hand.x
        hand.vy = ny - hand.y
        hand.x = nx
        hand.y = ny
        hand.spread = 0.32
        hand.active = true
      }}
      onPointerDown={() => {
        if (camState === 'live') return
        handRef.current.attracting = true
        setGestureLabel('Pointer: VORTEX PULL (release to scatter)')
      }}
      onPointerUp={() => {
        if (camState === 'live') return
        handRef.current.attracting = false
        triggerBurst()
        setGestureLabel('Pointer: SHOCKWAVE BURST')
      }}
      onPointerLeave={() => {
        if (camState === 'live') return
        handRef.current.active = false
        handRef.current.attracting = false
      }}
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        minHeight: 500,
        overflow: 'hidden',
        background: '#06080d',
        cursor: 'crosshair',
        userSelect: 'none',
      }}
    >
      <canvas ref={canvasRef} aria-label="Hand gesture particle field" style={{ width: '100%', height: '100%', display: 'block' }} />
      <video ref={videoRef} muted playsInline style={{ display: 'none' }} />

      {/* Mirrored Camera Motion-Tracking PiP HUD */}
      <div
        style={{
          position: 'absolute',
          top: 14,
          right: 14,
          width: 152,
          borderRadius: 14,
          overflow: 'hidden',
          border: camState === 'live' ? '1px solid rgba(56, 232, 176, 0.55)' : '1px solid rgba(255,255,255,0.14)',
          background: 'rgba(10, 14, 22, 0.78)',
          backdropFilter: 'blur(12px)',
          display: camState === 'live' ? 'block' : 'none',
          boxShadow: '0 14px 36px rgba(0,0,0,0.65)',
        }}
      >
        <canvas ref={previewRef} style={{ width: '100%', height: 108, display: 'block', objectFit: 'cover' }} />
        <div
          style={{
            padding: '5px 8px',
            font: '600 9.5px ui-monospace, monospace',
            letterSpacing: '0.1em',
            color: '#38e8b0',
            textTransform: 'uppercase',
            display: 'flex',
            alignItems: 'center',
            gap: 6,
          }}
        >
          <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#38e8b0' }} />
          Hand Tracker Live
        </div>
      </div>

      {/* Top-left Formation Switcher */}
      <div
        style={{
          position: 'absolute',
          top: 14,
          left: 14,
          display: 'flex',
          gap: 6,
          flexWrap: 'wrap',
          zIndex: 4,
        }}
      >
        {MODES.map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              setMode(m.id)
            }}
            style={{
              borderRadius: 999,
              padding: '6px 12px',
              fontSize: 11.5,
              fontWeight: 600,
              cursor: 'pointer',
              border: mode === m.id ? '1px solid #e7ff6a' : '1px solid rgba(255,255,255,0.15)',
              background: mode === m.id ? '#e7ff6a' : 'rgba(10, 14, 22, 0.72)',
              color: mode === m.id ? '#090b0f' : '#f4f1ea',
              backdropFilter: 'blur(10px)',
            }}
          >
            {m.label}
          </button>
        ))}
      </div>

      {/* Bottom Controls: Enable Camera + Live Gesture Status */}
      <div
        style={{
          position: 'absolute',
          left: 14,
          right: 14,
          bottom: 14,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 10,
          flexWrap: 'wrap',
          zIndex: 4,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              void toggleCamera()
            }}
            style={{
              borderRadius: 999,
              padding: '8px 15px',
              border: 0,
              cursor: 'pointer',
              font: '600 12px Outfit, sans-serif',
              letterSpacing: '0.06em',
              textTransform: 'uppercase',
              background: camState === 'live' ? '#ff5c7a' : '#e7ff6a',
              color: '#090b0f',
              boxShadow: '0 8px 24px rgba(0,0,0,0.45)',
            }}
          >
            {camState === 'live' ? 'Stop Camera' : camState === 'starting' ? 'Starting…' : 'Enable Hand Camera'}
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              triggerBurst(0.5, 0.5)
            }}
            style={{
              borderRadius: 999,
              padding: '7px 13px',
              border: '1px solid rgba(255,255,255,0.18)',
              background: 'rgba(10, 14, 22, 0.72)',
              backdropFilter: 'blur(10px)',
              color: '#f4f1ea',
              cursor: 'pointer',
              font: '500 11.5px Outfit, sans-serif',
            }}
          >
            Burst
          </button>
        </div>

        <span
          style={{
            background: 'rgba(8, 10, 16, 0.78)',
            border: '1px solid rgba(255,255,255,0.14)',
            borderRadius: 999,
            padding: '6px 12px',
            color: '#e7ff6a',
            font: '600 10.5px ui-monospace, monospace',
            letterSpacing: '0.1em',
            textTransform: 'uppercase',
          }}
        >
          {gestureLabel}
        </span>
      </div>
    </div>
  )
}

export const gestureParticles: EffectDefinition = {
  id: 'gesture-particles',
  name: 'Gesture particles',
  summary: 'Use your webcam and hand gestures to swipe, pull, and burst 1,400 glowing particles in real time (with instant pointer fallback).',
  drivers: ['pointer', 'time'],
  componentName: 'GestureParticles',
  Component: GestureParticles,
}
