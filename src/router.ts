import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'
import { examples } from './examples/registry'
import redirects from './redirects.json'
import { nextTick } from 'vue'
import { flushDemos } from './composables/useDemoQueue'

// Auto-discovers per-component doc pages from src/pages/components/<section>/<Component>.vue
// so adding a new component page doesn't require a manual route entry here — the file's own
// location on disk IS the route. Section index pages (the /components/<section> routes) stay
// explicit below since they live directly in src/pages/, outside this glob.
// 'MDatePicker' -> 'Date Picker · Material 3 Vue component (MDatePicker)'. Same as componentTitle in scripts/routes.mjs.
function componentTitle(name: string) {
  const label = name.replace(/^M(?=[A-Z])/, '').replace(/([a-z0-9])([A-Z])/g, '$1 $2').replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2')
  return `${label} · Material 3 Vue component (${name})`
}

const componentPageModules = import.meta.glob('./pages/components/**/*.vue')
const componentRoutes: RouteRecordRaw[] = Object.entries(componentPageModules).map(([path, loader]) => {
  const match = path.match(/\.\/pages\/components\/([^/]+)\/([^/]+)\.vue$/)
  if (!match) throw new Error(`Unexpected component page path: ${path}`)
  const [, section, component] = match
  return {
    path: `/components/${section}/${component.toLowerCase()}`,
    component: loader as RouteRecordRaw['component'],
    meta: { title: componentTitle(component) },
  }
})

// Integrations: src/pages/integrations/<integration>/<Name>.vue → /integrations/<integration>/<name>
const integrationPageModules = import.meta.glob('./pages/integrations/*/*.vue')
const integrationRoutes: RouteRecordRaw[] = Object.entries(integrationPageModules).map(([path, loader]) => {
  const [, integration, name] = path.match(/\.\/pages\/integrations\/([^/]+)\/([^/]+)\.vue$/)!
  const label = integration.charAt(0).toUpperCase() + integration.slice(1)
  return { path: `/integrations/${integration}/${name.toLowerCase()}`, component: loader as RouteRecordRaw['component'], meta: { title: `${name} · ${label}` } }
})

// Same for the top-level Composables and Directives groups: src/pages/<group>/<name>.vue → /<group>/<name>.
const groupPageModules = import.meta.glob('./pages/{composables,directives}/*.vue')
const groupRoutes: RouteRecordRaw[] = Object.entries(groupPageModules).map(([path, loader]) => {
  const [, group, name] = path.match(/\.\/pages\/(composables|directives)\/([^/]+)\.vue$/)!
  return {
    path: `/${group}/${name.toLowerCase()}`,
    component: loader as RouteRecordRaw['component'],
    meta: { title: name },
  }
})

