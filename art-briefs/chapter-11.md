# Chapter 11 art briefs

For Violet. These are the shipping SVGs for Chapter 11 (Calculus preview and devices). Replacing the file at the path below swaps the picture; the lesson code only knows the art key.

Palette is the design-system tokens, not baked-in hex. This chapter is unit D (Calculus pit stops), so highlighted curves, active outputs, and framing accents use `--accent` / `--accent-ink`, power rails and LED/supply sources use `--k-pwr`, signal inputs and waveforms use `--k-sig`, control pins use `--k-ctl`, verified HIGH states use `--k-ana`, paper is `--paper` and `--paper-hi`, and ink is `--ink`. The SVG files use those CSS custom properties and are inlined so `<UnitTheme>` sets them. Type is Source Serif 4 for captions and JetBrains Mono for numbers and symbols. No copied assets, logos, mascots, or school marks. Mood: a calm lab notebook, warm paper, thin ink lines.

Heroes are 640×280 with a small `11` chip in the corner. The badge is 72×72.

| File | Where it shows | Scene |
|---|---|---|
| `public/art/chapter-11/devices-overview.svg` | Chapter 11 card (`art: "devices"`), and Lesson 5 (Boss: signal to switch) | Three side-by-side paper cards linked by flow arrows: a diode symbol (`0.7 V` / `LED ≈ 2 V`), an op-amp triangle with `+`/`−` inputs and switch note, and an AND logic gate (`A`, `B` → `Y`). Caption: From slopes to diodes, op-amps, switches, and logic. |
| `public/art/chapter-11/rates-ramps.svg` | Lesson 1 (Rates, in words) | Aligned piecewise-linear `v(t)` ramp (rise `0 → 5 V`, flat plateau, fall `5 → 0 V`) in `--k-sig` above the corresponding stepped `i(t) = C dv/dt` waveform (`+250 mA`, `0 mA`, `−100 mA`) in `--accent`, beside a slope-laws summary card. Caption: Steeper slope means larger current; flat voltage means zero. |
| `public/art/chapter-11/diode-curve.svg` | Lesson 2 (Diodes) | Left card: voltage source `Vs`, limiting resistor `R`, and forward diode `VD` with `I = (Vs − VD)/R`. Right card: Shockley exponential `I–V` curve (`--k-sig`) beside the dashed `0.7 V` constant-drop bench sketch (`--accent`) and `reverse: I ≈ 0` note. Caption: One-way valve: exponential curve, 0.7 V bench sketch. |
| `public/art/chapter-11/transistor-opamp.svg` | Lesson 3 (Transistors and op-amps) | Left card: NPN low-side transistor switch below `Rload` and `+Vcc` with a `--k-ctl` control pin (`OFF / ON`). Right card: op-amp triangle with `Vin`, feedback `Rf` and `R1`, `±Vrail` stubs, and golden-rule / clipping annotations. Caption: Control a load with a pin, or scale a voltage inside the rails. |
| `public/art/chapter-11/logic-gates.svg` | Lesson 4 (A little digital logic) | Left card: 2-stage gate network `Y = (A ∧ B) ∨ ¬C` using D-shaped AND, triangle-plus-bubble NOT, and curved OR symbols. Right card: compact truth-table snippet showing key rows and `8 rows · 5 HIGH`. Caption: High and low voltages turn switches into Boolean algebra. |
| `public/art/chapter-11/badge.svg` | Path (once earned), Progress, and the award card on the boss | Circle, paper-hi fill, Unit D accent ring, active triangle-and-cathode-bar emblem with a power dot, labeled `SCOUT`. The screen name is "Device Scout". |

Problem diagrams are drawn in code (`src/ui/lab-schematic.tsx`) so generated resistor, diode, and op-amp values change on every play. They use the same token palette. They are not these files.
