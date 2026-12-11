// How Bambo notices people trying components. Two sources:
// - `m3docs:demo` events on window, which a page or a home tile emits on purpose:
//     window.dispatchEvent(new CustomEvent('m3docs:demo', { detail: { kind: 'switch-on', el } }))
//   detail: { kind: string, el?: Element (he looks at it), x?/y?: number (or a point), shape?: ShapeName (for 'shape';
//   a string `value` works too) }. The home page's tiles emit theirs through src/components/home/demoEvent.ts.
//   A bare string detail is taken as the kind.
// - A generic guess that needs no page edits: interactions inside the page content (<main>, which holds neither the
//   top bar nor the side nav) read off the library components' own ARIA: a role=switch flipping, a role=slider reaching its
//   aria-valuemax/min, a dialog/sheet/menu/listbox appearing in <body> right after a click, a form submitted or
//   invalid, a tab/radio/option picked, an aria-expanded/aria-pressed toggle, a plain button press.
// Everything here is cheap: delegated listeners, one childList observer on <body> (not its subtree), and reads only
// right after an interaction. The caller throttles what he actually says.

export type DemoSource = 'event' | 'auto'
export interface DemoHit {
  kind: string
  source: DemoSource
  at?: { x: number; y: number }
  shape?: string
}

const center = (el: Element) => {
  const r = el.getBoundingClientRect()
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 }
}