// Pages that moved (composables used to live under Components until 0.9.3, MMap in Advanced until 1.1.0…) and short
// URLs people type. The build also writes each one as a static page pointing at the new URL (scripts/prerender-meta.mjs),
// since GitHub Pages would answer them with a 404 before this router ever runs.
const movedPages: RouteRecordRaw[] = Object.entries(redirects).map(([path, redirect]) => ({ path, redirect }))

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    ...componentRoutes,
    ...groupRoutes,
    ...movedPages,
    {
      path: '/composables',
      component: () => import('./pages/ComposablesPage.vue'),
      meta: { title: 'Composables' },
    },
    {
      path: '/directives',
      component: () => import('./pages/DirectivesPage.vue'),
      meta: { title: 'Directives' },
    },
    {
      path: '/',
      component: () => import('./pages/HomePage.vue'),
    },
    {
      path: '/getting-started/setup',
      component: () => import('./pages/SetupPage.vue'),
      meta: { title: 'Setup' },
    },
    {
      path: '/getting-started/nuxt',
      component: () => import('./pages/NuxtPage.vue'),
      meta: { title: 'Nuxt & SSR' },
    },
    {
      path: '/integrations/electron',
      component: () => import('./pages/integrations/ElectronPage.vue'),
      meta: { title: 'Electron setup' },
    },
    {
      path: '/integrations/tauri',
      component: () => import('./pages/integrations/TauriPage.vue'),
      meta: { title: 'Tauri setup' },
    },
    {
      path: '/integrations/capacitor',
      component: () => import('./pages/integrations/CapacitorPage.vue'),
      meta: { title: 'Capacitor setup' },
    },
    ...integrationRoutes,
    {
      path: '/getting-started/i18n',
      component: () => import('./pages/I18nPage.vue'),
      meta: { title: 'Internationalization (i18n)' },
    },
    {
      path: '/getting-started/rtl',
      component: () => import('./pages/RtlPage.vue'),
      meta: { title: 'Right to left (RTL)' },
    },
    {
      path: '/getting-started/create',
      component: () => import('./pages/CreatePage.vue'),
      meta: { title: 'Create a project' },
    },
    {
      path: '/community',
      component: () => import('./pages/CommunityPage.vue'),
      meta: { title: 'Community' },
    },
    {
      path: '/getting-started/testing',
      component: () => import('./pages/TestingPage.vue'),
      meta: { title: 'Testing' },
    },
    {
      path: '/getting-started/plugins',
      component: () => import('./pages/PluginsPage.vue'),
      meta: { title: 'Plugins' },
    },
    {
      path: '/getting-started/ai',
      component: () => import('./pages/AiPage.vue'),
      meta: { title: 'AI agents' },
    },
    {
      path: '/components/buttons',
      component: () => import('./pages/ButtonsPage.vue'),
      meta: { title: 'Buttons · Material 3 Vue components' },
    },
    {
      path: '/components/inputs',
      component: () => import('./pages/InputsPage.vue'),
      meta: { title: 'Inputs · Material 3 Vue components' },
    },
    {
      path: '/components/feedback',
      component: () => import('./pages/FeedbackPage.vue'),
      meta: { title: 'Feedback · Material 3 Vue components' },
    },
    {
      path: '/components/data-display',
      component: () => import('./pages/DataDisplayPage.vue'),
      meta: { title: 'Data Display · Material 3 Vue components' },
    },
    {
      path: '/components/navigation',
      component: () => import('./pages/NavigationPage.vue'),
      meta: { title: 'Navigation · Material 3 Vue components' },
    },
    {
      path: '/components/layout',
      component: () => import('./pages/LayoutPage.vue'),
      meta: { title: 'Layout · Material 3 Vue components' },
    },
    {
      path: '/components/overlays',
      component: () => import('./pages/OverlaysPage.vue'),
      meta: { title: 'Overlays · Material 3 Vue components' },
    },
    {
      path: '/components/tables',
      component: () => import('./pages/TablesPage.vue'),
      meta: { title: 'Tables · Material 3 Vue components' },
    },
    {
      path: '/components/utility',
      component: () => import('./pages/UtilityPage.vue'),
      meta: { title: 'Utility · Material 3 Vue components' },
    },
    {
      path: '/components/editors',
      component: () => import('./pages/EditorsPage.vue'),
      meta: { title: 'Editors & Viewers · Material 3 Vue components' },
    },
    {
      path: '/components/advanced',
      component: () => import('./pages/AdvancedPage.vue'),
      meta: { title: 'Advanced · Material 3 Vue components' },
    },
    {
      path: '/components/map',
      component: () => import('./pages/MapPage.vue'),
      meta: { title: 'Map · Material 3 Vue components' },
    },
    {
      path: '/components/media',
      component: () => import('./pages/MediaPage.vue'),
      meta: { title: 'Media · Material 3 Vue components' },
    },
    {
      path: '/components/pdf',
      component: () => import('./pages/PdfPage.vue'),
      meta: { title: 'PDF · Material 3 Vue components' },
    },
    {
      path: '/components/flow',
      component: () => import('./pages/FlowPage.vue'),
      meta: { title: 'Flow · Material 3 Vue components' },
    },
    {
      path: '/components/gantt',
      component: () => import('./pages/GanttPage.vue'),
      meta: { title: 'Gantt · Material 3 Vue components' },
    },
    {
      path: '/components/commerce',
      component: () => import('./pages/CommercePage.vue'),
      meta: { title: 'Commerce · Material 3 Vue components' },
    },
    {
      path: '/components/floorplan',
      component: () => import('./pages/FloorPlanPage.vue'),
      meta: { title: 'Floor plan · Material 3 Vue components' },
    },
    {
      path: '/components/games',
      component: () => import('./pages/GamesPage.vue'),
      meta: { title: 'Games · Material 3 Vue components' },
    },
    {
      path: '/components/draw',
      component: () => import('./pages/DrawPage.vue'),
      meta: { title: 'Drawing · Material 3 Vue components' },
    },
    {
      path: '/components/math',
      component: () => import('./pages/MathPage.vue'),
      meta: { title: 'Math · Material 3 Vue components' },
    },
    {
      path: '/components/education',
      component: () => import('./pages/EducationPage.vue'),
      meta: { title: 'Education · Material 3 Vue components' },
    },
    {
      path: '/components/ai',
      component: () => import('./pages/AiChatPage.vue'),
      meta: { title: 'AI chat · Material 3 Vue components' },
    },
    {
      path: '/components/devtools',
      component: () => import('./pages/DevToolsPage.vue'),
      meta: { title: 'DevTools · Material 3 Vue components' },
    },
    {
      path: '/examples',
      component: () => import('./pages/ExamplesPage.vue'),
      meta: { title: 'Examples' },
    },
    // Example apps render full screen, outside the docs layout (App.vue checks meta.fullscreen).
    ...examples.map((e): RouteRecordRaw => ({
      path: `/examples/${e.id}`,
      component: e.component,
      meta: { fullscreen: true, title: `${e.title} example` },
    })),
    {
      path: '/styles/palettes',
      component: () => import('./pages/PalettesPage.vue'),
      meta: { title: 'Color Palettes' },
    },
    {
      path: '/styles/colors',
      component: () => import('./pages/ColorsPage.vue'),
      meta: { title: 'Colors' },
    },
    {
      path: '/styles/typography',
      component: () => import('./pages/TypographyPage.vue'),
      meta: { title: 'Typography' },
    },
    {
      path: '/styles/shapes',
      component: () => import('./pages/ShapesPage.vue'),
      meta: { title: 'Shapes' },
    },
    {
      path: '/styles/spacing',
      component: () => import('./pages/SpacingPage.vue'),
      meta: { title: 'Spacing' },
    },
    {
      path: '/styles/motion',
      component: () => import('./pages/MotionPage.vue'),
      meta: { title: 'Motion' },
    },
    {
      path: '/styles/palette-builder',
      component: () => import('./pages/PaletteBuilderPage.vue'),
      meta: { title: 'Palette Builder' },
    },
    {
      path: '/changelog',
      component: () => import('./pages/ChangelogPage.vue'),
      meta: { title: 'Changelog' },
    },
    {
      path: '/about',
      component: () => import('./pages/AboutPage.vue'),
      meta: { title: 'About' },
    },
  ],
})

// Target pages are lazy-loaded chunks, some with 100+ demo blocks to render —
// a single fixed-delay check (as this used to be) gives up before the anchor
// exists on a cold chunk load, so poll for it instead.
// Same titles as the per-route HTML written by scripts/prerender-meta.mjs (from scripts/routes.mjs).
router.afterEach((to) => {
  document.title = to.meta.title ? `${to.meta.title} — M3UI Vue` : 'M3UI Vue — Material Design 3 components for Vue 3 + Tailwind'
})

router.afterEach((to) => {
  if (!to.hash) return
  let attempts = 0
  const tryScroll = () => {
    const el = document.querySelector(to.hash)
    if (el) {
      // Demos below the fold mount during idle time: mount them now, or the anchor moves while scrolling to it
      flushDemos()
      nextTick(() => el.scrollIntoView({ behavior: 'smooth', block: 'start' }))
    } else if (attempts++ < 40) {
      setTimeout(tryScroll, 75)
    }
  }
  setTimeout(tryScroll, 50)
})

export default router
