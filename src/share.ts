import type { EffectDefinition } from './types'
import { drawCover, loadImage } from './lib/image'
import { effectArt } from './lib/photos'

export const REPO_URL = 'https://github.com/anwesh-personal/motion-studio'
export const SITE_LABEL = 'anwe.sh'
export const AUTHOR = 'Anwesh Rath'

const CARD_W = 1200
const CARD_H = 630

export type ShareEffect = Pick<EffectDefinition, 'id' | 'name' | 'summary' | 'premium'>

export interface EffectShareUrl {
  /** Always includes `?effect=<id>`. On localhost this is the local deep link. */
  deepLink: string
  /** Safe for external social intents. Never a loopback host. */
  canonical: string
  local: boolean
}

function isLoopback(hostname: string): boolean {
  const host = hostname.toLowerCase().replace(/^\[|\]$/g, '')
  return host === 'localhost' || host === '127.0.0.1' || host === '::1' || host === '0.0.0.0'
}

export function effectShareUrl(effect: Pick<EffectDefinition, 'id'>, href?: string): EffectShareUrl {
  const loc = href
    ? new URL(href)
    : typeof window !== 'undefined'
      ? new URL(window.location.href)
      : new URL(REPO_URL)
  const local = isLoopback(loc.hostname)
  const deep = new URL(loc.href)
  deep.hash = ''
  deep.search = ''
  deep.searchParams.set('effect', effect.id)
  const deepLink = `${deep.origin}${deep.pathname}?effect=${encodeURIComponent(effect.id)}`
  return {
    deepLink,
    canonical: local ? REPO_URL : deepLink,
    local,
  }
}

export function shareCopy(effect: Pick<EffectDefinition, 'id' | 'name' | 'summary'>): string {
  return [
    `${effect.name} — ${effect.summary}`,
    '',
    'Zero-dependency React + TypeScript.',
    `npx github:anwesh-personal/motion-studio add ${effect.id}`,
    '',
    REPO_URL,
    `${SITE_LABEL} · ${AUTHOR}`,
  ].join('\n')
}

export interface SocialLinks {
  x: string
  linkedin: string
  reddit: string
  whatsapp: string
}

export function socialLinks(effect: Pick<EffectDefinition, 'id' | 'name' | 'summary'>): SocialLinks {
  const { canonical } = effectShareUrl(effect)
  const post = shareCopy(effect)
  const tweet = `${effect.name} — ${effect.summary} Zero-dependency React + TypeScript. npx github:anwesh-personal/motion-studio add ${effect.id} ${canonical} ${SITE_LABEL}`
  return {
    x: `https://twitter.com/intent/tweet?text=${encodeURIComponent(tweet)}`,
    linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(canonical)}`,
    reddit: `https://www.reddit.com/submit?url=${encodeURIComponent(canonical)}&title=${encodeURIComponent(`${effect.name} — Motion Studio`)}`,
    whatsapp: `https://wa.me/?text=${encodeURIComponent(post)}`,
  }
}

function rounded(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath()
  ctx.roundRect(x, y, w, h, r)
}

function pill(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  label: string,
  opts: { fill: string; color: string; border: string; font: string; padX: number; h: number },
): number {
  ctx.font = opts.font
  const w = Math.ceil(ctx.measureText(label).width) + opts.padX * 2
  rounded(ctx, x, y, w, opts.h, opts.h / 2)
  ctx.fillStyle = opts.fill
  ctx.fill()
  ctx.strokeStyle = opts.border
  ctx.lineWidth = 1
  ctx.stroke()
  ctx.fillStyle = opts.color
  ctx.textBaseline = 'middle'
  ctx.textAlign = 'left'
  ctx.fillText(label, x + opts.padX, y + opts.h / 2 + 0.5)
  return w
}

function wrapLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number, maxLines: number): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean)
  const lines: string[] = []
  let line = ''
  for (let i = 0; i < words.length; i += 1) {
    const word = words[i]
    const trial = line ? `${line} ${word}` : word
    if (ctx.measureText(trial).width > maxWidth && line) {
      lines.push(line)
      line = word
      if (lines.length === maxLines) {
        line = ''
        break
      }
    } else {
      line = trial
    }
  }
  if (line && lines.length < maxLines) lines.push(line)
  return lines
}

async function readyFonts() {
  if (typeof document === 'undefined' || !document.fonts?.load) return
  await Promise.all([
    document.fonts.load('500 76px Fraunces'),
    document.fonts.load('400 24px Outfit'),
    document.fonts.load('600 16px "JetBrains Mono"'),
    document.fonts.load('600 20px "JetBrains Mono"'),
  ]).catch(() => undefined)
}

export interface SocialCardOptions {
  src?: string | null
  accent?: string
}

function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const raw = hex.trim().replace('#', '')
  const full = raw.length === 3 ? raw.split('').map((c) => c + c).join('') : raw
  if (!/^[0-9a-fA-F]{6}$/.test(full)) return null
  const n = Number.parseInt(full, 16)
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 }
}

function accentInk(r: number, g: number, b: number): string {
  const lin = (c: number) => {
    const s = c / 255
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
  }
  const L = 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b)
  return L > 0.62 ? '#12140c' : '#f6f3ec'
}

function loadCardImage(src: string): Promise<HTMLImageElement> {
  if (src.startsWith('blob:') || src.startsWith('data:')) {
    return new Promise((resolve, reject) => {
      const image = new Image()
      image.onload = () => resolve(image)
      image.onerror = () => reject(new Error('image failed'))
      image.src = src
    })
  }
  return loadImage(src)
}

