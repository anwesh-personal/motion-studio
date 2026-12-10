import { useEffect, useState } from 'react'
import type { EffectDefinition } from '../../types'
import { effectArt } from '../../lib/photos'
import { usePrefersReducedMotion } from '../../lib/scroll'

const glyphs = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#$%&*'
const phrases = ['KINETIC DECODER', 'SIGNAL LOCKED', 'FRAME VELOCITY', 'PURE MOTION']

/** Hover or click to trigger a cascading cyber-editorial character scramble that resolves left to right. */
export function TextScramble({
  text,
  src = effectArt('text-scramble'),
  className,
}: {
  text?: string
  src?: string
  className?: string
}) {
  const [index, setIndex] = useState(0)
  const [nonce, setNonce] = useState(0)
  const target = text ?? phrases[index]
  const [shown, setShown] = useState(target)
  const [locked, setLocked] = useState(target.length)
  const reduced = usePrefersReducedMotion()

  useEffect(() => {
    if (reduced) {
      setShown(target)
      setLocked(target.length)
      return
    }
    let frame = 0
    let timer = 0
    const total = target.length * 3
    const tick = () => {
      const done = Math.floor((frame / total) * target.length)
      setLocked(done)
      const next = target
        .split('')
        .map((char, i) => {
          if (char === ' ') return ' '
          if (i < done) return char
          return glyphs[Math.floor(Math.random() * glyphs.length)]
        })
        .join('')
      setShown(next)
      frame += 1
      if (frame <= total) timer = window.setTimeout(tick, 34)
      else {
        setShown(target)
        setLocked(target.length)
      }
    }
    timer = window.setTimeout(tick, 34)
    return () => window.clearTimeout(timer)
  }, [nonce, reduced, target])

  return (
    <div
      className={className}
      onClick={() => {
        setIndex((v) => (v + 1) % phrases.length)
        setNonce((n) => n + 1)
      }}
      onMouseEnter={() => setNonce((n) => n + 1)}
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        minHeight: 480,
        display: 'grid',
        placeItems: 'center',
        overflow: 'hidden',
        background: '#07090d',
        cursor: 'pointer',
        userSelect: 'none',
      }}
    >
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          background: `center / cover no-repeat url(${src})`,
          filter: 'brightness(0.32) contrast(1.2) saturate(0.8)',
        }}
      />
      <div style={{ position: 'relative', zIndex: 1, textAlign: 'center', padding: 24 }}>
        <div style={{ font: '600 11px ui-monospace, monospace', letterSpacing: '0.24em', color: '#e7ff6a', textTransform: 'uppercase', marginBottom: 14 }}>
          Hover to decode · Click to cycle
        </div>
        <div
          style={{
            fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
            fontWeight: 600,
            fontSize: 'clamp(30px, 6.2vw, 76px)',
            letterSpacing: '0.09em',
            background: 'rgba(8, 10, 14, 0.62)',
            backdropFilter: 'blur(12px)',
            border: '1px solid rgba(244, 241, 234, 0.16)',
            borderRadius: 18,
            padding: '20px 30px',
            boxShadow: '0 24px 60px rgba(0,0,0,0.65)',
          }}
        >
          {shown.split('').map((ch, i) => (
            <span
              key={i}
              style={{
                color: i < locked ? '#f4f1ea' : '#e7ff6a',
                textShadow: i < locked ? 'none' : '0 0 14px rgba(231,255,106,0.75)',
              }}
            >
              {ch}
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}

export const textScramble: EffectDefinition = {
  id: 'text-scramble',
  name: 'Text scramble',
  summary: 'Random glyphs cascade and lock left-to-right into crisp copy on hover or click.',
  drivers: ['time', 'pointer'],
  componentName: 'TextScramble',
  Component: TextScramble,
}
