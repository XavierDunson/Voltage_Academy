# Chapter 12 art briefs

For Violet. These are the shipping SVGs for Chapter 12 (Boolean algebra and gates). Replacing the file at the path below swaps the picture; the lesson code only knows the art key.

Palette is the design-system tokens, not baked-in hex. This chapter is Unit C (Digital logic), so active logic wires, output bubbles, and key highlights use `--accent` / `--accent-ink`, secondary branches use `--k-sig`, alert/sensor lines use `--k-pwr` and `--k-ctl`, paper is `--paper` and `--paper-hi`, and ink is `--ink`. The SVG files use those CSS custom properties and are inlined so `<UnitTheme>` sets them. Type is Source Serif 4 for captions and JetBrains Mono for gate labels, bits, and Boolean expressions. No copied assets, logos, mascots, or school marks. Mood: a calm lab notebook, warm paper, thin ink lines.

Heroes are 640×280 with a small `12` chip in the corner. The badge is 72×72.

| File | Where it shows | Scene |
|---|---|---|
| `public/art/chapter-12/logic-gates.svg` | Chapter 12 card (`art: "logic-gates"`), and Lesson 1 (Truth tables and basic gates) | Six standard IEEE/ANSI gate symbols in two clean rows (`NOT`, `AND`, `OR` above; `NAND`, `NOR`, `XOR` below) with accent output leads, inversion bubbles, and mono Boolean formulas. Caption: Six standard gates turn clean voltage levels into Boolean rules. |
| `public/art/chapter-12/boolean-laws.svg` | Lesson 2 (Boolean laws and simplification) | Before-and-after absorption diagram: a two-gate `A + A·B` circuit on the left (with the redundant `A·B` branch dashed in `--ink-3`), an accent `A(1 + B)` arrow in the center, and a single clean wire `A → Y` (zero gates) on the right. Caption: Boolean laws prune redundant gates, keeping every row identical. |
| `public/art/chapter-12/demorgan.svg` | Lesson 3 (De Morgan's laws and bubble pushing) | Stacked bubble-pushing equivalences: `NAND` (`(A · B)'`) `≡` inverted-input `OR` (`A' + B'`) in `--accent` above, and `NOR` (`(A + B)'`) `≡` inverted-input `AND` (`A' · B'`) in `--k-sig` below, with concise mono side notes. Caption: Push a bubble through a gate: AND and OR swap sides. |
| `public/art/chapter-12/gate-circuit.svg` | Lesson 4 (Tracing and building gate circuits) | A two-stage 3-input combinational circuit (`A = 1`, `B = 0`, `C = 1`) with Stage-1 `XOR` (`P = 1`) and `OR` (`Q = 1`) feeding Stage-2 `AND` (`Y = 1`), beside a compact active-rows (minterms) truth-table card highlighting row `1 0 1 | 1`. Caption: Label every intermediate wire and trace bits from inputs to output. |
| `public/art/chapter-12/boss-interlock.svg` | Lesson 5 (Boss: the lab safety interlock) | A three-sensor hardware interlock panel (`D · DOOR`, `E · E-STOP`, `K · KEY`) wired into Stage-1 `NOR` `(D'+E)'` and `NAND` `(D'·K')'` feeding Stage-2 `AND` and an accent `ENABLE` indicator panel. Caption: Three sensors, three gates: simplify before powering up. |
| `public/art/chapter-12/badge.svg` | Path (once earned), Progress, and the award card on the boss | Circle, paper-hi fill, accent ring, crisp NAND-gate emblem with accent output bubble, labeled `GATE`. The screen name is "Gate Keeper". |

Problem gate diagrams are drawn dynamically in code (`src/ui/lab-schematic.tsx`, `kind: "logic-gates"`) so generated input bits, gates, and inversion bubbles update on every play. They use the same token palette. They are not these files.
