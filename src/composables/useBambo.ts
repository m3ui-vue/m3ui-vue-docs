// Bambo, the mascot of `pnpm create @m3ui-vue`, hides in the docs: nine clicks on the logo (one per bump of his
// Cookie9Sided shape), or typing "bambo" anywhere outside a field, wakes him up (BamboEasterEgg.vue). So do a
// terminal command (typing `bambo` in the browser's DevTools console, see bambo/console.ts) and a link: `?bambo`
// on any page, and `?bambo=create` from create-m3ui, where the same Bambo talks in the terminal, so he
// recognizes you. Arriving from a localhost page (likely an app create-m3ui scaffolded) he guesses as much.
import { ref } from 'vue'

export type BamboFoundBy = 'logo' | 'keys' | 'terminal' | 'create' | 'link'

export const bamboAwake = ref(false)
/** How many times he's been woken this visit: he gets sleepier each time */
export const bamboWakes = ref(0)
/** How he was found, so he can tell about the other way */
export const bamboFoundBy = ref<BamboFoundBy>('logo')

export function wakeBambo(by: BamboFoundBy) {
  bamboFoundBy.value = by
  bamboWakes.value++
  bamboAwake.value = true
}

let clicks = 0
let reset: ReturnType<typeof setTimeout> | undefined
/** On the logo: nine clicks in a row, less than a second and a half apart. True when this click woke him */
export function logoClicked(): boolean {
  clicks++
  clearTimeout(reset)
  reset = setTimeout(() => (clicks = 0), 1500)
  if (clicks < 9) return false
  clicks = 0
  wakeBambo('logo')
  return true
}

/** Whether this visit came from a page on localhost (a dev server: maybe an app create-m3ui made) */
export const bamboFromLocalhost = (() => {
  try {
    const host = document.referrer ? new URL(document.referrer).hostname : ''
    return host === 'localhost' || host === '127.0.0.1' || host === '[::1]' || host.endsWith('.localhost')
  } catch {
    return false
  }
})()
