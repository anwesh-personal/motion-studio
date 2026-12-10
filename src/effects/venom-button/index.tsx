import { useEffect, useRef, useState, type ReactNode } from 'react'
import type { EffectDefinition } from '../../types'
import { effectArt } from '../../lib/photos'
import { usePrefersReducedMotion } from '../../lib/scroll'

/** A magnetic control that sends dark organic glowing tendrils out to latch onto the pointer. */
export function VenomButton({
  children = 'Launch sequence',
  src = effectArt('venom-button'),
  onClick,
  className,
}: {
  children?: ReactNode
  src?: string
  onClick?: () => void
  className?: string
}) {
  const hostRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const pointer = useRef({ x: 0, y: 0, active: false })
  const tips = useRef(Array.from({ length: 11 }, () => ({ x: 0, y: 0, vx: 0, vy: 0 })))
  const [pulseCount, setPulseCount] = useState(0)
  const reduced = usePrefersReducedMotion()

  useEffect(() => {
    const host = hostRef.current
    const canvas = canvasRef.current
    const button = buttonRef.current
    if (!host || !canvas || !button) return
    let frame = 0

    const draw = (time: number) => {
      const rect = host.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const w = Math.max(1, Math.round(rect.width * dpr))
      const h = Math.max(1, Math.round(rect.height * dpr))
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w
        canvas.height = h
      }
      const ctx = canvas.getContext('2d')
      if (!ctx) return
      ctx.clearRect(0, 0, w, h)

      const buttonRect = button.getBoundingClientRect()
      const cx = (buttonRect.left + buttonRect.width / 2 - rect.left) * dpr
      const cy = (buttonRect.top + buttonRect.height / 2 - rect.top) * dpr
      const rx = buttonRect.width * 0.48 * dpr
      const ry = buttonRect.height * 0.48 * dpr
      const targetX = (pointer.current.active ? pointer.current.x - rect.left : rect.width / 2) * dpr
      const targetY = (pointer.current.active ? pointer.current.y - rect.top : rect.height / 2) * dpr
      const distance = Math.hypot(targetX - cx, targetY - cy)
      const reach = pointer.current.active && distance < 340 * dpr
      const grabbed = reach && distance < Math.max(rx, ry) + 95 * dpr

      tips.current.forEach((tip, index) => {
        const baseAngle = (index / tips.current.length) * Math.PI * 2 + time * 0.00025
        const originX = cx + Math.cos(baseAngle) * rx * 0.92
        const originY = cy + Math.sin(baseAngle) * ry * 0.92
        const idleR = (18 + Math.sin(time / 380 + index * 1.4) * 10) * dpr
        const restX = originX + Math.cos(baseAngle) * idleR
        const restY = originY + Math.sin(baseAngle) * idleR
        const spread = (index - (tips.current.length - 1) / 2) * 0.25
        const aimX = reach ? targetX + Math.cos(baseAngle + spread) * 14 * dpr : restX
        const aimY = reach ? targetY + Math.sin(baseAngle + spread) * 14 * dpr : restY

        if (tip.x === 0 && tip.y === 0) {
          tip.x = restX
          tip.y = restY
        }
        if (reduced) {
          tip.x = aimX
          tip.y = aimY
        } else {
          tip.vx += (aimX - tip.x) * (grabbed ? 0.19 : 0.1)
          tip.vy += (aimY - tip.y) * (grabbed ? 0.19 : 0.1)
          tip.vx *= 0.72
          tip.vy *= 0.72
          tip.x += tip.vx
          tip.y += tip.vy
        }

        const wave = Math.sin(time / 240 + index * 1.9) * 26 * dpr
        const midX = (originX + tip.x) / 2 + Math.cos(baseAngle + Math.PI / 2) * wave
        const midY = (originY + tip.y) / 2 + Math.sin(baseAngle + Math.PI / 2) * wave

        // Outer dark symbiote sheath
        ctx.strokeStyle = 'rgba(8, 10, 12, 0.92)'
        ctx.lineWidth = (grabbed ? 12 : 7) * dpr
        ctx.lineCap = 'round'
        ctx.beginPath()
        ctx.moveTo(originX, originY)
        ctx.quadraticCurveTo(midX, midY, tip.x, tip.y)
        ctx.stroke()

        // Inner bioluminescent vein
        ctx.strokeStyle = grabbed ? 'rgba(231, 255, 106, 0.96)' : 'rgba(182, 230, 95, 0.65)'
        ctx.lineWidth = (grabbed ? 3.2 : 1.8) * dpr
        ctx.shadowColor = 'rgba(231, 255, 106, 0.75)'
        ctx.shadowBlur = (grabbed ? 14 : 6) * dpr
        ctx.beginPath()
        ctx.moveTo(originX, originY)
        ctx.quadraticCurveTo(midX, midY, tip.x, tip.y)
        ctx.stroke()
        ctx.shadowBlur = 0

        ctx.fillStyle = '#e7ff6a'
        ctx.beginPath()
        ctx.arc(tip.x, tip.y, (grabbed ? 4.5 : 2.5) * dpr, 0, Math.PI * 2)
        ctx.fill()
      })

      const pull = reach ? Math.min(22, (1 - distance / (340 * dpr)) * 28) : 0
      const nx = distance === 0 ? 0 : (targetX - cx) / distance
      const ny = distance === 0 ? 0 : (targetY - cy) / distance
      button.style.transform = `translate(-50%, -50%) translate(${(nx * pull).toFixed(1)}px, ${(ny * pull).toFixed(1)}px) scale(${grabbed ? 1.05 : 1})`
      frame = requestAnimationFrame(draw)
    }

    frame = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(frame)
  }, [reduced])

  return (
    <div
      ref={hostRef}
      className={className}
      style={{ position: 'relative', width: '100%', height: '100%', minHeight: 480, background: '#07080b', overflow: 'hidden' }}
      onPointerMove={(event) => {
        pointer.current = { x: event.clientX, y: event.clientY, active: true }
      }}
      onPointerLeave={() => {
        pointer.current.active = false
      }}
    >
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          background: `center / cover no-repeat url(${src})`,
          filter: 'brightness(0.42) contrast(1.12) saturate(0.9)',
        }}
      />
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          background: 'radial-gradient(circle at 50% 50%, rgba(231,255,106,0.06), rgba(6,7,10,0.72) 72%)',
        }}
      />
      <canvas ref={canvasRef} aria-hidden="true" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }} />
      <button
        ref={buttonRef}
        type="button"
        onClick={() => {
          setPulseCount((v) => v + 1)
          onClick?.()
        }}
        style={{
          position: 'absolute',
          left: '50%',
          top: '50%',
          transform: 'translate(-50%, -50%)',
          border: '1px solid rgba(231, 255, 106, 0.6)',
          background: 'rgba(10, 12, 16, 0.9)',
          backdropFilter: 'blur(12px)',
          color: '#f4f1ea',
          borderRadius: 999,
          padding: '18px 34px',
          font: '600 15px Outfit, system-ui, sans-serif',
          letterSpacing: '0.06em',
          textTransform: 'uppercase',
          cursor: 'pointer',
          boxShadow: '0 16px 40px rgba(0,0,0,0.6), 0 0 28px rgba(231,255,106,0.18)',
          transition: 'box-shadow 180ms ease',
        }}
      >
        {pulseCount > 0 ? `Latched · ${pulseCount}` : children}
      </button>
      <div
        style={{
          position: 'absolute',
          left: 16,
          bottom: 16,
          background: 'rgba(8, 10, 14, 0.68)',
          backdropFilter: 'blur(8px)',
          border: '1px solid rgba(244,241,234,0.14)',
          borderRadius: 999,
          padding: '6px 12px',
          font: '500 11px Outfit, system-ui, sans-serif',
          letterSpacing: '0.12em',
          textTransform: 'uppercase',
          color: '#f4f1ea',
          pointerEvents: 'none',
        }}
      >
        Approach the button
      </div>
    </div>
  )
}

export const venomButton: EffectDefinition = {
  id: 'venom-button',
  name: 'Venom button',
  summary: 'Viscous bioluminescent tendrils reach out from the control and pull toward the pointer.',
  drivers: ['pointer'],
  componentName: 'VenomButton',
  Component: VenomButton,
}
