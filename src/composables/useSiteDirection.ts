import { ref } from 'vue'
import { lang } from '@/i18n'

/*
 * Docs-only: the site's reading direction, for trying every component right to left. It sets `dir` on <html>,
 * the same thing an app in Arabic or Hebrew does, so teleported menus, dialogs and drawers see it too. The Arabic pages
 * start right to left and the others left to right, however the visitor got there; a change is saved across visits,
 * the Arabic pages' apart from the rest.
 */
export type SiteDirection = 'ltr' | 'rtl'

const STORAGE_KEY = lang === 'ar' ? 'm3ui-docs-dir-ar' : 'm3ui-docs-dir'
const DEFAULT: SiteDirection = lang === 'ar' ? 'rtl' : 'ltr'

function initial(): SiteDirection {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    // Before Arabic had its own pages, picking it saved 'rtl' for the whole site
    const fromArabic = lang !== 'ar' && localStorage.getItem('m3ui-docs-locale') === 'ar'
    if ((saved === 'rtl' && !fromArabic) || saved === 'ltr') return saved
  } catch { /* localStorage unavailable */ }
  return DEFAULT
}

export const siteDirection = ref<SiteDirection>(initial())

function apply() {
  if (typeof document === 'undefined') return
  if (siteDirection.value === 'rtl') document.documentElement.setAttribute('dir', 'rtl')
  else if (DEFAULT === 'rtl') document.documentElement.setAttribute('dir', 'ltr')
  else document.documentElement.removeAttribute('dir')
}
apply()

export function setSiteDirection(dir: SiteDirection) {
  siteDirection.value = dir
  apply()
  try { localStorage.setItem(STORAGE_KEY, dir) } catch { /* localStorage unavailable */ }
}

export function toggleSiteDirection() {
  setSiteDirection(siteDirection.value === 'rtl' ? 'ltr' : 'rtl')
}
