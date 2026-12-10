import { effectArt } from '../../lib/photos'
import { useRef, useState } from 'react'
import type { EffectDefinition } from '../../types'

/** The page peels back from the corner, like paper. */
export function PageCurl({ className }: { className?: string }) {
  const hostRef = useRef<HTMLDivElement>(null)
  const [peel, setPeel] = useState(0.15)

  function setFromEvent(clientX: number, clientY: number) {
    const rect = hostRef.current?.getBoundingClientRect()
    if (!rect) return
    const x = 1 - (clientX - rect.left) / rect.width
    const y = (clientY - rect.top) / rect.height
    setPeel(Math.min(0.72, Math.max(0.04, (x + y) / 2)))
  }

  const cut = peel * 100
  return (
    <div
      ref={hostRef}
      className={className}
      onPointerMove={(event) => setFromEvent(event.clientX, event.clientY)}
      style={{ position: 'relative', width: '100%', height: '100%', minHeight: 480, overflow: 'hidden', background: `center / cover no-repeat url(${effectArt('page-curl')})`, touchAction: 'none' }}
    >
      <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', color: '#f4f1ea', fontFamily: 'Iowan Old Style, Palatino, Georgia, serif', fontSize: 64 }}>Under the page</div>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: '#f3efe6',
          color: '#1c1916',
          clipPath: `polygon(0 0, ${100 - cut}% 0, 100% ${cut}%, 100% 100%, 0 100%)`,
          display: 'grid',
          placeItems: 'center',
          fontFamily: 'Iowan Old Style, Palatino, Georgia, serif',
          fontSize: 64,
        }}
      >
        The page
      </div>
      <div
        style={{
          position: 'absolute',
          top: 0,
          right: 0,
          width: `${cut}%`,
          height: `${cut}%`,
          background: 'linear-gradient(135deg, #d9d2c6, #f7f4ee 45%, #b7b0a4)',
          clipPath: 'polygon(0 0, 100% 0, 0 100%)',
          boxShadow: '-12px 12px 24px rgba(0,0,0,0.25)',
        }}
      />
      <div style={{ position: 'absolute', left: 16, bottom: 16, color: '#1c1916', letterSpacing: '0.14em', textTransform: 'uppercase', font: '500 12px ui-sans-serif, system-ui, sans-serif' }}>Move</div>
    </div>
  )
}

export const pageCurl: EffectDefinition = {
  id: 'page-curl',
  name: 'Page curl',
  summary: 'Move, and the page peels back from the corner.',
  drivers: ['pointer'],
  componentName: 'PageCurl',
  Component: PageCurl,
}
