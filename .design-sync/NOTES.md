# design-sync notes — glif.foo Design System

Project: **glif.foo Design System** — `bd18e59e-6e8c-4ccd-9c97-f2766adfadbd`
(https://claude.ai/design/p/bd18e59e-6e8c-4ccd-9c97-f2766adfadbd)
Source: `design-system/` (React + CSS-variable components extracted from the game UI).

## How this repo is wired (off-script package shape)

This is **not** a normal package-shape sync — `design-system/` ships untyped
`.jsx` source with no `dist/` and no Storybook. To make the converter work:

- **`.d.ts` are generated from the JSX** with `tsc --declaration --allowJs`
  (typescript + @types/react are devDeps of `design-system/`). They live next to
  the sources (`design-system/components/*.d.ts`, `index.d.ts`) and are committed
  so discovery + the design agent's prop contracts work. **If you add/change a
  component, regenerate them** before building:
  ```sh
  cd design-system
  node node_modules/typescript/bin/tsc $(ls components/*.jsx) components/index.js \
    --declaration --emitDeclarationOnly --allowJs --jsx preserve --outDir components --skipLibCheck
  ```
  Without an `index.d.ts` type entry, discovery falls back to 0 components.
- **Tokens are inlined into the bundle CSS.** `cfg.cssEntry` points at
  `design-system/ds-bundle-styles.css`, which is GENERATED (gitignored) by
  `node .design-sync/gen-bundle-css.mjs` = tokens.css + components.css + a remote
  Google-Fonts `@import`. **Always run gen-bundle-css.mjs before package-build.**
  The converter appends cssEntry verbatim and does NOT follow `@import`, so the
  `:root`/`[data-theme]` token definitions MUST be inlined here or every design
  renders unstyled. (cfg.tokensGlob alone does nothing without a tokensPkg.)
- **Build command** (from repo root, node on PATH via fnm):
  ```sh
  node .design-sync/gen-bundle-css.mjs
  node .ds-sync/package-build.mjs --config .design-sync/config.json \
    --node-modules design-system/node_modules --entry ./design-system/components/index.js --out ./ds-bundle
  node .ds-sync/package-validate.mjs ./ds-bundle
  ```
  Pass `--entry` explicitly — `design-system/node_modules/<pkg>` doesn't self-install.

## Environment

- **Node is fnm-managed and NOT on the default PATH.** Prepend the active
  multishell, e.g. `C:\Users\ander\AppData\Local\fnm_multishells\<id>;` before
  node/npm. The Bash tool has no node at all — use PowerShell.
- Playwright is installed in `.ds-sync/` and pins chromium-1228 (cached under
  `%LOCALAPPDATA%\ms-playwright`). Render check works.

## Component scope

24 exported components, all in group `general`. 7 are sub-component exports of
larger pieces (ConfigDivider, LetterBoxes, ModalClose/Divider/Sub/Title,
StatCard) — kept intentionally ("everything visible" scope). All 24 have
authored previews graded `good`.

## Card presentation overrides (cfg.overrides)

- `Modal`: `cardMode: single`, `viewport 560x560` — it renders a `position:fixed`
  overlay; the preview also neutralizes `position:fixed` → `absolute` via a scoped
  style so the card isn't clipped. Mount the real Modal at the screen root.
- `AuthCTA, ConfigRow, Keyboard, LetterBoxes, PassportCard, StatGrid`:
  `cardMode: column` — they're wider than a grid cell.

## Known render warns

None — validate exits clean (0 warnings) as of this sync.

## Re-sync risks (watch-list for the next run)

- **Generated `.d.ts` can drift from the JSX.** If a component's props change but
  the `.d.ts` isn't regenerated, the design agent codes against a stale contract.
  Regenerate `.d.ts` (command above) whenever `design-system/components/*.jsx`
  changes — this is a manual step the converter does NOT do.
- **`ds-bundle-styles.css` is generated and gitignored.** A fresh clone has no
  copy — `gen-bundle-css.mjs` must run before the first build or cssEntry is
  missing and validate prints `! cssEntry … not found` + `[TOKENS_MISSING]`.
- **Brand fonts load remotely** (Google Fonts `@import` injected by
  gen-bundle-css.mjs). Designs render in DM Sans/DM Serif only with network
  access; offline they fall back to system fonts. `[FONT_REMOTE]` is expected and
  is NOT a new warn.
- **Fresh clone setup**: re-copy `.ds-sync/` from the skill bundle, `npm i` its
  deps (esbuild, ts-morph, @types/react, playwright), and `npm i` react/react-dom
  + typescript/@types/react in `design-system/`.
