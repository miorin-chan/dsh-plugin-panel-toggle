# Agent Guidelines

Bundle-specific rules for `@miorin/dsh-plugin-panel-toggle`, supplementing the enclosing workspace `AGENTS.md`,
`AGENTS.local.md`, `plugins/AGENTS.md`, and `.agents/skills/`.

## Scope

This bundle toggles between the plugins panel and the previous page with one shortcut.
[docs/README.md](docs/README.md) records its limits and unload behavior.

## Documentation and locales

- Read [DESIGN.md](DESIGN.md) before changing product behavior, and index implementation notes
  and verification records in [docs/README.md](docs/README.md).
- Write design and development documents in Chinese.
  Put new design records in `docs/` and list them in its index.
- Screenshots are defined in `scripts/shots.mts`; refresh them with `npx @miorin/dsh-plugin-shots --write`.

## Structure and boundaries

- Read the header of [src/client/index.ts](src/client/index.ts) before changing the client,
  and update it when a DSH-internal dependency or its fallback changes.
- Keep the [Host half](src/host/index.ts) inert; it only lets the bundle row load.
- Use only the public surface: `ctx.shortcuts.register`, `ctx.layout.panelInfo`, and `ctx.layout.selectPanel`.
  Do not read DSH’s internal stores, write to the DOM, or wrap another plugin’s command resolver.
- The panel id `plugins` belongs to `@deepseek-ai/dsh-client-ui-plugin-manager`,
  and `selectPanel` throws for an unregistered panel.
  Route every selection through the `select` function, which falls back to the conversation (`null`) so
  that the user never lands on a blank view.
- Remember only the last non-plugin panel as the return target.
  Remembering the plugins panel itself would make the second press do nothing.
- Bind the default key with `primary`, which the shortcut layer expands per platform, never `meta` or `control`.
  When the default conflicts with an existing command, keep the command, drop the default binding,
  and log a warning so that the user can rebind it in settings.
- `test/client.test.mts` uses a fake `ctx` to pin the default binding on six platforms,
  the return memory (including opening the panel by mouse), the exits when a dialog is open or the panel is missing,
  and unload cleanup.

## Build, check, and format

- After a DSH upgrade, run `node scripts/sync-types.mjs` to repin the type packages
  and then `npm run check`; confirm both directions in the running UI.
  If the panel id or `ctx.layout` changes, the plugin must go inactive or stay silent instead of breaking the keyboard.
