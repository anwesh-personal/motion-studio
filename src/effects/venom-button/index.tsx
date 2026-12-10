import { effectArt } from '../../lib/photos'
import { useEffect, useRef } from 'react'
import type { ReactNode } from 'react'
import type { EffectDefinition } from '../../types'
import { usePrefersReducedMotion } from '../../lib/scroll'

/** A control that reaches for the pointer with tendrils. */
export function VenomButton({
  children = 'Get tickets',
  onClick,
  className,
}: {
  children?: ReactNode
  onClick?: () => void
  className?: string
}) {
  const hostRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const pointer = useRef({ x: 0, y: 0, active: false })
  const tips = useRef(Array.from({ length: 7 }, () => ({ x: 0, y: 0 })))
  const reduced = usePrefersReducedMotion()

  useEffect(() => {
    const host = hostRef.current
    const canvas = canvasRef.current
    const button = buttonRef.current
    if (!host || !canvas || !button) return
    let frame = 0

    const draw = () => {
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
      const radius = Math.max(buttonRect.width, buttonRect.height) * 0.5 * dpr
      const targetX = (pointer.current.active ? pointer.current.x - rect.left : rect.width / 2) * dpr
      const targetY = (pointer.current.active ? pointer.current.y - rect.top : rect.height / 2) * dpr
      const distance = Math.hypot(targetX - cx, targetY - cy)
      const reach = pointer.current.active && distance < 380 * dpr
      const grabbed = reach && distance < radius + 70 * dpr

      tips.current.forEach((tip, index) => {
        const angle = (index / tips.current.length) * Math.PI * 2 + 0.4
        const originX = cx + Math.cos(angle) * radius * 0.85
        const originY = cy + Math.sin(angle) * radius * 0.55
        const restX = originX + Math.cos(angle) * 18 * dpr
        const restY = originY + Math.sin(angle) * 18 * dpr
        const aimX = reach ? targetX + Math.cos(angle) * 10 * dpr : restX
        const aimY = reach ? targetY + Math.sin(angle) * 10 * dpr : restY
        const follow = reduced ? 1 : 0.18
        tip.x += (aimX - tip.x) * follow
        tip.y += (aimY - tip.y) * follow
        if (tip.x === 0 && tip.y === 0) {
          tip.x = restX
          tip.y = restY
        }
        const midX = (originX + tip.x) / 2 + Math.cos(angle + Math.PI / 2) * 24 * dpr
        const midY = (originY + tip.y) / 2 + Math.sin(angle + Math.PI / 2) * 16 * dpr
        ctx.strokeStyle = grabbed ? 'rgba(214, 255, 106, 0.95)' : 'rgba(176, 214, 92, 0.8)'
        ctx.lineWidth = (grabbed ? 7 : 4) * dpr
        ctx.lineCap = 'round'
        ctx.beginPath()
        ctx.moveTo(originX, originY)
        ctx.quadraticCurveTo(midX, midY, tip.x, tip.y)
        ctx.stroke()
        ctx.fillStyle = '#d6ff6a'
        ctx.beginPath()
        ctx.arc(tip.x, tip.y, (grabbed ? 5 : 3) * dpr, 0, Math.PI * 2)
        ctx.fill()
      })

      const pull = grabbed ? 10 : 0
      const nx = distance === 0 ? 0 : (targetX - cx) / distance
      const ny = distance === 0 ? 0 : (targetY - cy) / distance
      button.style.transform = `translate(-50%, -50%) translate(${nx * pull}px, ${ny * pull}px)`
      frame = requestAnimationFrame(draw)
    }

    frame = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(frame)
  }, [reduced])

  return (
    <div
      ref={hostRef}
      className={className}
      style={{ position: 'relative', width: '100%', height: '100%', minHeight: 480, background: `center / cover no-repeat url(${effectArt('venom-button')})`, overflow: 'hidden' }}
      onPointerMove={(event) => {
        pointer.current = { x: event.clientX, y: event.clientY, active: true }
      }}
      onPointerLeave={() => {
        pointer.current.active = false
      }}
    >
      <canvas ref={canvasRef} aria-hidden="true" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }} />
      <button
        ref={buttonRef}
        type="button"
        onClick={onClick}
        style={{
          position: 'absolute',
          left: '50%',
          top: '50%',
          transform: 'translate(-50%, -50%)',
          border: 0,
          background: '#f4f1ea',
          color: '#12110f',
          borderRadius: 999,
          padding: '16px 28px',
          font: '600 16px ui-sans-serif, system-ui, sans-serif',
          letterSpacing: '0.02em',
          cursor: 'pointer',
        }}
      >
        {children}
      </button>
      <div
        style={{
          position: 'absolute',
          left: 16,
          bottom: 16,
          font: '500 12px ui-sans-serif, system-ui, sans-serif',
          letterSpacing: '0.14em',
          textTransform: 'uppercase',
          color: '#f4f1ea',
        }}
      >
        Move
      </div>
    </div>
  )
}

export const venomButton: EffectDefinition = {
  id: 'venom-button',
  name: 'Venom button',
  summary: 'The control sends tendrils out and grabs the pointer.',
  drivers: ['pointer'],
  componentName: 'VenomButton',
  Component: VenomButton,
}
