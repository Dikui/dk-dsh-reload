/**
 * Loads the client half the way the shell does — through `__ModuleLoader__` —
 * with a minimal React shim, and inspects what it registers and renders.
 *
 * No browser and no DOM: `createElement` records a tree, function components are
 * called directly, and the few hooks the module uses return inert values. That
 * is enough to pin the registration (slot, id, order, label, locale), the
 * button's two widths, and the panel's contents.
 */
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import vm from 'node:vm'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const source = await readFile(path.join(root, 'client.js'), 'utf8')

/** A React stand-in: enough shape for the module, none of the scheduling. */
function createReact() {
  const state = { queue: [] }
  return {
    state,
    React: {
      Fragment: 'fragment',
      createElement(type, props, ...children) {
        const merged = { ...(props ?? {}) }
        if (children.length === 1) merged.children = children[0]
        else if (children.length > 1) merged.children = children
        return { type, props: merged, isElement: true }
      },
      useState(initial) {
        return [state.queue.length > 0 ? state.queue.shift() : initial, () => {}]
      },
      useRef(initial) {
        return { current: initial ?? null }
      },
      useEffect() {},
      useCallback(effect) {
        return effect
      },
    },
  }
}

/** Call function components, keep host elements and text, drop the rest. */
function render(node) {
  if (node === null || node === undefined || typeof node === 'boolean') return null
  if (typeof node === 'string' || typeof node === 'number') return node
  if (Array.isArray(node)) return node.map(render).filter(item => item !== null)
  if (typeof node === 'function') return render(node({}))
  const { type, props } = node
  if (typeof type === 'function') return render(type(props))
  return { type: typeof type === 'string' ? type : 'fragment', props, children: render(props?.children) }
}

function text(node) {
  if (node === null || node === undefined) return ''
  if (typeof node === 'string' || typeof node === 'number') return String(node)
  if (Array.isArray(node)) return node.map(text).join('')
  return text(node.children)
}

function find(node, predicate) {
  if (node === null || node === undefined) return null
  if (Array.isArray(node)) {
    for (const child of node) {
      const hit = find(child, predicate)
      if (hit !== null) return hit
    }
    return null
  }
  if (predicate(node)) return node
  return find(node.children, predicate)
}

function findAll(node, predicate, found = []) {
  if (node === null || node === undefined) return found
  if (Array.isArray(node)) {
    for (const child of node) findAll(child, predicate, found)
    return found
  }
  if (predicate(node)) found.push(node)
  findAll(node.children, predicate, found)
  return found
}

/** Evaluate client.js against stub globals and return the loaded module config. */
function loadModule() {
  const { React, state } = createReact()
  const appended = []
  const context = {
    window: { __ModuleLoader__: { load: config => { context.loaded = config } } },
    document: {
      head: { appendChild: element => appended.push(element) },
      createElement: () => ({ dataset: {}, textContent: '', remove() {} }),
    },
    console,
  }
  context.loaded = null
  vm.runInNewContext(source, context, { filename: 'client.js' })

  const factory = context.loaded.factory
  const module = factory(spec => {
    if (spec === 'react') return React
    throw new Error(`unexpected require(${spec})`)
  })
  return { id: context.loaded.id, module, state, appended, React }
}

function applyTo(ctx) {
  const { id, module, state, appended } = loadModule()
  module.apply(ctx)
  return { id, module, state, appended }
}

/** Collect the registration this module makes, plus the effects it ran. */
function mount() {
  const registrations = []
  const translations = new Map()
  const effects = []
  const ctx = {
    effect(register, label) {
      effects.push(label)
      return register()
    },
    locale: {
      register(namespace, messages) {
        translations.set(namespace, messages)
      },
      bind(namespace) {
        return key => translations.get(namespace)?.en?.[key] ?? key
      },
    },
    slots: {
      inject(owner, factory) {
        // The real slot service runs the factory and keeps its disposer.
        return factory()
      },
      register(definition, component) {
        registrations.push({ definition, component })
        return () => {}
      },
    },
  }
  const loaded = applyTo(ctx)
  assert.equal(registrations.length, 1, 'the module registers exactly one slot entry')
  return { ...loaded, effects, registration: registrations[0] }
}

test('loads under the bundle package name and needs only react', () => {
  const { id, module } = loadModule()
  assert.equal(id, 'dk-dsh-reload')
  assert.deepEqual([...module.inject].sort(), ['locale', 'slots'])
  assert.equal(typeof module.apply, 'function')
})

