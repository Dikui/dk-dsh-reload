# dk-dsh-reload

One small reload button in the sidebar foot, directly above the account row.

```text
sidebar
├── … sessions / workspaces
└── footArea
    ├── sidebar.footer.action   ← this plugin's refresh glyph, then the quota gauge
    └── sidebar.settings        ← settings + account row (your name)
```

- Client half: `client.js` registers one icon button in
  `sidebar.footer.action` (list slot; 28px trigger with a 15px mark, the same
  footprint as the subscription quota gauge beside it, label on hover only) and
  opens a native `<dialog>` panel whose one action reloads the page.
- Host half: `index.js` is an empty `apply()`. The bundle registers no tool, no
  prompt section, no command and no Session event, so nothing about it can reach
  a model's context. `locale/*.json` and `detail/*` are display resources read
  only by the Desktop's plugin pages.

## Files

| Path | Purpose |
| --- | --- |
| `package.json` | Manifest: exports, `dsh.bundle.patch`, `dsh.client`, display resources |
| `cordis.patch.yml` | Inserts this module into the profile's plugin rows |
| `index.js` | Host half — intentionally empty |
| `client.js` | Client half — the footer button and its panel |
| `locale/en.json`, `locale/zh.json` | Plugin title/description/detail pointers |
| `detail/DETAIL.md`, `detail/DETAIL.zh.md` | The document shown on the plugin page |
| `icon.svg` | Original glyph: a refresh arrow on the bundle's brand square |
| `test/manifest.test.mjs` | Static checks over the manifest and display resources |
| `test/client.test.mjs` | Loads `client.js` through a module-loader stub and checks the registration, styles and panel |

## Install

```bash
plugin_manager action:install_bundle target:<absolute path to this checkout>
```

or Plugins → Plugin Manager → Add plugin, pointing it at this directory.

Reload the page after installing or after rebuilding `client.js`; the panel's
**Reload interface** action does the same thing with a confirmation step.

## Check and test

```bash
node --check client.js && node --check index.js
node --test test/*.test.mjs
```
