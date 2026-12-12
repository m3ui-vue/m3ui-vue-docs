/**
 * Mounts a page's demo previews a few at a time instead of all inside the page's first render.
 *
 * A heavy component page (Text field, List, Data table: 14–19 demos) used to build every preview in one task right
 * after the route changed, 350–500 ms on a desktop CPU, so the page froze before it appeared and the enter
 * animation stuttered. Now a demo in the viewport mounts at once (same task as the page, so nothing above the fold
 * pops in), and the rest are queued: they mount in document order during idle time, one per idle callback, and any
 * that scrolls close moves to the front of the queue. Each preview keeps its stage's min height until then.
 *
 * `flushDemos()` mounts everything still waiting, synchronously: call it before measuring or jumping to a position
 * further down the page (the "On this page" links, a #hash on load), so the layout above the target is final.
 */

interface Pending {
  el: HTMLElement
  mount: () => void
}

/** How far below the viewport (in viewport heights) a queued demo moves to the front of the queue */
const NEAR = 1

const queue: Pending[] = []
let io: IntersectionObserver | null = null
let scheduled = 0

const idle: (cb: () => void) => number =
  typeof requestIdleCallback === 'function'
    ? (cb) => requestIdleCallback(cb, { timeout: 120 })
    : (cb) => window.setTimeout(cb, 16)
const cancelIdle: (id: number) => void =
  typeof cancelIdleCallback === 'function' ? cancelIdleCallback : window.clearTimeout

function take(item: Pending) {
  const i = queue.indexOf(item)
  if (i < 0) return
  queue.splice(i, 1)
  io?.unobserve(item.el)
  item.mount()
}

function pump() {
  scheduled = 0
  // One per callback: mount() only flips a ref and Vue renders it after this returns, so the deadline can't tell how
  // long the demo took; checking timeRemaining() here would drain the whole queue into one long task
  const next = queue[0]
  if (next) take(next)
  schedule()
}

function schedule() {
  if (!scheduled && queue.length) scheduled = idle(pump)
}

function observer() {
  if (io || typeof IntersectionObserver !== 'function') return io
  io = new IntersectionObserver(
    (entries) => {
      // Move the ones coming into range to the front (keeping page order) rather than mounting them here: right after
      // a page opens, every demo of the next screen reports at once, and mounting them together is the long task
      // this queue exists to avoid
      const near = entries.filter((e) => e.isIntersecting).map((e) => queue.find((p) => p.el === e.target))
      const ahead = queue.filter((p) => near.includes(p))
      if (!ahead.length) return
      const rest = queue.filter((p) => !ahead.includes(p))
      queue.splice(0, queue.length, ...ahead, ...rest)
      schedule()
    },
    { rootMargin: `${NEAR * 100}% 0px` },
  )
  return io
}

/**
 * Asks for a demo to be mounted. Calls `mount` right away when the element is in the viewport (or the browser lacks
 * IntersectionObserver), otherwise later. Returns a cancel function for unmount.
 */
export function queueDemo(el: HTMLElement, mount: () => void): () => void {
  const obs = observer()
  const top = el.getBoundingClientRect().top
  // Only what's on screen is built with the page: the first frame stays as short as it can be
  if (!obs || top < window.innerHeight) {
    mount()
    return () => {}
  }
  const item = { el, mount }
  queue.push(item)
  obs.observe(el)
  schedule()
  return () => {
    const i = queue.indexOf(item)
    if (i >= 0) queue.splice(i, 1)
    obs.unobserve(el)
    if (!queue.length && scheduled) {
      cancelIdle(scheduled)
      scheduled = 0
    }
  }
}

/** Mounts every demo still waiting, now (Vue renders them in the next flush: await nextTick() before measuring) */
export function flushDemos() {
  while (queue.length) take(queue[0]!)
}

/** Whether any demo is still waiting */
export function demosPending() {
  return queue.length > 0
}
