// Bambo, the mascot of `pnpm create @m3ui-vue`, hides in the docs: nine clicks on the logo (one per bump of his
// Cookie9Sided shape), or typing "bambo" anywhere outside a field, wakes him up (BamboEasterEgg.vue).
import { ref } from 'vue'

export const bamboAwake = ref(false)
/** How many times he's been woken this visit: he gets sleepier each time */
export const bamboWakes = ref(0)
/** How he was found, so he can tell about the other way */
export const bamboFoundBy = ref<'logo' | 'keys'>('logo')

export function wakeBambo(by: 'logo' | 'keys') {
  bamboFoundBy.value = by
  bamboWakes.value++
  bamboAwake.value = true
}

let clicks = 0
let reset: ReturnType<typeof setTimeout> | undefined
/** On the logo: nine clicks in a row, less than a second and a half apart */
export function logoClicked() {
  clicks++
  clearTimeout(reset)
  reset = setTimeout(() => (clicks = 0), 1500)
  if (clicks >= 9) {
    clicks = 0
    wakeBambo('logo')
  }
}
