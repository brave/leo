import fs from 'fs/promises'
import path from 'path'
import { componentDetails, getSvelteFiles, isModuleMain } from './common.js'

// svelte-package copies ./src to ./svelte, so a component at
// ./src/components/button/button.svelte is published at
// ./svelte/components/button/button.svelte. For each component we write
// ./svelte/button.js and ./svelte/button.d.ts, which re-export it, so Svelte
// consumers can import `@brave/nala/svelte/button`, the same path shape as
// `@brave/nala/react/button`. It also adds a signature to each component's
// generated types so Astro can check its props (see `addAstroSignature`).
const SVELTE_BINDINGS_DIRECTORY = './svelte'

const getSvelteFileContents = (componentPath) => {
  const binding = `
export { default } from '${componentPath}'
export * from '${componentPath}'
`.trimStart()

  // The types re-export from `<name>.svelte.js`, which doesn't exist, rather
  // than from `<name>.svelte`. TypeScript swaps the `.js` for `.d.ts`, so every
  // tool reads the generated `<name>.svelte.d.ts`. Tools with their own Svelte
  // support, such as Astro's checker, would otherwise read the `.svelte` file,
  // whose TypeScript svelte-package strips.
  const typeDef = `
export { default } from '${componentPath}.js'
export * from '${componentPath}.js'
`.trimStart()

  return [binding, typeDef]
}

// svelte-package declares each component in `<name>.svelte.d.ts` with a
// construct signature, `new (options: { target, props })`, and a call
// signature. Astro checks a component's attributes against the first parameter
// of its construct signatures, so it rejects valid props. This renames that
// declaration to `<Name>__Svelte` and declares the component again with an
// extra construct signature that takes the props directly. Svelte instantiates
// components through the original signatures, so it's unaffected. In the extra
// signature, `children` accepts anything, because Astro passes slot content as
// children while some props (such as Dialog's HTML attributes) type `children`
// as a Svelte snippet. Generic components (such as button) have their type
// parameters replaced by their constraints.
const addAstroSignature = async (typesPath) => {
  let types = await fs.readFile(typesPath, 'utf-8')
  const name = types.match(/^export default (\w+);$/m)?.[1]
  const original = `${name}__Svelte`
  if (types.includes(original)) return

  const declaration = new RegExp(`^declare const ${name}: `, 'm')
  const typeAlias = new RegExp(`^type ${name}\\b`, 'm')
  if (!name || !declaration.test(types) || !typeAlias.test(types)) {
    throw new Error(
      `${typesPath} isn't in the shape gen-svelte-bindings.js expects from svelte-package`
    )
  }

  types = types
    .replace(declaration, `declare const ${original}: `)
    // Keeps the instance type, `type Label = InstanceType<typeof Label>`, on
    // the original declaration.
    .replace(
      new RegExp(`^(type ${name}\\b.*= InstanceType<typeof )${name}\\b`, 'm'),
      `$1${original}`
    )
    .replace(
      typeAlias,
      `declare const ${name}: {
    new (props: ${name}__AstroProps<import('svelte').ComponentProps<typeof ${original}>>): any;
} & typeof ${original};
type ${name}__AstroProps<Props> = { [K in keyof Props]: K extends 'children' ? any : Props[K] };
$&`
    )
  await fs.writeFile(typesPath, types)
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
    await addAstroSignature(
      path.join(SVELTE_BINDINGS_DIRECTORY, 'components', `${relativePath}.d.ts`)
    )
  }
}

export default createSvelteBindings

// Check if this module is being run directly
if (isModuleMain(import.meta.url)) {
  createSvelteBindings('./src/components')
}
