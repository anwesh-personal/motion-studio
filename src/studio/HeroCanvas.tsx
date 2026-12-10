import { useEffect, useRef } from 'react'

type Dust = {
  x: number
  y: number
  r: number
  phase: number
  speed: number
}

const RIBBONS = [
  { rgb: '231, 255, 106', y: 0.4, amp: 26, freq: 5.2, speed: 0.42, width: 78 },
  { rgb: '56, 232, 176', y: 0.62, amp: 32, freq: 3.5, speed: 0.26, width: 96 },
  { rgb: '56, 189, 248', y: 0.26, amp: 18, freq: 6.8, speed: 0.34, width: 52 },
]

/**
 * Ambient hero field. One static frame when reduced motion is requested.
 * Pointer pull is eased; the canvas never captures clicks.
 */
export function HeroCanvas() {
  const wrapRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const wrap = wrapRef.current
    const canvas = canvasRef.current
    const parent = wrap?.parentElement
    if (!wrap || !canvas || !parent) return
    const ctx = canvas.getContext('2d', { alpha: true })
    if (!ctx) return

    const dust: Dust[] = Array.from({ length: 40 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: 0.7 + Math.random() * 1.3,
      phase: Math.random() * Math.PI * 2,
      speed: 0.16 + Math.random() * 0.4,
    }))
    const pointer = { x: 0.32, y: 0.48, tx: 0.32, ty: 0.48, active: false }
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    let raf = 0
    let alive = true

    const resize = () => {
      const rect = wrap.getBoundingClientRect()
      const dpr = Math.min(2, window.devicePixelRatio || 1)
      const w = Math.max(1, rect.width)
      const h = Math.max(1, rect.height)
      canvas.width = Math.floor(w * dpr)
      canvas.height = Math.floor(h * dpr)
      canvas.style.width = `${w}px`
      canvas.style.height = `${h}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    const draw = (now: number) => {
      const reduced = media.matches
      const w = wrap.clientWidth
      const h = wrap.clientHeight
      ctx.clearRect(0, 0, w, h)
      const time = reduced ? 0.65 : now * 0.001
      if (!reduced && pointer.active) {
        pointer.x += (pointer.tx - pointer.x) * 0.08
        pointer.y += (pointer.ty - pointer.y) * 0.08
      }

      for (const rib of RIBBONS) {
        ctx.beginPath()
        const steps = Math.max(28, Math.ceil(w / 12))
        for (let i = 0; i <= steps; i += 1) {
          const nx = i / steps
          const x = nx * w
          const wave =
            Math.sin(nx * rib.freq + time * rib.speed) * rib.amp +
            Math.sin(nx * 2.05 - time * rib.speed * 0.7) * rib.amp * 0.34
          const pull =
            pointer.active && !reduced ? Math.exp(-((nx - pointer.x) ** 2) * 9) * (pointer.y - rib.y) * h * 0.5 : 0
          const y = rib.y * h + wave + pull
          if (i === 0) ctx.moveTo(x, y)
          else ctx.lineTo(x, y)
        }
        ctx.lineCap = 'round'
        ctx.lineJoin = 'round'
        ctx.strokeStyle = `rgba(${rib.rgb}, 0.22)`
        ctx.lineWidth = rib.width
        ctx.stroke()
        ctx.strokeStyle = `rgba(${rib.rgb}, 0.62)`
        ctx.lineWidth = 1.2
        ctx.stroke()
      }

      const pts = dust.map((d) => {
        const driftX = reduced ? 0 : Math.sin(time * d.speed + d.phase) * 0.014
        const driftY = reduced ? 0 : Math.cos(time * d.speed * 0.8 + d.phase) * 0.011
        let x = (d.x + driftX) * w
        let y = (d.y + driftY) * h
        if (pointer.active && !reduced) {
          const dx = pointer.x * w - x
          const dy = pointer.y * h - y
          const dist = Math.hypot(dx, dy) || 1
          const mag = Math.max(0, 1 - dist / 160) * 15
          x += (dx / dist) * mag
          y += (dy / dist) * mag
        }
        return { x, y, r: d.r }
      })

      for (let i = 0; i < pts.length; i += 1) {
        for (let j = i + 1; j < pts.length; j += 1) {
          const dist = Math.hypot(pts[i].x - pts[j].x, pts[i].y - pts[j].y)
          if (dist > 86) continue
          ctx.strokeStyle = `rgba(236, 244, 230, ${0.16 * (1 - dist / 86)})`
          ctx.lineWidth = 1
          ctx.beginPath()
          ctx.moveTo(pts[i].x, pts[i].y)
          ctx.lineTo(pts[j].x, pts[j].y)
          ctx.stroke()
        }
      }
      for (const p of pts) {
        ctx.fillStyle = 'rgba(247, 244, 232, 0.7)'
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
        ctx.fill()
      }

      if (!reduced && alive && document.visibilityState !== 'hidden') raf = requestAnimationFrame(draw)
    }

    const onMove = (event: PointerEvent) => {
      const rect = parent.getBoundingClientRect()
      pointer.tx = (event.clientX - rect.left) / Math.max(1, rect.width)
      pointer.ty = (event.clientY - rect.top) / Math.max(1, rect.height)
      pointer.active = true
    }
    const kick = () => {
      cancelAnimationFrame(raf)
      if (media.matches) draw(0)
      else raf = requestAnimationFrame(draw)
    }

    resize()
    const ro = new ResizeObserver(() => {
      resize()
      if (media.matches) draw(0)
    })
    ro.observe(wrap)
    const onLeave = () => {
      pointer.active = false
    }
    parent.addEventListener('pointermove', onMove)
    parent.addEventListener('pointerleave', onLeave)
    media.addEventListener('change', kick)
    document.addEventListener('visibilitychange', kick)
    kick()

    return () => {
      alive = false
      cancelAnimationFrame(raf)
      ro.disconnect()
      parent.removeEventListener('pointermove', onMove)
      parent.removeEventListener('pointerleave', onLeave)
      media.removeEventListener('change', kick)
      document.removeEventListener('visibilitychange', kick)
    }
  }, [])

  return (
    <div ref={wrapRef} className="hero-canvas" aria-hidden="true">
      <canvas ref={canvasRef} />
    </div>
  )
}
