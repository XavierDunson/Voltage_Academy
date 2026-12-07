# Voltage Academy Design System (hard rules)

This file is a **project ruleset**. Every UI change MUST follow it. A PR that breaks a MUST or MUST NOT here gets rejected, whoever wrote it (a person or an agent). If you want to change a rule, open a PR that edits this file first and get Xavier's approval.

> Credit: the visual language is inspired by a public robotics lab demo. No code, text, or assets were copied.

---

## 1. The look in one paragraph

Warm off-white "paper" (`#f1eadc`) with near-black warm ink text (`#1d1b16`). Headings use a large, light book-style serif (weight 500, tight tracking). Body text uses a plain sans. Every section opens with a small UPPERCASE monospace "kicker" that carries a number (`01 —— WORKBENCH`). There is one accent color at a time, and it changes with the course unit. Buttons are fully rounded pills: ink by default, accent for the one main call to action. Panels look like frosted paper: translucent cream, backdrop blur, a 1 px white inner edge, and a soft warm drop shadow. The layout is editorial. Hairline rules do the work boxes would otherwise do. The header is sticky and turns solid on scroll. Interactive "stages" carry floating info cards and a floating toolbar plus a card rail docked at the bottom. Motion is restrained. The whole thing should feel like a calm, light lab notebook, not neon "gamer" UI.

- The app MUST be **light theme only** (`color-scheme: light`, `<meta name="theme-color" content="#efe7d8">`).
- The app MUST NOT reintroduce the old dark green-black theme, the Fraunces or Outfit fonts, or copper and mint accents.

## 2. Design tokens

Tokens live in `src/ui/theme/tokens.css` (CSS custom properties on `:root`) and are mirrored in `src/ui/theme/tokens.ts` (a typed `as const` export for SVG and JS). Those two files arrive with the reskin PR.

- UI code MUST use tokens. It MUST NOT hard-code hex or rgba colors, font families, or shadows in components or CSS outside the token files. The only exception is decorative SVG art, which MUST still take its colors from `tokens.ts` or the `--k-*` / accent variables.

### 2.1 Color

| Token | Value | Use |
|---|---|---|
| `--paper` | `#f1eadc` | page background |
| `--paper-hi` | `#fbf7ee` | raised cards, inputs, active items |
| `--paper-lo` | `#e8dfcc` | section tint, wells |
| `--ink` | `#1d1b16` | primary text, primary button fill |
| `--ink-hover` | `#38342d` | primary button hover |
| `--ink-2` | `rgba(29,27,22,.78)` (≈ `#4c4942`) | body text |
| `--ink-3` | `rgba(29,27,22,.62)` (≈ `#6e6a61`) | muted text and kickers. **This is the lightest text allowed.** |
| `--rule` | `rgba(29,27,22,.16)` | hairline rules, card borders |
| `--rule-soft` | `rgba(29,27,22,.09)` | row dividers |
| `--accent` | per unit (default `#0d7d8a`) | fills, bars, rings |
| `--accent-ink` | per unit (default `#0b6d79`) | accent **text** and accent button fill |
| `--accent-soft` | accent at 10% alpha | pressed toggles, selection |
| `--on-accent` | `#fffdf7` | text on accent fills |
| `--ok` / `--ok-soft` / `--ok-ink` | `#2c7a4b` / `rgba(44,122,75,.12)` / `#1f5c38` | correct |
| `--bad` / `--bad-soft` / `--bad-ink` | `#b24a2c` / `rgba(178,74,44,.11)` / `#8a3519` | wrong (calm, not alarm red) |
| `--hint` / `--hint-soft` | `#7f5e13` / `rgba(201,161,74,.16)` | hints (`#c9a14a` is for decorative bars only). `#7f5e13` is the ink darkened just enough to clear 4.5:1 on paper and paper-lo; `#8a6415` is 4.48:1 on paper. |
| `--code-bg` / `--code-ink` | `#211f1a` / `#ece5d6` | dark "instrument" readouts, code |
| `--tip-bg` | `rgba(29,27,22,.94)` | tooltips and toasts (text `#f6f1e6`) |

