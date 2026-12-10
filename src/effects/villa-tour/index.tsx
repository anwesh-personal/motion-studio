import { useRef, useState } from 'react'
import type { EffectDefinition } from '../../types'
import { effectArt } from '../../lib/photos'
import { useAnimationFrame } from '../../lib/scroll'

export type VillaHotspot = {
  id: string
  x: number
  y: number
  kind: 'portal' | 'feature'
  label: string
  targetRoomId?: string
  detail?: string
  metric?: string
}

export type VillaRoom = {
  id: string
  index: string
  name: string
  wing: string
  subtitle: string
  src?: string
  crop: string
  baseFilter: string
  floorplan: { x: number; y: number; w: number; h: number }
  hotspots: VillaHotspot[]
}

const MOODS = [
  { id: 'golden', label: 'Golden Hour', filter: 'saturate(1.12) contrast(1.04)', tint: 'rgba(255, 186, 110, 0.14)' },
  { id: 'twilight', label: 'Twilight', filter: 'hue-rotate(-14deg) saturate(1.18) brightness(0.84) contrast(1.12)', tint: 'rgba(92, 130, 235, 0.22)' },
  { id: 'midnight', label: 'Midnight', filter: 'saturate(0.75) brightness(0.62) contrast(1.22)', tint: 'rgba(18, 28, 56, 0.34)' },
] as const

function defaultRooms(src: string): VillaRoom[] {
  return [
    {
      id: 'foyer',
      index: '01',
      name: 'Courtyard Foyer',
      wing: 'Arrival Wing',
      subtitle: 'Welcome space & first impression — ideal for product overview or property entrance.',
      src,
      crop: '28% 52%',
      baseFilter: 'brightness(0.95) contrast(1.06)',
      floorplan: { x: 10, y: 52, w: 38, h: 36 },
      hotspots: [
        {
          id: 'foyer-pavilion',
          x: 68,
          y: 52,
          kind: 'portal',
          label: 'Enter Glass Pavilion →',
          targetRoomId: 'pavilion',
        },
        {
          id: 'foyer-stone',
          x: 32,
          y: 64,
          kind: 'feature',
          label: 'Travertine Entry',
          metric: '4.8m ceiling · Natural daylight',
          detail: 'Swap this pin for your Hero Value Prop, Quickstart CTA, or architectural material spec.',
        },
      ],
    },
    {
      id: 'pavilion',
      index: '02',
      name: 'Glass Living Pavilion',
      wing: 'Main Salon',
      subtitle: 'Panoramic open floor — showcase your core workspace, flagship feature, or central hall.',
      src,
      crop: '52% 48%',
      baseFilter: 'contrast(1.08) saturate(1.1)',
      floorplan: { x: 52, y: 44, w: 40, h: 44 },
      hotspots: [
        {
          id: 'pav-terrace',
          x: 78,
          y: 58,
          kind: 'portal',
          label: 'Step to Infinity Terrace →',
          targetRoomId: 'terrace',
        },
        {
          id: 'pav-vault',
          x: 24,
          y: 44,
          kind: 'portal',
          label: '← Private Study & Vault',
          targetRoomId: 'vault',
        },
        {
          id: 'pav-glass',
          x: 50,
          y: 36,
          kind: 'feature',
          label: 'Frameless Curtain Wall',
          metric: '270° unobstructed vista',
          detail: 'Click-to-inspect pins let visitors explore product capabilities spatially without leaving the scene.',
        },
      ],
    },
    {
      id: 'terrace',
      index: '03',
      name: 'Sky Terrace & Pool',
      wing: 'Ocean Deck',
      subtitle: 'Cantilevered outdoor horizon — perfect for live telemetry, impact metrics, or sunset views.',
      src,
      crop: '76% 62%',
      baseFilter: 'saturate(1.22) contrast(1.06)',
      floorplan: { x: 52, y: 10, w: 40, h: 30 },
      hotspots: [
        {
          id: 'ter-pav',
          x: 26,
          y: 56,
          kind: 'portal',
          label: '← Back to Glass Pavilion',
          targetRoomId: 'pavilion',
        },
        {
          id: 'ter-pool',
          x: 66,
          y: 68,
          kind: 'feature',
          label: 'Infinity Edge Pool',
          metric: '18m cantilevered basin',
          detail: 'Pass distinct high-res room images per room in the `rooms` prop for a full multi-room estate or product tour.',
        },
      ],
    },
    {
      id: 'vault',
      index: '04',
      name: 'Private Study & Vault',
      wing: 'West Sanctuary',
      subtitle: 'Quiet precision room — ideal for security, pricing, compliance, or executive suite.',
      src,
      crop: '18% 36%',
      baseFilter: 'brightness(0.86) contrast(1.16) saturate(0.9)',
      floorplan: { x: 10, y: 10, w: 38, h: 38 },
      hotspots: [
        {
          id: 'vault-foyer',
          x: 74,
          y: 60,
          kind: 'portal',
          label: 'Return to Courtyard →',
          targetRoomId: 'foyer',
        },
        {
          id: 'vault-spec',
          x: 42,
          y: 44,
          kind: 'feature',
          label: 'Acoustic Cedar Study',
          metric: 'Zero-trust privacy · 24 dB',
          detail: 'Great for closing the walkthrough with enterprise controls, booking links, or private contact.',
        },
      ],
    },
  ]
}