test('registers one entry in the sidebar foot, above settings', () => {
  const { registration, effects } = mount()
  const { definition } = registration
  assert.equal(definition.name, 'sidebar.footer.action')
  assert.equal(definition.id, 'dk-dsh-reload-action')
  assert.equal(definition.order, 10)
  assert.equal(definition.locale, 'dk-dsh-reload.client')
  assert.equal(definition.label, 'Reload button')
  assert.deepEqual(effects, [
    'dk-dsh-reload: locale',
    'dk-dsh-reload: styles',
    'dk-dsh-reload: footer action',
  ])
})

test('installs one stylesheet for a compact trailing button', () => {
  const { appended } = mount()
  assert.equal(appended.length, 1, 'styles are installed once')
  assert.equal(appended[0].dataset.dshSidebarLabStyle, '')
  const css = appended[0].textContent
  assert.doesNotMatch(css, /\[data-slot=/, 'the shared slot row keeps the sidebar\'s own layout')
  assert.match(css, /\.dkr-action\{[^}]*flex:none/, 'the glyph takes only its own 28px, no growth')
  assert.doesNotMatch(css, /\.dkr-action\{[^}]*margin/, 'no margins of its own: it flows at the left end')
  assert.doesNotMatch(css, /flex-grow|margin:0 auto/, 'nothing stretches or pushes the row')
  assert.match(css, /\.dkr-action\{[^}]*width:28px;height:28px/, 'the same trigger box the quota gauge uses')
  assert.match(css, /\.dkr-action\{[^}]*border-radius:6px/)
  assert.match(css, /\.dkr-action\{[^}]*color:var\(--dsw-alias-label-caption/, 'the quota glyph colour')
  assert.match(css, /\.dkr-icon\{[^}]*width:15px;height:15px/, 'the same mark size as the quota glyph')
  assert.doesNotMatch(css, />:not\(\.dkr-action\)/, 'the other occupant keeps its own geometry')
  assert.doesNotMatch(css, /\.dkr-label/, 'no labelled row: the foot already seats one')
  assert.doesNotMatch(css, /\.dkr-rail/)
  assert.match(css, /\.dkr-dialog::backdrop/)
})

test('renders one icon-only button in either sidebar width', () => {
  const { registration } = mount()
  for (const props of [{ wide: true }, { wide: false }, {}]) {
    const tree = render(registration.component(props))
    const button = find(tree, node => node.props?.type === 'button')
    assert.ok(button, 'the footer action renders a real button')
    assert.equal(button.props.className, 'dkr-action')
    assert.equal(button.props.title, 'Reload button')
    assert.equal(button.props['aria-label'], 'Reload button')
    assert.equal(button.props['aria-haspopup'], 'dialog')
    assert.equal(find(tree, node => node.type === 'span'), null, 'the glyph carries no label')
    assert.ok(find(tree, node => node.type === 'svg'), 'the glyph is drawn')
  }
})

test('opens a native dialog that states what the plugin is', () => {
  const { registration, state } = mount()
  state.queue = [true]
  const tree = render(registration.component({ wide: true }))
  const dialog = find(tree, node => node.type === 'dialog')
  assert.ok(dialog, 'an open panel is a modal dialog')
  assert.equal(dialog.props['aria-labelledby'], 'dkr-title')

  const body = text(tree)
  assert.match(body, /Reload button/)
  assert.match(body, /sidebar\.footer\.action/)
  assert.match(body, /0\.0\.1/)
  assert.match(body, /Nothing is added to it\./, 'the panel says nothing enters the session')
  assert.ok(dialog.props.children, 'the dialog carries a body')
})

test('reloading is behind a confirmation step', () => {
  const confirmed = mount()
  confirmed.state.queue = [true]
  const openPanel = render(confirmed.registration.component({ wide: true }))
  const firstButtons = findAll(openPanel, node => node.type === 'button').map(node => text(node))
  assert.ok(firstButtons.includes('Reload interface'), 'the panel offers a reload')
  assert.equal(firstButtons.includes('Reload now'), false, 'never reload on the first press')

  const asking = mount()
  asking.state.queue = [true, true]
  const confirming = render(asking.registration.component({ wide: true }))
  assert.match(text(confirming), /Unsent input is lost/, 'the confirmation states the cost')
  assert.ok(text(confirming).includes('Reload now'))
})
