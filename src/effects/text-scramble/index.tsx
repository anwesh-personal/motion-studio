import { effectArt } from '../../lib/photos'
import { useEffect, useState } from 'react'
import type { EffectDefinition } from '../../types'
import { usePrefersReducedMotion } from '../../lib/scroll'

const glyphs = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'

/** Random letters shuffle, then lock into the real word. */
export function TextScramble({ text = 'MOTION', className }: { text?: string; className?: string }) {
  const [shown, setShown] = useState(text)
  const reduced = usePrefersReducedMotion()

  useEffect(() => {
    if (reduced) {
      setShown(text)
      return
    }
    let frame = 0
    const tick = () => {
      const progress = frame / 28
      const next = text
        .split('')
        .map((char, index) => {
          if (char === ' ') return ' '
          if (index / text.length < progress) return char
          return glyphs[Math.floor(Math.random() * glyphs.length)]
        })
        .join('')
      setShown(next)
      frame += 1
      if (frame <= 32) window.setTimeout(tick, 45)
    }
    const timer = window.setTimeout(tick, 45)
    return () => window.clearTimeout(timer)
  }, [reduced, text])

  return (
    <div className={className} style={{ width: '100%', height: '100%', minHeight: 480, display: 'grid', placeItems: 'center', background: `center / cover no-repeat url(${effectArt('text-scramble')})`, color: '#f4f1ea' }}>
      <div style={{ fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace', fontSize: 'clamp(42px, 8vw, 92px)', letterSpacing: '0.08em' }}>{shown}</div>
    </div>
  )
}

export const textScramble: EffectDefinition = {
  id: 'text-scramble',
  name: 'Text scramble',
  summary: 'Random letters shuffle, then lock into the real word.',
  drivers: ['time'],
  componentName: 'TextScramble',
  Component: TextScramble,
}
