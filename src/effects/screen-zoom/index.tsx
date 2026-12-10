import { effectArt } from '../../lib/photos'
import { useState } from 'react'
import type { EffectDefinition } from '../../types'

/** Click the screen and the view flies in until that screen is the page. */
export function ScreenZoom({ className }: { className?: string }) {
  const [inside, setInside] = useState(false)
  return (
    <div className={className} style={{ width: '100%', height: '100%', minHeight: 480, display: 'grid', placeItems: 'center', background: `center / cover no-repeat url(${effectArt('screen-zoom')})`, overflow: 'hidden' }}>
      <div style={{ width: inside ? '100%' : 280, height: inside ? '100%' : 180, background: '#f3efe6', color: '#1c1916', borderRadius: inside ? 0 : 12, transition: 'width 600ms ease, height 600ms ease, border-radius 600ms ease', display: 'grid', placeItems: 'center', boxShadow: '0 20px 40px rgba(0,0,0,0.35)' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontFamily: 'Iowan Old Style, Palatino, Georgia, serif', fontSize: inside ? 64 : 28 }}>{inside ? 'The site' : 'Screen'}</div>
          <button type="button" onClick={() => setInside((value) => !value)} style={{ marginTop: 10, border: 0, borderRadius: 999, padding: '8px 14px', background: '#1c1916', color: '#f4f1ea', cursor: 'pointer' }}>
            {inside ? 'Back out' : 'Fly in'}
          </button>
        </div>
      </div>
    </div>
  )
}

export const screenZoom: EffectDefinition = {
  id: 'screen-zoom',
  name: 'Screen zoom',
  summary: 'Click the screen and the view flies in until that screen is the page.',
  drivers: ['pointer'],
  componentName: 'ScreenZoom',
  Component: ScreenZoom,
}
