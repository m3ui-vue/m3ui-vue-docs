import { onMounted, onUnmounted, ref, type Ref } from 'vue'

/**
 * Whether `el` is on screen (or near it, by `rootMargin`). With `once`, it stays true after the first time, for
 * lazy loading; without it, it follows the element, to pause looping demos while they're scrolled away.
 */
export function useInView(el: Ref<HTMLElement | null | undefined>, { rootMargin = '0px', once = false } = {}) {
  const inView = ref(false)
  let io: IntersectionObserver | null = null
  onMounted(() => {
    if (!el.value) return
    if (typeof IntersectionObserver === 'undefined') { inView.value = true; return }
    io = new IntersectionObserver((entries) => {
      const visible = entries.some((e) => e.isIntersecting)
      if (once) {
        if (visible) { inView.value = true; io?.disconnect(); io = null }
      } else {
        inView.value = visible
      }
    }, { rootMargin })
    io.observe(el.value)
  })
  onUnmounted(() => io?.disconnect())
  return inView
}

export function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
}
