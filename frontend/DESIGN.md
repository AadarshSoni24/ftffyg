# UK Wind Forecast Monitor — Design System (`DESIGN.md`)

Agent-ready token and layout contract derived from `astryx-design-system`, `zero-slop-editorial-craft`, `card-carousels`, `toggles`, and `improving-ui-design`.

## 1. Typography
- **Single Type Family:** `Plus Jakarta Sans` (`400` body/KPIs, `500` headings/controls). Straight titles only; zero italics.
- **Scale & Tracking (`0` to `-0.02em` max):**
  - Hero Title: `clamp(2.125rem, 3.6vw, 2.875rem)`, `line-height: 1.06`, `letter-spacing: -0.02em`
  - Section Title: `1.375rem` (`22px`), `line-height: 1.18`, `letter-spacing: -0.015em`
  - Card Title: `1.0625rem` (`17px`), `line-height: 1.25`, `letter-spacing: -0.01em`
  - Body (outside cards): `15px`, `line-height: 1.55`
  - Body (inside cards): `14px`, `line-height: 1.5`
  - Buttons: `14px` outside cards, `13px` inside cards (plain verb-first copy)
  - All numeric figures use `font-variant-numeric: tabular-nums`.

## 2. Cascade Theme Tokens (`html[data-theme]`)
- **Light (`#FFFFFF` ground):** `--bg-canvas: #FFFFFF`, `--bg-subtle: #F6F7F9`, `--text-primary: #11181C`, `--text-secondary: #58636A`, `--border-subtle: #E2E6EB`, `--accent-solid: #0F766E`.
- **Dark (`#0A0B0D` ground):** `--bg-canvas: #0A0B0D`, `--bg-surface: #111318`, `--bg-subtle: #161920`, `--text-primary: #F3F5F7`, `--text-secondary: #9AA4AE`, `--border-subtle: #232833`, `--accent-solid: #2DD4BF`.
- Theme swaps flush `html.theme-switching` across two animation frames to prevent transition smearing.

## 3. Layout & Interactive Surfaces
- **Full-Viewport Hero (`100dvh`):** Full-bleed aerial UK offshore wind photography (`/uk-wind-hero.jpg`) with center-slit `clip-path` wipe, `BlurText`, `CountUp`, liquid-glass `SpotlightCard` decision panel, and 31-day bar selector.
- **Edge-to-Edge Analytics Bands:** Zero outer horizontal margins below the hero; `1px` hairline split grids and generous `40–48px` vertical section breathing room.
- **Playable Highlights Deck (`HighlightsDeck.tsx`):** Interactive swipe/click telemetry cards jumping directly to notable delivery days (`view.daily`).
- **Theme Switcher (`ThemeToggle.tsx`):** `<tg-eclipse>` custom web component (`frontend/src/lib/eclipse.js`).
- All motion is disabled cleanly under `@media (prefers-reduced-motion: reduce)`.