**Signal and wire kinds** (circuit art and the bench): `--k-pwr #c8402f` (power and the + rail), `--k-gnd #2b2823` (ground), `--k-sig #2f6fb5` (signal and current arrows), `--k-ana #2e8b57` (measured or analog), `--k-ctl #d9822b` (control and switches), `--k-nc #9a958a` (inactive). Live current MUST use `--accent`.

**Per-unit accent.** A wrapper with `data-unit="A"…"I"` (the `<UnitTheme>` component) redefines `--accent`, `--accent-ink`, and `--accent-soft`:

| Unit | `--accent` | `--accent-ink` |
|---|---|---|
| A Math foundations (precalc) | `#0d7d8a` | `#0b6d79` |
| B DC circuits | `#b8542a` | `#a14924` |
| C Digital logic | `#2f6fb5` | `#2a65a4` |
| D Calculus pit stops | `#7a4fb3` | `#784eb1` |
| E AC circuits | `#2e8b57` | `#257046` |
| F Transients and RLC | `#c0392b` | `#b43528` |
| G Electronics | `#d9822b` | `#8f551c` |
| H Signals and systems | `#1f7a9c` | `#1b6b89` |
| I Electromagnetics | `#5b5fc7` | `#5458b9` |

- Chapter → unit mapping MUST live in `src/ui/theme/units.ts` (`unitFor(chapterId)`), and unknown ids MUST fall back to A. Every new chapter MUST add its line there. Theme fields MUST NOT be added to `src/course/types.ts` or to the lesson data.
- Accent **text** MUST use `--accent-ink`. Raw `--accent` (for example `#0d7d8a`, which is 4.06:1 on paper) and `#d9822b` / `#c9a14a` MUST NOT be used for text.

### 2.2 Type

All fonts are OFL, self-hosted from npm `@fontsource/*`, and imported in `src/main.tsx`.

- **Serif** (headings, big numbers, quiz prompts): `"Source Serif 4", "Iowan Old Style", "Palatino Linotype", Palatino, Georgia, serif`. Weights 400, 500, and 600, plus 400 italic.
- **Sans** (UI and body): `Inter, system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif`. Weights 400, 500, 600.
- **Mono** (kickers, counters, units, readouts, XP numbers): `"JetBrains Mono", ui-monospace, "SF Mono", Consolas, monospace`. Weights 400, 500, 600.
- KaTeX keeps its bundled fonts. `.katex { font-size: 1.08em; color: var(--ink) }`.
- These three families are the only ones allowed. Any font loaded from a CDN or Google Fonts at runtime is forbidden.

| Role | Spec |
|---|---|
| body | 400 16px/1.55 sans, `--ink` |
| h1 | 500 `clamp(34px,4vw,54px)`/1.05 serif, −.015em, `text-wrap: balance` |
| h2 | 500 `clamp(28px,3.2vw,42px)`/1.08 serif, −.015em |
| h3 | 500 `clamp(22px,2.2vw,30px)`/1.12 serif, −.01em |
| h4 / block title | 600 `clamp(19px,1.8vw,23px)`/1.2 serif |
| lead | `clamp(17px,1.45vw,19px)`/1.55 sans, `--ink-2`, max 62ch |
| summary | 400 `clamp(20px,2.1vw,26px)`/1.42 serif, max 34em |
| kicker | 500 12px/1.3 mono, uppercase, +.09em, `--ink-3`. Numbered variant: number in `--accent-ink`, then a 26×1px rule |
| meta | 13–13.5px sans, `--ink-3` |
| mono numbers | 500 12.5px mono |
| big stat | 500 64px/1 serif |

### 2.3 Spacing, radii, shadows

