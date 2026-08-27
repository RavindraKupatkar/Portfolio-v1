# Design System — Ravindra Kupatkar Portfolio

Generated during a UI/UX audit, then **reconciled against the real code**. Every
value here is read from `src/styles/tokens.css`, which is the single source of
truth. If the two ever disagree, the CSS is right and this file is stale.

- **Product type** — personal portfolio, agentic AI engineer, banking / regulated AI
- **Style** — dark editorial. The skill's closest catalogue match was *AI-Native UI*
  (keywords: agentic, ambient, minimal chrome, streaming text), but that entry
  describes chat interfaces — bubbles, typing indicators, input fields. Only its
  **effects vocabulary** was borrowed, for the live agent trace.
- **Deliberately rejected** — the generated palette (AI purple `#7C3AED` + cyan on a
  light `#FAF5FF` ground) and Inter/Inter. Applying either would have discarded a
  working, contrast-verified system for a generic one.

---

## Colour

Dark-only. There is no light mode.

| Token | Value | Use |
|---|---|---|
| `--color-ink` | `#000000` | Page ground |
| `--color-surface-1` | `#101010` | About / Contact panels |
| `--color-surface-2` | `#212121` | Project + skill cards |
| `--color-cream` | `#DEDBC8` | The single brand colour |
| `--color-signal` | `oklch(0.84 0.115 162)` | Data, metrics, a stage that passed |
| `--color-reject` | `oklch(0.78 0.115 52)` | The compliance gate saying no |

### The text ramp is set by contrast, not by eye

| Token | Alpha | On `#000` | On `#212121` |
|---|---|---|---|
| `--color-fg` | 100% | 15.1:1 | — |
| `--color-fg-muted` | 80% | ~9.1:1 | ✓ |
| `--color-fg-subtle` | 68% | ~5.9:1 | ✓ |
| `--color-fg-faint` | 60% | ~5.1:1 | 4.6:1 |

Floor is **4.5:1** (WCAG 1.4.3) because all of it is small text — the mono meta
lines are 12px. An earlier 28% "faint" measured ~2.0:1 and failed across 180
nodes. `--color-line` / `--color-line-strong` are borders only, so the text rule
does not apply.

Accent usage measured at 35 elements, 0 failures: signal 10–13:1, reject 7.7–9.7:1.

> Measure with a canvas, not a regex. `getComputedStyle` returns literal
> `oklch()` / `color-mix()`, which a naive parser silently mis-reads as RGB.

---

## Typography

| Role | Family | Weights |
|---|---|---|
| Body | Almarai | 400, 700 |
| Display accent | Instrument Serif | 400 roman + italic |
| Data / labels | JetBrains Mono | 400, 500 |

Self-hosted via `@fontsource`. **Almarai ships no 500** — `font-medium` on the
hero H1 was silently synthesised until this was caught.

**12 fluid steps**, `--text-2xs` … `--text-6xl`, each a `clamp()` over 320→1920px
with `slope = (max − min) / 1600`. Minimums are in `rem` so browser font-size
settings are respected (WCAG 1.4.4). `--text-2xs` floors at **12px** — this is
what replaced ten `text-[10px]` occurrences.

`--text-display` uses **`cqi`, not `vw`**: the hero H1 sits in a card inset by the
page gutter, so `vw` overshoots by exactly that gutter.

---

## Space, width, shape

**11 fluid steps** `--spacing-3xs` … `--spacing-3xl`, plus `--spacing-section`
(80→160) and `--spacing-gutter` (16→48), which between them replaced every
`py-20 md:py-28` / `px-4 md:px-8` chain.

`--container-content: clamp(60rem, 82vw, 96rem)` — replaced `max-w-6xl`, whose
hard 1152px cap was the real reason the layout froze on large screens.
`--container-measure: 68ch` keeps prose readable however wide the layout gets.

## Stacking

`--z-base 1` · `--z-raised 10` · `--z-sticky 20` · `--z-header 50` ·
`--z-overlay 60` · `--z-top 100`. Every layer maps to one of these; ad-hoc
values are how stacking-context bugs start.

---

## Responsive method

Media queries decide page structure. **Container queries** decide component
shape — project cards, experience rows, the hero, and the diagrams all respond
to their own width, not the viewport. Intrinsic grid handles repeating lists:
the skills grid is `repeat(auto-fit, minmax(min(100%, 20rem), 1fr))` and reflows
1→4 columns from 320px to 4K **with no breakpoints at all**.

Hero height is `100svh`, not `dvh` — `dvh` re-resolves as the mobile toolbar
collapses, resizing a layer that contains a 15 MB video on every scroll gesture.

---

## Motion

Pure CSS scroll timelines: hero recede, card recede, progress rail.
Scripted, all rAF-throttled and reduced-motion-aware: count-up, decode
headings, cursor spotlight, magnetic CTAs, the agent trace.

Two rules learned the hard way:

1. **Reserve layout before animating text.** The decode heading re-wrapped on
   almost every frame until each word got a hidden ghost reserving its real
   width, with the animating layer absolutely positioned inside.
2. **Measure, don't assume, before sticking.** Card stacking is gated on a
   measured fit (`lib/useStackable.ts`). A `min-height` media query passed a
   1280×800 laptop while rendering 950px cards — and a sticky element taller
   than the viewport makes its own bottom unreachable.

---

## Pre-delivery checklist

Skill checklist — all passing:

- [x] No emojis as icons (Lucide SVG + vendored brand marks)
- [x] `cursor-pointer` on clickable elements (restored after Tailwind v4 preflight)
- [x] Hover states with smooth transitions
- [x] Text contrast ≥ 4.5:1
- [x] Focus states visible for keyboard nav
- [x] `prefers-reduced-motion` respected
- [x] Responsive at 375 / 768 / 1024 / 1440

Added beyond it, because axe does not cover these:

- [x] **2.5.8** Target Size ≥ 24×24 — `npm run verify:a11y`
- [x] **2.4.11** Focus Not Obscured — measured after scroll settles
- [x] **1.4.12** Text Spacing override — no clipping
- [x] **2.2.2** Pause/Stop/Hide — for both the hero video and the agent trace

## Anti-patterns for this project

- Don't lower a text alpha without re-measuring contrast.
- Don't put a raw colour or size anywhere but `tokens.css`.
- Don't reintroduce `content-visibility: auto` — it broke print output and
  full-page capture, for a modest saving on an ~8000px page.
- Don't add a smooth-scroll library. It hijacks native scrolling and would undo
  the INP work.
- Don't present synthetic data without labelling it. The agent trace says
  "Synthetic example — not client data" on screen.
