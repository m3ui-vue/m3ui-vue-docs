// Compiles the docs' prose to translation lookups (see transform.mjs). Runs before @vitejs/plugin-vue.
import { fileOptions, root } from './files.mjs'
import { transformSource } from './transform.mjs'

export default function docsI18n() {
  return {
    name: 'docs-i18n',
    enforce: 'pre',
    transform(source, id) {
      if (id.includes('?') || !id.startsWith(root)) return
      const options = fileOptions(id.slice(root.length))
      if (!options) return
      const { code, map } = transformSource(source, options)
      return code ? { code, map: map() } : undefined
    },
  }
}
