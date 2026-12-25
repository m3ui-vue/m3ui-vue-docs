<script setup lang="ts">
import { computed, ref } from 'vue'
import { MDialog, MTour, MButton, MMultiSelect, MSwitch, MTextField, useTour, vTourStep } from '@m3ui-vue/m3ui-vue'
import type { TourStep } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import TypesTable from '@/components/TypesTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'
import type { TypeDef } from '@/components/TypesTable.vue'
import PageHeader from '@/components/PageHeader.vue'

const tourProps: PropDef[] = [
  { name: 'modelValue', type: 'boolean', description: 'Show/hide the tour (v-model)' },
  { name: 'steps', type: 'TourStep[]', description: 'Ordered list of steps — see the type below' },
  { name: 'mode', type: "'tour' | 'tutorial'", default: "'tour'", description: 'tour shows the app around, a step at a time over a scrim. tutorial has the user do things: it implies interactive, scrolls to targets out of view, and its card can be minimized' },
  { name: 'step', type: 'number', description: 'The current step\'s index (v-model:step). Without it the tour keeps its own; with it the page can move the tour on by itself or skip steps already done' },
  { name: 'paused', type: 'boolean', description: 'Put away, leaving a small pill to resume from (v-model:paused). Without it the tour keeps its own' },
  { name: 'interactive', type: 'boolean', default: 'false', description: 'Leaves the page usable while the tour is open: no scrim, a pulsing ring over the target, no scrolling to it (except in a tutorial)' },
  { name: 'navigate', type: '(route: TourRoute) => unknown', description: 'Goes to a step\'s route, resolving once there. Default the app\'s vue-router' },
  { name: 'onRouteLeave', type: "'pause' | 'follow' | 'close' | 'stay'", default: "'pause'", description: 'The user goes to another page in the middle of a step that belongs to this one: pause (a pill offers to resume, and coming back does too), follow (go to the step of the new page, or pause without one), close, or stay' },
  { name: 'targetTimeout', type: 'number', default: '5000', description: 'How long to wait for a target after a route or beforeEnter, in ms' },
  { name: 'missingTarget', type: "'center' | 'skip' | 'stop'", default: "'center'", description: 'A target that doesn\'t appear: show the step without it, pass over it, or end the tour' },
  { name: 'hintAfter', type: 'number', default: '8000', description: 'When a step\'s hint shows, in ms' },
  { name: 'dismissOnScrim', type: 'boolean', default: 'true', description: 'Clicking the scrim closes the tour' },
  { name: 'snoozable', type: 'boolean', default: 'false', description: 'The first step offers "Not now" (the later event), for a tour the user didn\'t ask for' },
  { name: 'compactLayout', type: "'docked' | 'anchored'", default: "'docked'", description: 'On windows narrower than 600px: the card across the bottom (or top) of the screen, or beside the target as elsewhere' },
  { name: 'mascot', type: 'boolean | { color?, size? }', default: 'false', description: 'An MMascot beside the text that looks at the target and reacts; each step can set its mood' },
  { name: 'answers', type: 'Record<string, unknown>', description: 'Answers to start from, by step id' },
  { name: 'prevLabel', type: 'string', description: "Label for the Previous button (defaults to the locale string, 'Previous')" },
  { name: 'nextLabel', type: 'string', description: "Label for the Next button (defaults to the locale string, 'Next')" },
  { name: 'finishLabel', type: 'string', description: "Label for the final step's button (defaults to the locale string, 'Finish')" },
]

const tourSlots: SlotDef[] = [
  { name: 'content', scope: '{ step, index }', description: "Replaces the step's title and text" },
  { name: 'media', scope: '{ step, index }', description: "Replaces the step's image or video" },
  { name: 'indicator', scope: '{ index, count }', description: 'Replaces the "2 / 5" over the step' },
  { name: 'progress', scope: '{ index, count }', description: 'Replaces the progress dots' },
  { name: 'actions', scope: '{ step, index, isFirst, isLast, busy, done, waits, next, prev, close, choose }', description: 'Replaces the buttons. waits: the step has an advanceOn the user hasn\'t met yet, so there\'s no Next to offer' },
  { name: 'paused', scope: '{ step, index, count, resume, close }', description: 'Replaces the pill shown while paused' },
]

