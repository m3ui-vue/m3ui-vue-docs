import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'
import { examples } from './examples/registry'
import redirects from './redirects.json'
import { nextTick } from 'vue'
import { lang, langBase, isTranslated, loadPageMessages, pageTranslated, tr } from './i18n'
import { flushDemos } from './composables/useDemoQueue'

// A page and, in another language, its messages first: a page's data is translated as its module runs.
const pageName = (path: string) => path.replace(/^\.\/pages\/|\.vue$/g, '')
type Loader = () => Promise<unknown>
const translated = (path: string, loader: Loader) =>
  (lang === 'en' ? loader : () => loadPageMessages(pageName(path)).then(loader)) as RouteRecordRaw['component']
const topPages = import.meta.glob(['./pages/*.vue', './pages/integrations/*.vue'])
const page = (name: string) => translated(name, topPages[`./pages/${name}.vue`]!)

// Auto-discovers per-component doc pages from src/pages/components/<section>/<Component>.vue
// so adding a new component page doesn't require a manual route entry here — the file's own
// location on disk IS the route. Section index pages (the /components/<section> routes) stay
// explicit below since they live directly in src/pages/, outside this glob.
// 'MDatePicker' -> 'Date Picker · Material 3 Vue component (MDatePicker)'. Same as componentTitle in scripts/routes.mjs.
function componentTitle(name: string) {
  const label = name.replace(/^M(?=[A-Z])/, '').replace(/([a-z0-9])([A-Z])/g, '$1 $2').replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2')
  return `${label} · ${tr('Material 3 Vue component')} (${name})`
}

const componentPageModules = import.meta.glob('./pages/components/**/*.vue')
const componentRoutes: RouteRecordRaw[] = Object.entries(componentPageModules).map(([path, loader]) => {
  const match = path.match(/\.\/pages\/components\/([^/]+)\/([^/]+)\.vue$/)
  if (!match) throw new Error(`Unexpected component page path: ${path}`)
  const [, section, component] = match
  return {
    path: `/components/${section}/${component.toLowerCase()}`,
    component: translated(path, loader),
    meta: { page: pageName(path), title: componentTitle(component) },
  }
})

// Integrations: src/pages/integrations/<integration>/<Name>.vue → /integrations/<integration>/<name>
const integrationPageModules = import.meta.glob('./pages/integrations/*/*.vue')
const integrationRoutes: RouteRecordRaw[] = Object.entries(integrationPageModules).map(([path, loader]) => {
  const [, integration, name] = path.match(/\.\/pages\/integrations\/([^/]+)\/([^/]+)\.vue$/)!
  const label = integration.charAt(0).toUpperCase() + integration.slice(1)
  return { path: `/integrations/${integration}/${name.toLowerCase()}`, component: translated(path, loader), meta: { page: pageName(path), title: `${name} · ${label}` } }
})

// Same for the top-level Composables and Directives groups: src/pages/<group>/<name>.vue → /<group>/<name>.
const groupPageModules = import.meta.glob('./pages/{composables,directives}/*.vue')
const groupRoutes: RouteRecordRaw[] = Object.entries(groupPageModules).map(([path, loader]) => {
  const [, group, name] = path.match(/\.\/pages\/(composables|directives)\/([^/]+)\.vue$/)!
  return {
    path: `/${group}/${name.toLowerCase()}`,
    component: translated(path, loader),
    meta: { page: pageName(path), title: name },
  }
})

// Pages that moved (composables used to live under Components until 0.9.3, MMap in Advanced until 1.1.0…) and short
// URLs people type. The build also writes each one as a static page pointing at the new URL (scripts/prerender-meta.mjs),
// since GitHub Pages would answer them with a 404 before this router ever runs.
const movedPages: RouteRecordRaw[] = Object.entries(redirects).map(([path, redirect]) => ({ path, redirect }))

