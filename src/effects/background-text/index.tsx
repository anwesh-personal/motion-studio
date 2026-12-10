import { effectArt } from '../../lib/photos'
import { useRef } from 'react'
import type { ReactNode } from 'react'
import type { EffectDefinition } from '../../types'

/** Oversized type sits behind the foreground and bends with the pointer. */
export function BackgroundText({ text = 'OBJECT', children, className }: { text?: string; children?: ReactNode; className?: string }) {
  const layerRef = useRef<HTMLDivElement>(null)
  return (
    <div
      className={className}
      onPointerMove={(event) => {
        const rect = event.currentTarget.getBoundingClientRect()
        const x = (event.clientX - rect.left) / rect.width - 0.5
        const y = (event.clientY - rect.top) / rect.height - 0.5
        if (layerRef.current) layerRef.current.style.transform = `rotateX(${-y * 18}deg) rotateY(${x * 24}deg)`
      }}
      style={{ position: 'relative', width: '100%', height: '100%', minHeight: 480, overflow: 'hidden', background: `center / cover no-repeat url(${effectArt('background-text')})`, perspective: 800 }}
    >
      <div ref={layerRef} style={{ position: 'absolute', inset: '-10%', display: 'grid', placeItems: 'center', color: 'transparent', WebkitTextStroke: '1px rgba(244,241,234,0.45)', fontFamily: 'Iowan Old Style, Palatino, Georgia, serif', fontSize: 'clamp(64px, 14vw, 160px)', letterSpacing: '-0.05em', lineHeight: 0.8, transition: 'transform 120ms linear' }}>
        {Array.from({ length: 4 }, (_, index) => (
          <div key={index}>{text}</div>
        ))}
      </div>
      <div style={{ position: 'relative', zIndex: 1, height: '100%', display: 'grid', placeItems: 'center' }}>{children ?? <span style={{ background: '#f4f1ea', color: '#12110f', padding: '16px 22px', borderRadius: 14 }}>Foreground</span>}</div>
    </div>
  )
}

export const backgroundText: EffectDefinition = {
  id: 'background-text',
  name: 'Background text',
  summary: 'Oversized type sits behind the foreground and bends with the pointer.',
  drivers: ['pointer'],
  componentName: 'BackgroundText',
  Component: BackgroundText,
}
