<script setup lang="ts">
import { MIcon, MShape } from '@m3ui-vue/m3ui-vue'
import PageHeader from '@/components/PageHeader.vue'
import GuideStep from '@/components/guide/GuideStep.vue'
import GuideSection from '@/components/guide/GuideSection.vue'
import GuideCode from '@/components/guide/GuideCode.vue'
import GuideCommand from '@/components/guide/GuideCommand.vue'
import GuideCallout from '@/components/guide/GuideCallout.vue'
import GuideBento from '@/components/guide/GuideBento.vue'
import GuideTile from '@/components/guide/GuideTile.vue'

const installCode = `pnpm add -D vitest happy-dom @vue/test-utils`

const configCode = `// vitest.config.ts
import { defineConfig } from 'vitest/config'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [vue()],
  test: { environment: 'happy-dom' },
})`

const mountCode = `import { afterEach, expect, it } from 'vitest'
import { mountM3, resetM3 } from '@m3ui-vue/m3ui-vue/testing'
import { esLocale } from '@m3ui-vue/m3ui-vue/locales'
import OrderPanel from '@/components/OrderPanel.vue'

afterEach(() => resetM3())

it('shows the total in Spanish, right to left, in the dark scheme', () => {
  const w = mountM3(OrderPanel, {
    props: { orderId: 42 },          // anything mount() takes
    locale: esLocale,
    palette: 'red',
    dir: 'rtl',
    dark: true,
  })
  expect(w.text()).toContain('Total')
})`

const animCode = `import { mountM3, finishAnimations } from '@m3ui-vue/m3ui-vue/testing'

it('closes the filters sheet', async () => {
  // transitions: true lets <Transition> run the library's enter/exit motion
  const w = mountM3(FiltersSheet, { props: { open: true }, transitions: true })
  await w.find('[data-test=apply]').trigger('click')

  finishAnimations()                  // the sheet's slide-out, played as a Web Animation
  await w.vm.$nextTick()
  expect(document.querySelector('[data-sheet-panel]')).toBeNull()
})`

const dragCode = `import { mountM3, mockStack, drag, longPress, swipe, tap } from '@m3ui-vue/m3ui-vue/testing'

it('reorders the playlist', async () => {
  const w = mountM3(Playlist)
  const rows = w.findAll('[role=listitem]').map((r) => r.element)
  mockStack(rows, 56)                         // a test DOM has no layout: 56px rows

  await drag(rows[0], { by: { dy: 120 } })    // mouse, by default
  expect(w.emitted('reorder')![0]).toEqual([{ from: 0, to: 2 }])
})

it('drags a card on a phone', async () => {
  vi.useFakeTimers()
  await drag(card, { by: { dx: 300 }, pointerType: 'touch', hold: 400, advance: vi.advanceTimersByTime })
})

await longPress(row, { advance: vi.advanceTimersByTime })
await swipe(message, 'left')                  // a quick flick
await tap(button)`

const touchCode = `// Components that read TouchEvents (pull to refresh, a drawer swiped along a scroll)
const { events, release } = await drag(list, {
  from: { x: 0, y: 100 },
  by: { dy: 300 },
  events: 'touch',          // or 'both', interleaved like a phone fires them
  keepDown: true,           // stop before lifting to check the middle of the gesture
})
expect(events.find((e) => e.type === 'touchmove')!.defaultPrevented).toBe(true)
await release()`

const layoutCode = `import { mockRect, mockViewport, press, runFrames } from '@m3ui-vue/m3ui-vue/testing'

const undo = mockRect(chart, { left: 0, top: 0, width: 640, height: 320 })
mockViewport(390, 844)                  // a phone: innerWidth/innerHeight + resize
await press('Escape')                   // to the focused element
await press('k', { ctrl: true, target: document.body })
await runFrames(400, vi.advanceTimersByTime)   // let spring loops (rAF) settle`