const tourEvents: EventDef[] = [
  { name: 'update:modelValue', payload: 'boolean', description: 'Emitted when the tour opens or closes (the X button, the scrim, Escape, a back button through dismissTopSurface, or finishing) — powers v-model' },
  { name: 'update:step', payload: 'number', description: 'Emitted when the current step changes (v-model:step)' },
  { name: 'update:paused', payload: 'boolean', description: 'Emitted when the tour is paused or resumed (v-model:paused)' },
  { name: 'finish', description: 'Emitted when the user completes the last step (clicks the finish button)' },
  { name: 'skip', payload: '{ step, index, reason }', description: "Left before the end; reason is 'close', 'scrim', 'escape', 'route', 'missing' or 'api'" },
  { name: 'later', description: '"Not now" was clicked (with snoozable)' },
  { name: 'choose', payload: '{ step, index, choice }', description: "One of a step's choices was picked" },
  { name: 'missing', payload: '{ step, index }', description: "A step's target didn't appear in time" },
]

const tourTypes: TypeDef[] = [
  {
    name: 'TourStep',
    fields: [
      { name: 'title', type: 'string', required: true, description: 'Step title' },
      { name: 'content', type: 'string', description: 'Step description' },
      { name: 'id', type: 'string', description: 'A name for it, to go to it (next, goTo) and to key its answer' },
      { name: 'target', type: 'TourTarget | TourTarget[]', description: "What to highlight and point at: a CSS selector, '@name' for an element marked with v-tour-step, or a function returning it. With several, the card points at the first and all are lit. None, or none found: the card sits in the viewport, on its placement side" },
      { name: 'placement', type: "'top' | 'bottom' | 'left' | 'right' | 'start' | 'end'", description: 'Preferred side of the target; another one is used when the card doesn\'t fit there' },
      { name: 'route', type: 'TourRoute | (ctx) => TourRoute', description: 'The page the step is on: the tour goes there first and waits for the target' },
      { name: 'beforeEnter', type: '(ctx) => unknown', description: 'Runs before the step shows, on its page, awaited: open a drawer, switch a tab, load data' },
      { name: 'afterLeave', type: '(ctx) => unknown', description: 'Runs when the step is left, also by closing the tour' },
      { name: 'timeout', type: 'number', description: 'How long to wait for the target, in ms. Default targetTimeout after a route or beforeEnter, else 0' },
      { name: 'onMissing', type: "'center' | 'skip' | 'stop'", description: "The target didn't appear. Default the tour's missingTarget" },
      { name: 'when', type: '(ctx) => boolean', description: 'Leaves the step out (also of the count) while it returns false' },
      { name: 'next', type: 'string | number | null | (ctx) => …', description: 'The step that follows, by id or index; null ends the tour there' },
      { name: 'choices', type: 'TourChoice[]', description: 'Answers offered in place of Next: { label, icon?, value?, next? }' },
      { name: 'advanceOn', type: "'click' | 'input' | 'change' | 'submit' | { event, target?, filter? } | (ctx) => boolean", description: 'Moves on when the user does it. A condition is reactive, and a step already done is passed over' },
      { name: 'required', type: 'boolean', default: 'false', description: 'With advanceOn: no "Skip step" button while the step waits. The tour can still be closed or go back, and your own next() and goTo() work. Coming back to it, a condition already met offers Next; an event has to happen again' },
      { name: 'hint', type: 'string', description: 'More help, shown only once the step has been up for hintAfter' },
      { name: 'image / video / imageAlt', type: 'string', description: 'A picture or a muted looping video over the text' },
      { name: 'mood', type: 'MascotMood', description: "The mascot's mood in this step" },
      { name: 'padding', type: 'number', default: '4', description: 'Space between the target and the edge of the highlight, in px' },
      { name: 'shape', type: "'auto' | 'rect' | 'pill' | 'circle'", default: "'auto'", description: "The highlight's shape; auto follows the target's own corners" },
      { name: 'blockTarget', type: 'boolean', description: 'The target is only shown: clicks on it do nothing' },
    ],
  },
]

