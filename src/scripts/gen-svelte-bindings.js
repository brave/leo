import fs from 'fs/promises'
import path from 'path'
import { componentDetails, getSvelteFiles, isModuleMain } from './common.js'

// svelte-package copies ./src to ./svelte, so a component at
// ./src/components/button/button.svelte is published at
// ./svelte/components/button/button.svelte. For each component we write
// ./svelte/button.js and ./svelte/button.d.ts, which re-export it, so Svelte
// consumers can import `@brave/nala/svelte/button`, the same path shape as
// `@brave/nala/react/button`.
const SVELTE_BINDINGS_DIRECTORY = './svelte'

const getSvelteFileContents = (componentPath) => {
  const binding = `
export { default } from '${componentPath}'
export * from '${componentPath}'
`.trimStart()

  // TypeScript reads `<name>.d.ts` rather than `<name>.js`, so the types need
  // their own file, though it re-exports the same `.svelte` path. tsc and
  // svelte-check resolve that path to the generated `<name>.svelte.d.ts`.
  // Tools with their own Svelte support, such as the Astro language server,
  // read the `.svelte` file itself.
  const typeDef = binding

  return [binding, typeDef]
}

const createSvelteBindings = async (rootDir) => {
  const createdFrom = new Map()

  for await (const sveltePath of getSvelteFiles(
    rootDir,
    /*includeDts=*/ false
  )) {
    const { fileNameWithoutExtension } = componentDetails(sveltePath)
    const relativePath = path
      .relative(rootDir, sveltePath)
      .split(path.sep)
      .join('/')

    // Components are flattened into one folder, so two with the same file name
    // would overwrite each other.
    if (createdFrom.has(fileNameWithoutExtension)) {
      throw new Error(
        `${relativePath} and ${createdFrom.get(fileNameWithoutExtension)} would both be published as svelte/${fileNameWithoutExtension}.js`
      )
    }
    createdFrom.set(fileNameWithoutExtension, relativePath)

    console.log(`Creating Svelte entry point for ${sveltePath}`)
    const [binding, typeDef] = getSvelteFileContents(
      `./components/${relativePath}`
    )
    await fs.writeFile(
      path.join(SVELTE_BINDINGS_DIRECTORY, `${fileNameWithoutExtension}.js`),
      binding
    )
    await fs.writeFile(
      path.join(SVELTE_BINDINGS_DIRECTORY, `${fileNameWithoutExtension}.d.ts`),
      typeDef
    )
  }
}

export default createSvelteBindings

// Check if this module is being run directly
if (isModuleMain(import.meta.url)) {
  createSvelteBindings('./src/components')
}
