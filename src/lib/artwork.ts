export type RidgeVariant = 0 | 1 | 2 | 3

function fillRidge(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  base: number,
  amp: number,
  phase: number,
  color: string,
) {
  ctx.beginPath()
  ctx.moveTo(0, h)
  ctx.lineTo(0, base)
  for (let x = 0; x <= w; x += 6) {
    const y =
      base +
      Math.sin(x * 0.008 + phase) * amp +
      Math.sin(x * 0.021 + phase * 2) * amp * 0.35
    ctx.lineTo(x, y)
  }
  ctx.lineTo(w, h)
  ctx.closePath()
  ctx.fillStyle = color
  ctx.fill()
}

const phases = [0.4, 1.7, 2.4, 3.3]

/** Original ridge drawing shared by the picture-based effects. Not a photograph. */
export function paintRidge(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  variant: RidgeVariant = 0,
  mode: 'color' | 'depth' = 'color',
) {
  const shift = variant * 1.3
  if (mode === 'depth') {
    ctx.fillStyle = '#000000'
    ctx.fillRect(0, 0, w, h)
    fillRidge(ctx, w, h, h * 0.42, h * 0.08, phases[0] + shift, '#2e2e2e')
    fillRidge(ctx, w, h, h * 0.56, h * 0.1, phases[1] + shift, '#6e6e6e')
    fillRidge(ctx, w, h, h * 0.7, h * 0.12, phases[2] + shift, '#bdbdbd')
    fillRidge(ctx, w, h, h * 0.84, h * 0.08, phases[3] + shift, '#ffffff')
    return
  }

  const skies: [string, string][] = [
    ['#8ea4b8', '#d9c7b0'],
    ['#1d2433', '#c47a5a'],
    ['#9eb8c8', '#e7eef2'],
    ['#12151c', '#2a3344'],
  ]
  const tones = [
    ['#5e7384', '#3e5564', '#24343f', '#f4f7f8'],
    ['#6a5348', '#3d3338', '#1c191c', '#e6d2c4'],
    ['#6d8494', '#3f5a68', '#1e333d', '#ffffff'],
    ['#2a3544', '#1a222e', '#0e131a', '#c5d0dc'],
  ]
  const sky = ctx.createLinearGradient(0, 0, 0, h)
  sky.addColorStop(0, skies[variant][0])
  sky.addColorStop(1, skies[variant][1])
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, w, h)
  ctx.fillStyle = variant === 3 ? '#d6deea' : '#f2e2c4'
  ctx.beginPath()
  ctx.arc(w * (0.72 - variant * 0.08), h * 0.28, Math.min(w, h) * 0.055, 0, Math.PI * 2)
  ctx.fill()
  fillRidge(ctx, w, h, h * 0.46, h * 0.07, phases[0] + shift, tones[variant][0])
  fillRidge(ctx, w, h, h * 0.6, h * 0.09, phases[1] + shift, tones[variant][1])
  fillRidge(ctx, w, h, h * 0.74, h * 0.11, phases[2] + shift, tones[variant][2])
  fillRidge(ctx, w, h, h * 0.7, h * 0.045, phases[2] + shift + 0.2, tones[variant][3])
}

/** Generated face for the particle sample. Not a photograph of a person. */
export function paintPortrait(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.fillStyle = '#141210'
  ctx.fillRect(0, 0, w, h)
  ctx.fillStyle = '#2a2622'
  ctx.beginPath()
  ctx.ellipse(w * 0.5, h * 0.9, w * 0.48, h * 0.28, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#d7b496'
  ctx.fillRect(w * 0.42, h * 0.56, w * 0.16, h * 0.2)
  ctx.beginPath()
  ctx.ellipse(w * 0.5, h * 0.4, w * 0.25, h * 0.22, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#1a1714'
  ctx.beginPath()
  ctx.ellipse(w * 0.5, h * 0.3, w * 0.27, h * 0.16, 0, Math.PI, Math.PI * 2)
  ctx.fill()
  ctx.fillRect(w * 0.28, h * 0.3, w * 0.1, h * 0.16)
  ctx.fillRect(w * 0.62, h * 0.3, w * 0.1, h * 0.16)
  ctx.fillStyle = '#1a1714'
  ctx.beginPath()
  ctx.ellipse(w * 0.41, h * 0.42, w * 0.028, h * 0.012, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.beginPath()
  ctx.ellipse(w * 0.59, h * 0.42, w * 0.028, h * 0.012, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.strokeStyle = '#8d5b49'
  ctx.lineWidth = Math.max(2, w * 0.012)
  ctx.beginPath()
  ctx.arc(w * 0.5, h * 0.48, w * 0.045, 0.15, Math.PI - 0.15)
  ctx.stroke()
}
