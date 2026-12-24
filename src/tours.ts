// The site's own tours, shown by the MTourHost in App.vue: the demos of MTour, useTour and MTourChecklist start them.
import { defineTour } from '@m3ui-vue/m3ui-vue'

defineTour({
  id: 'docs-pages',
  title: 'Across pages',
  steps: [
    { route: '/components/utility/mtour', target: '@pages-start', title: 'It starts here', content: 'Next goes to another page.' },
    { route: '/composables/usetour', target: '@page-title', title: 'Another page', content: 'The tour went there and waited for this title.' },
    { route: '/components/utility/mtourchecklist', target: '@page-title', title: 'And one more', content: 'Previous goes back through the pages too.' },
    { target: '@docs-search', title: 'No route', content: 'A step without one shows wherever you are.' },
  ],
})

defineTour({
  id: 'docs-search',
  title: 'Find a component',
  mode: 'tutorial',
  steps: [
    { target: '@docs-search', title: 'Open the search', content: 'Every component, composable and page is in it.', advanceOn: 'click', hint: 'Click the pill at the top.' },
    { title: 'That is it', content: 'Type a name and press Enter.', placement: 'bottom' },
  ],
})