/** Interactive spatial villa & product-wing walkthrough with drag-to-pan camera, dolly transitions, pulsing hotspots, and live architectural floorplan minimap. */
export function VillaTour({
  src = effectArt('villa-tour'),
  rooms,
  className,
}: {
  src?: string
  rooms?: VillaRoom[]
  className?: string
}) {
  const roomList = rooms ?? defaultRooms(src)
  const [roomId, setRoomId] = useState(roomList[0].id)
  const [transitioning, setTransitioning] = useState(false)
  const [activePinId, setActivePinId] = useState<string | null>(roomList[0].hotspots.find((h) => h.kind === 'feature')?.id ?? null)
  const [moodIdx, setMoodIdx] = useState(0)

  const cameraRef = useRef<HTMLDivElement>(null)
  const aim = useRef({ x: 0, y: 0 })
  const smooth = useRef({ x: 0, y: 0 })
  const dragging = useRef(false)
  const dragStart = useRef({ x: 0, y: 0, panX: 0, panY: 0 })
  const panOffset = useRef({ x: 0, y: 0 })

  const room = roomList.find((r) => r.id === roomId) ?? roomList[0]
  const mood = MOODS[moodIdx]
  const activePin = room.hotspots.find((h) => h.id === activePinId && h.kind === 'feature') ?? null

  useAnimationFrame(() => {
    const targetX = panOffset.current.x + aim.current.x * 26
    const targetY = panOffset.current.y + aim.current.y * 16
    smooth.current.x += (targetX - smooth.current.x) * 0.1
    smooth.current.y += (targetY - smooth.current.y) * 0.1
    if (cameraRef.current) {
      const scale = transitioning ? 1.32 : 1.16
      cameraRef.current.style.transform = `translate3d(${(-smooth.current.x).toFixed(1)}px, ${(-smooth.current.y).toFixed(1)}px, 0) scale(${scale})`
    }
  })

  function goToRoom(nextId: string) {
    if (nextId === roomId || transitioning) return
    setTransitioning(true)
    setActivePinId(null)
    window.setTimeout(() => {
      setRoomId(nextId)
      panOffset.current = { x: 0, y: 0 }
      const nextRoom = roomList.find((r) => r.id === nextId)
      const firstFeature = nextRoom?.hotspots.find((h) => h.kind === 'feature')
      setActivePinId(firstFeature?.id ?? null)
      window.setTimeout(() => setTransitioning(false), 60)
    }, 340)
  }

  return (
    <div
      className={className}
      onPointerDown={(event) => {
        if ((event.target as HTMLElement).closest('button')) return
        dragging.current = true
        dragStart.current = {
          x: event.clientX,
          y: event.clientY,
          panX: panOffset.current.x,
          panY: panOffset.current.y,
        }
        event.currentTarget.setPointerCapture(event.pointerId)
      }}
      onPointerMove={(event) => {
        const rect = event.currentTarget.getBoundingClientRect()
        if (dragging.current) {
          const dx = event.clientX - dragStart.current.x
          const dy = event.clientY - dragStart.current.y
          panOffset.current = {
            x: Math.max(-68, Math.min(68, dragStart.current.panX - dx * 0.45)),
            y: Math.max(-40, Math.min(40, dragStart.current.panY - dy * 0.35)),
          }
          return
        }
        aim.current = {
          x: (event.clientX - rect.left) / rect.width - 0.5,
          y: (event.clientY - rect.top) / rect.height - 0.5,
        }
      }}
      onPointerUp={() => {
        dragging.current = false
      }}
      onPointerLeave={() => {
        dragging.current = false
        aim.current = { x: 0, y: 0 }
      }}
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        minHeight: 520,
        overflow: 'hidden',
        background: '#07090e',
        color: '#f5f2eb',
        cursor: 'grab',
        userSelect: 'none',
        touchAction: 'none',
        fontFamily: 'Outfit, system-ui, sans-serif',
      }}
    >
      <style>{`@keyframes ms-beacon { 0% { transform: scale(1); opacity: 0.75; } 100% { transform: scale(2.35); opacity: 0; } }`}</style>

      {/* Panoramic Dolly-Zoom Camera Layer */}
      <div
        ref={cameraRef}
        style={{
          position: 'absolute',
          inset: 0,
          background: `${room.crop} / cover no-repeat url(${room.src ?? src})`,
          filter: `${room.baseFilter} ${mood.filter}`,
          opacity: transitioning ? 0.25 : 1,
          transition: 'opacity 340ms ease, filter 620ms ease, transform 340ms cubic-bezier(0.22, 1, 0.36, 1)',
          willChange: 'transform',
        }}
      />

      {/* Mood Light Wash & Vignette */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          background: `radial-gradient(circle at 50% 42%, ${mood.tint}, rgba(6, 8, 13, 0.68) 84%)`,
          pointerEvents: 'none',
          transition: 'background 620ms ease',
        }}
      />

      {/* Spatial In-Room Hotspots (Doorway Portals + Feature Pins) */}
      <div style={{ position: 'absolute', inset: 0, opacity: transitioning ? 0 : 1, transition: 'opacity 260ms ease' }}>
        {room.hotspots.map((spot) => {
          const isPortal = spot.kind === 'portal'
          const isSelected = activePinId === spot.id
          return (
            <button
              key={spot.id}
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                if (isPortal && spot.targetRoomId) goToRoom(spot.targetRoomId)
                else setActivePinId(isSelected ? null : spot.id)
              }}
              style={{
                position: 'absolute',
                left: `${spot.x}%`,
                top: `${spot.y}%`,
                transform: 'translate(-50%, -50%)',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                borderRadius: 999,
                padding: isPortal ? '8px 15px' : '7px 13px',
                border: isPortal
                  ? '1px solid rgba(231, 255, 106, 0.7)'
                  : isSelected
                    ? '1px solid #38e8b0'
                    : '1px solid rgba(255,255,255,0.34)',
                background: isPortal
                  ? 'rgba(10, 14, 20, 0.76)'
                  : isSelected
                    ? 'rgba(16, 46, 40, 0.88)'
                    : 'rgba(10, 14, 22, 0.68)',
                backdropFilter: 'blur(12px)',
                color: isPortal ? '#e7ff6a' : '#f5f2eb',
                fontSize: 12,
                fontWeight: 600,
                cursor: 'pointer',
                boxShadow: '0 12px 30px rgba(0,0,0,0.55)',
              }}
            >
              <span style={{ position: 'relative', width: 9, height: 9, display: 'inline-block' }}>
                <span
                  style={{
                    position: 'absolute',
                    inset: 0,
                    borderRadius: '50%',
                    background: isPortal ? '#e7ff6a' : '#38e8b0',
                    animation: 'ms-beacon 1.9s ease-out infinite',
                  }}
                />
                <span
                  style={{
                    position: 'relative',
                    display: 'block',
                    width: 9,
                    height: 9,
                    borderRadius: '50%',
                    background: isPortal ? '#e7ff6a' : '#38e8b0',
                  }}
                />
              </span>
              {spot.label}
            </button>
          )
        })}
      </div>

      {/* Top-Left Room Header + Mood Switcher */}
      <div
        style={{
          position: 'absolute',
          top: 14,
          left: 14,
          maxWidth: 'min(360px, calc(100% - 188px))',
          display: 'grid',
          gap: 8,
          zIndex: 4,
        }}
      >
        <div
          style={{
            background: 'rgba(9, 12, 18, 0.72)',
            backdropFilter: 'blur(14px)',
            border: '1px solid rgba(255,255,255,0.14)',
            borderRadius: 16,
            padding: '12px 16px',
          }}
        >
          <div style={{ font: '600 10px ui-monospace, monospace', letterSpacing: '0.18em', color: '#e7ff6a', textTransform: 'uppercase' }}>
            Room {room.index} · {room.wing}
          </div>
          <div style={{ fontFamily: 'Fraunces, Georgia, serif', fontSize: 26, lineHeight: 1.08, marginTop: 3 }}>
            {room.name}
          </div>
          <p style={{ margin: '5px 0 0', fontSize: 12.5, lineHeight: 1.45, color: 'rgba(245,242,235,0.74)' }}>
            {room.subtitle}
          </p>
        </div>

        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {MOODS.map((m, idx) => (
            <button
              key={m.id}
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                setMoodIdx(idx)
              }}
              style={{
                borderRadius: 999,
                padding: '5px 11px',
                fontSize: 11,
                fontWeight: 600,
                cursor: 'pointer',
                border: moodIdx === idx ? '1px solid #e7ff6a' : '1px solid rgba(255,255,255,0.16)',
                background: moodIdx === idx ? '#e7ff6a' : 'rgba(9, 12, 18, 0.72)',
                color: moodIdx === idx ? '#090b0f' : '#dbe3f2',
                backdropFilter: 'blur(10px)',
              }}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>

      {/* Top-Right Interactive Architectural Floorplan Minimap */}
      <div
        style={{
          position: 'absolute',
          top: 14,
          right: 14,
          width: 156,
          background: 'rgba(9, 12, 18, 0.78)',
          backdropFilter: 'blur(14px)',
          border: '1px solid rgba(255,255,255,0.16)',
          borderRadius: 16,
          padding: 10,
          zIndex: 4,
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', font: '600 9.5px ui-monospace, monospace', letterSpacing: '0.14em', color: '#9ea8bd', textTransform: 'uppercase', marginBottom: 6 }}>
          <span>Floorplan</span>
          <span style={{ color: '#e7ff6a' }}>{room.index}/0{roomList.length}</span>
        </div>
        <svg viewBox="0 0 100 96" style={{ width: '100%', height: 'auto', display: 'block' }}>
          {roomList.map((r) => {
            const active = r.id === room.id
            const { x, y, w, h } = r.floorplan
            return (
              <g key={r.id} style={{ cursor: 'pointer' }} onClick={() => goToRoom(r.id)}>
                <rect
                  x={x}
                  y={y}
                  width={w}
                  height={h}
                  rx="4"
                  fill={active ? 'rgba(231, 255, 106, 0.24)' : 'rgba(255, 255, 255, 0.05)'}
                  stroke={active ? '#e7ff6a' : 'rgba(255, 255, 255, 0.24)'}
                  strokeWidth={active ? 1.8 : 1}
                />
                <text
                  x={x + w / 2}
                  y={y + h / 2 + 3}
                  textAnchor="middle"
                  fill={active ? '#e7ff6a' : '#9ea8bd'}
                  fontSize="9"
                  fontWeight="700"
                >
                  {r.index}
                </text>
              </g>
            )
          })}
        </svg>
      </div>

      {/* Bottom-Left Active Feature Callout Card */}
      {activePin ? (
        <div
          style={{
            position: 'absolute',
            left: 14,
            bottom: 88,
            maxWidth: 'min(320px, calc(100% - 28px))',
            background: 'rgba(10, 14, 22, 0.84)',
            backdropFilter: 'blur(16px)',
            border: '1px solid rgba(56, 232, 176, 0.4)',
            borderRadius: 16,
            padding: '12px 15px',
            zIndex: 4,
            boxShadow: '0 18px 44px rgba(0,0,0,0.6)',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
            <span style={{ font: '600 10px ui-monospace, monospace', letterSpacing: '0.14em', color: '#38e8b0', textTransform: 'uppercase' }}>
              {activePin.metric ?? 'Feature Pin'}
            </span>
            <button
              type="button"
              onClick={() => setActivePinId(null)}
              style={{ border: 0, background: 'transparent', color: '#9ea8bd', cursor: 'pointer', fontSize: 15, lineHeight: 1 }}
            >
              ×
            </button>
          </div>
          <div style={{ fontFamily: 'Fraunces, Georgia, serif', fontSize: 19, marginTop: 3 }}>{activePin.label}</div>
          <p style={{ margin: '5px 0 0', fontSize: 12, lineHeight: 1.5, color: '#cbd5e1' }}>{activePin.detail}</p>
        </div>
      ) : null}

      {/* Bottom Room Navigation Strip */}
      <div
        style={{
          position: 'absolute',
          left: 16,
          right: 16,
          bottom: 14,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 10,
          flexWrap: 'wrap',
          zIndex: 4,
        }}
      >
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {roomList.map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                goToRoom(r.id)
              }}
              style={{
                borderRadius: 999,
                padding: '6px 12px',
                fontSize: 11.5,
                fontWeight: 500,
                cursor: 'pointer',
                border: r.id === room.id ? '1px solid #e7ff6a' : '1px solid rgba(255,255,255,0.16)',
                background: r.id === room.id ? 'rgba(231, 255, 106, 0.18)' : 'rgba(9, 12, 18, 0.72)',
                color: r.id === room.id ? '#e7ff6a' : '#dbe3f2',
                backdropFilter: 'blur(10px)',
              }}
            >
              {r.index} · {r.name}
            </button>
          ))}
        </div>
        <span
          style={{
            background: 'rgba(9, 12, 18, 0.72)',
            border: '1px solid rgba(255,255,255,0.14)',
            borderRadius: 999,
            padding: '5px 11px',
            fontSize: 10.5,
            letterSpacing: '0.1em',
            textTransform: 'uppercase',
            color: '#9ea8bd',
            pointerEvents: 'none',
          }}
        >
          Drag to pan · Click beacons or floorplan
        </span>
      </div>
    </div>
  )
}

export const villaTour: EffectDefinition = {
  id: 'villa-tour',
  name: 'Villa room tour',
  summary: 'Spatial room-by-room walkthrough with drag-to-pan camera, dolly transitions, pulsing feature hotspots, mood lighting, and an interactive floorplan.',
  drivers: ['pointer', 'drag'],
  componentName: 'VillaTour',
  Component: VillaTour,
}
