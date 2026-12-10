import { asciiAnimation } from './effects/ascii-animation'
import { beforeAfterHero } from './effects/before-after-hero'
import { depthParallax } from './effects/depth-parallax'
import { ditherExplosion } from './effects/dither-explosion'
import { explodedView } from './effects/exploded-view'
import { imageAccordion } from './effects/image-accordion'
import { liquidDistortion } from './effects/liquid-distortion'
import { particlePortrait } from './effects/particle-portrait'
import { spiralGallery } from './effects/spiral-gallery'
import { venomButton } from './effects/venom-button'
import type { EffectDefinition } from './types'

/**
 * The only registration list. To add a style, create src/effects/<id>/index.tsx
 * and append its definition here. The studio reads this array.
 */
export const effects: readonly EffectDefinition[] = [
  explodedView,
  beforeAfterHero,
  liquidDistortion,
  venomButton,
  spiralGallery,
  particlePortrait,
  imageAccordion,
  asciiAnimation,
  depthParallax,
  ditherExplosion,
]

export function getEffect(id: string): EffectDefinition {
  const effect = effects.find((item) => item.id === id)
  if (!effect) throw new Error(`Unknown effect: ${id}`)
  return effect
}