// Tutorial: each step moves on when it's done
const tutorialOpen = ref(false)
const note = ref('')
const pinned = ref(false)
const saved = ref(false)
const tutorialSteps: TourStep[] = [
  { target: '@note-text', title: 'Write a note', content: 'Anything you like.', advanceOn: 'input', hint: 'Click the field and type; the tutorial moves on when you pause.' },
  { target: '@note-pin', title: 'Pin it', content: 'Pinned notes stay on top.', advanceOn: () => pinned.value },
  { target: '@note-save', title: 'Save', content: 'And that is all there is to it.', advanceOn: 'click', hint: 'It is the filled button.' },
  { title: 'Your first note!', content: 'You learned it by doing it.', placement: 'bottom', mood: 'excited' },
]
function startTutorial() {
  note.value = ''
  pinned.value = saved.value = false
  tutorialOpen.value = true
}
const tutorialCode = `<MTextField v-model="note" v-tour-step="'note-text'" label="Note" />
<MSwitch v-model="pinned" v-tour-step="'note-pin'" label="Pinned" />
<MButton v-tour-step="'note-save'" @click="saved = true">Save</MButton>

<MTour v-model="open" :steps="steps" mode="tutorial" mascot />`
const tutorialScript = `const steps: TourStep[] = [
  { target: '@note-text', title: 'Write a note', content: 'Anything you like.', advanceOn: 'input',
    hint: 'Click the field and type; the tutorial moves on when you pause.' },
  { target: '@note-pin', title: 'Pin it', content: 'Pinned notes stay on top.', advanceOn: () => pinned.value },
  { target: '@note-save', title: 'Save', content: 'And that is all there is to it.', advanceOn: 'click' },
  { title: 'Your first note!', content: 'You learned it by doing it.', placement: 'bottom', mood: 'excited' },
]`

// Required steps: the ones the rest depends on can't be skipped
const formTour = ref<InstanceType<typeof MTour> | null>(null)
const formTourOpen = ref(false)
const formOpen = ref(false)
const formName = ref('')
const people = ref<string[]>([])
const formSteps: TourStep[] = [
  { id: 'open', target: '@form-add', title: 'Press Add', content: 'The next steps are in its form, so this one can\'t be skipped.', advanceOn: () => formOpen.value, required: true },
  { target: '@form-name', title: 'What\'s their name?', content: 'This one you can skip.', advanceOn: 'input' },
  { id: 'save', target: '@form-save', title: 'Save', content: 'Or cancel, and the tutorial goes back to the start.', advanceOn: () => false, required: true },
  { id: 'end', title: 'Done!', content: 'And it really was saved.', placement: 'bottom' },
]
function startForm() {
  formName.value = ''
  formOpen.value = false
  formTourOpen.value = true
}
function saveForm() {
  people.value.push(formName.value.trim() || 'No name')
  formOpen.value = false
  formTour.value?.goTo('end')
}
function cancelForm() {
  formOpen.value = false
  formTour.value?.goTo('open')
}
const formCode = `<MButton v-tour-step="'form-add'" @click="formOpen = true">Add</MButton>

<MDialog v-model="formOpen" title="New person" persistent>
  <MTextField v-model="name" v-tour-step="'form-name'" label="Name" />
  <template #actions>
    <MButton variant="text" @click="cancel">Cancel</MButton>
    <MButton v-tour-step="'form-save'" @click="save">Save</MButton>
  </template>
</MDialog>

<MTour ref="tour" v-model="open" :steps="steps" mode="tutorial" />`
const formScript = `const steps: TourStep[] = [
  { id: 'open', target: '@form-add', title: 'Press Add', advanceOn: () => formOpen.value, required: true },
  { target: '@form-name', title: 'What\'s their name?', advanceOn: 'input' },
  // Saving moves it on from the code
  { id: 'save', target: '@form-save', title: 'Save', advanceOn: () => false, required: true },
  { id: 'end', title: 'Done!', placement: 'bottom' },
]
function save() {
  formOpen.value = false
  tour.value?.goTo('end')
}
function cancel() {
  formOpen.value = false
  tour.value?.goTo('open') // Previous doesn't lead back into the closed form
}`

