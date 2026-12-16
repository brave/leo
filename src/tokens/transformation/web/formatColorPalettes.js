import fileHeader from './fileHeader'

/**
 * Lists the colour palettes (e.g. `neutral`, `red`, `private-window`): the
 * groups of themed colours whose children are numbered steps. Each palette
 * maps to the `--leo-color-<palette>-<step>` CSS variables, so components
 * which accept a palette name (like Label) stay in sync with the tokens.
 */
export default function formatColorPalettes({ dictionary, file }) {
  const palettes = new Set()

  for (const token of dictionary.allTokens) {
    const [category, theme, , step] = token.path
    if (
      token.type !== 'color' ||
      category !== 'color' ||
      theme !== 'light' ||
      token.path.length !== 4 ||
      !/^\d+$/.test(step)
    ) {
      continue
    }

    // Use the CSS name so the palette matches the CSS variables exactly, i.e.
    // `color-light-private-window-10` => `private-window`.
    palettes.add(
      token.name
        .replace(/^color-light-/, '')
        .replace(new RegExp(`-${step}$`), '')
    )
  }

  return (
    fileHeader({ file }) +
    `export const colorPalettes = ${JSON.stringify(
      [...palettes],
      null,
      2
    )} as const\n\n` +
    `export type ColorPalette = (typeof colorPalettes)[number]\n`
  )
}