const helpers = [
  { name: 'mountM3(component, options)', text: 'mount() with createM3UI installed, attached to the body, and palette, locale, dir, dark, expressive set up.' },
  { name: 'resetM3()', text: 'Clears what the page kept: dir, dark, data-palette, data-contrast, the library\'s localStorage keys.' },
  { name: 'finishAnimations(root?)', text: 'Ends running Web Animations (enter/exit motion) so closed panels unmount. Returns how many.' },
  { name: 'nextFrame() / runFrames(ms, advance?)', text: 'Waits a frame, or lets spring loops run for a while (with fake timers, pass advance).' },
  { name: 'mockRect(el, box)', text: 'getBoundingClientRect, offset* and client* for one element. Returns an undo.' },
  { name: 'mockStack(els, size, opts)', text: 'Rows (or columns) laid out one after another: lists, tabs, kanban cards.' },
  { name: 'mockViewport(width, height?)', text: 'Window size plus a resize event, for breakpoint-driven layouts.' },
  { name: 'drag(el, opts)', text: 'Pointer press, moves and release (window listeners included), TouchEvents on request, velocity by stepMs.' },
  { name: 'tap / longPress / swipe', text: 'A click without movement, a held press, a quick flick in a direction.' },
  { name: 'press(key, opts)', text: 'keydown + keyup with modifiers, to the focused element or a target.' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">Testing</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        Test DOMs like happy-dom and jsdom have no layout and no animation clock, which is exactly what drags, sheets
        and springs rely on. <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">@m3ui-vue/m3ui-vue/testing</code>
        has the helpers the library's own tests use: the plugin installed, animations finished on demand, boxes mocked,
        and gestures sent as real pointer and touch events.
      </p>
    </PageHeader>

    <div class="flex flex-col gap-16">
      <section class="relative isolate overflow-hidden rounded-[2.5rem] bg-tertiary-container p-6 text-on-tertiary-container sm:p-10" data-toc-title="Overview">
        <div class="grid min-w-0 items-center gap-8 md:grid-cols-[minmax(0,1fr)_auto]">
          <div class="flex min-w-0 flex-col items-start gap-5">
            <p class="flex items-center gap-2 text-label-large font-medium uppercase tracking-[0.08em]">
              <MIcon name="science" :size="20" />
              Any test runner
            </p>
            <h2 class="text-headline-large font-medium tracking-[-0.02em] [overflow-wrap:anywhere] md:text-display-small md:tracking-[-0.025em]">
              Test what your users touch
            </h2>
            <p class="max-w-[60ch] text-body-large opacity-90">
              Nothing here depends on Vitest: where a clock is needed, pass your runner's
              <code>advanceTimersByTime</code>. It needs <code>@vue/test-utils</code>, an optional peer dependency, and
              never ends up in your app's bundle.
            </p>
          </div>
          <div class="relative hidden h-44 w-44 md:block lg:h-52 lg:w-52" aria-hidden="true">
            <MShape shape="Cookie12Sided" class="h-full w-full text-tertiary" />
            <MIcon name="check" :size="96" class="absolute inset-0 m-auto text-on-tertiary" />
          </div>
        </div>
      </section>

      <section class="flex flex-col gap-6">
        <GuideSection title="Setting up" shape="Cookie9Sided" tone="primary">
          <p>Any Vue test setup works. With Vitest and happy-dom:</p>
        </GuideSection>
        <div class="flex flex-col gap-4">
          <GuideStep :n="1" title="Install" :level="3">
            <GuideCommand :code="installCode" />
          </GuideStep>
          <GuideStep :n="2" title="Use a DOM environment" :level="3">
            <GuideCode :code="configCode" language="typescript" label="vitest.config.ts" icon="settings" />
          </GuideStep>
          <GuideStep :n="3" title="Mount with mountM3" :level="3" last>
            <p>
              Same options as <code>mount()</code>, plus how the page should look. Call <code>resetM3()</code> after each
              test so the next one starts from a clean <code>&lt;html&gt;</code>.
            </p>
            <GuideCode :code="mountCode" language="typescript" label="OrderPanel.test.ts" icon="science" />
          </GuideStep>
        </div>
      </section>

      <section class="flex flex-col gap-6">
        <GuideSection title="Animations" shape="Sunny" tone="secondary">
          <p>
            Sheets, drawers, menus and <code>MTransition</code> play their enter and exit as Web Animations, which a
            test DOM never advances, so a closed sheet would stay mounted forever. <code>finishAnimations()</code> ends
            them. test-utils stubs <code>&lt;Transition&gt;</code> by default; pass <code>transitions: true</code> to
            test a component's own motion.
          </p>
        </GuideSection>
        <GuideCode :code="animCode" language="typescript" label="FiltersSheet.test.ts" icon="animation" />
      </section>

      <section class="flex flex-col gap-6">
        <GuideSection title="Gestures" shape="Clover4Leaf" tone="tertiary">
          <p>
            Gestures go out the way a browser sends them: <code>pointerdown</code> on the element, moves and release on
            <code>window</code> (where the library listens once a drag starts), with time stamps pinned so release
            velocities come out as the gesture says. Mock the boxes first: without layout every element is 0×0.
          </p>
        </GuideSection>
        <GuideCode :code="dragCode" language="typescript" label="Playlist.test.ts" icon="drag_indicator" />
        <GuideCallout tone="tip" icon="touch_app" title="Touch events">
          <p>
            Some components need TouchEvents rather than pointer events, to block the browser's own scroll from the
            first move: pull to refresh, a drawer swiped along a scrolling list.
          </p>
        </GuideCallout>
        <GuideCode :code="touchCode" language="typescript" label="Touch" icon="swipe" />
      </section>

      <section class="flex flex-col gap-6">
        <GuideSection title="Layout, keys and frames" shape="Gem" tone="primary" />
        <GuideCode :code="layoutCode" language="typescript" label="More helpers" icon="straighten" />
      </section>

      <section class="flex flex-col gap-6">
        <GuideSection title="All helpers" shape="Cookie6Sided" tone="secondary" />
        <GuideBento :cols="2">
          <GuideTile v-for="h in helpers" :key="h.name" :title="h.name" icon="function" tone="high" mono>
            <p>{{ h.text }}</p>
          </GuideTile>
        </GuideBento>
      </section>
    </div>
  </div>
</template>