// Branches: a question decides the rest
const branchOpen = ref(false)
const branchSteps: TourStep[] = [
  { id: 'role', title: 'What do you do here?', content: 'The tour shows only what you will use.', choices: [
    { label: 'I wait tables', icon: 'room_service', next: 'tables' },
    { label: 'I run the register', icon: 'point_of_sale', next: 'payments' },
  ] },
  { id: 'tables', target: '@branch-tables', title: 'Your tables', content: 'Tap one to take its order.', next: null },
  { id: 'payments', target: '@branch-payments', title: 'Payments', content: 'Open bills wait for you here.', next: null },
]
const branchCode = `<MButton v-tour-step="'tables'">Tables</MButton>
<MButton v-tour-step="'payments'">Payments</MButton>
<MTour v-model="open" :steps="steps" />`
const branchScript = `const steps: TourStep[] = [
  { id: 'role', title: 'What do you do here?', content: 'The tour shows only what you will use.', choices: [
    { label: 'I wait tables', icon: 'room_service', next: 'tables' },
    { label: 'I run the register', icon: 'point_of_sale', next: 'payments' },
  ] },
  { id: 'tables', target: '@tables', title: 'Your tables', content: 'Tap one to take its order.', next: null },
  { id: 'payments', target: '@payments', title: 'Payments', content: 'Open bills wait for you here.', next: null },
]`

// Across pages: src/tours.ts, shown by the MTourHost in App.vue
const tour = useTour()
const routesCode = `<!-- App.vue, outside the router view -->
<MTourHost />

<!-- Anywhere -->
<MButton @click="useTour().start('docs-pages')">Start</MButton>`
const routesScript = `// tours.ts, imported once
import { defineTour } from '@m3ui-vue/m3ui-vue'

defineTour({
  id: 'docs-pages',
  steps: [
    { route: '/components/utility/mtour', target: '@pages-start', title: 'It starts here', content: 'Next goes to another page.' },
    { route: '/composables/usetour', target: '@page-title', title: 'Another page', content: 'The tour went there and waited for this title.' },
    { route: '/components/utility/mtourchecklist', target: '@page-title', title: 'And one more', content: 'Previous goes back through the pages too.' },
    { target: '@docs-search', title: 'No route', content: 'A step without one shows wherever you are.' },
  ],
})`

const tourOpen = ref(false)
const tourSteps: TourStep[] = [
  { target: '#tour-target-1', title: 'Welcome', content: 'This is the first step of the tour.', placement: 'bottom' },
  { target: '#tour-target-2', title: 'Features', content: 'Here you can explore the features.', placement: 'bottom' },
  { target: '#tour-target-3', title: 'Done!', content: 'You have completed the tour.', placement: 'left' },
]

// Interactive: the tour moves on when you've done what a step asks, and skips what you did ahead of time
const guideOpen = ref(false)
const guideName = ref('')
const guideAlerts = ref(false)
const guideSteps: TourStep[] = [
  { target: '#tour-guide-name', title: 'Your name', content: 'Type it in: the tour moves on by itself.', placement: 'bottom' },
  { target: '#tour-guide-alerts', title: 'Alerts', content: 'Turn them on.', placement: 'bottom' },
  { title: 'All set', content: 'Every step was checked against the page, not clicked through.', placement: 'bottom' },
]
const guideStep = computed(() => (!guideName.value.trim() ? 0 : !guideAlerts.value ? 1 : 2))

const finishCount = ref(0)
const customTourOpen = ref(false)
const customSteps: TourStep[] = [
  { target: '#tour-custom-1', title: 'Paso 1', content: 'Etiquetas de botón personalizadas.', placement: 'bottom' },
  { target: '#tour-custom-2', title: 'Paso 2', content: 'Se cierra al pulsar "Listo".', placement: 'bottom' },
]

