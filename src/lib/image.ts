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
