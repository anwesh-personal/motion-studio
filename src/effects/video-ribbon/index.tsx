import { effectArt } from '../../lib/photos'
import { useRef } from 'react'
import type { EffectDefinition } from '../../types'
import { useAnimationFrame } from '../../lib/scroll'

/** A moving band twists through the frame in 3D. */
export function VideoRibbon({ className }: { className?: string }) {
  const hostRef = useRef<HTMLDivElement>(null)
  useAnimationFrame((time) => {
    const host = hostRef.current
    if (!host) return
    const segments = [...host.querySelectorAll<HTMLElement>('[data-seg]')]
    segments.forEach((segment, index) => {
      const shift = Math.sin(time / 500 + index * 0.45) * 28
      segment.style.transform = `translateY(${shift}px) rotateX(${shift}deg)`
    })
  })
  return (
    <div ref={hostRef} className={className} style={{ width: '100%', height: '100%', minHeight: 480, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4, background: `center / cover no-repeat url(${effectArt('video-ribbon')})`, perspective: 700 }}>
      {Array.from({ length: 14 }, (_, index) => (
        <span
          key={index}
          data-seg=""
          style={{
            width: 28,
            height: 120,
            backgroundImage: 'linear-gradient(180deg, #e2ff57, #8ea4b8 40%, #6e322c 70%, #f4f1ea)',
            backgroundSize: '100% 240%',
            backgroundPosition: `0 ${index * 12}%`,
            borderRadius: 4,
          }}
        />
      ))}
    </div>
  )
}

export const videoRibbon: EffectDefinition = {
  id: 'video-ribbon',
  name: 'Video ribbon',
  summary: 'A moving band twists through the frame in 3D.',
  drivers: ['time'],
  componentName: 'VideoRibbon',
  Component: VideoRibbon,
}