function paintCard(
  ctx: CanvasRenderingContext2D,
  effect: ShareEffect,
  image: HTMLImageElement | null,
  accent = '#e7ff6a',
) {
  const rgb = hexToRgb(accent) ?? { r: 231, g: 255, b: 106 }
  const accentCss = `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`
  const ink = accentInk(rgb.r, rgb.g, rgb.b)
  ctx.clearRect(0, 0, CARD_W, CARD_H)
  ctx.fillStyle = '#0c1018'
  ctx.fillRect(0, 0, CARD_W, CARD_H)

  if (image) {
    ctx.save()
    drawCover(ctx, image, CARD_W, CARD_H)
    ctx.restore()
  } else {
    const wash = ctx.createLinearGradient(0, 0, CARD_W, CARD_H)
    wash.addColorStop(0, '#1a2233')
    wash.addColorStop(0.55, '#121820')
    wash.addColorStop(1, '#090c12')
    ctx.fillStyle = wash
    ctx.fillRect(0, 0, CARD_W, CARD_H)
  }

  ctx.fillStyle = 'rgba(6, 8, 12, 0.22)'
  ctx.fillRect(0, 0, CARD_W, CARD_H)

  const top = ctx.createLinearGradient(0, 0, 0, 180)
  top.addColorStop(0, 'rgba(6, 8, 12, 0.62)')
  top.addColorStop(1, 'rgba(6, 8, 12, 0)')
  ctx.fillStyle = top
  ctx.fillRect(0, 0, CARD_W, 180)

  const bottom = ctx.createLinearGradient(0, 250, 0, CARD_H)
  bottom.addColorStop(0, 'rgba(6, 8, 12, 0)')
  bottom.addColorStop(0.38, 'rgba(6, 8, 12, 0.62)')
  bottom.addColorStop(1, 'rgba(6, 8, 12, 0.94)')
  ctx.fillStyle = bottom
  ctx.fillRect(0, 0, CARD_W, CARD_H)

  const vignette = ctx.createRadialGradient(620, 280, 160, 600, 320, 820)
  vignette.addColorStop(0, 'rgba(0, 0, 0, 0)')
  vignette.addColorStop(1, 'rgba(0, 0, 0, 0.48)')
  ctx.fillStyle = vignette
  ctx.fillRect(0, 0, CARD_W, CARD_H)

  const glow = ctx.createRadialGradient(40, 20, 10, 180, 60, 320)
  glow.addColorStop(0, `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.16)`)
  glow.addColorStop(1, `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0)`)
  ctx.fillStyle = glow
  ctx.fillRect(0, 0, CARD_W, CARD_H)

  const brandW = pill(ctx, 48, 42, 'MOTION STUDIO  ·  ANWE.SH', {
    fill: 'rgba(8, 10, 14, 0.72)',
    color: '#f6f3ec',
    border: 'rgba(255, 255, 255, 0.2)',
    font: '600 15px "JetBrains Mono", ui-monospace, monospace',
    padX: 16,
    h: 36,
  })

  if (effect.premium) {
    pill(ctx, 48 + brandW + 12, 42, 'PREMIUM', {
      fill: accentCss,
      color: ink,
      border: 'rgba(0, 0, 0, 0)',
      font: '600 13px "JetBrains Mono", ui-monospace, monospace',
      padX: 14,
      h: 36,
    })
  }

  const maxText = CARD_W - 96
  let titleSize = 76
  ctx.textBaseline = 'alphabetic'
  ctx.textAlign = 'left'
  while (titleSize > 42) {
    ctx.font = `500 ${titleSize}px Fraunces, Georgia, serif`
    if (ctx.measureText(effect.name).width <= maxText) break
    titleSize -= 2
  }
  ctx.fillStyle = '#f7f4ee'
  ctx.fillText(effect.name, 52, 418)

  ctx.font = '400 24px Outfit, "Avenir Next", "Segoe UI", sans-serif'
  ctx.fillStyle = 'rgba(245, 242, 235, 0.84)'
  const lines = wrapLines(ctx, effect.summary, maxText, 2)
  lines.forEach((line, index) => {
    ctx.fillText(line, 52, 464 + index * 32)
  })

  const cmd = `npx github:anwesh-personal/motion-studio add ${effect.id}`
  pill(ctx, 48, 544, cmd, {
    fill: 'rgba(8, 10, 14, 0.8)',
    color: accentCss,
    border: `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.28)`,
    font: '600 20px "JetBrains Mono", ui-monospace, monospace',
    padX: 18,
    h: 44,
  })

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)'
  ctx.lineWidth = 2
  ctx.strokeRect(1, 1, CARD_W - 2, CARD_H - 2)
}

export async function renderSocialCard(
  canvas: HTMLCanvasElement,
  effect: ShareEffect,
  isCurrent: () => boolean = () => true,
  options?: SocialCardOptions,
): Promise<void> {
  const custom = options?.src ? await loadCardImage(options.src).catch(() => null) : null
  const [fallback] = await Promise.all([
    custom ? Promise.resolve(null) : loadImage(effectArt(effect.id)).catch(() => null),
    readyFonts(),
  ])
  if (!isCurrent()) return
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  canvas.width = CARD_W
  canvas.height = CARD_H
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'
  paintCard(ctx, effect, custom ?? fallback, options?.accent || '#e7ff6a')
}

export async function downloadSocialCard(effect: ShareEffect, options?: SocialCardOptions): Promise<void> {
  const canvas = document.createElement('canvas')
  await renderSocialCard(canvas, effect, () => true, options)
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'))
  if (!blob) return
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `${effect.id}-motion-studio.png`
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}