- `--header-h: 56px` (52px at ≤640px). `--gutter: clamp(16px,3.4vw,48px)`. `.wrap` max 1240px, `.wrap--wide` 1480px, `.wrap--read` 760px for reading.
- Sections: padding `clamp(72px,9vw,128px) 0` and a `--rule-soft` top rule. Lesson blocks: `clamp(28px,3.4vw,44px)`.
- Radii MUST be one of: pills 999px, circles for chips and dots, 8–10px (inputs, hints, feedback), 14px (tiles, choices), 18px (cards, sheets), 22px (feature cards, stage and bench frames).
- **Frost panel:** `--frost-bg: rgba(250,246,238,.80)` (`.95` when `backdrop-filter` is unsupported), `--frost-blur: blur(22px) saturate(1.25)`, `--frost-edge: rgba(255,255,255,.62)`, `--frost-shadow: 0 0 0 1px rgba(29,27,22,.07), 0 1px 0 rgba(255,255,255,.75) inset, 0 24px 46px -26px rgba(40,28,10,.55), 0 3px 10px -4px rgba(40,28,10,.2)`.
- **Raised card:** `--paper-hi`, 1px `--rule`, radius 22, `0 1px 0 rgba(255,255,255,.7) inset, 0 30px 60px -48px rgba(70,50,20,.55)`. The accent variant adds a 3px accent bar on the top edge, inset 28px from each side.
- **Stage/bench frame:** 1px `--rule`, radius 22, `radial-gradient(120% 90% at 50% 38%, #fbf7ee 0%, #f1eadc 55%, #e6dcc8 100%)`, shadow `0 1px 0 rgba(255,255,255,.7) inset, 0 40px 70px -50px rgba(70,50,20,.6), 0 4px 14px -8px rgba(70,50,20,.25)`.
- **Section tint:** `linear-gradient(180deg, rgba(232,223,204,.5), rgba(232,223,204,.16))`.
- **Dialog scrim:** light `rgba(241,234,220,.82)` plus `blur(6px)`. Black scrims are forbidden.
- New shadows, radii, or spacing scales MUST NOT be invented without editing this file first.

### 2.4 Icons

- Icons MUST come from the original sprite `src/ui/kit/Icons.tsx` (`<Icon name="…"/>`): 24×24 viewBox, `fill:none; stroke:currentColor; stroke-width:1.6`, round caps and joins, drawn at 18px.
- Icon libraries, emoji-as-icons, and icon paths copied from another app are forbidden. A new icon gets added to the sprite in the same style.

## 3. Component kit contract (`src/ui/kit/`)

> The kit arrives with the reskin PR. Until that PR is merged, new UI MUST use the existing global class names, which the reskin restyles. After the merge, new UI MUST use the kit.

- New screens and chapters MUST build their UI from the kit (exported from `src/ui/kit/index.ts`). A parallel component that does the same job as a kit component is forbidden. Improve the kit instead.
- Kit components MUST be presentational, accept `className` and children, and use only tokens.
- The legacy global classes (`.btn`, `.btn.primary`, `.btn.ghost`, `.kicker`, `.callout`, `.practice`, `.feedback`, `.feedback.good`, `.choice`, `.choice.on`, `.hint-note`, `.solution`, `.trace`, `.trace-hot`, `.trace-dim`, `.art-label`, `.art-faint`, `.node`, `.node-hot`, `.art-bg`, `.tool`, `.tool-head`, `.answer-row`, `.lede`, `.notebook`) MUST keep working and MUST NOT be renamed or removed. They live in `legacy.css`.
- The names and props of exported UI components (`Practice`, `Workbench`, `CircleTools`, `TriangleTool`, `Schematic`, `Art`, `Badge`, `Logo`, `Battery`, `Resistor`, `Tex`, `Rich`, the page components) MUST NOT change. New props MUST be optional.

