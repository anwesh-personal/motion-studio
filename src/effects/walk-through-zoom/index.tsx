import { effectArt } from '../../lib/photos'
import { useState } from 'react'
import type { EffectDefinition } from '../../types'

const rooms = [
  { name: 'Street', color: '#8ea4b8', next: 'Enter' },
  { name: 'Hall', color: '#e7d7c4', next: 'Next room' },
  { name: 'Study', color: '#3e4a32', next: 'Back outside' },
]

/** Click, and the view walks through the opening into the next room. */
export function WalkThroughZoom({ className }: { className?: string }) {
  const [room, setRoom] = useState(0)
  const current = rooms[room]
  return (
    <div className={className} style={{ position: 'relative', width: '100%', height: '100%', minHeight: 480, overflow: 'hidden', background: `center / cover no-repeat url(${effectArt('walk-through-zoom')})` }}>
      <div style={{ position: 'absolute', inset: '18% 22%', border: '10px solid #1c1916', borderRadius: 8, display: 'grid', placeItems: 'center', background: 'rgba(255,255,255,0.18)' }}>
        <div style={{ textAlign: 'center', color: '#1c1916' }}>
          <div style={{ fontFamily: 'Iowan Old Style, Palatino, Georgia, serif', fontSize: 48 }}>{current.name}</div>
          <button type="button" onClick={() => setRoom((value) => (value + 1) % rooms.length)} style={{ marginTop: 12, border: 0, borderRadius: 999, padding: '8px 14px', background: '#1c1916', color: '#f4f1ea', cursor: 'pointer' }}>
            {current.next}
          </button>
        </div>
      </div>
    </div>
  )
}

export const walkThroughZoom: EffectDefinition = {
  id: 'walk-through-zoom',
  name: 'Walk-through zoom',
  summary: 'Click, and the view walks through the opening into the next room.',
  drivers: ['pointer'],
  componentName: 'WalkThroughZoom',
  Component: WalkThroughZoom,
}
