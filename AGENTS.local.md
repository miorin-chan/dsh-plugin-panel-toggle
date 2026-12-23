# AGENTS.local

Project rules for this DSH plugin bundle.
This file supplements [AGENTS.md](AGENTS.md) and takes precedence where the two conflict.
Inside `default-workspace`, shared plugin development, UI, Atlas, and release rules live
in the workspace root's `AGENTS.local.md` and `.agents/skills/`; keep only rules specific to this bundle here.

## Scope

This bundle toggles between the plugins panel and the previous page with one shortcut.
[docs/README.md](docs/README.md) records its limits and unload behavior.

## Documentation and locales

- Keep `README.md` (English) and `README.zh.md` (Chinese) for users; read [DESIGN.md](DESIGN.md)
  before changing product behavior, and index implementation notes and verification records
  in [docs/README.md](docs/README.md).
- Maintain all eight locales (`en`, `zh`, `ja`, `de`, `es`, `fr`, `pt`, `ru`) together
  across `locale/*.json` and runtime labels.
- Keep the plugin page to a short `meta.description` plus one image and a guide link in `docs/DETAIL.md` (English)
  and `docs/DETAIL.zh.md` (Chinese); other locales fall back to English.
- Write design and development documents in Chinese.
  Put new design records in `docs/` and list them in its index.
- Screenshots are defined in `scripts/shots.mts`; refresh them with `npx @miorin/dsh-plugin-shots --write`.

## Structure and boundaries

- Keep this bundle independently installable and toggleable,
  using supported DSH plugin APIs only (do not modify DSH or patch its internals).
  Keep the factory side-effect-free and release resources in `apply` via `ctx.effect` or `ctx.on`.
- Source lives under `src/` (`host/`, `client/`); `index.js`, `client.js`,
  and compiled `scripts/*.mjs` are build outputs ignored by Git.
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

- Run `pnpm install --frozen-lockfile` on checkout.
  Run `npm test`, `npm run check`, and `npm pack --dry-run --json` to verify.
- After a DSH upgrade, run `node scripts/sync-types.mjs` to repin the type packages
  and then `npm run check`; confirm both directions in the running UI.
  If the panel id or `ctx.layout` changes, the plugin must go inactive or stay silent instead of breaking the keyboard.
- Format edited Markdown with `docs/scripts/reflow md <path>`, and run `prek install` once
  after cloning, because Git does not copy hooks (in the DSH sandbox,
  commit with `PREK_HOME="${TMPDIR:?}/prek-dsh" git commit -m "..."`).