| Component | Contract |
|---|---|
| `Button` | variants `primary` (ink pill), `accent` (accent-ink pill, **at most one per view**), `ghost`, `quiet`. Sizes `md` (min-h 46) and `sm` (min-h 38). Optional icon. `aria-pressed` styling. Active `translateY(1px)`, disabled opacity .45 |
| `IconButton` | 34px circle, `line` variant. `aria-label` is required |
| `Kicker`, `SectionHead` | numbered mono kicker, then h2 and lead, max 760px |
| `Frost` | frosted panel |
| `Card` | raised paper card with an `accent` option. Slots: `icon`, `kicker`, `title`, body, `cta` |
| `Steps` | numbered rows: serif accent numeral, rule between rows |
| `Feats` | icon, title, and one line per row, separated by rules |
| `Block` | editorial row with a 180–250px title column and content beside it. One column at ≤980px |
| `Tiles` | hairline-grid stat tiles: mono label, serif value. 6 columns, then 3 at ≤1180px and 2 at ≤640px |
| `Chip` / `Dot` | 26px (22px sm) numbered circle; 9px status or kind dot (`done`, `open`, `locked`) |
| `Seg`, `Toggle`, `Toolbar` | segmented pill group, pill toggle (pressed uses `--accent-soft`), frosted toolbar with 1×20px separators |
| `Rail` / `RailCard` | horizontal scroll-snap rail. The current item uses `aria-current`, a paper-hi background, and a 22×2px accent underline. Locked items show a lock |
| `ProgressSegments` | 3px segments: `is-cur`, `is-ok`, `is-hint`, `is-skip` |
| `Meter`, `Level` | 6px XP bar; 3-bar level/difficulty pill |
| `Feedback` | tones `ok`, `bad` (with a nudge), `hint`, `info`. Lives in an `aria-live="polite"` region |
| `Tip`, `Toast`, `Sheet`, `Dialog` | dark tooltip; dark toast; mobile bottom sheet; light-scrim dialog with focus trap, Esc to close, and focus returned on close |
| `Instrument` | dark mono readout panel |
| `Field`, `ChoiceList` | paper input (h 46, unit suffix, accent focus ring); full-width choices driven by arrow keys and Enter/Space |
| `UnitTheme`, `useUnit` | apply the unit accent |
| `ArtCallout` (in `art.tsx`) | numbered chip, a 1.5px leader line, and a 7px dot for labeling diagram parts |

## 4. Per-screen layout patterns

- **Header:** sticky at 56px. Transparent over the Home stage, then solid on scroll (`rgba(241,234,220,.88)` plus blur plus a `--rule-soft` border), switched by an IntersectionObserver. The brand mark sits on the left. Nav (`Path · Bench · Progress · About`) has a 1.5px accent underline that scales in. A single frosted status pill shows level, XP `Meter`, and streak, each with a text equivalent. The header MUST NOT wrap past 2 rows on mobile. A skip link is required.
- **Footer:** `--rule` top border with a tint. Brand and a positioning line, nav, and back-to-top.
- **Home:** a full-bleed SVG stage (`100svh`, min 640) with an original bench scene on a faint blueprint grid. A floating `Frost` info card sits top-left, and a bottom dock holds a `Toolbar` over a chapter `Rail`. Picking a rail card swaps the info card's content. Below the stage come editorial numbered sections.
- **Path:** a `SectionHead`, then chapters grouped into **unit bands**, each with the unit accent and a `Meter`. Chapters are `Block`s: number, thumbnail, status on one side; title, blurb, and a numbered lesson list (done / open / locked with its reason, plus tags for boss, outline, tool, bench) on the other.
- **Lesson:** wrapped in `UnitTheme`. A mono breadcrumb kicker, then h1 and a serif summary, then a sticky lesson `Rail`. The reading column is ≤760px. Callouts get a 2px accent left bar. Art sits in stage frames. A completion `Card` offers Next lesson. Lessons MUST NOT sit in a dark or boxed "notebook" container.
- **Practice:** a raised `Card` in a tinted band, with `ProgressSegments` above a serif prompt, then `Field` plus Check, or a `ChoiceList`. Hints are revealed one at a time as `Feedback tone="hint"` rows. "Show me the solution" MUST stay clearly labeled and MUST keep voiding XP. Feedback is live, and a toast shows +XP.
- **Boss:** an accent header card, segments spanning all the problems, and a badge-reveal `Dialog` on clear (one subtle pulse, no confetti spam).
- **Workbench:** a stage frame holding a bench bar (Run, then ghost actions), palette (208px), canvas, and side panel (320px, with Mission / Inspect / Readout tabs and an `Instrument`). Paper grid, ink wires, accent live current. On mobile the palette becomes a chip row and the side panel becomes a `Sheet`.
- **Tools:** a `Card` with the figure in a stage frame and the controls plus an `Instrument` readout beside it. Figure on top on mobile.
- **Progress:** `Tiles` for stats, a badge shelf (earned pieces in the unit accent; unearned ones are outlined with a lock), and per-unit `Meter`s. Reset is a quiet `--bad-ink` button with confirmation.
- **About:** editorial copy and a comparison-table pattern (scroll region, mono headers, sticky first column).
- **Level-up:** a `Dialog` with a big serif level number.

## 5. Vector art rules

