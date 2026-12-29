import { ref } from 'vue'
import { esLocale, frLocale, ptLocale, deLocale, jaLocale, zhLocale, koLocale, arLocale, plLocale } from '@m3ui-vue/m3ui-vue/locales'
import type { M3Locale } from '@m3ui-vue/m3ui-vue'
import { setSiteDirection } from './useSiteDirection'
import { lang, siteLanguages } from '@/i18n'

export interface LocaleOption {
  id: string
  label: string
  locale: Partial<M3Locale>
}

/** Whether a language translates the whole site, not only the components */
export const translatesSite = (id: string) => hasPages(id)

export const localeOptions: LocaleOption[] = [
  { id: 'en', label: 'English', locale: {} },
  { id: 'es', label: 'Español', locale: esLocale },
  { id: 'fr', label: 'Français', locale: frLocale },
  { id: 'pt', label: 'Português', locale: ptLocale },
  { id: 'de', label: 'Deutsch', locale: deLocale },
  { id: 'ja', label: '日本語', locale: jaLocale },
  { id: 'zh', label: '中文', locale: zhLocale },
  { id: 'ko', label: '한국어', locale: koLocale },
  { id: 'ar', label: 'العربية', locale: arLocale },
  { id: 'pl', label: 'Polski', locale: plLocale },
]

const STORAGE_KEY = 'm3ui-docs-locale'

/** Languages with their own pages (/es/…); the others only change the components' text */
const hasPages = (id: string) => id === 'en' || siteLanguages.some((l) => l.id === id)

function initialOption(): LocaleOption {
  // The URL's language wins; a saved one counts on the English pages, for the languages that have no pages
  if (lang !== 'en') return localeOptions.find((l) => l.id === lang)!
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    const found = localeOptions.find(l => l.id === saved)
    if (found && !hasPages(found.id)) return found
  } catch { /* localStorage unavailable */ }
  return localeOptions[0]!
}

const initial = initialOption()

/** Which locale id is active — read this for highlighting the current choice in a picker UI. */
export const activeLocaleId = ref(initial.id)

/**
 * The actual M3Locale override passed to createM3UI({ locale }) — a ref so switching it live
 * reactively updates every component using useLocale() across the site, the same way
 * useColorPalette's palette switch works.
 */
export const siteLocale = ref<Partial<M3Locale>>(initial.locale)

export function setSiteLocale(id: string) {
  const option = localeOptions.find(l => l.id === id)
  if (!option) return
  if (hasPages(id) ? id !== lang : lang !== 'en') {
    // Another language is another URL: the same page there (it sets its own reading direction)
    try { localStorage.setItem(STORAGE_KEY, id) } catch { /* localStorage unavailable */ }
    const path = lang === 'en' ? location.pathname : location.pathname.slice(lang.length + 1) || '/'
    location.assign(`${hasPages(id) && id !== 'en' ? `/${id}` : ''}${path}${location.search}${location.hash}`)
    return
  }
  // Arabic reads right to left: switching to it (or away from it) flips the page too
  if (option.id === 'ar') setSiteDirection('rtl')
  else if (activeLocaleId.value === 'ar') setSiteDirection('ltr')
  activeLocaleId.value = option.id
  siteLocale.value = option.locale
  try { localStorage.setItem(STORAGE_KEY, option.id) } catch { /* localStorage unavailable */ }
}
