import type { ComponentType } from 'react'

export type EffectDriver = 'scroll' | 'pointer' | 'drag' | 'hover' | 'time'

export interface EffectDefinition {
  id: string
  name: string
  summary: string
  drivers: readonly EffectDriver[]
  /** Named export consumers import from "motion-studio". */
  componentName: string
  /** Rendered with no props in the studio. Call sites pass their own props. */
  Component: ComponentType
  /** The few effects worth leading with. */
  premium?: boolean
}

export const driverLabel: Record<EffectDriver, string> = {
  scroll: 'Scroll',
  pointer: 'Pointer',
  drag: 'Drag',
  hover: 'Hover',
  time: 'Time',
}
