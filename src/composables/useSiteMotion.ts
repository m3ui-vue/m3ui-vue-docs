import { ref } from 'vue'
import type { MotionScheme } from '@m3ui-vue/m3ui-vue'

/*
 * Docs-only: the site's motion scheme, to compare Standard and Expressive springs on any page. It sets
 * `data-m3-motion-scheme` on <html> (what createM3UI({ motionScheme }) does), which components read when an
 * animation starts, so a switch shows on the next one. Saved across visits; Expressive by default (2.0.0 is the
 * Expressive release). Reduced motion is the library's own useReducedMotion(), not this.
 */
const STORAGE_KEY = 'm3ui-docs-motion-scheme'

function initial(): MotionScheme {
  try {
    if (localStorage.getItem(STORAGE_KEY) === 'standard') return 'standard'
  } catch { /* localStorage unavailable */ }
  return 'expressive'
}

export const siteMotionScheme = ref<MotionScheme>(initial())

export function setSiteMotionScheme(scheme: MotionScheme) {
  siteMotionScheme.value = scheme
  const root = document.documentElement.dataset
  if (scheme === 'expressive') root.m3MotionScheme = 'expressive'
  else delete root.m3MotionScheme
  try { localStorage.setItem(STORAGE_KEY, scheme) } catch { /* localStorage unavailable */ }
}
