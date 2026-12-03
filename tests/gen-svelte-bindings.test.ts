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

      // The types point at `<name>.svelte.js` so TypeScript resolves the
      // generated `<name>.svelte.d.ts`.
      const typeDef = readFileSync(`./svelte/${name}.d.ts`, 'utf-8')
      expect(typeDef).toContain(
        `export { default } from './${componentPath}.js'`
      )
      expect(existsSync(path.join('./svelte', `${componentPath}.d.ts`))).toBe(
        true
      )
    }
  })

  it('adds a construct signature Astro can check to each component', () => {
    const types = readFileSync(
      './svelte/components/button/button.svelte.d.ts',
      'utf-8'
    )
    expect(types).toContain('declare const Button__Svelte: ')
    expect(types).toContain(
      "new (props: Button__AstroProps<import('svelte').ComponentProps<typeof Button__Svelte>>): any;"
    )
    // The instance type still comes from svelte-package's declaration.
    expect(types).toMatch(
      /^type Button<.*= InstanceType<typeof Button__Svelte</m
    )
  })
})