- All art MUST be **original** SVG drawn for Voltage Academy, as light ink-on-paper line art. Main lines are `--ink` 1.6–2px. Highlights are `--accent` 2.4px. Dim lines are `rgba(29,27,22,.28)`. Labels are mono 12–13px. Backgrounds are `--paper-hi` with an optional faint 20px grid.
- Art MUST NOT include copyrighted or trademarked characters, mascots, logos, or brand marks. That covers the reference demo's branding, board makers' logos, and university branding.
- Code, text, icons, images, 3D models, or SVG paths from the reference demo or any other app MUST NOT be copied.
- Every illustration MUST have `role="img"` and an `aria-label`. Badges MUST share one original medal shape, with earned or unearned shown by a class.
- Commissioned art (Violet The Artist) MUST be restyled to the tokens before it ships.
- The stage is SVG. WebGL and 3D libraries MUST NOT be added without a rule change here.

## 6. Motion

- Color, border, and background transitions run 160ms. The nav underline runs 220ms `ease`.
- Entrances use `panelIn`: 280ms `cubic-bezier(.2,.7,.2,1)` from `opacity 0, translateY(6px)`. Content swaps use `headIn`: 500ms, staggered 40ms.
- Wrong-answer `nudge` runs 300ms. Toast fade runs 250ms. Only the live-wire `flow` and electron drift may loop.
- Under `prefers-reduced-motion: reduce`, every animation and transition MUST be effectively disabled, and `scroll-behavior` set to auto.
- Bouncy or elastic easing, parallax, autoplaying loops beyond the two above, and confetti bursts are forbidden.

## 7. Accessibility

- Text contrast MUST be ≥4.5:1, and large text ≥3:1, against `--paper` **and** `--paper-lo`. A contrast unit test enforces this on tokens.
- Every interactive element MUST show `:focus-visible { outline: 2px solid var(--accent-ink); outline-offset: 2px }`. `outline: none` without a replacement is forbidden.
- Everything MUST be keyboard-operable: nav, rails (arrows plus Home/End), segmented controls, choices, hints, dialogs, and the bench (pins and cells focusable).
- Feedback and XP toasts MUST sit in `aria-live="polite"` regions. Dialogs MUST have `role="dialog"`, `aria-modal`, a labelled title, a focus trap, and Esc to close. Every `IconButton` MUST have an `aria-label`.
- Tap targets MUST be ≥44×44px on mobile. Zoom MUST NOT be disabled. Layout MUST hold at 200% zoom.
- A print stylesheet hides the header, dock, and bench.

## 8. Mobile breakpoints

| Width | Behavior |
|---|---|
| ≤1180px | tiles drop to 3 columns, toolbar tightens |
| ≤1040px | toggle labels become icon-only (with accessible text) |
| ≤980px | `Block`, two-column section heads, and card grids drop to 1 column |
| ≤860px | stage: info card pinned under the header, dock full-width; sub-panels become a bottom `Sheet` |
| ≤640px | 52px header, short nav labels, 2-column tiles, full-width CTAs |
| ≤370px | brand text visually hidden but still read by screen readers |

- No route MAY scroll horizontally at 390px. Only rails and tables MAY scroll sideways.
- Every layout MUST be checked at **1440×900 and 390×844**.

## 9. Content guardrails (UI side)

- The "practice beside your college course, not instead of it" message MUST stay visible on Home and About.
- Course numbers and university names or branding MUST NOT appear anywhere in the UI.
- UI MUST NOT hand out answers. Hints stay three tiers, revealed one at a time, and solutions stay labeled and void XP.

---

## Every PR must

- [ ] Use tokens and the kit only. No ad-hoc colors, fonts, shadows, or radii.
- [ ] Stay light theme only.
- [ ] Include screenshots of every changed screen at **desktop 1440** and **mobile 390**.
- [ ] Pass contrast: the token contrast test passes, and new text colors are ≥4.5:1.
- [ ] Make no runtime CDN, font, or third-party network calls. Everything is self-hosted from npm.
- [ ] Keep keyboard and focus working, and respect reduced motion.
- [ ] Use only original art. No copied assets, no copyrighted characters, no outside branding.
- [ ] Pass `npm test` and `npm run build`.
