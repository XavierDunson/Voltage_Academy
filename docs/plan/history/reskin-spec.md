# Status: completed

The warm-paper reskin shipped and was merged in pull request #6 (`cursor/reskin-paper-lab-3c2c`) on 2026-12-07. This file is history. Do not redo the reskin.

---

# Job: Reskin Voltage Academy in the "warm paper lab" style

**Repo:** https://github.com/XavierDunson/Voltage_Academy, base branch `main` (after PR #1 merge, commit `4438617`)
**Branch:** `cursor/reskin-paper-lab`. **PR:** against `main`. **Do not merge.** Xavier merges.
**Stack:** React 19, Vite 6, TypeScript, react-router (HashRouter), KaTeX, Vitest. No backend.
**Hard limits:** no paid services, no runtime CDN or font calls (everything self-hosted through npm), no analytics or trackers, no new accounts.

---

## 0. What this job is

Xavier wants the whole app to look and feel like the reference app **https://robotics-lab-app.vercel.app/#uno** (also see `#esp32`, `#pico`). It's someone else's app. **Copy its visual language and UX patterns. Do not copy its code, text, logos, icons, 3D models, or characters.** Every SVG, icon, and string in Voltage Academy stays original.

The PR is done when every current screen has been redone in that language, no learning behavior has changed, and the PR description has before/after screenshots.

Reference screenshots (desktop 1440 px, mobile 390 px) and the raw CSS the tokens below came from are in the planning folder. They are attached to the job message; if they're missing, open the live site:
`reskin-ref/desktop-*.png`, `reskin-ref/mobile-*.png`, `reskin-ref/style.css`, `reskin-ref/lab.css`.
The current app's screens are in `reskin-before/*.png`.

### The reference's look in one paragraph
Warm off-white "paper" background (`#f1eadc`) with near-black warm ink text (`#1d1b16`). The serif is a book-style old-style face, used large and light (weight 500, tight tracking) for headings. Body text is a plain system sans, and small UPPERCASE monospace "kickers" with a numbered prefix (`01 —— WORKBENCH`) sit above every section. One accent color (teal `#0d7d8a`) changes per selected item. Buttons are fully rounded pills, black ink by default and accent for the main CTA. Panels are "frosted paper": translucent cream, a backdrop blur, a 1 px white inner edge, and a soft warm drop shadow. Layout is editorial: thin hairline rules (`rgba(ink,.09–.16)`) instead of boxes, a sticky header that turns solid once you scroll, a full-bleed interactive stage with a floating info card top-left, and a floating toolbar plus a horizontal card rail ("dock") at the bottom. Motion is restrained (160 ms color transitions, 280–500 ms ease-out slide-ups). It is light-only, calm, and like a lab notebook, not neon "gamer".

Voltage Academy's current look is the opposite: dark green-black (`#101611`), Fraunces and Outfit fonts, copper and mint accents, and boxed cards. **All of that goes.**

---

## 1. Hard rules: what NOT to change

1. **Lesson data:** do not edit lesson content, ids, problems, hints, or order in `src/course/catalog.ts`, `src/course/missions.ts`, or `src/course/types.ts`. (Exception: none. If a type is needed for theming, put it under `src/ui/theme/`.)
2. **Progress:** the key `voltage-academy-progress-v1`, the `chapterId/lessonId` lesson keys, the step keys `${lessonKey}:${problemId}:${seed}`, the XP math, the level thresholds, and the streak logic stay exactly as they are. Don't touch `src/lib/progress.ts`.
3. **`src/lib/**`:** no logic changes to solver, bench, answers, expr, complex, triangle, trig, rng, or format.
4. **Tests:** all 30 existing tests must still pass unmodified. Don't delete or loosen any.
5. **Teaching behavior:** hints stay 3 tiers, revealed one at a time. "Show me the solution" stays labeled and still voids XP. Wrong answers still show the mistake message and the learner retries. Bosses still gate the next chapter. Don't add anything that hands out answers.
6. **Positioning copy:** keep the "supplement to college, not a replacement" message on Home and About. Don't add course numbers or university names or branding anywhere (Xavier's call: no course numbers). The `chapter.college` string currently shows as a kicker on the Path ("Chapter 1 · Precalculus, intro physics…"). In the new design, show it only as small muted secondary text on the chapter detail. Don't edit the string.
7. **Routes:** keep `/`, `/path`, `/learn/:chapterId/:lessonId`, `/bench`, `/progress`, `/about` and the HashRouter.

## 2. Conflict rules (two chapter agents are working in parallel)

Two other cloud agents are working on `main` at the same time:
- **Forward agent:** chapter 5, Kirchhoff's laws.
- **Backward agent:** electromagnetics, chapters 35–37.

They add **new chapter files** (likely under `src/course/chapters/` or similar), small edits to the `CHAPTERS` array in `catalog.ts`, new art scenes, and maybe new `Practice` and `Workbench` usage.

