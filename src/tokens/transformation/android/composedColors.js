import { mkdirSync, rmSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { getTokenName } from './colorName'
import { needsColorSelector } from './colorSelector'

const outputDirectories = ['color', 'color-night']

// Tokens are exported wholesale, so most of them go unreferenced in any given
// consumer. `tools:ignore="UnusedResources"` keeps Android lint quiet about
// that, matching what the `<color>` entries in `values*/colors.xml` do.
const selector = (color, alpha) => `<?xml version="1.0" encoding="utf-8"?>
<selector xmlns:android="http://schemas.android.com/apk/res/android"
    xmlns:tools="http://schemas.android.com/tools"
    tools:ignore="UnusedResources">
  <item android:color="${color}" android:alpha="${alpha}" />
</selector>
`

// A ColorStateList's filename is its resource name, so every composed color
// needs a file of its own. `color/` and `color-night/` hold the same names, so
// dedupe across themes.
export const composedColorFileNames = (dictionary) =>
  [
    ...new Set(
      dictionary.allTokens
        .filter(needsColorSelector)
        .map((token) => `${token.name}.xml`)
    )
  ].sort()

const clearOutputDirectories = (config) => {
  for (const directory of outputDirectories) {
    rmSync(path.join(config.buildPath, directory), {
      recursive: true,
      force: true
    })
  }
}

export default {
  do(dictionary, config) {
    clearOutputDirectories(config)

    const composedColors = dictionary.allTokens.filter(needsColorSelector)

    for (const token of composedColors) {
      const directory = token.path.includes('dark') ? 'color-night' : 'color'
      mkdirSync(path.join(config.buildPath, directory), { recursive: true })

      writeFileSync(
        path.join(config.buildPath, directory, `${token.name}.xml`),
        selector(
          `@color/${getTokenName(token.referencedVariable)}`,
          token.opacity
        )
      )
    }
  },

  undo(dictionary, config) {
    clearOutputDirectories(config)
  }
}
