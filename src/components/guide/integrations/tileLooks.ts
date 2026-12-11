import type { ShapeName } from '@m3ui-vue/m3ui-vue'
import type { GuideTileTone } from '../GuideTile.vue'

/** Tone and shape for a row of linked GuideTiles ("What's in it"), so neighbors never match */
export const tileLooks: { tone: GuideTileTone; shape: ShapeName }[] = [
  { tone: 'primary', shape: 'Cookie9Sided' },
  { tone: 'secondary', shape: 'Clover4Leaf' },
  { tone: 'tertiary', shape: 'Sunny' },
]