So:
- **Touch only:** `src/styles.css` (or replace it with `src/styles/*.css`), `src/main.tsx` (font and CSS imports only), `index.html` (meta theme-color, favicon), `src/ui/screens.tsx`, `src/ui/Practice.tsx`, `src/ui/Workbench.tsx`, `src/ui/CircleTools.tsx`, `src/ui/TriangleTool.tsx`, `src/ui/schematic.tsx`, `src/ui/art.tsx` (styling and class names, and the shared `Background`; see §6), the new `src/ui/theme/**` and `src/ui/kit/**`, `package.json` (fonts plus optional Playwright devDep), `README.md` (a short "Design system" section), and the new test files.
- **Do not touch:** `src/course/**`, `src/lib/**`.
- **Keep every exported component's name and props the same:** `Practice`, `Workbench`, `CircleTools`, `TriangleTool`, `Schematic`, `Art`, `Badge`, `Logo`, `Battery`, `Resistor`, `Tex`, `Rich`, and the page components. You may add optional props.
- **Keep the existing global class names working** (`.btn`, `.btn.primary`, `.btn.ghost`, `.kicker`, `.callout`, `.practice`, `.feedback`, `.feedback.good`, `.choice`, `.choice.on`, `.hint-note`, `.solution`, `.trace`, `.trace-hot`, `.trace-dim`, `.art-label`, `.art-faint`, `.node`, `.node-hot`, `.art-bg`, `.tool`, `.tool-head`, `.answer-row`, `.lede`, and the rest). Restyle them; don't rename them. New chapter files written against the old names must still look right after the reskin.
- **Rebase on `main` right before opening the PR.** If a chapter PR merged first, its new chapters must render correctly in the new skin. Check them in the screenshots.
- **Expose a theme the chapter agents can adopt** (see §4 and §5). Document it in the README section and in `src/ui/kit/index.ts` doc comments.

---

## 3. Design tokens

Put them in `src/ui/theme/tokens.css` as CSS custom properties on `:root`, and mirror them in `src/ui/theme/tokens.ts` (typed `as const` export) for SVG art that needs a color in JS. **Light theme only.** Set `color-scheme: light` and `<meta name="theme-color" content="#efe7d8">`.

