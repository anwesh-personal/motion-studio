import { useEffect, useState } from 'react'

export type ImageStatus = 'empty' | 'loading' | 'ready' | 'failed'

export function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.crossOrigin = 'anonymous'
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error('image failed'))
    image.src = src
  })
}

export function useLoadedImage(src?: string): { status: ImageStatus; image: HTMLImageElement | null } {
  const [state, setState] = useState<{ status: ImageStatus; image: HTMLImageElement | null }>({
    status: src ? 'loading' : 'empty',
    image: null,
  })

  useEffect(() => {
    if (!src) {
      setState({ status: 'empty', image: null })
      return
    }
    let cancel = false
    setState({ status: 'loading', image: null })
    loadImage(src).then(
      (image) => {
        if (!cancel) setState({ status: 'ready', image })
      },
      () => {
        if (!cancel) setState({ status: 'failed', image: null })
      },
    )
    return () => {
      cancel = true
    }
  }, [src])

  return state
}

/** Draw an image into (w, h) preserving aspect ratio with CSS object-fit: cover semantics. */
export function drawCover(
  ctx: CanvasRenderingContext2D,
  image: HTMLImageElement,
  w: number,
  h: number,
  offsetX = 0,
  offsetY = 0,
  zoom = 1,
) {
  const iw = image.naturalWidth || image.width || 1
  const ih = image.naturalHeight || image.height || 1
  const scale = Math.max(w / iw, h / ih) * zoom
  const dw = iw * scale
  const dh = ih * scale
  ctx.drawImage(image, (w - dw) / 2 + offsetX, (h - dh) / 2 + offsetY, dw, dh)
}

/** Draw an image into (w, h) preserving aspect ratio with CSS object-fit: contain semantics. */
export function drawContain(
  ctx: CanvasRenderingContext2D,
  image: HTMLImageElement,
  w: number,
  h: number,
  pad = 0,
) {
  const iw = image.naturalWidth || image.width || 1
  const ih = image.naturalHeight || image.height || 1
  const availW = Math.max(1, w - pad * 2)
  const availH = Math.max(1, h - pad * 2)
  const scale = Math.min(availW / iw, availH / ih)
  const dw = iw * scale
  const dh = ih * scale
  ctx.drawImage(image, (w - dw) / 2, (h - dh) / 2, dw, dh)
}
