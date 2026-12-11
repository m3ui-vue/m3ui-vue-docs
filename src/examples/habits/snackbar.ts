import type { InjectionKey } from 'vue'
import type { ScaffoldSnackbarOptions, ScaffoldSnackbarResult } from '@m3ui-vue/m3ui-vue'

/** The scaffold's snackbar, provided by HabitsExample to the views */
export const SNACKBAR: InjectionKey<(message: string, options?: ScaffoldSnackbarOptions) => Promise<ScaffoldSnackbarResult>> = Symbol('pulse-snackbar')
