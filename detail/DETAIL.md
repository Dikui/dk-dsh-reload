# Reload Button

A deliberately small plugin: one reload button in the sidebar foot, directly above
the account row, and a panel that applies client plugins rebuilt since the page
loaded.

## What it does

- Places one small icon button in the sidebar foot, directly **above your
  account name** (the settings/account area is the slot below it in the same
  column).
- It sits **beside the subscription quota gauge** in that row and matches it: a
  28px transparent trigger around a 15px mark, with no label — the name shows on
  hover. It looks the same in the wide sidebar and in the 56px rail.
- The plugin styles its own button only: it neither re-flows the slot's
  `[data-slot]` anchor nor sets margins that push other occupants around, so the
  row keeps the sidebar's own layout. The glyph therefore flows at the left end
  of the foot row with the quota gauge immediately to its right, both left
  aligned, directly above your account name.
- The mark is a refresh arrow, because the panel's one action is reloading the
  page to pick up a rebuilt client plugin.
- Pressing it opens a panel that states what the plugin is, which slot it
  occupies, and its version.

## What it does not do

- **It adds nothing to a conversation.** The Host half of the bundle is an empty
  `apply()`: no tool, no prompt section, no command, no Session event. A model
  never sees this plugin, this file, or the strings in `locale/`.
- The title, description and this document are read only by the plugin pages of
  the Desktop, where they describe the plugin to you.
- It does not restart the app. Restarting would end the running Session's Host
  process; the panel offers the honest alternative.

## The reload action

Client plugins are loaded when the page loads. If you rebuild or update a client
plugin, the running page keeps the copy it already has, so the panel offers a
reload — with a confirmation step, because reloading discards unsent input.

Reloading the page is not a restart: the Host process, Sessions and running work
continue. Only plugins whose Host module changed need a fuller restart, which the
Desktop offers from its own menus.

## Removing it

Remove the bundle in Plugin Manager, or drop `dk-dsh-reload` from
`dsh.profile.bundles`. The button disappears on the next page load.
