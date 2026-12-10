import { useId } from 'react'

export function Logo() {
  const id = useId().replace(/:/g, '')
  const obsidian = `${id}-obsidian`
  const rim = `${id}-rim`
  const glyph = `${id}-glyph`
  const arc = `${id}-arc`

  return (
    <svg className="ms-mark" viewBox="0 0 32 32" width="34" height="34" aria-hidden="true">
      <defs>
        <linearGradient id={obsidian} x1="16" y1="1" x2="16" y2="31" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#171b24" />
          <stop offset="48%" stopColor="#0c0e14" />
          <stop offset="100%" stopColor="#07080c" />
        </linearGradient>
        <linearGradient id={rim} x1="16" y1="0.5" x2="16" y2="31.5" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.82" />
          <stop offset="36%" stopColor="#ffffff" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#38e8b0" stopOpacity="0.28" />
        </linearGradient>
        <linearGradient id={glyph} x1="8.5" y1="12" x2="24" y2="24" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#e7ff6a" />
          <stop offset="64%" stopColor="#e7ff6a" />
          <stop offset="100%" stopColor="#38e8b0" />
        </linearGradient>
        <linearGradient id={arc} x1="6" y1="8" x2="27" y2="12" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#e7ff6a" stopOpacity="0.45" />
          <stop offset="48%" stopColor="#e7ff6a" />
          <stop offset="100%" stopColor="#38e8b0" />
        </linearGradient>
      </defs>
      <rect x="0.75" y="0.75" width="30.5" height="30.5" rx="8.6" fill={`url(#${obsidian})`} stroke={`url(#${rim})`} strokeWidth="1" />
      <g className="ms-orbit">
        <path
          d="M5.95 10.2A11.6 11.6 0 0 1 26.05 10.2"
          stroke={`url(#${arc})`}
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        <circle cx="26.05" cy="10.2" r="1.2" fill="#e7ff6a" />
      </g>
      <path
        d="M8.55 23.7V13.15L16 19.05L23.45 13.15V23.7"
        stroke={`url(#${glyph})`}
        strokeWidth="2.55"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}
