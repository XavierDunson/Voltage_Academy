# Chapter 8 art briefs

For Violet. These are the shipping SVGs for Chapter 8 (Capacitors and the exponential). Replacing the file at the path below swaps the picture; the lesson code only knows the art key.

Palette is the design-system tokens, not baked-in hex. This chapter is unit F (Transients and RLC), so curves, capacitor plates, inductor coils, and active highlights use `--accent` / `--accent-ink`, supply ceilings and batteries use `--k-pwr`, magnetic fields and negative charge use `--k-sig`, verified targets and slope triangles use `--k-ana`, paper is `--paper` and `--paper-hi`, and ink is `--ink`. The SVG files use those CSS custom properties and are inlined so `<UnitTheme>` sets them. Type is Source Serif 4 for captions and JetBrains Mono for numbers and symbols. No copied assets, logos, mascots, or school marks. Mood: a calm lab notebook, warm paper, thin ink lines.

Heroes are 640×280 with a small `08` chip in the corner. The badge is 72×72.

| File | Where it shows | Scene |
|---|---|---|
| `public/art/chapter-08/rc-curve.svg` | Chapter 8 card (`art: "rc"`), and Lesson 1 (Watch one time constant) | Left panel: charging curve `Vs(1 − e^(−t/RC))` climbing to the dashed `Vs` ceiling with a marker at `t = τ = RC` (`63%`). Right panel: series RC loop with battery `Vs`, resistor `R`, and capacitor `C`. Caption: At one time constant τ = RC, the voltage reaches 63.2% of Vs. |
| `public/art/chapter-08/cap-charge.svg` | Lesson 2 (What a capacitor stores) | Left panel: parallel capacitor plates labeled `+Q` and `−Q` with electric field arrows between them and `Q = CV`, `U = ½CV²`. Right panel: voltage-versus-time graph ramping linearly (`ΔV/Δt` triangle) then flattening (`flat → I = 0`) with `I = C(ΔV/Δt)`. Caption: Current flows only while the capacitor voltage is changing. |
| `public/art/chapter-08/rc-discharge.svg` | Lesson 3 (Discharge, and solving for time) | Left panel: decaying exponential `V0 e^(−t/RC)` crossing `V0/2` at `0.693τ` with a second tick at `τ`. Right panel: three-step natural-log card solving `t = −RC ln(v/V0)`. Caption: Isolate the exponential first, then use ln to bring t down. |
| `public/art/chapter-08/rl-curve.svg` | Lesson 4 (Inductors, briefly) | Left panel: series RL loop with battery `Vs`, resistor `R`, and coiled inductor `L` inside a dashed magnetic field (`B field · U = ½LI²`). Right panel: rising current curve approaching `Vs/R` with marker at `τ = L/R` (`63%`). Caption: An inductor remembers current, climbing with τ = L/R. |
| `public/art/chapter-08/boss-target-time.svg` | Lesson 5 (Boss: how long until 8 V) | Left panel: charging curve crossing a green `8 V` target line at `t = ?`, with a right-hand bracket showing the remaining gap `Vs − 8`. Right panel: four-step solve-and-verify checklist. Caption: Find the remaining fraction first, solve for t, then check it. |
| `public/art/chapter-08/badge.svg` | Path (once earned), Progress, and the award card on the boss | Circle, paper-hi fill, accent ring, miniature charging curve rising toward a dashed ceiling with a dot at `t = τ`, labeled `TAU`. The screen name is "Time Constant". |

Problem diagrams are drawn in code (`src/ui/lab-schematic.tsx`) so generated resistor, capacitor, inductor, and voltage values change on every play. They use the same token palette. They are not these files.