### Color
| Token | Value | Use |
|---|---|---|
| `--paper` | `#f1eadc` | page background |
| `--paper-hi` | `#fbf7ee` | raised cards, inputs, active items |
| `--paper-lo` | `#e8dfcc` | section tint, wells, the bench canvas edge |
| `--ink` | `#1d1b16` | primary text, primary button fill |
| `--ink-hover` | `#38342d` | primary button hover |
| `--ink-2` | `rgba(29,27,22,.78)` (≈ `#4c4942`) | body text on paper (7.5:1) |
| `--ink-3` | `rgba(29,27,22,.62)` (≈ `#6e6a61`) | muted text, kickers (4.5:1 on paper; **don't go lighter**) |
| `--rule` | `rgba(29,27,22,.16)` | hairline rules, card borders |
| `--rule-soft` | `rgba(29,27,22,.09)` | row dividers |
| `--accent` | per unit, default `#0d7d8a` | fills, bars, rings, focus |
| `--accent-ink` | per unit, default `#0b6d79` | accent **text** and accent button fill (≥4.5:1 on paper and paper-lo) |
| `--accent-soft` | accent at 10 % alpha, default `rgba(13,125,138,.10)` | pressed toggles, selection |
| `--on-accent` | `#fffdf7` | text on accent buttons (≥5.8:1) |
| `--ok` / `--ok-soft` / `--ok-ink` | `#2c7a4b` / `rgba(44,122,75,.12)` / `#1f5c38` | correct feedback, done dots |
| `--bad` / `--bad-soft` / `--bad-ink` | `#b24a2c` / `rgba(178,74,44,.11)` / `#8a3519` | wrong-answer feedback (not alarming red) |
| `--hint` / `--hint-soft` | `#8a6415` / `rgba(201,161,74,.16)` | hint lightbulb and hint bar (`#c9a14a` for decorative bars only) |
| `--code-bg` / `--code-ink` | `#211f1a` / `#ece5d6` | dark "instrument" panels: readouts, code, tooltips |
| `--tip-bg` | `rgba(29,27,22,.94)` | tooltips and toasts (text `#f6f1e6`) |

**Signal and wire kinds** (taken from the reference's pin-color system; use them for circuit art and the bench): `--k-pwr #c8402f` (power / + rail), `--k-gnd #2b2823` (ground), `--k-sig #2f6fb5` (signal / current arrow), `--k-ana #2e8b57` (measured or analog), `--k-ctl #d9822b` (control / switch), `--k-nc #9a958a` (inactive). Copper traces become `--ink` lines at 1.6–2 px. "Live" current uses `--accent`.

**Per-unit accent** (the reference switches accent per board; we switch per course unit). Set it on a wrapper with `data-unit="…"` that redefines `--accent`, `--accent-ink`, `--accent-soft`:

| Unit | `--accent` | `--accent-ink` |
|---|---|---|
| A math foundations (precalc) | `#0d7d8a` | `#0b6d79` |
| B DC circuits | `#b8542a` | `#a14924` |
| C digital logic | `#2f6fb5` | `#2a65a4` |
| D calculus pit stops | `#7a4fb3` | `#784eb1` |
| E AC circuits | `#2e8b57` | `#257046` |
| F transients and RLC | `#c0392b` | `#b43528` |
| G electronics | `#d9822b` | `#8f551c` |
| H signals and systems | `#1f7a9c` | `#1b6b89` |
| I electromagnetics | `#5b5fc7` | `#5458b9` |

Put the chapter → unit mapping in **`src/ui/theme/units.ts`** as `unitFor(chapterId: string): UnitId`, with a table for today's 11 chapters (`units`→A; `ohm`, `power`, `networks`, `dividers`, `kirchhoff`, `equivalents`→B; `storage`→F; `ac`, `phasors`→E; `preview`→D) and a **fallback** to A for unknown ids. Chapter agents add one line per new chapter. Don't add fields to `types.ts`.

### Type (all free, OFL, self-hosted via npm `@fontsource/*`)
- **Serif (headings, big numbers, quiz questions):** `Source Serif 4` (`@fontsource/source-serif-4` weights 400, 500, 600, plus 400 italic). It's the closest free match to the reference's Iowan Old Style. Stack: `"Source Serif 4", "Iowan Old Style", "Palatino Linotype", Palatino, Georgia, serif`.
- **Sans (UI and body):** `Inter` (`@fontsource/inter` 400, 500, 600). Stack: `Inter, system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif`.
- **Mono (kickers, counters, units, readouts, XP numbers):** `JetBrains Mono` (`@fontsource/jetbrains-mono` 400, 500, 600). Stack: `"JetBrains Mono", ui-monospace, "SF Mono", Consolas, monospace`.
- **Remove** `@fontsource/fraunces` and `@fontsource/outfit` and their imports.
- KaTeX keeps its own fonts (already bundled from npm). Set `.katex { font-size: 1.08em; color: var(--ink) }`.

| Role | Spec |
|---|---|
| body | 400 16px/1.55 sans, `--ink`, antialiased |
| h1 (hero / page title) | 500 `clamp(34px, 4vw, 54px)`/1.05 serif, letter-spacing −.015em, `text-wrap: balance` |
| h2 (section) | 500 `clamp(28px, 3.2vw, 42px)`/1.08 serif, −.015em |
| h3 (card title) | 500 `clamp(22px, 2.2vw, 30px)`/1.12 serif, −.01em |
| h4 / block side title | 600 `clamp(19px, 1.8vw, 23px)`/1.2 serif |
| lead | `clamp(17px, 1.45vw, 19px)`/1.55 sans, `--ink-2`, max 62ch |
| summary (lesson intro paragraph) | 400 `clamp(20px, 2.1vw, 26px)`/1.42 serif, max 34em |
| kicker | 500 12px/1.3 mono, uppercase, letter-spacing .09em, `--ink-3`. Numbered variant: `<span class="kicker__n">01</span>` in `--accent-ink`, followed by a 26 px × 1 px rule (`::after`, opacity .55, 12 px side margins) |
| small/meta | 13–13.5px sans `--ink-3` |
| mono numbers | 500 12.5px mono (counters "03 / 06", "Score: 4", "+12 XP") |
| big stat | 500 64px/1 serif (boss score, level number) |

### Spacing, radii, shadows
- `--header-h: 56px` (52 px at ≤640 px). `--gutter: clamp(16px, 3.4vw, 48px)`. Content `.wrap` max 1240 px, `.wrap--wide` 1480 px, `.wrap--read` 760 px for lesson reading.
- Section padding `clamp(72px, 9vw, 128px) 0` with a `1px solid var(--rule-soft)` top rule. Inside lessons use `clamp(28px, 3.4vw, 44px)`.
- Radii: pills 999px. Chips and dots are circles. Small 8–10px (inputs, hint rows, feedback). `--radius: 14px` (tiles, choice buttons). Cards 18px. Feature cards and the stage/bench frame 22px.
- Frost panel:
  ```css
  --frost-bg: rgba(250,246,238,.80);  /* .95 when backdrop-filter is unsupported */
  --frost-blur: blur(22px) saturate(1.25);
  --frost-edge: rgba(255,255,255,.62);
  --frost-shadow: 0 0 0 1px rgba(29,27,22,.07), 0 1px 0 rgba(255,255,255,.75) inset,
                  0 24px 46px -26px rgba(40,28,10,.55), 0 3px 10px -4px rgba(40,28,10,.2);
  ```
- Raised card (`.pcard`): `background: var(--paper-hi); border: 1px solid var(--rule); border-radius: 22px; box-shadow: 0 1px 0 rgba(255,255,255,.7) inset, 0 30px 60px -48px rgba(70,50,20,.55);`. The accent variant gets a 3 px accent bar on the top edge, inset 28 px from each side.
- Stage/bench frame: `border: 1px solid var(--rule); border-radius: 22px; background: radial-gradient(120% 90% at 50% 38%, #fbf7ee 0%, #f1eadc 55%, #e6dcc8 100%); box-shadow: 0 1px 0 rgba(255,255,255,.7) inset, 0 40px 70px -50px rgba(70,50,20,.6), 0 4px 14px -8px rgba(70,50,20,.25);`
- Section tint gradient (Practice/Bench sections): `linear-gradient(180deg, rgba(232,223,204,.5), rgba(232,223,204,.16))`.
- Skeleton shimmer for loading: `linear-gradient(100deg, rgba(29,27,22,.05) 30%, rgba(29,27,22,.11) 50%, rgba(29,27,22,.05) 70%)`, 220 % size, 1.4 s linear.

### Icons
A small **original** inline SVG sprite (`src/ui/kit/Icons.tsx`, `<Icon name="…"/>`): 24×24 viewBox, `fill:none; stroke:currentColor; stroke-width:1.6; stroke-linecap/linejoin: round`, rendered at 18 px. Needed: bolt (brand), path, bench, lesson, flag (mission), hint (lightbulb), check, x, lock, play/run, reset, arrow-right, arrow-up, star/badge, flame (streak), meter, wire, expand, target. Draw them yourself; don't copy the reference's sprite paths.

---

## 4. Component kit (`src/ui/kit/`), exported from `src/ui/kit/index.ts`

Every component is presentational, takes `className` plus children, and uses only tokens. Chapter agents are told to use these.

| Component | Notes |
|---|---|
| `Button` | variants `primary` (ink pill), `accent` (accent-ink pill, the single main CTA per view), `ghost` (transparent, `--rule` 28 % border), `quiet` (text-only). Sizes `md` (min-h 46px, px 22) and `sm` (min-h 38px). Optional leading `icon`. `aria-pressed` styling for toggles. Hover darkens or brightens (`filter: brightness(1.14)` on accent), active `translateY(1px)`, disabled opacity .45. Old `.btn.primary` maps to the `accent` look and `.btn` maps to `ghost`. |
| `IconButton` | 34px circle, `--ink-2`, hover `rgba(ink,.08)`. `line` variant gets a `--rule` border. Always needs `aria-label`. |
| `Kicker` | `n?: string` ("01"), text. Renders the mono uppercase line with the accent number and rule. |
| `SectionHead` | kicker plus h2 plus optional lead, max 760px. |
| `Frost` | the frosted panel (`as` prop). |
| `Card` (`pcard`) | raised paper card. `accent` prop adds the top bar. Slots: `icon` (40px circle, ink or accent fill, paper icon), `kicker`, `title`, children, `cta` (footer row, `margin-top:auto`). |
| `Steps` | numbered list with a top rule. Big serif accent number (20px), bold lead-in plus `--ink-2` text, a soft rule between rows. |
| `Feats` | icon plus title plus line rows separated by rules (reference "Missions / Real wiring / Room to work" block). |
| `Block` | editorial two-column row: left 180–250px title plus muted sub, right content. Top `--rule`. Collapses to one column at ≤980px. |
| `Tiles` | hairline-grid stat tiles (`gap:1px` over a `--rule-soft` background, radius 16). Each `dt` is a mono 11px uppercase label and each `dd` is a serif 19–24px value. 6 columns, 3 at ≤1180px, 2 at ≤640px. |
| `Chip` | 26px (22px `sm`) numbered circle, mono 12px 600, `--paper-hi` with a 1px ink border. Hover or active inverts to ink and paper. Used for step numbers, lesson numbers, and diagram callouts. |
| `Dot` | 9px status or kind dot (`data-kind`), plus states `done` (ok), `open` (accent), `locked` (`--k-nc`, dashed ring). |
| `Seg` | segmented control (pill group, 38px buttons, pressed = `rgba(ink,.1)` plus 600). |
| `Toggle` | pill toggle with an icon. Pressed = `--accent-soft` background with an accent icon. |
| `Toolbar` | frosted pill row of `Seg` / `Toggle` / `Button sm` with 1×20px separators. |
| `Rail` + `RailCard` | horizontal scroll-snap rail of 108–150px cards (thumb plus 2-line name, 12.5px 600). Current item = `aria-current="true"`: paper-hi background, rule ring, small shadow, and a 22×2px accent underline. Rail scrollbar hidden. Shows a lock overlay for locked items. |
| `ProgressSegments` | quiz-style segmented bar: flex of 3px rounded segments. Classes `is-cur` (ink), `is-ok` (ok), `is-hint` (hint gold `#c9a14a`), `is-skip` (bad), default `rgba(ink,.16)`. |
| `Meter` | thin XP bar: 6px tall, `--rule-soft` track, `--accent` fill, radius 999, 400 ms width transition. Mono label. |
| `Level` | pill with 3 ascending bars (difficulty or level), on bars in `--accent-ink`. |
| `Feedback` | tone `ok` / `bad` / `hint` / `info`: icon plus text, 10px radius, 9×12 padding, soft tinted background with the matching ink color. `bad` plays the `nudge` shake (300 ms, ±4px). Use `role="status"` / `aria-live="polite"`. |
| `Tip` | dark tooltip (`--tip-bg`, 9px radius, 13px). |
| `Toast` | dark centered toast, fades in and out (250 ms), `role="status"`. Used for "+12 XP". |
| `Sheet` | mobile bottom sheet: frosted, radius 18, max-height 60 %, slides up 280 ms. |
| `Dialog` | modal for level-up: `--paper-hi` card on a `rgba(241,234,220,.82)` + `blur(6px)` scrim (light scrim, not black), radius 18, focus trapped, Esc closes, focus returns to the trigger. |
| `Instrument` | dark panel (`--code-bg`) with a mono readout table: 1px `rgba(255,255,255,.08)` row rules, values in `#ece5d6`, labels at 50 % alpha. Used for bench readouts and tool readouts. |
| `Field` | label (13px `--ink-2` 500) plus input: `--paper-hi` background, 1px `--rule`, radius 10, h 46, mono value text. Focus = 2px `--accent-ink` ring. Unit suffix in mono `--ink-3` inside the field. |
| `ChoiceList` | choice buttons: full width, left-aligned, `--paper-hi`, 1px `--rule`, radius 14, 12×16 padding. Hover `rgba(253,250,243,.8)` plus ring. Selected = ink border plus Chip inverted. Correct = ok ring, wrong = bad ring plus nudge. Keyboard: arrow keys move, Enter or Space picks. |

Also export `UnitTheme` (`<UnitTheme unit="B">…</UnitTheme>` sets `data-unit`) and `useUnit(chapterId)`.

---

## 5. Screens: layout per screen

Global chrome first, then each route. Desktop is 1440px wide; mobile is 390px.

### 5.0 Header and footer (`Layout`)
- **Header** (`.top`): sticky, 56px. On Home it's transparent over the hero and turns **solid on scroll** (`rgba(241,234,220,.88)` plus `blur(14px)` plus a `--rule-soft` bottom border; use an IntersectionObserver on a sentinel, not a scroll handler). It's always solid on other routes. Left: brand (original bolt-in-circle `Logo` redrawn as a 22px stroke icon in `--accent-ink`, plus "Voltage Academy" in serif 600 18px). Center/right: nav links `Path · Bench · Progress · About` in 14.5px `--ink-2`. Active or hover = `--ink` with a 1.5px accent underline that scales in from the left (220 ms). Far right: a compact **status pill group** in a single frosted pill: `L5` (serif) · XP `Meter` (80px) · streak (flame icon plus "3"). Each has a `title`/aria text ("Level 5, Current tracer", "420 XP, 60 to level 6", "3-day streak").
- **Mobile (≤640px):** brand text drops to 15px. Nav becomes short labels (`Path Bench Me About`, with "Progress" shown as "Me") in 13px with 11px gaps. The status pill moves to a slim second row under the header, or collapses to `L5 · 420`. Never let the header wrap to 3 lines like it does today. At ≤370px hide the brand text visually but keep it readable to screen readers.
- **Skip link** "Skip to the lesson" / "Skip to content" (ink pill, appears on focus).
- **Footer:** `--rule` top, `rgba(232,223,204,.35)` tint, 3 columns (brand plus one-line positioning sentence "Practice beside your college course, not instead of it." / nav / "Back to top" plus mono meta "Original art · MIT"). It stacks on mobile.

### 5.1 Home (`/`, `Landing`)
Make it a **full-bleed stage** like the reference hero:
- Height `100svh` (min 640, max 1100), pulled up under the transparent header. Background is the stage radial gradient plus a faint **original** SVG "bench" scene: a large blueprint grid (`rgba(ink,.06)` 1px lines every 40px) with a big, crisp, original vector circuit (battery, resistors, LED, an animated current dot along the loop in `--accent`) placed right of center. The art stays in `art.tsx` (new `scene` name `hero-bench`; adding a scene is allowed). A top scrim gradient helps the header read.
- **Floating info card** (`Frost`, radius 20, padding 20×24, width `clamp(330px, 29vw, 424px)`, top-left at `gutter` / `header+24px`): meta row (kicker "Unit A · Math foundations" left, mono "Ch 01 / 11" right) → h1 serif "Learn the circuit by building the step before it." (keep current copy) → tagline → actions: accent `Button` "Continue: <next lesson title>" (or "Start chapter 1" on a fresh profile) plus a `Level` pill → a hairline-separated 13.5px muted intro line with the supplement message.
- **Bottom dock** (centered, `gutter` sides, bottom 14px): a `Toolbar` with quick links (`Path`, `Bench`, `Tools`, `Progress` as toggles or ghost buttons, plus an accent "Continue") over a **chapter `Rail`**. One `RailCard` per chapter: a small original thumbnail (the chapter's `Art` at thumbnail scale or a simplified glyph), "01 Math warm-up", a Dot status, and a lock for locked chapters. The current chapter is highlighted with the accent underline. Clicking a card selects it: the info card's text swaps (staggered `headIn` animation, 40 ms steps) to that chapter's title, blurb, lesson count, and an "Open chapter" CTA. Keyboard: the rail is a `listbox`-like set of buttons with arrow-key roving focus.
- Below the stage, three editorial `section`s with numbered kickers: **01 How it works** (`SectionHead` plus `Feats` with the existing three points: "Every step is yours", "Hints cost, solutions don't pay", "The bench is the check"), **02 The path** (a short preview of the first 6 chapters as `Card`s, linking to /path), **03 Beside your course** (the supplement message plus a link to About). Footer.
- Mobile: the info card pins under the header (left/right 10px, radius 18, h1 `clamp(26px,7.4vw,36px)`, intro hidden). The dock stacks full-width at the bottom: the toolbar's segments become full-width rows and the rail scrolls horizontally with 104px cards. Stage min-height 640.

### 5.2 Path / chapter map (`/path`)
- `SectionHead`: kicker "01 —— The path", h1 "Chapters in the order a first circuits course usually meets them.", lead (keep the copy).
- "How a lesson works" intro becomes an accent `Card` with a `Steps` list (Read → Try the step → Hints if you need them → Boss opens the next chapter) and a "Got it" ghost button (still calls `progressStore.seeIntro()`).
- **Units as bands:** group chapters by `unitFor()`. Each unit gets a band header (unit letter chip plus name in serif h2 plus a progress `Meter` for the unit), wrapped in `UnitTheme` so its accent applies.
- **Chapter rows** as editorial `Block`s, not dark boxes. Left column: big mono chapter number "05", a thumbnail art frame (radius 16, `--paper-hi`, `--rule` border), and a status `Dot` label ("Cleared", "In progress", "Locked: beat the Ch 4 boss"). Right column: kicker (lesson count · minutes), h3 title, blurb, a muted `college` line, the badge if earned, then the **lesson list** as numbered rows (`Chip` number, title, small tags `boss` / `outline` / `tool` / `bench` as mono 10.5px uppercase pills, a right-arrow that fades in on hover like the reference's `.part__go`). Done = ok chip with a check. Open = accent ring. Locked = `--ink-3` text, dashed chip, lock icon, lock hint as a 13px muted second line.
- Boss lesson rows get a subtle accent left bar (3px) and a "Boss" tag.
- Mobile: one column. Thumbnail goes on top at a max height of 160px. The lesson list is full width with 44px min tap height.

### 5.3 Lesson (`/learn/:chapterId/:lessonId`)
Wrapped in `UnitTheme`. Reading uses the reference's **editorial lesson style**:
- Breadcrumb kicker: `Path / Ch 02 Charge, voltage, Ohm / 3 of 6` (mono). Right side: minutes plus `Level` difficulty.
- h1 title, then `summary` serif lead.
- **Lesson rail** (sticky under the header on desktop, a `Rail` of this chapter's lessons as small cards with status). It replaces "go back to path to pick the next lesson". On mobile it scrolls horizontally.
- Reading blocks: max width 760px (`.wrap--read`). `p` 17px/1.65 `--ink-2`. KaTeX display math centered on `--paper-hi` with a 1px `--rule-soft` rounded box. `callout` is a left 2px accent bar, serif 600 title, `--ink-2` text (the reference's `.fact` style). Art blocks are a stage-frame card (§3), full reading width, with a figcaption in 13px muted.
- **Remove the old "notebook" cream-on-dark box.** The whole page is paper now. Keep the `.notebook` class as a neutral wrapper so nested old selectors don't break, but it gets no visual box.
- Outline lessons: a `Card` titled "What this lesson will ask you to do" with `Steps` of the objectives and a muted "Being built" `Level` pill.
- After practice is complete, show a completion `Card` (accent): an ok check icon, "Lesson cleared", XP gained in the mono big stat, and the "Next lesson" accent button (the next open lesson by `isLessonOpen`) plus "New numbers" ghost.
- **Fix while here (UI-only, allowed):** `LessonPage` calls `useEffect` *after* two early `return`s (rules-of-hooks violation). Moving between an open and a locked lesson inside the SPA currently blanks the page (seen while taking the "before" screenshots). Move all hooks above the early returns. Don't change the completion logic itself.

### 5.4 Practice step with hints (`Practice.tsx`)
A raised `Card` in its own tinted section band (`practice` gradient), modeled on the reference's quiz panel:
- Top: a `ProgressSegments` bar across all steps of the problem (cur / ok / hint-used / solution-revealed = `is-skip`). Then kicker "Guided · Step 1 of 2" plus a mono right-aligned "Problem 1 / 3".
- h3 problem title (serif), intro text, then the `Schematic` in a stage frame (light, see §6).
- **Prompt** in serif 20px/1.4 (like `.quiz__q`, a bit smaller for long prompts).
- Number step: `Field` with the unit suffix plus accent `Button` "Check" on one row (it wraps on mobile to a full-width button). Choice step: `ChoiceList`.
- **Hints:** ghost `sm` button with the lightbulb icon, "Hint 1 of 3". Revealed hints stack as `Feedback tone="hint"` rows numbered with `Chip sm`, each sliding in (`panelIn` 280 ms). The XP cost is shown in mono muted next to the button ("hints lower this step's XP").
- "Show me the solution" is a `quiet` button with a warning style (`--bad-ink` text) and stays clearly labeled. When revealed: a dashed-top-rule "Solution" block, and the `ProgressSegments` segment turns `is-skip`.
- Feedback: `Feedback tone="ok"` "That's the one." with a check icon, plus a floating `Toast` "+N XP" on step clear. Wrong = `tone="bad"` with nudge. It's an `aria-live` region.
- Footer row (top `--rule-soft`): "New numbers" quiet button left, mono score right (`XP banked: 12`).
- Done card is the completion card style above.
- Keyboard: Enter submits. After a correct answer, focus moves to the next step's input. After a wrong answer, focus stays in the input with the text selected.

### 5.5 Boss lesson
Same lesson layout, plus:
- An accent `Card` header strip "Boss · clears Chapter N", with a `Level` pill showing 3 bars and the badge preview (greyed until earned).
- `ProgressSegments` spans **all** boss problems.
- On clear: the badge reveal in a `Dialog`. The original SVG badge scales from .9→1 with a 400 ms ease-out and a single subtle accent ring pulse (no confetti spam). Text: "Chapter N badge" and "Next chapter is open", with an accent "Go to Chapter N+1" button and a ghost "Back to the path".

### 5.6 Workbench (`/bench` page plus the embedded `Workbench.tsx`)
Model it on the reference's lab:
- The page section gets `SectionHead` ("01 —— Workbench", h1 "Wire it, then Run.", lead kept) on the left, with `Feats` (Missions / Real wiring / Watch the curve) on the right. That's a 2-column `sec-top` that goes to 1 column at ≤980px.
- The bench is a **stage frame** (radius 22, radial paper gradient, min-height 560 on desktop) with a 3-column grid inside: **palette** 208px | **canvas** fluid | **side panel** 320px. These are separated by `--rule` borders and topped by a **bench bar** (padding 10×14, `--rule` bottom, `rgba(251,248,241,.9)`) holding the title (serif 18px) plus the mission name on the left and on the right an ink pill "Run", ghost pills "Watch the curve", "Clear", and a full-screen `IconButton`.
- Palette: rows of icon (original part glyph) plus name, 10px radius, transparent border; selected = `--paper-hi` plus `--rule` ring plus accent left tick. Erase and Wire tools sit in a separate group below a rule.
- Canvas: paper grid (cells `rgba(ink,.07)` strokes, pins as 7px paper dots with an ink ring; hot pin = accent fill). Wires are ink 2.5px. **Live current** = an `--accent` dashed flow (keep the `flow` animation). Parts are drawn in ink line art with kind colors (+ terminal `--k-pwr`, ground `--k-gnd`). A floating dark hint pill at top center ("Click a pin, then another pin") goes away after the first wire.
- Side panel: tabs (`Seg`) **Mission | Inspect | Readout**. Mission = goal (serif 17px 600), `Steps` checklist with done ticks, and a success `Feedback`. Inspect = the selected part's value `Field`. Readout = an `Instrument` dark panel with node voltages and branch currents in mono, plus the RC curve chart (ink axes, accent curve, `--rule-soft` gridlines).
- Mobile: frame radius 16. The bench bar wraps. The palette becomes a horizontal scrolling chip row above the canvas. The canvas is full-width, with the SVG scaling to fit and pins kept at ≥32px hit targets via transparent hit circles. The side panel becomes a `Sheet` toggled by "Mission" / "Readout" buttons. Run is always visible.
- Don't change any part kinds, the grid size math (`COLS` / `ROWS` / `CELL`), wiring rules, or the solver calls.

### 5.7 Tools (`CircleTools.tsx` unit / sine / convert / demoivre / graph, and `TriangleTool.tsx`)
- Each tool is a `Card` with an "instrument" layout. Left: the SVG figure in a stage frame (square for the unit circle). Right: controls (`Field`s, `Seg` for degree/radian or case SSS/SAS/ASA/AAS/SSA, `Toggle`s for show-labels) and an `Instrument` readout (`dl` as mono rows). Columns are 320px | 1fr today; flip to figure-first, controls on the right, ≥ 1fr | 360px.
- Figure style: paper background, `--rule-soft` grid or polar rings, axes in `--ink-3`, the main vector or angle in `--accent` 2.4px, secondary traces in `--ink` 1.6px, labels in mono 12px `--ink-2`, and the draggable point as a 10px accent dot with a paper ring and a 44px invisible hit area (keyboard: arrow keys nudge the angle by 1°, Shift+arrow by 15°, if a draggable exists; add that only if it's a pure UI addition).
- TriangleTool's SSA ambiguous case: the two triangles in `--accent` and `--k-sig` with a `Seg` to switch, and the "cheat" (formula sheet) as a collapsible `Block` styled like the reference's spec rows.
- Mobile: one column, figure first, max height 70vw.

### 5.8 Progress / badges / XP (`/progress`)
- `SectionHead` kicker "Your record · this browser", h1 "Level 5, Current tracer".
- **Stats as `Tiles`**: Level, XP (with a `Meter` to the next level), Lessons cleared "12 / 23", Streak (current / best), Hints used, Solutions opened.
- **Badge shelf:** a grid of original SVG badges on `--paper-hi` cards (radius 18). Earned = full color in the unit accent. Unearned = an outline-only greyscale with a lock and "Beat the Ch N boss". Each card shows the chapter title in serif 600.
- **Per-unit progress:** a list of units, each a `Meter` plus "3 of 4 chapters".
- "Reset this browser's progress" stays at the bottom as a quiet `--bad-ink` button with its `confirm()`. Optionally upgrade it to the kit `Dialog` with the same wording.

### 5.9 About (`/about`)
- Editorial: `SectionHead` plus the supplement message as a serif `summary`. The chapter → topics table becomes the reference's **comparison table** style: wrapped in a scroll region (`role="region"`, `tabindex=0`, radius 18, `--rule` border), mono uppercase 11.5px header, the sticky first column in `#f6f0e4`, row hover `#f8f3e8`, mono 13px cells. Rows link to the chapter on the path. Keep the "Typical course" column text as-is.

### 5.10 Level-up modal
It uses `Dialog`: a light scrim, a `--paper-hi` card, the big serif level number (64px), the title, the existing sentence, and the accent button "Back to the bench". The card enters with `panelIn`. Esc and the button both close it, and focus returns.

---

## 6. Vector art (`art.tsx`, `schematic.tsx`)
The art keeps its scenes and labels but moves to **light ink-on-paper line art**:
- `.art-bg` / `.bench-bg`: fill `--paper-hi` (no dark plates). Add a faint 20px grid (`rgba(29,27,22,.05)`).
- `.trace` → stroke `--ink` 1.8px. `.trace-hot` → `--accent` 2.4px. `.trace-dim` → `rgba(29,27,22,.28)` 1.4px. `.pipe` → `--k-sig` at 40 % alpha. `.heat` → `--k-pwr`. `.node` → `--paper-hi` fill with an ink stroke. `.node-hot` → `--accent`. `.art-label` → `--ink` mono 13px. `.art-faint` → `--ink-3` 12.5px. `.grid-line` → `rgba(29,27,22,.06)`.
- `.electron` drift animation stays (drawn as `--accent` dots).
- `Logo`: redraw as an original bolt plus circle mark, stroked in `currentColor`.
- `Badge`: redraw as an original medal. An outer ring in the unit accent, an inner paper disc, a serif chapter number, and a thin ink rim. Earned or unearned is shown through a prop with a CSS class, not a different shape.
- The reference's numbered callout pattern (`Chip` plus a 1.5px leader line to a 7px dot) is a great fit for labeling circuit parts. Add an `ArtCallout` helper SVG component in `art.tsx` that new chapters can use.
- Violet The Artist (Xavier's art agent) will supply more original art later. Just make sure `Art` accepts any `<svg>` scene and styles it with tokens.

## 7. Motion
- Color, border, and background transitions: 160 ms. The nav underline: 220 ms `ease`.
- Panel and card entrance `panelIn`: 280 ms `cubic-bezier(.2,.7,.2,1)`, from `opacity 0; translateY(6px)`.
- Info-card content swap `headIn`: 500 ms with the same curve, staggered 40 ms per child.
- Wrong answer `nudge`: 300 ms. Toast fade: 250 ms. Rail thumb scale: 1.42 → 1.54 on hover or current, 300 ms.
- Live wire `flow` and `electron` drift keep looping. Everything else plays once.
- `prefers-reduced-motion: reduce`: kill all animations and transitions (`.001ms`, as in the reference), stop `flow` and `electron`, set `scroll-behavior: auto`.

## 8. Accessibility
- Text contrast ≥ 4.5:1, large text ≥ 3:1. Use the `--accent-ink` values above for any accent **text** (`#0d7d8a` on paper is only 4.06, so it's for fills and bars only). `--ink-3` is the lightest allowed text. `#c9a14a` and the orange `#d9822b` are decorative only.
- Visible focus everywhere: `:focus-visible { outline: 2px solid var(--accent-ink); outline-offset: 2px; border-radius: 6px }`. Never `outline: none` without a replacement.
- Everything keyboard-operable: nav, rail (arrow keys plus Home/End), seg controls, choice lists, hints, the bench (palette by keyboard; placing parts and wiring via keyboard at least for selecting a cell or pin with Tab and Enter, which is already possible if they're buttons; if not, add `tabindex`/`role="button"` to pins and cells **without** changing the logic).
- `aria-live="polite"` for feedback and XP toasts. Dialogs get `role="dialog"`, `aria-modal`, a labelled title, focus trap, and Esc. Every IconButton has an `aria-label`. SVG art keeps `role="img"` plus `aria-label`.
- Tap targets ≥ 44×44px on mobile. Zoom isn't disabled. Layout works at 200 % zoom.
- Respect `prefers-reduced-motion`. A `print` stylesheet hides the header, dock, and bench.

## 9. Mobile behavior (≤860px and ≤640px breakpoints, test at 390×844)
- Breakpoints as in the reference: 1180 (tiles 3 columns, tighter toolbar), 1040 (toggle labels become icon-only), 980 (Blocks, sec-top, and cards go to 1 column), 860 (stage switches to the pinned info card plus a full-width dock, and sub-panels become a bottom `Sheet`), 640 (header 52px, short nav labels, tiles 2 columns, full-width CTAs), 370 (brand text visually hidden).
- No horizontal page scroll at 390px on any route. Only rails and tables scroll sideways.
- Practice: input and Check stack, and hints are full width. Bench as in §5.6. Tools are one column.

## 10. File plan
```
src/ui/theme/tokens.css      # :root tokens, [data-unit] accents, frost fallback
src/ui/theme/tokens.ts       # same values for SVG/JS
src/ui/theme/units.ts        # unitFor(chapterId), UNIT_META (letter, name)
src/ui/kit/*.tsx + index.ts  # components in §4
src/ui/kit/Icons.tsx         # original sprite
src/styles/base.css          # reset, type, layout (.wrap, .section, .kicker…)
src/styles/legacy.css        # old class names restyled to the new look (keeps chapter agents' markup working)
src/styles/screens.css       # per-screen layout
src/main.tsx                 # import fonts + the css files above (replace styles.css import; keep file as a 1-line @import shim or delete it)
```
CSS stays plain (no Tailwind or CSS-in-JS dependency). Class naming follows BEM-ish `block__el--mod` for new classes.

## 11. Tests and checks
1. `npm test`: all 30 existing tests pass, unmodified.
2. `npm run build` (tsc plus vite) passes with no new warnings beyond the existing chunk-size note.
3. Add `src/ui/theme/units.test.ts`: every chapter in `CHAPTERS` resolves to a unit, and unknown ids fall back to A. This catches new chapters that weren't mapped (it's a soft check that warns, not fails, for unmapped ids, so chapter agents aren't blocked).
4. Add `src/ui/theme/contrast.test.ts`: compute WCAG contrast for `--ink`, `--ink-2`, `--ink-3`, and every `--accent-ink`, `--ok-ink`, and `--bad-ink` against `--paper` and `--paper-lo`, read from `tokens.ts`, and assert ≥ 4.5.
5. **Visual smoke test (cheap, do it):** add the devDependency `@playwright/test` and a `npm run shots` script (`scripts/shots.mjs`) that builds, runs `vite preview`, seeds `localStorage['voltage-academy-progress-v1']` with a fixture (chapter 1 cleared, 420 XP, 3-day streak), **reloads**, and screenshots every route in §5 at 1440×900 and 390×844 into `docs/screens/after/`. It must assert that each page has an `h1`, there are no console errors, and `document.documentElement.scrollWidth <= innerWidth` (no horizontal overflow). Don't run it in `npm test`. It's a separate script, and CI isn't required. Routes: `/`, `/path`, `/learn/units/prefixes` (lesson), `/learn/ohm/ohms-law` (practice; open Hint 1 before the shot), `/learn/units/boss-drawer` (boss), `/bench`, `/learn/ac/unit-circle` (unit-circle tool), `/learn/units/triangles` (triangle tool), `/learn/phasors/convert`, `/progress`, `/about`, plus the level-up dialog (seed XP just under a threshold and award once, or render it through a `?demo=levelup` dev-only hook; leave it out of production builds if that's simpler to skip).
6. Run `npx playwright install chromium` only on the agent's own VM. Nothing in the app depends on it at runtime.

## 12. Done criteria (the PR checklist)
- [ ] Every screen in §5 is reskinned: Home stage plus dock plus rail, Path, Lesson, Practice with hints, Boss plus badge dialog, Workbench (page and embedded), all 6 tools, Progress, About, level-up modal, header, and footer.
- [ ] Tokens, units, and kit exist and are documented in the README "Design system" section with a 10-line example of a chapter adopting `UnitTheme`, `Card`, `Steps`, `Feedback`, and `ArtCallout`.
- [ ] Old class names still render correctly (verify with a lesson that only uses old markup).
- [ ] Fonts are self-hosted via `@fontsource`. **Zero** network requests to third-party hosts at runtime (check the Network tab or Playwright request log and list the hosts in the PR: only `localhost`).
- [ ] `npm test` (≥30 tests plus the new ones) and `npm run build` pass. Paste the output tail into the PR.
- [ ] **Before/after screenshots for every route, desktop 1440 plus mobile 390**, embedded in the PR description as a table (before | after). "Before" comes from `main` at `4438617` (same script, pointed at the old build).
- [ ] No lesson data, progress key, `src/lib`, or `src/course` changes (`git diff --stat main -- src/course src/lib` is empty, except new test files under `src/ui/theme`).
- [ ] Rebased on the latest `main`, with any merged chapter-5 or EM chapters rendering in the new skin (screenshot one).
- [ ] Lighthouse-style sanity: no horizontal scroll at 390px, keyboard path through one practice problem works (described in the PR), and reduced-motion respected.
- [ ] Nothing copied from the reference app: no code, text, icons, logos, or models. Say so in the PR.
- [ ] PR opened against `main`, **not merged**, with no paid services or new accounts. If the agent's token can't open the PR (403 last time), push the branch and say so in the final message so the foreman can open it.

## 13. Out of scope
Dark mode, sound, new lessons, curriculum reorder to the UAH sequence (separate job), accounts or sync, 3D or WebGL (the reference uses three.js. **We do not.** Our stage is SVG), and analytics.
