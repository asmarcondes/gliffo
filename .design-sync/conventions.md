# Building with the glif.foo Design System

This library is the UI of **glif.foo** — a Portuguese daily word game with a warm,
dark-first identity: a single amber accent, near-black warm surfaces, and a
serif/sans type pair. Build screens that feel like that game.

## Wrapping and setup

Every component reads its colors, fonts, and surfaces from **CSS custom
properties** defined in `styles.css` (which `@import`s the token blocks and
component CSS). Two things must be true on the page or everything renders
unstyled:

1. **`styles.css` is loaded.** It carries the `:root` token scale, the
   `[data-theme="dark"]` / `[data-theme="light"]` overrides, the component CSS,
   and a remote `@import` for the brand fonts (DM Serif Display + DM Sans).
2. **An ancestor sets the theme.** Put `data-theme="dark"` (or `"light"`) and the
   class `gf-scope` on a wrapping element — the root is ideal:

   ```jsx
   <div data-theme="dark" className="gf-scope">
     {/* your screen */}
   </div>
   ```

   Without `data-theme`, the `--bg`/`--text`/`--surface` tokens are undefined and
   components fall back to unstyled boxes. Dark is the product default.

## The styling idiom — CSS variables, not utility classes

There is **no utility-class system** (no Tailwind) and **no style props**. You
style your own layout glue by reading the same CSS variables the components use,
so it tracks the theme automatically. The vocabulary:

| Token | Use |
|---|---|
| `--bg` | page background |
| `--surface`, `--surface2`, `--surface3` | cards, inset panels, raised chips |
| `--border`, `--border2` | hairlines, dividers, control outlines |
| `--text`, `--text2`, `--text3` | primary / secondary / muted text |
| `--amber-400`, `--amber-500`, `--amber-600` | the accent (CTAs, highlights, the logo dot) |
| `--correct` (green), `--wrong` (red), `--found` (amber) | game feedback colors |
| `--gc0`…`--gc5` | the six glyph layer colors (amber, lavender, coral, mint, sky, gold) |
| `--font-serif` | DM Serif Display — titles, stat values, the countdown timer |
| `--font-sans` | DM Sans — body and controls |

Example layout glue:

```jsx
<div style={{ background: "var(--surface)", border: "1px solid var(--border)",
              borderRadius: 14, padding: 16, color: "var(--text)" }}>
  <h2 style={{ fontFamily: "var(--font-serif)", color: "var(--text)" }}>Estatísticas</h2>
</div>
```

## Where the truth lives

- **`_ds/<folder>/styles.css`** and its imports — the real token names and values.
  Read it before inventing any color or spacing.
- **`<Name>.d.ts`** — each component's prop contract.
- **`<Name>.prompt.md`** — per-component usage notes and examples.

## Component idioms worth knowing

- **Buttons** come as variants, not free-form styles: `Button variant="primary"`
  (amber, the main action — "Decodificar"), `"share"` (green), `"outline"`
  (amber outline), `"auth"`. Header icon buttons are a separate component,
  `IconButton` (pass a 24×24 stroke `<svg>`; `accent` tints it amber, `dot` adds
  the notification dot).
- **Modal** is a bottom-sheet on mobile / centered dialog on desktop. It renders
  a full-screen `position:fixed` overlay — mount it at the screen root, not
  inside a sized card. Compose its body from `StatGrid`, `ModalDivider`,
  `CountdownBlock`, and a `Button`.
- **Settings** are built from `ConfigRow` (icon + label + sub + a trailing
  `control` — usually a `Toggle` — or a `chevron`) separated by `ConfigDivider`.
- **The game surface** is `GlyphPanel` (the geometric glyph tile, `daily` for the
  amber tag), `LetterBoxes`/`LetterBox` (the guess row; `active` = the pulsing
  cursor slot, `decoded`, `kused`), and `Keyboard` (`keyStates` colors keys
  `correct-key`/`found-key`/`elim`/`dimmed`).
- **Stats** use `StatCard` / `StatGrid` (big serif value + small uppercase
  label) and `PassportCard` (the gradient summary card).

## One idiomatic build snippet

```jsx
import { GlyphPanel, LetterBoxes, LetterBox, FeedbackMessage, Button, Keyboard }
  from "gliffo-design-system";

<div data-theme="dark" className="gf-scope"
     style={{ display: "flex", flexDirection: "column", gap: 12, padding: 16,
              maxWidth: 480, margin: "0 auto", background: "var(--bg)" }}>
  <GlyphPanel tag="Glifo do Dia" daily>{/* stacked <svg> layers */}</GlyphPanel>
  <LetterBoxes>
    <LetterBox>G</LetterBox><LetterBox>L</LetterBox>
    <LetterBox active>I</LetterBox><LetterBox>F</LetterBox><LetterBox>O</LetterBox>
  </LetterBoxes>
  <FeedbackMessage tone="found">3 letras na posição certa!</FeedbackMessage>
  <Button variant="primary">Decodificar</Button>
  <Keyboard onKey={(k) => {}} enterKey="ENTER" backspaceKey="⌫"
            keyStates={{ A: "correct-key", E: "found-key", Q: "elim" }} />
</div>
```
