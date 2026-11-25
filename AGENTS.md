# Agent notes — dk-dsh-reload

## Shape

- One bundle, two halves: Host `index.js` is an empty `apply()`; Client
  `client.js` is a module-loader entry that registers one action in
  `sidebar.footer.action` and opens a native `<dialog>`.
- The client half is loaded as a plain script (`window.__ModuleLoader__.load`), so
  it may only `require('react')`. Styles are a template string injected once into
  `<head>`; the panel is a `<dialog>` element put in the top layer with
  `showModal()`, which needs no portal and no `react-dom`.

## Invariants

- **Nothing is model-visible.** No tool, no prompt section, no command, no Session
  event, no Host route. The Host half must stay empty: every string in `client.js`,
  `locale/*.json` and `detail/*` is copy for the person at the screen, read by the
  Desktop's plugin pages, and a model never sees it.
- **Style only our own element.** The button matches the subscription quota gauge
  that shares the row (28px trigger, 6px radius, 15px mark,
  `--dsw-alias-label-caption`) by copying its geometry, not by restyling the slot
  anchor. No `[data-slot=…]` rule, no `!important`, no margins or `flex-grow` that
  push other occupants around: the row keeps the sidebar's own layout, so the
  glyph flows at the left end and the gauge sits beside it.
- **Theme tokens, never literal colours.** Use `--dsw-alias-*` / `--dsw-*` custom
  properties with a neutral fallback (`var(--dsw-alias-label-caption,#8b8f98)`), so
  the button follows the active theme and the 56px rail.
- **Reload, never restart.** The panel's one action is `window.location.reload()`
  behind an explicit confirmation: a restart would kill the running Host process
  and the Session, and a client plugin only needs a page load to reach the UI.
- **Version stays in step.** `VERSION` in `client.js` is asserted against
  `package.json` by `test/manifest.test.mjs`; bump both together.

## Verification

- `node --check client.js && node --check index.js && node --test test/*.test.mjs`
  must pass. `test/client.test.mjs` runs `client.js` in a `vm` context with a
  module-loader stub and a React shim, and asserts the registration, the injected
  stylesheet, wide/rail rendering and the confirm-before-reload gate.
- Live behaviour is only verified by loading the bundle into a DSH profile: the
  refresh glyph appears at the left end of the row above the account name, at the
  same size as the quota gauge beside it, and opening it shows the panel.