const hoursOpen = ref(false)
const hoursTour = ref(false)
const hoursMode = ref<'tour' | 'tutorial'>('tour')
const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
const services = ref<string[]>(['dinner'])
const serviceOptions = [{ value: 'lunch', label: 'Lunch' }, { value: 'dinner', label: 'Dinner' }]
const hoursSteps: TourStep[] = [
  { target: '@hours-services', title: 'Services', content: 'What you serve.' },
  { target: '@hours-days', title: 'Opening hours', content: 'Taller than the dialog: only what shows is lit. Scroll it.' },
  { target: '@hours-note', title: 'A note', content: 'Further down: the tour scrolls to it.' },
]
function showHours(mode: 'tour' | 'tutorial') {
  hoursMode.value = mode
  hoursOpen.value = true
  setTimeout(() => { hoursTour.value = true }, 400)
}
const hoursCode = `<MDialog v-model="open" title="Opening hours" max-height="420px">
  <MMultiSelect v-model="services" v-tour-step="'hours-services'" label="Services" :options="options" />
  <div v-tour-step="'hours-days'">
    <div v-for="day in days" :key="day" class="flex h-16 items-center justify-between">
      <span>{{ day }}</span><span>12:00 – 23:00</span>
    </div>
  </div>
  <MTextField v-model="note" v-tour-step="'hours-note'" label="Note" />
</MDialog>
<MTour v-model="tour" :steps="steps" />`
const hoursScript = `const steps: TourStep[] = [
  { target: '@hours-services', title: 'Services', content: 'What you serve.' },
  { target: '@hours-days', title: 'Opening hours', content: 'Taller than the dialog: only what shows is lit.' },
  { target: '@hours-note', title: 'A note', content: 'Further down: the tour scrolls to it.' },
]`
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MTour</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        Shows people around, or teaches them by doing. A tour lights one element at a time through a hole in the scrim;
        a tutorial leaves the page usable and moves on when each thing is done. Steps can be on other pages, wait for
        what they need, branch, and be left out. To start tours from anywhere and remember them, see
        <RouterLink class="text-primary underline" to="/composables/usetour">useTour</RouterLink>.
      </p>
    </PageHeader>

    <ComponentDemo
      title="Guided Tour"
      description="Step-by-step walkthrough that highlights elements on the page. The tooltip auto-flips placement when it would run off-screen."
      :code="`<template>
  <div class=&quot;mb-4 flex items-center gap-4&quot;>
    <MButton id=&quot;tour-target-1&quot; variant=&quot;tonal&quot; icon=&quot;flag&quot;>Start</MButton>
    <MButton id=&quot;tour-target-2&quot; variant=&quot;outlined&quot; icon=&quot;explore&quot;>Features</MButton>
    <MButton id=&quot;tour-target-3&quot; variant=&quot;outlined&quot; icon=&quot;check_circle&quot;>Finish</MButton>
  </div>
  <MButton @click=&quot;tourOpen = true&quot;>Start Tour</MButton>
  <MTour v-model=&quot;tourOpen&quot; :steps=&quot;tourSteps&quot; />
</template>`"
      :script="`import { ref } from 'vue'
import { MTour, MButton } from '@m3ui-vue/m3ui-vue'
import type { TourStep } from '@m3ui-vue/m3ui-vue'