export function watchDemos(cb: (hit: DemoHit) => void): () => void {
  const inDemo = (el: Element | null): el is Element =>
    !!el && !!el.closest('main') && !el.closest('[data-bambo]')

  let lastInteraction = 0
  let lastPoint: { x: number; y: number } | undefined
  let slider: Element | null = null

  function onDemoEvent(e: Event) {
    const d = (e as CustomEvent).detail as unknown
    const detail = (typeof d === 'string' ? { kind: d } : d ?? {}) as { kind?: unknown; el?: unknown; x?: unknown; y?: unknown; shape?: unknown; value?: unknown }
    if (typeof detail.kind !== 'string' || !detail.kind) return
    const at = detail.el instanceof Element ? center(detail.el) : typeof detail.x === 'number' && typeof detail.y === 'number' ? { x: detail.x, y: detail.y } : undefined
    const shape = typeof detail.shape === 'string' ? detail.shape : typeof detail.value === 'string' ? detail.value : undefined
    cb({ kind: detail.kind, source: 'event', at, shape })
  }

  function onPointerDown(e: PointerEvent) {
    const t = e.target as Element | null
    if (!inDemo(t)) return
    lastInteraction = Date.now()
    lastPoint = { x: e.clientX, y: e.clientY }
    slider = t.closest('[role="slider"]')
  }

  function readSlider() {
    const s = slider
    slider = null
    if (!s) return
    // After the component's own update (the value settles on pointerup / the key)
    setTimeout(() => {
      const now = Number(s.getAttribute('aria-valuenow'))
      const max = Number(s.getAttribute('aria-valuemax'))
      const min = Number(s.getAttribute('aria-valuemin'))
      if (!Number.isFinite(now)) return
      const kind = Number.isFinite(max) && now >= max ? 'slider-max' : Number.isFinite(min) && now <= min ? 'slider-min' : 'slider'
      cb({ kind, source: 'auto', at: center(s) })
    }, 40)
  }

  function onKeyUp(e: KeyboardEvent) {
    const t = e.target as Element | null
    if (!inDemo(t)) return
    lastInteraction = Date.now()
    if (/^(Arrow|Home|End|Page)/.test(e.key) && t.matches('[role="slider"]')) {
      slider = t
      readSlider()
    }
  }

  function onClick(e: MouseEvent) {
    const t = e.target as Element | null
    if (!inDemo(t)) return
    lastInteraction = Date.now()
    if (t.closest('[role="slider"]')) return // its pointerup reads it
    // Read the state after the component has reacted (Vue updates on a microtask)
    setTimeout(() => {
      const at = lastPoint ?? center(t)
      const sw = t.closest('[role="switch"]') ?? t.closest('label')?.querySelector('[role="switch"]')
      if (sw) return cb({ kind: checked(sw) ? 'switch-on' : 'switch-off', source: 'auto', at })
      const box = t.closest('[role="checkbox"], input[type="checkbox"]')
      if (box) return cb({ kind: checked(box) ? 'checkbox-on' : 'checkbox-off', source: 'auto', at })
      if (t.closest('[role="radio"], input[type="radio"], [role="option"], [role="menuitemradio"]')) return cb({ kind: 'pick', source: 'auto', at })
      if (t.closest('[role="tab"]')) return cb({ kind: 'tab', source: 'auto', at })
      const pressed = t.closest('[aria-pressed]')
      if (pressed) return cb({ kind: pressed.getAttribute('aria-pressed') === 'true' ? 'toggle-on' : 'toggle-off', source: 'auto', at })
      const exp = t.closest('[aria-expanded]')
      // A combobox/menu button's popup is reported by the observer below
      if (exp && !exp.matches('[aria-haspopup], [role="combobox"]')) return cb({ kind: exp.getAttribute('aria-expanded') === 'true' ? 'expand' : 'collapse', source: 'auto', at })
      if (t.closest('button, [role="button"]')) cb({ kind: 'button-press', source: 'auto', at })
    }, 0)
  }

  function checked(el: Element) {
    const aria = el.getAttribute('aria-checked')
    return aria != null ? aria === 'true' : (el as HTMLInputElement).checked === true
  }

  function onSubmit(e: Event) {
    const f = e.target as Element | null
    if (inDemo(f)) cb({ kind: 'form-done', source: 'auto', at: center(f) })
  }

  let lastInvalid = 0
  function onInvalid(e: Event) {
    const f = e.target as Element | null
    if (!inDemo(f) || Date.now() - lastInvalid < 1000) return
    lastInvalid = Date.now()
    cb({ kind: 'form-error', source: 'auto', at: center(f) })
  }

  // Overlays teleport into <body>: one appearing right after a click in a demo was opened by it
  const observer = new MutationObserver((records) => {
    if (Date.now() - lastInteraction > 1500) return
    for (const r of records)
      for (const n of r.addedNodes) {
        if (!(n instanceof Element) || n.closest('[data-bambo]')) continue
        const find = (sel: string) => (n.matches(sel) ? n : n.querySelector(sel))
        const sheet = find('[data-sheet-panel]')
        const dialog = find('[role="dialog"], [role="alertdialog"]')
        const kind = sheet ? 'sheet-open' : dialog ? 'dialog-open' : find('[role="menu"]') ? 'menu-open' : find('[role="listbox"]') ? 'select-open' : null
        if (kind) {
          lastInteraction = 0
          return cb({ kind, source: 'auto', at: lastPoint })
        }
      }
  })

  window.addEventListener('m3docs:demo', onDemoEvent)
  document.addEventListener('pointerdown', onPointerDown, { capture: true, passive: true })
  window.addEventListener('pointerup', readSlider, { passive: true })
  document.addEventListener('keyup', onKeyUp)
  document.addEventListener('click', onClick)
  document.addEventListener('submit', onSubmit, true)
  document.addEventListener('invalid', onInvalid, true)
  observer.observe(document.body, { childList: true })

  return () => {
    window.removeEventListener('m3docs:demo', onDemoEvent)
    document.removeEventListener('pointerdown', onPointerDown, { capture: true })
    window.removeEventListener('pointerup', readSlider)
    document.removeEventListener('keyup', onKeyUp)
    document.removeEventListener('click', onClick)
    document.removeEventListener('submit', onSubmit, true)
    document.removeEventListener('invalid', onInvalid, true)
    observer.disconnect()
  }
}
