import type { HabitColor } from './data'

/** Whole class names per habit color, so Tailwind finds them in the source */
export const tones: Record<HabitColor, { soft: string; onSoft: string; strong: string; onStrong: string; bg: string; onBg: string }> = {
  primary: { soft: 'text-primary-container', onSoft: 'text-on-primary-container', strong: 'text-primary', onStrong: 'text-on-primary', bg: 'bg-primary-container', onBg: 'text-on-primary-container' },
  secondary: { soft: 'text-secondary-container', onSoft: 'text-on-secondary-container', strong: 'text-secondary', onStrong: 'text-on-secondary', bg: 'bg-secondary-container', onBg: 'text-on-secondary-container' },
  tertiary: { soft: 'text-tertiary-container', onSoft: 'text-on-tertiary-container', strong: 'text-tertiary', onStrong: 'text-on-tertiary', bg: 'bg-tertiary-container', onBg: 'text-on-tertiary-container' },
}
