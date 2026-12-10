import { useEffect, useRef, useState } from 'react'
import type { EffectDefinition } from '../../types'
import { useAnimationFrame, useElementSize } from '../../lib/scroll'

export type WallSide = 'north' | 'east' | 'south' | 'west'
export type ArtifactShape = 'chain' | 'orb' | 'cube' | 'ring'

export type TourDoor = {
  id: string
  label: string
  sub: string
  targetRoomId: string
  wall: WallSide
  /** Position along the wall from -1 (left) to +1 (right). */
  offset: number
  accent: string
}

export type TourArtifact = {
  id: string
  title: string
  tag: string
  summary: string
  metric: string
  /** Room coordinates: x in [-4.2, 4.2], z in [-4.2, 4.2]. */
  x: number
  z: number
  shape: ArtifactShape
  accent: string
}

export type TourRoom = {
  id: string
  name: string
  wing: string
  parentId?: string
  accent: string
  wallTint: string
  floorTint: string
  summary: string
  doors: TourDoor[]
  artifacts: TourArtifact[]
}

/**
 * Modular 3D World Schema — edit or pass your own `rooms` array via props
 * to turn this walkthrough into a luxury villa, a SaaS product tour, or a brand headquarters.
 */
export const DEFAULT_TOUR_ROOMS: TourRoom[] = [
  {
    id: 'rotunda',
    name: 'AI Standards Rotunda',
    wing: 'Main Atrium',
    accent: '#38e8b0',
    wallTint: '#111a26',
    floorTint: '#0b1018',
    summary: 'Central entry hall. Walk around with WASD, drag to look 360°, or click any glowing portal to go deeper.',
    doors: [
      { id: 'd-sidechain', label: 'Sidechain Vault', sub: 'Immutable Proof', targetRoomId: 'sidechain', wall: 'north', offset: -0.45, accent: '#38e8b0' },
      { id: 'd-nexus', label: 'Sovereign Nexus', sub: 'Private Models', targetRoomId: 'nexus', wall: 'north', offset: 0.45, accent: '#58a6ff' },
      { id: 'd-harnesses', label: 'Custom Harnesses', sub: 'Agent Tooling', targetRoomId: 'harnesses', wall: 'east', offset: 0, accent: '#e7ff6a' },
      { id: 'd-rathos', label: 'RathOS Deck', sub: 'Control Plane', targetRoomId: 'rathos', wall: 'west', offset: 0, accent: '#a882ff' },
    ],
    artifacts: [
      {
        id: 'art-charter',
        title: 'Sovereign Charter',
        tag: 'Center Pedestal',
        metric: 'Zero Cloud Lock-In · 100% Verifiable',
        summary: 'Every room in this headquarters represents an independent pillar. Walk up to any pedestal or click a portal to dive deeper.',
        x: 0,
        z: 1.4,
        shape: 'ring',
        accent: '#38e8b0',
      },
      {
        id: 'art-telemetry',
        title: 'Live Perimeter Beacon',
        tag: 'South-East Alcove',
        metric: '< 4ms Policy Gate',
        summary: 'Checks every nook and corner: autonomous actions are verified before crossing your boundary.',
        x: 3.1,
        z: -2.4,
        shape: 'orb',
        accent: '#e7ff6a',
      },
    ],
  },
  {
    id: 'sidechain',
    name: 'Private Sidechain Vault',
    wing: 'Depth Level 02',
    parentId: 'rotunda',
    accent: '#38e8b0',
    wallTint: '#0e2020',
    floorTint: '#081314',
    summary: 'Tamper-evident hash-chained receipts sealed inside your own perimeter without leaking raw secrets.',
    doors: [
      { id: 'd-anchor', label: 'XRPL Anchor Sanctum', sub: 'Go Deeper → Level 03', targetRoomId: 'anchor', wall: 'north', offset: 0, accent: '#facc15' },
      { id: 'd-back-rot-1', label: '← AI Standards Rotunda', sub: 'Return to Hub', targetRoomId: 'rotunda', wall: 'south', offset: 0, accent: '#94a3b8' },
    ],
    artifacts: [
      {
        id: 'art-merkle',
        title: 'Merkle Receipt Chain',
        tag: 'West Corner',
        metric: 'SHA-256 · Append-Only',
        summary: 'Each decision is cryptographically linked to the prior block so historical logs cannot be silently rewritten.',
        x: -2.8,
        z: 1.6,
        shape: 'chain',
        accent: '#38e8b0',
      },
      {
        id: 'art-zk',
        title: 'Zero-Knowledge Proof Box',
        tag: 'East Corner',
        metric: 'Reveal Zero PII',
        summary: 'Prove regulatory compliance to external auditors without exposing customer prompts or proprietary models.',
        x: 2.8,
        z: 1.4,
        shape: 'cube',
        accent: '#58a6ff',
      },
    ],
  },
  {
    id: 'anchor',
    name: 'XRPL Anchor Sanctum',
    wing: 'Depth Level 03 · Inner Core',
    parentId: 'sidechain',
    accent: '#facc15',
    wallTint: '#1f1a10',
    floorTint: '#120f09',
    summary: 'Deepest verification vault: periodic cryptographic roots stamped onto an independent public ledger.',
    doors: [
      { id: 'd-back-sc', label: '← Sidechain Vault', sub: 'Back to Level 02', targetRoomId: 'sidechain', wall: 'south', offset: 0, accent: '#38e8b0' },
      { id: 'd-back-hub', label: '← Main Rotunda', sub: 'Jump to Level 01', targetRoomId: 'rotunda', wall: 'west', offset: 0, accent: '#94a3b8' },
    ],
    artifacts: [
      {
        id: 'art-root',
        title: 'Genesis Root Seal',
        tag: 'Inner Sanctum',
        metric: 'FRCP 37(e) · Court-Admissible',
        summary: 'Independent timestamped proof that your private chain existed unchanged at an exact moment in time.',
        x: 0,
        z: 2.2,
        shape: 'ring',
        accent: '#facc15',
      },
    ],
  },
  {
    id: 'nexus',
    name: 'Sovereign Models Nexus',
    wing: 'Depth Level 02',
    parentId: 'rotunda',
    accent: '#58a6ff',
    wallTint: '#0f182c',
    floorTint: '#090e1a',
    summary: 'Dedicated GPU inference chamber running open-weight models inside your own walls with zero external telemetry.',
    doors: [
      { id: 'd-to-harnesses', label: 'Custom Harnesses →', sub: 'Cross-Link Wing', targetRoomId: 'harnesses', wall: 'east', offset: 0, accent: '#e7ff6a' },
      { id: 'd-back-rot-2', label: '← AI Standards Rotunda', sub: 'Return to Hub', targetRoomId: 'rotunda', wall: 'south', offset: 0, accent: '#94a3b8' },
    ],
    artifacts: [
      {
        id: 'art-gpu',
        title: 'Bare-Metal Inference Core',
        tag: 'North Core',
        metric: 'Local Weights · Air-Gap Ready',
        summary: 'Zero prompts leave your subnet. Swap models dynamically per workload without vendor lock-in.',
        x: 0,
        z: 2.3,
        shape: 'orb',
        accent: '#58a6ff',
      },
      {
        id: 'art-router',
        title: 'Latency & Budget Router',
        tag: 'West Corner',
        metric: 'Hard Spend Caps',
        summary: 'Routes tasks across fast small models and deep reasoning engines while enforcing synchronous dollar ceilings.',
        x: -2.9,
        z: 0.6,
        shape: 'cube',
        accent: '#38e8b0',
      },
    ],
  },
  {
    id: 'harnesses',
    name: 'Custom Harnesses Lab',
    wing: 'Depth Level 02',
    parentId: 'rotunda',
    accent: '#e7ff6a',
    wallTint: '#191d12',
    floorTint: '#0f120b',
    summary: 'Deterministic tool-execution sandboxes, human-in-the-lead gates, and enterprise workflow connectors.',
    doors: [
      { id: 'd-to-rathos', label: 'RathOS Command Deck →', sub: 'Cross-Link Wing', targetRoomId: 'rathos', wall: 'north', offset: 0, accent: '#a882ff' },
      { id: 'd-back-rot-3', label: '← AI Standards Rotunda', sub: 'Return to Hub', targetRoomId: 'rotunda', wall: 'west', offset: 0, accent: '#94a3b8' },
    ],
    artifacts: [
      {
        id: 'art-sandbox',
        title: 'Tool Execution Cage',
        tag: 'Center Lab',
        metric: 'Policy-Before-Action',
        summary: 'Every shell command, API write, or financial transfer passes deterministic schema and policy verification first.',
        x: 0.4,
        z: 1.8,
        shape: 'cube',
        accent: '#e7ff6a',
      },
    ],
  },
  {
    id: 'rathos',
    name: 'RathOS Command Deck',
    wing: 'Depth Level 02',
    parentId: 'rotunda',
    accent: '#a882ff',
    wallTint: '#191229',
    floorTint: '#0e0a18',
    summary: 'Unified operator cockpit orchestrating fleets, deployments, keys, and live telemetry across every node.',
    doors: [
      { id: 'd-to-sidechain', label: 'Sidechain Vault →', sub: 'Cross-Link Wing', targetRoomId: 'sidechain', wall: 'north', offset: 0, accent: '#38e8b0' },
      { id: 'd-back-rot-4', label: '← AI Standards Rotunda', sub: 'Return to Hub', targetRoomId: 'rotunda', wall: 'east', offset: 0, accent: '#94a3b8' },
    ],
    artifacts: [
      {
        id: 'art-fleet',
        title: 'Fleet Topology Matrix',
        tag: 'Command Pedestal',
        metric: 'Drop-and-Walk Deploy',
        summary: 'Provision, monitor, and audit sovereign appliances from one pane of glass without tribal knowledge.',
        x: -0.6,
        z: 2.0,
        shape: 'ring',
        accent: '#a882ff',
      },
    ],
  },
]

