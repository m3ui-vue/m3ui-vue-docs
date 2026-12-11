// The home page's live demos announce what people do with them, so other parts of the site (Bambo, the mascot
// easter egg) can react without the demos knowing about them:
//   window.addEventListener('m3docs:demo', (e) => (e as CustomEvent<DemoEventDetail>).detail.kind)
// Fire-and-forget: nothing listens unless something wants to.

export type DemoEventKind =
  | 'shape-morph' // the hero's shapes were morphed by hand (click / Enter)
  | 'button-group' // a button group selection changed
  | 'loading-full' // the loading indicator's progress reached 100%
  | 'slider-max' // a slider hit its maximum
  | 'slider-min' // a slider hit its minimum
  | 'switch-on' // a switch was turned on
  | 'switch-off' // a switch was turned off
  | 'toggle-on' // a toggle (icon button / toggle button) was checked
  | 'fab-menu-open' // the FAB menu opened
  | 'fab-menu-item' // a FAB menu item was chosen
  | 'menu-select' // an item of the expressive menu was chosen
  | 'split-action' // the split button's main action or a menu item ran
  | 'toolbar-action' // an action of the floating toolbar was pressed
  | 'rail-select' // a navigation rail destination was picked
  | 'rail-expand' // the navigation rail was expanded or collapsed
  | 'carousel-move' // the carousel snapped to another item
  | 'text-typed' // someone typed in a tonal text field
  | 'dialog-open' // a dialog was opened
  | 'palette-change' // a built-in palette was picked
  | 'seed-change' // a scheme was generated from the user's own color (or its variant changed)
  | 'theme-cycle' // light / dark / system was cycled
  | 'locale-change' // the components' language changed
  | 'copy-install' // the install command was copied

export interface DemoEventDetail {
  kind: DemoEventKind
  /** Optional extra: the value picked, the palette id… */
  value?: unknown
}

export function emitDemo(kind: DemoEventKind, value?: unknown) {
  if (typeof window === 'undefined') return
  window.dispatchEvent(new CustomEvent<DemoEventDetail>('m3docs:demo', { detail: { kind, value } }))
}
