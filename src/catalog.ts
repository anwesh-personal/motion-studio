import { articleMorph } from './effects/article-morph'
import { asciiAnimation } from './effects/ascii-animation'
import { askewReveal } from './effects/askew-reveal'
import { backgroundText } from './effects/background-text'
import { beforeAfterHero } from './effects/before-after-hero'
import { bendCard } from './effects/bend'
import { blindsTransition } from './effects/blinds-transition'
import { bookFlip } from './effects/book-flip'
import { brushStroke } from './effects/brush-stroke'
import { cubeTransition } from './effects/cube-transition'
import { depthParallax } from './effects/depth-parallax'
import { ditherExplosion } from './effects/dither-explosion'
import { dotMatrixReveal } from './effects/dot-matrix-reveal'
import { explodedView } from './effects/exploded-view'
import { eyesFollow } from './effects/eyes-follow'
import { floralScramble } from './effects/floral-scramble'
import { galaxyHover } from './effects/galaxy-hover'
import { gestureParticles } from './effects/gesture-particles'
import { godRays } from './effects/god-rays'
import { grainyGradient } from './effects/grainy-gradient'
import { gridCollage } from './effects/grid-collage'
import { halftoneHover } from './effects/halftone-hover'
import { heatMap } from './effects/heat-map'
import { imageAccordion } from './effects/image-accordion'
import { kaleidoscope } from './effects/kaleidoscope'
import { lineBoil } from './effects/line-boil'
import { liquidDistortion } from './effects/liquid-distortion'
import { liquidDrag } from './effects/liquid-drag'
import { motionPath } from './effects/motion-path'
import { orbitalGraph } from './effects/orbital-graph'
import { pageCurl } from './effects/page-curl'
import { particlePortrait } from './effects/particle-portrait'
import { pingPong } from './effects/ping-pong'
import { pixelAnimals } from './effects/pixel-animals'
import { pixelate } from './effects/pixelate'
import { prism } from './effects/prism'
import { pushTransition } from './effects/push-transition'
import { recordWall } from './effects/record-wall'
import { repeater } from './effects/repeater'
import { riftTransition } from './effects/rift-transition'
import { screenZoom } from './effects/screen-zoom'
import { seasonSwap } from './effects/season-swap'
import { shatter } from './effects/shatter'
import { skyTear } from './effects/sky-tear'
import { spiralGallery } from './effects/spiral-gallery'
import { splitScreen } from './effects/split-screen'
import { stopMotion } from './effects/stop-motion'
import { textMask } from './effects/text-mask'
import { textOnPath } from './effects/text-on-path'
import { textScramble } from './effects/text-scramble'
import { variableFont } from './effects/variable-font'
import { venomButton } from './effects/venom-button'
import { videoRibbon } from './effects/video-ribbon'
import { villaTour } from './effects/villa-tour'
import { walkThroughZoom } from './effects/walk-through-zoom'
import { neuralLoom } from './effects/neural-loom'
import { sculptureStudy } from './effects/sculpture-study'
import { materialFoundry } from './effects/material-foundry'
import { bionicTelemetry } from './effects/bionic-telemetry'
import { organicCircuit } from './effects/organic-circuit'
import { dualSynthesis } from './effects/dual-synthesis'
import { xrayScanner } from './effects/xray-scanner'
import { cloudCommand } from './effects/cloud-command'
import { longevityMatrix } from './effects/longevity-matrix'
import { ferrofluidCanvas } from './effects/ferrofluid-canvas'
import { blueprintGrid } from './effects/blueprint-grid'
import { clauseInspector } from './effects/clause-inspector'
import { auroraMonolith } from './effects/aurora-monolith'
import { celestialHorizon } from './effects/celestial-horizon'
import { warpedGrid } from './effects/warped-grid'
import { waveText } from './effects/wave-text'
import { wiggle } from './effects/wiggle'
import type { EffectDefinition } from './types'

/**
 * The only registration list. To add a style, create src/effects/<id>/index.tsx
 * and append its definition here. The studio reads this array.
 */
const catalog: readonly EffectDefinition[] = [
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
  shatter,
  textScramble,
  pixelate,
  pageCurl,
  waveText,
  cubeTransition,
  kaleidoscope,
  textMask,
  pushTransition,
  variableFont,
  motionPath,
  blindsTransition,
  repeater,
  textOnPath,
  stopMotion,
  wiggle,
  pingPong,
  lineBoil,
  splitScreen,
  dotMatrixReveal,
  liquidDrag,
  articleMorph,
  recordWall,
  riftTransition,
  floralScramble,
  gridCollage,
  bookFlip,
  warpedGrid,
  walkThroughZoom,
  galaxyHover,
  skyTear,
  heatMap,
  askewReveal,
  eyesFollow,
  videoRibbon,
  halftoneHover,
  pixelAnimals,
  seasonSwap,
  screenZoom,
  grainyGradient,
  prism,
  backgroundText,
  bendCard,
  brushStroke,
  godRays,
  orbitalGraph,
  gestureParticles,
  villaTour,
  neuralLoom,
  sculptureStudy,
  materialFoundry,
  bionicTelemetry,
  organicCircuit,
  dualSynthesis,
  xrayScanner,
  cloudCommand,
  longevityMatrix,
  ferrofluidCanvas,
  blueprintGrid,
  clauseInspector,
  auroraMonolith,
  celestialHorizon,
]

const premium = new Set([
  'exploded-view',
  'before-after-hero',
  'liquid-distortion',
  'liquid-drag',
  'venom-button',
  'spiral-gallery',
  'particle-portrait',
  'depth-parallax',
  'dither-explosion',
  'shatter',
  'book-flip',
  'walk-through-zoom',
  'galaxy-hover',
  'sky-tear',
  'askew-reveal',
  'kaleidoscope',
  'text-mask',
  'halftone-hover',
  'god-rays',
  'orbital-graph',
  'gesture-particles',
  'villa-tour',
  'neural-loom',
  'sculpture-study',
  'material-foundry',
  'bionic-telemetry',
  'organic-circuit',
  'dual-synthesis',
  'xray-scanner',
  'cloud-command',
  'longevity-matrix',
  'ferrofluid-canvas',
  'blueprint-grid',
  'clause-inspector',
  'aurora-monolith',
  'celestial-horizon',
])

export const effects: readonly EffectDefinition[] = catalog.map((effect) =>
  premium.has(effect.id) ? { ...effect, premium: true } : effect,
)

export function getEffect(id: string): EffectDefinition {
  const effect = effects.find((item) => item.id === id)
  if (!effect) throw new Error(`Unknown effect: ${id}`)
  return effect
}
