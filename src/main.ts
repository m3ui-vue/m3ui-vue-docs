import './assets/main.css'
import 'katex/dist/katex.min.css'

import { createApp } from 'vue'
import { createM3UI } from '@m3ui-vue/m3ui-vue'
import { setPdfWorker } from '@m3ui-vue/m3ui-vue/pdf'
import pdfWorker from 'pdfjs-dist/build/pdf.worker.min.mjs?url'
import { setMapWorker } from '@m3ui-vue/m3ui-vue/map'
import mapWorker from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url'
import App from './App.vue'
import router from './router'
import { siteLocale } from './composables/useSiteLocale'
import './composables/useSiteFont' // applies the saved font before mount
import './composables/useSiteDirection' // applies the saved reading direction before mount
import { siteMotionScheme } from '@/composables/useSiteMotion'

const app = createApp(App)
app.use(router)
// pdf.js parses documents in this worker (MPdfViewer, usePdf)
setPdfWorker(pdfWorker)
// maplibre-gl 6 runs its worker from its own file, which a bundler has to be told about (MMap)
setMapWorker(mapWorker)
// 2.0.0 is the Expressive release: the site wears Compose's expressive color scheme and the bouncier motion scheme
app.use(createM3UI({ locale: siteLocale, themeColor: 'surface', colorScheme: 'expressive', motionScheme: siteMotionScheme.value }))
app.mount('#app')