const tourOpen = ref(false)
const tourSteps: TourStep[] = [
  { target: '#tour-target-1', title: 'Welcome', content: 'This is the first step of the tour.', placement: 'bottom' },
  { target: '#tour-target-2', title: 'Features', content: 'Here you can explore the features.', placement: 'bottom' },
  { target: '#tour-target-3', title: 'Done!', content: 'You have completed the tour.', placement: 'left' },
]`"
    >
      <div class="w-full">
        <div class="mb-4 flex items-center gap-4">
          <MButton id="tour-target-1" variant="tonal" icon="flag">Start</MButton>
          <MButton id="tour-target-2" variant="outlined" icon="explore">Features</MButton>
          <MButton id="tour-target-3" variant="outlined" icon="check_circle">Finish</MButton>
        </div>
        <MButton @click="tourOpen = true">Start Tour</MButton>
        <MTour v-model="tourOpen" :steps="tourSteps" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Inside a Scrolling Dialog"
      description="Only the part of the target that its scroll containers leave in sight is lit. Scrolled out completely, the highlight goes away and the card waits by the edge it left through. A target taller than its container is scrolled to its start."
      :code="hoursCode"
      :script="hoursScript"
    >
      <div class="flex flex-wrap gap-4">
        <MButton icon="schedule" @click="showHours('tour')">Tour</MButton>
        <MButton variant="outlined" icon="school" @click="showHours('tutorial')">Tutorial</MButton>
        <MDialog v-model="hoursOpen" title="Opening hours" max-height="420px">
          <MMultiSelect v-model="services" v-tour-step="'hours-services'" label="Services" :options="serviceOptions" />
          <div v-tour-step="'hours-days'" class="my-4">
            <div v-for="day in days" :key="day" class="flex h-16 items-center justify-between">
              <span>{{ day }}</span><span>12:00 – 23:00</span>
            </div>
          </div>
          <MTextField v-model="note" v-tour-step="'hours-note'" label="Note" />
          <template #actions><MButton variant="text" @click="hoursOpen = false">Close</MButton></template>
        </MDialog>
        <MTour v-model="hoursTour" :steps="hoursSteps" :mode="hoursMode" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Across Pages"
      description="A step with a route takes the tour there and waits for its target; Previous goes back. If you wander off to another page in the middle, the tour steps aside as a small pill and goes on when you come back. This one is started with useTour() and shown by the site's MTourHost."
      :code="routesCode"
      :script="routesScript"
    >
      <MButton v-tour-step="'pages-start'" icon="route" @click="tour.start('docs-pages')">Tour three pages</MButton>
    </ComponentDemo>

    <ComponentDemo
      title="Tutorial"
      description="With mode=&quot;tutorial&quot; you do the thing instead of reading about it. advanceOn says what completes a step: a click, typing, any DOM event or a condition. Steps already done are passed over, and a hint shows up only if you get stuck. The mascot is optional."
      :code="tutorialCode"
      :script="tutorialScript"
    >
      <div class="flex w-full flex-wrap items-center gap-4">
        <MTextField v-model="note" v-tour-step="'note-text'" label="Note" class="w-56" />
        <MSwitch v-model="pinned" v-tour-step="'note-pin'" label="Pinned" />
        <MButton v-tour-step="'note-save'" :icon="saved ? 'check' : 'save'" @click="saved = true">{{ saved ? 'Saved' : 'Save' }}</MButton>
        <MButton variant="outlined" icon="school" @click="startTutorial">Teach me</MButton>
        <MTour v-model="tutorialOpen" :steps="tutorialSteps" mode="tutorial" mascot />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Required Steps"
      description="required takes the &quot;Skip step&quot; button away from a step the rest depends on. The tutorial can still be closed, minimized or go back, and your code can move it with next() and goTo(). Jumping back to an earlier step forgets the ones after it: cancel the form and see that there's no Previous."
      :code="formCode"
      :script="formScript"
    >
      <div class="flex w-full flex-wrap items-center gap-4">
        <MButton v-tour-step="'form-add'" icon="person_add" @click="formOpen = true">Add</MButton>
        <MButton variant="outlined" icon="school" @click="startForm">Teach me</MButton>
        <span class="text-body-medium text-on-surface-variant">{{ people.length ? people.join(', ') : 'Nobody yet' }}</span>
        <MDialog v-model="formOpen" title="New person" persistent>
          <MTextField v-model="formName" v-tour-step="'form-name'" label="Name" />
          <template #actions>
            <MButton variant="text" @click="cancelForm">Cancel</MButton>
            <MButton v-tour-step="'form-save'" @click="saveForm">Save</MButton>
          </template>
        </MDialog>
        <MTour ref="formTour" v-model="formTourOpen" :steps="formSteps" mode="tutorial" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Branches"
      description="choices replace the Next button with answers, each leading to its own step. The answers reach every step's functions, so later ones can depend on them with when or next."
      :code="branchCode"
      :script="branchScript"
    >
      <div class="flex w-full flex-wrap items-center gap-4">
        <MButton v-tour-step="'branch-tables'" variant="tonal" icon="table_restaurant">Tables</MButton>
        <MButton v-tour-step="'branch-payments'" variant="tonal" icon="payments">Payments</MButton>
        <MButton variant="outlined" @click="branchOpen = true">Start</MButton>
        <MTour v-model="branchOpen" :steps="branchSteps" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Custom Labels & finish Event"
      description="prevLabel/nextLabel/finishLabel override the button text (handy for localization); finish fires once, when the user completes the last step."
      :code="`<template>
  <div class=&quot;mb-4 flex items-center gap-4&quot;>
    <MButton id=&quot;tour-custom-1&quot; variant=&quot;tonal&quot; icon=&quot;looks_one&quot;>Paso 1</MButton>
    <MButton id=&quot;tour-custom-2&quot; variant=&quot;outlined&quot; icon=&quot;looks_two&quot;>Paso 2</MButton>
  </div>
  <MButton @click=&quot;customTourOpen = true&quot;>Iniciar tour</MButton>
  <span class=&quot;ms-3 text-body-small text-on-surface-variant&quot;>Completado: {{ finishCount }} vez/veces</span>
  <MTour
    v-model=&quot;customTourOpen&quot;
    :steps=&quot;customSteps&quot;
    prev-label=&quot;Atrás&quot;
    next-label=&quot;Siguiente&quot;
    finish-label=&quot;Listo&quot;
    @finish=&quot;finishCount++&quot;
  />
