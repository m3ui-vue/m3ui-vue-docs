// The Styles pages in sidebar order, with the tone and MaterialShape each one wears in its hero, its section markers
// and the "next page" block at its foot. Only tokens: the tones follow the user's palette and scheme.
import type { ShapeName } from '@m3ui-vue/m3ui-vue'

export type StyleTone = 'primary' | 'secondary' | 'tertiary'

export interface StylePage {
  to: string
  label: string
  icon: string
  tone: StyleTone
  shape: ShapeName
  /** One line for the "next" block */
  blurb: string
}

export const stylePages: StylePage[] = [
  { to: '/styles/palettes', label: 'Palettes', icon: 'color_lens', tone: 'primary', shape: 'Flower', blurb: '40 palettes, contrast levels, your own seed color and dark mode.' },
  { to: '/styles/colors', label: 'Colors', icon: 'format_color_fill', tone: 'secondary', shape: 'Clover4Leaf', blurb: 'Every color role as a CSS variable and a Tailwind class.' },
  { to: '/styles/typography', label: 'Typography', icon: 'text_fields', tone: 'tertiary', shape: 'Slanted', blurb: 'The type scale, emphasized styles and your own fonts.' },
  { to: '/styles/shapes', label: 'Shapes', icon: 'rounded_corner', tone: 'primary', shape: 'Cookie9Sided', blurb: 'The corner scale, elevation and the 35 expressive shapes.' },
  { to: '/styles/spacing', label: 'Spacing', icon: 'straighten', tone: 'secondary', shape: 'Cookie4Sided', blurb: 'The 8dp spacing scale for padding, gaps and margins.' },
  { to: '/styles/motion', label: 'Motion', icon: 'motion_mode', tone: 'tertiary', shape: 'SoftBurst', blurb: 'Easing, durations and the springs of both motion schemes.' },
  { to: '/styles/palette-builder', label: 'Palette Builder', icon: 'auto_fix_high', tone: 'primary', shape: 'Sunny', blurb: 'Build a palette from a seed and export its CSS.' },
]

/** CSS variables a block in the given tone paints itself with. */
export function styleToneVars(tone: StyleTone): Record<string, string> {
  return {
    '--st-container': `var(--color-${tone}-container)`,
    '--st-on-container': `var(--color-on-${tone}-container)`,
    '--st': `var(--color-${tone})`,
    '--st-on': `var(--color-on-${tone})`,
  }
}

