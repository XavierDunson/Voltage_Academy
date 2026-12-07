# Chapter 9 art briefs

For Violet. These are the shipping SVGs for Chapter 9 (Sine waves and the unit circle). Replacing the file at the path below swaps the picture; the lesson code only knows the art key.

Palette is the design-system tokens, not baked-in hex. This chapter is unit E (AC circuits), so primary sine traces, radius vectors, and leading waves use `--accent` / `--accent-ink`, reference waves and projection lines use `--k-sig`, negative-lobe shading uses `--k-pwr`, paper is `--paper` and `--paper-hi`, and ink is `--ink`. The SVG files use those CSS custom properties and are inlined so `<UnitTheme>` sets them. Type is Source Serif 4 for captions and JetBrains Mono for numbers and symbols. No copied assets, logos, mascots, or school marks. Mood: a calm lab notebook, warm paper, thin ink lines.

Heroes are 640×280 with a small `09` chip in the corner. The badge is 72×72.

| File | Where it shows | Scene |
|---|---|---|
| `public/art/chapter-09/unit-sine.svg` | Chapter 9 card (`art: "sine"`), and Lesson 1 (The circle your sine wave comes from) | A unit circle at `θ = 30°` on the left with `cos θ` and `sin θ` legs and a dashed horizontal projection carrying `y = sin θ` across to one cycle of a sine wave on the right. Caption: A sine wave is a circle point's height, traced forward in time. |
| `public/art/chapter-09/phase-shift.svg` | Lesson 3 (Phase as a head start) | A unit circle snapshot at `t = 0` showing reference point `A (0°)` (`--k-sig`) and leading point `B (+φ)` (`--accent`) beside two same-frequency waves where `B` reaches its peak `Δt` earlier (to the left of `A`). Caption: A head start on the circle shifts the wave left in time. |
| `public/art/chapter-09/peak-rms.svg` | Lesson 4 (Average, peak, and peak-to-peak) | One cycle of a sine wave with lightly shaded positive and negative lobes, `+A (peak)` height arrow, dashed `Vrms = A / √2` reference level, and right-hand `Vpp = 2A` bracket. Caption: Signed area cancels to zero; squared power heats on both halves. |
| `public/art/chapter-09/scope-read.svg` | Lesson 5 (Boss: read a scope) | An ink-on-paper oscilloscope screen (`2 V/div`, `2.5 ms/div`) showing a 6 V peak, 100 Hz (`T = 4 div`) trace leading the dashed `0°` reference by `0.5 div` (`+45°`). Caption: Count divisions, apply the scales, and read all four numbers. |
| `public/art/chapter-09/badge.svg` | Path (once earned), Progress, and the award card on the boss | Circle, paper-hi fill, accent ring, miniature oscilloscope screen with centered reticle and accent sine wave, labeled `SCOPE`. The screen name is "Scope Reader". |

Problem oscilloscope traces are drawn dynamically in code (`src/ui/lab-schematic.tsx`, `kind: "scope"`) so generated division scales, periods, amplitudes, and phase shifts update on every play. They use the same token palette. They are not these files.
