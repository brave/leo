const { existsSync, readFileSync } = require('fs')
const path = require('path')

describe('gen-svelte-bindings', () => {
  it('re-exports each component from its packaged file', () => {
    // alertCenter lives in a folder with a different name (alert/), so this
    // also checks the generated path isn't just <name>/<name>.svelte.
    const expectComponents = {
      'button': 'components/button/button.svelte',
      'alertCenter': 'components/alert/alertCenter.svelte'
    }

    for (const [name, componentPath] of Object.entries(expectComponents)) {
      const binding = readFileSync(`./svelte/${name}.js`, 'utf-8')
      expect(binding).toContain(`export { default } from './${componentPath}'`)
      expect(existsSync(path.join('./svelte', componentPath))).toBe(true)

      // TypeScript reads the `.d.ts` beside the `.js`, which re-exports the
      // same path. tsc resolves it to the generated `<name>.svelte.d.ts`.
      const typeDef = readFileSync(`./svelte/${name}.d.ts`, 'utf-8')
      expect(typeDef).toContain(`export { default } from './${componentPath}'`)
      expect(existsSync(path.join('./svelte', `${componentPath}.d.ts`))).toBe(
        true
      )
    }
  })
})