const HALF = 5.2 // Half room width/depth in 3D world units
const WALL_H = 3.6
const EYE_H = 1.65

type HitRegion = {
  kind: 'door' | 'artifact'
  id: string
  targetRoomId?: string
  x: number
  y: number
  w: number
  h: number
  depth: number
}

function doorWorldPos(door: TourDoor) {
  const span = HALF - 1.5
  const pos = door.offset * span
  if (door.wall === 'north') return { x: pos, z: HALF - 0.04, nx: 0, nz: -1, dirX: 1, dirZ: 0 }
  if (door.wall === 'south') return { x: -pos, z: -HALF + 0.04, nx: 0, nz: 1, dirX: -1, dirZ: 0 }
  if (door.wall === 'east') return { x: HALF - 0.04, z: -pos, nx: -1, nz: 0, dirX: 0, dirZ: -1 }
  return { x: -HALF + 0.04, z: pos, nx: 1, nz: 0, dirX: 0, dirZ: 1 }
}

/**
 * First-person 3D walkable multi-room tour engine (zero external dependencies).
 * Drag to look 360°, walk every nook and corner with WASD/Arrows, and click glowing portals to dive room-by-room.
 */
export function VillaTour({
  rooms = DEFAULT_TOUR_ROOMS,
  className,
}: {
  rooms?: TourRoom[]
  className?: string
}) {
  const hostRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const size = useElementSize(hostRef)

  const [roomId, setRoomId] = useState(rooms[0].id)
  const [inspectId, setInspectId] = useState<string | null>(null)
  const [fade, setFade] = useState(0)
  const [hudPos, setHudPos] = useState({ x: 0, z: -2.8, yaw: 0 })

  const room = rooms.find((r) => r.id === roomId) ?? rooms[0]
  const roomRef = useRef(room)
  roomRef.current = room

  // First-person camera state
  const cam = useRef({
    x: 0,
    z: -3.0,
    yaw: 0,
    pitch: -0.04,
    targetYaw: 0,
    targetPitch: -0.04,
    bob: 0,
  })
  const keys = useRef<Set<string>>(new Set())
  const drag = useRef<{ active: boolean; moved: boolean; lx: number; ly: number }>({ active: false, moved: false, lx: 0, ly: 0 })
  const autoWalk = useRef<{ tx: number; tz: number; targetRoomId?: string; inspectId?: string } | null>(null)
  const hitsRef = useRef<HitRegion[]>([])
  const hoveredRef = useRef<string | null>(null)

  // Breadcrumb lineage path from root to current room
  const breadcrumbs: TourRoom[] = []
  let cursor: TourRoom | undefined = room
  const visited = new Set<string>()
  while (cursor && !visited.has(cursor.id)) {
    visited.add(cursor.id)
    breadcrumbs.unshift(cursor)
    cursor = cursor.parentId ? rooms.find((r) => r.id === cursor?.parentId) : undefined
  }

  function enterRoom(nextId: string) {
    if (!rooms.some((r) => r.id === nextId)) return
    setFade(1)
    setInspectId(null)
    window.setTimeout(() => {
      setRoomId(nextId)
      cam.current.x = 0
      cam.current.z = -3.2
      cam.current.yaw = 0
      cam.current.targetYaw = 0
      cam.current.pitch = -0.04
      cam.current.targetPitch = -0.04
      autoWalk.current = null
      window.setTimeout(() => setFade(0), 60)
    }, 260)
  }

  // Keyboard WASD + Arrow support
  useEffect(() => {
    const onDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA') return
      const k = e.key.toLowerCase()
      if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) {
        keys.current.add(k)
        autoWalk.current = null
      }
    }
    const onUp = (e: KeyboardEvent) => keys.current.delete(e.key.toLowerCase())
    window.addEventListener('keydown', onDown)
    window.addEventListener('keyup', onUp)
    return () => {
      window.removeEventListener('keydown', onDown)
      window.removeEventListener('keyup', onUp)
    }
  }, [])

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

    const c = cam.current
    const activeRoom = roomRef.current

    // Smooth look interpolation
    c.yaw += (c.targetYaw - c.yaw) * 0.16
    c.pitch += (c.targetPitch - c.pitch) * 0.16

    // Movement from WASD / Arrows or click-to-walk target
    let moveFwd = 0
    let moveRight = 0
    if (keys.current.has('w') || keys.current.has('arrowup')) moveFwd += 1
    if (keys.current.has('s') || keys.current.has('arrowdown')) moveFwd -= 1
    if (keys.current.has('d')) moveRight += 1
    if (keys.current.has('a')) moveRight -= 1
    if (keys.current.has('arrowleft')) c.targetYaw -= 0.045
    if (keys.current.has('arrowright')) c.targetYaw += 0.045

    let moving = false
    if (autoWalk.current) {
      const aw = autoWalk.current
      const dx = aw.tx - c.x
      const dz = aw.tz - c.z
      const dist = Math.hypot(dx, dz)
      const desiredYaw = Math.atan2(dx, dz)
      let diff = desiredYaw - c.targetYaw
      while (diff > Math.PI) diff -= Math.PI * 2
      while (diff < -Math.PI) diff += Math.PI * 2
      c.targetYaw += diff * 0.14
      if (dist > 0.35) {
        c.x += (dx / dist) * 0.14
        c.z += (dz / dist) * 0.14
        moving = true
      } else {
        const nextRoom = aw.targetRoomId
        const nextArtifact = aw.inspectId
        autoWalk.current = null
        if (nextRoom) enterRoom(nextRoom)
        else if (nextArtifact) setInspectId(nextArtifact)
      }
    } else if (moveFwd !== 0 || moveRight !== 0) {
      const speed = 0.085
      const sinY = Math.sin(c.yaw)
      const cosY = Math.cos(c.yaw)
      c.x += (sinY * moveFwd + cosY * moveRight) * speed
      c.z += (cosY * moveFwd - sinY * moveRight) * speed
      moving = true
    }

    // Clamp player inside room perimeter (leave 0.75 buffer from walls)
    const bound = HALF - 0.75
    c.x = Math.max(-bound, Math.min(bound, c.x))
    c.z = Math.max(-bound, Math.min(bound, c.z))
    c.bob = moving ? c.bob + 0.18 : c.bob * 0.85
    const eyeY = EYE_H + (moving ? Math.sin(c.bob) * 0.045 : 0)

    // Update minimap HUD position lightly every ~6 frames
    if ((Math.floor(time / 80) % 2) === 0) {
      setHudPos({ x: c.x, z: c.z, yaw: c.yaw })
    }

    // --- 3D Projection Helper ---
    const focal = Math.min(w, h) * 0.78
    const cx = w * 0.5
    const cy = h * 0.5
    const sinYaw = Math.sin(c.yaw)
    const cosYaw = Math.cos(c.yaw)
    const sinPitch = Math.sin(c.pitch)
    const cosPitch = Math.cos(c.pitch)

    const toCamera = (wx: number, wy: number, wz: number) => {
      const dx = wx - c.x
      const dy = wy - eyeY
      const dz = wz - c.z
      const rx = dx * cosYaw - dz * sinYaw
      const rz = dx * sinYaw + dz * cosYaw
      const ry = dy * cosPitch - rz * sinPitch
      const fz = dy * sinPitch + rz * cosPitch
      return { x: rx, y: ry, z: fz }
    }

    const projectCam = (pt: { x: number; y: number; z: number }) => ({
      sx: cx + (pt.x / pt.z) * focal,
      sy: cy - (pt.y / pt.z) * focal,
      z: pt.z,
    })

    // Near-plane clipped 3D polygon drawer (prevents artifacts when walking right next to walls/floors!)
    const drawPoly3D = (
      worldPts: [number, number, number][],
      fill: string,
      stroke?: string,
      lineWidth = 1,
    ) => {
      const NEAR = 0.18
      const camPts = worldPts.map(([x, y, z]) => toCamera(x, y, z))
      const clipped: { x: number; y: number; z: number }[] = []
      for (let i = 0; i < camPts.length; i += 1) {
        const a = camPts[i]
        const b = camPts[(i + 1) % camPts.length]
        const aIn = a.z >= NEAR
        const bIn = b.z >= NEAR
        if (aIn) clipped.push(a)
        if (aIn !== bIn) {
          const t = (NEAR - a.z) / (b.z - a.z)
          clipped.push({
            x: a.x + (b.x - a.x) * t,
            y: a.y + (b.y - a.y) * t,
            z: NEAR,
          })
        }
      }
      if (clipped.length < 3) return null
      const screen = clipped.map(projectCam)
      ctx.beginPath()
      screen.forEach((p, idx) => {
        if (idx === 0) ctx.moveTo(p.sx, p.sy)
        else ctx.lineTo(p.sx, p.sy)
      })
      ctx.closePath()
      ctx.fillStyle = fill
      ctx.fill()
      if (stroke) {
        ctx.strokeStyle = stroke
        ctx.lineWidth = lineWidth * dpr
        ctx.stroke()
      }
      return screen
    }

    // 1. Background / Ceiling / Floor Ambient
    ctx.fillStyle = '#05070c'
    ctx.fillRect(0, 0, w, h)

    // Floor slab
    drawPoly3D(
      [
        [-HALF, 0, -HALF],
        [HALF, 0, -HALF],
        [HALF, 0, HALF],
        [-HALF, 0, HALF],
      ],
      activeRoom.floorTint,
    )

    // Perspective architectural floor tile grid
    ctx.strokeStyle = `${activeRoom.accent}24`
    ctx.lineWidth = 1 * dpr
    const gridSteps = 8
    const drawLine3D = (a: [number, number, number], b: [number, number, number]) => {
      const NEAR = 0.18
      let pa = toCamera(...a)
      let pb = toCamera(...b)
      if (pa.z < NEAR && pb.z < NEAR) return
      if (pa.z < NEAR) {
        const t = (NEAR - pa.z) / (pb.z - pa.z)
        pa = { x: pa.x + (pb.x - pa.x) * t, y: pa.y + (pb.y - pa.y) * t, z: NEAR }
      } else if (pb.z < NEAR) {
        const t = (NEAR - pb.z) / (pa.z - pb.z)
        pb = { x: pb.x + (pa.x - pb.x) * t, y: pb.y + (pa.y - pb.y) * t, z: NEAR }
      }
      const sa = projectCam(pa)
      const sb = projectCam(pb)
      ctx.beginPath()
      ctx.moveTo(sa.sx, sa.sy)
      ctx.lineTo(sb.sx, sb.sy)
      ctx.stroke()
    }
    for (let i = 0; i <= gridSteps; i += 1) {
      const p = -HALF + (i / gridSteps) * HALF * 2
      drawLine3D([p, 0.005, -HALF], [p, 0.005, HALF])
      drawLine3D([-HALF, 0.005, p], [HALF, 0.005, p])
    }

    // Ceiling + luminous architectural skylight panel
    drawPoly3D(
      [
        [-HALF, WALL_H, -HALF],
        [HALF, WALL_H, -HALF],
        [HALF, WALL_H, HALF],
        [-HALF, WALL_H, HALF],
      ],
      '#090d16',
    )
    drawPoly3D(
      [
        [-2.2, WALL_H - 0.02, -2.2],
        [2.2, WALL_H - 0.02, -2.2],
        [2.2, WALL_H - 0.02, 2.2],
        [-2.2, WALL_H - 0.02, 2.2],
      ],
      `${activeRoom.accent}18`,
      `${activeRoom.accent}66`,
      1.5,
    )

    // 2. Four Room Walls with subtle lighting variation
    const walls: { pts: [number, number, number][]; shade: string }[] = [
      { pts: [[-HALF, 0, HALF], [HALF, 0, HALF], [HALF, WALL_H, HALF], [-HALF, WALL_H, HALF]], shade: activeRoom.wallTint },
      { pts: [[HALF, 0, HALF], [HALF, 0, -HALF], [HALF, WALL_H, -HALF], [HALF, WALL_H, HALF]], shade: '#0d1420' },
      { pts: [[HALF, 0, -HALF], [-HALF, 0, -HALF], [-HALF, WALL_H, -HALF], [HALF, WALL_H, -HALF]], shade: '#0b101b' },
      { pts: [[-HALF, 0, -HALF], [-HALF, 0, HALF], [-HALF, WALL_H, HALF], [-HALF, WALL_H, -HALF]], shade: '#0f1624' },
    ]
    for (const wall of walls) {
      drawPoly3D(wall.pts, wall.shade, 'rgba(255, 255, 255, 0.09)', 1.2)
    }

    // Glowing architectural baseboard LED strip around all 4 walls
    ctx.strokeStyle = `${activeRoom.accent}66`
    ctx.lineWidth = 2 * dpr
    drawLine3D([-HALF, 0.06, HALF], [HALF, 0.06, HALF])
    drawLine3D([HALF, 0.06, HALF], [HALF, 0.06, -HALF])
    drawLine3D([HALF, 0.06, -HALF], [-HALF, 0.06, -HALF])
    drawLine3D([-HALF, 0.06, -HALF], [-HALF, 0.06, HALF])

    // 3. Draw Glowing 3D Portal Doorways & register clickable hitboxes
    const nextHits: HitRegion[] = []

    for (const door of activeRoom.doors) {
      const dp = doorWorldPos(door)
      const hw = 0.92
      const dh = 2.55
      const isHover = hoveredRef.current === door.id
      const pBL: [number, number, number] = [dp.x - dp.dirX * hw, 0.02, dp.z - dp.dirZ * hw]
      const pBR: [number, number, number] = [dp.x + dp.dirX * hw, 0.02, dp.z + dp.dirZ * hw]
      const pTR: [number, number, number] = [dp.x + dp.dirX * hw, dh, dp.z + dp.dirZ * hw]
      const pTL: [number, number, number] = [dp.x - dp.dirX * hw, dh, dp.z - dp.dirZ * hw]

      // Guide light strip on the floor leading from room center to this doorway
      ctx.strokeStyle = `${door.accent}${isHover ? 'aa' : '44'}`
      ctx.lineWidth = (isHover ? 3 : 1.5) * dpr
      drawLine3D([0, 0.015, 0], [dp.x + dp.nx * 0.4, 0.015, dp.z + dp.nz * 0.4])

      // Inner portal depth glow
      const screen = drawPoly3D(
        [pBL, pBR, pTR, pTL],
        isHover ? `${door.accent}36` : `${door.accent}18`,
        door.accent,
        isHover ? 3.2 : 2,
      )

      // Inner nested doorframe illusion (depth corridor lines)
      drawPoly3D(
        [
          [dp.x - dp.dirX * (hw * 0.72), 0.18, dp.z - dp.dirZ * (hw * 0.72)],
          [dp.x + dp.dirX * (hw * 0.72), 0.18, dp.z + dp.dirZ * (hw * 0.72)],
          [dp.x + dp.dirX * (hw * 0.72), dh * 0.86, dp.z + dp.dirZ * (hw * 0.72)],
          [dp.x - dp.dirX * (hw * 0.72), dh * 0.86, dp.z - dp.dirZ * (hw * 0.72)],
        ],
        'rgba(4, 8, 14, 0.75)',
        `${door.accent}66`,
        1.2,
      )

      if (screen) {
        const xs = screen.map((p) => p.sx)
        const ys = screen.map((p) => p.sy)
        const minX = Math.min(...xs)
        const maxX = Math.max(...xs)
        const minY = Math.min(...ys)
        const maxY = Math.max(...ys)
        const midCam = toCamera(dp.x, dh * 0.5, dp.z)
        if (midCam.z > 0.4) {
          nextHits.push({
            kind: 'door',
            id: door.id,
            targetRoomId: door.targetRoomId,
            x: minX,
            y: minY,
            w: maxX - minX,
            h: maxY - minY,
            depth: midCam.z,
          })

          // Crisp floating portal header sign right above the 3D doorway
          const topSign = projectCam(toCamera(dp.x, dh + 0.34, dp.z))
          const scale = Math.min(1.15, Math.max(0.62, 3.6 / midCam.z))
          ctx.save()
          ctx.font = `600 ${Math.round(13 * scale * dpr)}px Outfit, sans-serif`
          const labelW = ctx.measureText(door.label).width + 24 * dpr
          const pillH = 26 * scale * dpr
          ctx.fillStyle = isHover ? door.accent : 'rgba(8, 12, 20, 0.86)'
          ctx.strokeStyle = door.accent
          ctx.lineWidth = 1.4 * dpr
          ctx.beginPath()
          ctx.roundRect(topSign.sx - labelW / 2, topSign.sy - pillH / 2, labelW, pillH, 999)
          ctx.fill()
          ctx.stroke()
          ctx.fillStyle = isHover ? '#07090e' : '#f5f2eb'
          ctx.textAlign = 'center'
          ctx.textBaseline = 'middle'
          ctx.fillText(door.label, topSign.sx, topSign.sy)
          ctx.restore()
        }
      }
    }

    // 4. Draw 3D Interactive Pedestals & Holographic Artifacts (depth-sorted far → near)
    const sortedArtifacts = [...activeRoom.artifacts]
      .map((art) => ({ art, camPos: toCamera(art.x, 1.35, art.z) }))
      .filter((item) => item.camPos.z > 0.45)
      .sort((a, b) => b.camPos.z - a.camPos.z)

    for (const { art, camPos } of sortedArtifacts) {
      const isHover = hoveredRef.current === art.id
      const pw = 0.42
      const ph = 0.92
      // Pedestal top + front column
      drawPoly3D(
        [
          [art.x - pw, ph, art.z - pw],
          [art.x + pw, ph, art.z - pw],
          [art.x + pw, ph, art.z + pw],
          [art.x - pw, ph, art.z + pw],
        ],
        '#1a2232',
        `${art.accent}88`,
        1.4,
      )
      drawPoly3D(
        [
          [art.x - pw * 0.72, 0, art.z - pw * 0.72],
          [art.x + pw * 0.72, 0, art.z - pw * 0.72],
          [art.x + pw * 0.72, ph, art.z - pw * 0.72],
          [art.x - pw * 0.72, ph, art.z - pw * 0.72],
        ],
        '#0f1522',
        'rgba(255,255,255,0.12)',
        1,
      )

      // Floating animated holographic sculpture above the pedestal
      const floatY = 1.48 + Math.sin(time / 550 + art.x) * 0.1
      const p = projectCam(toCamera(art.x, floatY, art.z))
      const r = Math.max(12, Math.min(48, (focal * 0.32) / camPos.z))

      ctx.save()
      const glow = ctx.createRadialGradient(p.sx, p.sy, 2, p.sx, p.sy, r * 1.9)
      glow.addColorStop(0, `${art.accent}88`)
      glow.addColorStop(1, 'rgba(0,0,0,0)')
      ctx.fillStyle = glow
      ctx.beginPath()
      ctx.arc(p.sx, p.sy, r * 1.9, 0, Math.PI * 2)
      ctx.fill()

      ctx.strokeStyle = art.accent
      ctx.lineWidth = (isHover ? 2.6 : 1.8) * dpr
      const spin = time / 900
      if (art.shape === 'ring') {
        ctx.beginPath()
        ctx.ellipse(p.sx, p.sy, r, r * 0.42, spin, 0, Math.PI * 2)
        ctx.stroke()
        ctx.beginPath()
        ctx.ellipse(p.sx, p.sy, r * 0.75, r * 0.75, -spin, 0, Math.PI * 2)
        ctx.stroke()
      } else if (art.shape === 'chain') {
        for (let k = -1; k <= 1; k += 1) {
          ctx.beginPath()
          ctx.roundRect(p.sx - r * 0.45 + k * r * 0.35, p.sy - r * 0.28 + Math.sin(spin + k) * 4, r * 0.65, r * 0.42, 8)
          ctx.stroke()
        }
      } else if (art.shape === 'cube') {
        const s = r * 0.75
        const ox = Math.cos(spin) * s * 0.32
        ctx.strokeRect(p.sx - s * 0.5, p.sy - s * 0.5, s, s)
        ctx.strokeRect(p.sx - s * 0.5 + ox, p.sy - s * 0.5 - s * 0.25, s, s)
      } else {
        ctx.beginPath()
        ctx.arc(p.sx, p.sy, r * 0.65, 0, Math.PI * 2)
        ctx.stroke()
        ctx.fillStyle = `${art.accent}44`
        ctx.fill()
      }

      // Floating artifact tag
      ctx.font = `600 ${Math.round(11 * dpr)}px "JetBrains Mono", ui-monospace, monospace`
      ctx.fillStyle = isHover ? '#e7ff6a' : '#dbe3f2'
      ctx.textAlign = 'center'
      ctx.fillText(art.title, p.sx, p.sy - r - 10 * dpr)
      ctx.restore()

      nextHits.push({
        kind: 'artifact',
        id: art.id,
        x: p.sx - r * 1.4,
        y: p.sy - r * 1.4,
        w: r * 2.8,
        h: r * 2.8,
        depth: camPos.z,
      })
    }

    hitsRef.current = nextHits.sort((a, b) => a.depth - b.depth)
  })

  function findHit(clientX: number, clientY: number) {
    const canvas = canvasRef.current
    if (!canvas) return null
    const rect = canvas.getBoundingClientRect()
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const x = (clientX - rect.left) * dpr
    const y = (clientY - rect.top) * dpr
    return hitsRef.current.find((h) => x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) ?? null
  }

  function handleCanvasClick(clientX: number, clientY: number) {
    const hit = findHit(clientX, clientY)
    if (!hit) return
    if (hit.kind === 'door' && hit.targetRoomId) {
      const door = room.doors.find((d) => d.id === hit.id)
      if (door) {
        const dp = doorWorldPos(door)
        autoWalk.current = { tx: dp.x + dp.nx * 0.9, tz: dp.z + dp.nz * 0.9, targetRoomId: door.targetRoomId }
      } else {
        enterRoom(hit.targetRoomId)
      }
    } else if (hit.kind === 'artifact') {
      const art = room.artifacts.find((a) => a.id === hit.id)
      if (art) {
        setInspectId(art.id)
        const angle = Math.atan2(art.x - cam.current.x, art.z - cam.current.z)
        cam.current.targetYaw = angle
      }
    }
  }

  const inspected = room.artifacts.find((a) => a.id === inspectId) ?? null

  return (
    <div
      ref={hostRef}
      className={className}
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        minHeight: 540,
        overflow: 'hidden',
        background: '#05070c',
        color: '#f5f2eb',
        userSelect: 'none',
        touchAction: 'none',
        fontFamily: 'Outfit, system-ui, sans-serif',
      }}
    >
      <canvas
        ref={canvasRef}
        aria-label="Interactive 3D multi-room tour"
        style={{ width: '100%', height: '100%', display: 'block', cursor: drag.current.active ? 'grabbing' : 'grab' }}
        onPointerDown={(e) => {
          drag.current = { active: true, moved: false, lx: e.clientX, ly: e.clientY }
          e.currentTarget.setPointerCapture(e.pointerId)
        }}
        onPointerMove={(e) => {
          if (drag.current.active) {
            const dx = e.clientX - drag.current.lx
            const dy = e.clientY - drag.current.ly
            if (Math.hypot(dx, dy) > 3) drag.current.moved = true
            drag.current.lx = e.clientX
            drag.current.ly = e.clientY
            cam.current.targetYaw -= dx * 0.0055
            cam.current.targetPitch = Math.max(-0.42, Math.min(0.42, cam.current.targetPitch - dy * 0.0038))
            autoWalk.current = null
            return
          }
          const hit = findHit(e.clientX, e.clientY)
          hoveredRef.current = hit?.id ?? null
        }}
        onPointerUp={(e) => {
          const wasMoved = drag.current.moved
          drag.current.active = false
          if (!wasMoved) handleCanvasClick(e.clientX, e.clientY)
        }}
      />

      {/* Room transition flash veil */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          background: '#05070c',
          opacity: fade,
          pointerEvents: 'none',
          transition: 'opacity 240ms ease',
          zIndex: 10,
        }}
      />

      {/* Top-Left Breadcrumb & Room Header */}
      <div
        style={{
          position: 'absolute',
          top: 14,
          left: 14,
          maxWidth: 'min(390px, calc(100% - 178px))',
          background: 'rgba(8, 12, 20, 0.78)',
          backdropFilter: 'blur(14px)',
          border: `1px solid ${room.accent}44`,
          borderRadius: 16,
          padding: '10px 14px',
          zIndex: 4,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 5, flexWrap: 'wrap', font: '600 10px "JetBrains Mono", ui-monospace, monospace', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
          {breadcrumbs.map((b, idx) => (
            <span key={b.id} style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
              {idx > 0 ? <span style={{ color: '#64748b' }}>/</span> : null}
              <button
                type="button"
                onClick={() => enterRoom(b.id)}
                style={{
                  border: 0,
                  background: 'transparent',
                  padding: 0,
                  color: b.id === room.id ? room.accent : '#9ea8bd',
                  cursor: 'pointer',
                  font: 'inherit',
                  textTransform: 'inherit',
                }}
              >
                {b.name}
              </button>
            </span>
          ))}
        </div>
        <div style={{ fontFamily: 'Fraunces, Georgia, serif', fontSize: 22, lineHeight: 1.1, marginTop: 4 }}>{room.name}</div>
        <p style={{ margin: '4px 0 0', fontSize: 12, lineHeight: 1.4, color: '#a8b2c6' }}>{room.summary}</p>
      </div>

      {/* Top-Right Live Radar Minimap + Player Facing Cone */}
      <div
        style={{
          position: 'absolute',
          top: 14,
          right: 14,
          width: 152,
          background: 'rgba(8, 12, 20, 0.82)',
          backdropFilter: 'blur(14px)',
          border: '1px solid rgba(255,255,255,0.16)',
          borderRadius: 16,
          padding: 10,
          zIndex: 4,
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', font: '600 9.5px ui-monospace, monospace', letterSpacing: '0.14em', color: '#9ea8bd', textTransform: 'uppercase', marginBottom: 6 }}>
          <span>Radar</span>
          <span style={{ color: room.accent }}>{room.wing.split(' ')[0]}</span>
        </div>
        <svg viewBox="-6 -6 12 12" style={{ width: '100%', height: 112, display: 'block', background: '#070a11', borderRadius: 10, border: '1px solid rgba(255,255,255,0.08)' }}>
          <rect x={-HALF} y={-HALF} width={HALF * 2} height={HALF * 2} fill="none" stroke={`${room.accent}55`} strokeWidth="0.22" />
          {/* Doorway markers */}
          {room.doors.map((d) => {
            const dp = doorWorldPos(d)
            return <circle key={d.id} cx={dp.x} cy={-dp.z} r="0.65" fill={d.accent} style={{ cursor: 'pointer' }} onClick={() => enterRoom(d.targetRoomId)} />
          })}
          {/* Artifact markers */}
          {room.artifacts.map((a) => (
            <rect key={a.id} x={a.x - 0.35} y={-a.z - 0.35} width="0.7" height="0.7" fill="#ffffff" />
          ))}
          {/* Live player beacon + sight cone */}
          <g transform={`translate(${hudPos.x.toFixed(2)}, ${(-hudPos.z).toFixed(2)}) rotate(${((hudPos.yaw * 180) / Math.PI).toFixed(1)})`}>
            <path d="M 0 0 L -1.3 -2.6 L 1.3 -2.6 Z" fill={`${room.accent}44`} />
            <circle r="0.48" fill="#e7ff6a" />
          </g>
        </svg>
      </div>

      {/* Artifact Inspection Callout */}
      {inspected ? (
        <div
          style={{
            position: 'absolute',
            left: 14,
            bottom: 72,
            maxWidth: 'min(340px, calc(100% - 28px))',
            background: 'rgba(10, 14, 24, 0.88)',
            backdropFilter: 'blur(16px)',
            border: `1px solid ${inspected.accent}66`,
            borderRadius: 16,
            padding: '12px 15px',
            zIndex: 5,
            boxShadow: '0 20px 50px rgba(0,0,0,0.65)',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
            <span style={{ font: '600 10px ui-monospace, monospace', letterSpacing: '0.14em', color: inspected.accent, textTransform: 'uppercase' }}>
              {inspected.tag} · {inspected.metric}
            </span>
            <button type="button" onClick={() => setInspectId(null)} style={{ border: 0, background: 'transparent', color: '#9ea8bd', cursor: 'pointer', fontSize: 16 }}>
              ×
            </button>
          </div>
          <div style={{ fontFamily: 'Fraunces, Georgia, serif', fontSize: 20, marginTop: 3 }}>{inspected.title}</div>
          <p style={{ margin: '5px 0 0', fontSize: 12.5, lineHeight: 1.5, color: '#dbe3f2' }}>{inspected.summary}</p>
        </div>
      ) : null}

      {/* Bottom Portal Quick-Jump + On-Screen Walk Controls */}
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
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {room.doors.map((d) => (
            <button
              key={d.id}
              type="button"
              onClick={() => {
                const dp = doorWorldPos(d)
                autoWalk.current = { tx: dp.x + dp.nx * 0.9, tz: dp.z + dp.nz * 0.9, targetRoomId: d.targetRoomId }
              }}
              style={{
                borderRadius: 999,
                padding: '6px 12px',
                fontSize: 11.5,
                fontWeight: 600,
                cursor: 'pointer',
                border: `1px solid ${d.accent}77`,
                background: 'rgba(8, 12, 20, 0.82)',
                backdropFilter: 'blur(10px)',
                color: '#f5f2eb',
              }}
            >
              {d.label}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <button
            type="button"
            onPointerDown={() => keys.current.add('w')}
            onPointerUp={() => keys.current.delete('w')}
            onPointerLeave={() => keys.current.delete('w')}
            style={{
              borderRadius: 999,
              padding: '6px 12px',
              border: '1px solid rgba(231,255,106,0.45)',
              background: 'rgba(231,255,106,0.14)',
              color: '#e7ff6a',
              fontSize: 11,
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Hold to Walk ↑
          </button>
          <span
            style={{
              background: 'rgba(8, 12, 20, 0.78)',
              border: '1px solid rgba(255,255,255,0.14)',
              borderRadius: 999,
              padding: '5px 11px',
              fontSize: 10.5,
              color: '#9ea8bd',
              letterSpacing: '0.08em',
            }}
          >
            WASD walk · Drag to look 360° · Click doors &amp; pedestals
          </span>
        </div>
      </div>
    </div>
  )
}

export const villaTour: EffectDefinition = {
  id: 'villa-tour',
  name: '3D room walkthrough',
  summary: 'First-person walkable 3D headquarters & villa engine: WASD/drag 360° look, glowing nested portals, corner pedestals, and live radar.',
  drivers: ['pointer', 'drag'],
  componentName: 'VillaTour',
  Component: VillaTour,
}
