const fs = require('fs')

describe('color palettes', () => {
  const css = fs.readFileSync('./tokens/css/variables.css', 'utf-8')

  // Unfortunately because the palettes file is an ESModule we can't just
  // import it here.
  const source = fs.readFileSync('./tokens/css/colorPalettes.ts', 'utf-8')
  const palettes = [
    ...source.match(/colorPalettes = (\[[^\]]*\])/)[1].matchAll(/"(.*?)"/g)
  ].map((match) => match[1])

  it('finds palettes in the tokens', () => {
    expect(palettes).toEqual(expect.arrayContaining(['neutral', 'primary']))
  })

  // These are the steps the Label component uses.
  for (const palette of palettes) {
    for (const step of [10, 40, 50, 60]) {
      const variable = `--leo-color-${palette}-${step}`
      it(`${variable} is a real CSS variable in variables.css`, () => {
        expect(css.includes(` ${variable}:`)).toBe(true)
      })
    }
  }
})
