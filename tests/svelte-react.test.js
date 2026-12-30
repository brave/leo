const { readFileSync } = require('fs')
const path = require('path')
const React = require('react')
const ts = require('typescript')

function createMockHostElement() {
  const attributes = new Map()
  return {
    get slot() {
      return attributes.get('slot') ?? ''
    },
    set slot(value) {
      attributes.set('slot', String(value))
    },
    getAttribute(name) {
      return attributes.has(name) ? attributes.get(name) : null
    },
    hasAttribute(name) {
      return attributes.has(name)
    },
    removeAttribute(name) {
      attributes.delete(name)
    }
  }
}

function loadSvelteReactWrapper(layoutEffects) {
  const filePath = path.resolve(__dirname, '../src/components/svelte-react.ts')
  const source = readFileSync(filePath, 'utf-8')
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022
    }
  })

  let currentRefs = null
  let currentRefIndex = null

  const reactMock = {
    ...React,
    forwardRef: (render) => {
      const refs = []
      return (...args) => {
        let refIndex = 0
        currentRefs = refs
        currentRefIndex = () => refIndex++
        try {
          return render(...args)
        } finally {
          currentRefs = null
          currentRefIndex = null
        }
      }
    },
    useRef: (initial) => {
      if (!currentRefs) return { current: initial }
      const idx = currentRefIndex()
      if (!(idx in currentRefs)) {
        currentRefs[idx] = { current: initial }
      }
      return currentRefs[idx]
    },
    useState: (initial) => [initial, jest.fn()],
    useCallback: (fn) => fn,
    useEffect: jest.fn(),
    useLayoutEffect: (fn) => {
      layoutEffects.push(fn)
    }
  }

  const exports = {}
  const fn = new Function('require', 'exports', outputText)
  fn((id) => {
    if (id === 'react') return reactMock
    return require(id)
  }, exports)

  return exports.default
}

describe('SvelteWebComponentToReact', () => {
  it('forwards slot prop through createElement so it is set before mount', () => {
    const layoutEffects = []
    const SvelteWebComponentToReact = loadSvelteReactWrapper(layoutEffects)
    const Icon = SvelteWebComponentToReact('leo-icon', {})

    const element = Icon(
      { name: 'check', slot: 'icon-before', 'data-testid': 'my-icon' },
      null
    )

    expect(element.type).toBe('leo-icon')
    expect(element.props.slot).toBe('icon-before')
    expect(element.props['data-testid']).toBe('my-icon')
  })

  it('normalizes null slot to undefined in createElement', () => {
    const layoutEffects = []
    const SvelteWebComponentToReact = loadSvelteReactWrapper(layoutEffects)
    const Icon = SvelteWebComponentToReact('leo-icon', {})

    const element = Icon({ name: 'check', slot: null }, null)

    expect(element.props.slot).toBeUndefined()
  })

  it('does not leave a slot attribute on the DOM element when slot is omitted or undefined', () => {
    const layoutEffects = []
    const SvelteWebComponentToReact = loadSvelteReactWrapper(layoutEffects)
    const Icon = SvelteWebComponentToReact('leo-icon', {})

    const element = Icon({ name: 'check', slot: undefined }, null)
    expect(element.props.slot).toBeUndefined()

    const host = createMockHostElement()
    element.props.ref(host)
    for (const effect of layoutEffects) effect()

    expect(host.name).toBe('check')
    expect(host.hasAttribute('slot')).toBe(false)
  })

  it('removes the slot attribute in useLayoutEffect when slot is cleared after having a value', () => {
    const layoutEffects = []
    const SvelteWebComponentToReact = loadSvelteReactWrapper(layoutEffects)
    const Icon = SvelteWebComponentToReact('leo-icon', {})

    const host = createMockHostElement()

    // Initial render with a slot
    const first = Icon({ name: 'check', slot: 'icon-before' }, null)
    host.slot = first.props.slot
    first.props.ref(host)
    for (const effect of layoutEffects.splice(0)) effect()
    expect(host.getAttribute('slot')).toBe('icon-before')

    // Re-render removing slot: in React 19, setValueForPropertyOnCustomComponent
    // assigns el.slot = undefined, leaving slot="undefined" in the DOM.
    const second = Icon({ name: 'check' }, null)
    host.slot = second.props.slot
    expect(host.getAttribute('slot')).toBe('undefined')
    second.props.ref(host)
    for (const effect of layoutEffects.splice(0)) effect()
    expect(host.hasAttribute('slot')).toBe(false)

    // Re-render setting slot to null after having a value
    host.slot = 'icon-after'
    const third = Icon({ name: 'check', slot: null }, null)
    host.slot = third.props.slot
    third.props.ref(host)
    for (const effect of layoutEffects.splice(0)) effect()
    expect(host.hasAttribute('slot')).toBe(false)
  })

  it('preserves an imperatively set slot attribute when no slot prop is passed', () => {
    const layoutEffects = []
    const SvelteWebComponentToReact = loadSvelteReactWrapper(layoutEffects)
    const Icon = SvelteWebComponentToReact('leo-icon', {})

    const host = createMockHostElement()
    host.slot = 'imperative-slot'

    const first = Icon({ name: 'check' }, null)
    first.props.ref(host)
    for (const effect of layoutEffects.splice(0)) effect()
    expect(host.getAttribute('slot')).toBe('imperative-slot')

    const second = Icon({ name: 'close' }, null)
    second.props.ref(host)
    for (const effect of layoutEffects.splice(0)) effect()
    expect(host.getAttribute('slot')).toBe('imperative-slot')
  })
})
