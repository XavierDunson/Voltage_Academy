# Chapter 7 art briefs

For Violet. These are the shipping SVGs for Chapter 7 (Thévenin and Norton). Replacing the file at the path below swaps the picture; the lesson code only knows the art key.

Palette is the design-system tokens, not baked-in hex. This chapter is unit B (DC circuits), so highlighted terminals, active load paths, and transformation arrows use `--accent` / `--accent-ink`, voltage sources use `--k-pwr`, current sources use `--k-sig`, verified predictions use `--k-ana`, paper is `--paper` and `--paper-hi`, and ink is `--ink`. The SVG files use those CSS custom properties and are inlined so `<UnitTheme>` sets them. Type is Source Serif 4 for captions and JetBrains Mono for numbers and symbols. No copied assets, logos, mascots, or school marks. Mood: a calm lab notebook, warm paper, thin ink lines.

Heroes are 640×280 with a small `07` chip in the corner. The badge is 72×72.

| File | Where it shows | Scene |
|---|---|---|
| `public/art/chapter-07/original-circuit.svg` | Lesson 1 (Voltage with the load removed) — first figure | The full loaded network: a 15 V battery (`--k-pwr`), 300 Ω and 600 Ω divider, 50 Ω output resistor inside a dashed network boundary, and a load `RL` (`--accent`) connected across open-circle terminals `a` and `b`. Caption: Start with the full circuit and mark terminals a and b. |
| `public/art/chapter-07/load-removed.svg` | Lesson 1 (Voltage with the load removed) — second figure | The exact same circuit with `RL` lifted off. `R3` is marked `I = 0 A (0 V drop)`, and a paper callout beside open terminals `a (+)` and `b (−)` reads `Voc = 10 V`. Caption: Lift the load off: open-circuit voltage is Vth. |
| `public/art/chapter-07/sources-off.svg` | Lesson 2 (Resistance with sources off) | The exact same circuit with `Vs` replaced by a vertical accent short wire labeled `Vs → short`, looking back into terminals `a` and `b` to show `Rth = 250 Ω` (`(R1 || R2) + R3`), plus a signal-blue callout box noting `Is → open gap`. Caption: Zero the sources, then look back into a and b. |
| `public/art/chapter-07/thevenin-norton.svg` | Chapter 7 card (`art: "thevenin"`), and Lesson 3 (Norton, the current twin) | Side-by-side paper cards: Thévenin (`10 V` in series with `250 Ω`) on the left, Norton (`40 mA` current source in parallel with `250 Ω`) on the right, linked by a double-headed accent arrow labeled `IN = Vth/Rth` and `same Rth`. Caption: Same two terminals, two interchangeable twins. |
| `public/art/chapter-07/black-box.svg` | Lesson 4 (Boss: a black box) | A sealed two-terminal box (`?`) with terminals `a` and `b` pointing into a bench-readings card listing two test loads `(V1, I1)` and `(V2, I2)` and a green prediction line `predict RL3 → I3`. Caption: Two load measurements unlock every other load. |
| `public/art/chapter-07/badge.svg` | Path (once earned), Progress, and the award card on the boss | Circle, paper-hi fill, accent ring, sealed two-terminal box with `a`/`b` pins and an equivalence bar inside, labeled `EQUIV`. The screen name is "Black-Box Solver". |

Problem diagrams are drawn in code (`src/ui/lab-schematic.tsx`) so generated resistor and voltage values change on every play. They use the same token palette. They are not these files.
