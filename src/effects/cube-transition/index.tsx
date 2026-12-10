import { effectArt } from '../../lib/photos'
import { useState } from 'react'
import type { EffectDefinition } from '../../types'

const faces = [
  { title: 'North', color: 'linear-gradient(160deg, #8ea4b8, #24343f)' },
  { title: 'East', color: 'linear-gradient(160deg, #c47a5a, #2a211e)' },
  { title: 'South', color: 'linear-gradient(160deg, #d6ff6a, #243024)' },
  { title: 'West', color: 'linear-gradient(160deg, #efeae2, #3a342c)' },
]

/** The next screen turns in like the side of a cube. */
export function CubeTransition({ className }: { className?: string }) {
  const [face, setFace] = useState(0)
  return (
    <div className={className} style={{ width: '100%', height: '100%', minHeight: 480, display: 'grid', placeItems: 'center', background: `center / cover no-repeat url(${effectArt('cube-transition')})`, perspective: 900 }}>
      <button
        type="button"
        onClick={() => setFace((value) => (value + 1) % faces.length)}
        style={{
          width: 240,
          height: 280,
          border: 0,
          borderRadius: 18,
          cursor: 'pointer',
          color: '#f4f1ea',
          background: faces[face].color,
          transform: `rotateY(${face * -90}deg)`,
          transition: 'transform 560ms cubic-bezier(0.22, 1, 0.36, 1)',
          fontFamily: 'Iowan Old Style, Palatino, Georgia, serif',
          fontSize: 48,
        }}
      >
        {faces[face].title}
      </button>
      <div style={{ position: 'absolute', left: 16, bottom: 16, color: '#f4f1ea', letterSpacing: '0.14em', textTransform: 'uppercase', font: '500 12px ui-sans-serif, system-ui, sans-serif' }}>Click to turn</div>
    </div>
  )
}

export const cubeTransition: EffectDefinition = {
  id: 'cube-transition',
  name: 'Cube transition',
  summary: 'Click, and the next face turns in like the side of a cube.',
  drivers: ['pointer'],
  componentName: 'CubeTransition',
  Component: CubeTransition,
}