const router = createRouter({
  history: createWebHistory(langBase),
  routes: [
    ...componentRoutes,
    ...groupRoutes,
    ...movedPages,
    {
      path: '/composables',
      component: page('ComposablesPage'),
      meta: { page: 'ComposablesPage', title: tr('Composables') },
    },
    {
      path: '/directives',
      component: page('DirectivesPage'),
      meta: { page: 'DirectivesPage', title: tr('Directives') },
    },
    {
      path: '/',
      component: page('HomePage'),
      meta: { page: 'HomePage' },
    },
    {
      path: '/getting-started/setup',
      component: page('SetupPage'),
      meta: { page: 'SetupPage', title: tr('Setup') },
    },
    {
      path: '/getting-started/nuxt',
      component: page('NuxtPage'),
      meta: { page: 'NuxtPage', title: tr('Nuxt & SSR') },
    },
    {
      path: '/integrations/electron',
      component: page('integrations/ElectronPage'),
      meta: { page: 'integrations/ElectronPage', title: tr('Electron setup') },
    },
    {
      path: '/integrations/tauri',
      component: page('integrations/TauriPage'),
      meta: { page: 'integrations/TauriPage', title: tr('Tauri setup') },
    },
    {
      path: '/integrations/capacitor',
      component: page('integrations/CapacitorPage'),
      meta: { page: 'integrations/CapacitorPage', title: tr('Capacitor setup') },
    },
    ...integrationRoutes,
    {
      path: '/getting-started/i18n',
      component: page('I18nPage'),
      meta: { page: 'I18nPage', title: tr('Internationalization (i18n)') },
    },
    {
      path: '/getting-started/rtl',
      component: page('RtlPage'),
      meta: { page: 'RtlPage', title: tr('Right to left (RTL)') },
    },
    {
      path: '/getting-started/create',
      component: page('CreatePage'),
      meta: { page: 'CreatePage', title: tr('Create a project') },
    },
    {
      path: '/community',
      component: page('CommunityPage'),
      meta: { page: 'CommunityPage', title: tr('Community') },
    },
    {
      path: '/getting-started/testing',
      component: page('TestingPage'),
      meta: { page: 'TestingPage', title: tr('Testing') },
    },
    {
      path: '/getting-started/plugins',
      component: page('PluginsPage'),
      meta: { page: 'PluginsPage', title: tr('Plugins') },
    },
    {
      path: '/getting-started/ai',
      component: page('AiPage'),
      meta: { page: 'AiPage', title: tr('AI agents') },
    },
    {
      path: '/components/buttons',
      component: page('ButtonsPage'),
      meta: { page: 'ButtonsPage', title: `${tr('Buttons')} · ${tr('Material 3 Vue components')}` },
    },
    {
      path: '/components/inputs',
      component: page('InputsPage'),
      meta: { page: 'InputsPage', title: `${tr('Inputs')} · ${tr('Material 3 Vue components')}` },
    },
    {
      path: '/components/feedback',
      component: page('FeedbackPage'),
      meta: { page: 'FeedbackPage', title: `${tr('Feedback')} · ${tr('Material 3 Vue components')}` },
    },
    {
      path: '/components/data-display',
      component: page('DataDisplayPage'),
      meta: { page: 'DataDisplayPage', title: `${tr('Data Display')} · ${tr('Material 3 Vue components')}` },
    },
    {
      path: '/components/navigation',
      component: page('NavigationPage'),
      meta: { page: 'NavigationPage', title: `${tr('Navigation')} · ${tr('Material 3 Vue components')}` },
    },
    {
      path: '/components/layout',
      component: page('LayoutPage'),
      meta: { page: 'LayoutPage', title: `${tr('Layout')} · ${tr('Material 3 Vue components')}` },
    },
    {
      path: '/components/overlays',
      component: page('OverlaysPage'),
      meta: { page: 'OverlaysPage', title: `${tr('Overlays')} · ${tr('Material 3 Vue components')}` },
    },
    {
      path: '/components/tables',
      component: page('TablesPage'),
      meta: { page: 'TablesPage', title: `${tr('Tables')} · ${tr('Material 3 Vue components')}` },
    },
    {
      path: '/components/utility',
      component: page('UtilityPage'),
      meta: { page: 'UtilityPage', title: `${tr('Utility')} · ${tr('Material 3 Vue components')}` },
    },
    {
      path: '/components/editors',
      component: page('EditorsPage'),
      meta: { page: 'EditorsPage', title: `${tr('Editors & Viewers')} · ${tr('Material 3 Vue components')}` },
    },
    {
      path: '/components/advanced',
      component: page('AdvancedPage'),
      meta: { page: 'AdvancedPage', title: `${tr('Advanced')} · ${tr('Material 3 Vue components')}` },
    },
    {
      path: '/components/map',
      component: page('MapPage'),
      meta: { page: 'MapPage', title: `${tr('Map')} · ${tr('Material 3 Vue components')}` },
    },
    {
      path: '/components/media',
      component: page('MediaPage'),
      meta: { page: 'MediaPage', title: `${tr('Media')} · ${tr('Material 3 Vue components')}` },
    },
    {
      path: '/components/pdf',
      component: page('PdfPage'),
      meta: { page: 'PdfPage', title: `${tr('PDF')} · ${tr('Material 3 Vue components')}` },
    },
    {
      path: '/components/flow',
      component: page('FlowPage'),
      meta: { page: 'FlowPage', title: `${tr('Flow')} · ${tr('Material 3 Vue components')}` },
    },
    {
      path: '/components/gantt',
      component: page('GanttPage'),
      meta: { page: 'GanttPage', title: `${tr('Gantt')} · ${tr('Material 3 Vue components')}` },
    },
    {
      path: '/components/commerce',
      component: page('CommercePage'),
      meta: { page: 'CommercePage', title: `${tr('Commerce')} · ${tr('Material 3 Vue components')}` },
    },
    {
      path: '/components/floorplan',
      component: page('FloorPlanPage'),
      meta: { page: 'FloorPlanPage', title: `${tr('Floor plan')} · ${tr('Material 3 Vue components')}` },
    },
    {
      path: '/components/games',
      component: page('GamesPage'),
      meta: { page: 'GamesPage', title: `${tr('Games')} · ${tr('Material 3 Vue components')}` },
    },
    {
      path: '/components/draw',
      component: page('DrawPage'),
      meta: { page: 'DrawPage', title: `${tr('Drawing')} · ${tr('Material 3 Vue components')}` },
    },
    {
      path: '/components/math',
      component: page('MathPage'),
      meta: { page: 'MathPage', title: `${tr('Math')} · ${tr('Material 3 Vue components')}` },
    },
    {
      path: '/components/education',
      component: page('EducationPage'),
      meta: { page: 'EducationPage', title: `${tr('Education')} · ${tr('Material 3 Vue components')}` },
    },
    {
      path: '/components/ai',
      component: page('AiChatPage'),
      meta: { page: 'AiChatPage', title: `${tr('AI chat')} · ${tr('Material 3 Vue components')}` },
    },
    {
      path: '/components/devtools',
      component: page('DevToolsPage'),
      meta: { page: 'DevToolsPage', title: `${tr('DevTools')} · ${tr('Material 3 Vue components')}` },
    },
    {
      path: '/examples',
      component: page('ExamplesPage'),
      meta: { page: 'ExamplesPage', title: tr('Examples') },
    },
    // Example apps render full screen, outside the docs layout (App.vue checks meta.fullscreen).
    ...examples.map((e): RouteRecordRaw => ({
      path: `/examples/${e.id}`,
      component: e.component,
      meta: { fullscreen: true, title: `${e.title} example` },
    })),
    {
      path: '/styles/palettes',
      component: page('PalettesPage'),
      meta: { page: 'PalettesPage', title: tr('Color Palettes') },
    },
    {
      path: '/styles/colors',
      component: page('ColorsPage'),
      meta: { page: 'ColorsPage', title: tr('Colors') },
    },
    {
      path: '/styles/typography',
      component: page('TypographyPage'),
      meta: { page: 'TypographyPage', title: tr('Typography') },
    },
    {
      path: '/styles/shapes',
      component: page('ShapesPage'),
      meta: { page: 'ShapesPage', title: tr('Shapes') },
    },
    {
      path: '/styles/spacing',
      component: page('SpacingPage'),
      meta: { page: 'SpacingPage', title: tr('Spacing') },
    },
    {
      path: '/styles/motion',
      component: page('MotionPage'),
      meta: { page: 'MotionPage', title: tr('Motion') },
    },
    {
      path: '/styles/palette-builder',
      component: page('PaletteBuilderPage'),
      meta: { page: 'PaletteBuilderPage', title: tr('Palette Builder') },
    },
    {
      path: '/changelog',
      component: page('ChangelogPage'),
      meta: { page: 'ChangelogPage', title: tr('Changelog') },
    },
    {
      path: '/about',
      component: page('AboutPage'),
      meta: { page: 'AboutPage', title: tr('About') },
    },
  ],
})

// Target pages are lazy-loaded chunks, some with 100+ demo blocks to render —
// a single fixed-delay check (as this used to be) gives up before the anchor
// exists on a cold chunk load, so poll for it instead.
// Same titles as the per-route HTML written by scripts/prerender-meta.mjs (from scripts/routes.mjs).
router.afterEach((to) => {
  pageTranslated.value = isTranslated(String(to.meta.page))
  document.title = to.meta.title ? `${to.meta.title} — M3UI Vue` : tr('M3UI Vue — Material Design 3 components for Vue 3 + Tailwind')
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
