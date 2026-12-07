# Chapter 10 art briefs

For Violet. These are the shipping SVGs for Chapter 10 (Phasors and impedance). Replacing the file at the path below swaps the picture; the lesson code only knows the art key.

Palette is the design-system tokens, not baked-in hex. This chapter is unit E (AC circuits), so active phasors, capacitive elements, and impedance hypotenuses use `--accent` / `--accent-ink`, AC voltage sources use `--k-pwr`, inductive elements and imaginary projections use `--k-sig`, angle arcs use `--k-ctl`, Pythagorean checks use `--k-ana`, paper is `--paper` and `--paper-hi`, and ink is `--ink`. The SVG files use those CSS custom properties and are inlined so `<UnitTheme>` sets them. Type is Source Serif 4 for captions and JetBrains Mono for numbers and symbols. No copied assets, logos, mascots, or school marks. Mood: a calm lab notebook, warm paper, thin ink lines.

Heroes are 640×280 with a small `10` chip in the corner. The badge is 72×72.

| File | Where it shows | Scene |
|---|---|---|
| `public/art/chapter-10/phasor-arrow.svg` | Chapter 10 card (`art: "phasor"`), and Lesson 1 (Rectangular, polar, and the four names) | Complex plane showing a Quadrant II phasor arrow (`-3 + j4` / `5 ∠ 126.9°`) with dashed rectangular legs, angle arc from the positive real axis, and a side card pairing rectangular and polar (`atan2`) spellings plus the negative-`r` form. Caption: One arrow, two spellings: rectangular a + jb and polar r ∠ θ. |
| `public/art/chapter-10/impedance-parts.svg` | Lesson 4 (Impedance) | Three side-by-side paper cards comparing resistor (`ZR = R ∠ 0°`), capacitor (`ZC = −j/(ωC)`, `−90° · I leads V`), and inductor (`ZL = +jωL`, `+90° · V leads I`), each with its schematic symbol and complex-plane arrow. Caption: Multiplying by j rotates 90°: capacitors sit at −90°, inductors at +90°. |
| `public/art/chapter-10/series-rc-ac.svg` | Lesson 5 (Series RC in AC) | Series RC AC loop (`Vs ∠0°`, `R`, `−jXc`, loop current `I ∠ (−θZ)`) on the left beside its fourth-quadrant impedance triangle (`R`, `−Xc`, hypotenuse `|Z| = √(R² + Xc²)`, angle `θZ`) and Pythagorean voltage check `√(VR² + VC²) = Vs`. Caption: Series impedances add as vectors; VR and VC combine by Pythagoras. |
| `public/art/chapter-10/boss-impedance.svg` | Lesson 6 (Boss: one series impedance) | AC series network (`Vs, f`, resistor `R`, reactive block `±jX`, current `I ∠ φI`) pointing into a 4-step phasor checklist card ending in the green Pythagorean verification `√(VR² + VX²) = Vs`. Caption: Frequency and part values set both current amplitude and phase. |
| `public/art/chapter-10/badge.svg` | Path (once earned), Progress, and the award card on the boss | Circle, paper-hi fill, Unit E accent ring, complex axes with an accent phasor arrow and phase arc, labeled `PHASOR`. The screen name is "Phasor Pilot". |

Problem diagrams are drawn in code (`src/ui/lab-schematic.tsx`) so generated source voltages, frequencies, resistors, capacitors, and inductors change on every play. They use the same token palette. They are not these files.