</template>`"
      :script="`import { ref } from 'vue'
import { MTour, MButton } from '@m3ui-vue/m3ui-vue'
import type { TourStep } from '@m3ui-vue/m3ui-vue'

const finishCount = ref(0)
const customTourOpen = ref(false)
const customSteps: TourStep[] = [
  { target: '#tour-custom-1', title: 'Paso 1', content: 'Etiquetas de botón personalizadas.', placement: 'bottom' },
  { target: '#tour-custom-2', title: 'Paso 2', content: 'Se cierra al pulsar &quot;Listo&quot;.', placement: 'bottom' },
]`"
    >
      <div class="w-full">
        <div class="mb-4 flex items-center gap-4">
          <MButton id="tour-custom-1" variant="tonal" icon="looks_one">Paso 1</MButton>
          <MButton id="tour-custom-2" variant="outlined" icon="looks_two">Paso 2</MButton>
        </div>
        <MButton @click="customTourOpen = true">Iniciar tour</MButton>
        <span class="ms-3 text-body-small text-on-surface-variant">Completado: {{ finishCount }} vez/veces</span>
        <MTour
          v-model="customTourOpen"
          :steps="customSteps"
          prev-label="Atrás"
          next-label="Siguiente"
          finish-label="Listo"
          @finish="finishCount++"
        />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Interactive, Driven by the Page"
      description="interactive leaves the page usable (no scrim; a ring follows the target as it moves), and v-model:step lets the page decide the step: here, the first thing not done yet, so the tour moves on as you do each one and skips what you did ahead of time. The actions slot swaps the buttons; a step without a target sits on its placement side of the screen."
      :code="`<template>
  <div class=&quot;flex w-full flex-wrap items-center gap-4&quot;>
    <MTextField id=&quot;tour-guide-name&quot; v-model=&quot;guideName&quot; label=&quot;Name&quot; class=&quot;w-56&quot; />
    <MSwitch id=&quot;tour-guide-alerts&quot; v-model=&quot;guideAlerts&quot; label=&quot;Alerts&quot; />
    <MButton @click=&quot;guideOpen = true&quot;>Start the guide</MButton>
    <MTour v-model=&quot;guideOpen&quot; :step=&quot;guideStep&quot; :steps=&quot;guideSteps&quot; interactive>
      <template #actions=&quot;{ isLast, close }&quot;>
        <div class=&quot;flex justify-end&quot;>
          <MButton v-if=&quot;isLast&quot; @click=&quot;close&quot;>Done</MButton>
        </div>
      </template>
    </MTour>
  </div>
</template>`"
      :script="`import { computed, ref } from 'vue'
import { MTour, MButton, MSwitch, MTextField } from '@m3ui-vue/m3ui-vue'
import type { TourStep } from '@m3ui-vue/m3ui-vue'

// Interactive: the tour moves on when you've done what a step asks, and skips what you did ahead of time
const guideOpen = ref(false)
const guideName = ref('')
const guideAlerts = ref(false)
const guideSteps: TourStep[] = [
  { target: '#tour-guide-name', title: 'Your name', content: 'Type it in: the tour moves on by itself.', placement: 'bottom' },
  { target: '#tour-guide-alerts', title: 'Alerts', content: 'Turn them on.', placement: 'bottom' },
  { title: 'All set', content: 'Every step was checked against the page, not clicked through.', placement: 'bottom' },
]
const guideStep = computed(() => (!guideName.value.trim() ? 0 : !guideAlerts.value ? 1 : 2))`"
    >
      <div class="flex w-full flex-wrap items-center gap-4">
        <MTextField id="tour-guide-name" v-model="guideName" label="Name" class="w-56" />
        <MSwitch id="tour-guide-alerts" v-model="guideAlerts" label="Alerts" />
        <MButton @click="guideOpen = true">Start the guide</MButton>
        <MTour v-model="guideOpen" :step="guideStep" :steps="guideSteps" interactive>
          <template #actions="{ isLast, close }">
            <div class="flex justify-end">
              <MButton v-if="isLast" @click="close">Done</MButton>
            </div>
          </template>
        </MTour>
      </div>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="tourProps" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="tourSlots" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="tourEvents" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Types</h3>
    <TypesTable :types="tourTypes" />

    <ComponentPager current="MTour" />
  </div>
</template>
