import { useState } from 'react'
import type { EffectDefinition } from '../../types'
import { effectArt } from '../../lib/photos'

/** The pointer tears the top layer and shows the picture underneath. */
export function SkyTear({ src = effectArt('sky-tear'), className }: { src?: string; className?: string }) {
  const [tear, setTear] = useState({ x: 50, y: 40, open: false })

  return (
    <div
      className={className}
      onPointerMove={(event) => {
        const rect = event.currentTarget.getBoundingClientRect()
        setTear({ x: ((event.clientX - rect.left) / rect.width) * 100, y: ((event.clientY - rect.top) / rect.height) * 100, open: true })
      }}
      onPointerLeave={() => setTear((value) => ({ ...value, open: false }))}
      style={{ position: 'relative', width: '100%', height: '100%', minHeight: 480, overflow: 'hidden', background: `#c47a5a center / cover url(${src})` }}
    >
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'linear-gradient(#9eb4c6, #d9c7b0)',
          clipPath: tear.open
            ? `polygon(0 0, 100% 0, 100% 100%, 0 100%, 0 ${tear.y}%, ${tear.x - 8}% ${tear.y - 6}%, ${tear.x + 10}% ${tear.y + 8}%, 0 ${tear.y + 2}%)`
            : 'none',
        }}
      />
      <div style={{ position: 'absolute', left: 16, bottom: 16, letterSpacing: '0.14em', textTransform: 'uppercase', font: '500 12px ui-sans-serif, system-ui, sans-serif' }}>Move to tear</div>
    </div>
  )
}

export const skyTear: EffectDefinition = {
  id: 'sky-tear',
  name: 'Sky tear',
  summary: 'The pointer tears the sky and shows the picture underneath.',
  drivers: ['pointer'],
  componentName: 'SkyTear',
  Component: SkyTear,
}
