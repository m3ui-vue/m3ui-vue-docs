// The docs' visual identity per section: which container tone and which MaterialShape (MShape) stand for it in page
// headers, overview grids and the pager. Only tokens: the tones resolve to the user's palette and scheme.
import { ref, type Ref } from 'vue'
import type { ShapeName } from '@m3ui-vue/m3ui-vue'

export type Tone = 'primary' | 'secondary' | 'tertiary'

export interface SectionIdentity {
  tone: Tone
  /** Resting shape of the section's marker */
  shape: ShapeName
  /** What it morphs into on hover */
  alt: ShapeName
}

export const sectionIdentity: Record<string, SectionIdentity> = {
  buttons: { tone: 'primary', shape: 'Cookie9Sided', alt: 'Pill' },
  inputs: { tone: 'secondary', shape: 'Clover4Leaf', alt: 'Cookie4Sided' },
  feedback: { tone: 'tertiary', shape: 'SoftBurst', alt: 'Circle' },
  'data-display': { tone: 'primary', shape: 'Flower', alt: 'Cookie12Sided' },
  navigation: { tone: 'secondary', shape: 'Arrow', alt: 'Pill' },
  layout: { tone: 'tertiary', shape: 'Cookie4Sided', alt: 'Square' },
  overlays: { tone: 'primary', shape: 'ClamShell', alt: 'Oval' },
  tables: { tone: 'secondary', shape: 'PixelCircle', alt: 'Square' },
  utility: { tone: 'tertiary', shape: 'Gem', alt: 'Pentagon' },
  editors: { tone: 'primary', shape: 'Slanted', alt: 'Square' },
  advanced: { tone: 'secondary', shape: 'Sunny', alt: 'VerySunny' },
  map: { tone: 'tertiary', shape: 'Pentagon', alt: 'Gem' },
  media: { tone: 'primary', shape: 'Puffy', alt: 'Circle' },
  pdf: { tone: 'secondary', shape: 'Arch', alt: 'Square' },
  flow: { tone: 'tertiary', shape: 'Clover8Leaf', alt: 'Flower' },
  gantt: { tone: 'primary', shape: 'Pill', alt: 'Oval' },
  draw: { tone: 'secondary', shape: 'Bun', alt: 'Heart' },
  math: { tone: 'tertiary', shape: 'Diamond', alt: 'PuffyDiamond' },
  floorplan: { tone: 'primary', shape: 'Cookie6Sided', alt: 'Cookie12Sided' },
  commerce: { tone: 'tertiary', shape: 'Cookie9Sided', alt: 'Clover4Leaf' },
  games: { tone: 'secondary', shape: 'Boom', alt: 'SoftBoom' },
  ai: { tone: 'tertiary', shape: 'Sunny', alt: 'Cookie12Sided' },
  devtools: { tone: 'primary', shape: 'Slanted', alt: 'Cookie4Sided' },
  composables: { tone: 'tertiary', shape: 'Cookie12Sided', alt: 'Sunny' },
  directives: { tone: 'primary', shape: 'VerySunny', alt: 'Burst' },
  'getting-started': { tone: 'primary', shape: 'Arch', alt: 'Cookie9Sided' },
  integrations: { tone: 'secondary', shape: 'Cookie4Sided', alt: 'Clover4Leaf' },
  styles: { tone: 'tertiary', shape: 'Flower', alt: 'Cookie12Sided' },
}

export const defaultIdentity: SectionIdentity = { tone: 'primary', shape: 'Cookie7Sided', alt: 'Circle' }

/** 'components/buttons/mbutton' → buttons, '/composables/usetheme' → composables */
export function sectionKeyOf(path: string): string {
  const parts = path.split('/').filter(Boolean)
  if (parts[0] === 'components') return parts[1] ?? ''
  return parts[0] ?? ''
}

export function identityOf(path: string): SectionIdentity {
  return sectionIdentity[sectionKeyOf(path)] ?? defaultIdentity
}

/** CSS variables a block in the given tone paints itself with (container, its content, the strong accent). */
export function toneVars(tone: Tone): Record<string, string> {
  return {
    '--tone-container': `var(--color-${tone}-container)`,
    '--tone-on-container': `var(--color-on-${tone}-container)`,
    '--tone': `var(--color-${tone})`,
    '--tone-on': `var(--color-on-${tone})`,
  }
}

/** Shapes the overview cards cycle through, so neighbors never share an outline. */
export const cardShapes: ShapeName[] = [
  'Cookie9Sided', 'Clover4Leaf', 'Sunny', 'Gem', 'Flower', 'Pill', 'Cookie6Sided', 'SoftBurst',
  'Arch', 'Puffy', 'Clover8Leaf', 'PuffyDiamond', 'Cookie4Sided', 'Ghostish', 'Bun', 'Pentagon',
]

export const prefersReducedMotion = () =>
  typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches

/** 'Base maps' → 'base-maps' */
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

// One shared media query for every demo on the page (phones get icon-only view switches)
let narrowRef: Ref<boolean> | null = null
export function useNarrow(): Ref<boolean> {
  if (!narrowRef) {
    const mq = typeof matchMedia === 'function' ? matchMedia('(max-width: 519px)') : null
    narrowRef = ref(!!mq?.matches)
    mq?.addEventListener('change', (e) => { narrowRef!.value = e.matches })
  }
  return narrowRef
}
