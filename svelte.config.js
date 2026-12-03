import themePlugin from './src/postcss/theme.js'
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte'

const IGNORE_WARNINGS = [
  'a11y-no-static-element-interactions',
  'a11y-click-events-have-key-events'
]

export const onwarn = (warning, handler) => {
  if (IGNORE_WARNINGS.includes(warning.code)) return
  handler(warning)
}

// Note: This is the default Svelte config, used by Storybook and by
// svelte-package (`pnpm run package-svelte`). The WebComponents compile in
// rollup.config.js is slightly different.
export default {
  extensions: ['.svelte'],
  // Scripts aren't preprocessed: Svelte 5 compiles TypeScript itself, so the
  // published `.svelte` files keep their types for consumers' tools.
  preprocess: vitePreprocess({
    postcss: {
      plugins: [
        themePlugin({
          wrapSelector: (selector) => `:global(${selector})`
        })
      ]
    }
  }),
  kit: {
    alias: {
      '@brave/nala/*': './*'
    }
  },
  onwarn
}
