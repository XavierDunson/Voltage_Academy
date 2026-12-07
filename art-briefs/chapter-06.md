# Chapter 6 art briefs

For Violet. These are the shipping SVGs. Replacing the file at the path below swaps the picture; the lesson code only knows the filename.

Palette is the design-system tokens, not baked-in hex. This chapter is unit B (DC circuits), so live current and the accent are the unit accent (`--accent` / `--accent-ink`), sources use `--k-pwr`, paper is `--paper` and `--paper-hi`, and ink is `--ink`. The SVG files use those variables and are inlined so the unit wrapper can set them. Type is Source Serif 4 for the sentence and JetBrains Mono for the numbers. No characters from anywhere else, no logos, no school marks. Mood: a quiet desk, warm paper, thin ink lines. Not a cartoon, not a textbook plate.

Heroes are 640×280. The badge is 72×72. Each hero has a small `06` chip in the corner so the set stays one family.

| File | Where it shows | Scene |
|---|---|---|
| `public/art/chapter-06/sign.svg` | Chapter card, and the passive-sign lesson | A pack and a desk lamp in one loop. Accent current enters the lamp at the terminal marked plus. The pack's plus is sending current out. Caption: current into the plus. |
| `public/art/chapter-06/balance.svg` | Power-balance lesson | A level scale. One pan is labeled heat, the other pack, and the fulcrum is a zero. Caption: the column closes. |
| `public/art/chapter-06/listenv.svg` | Voltage-controlled sources lesson | A knob, a diamond marked with a gain times a voltage, and a small speaker. Caption: it listens to a voltage. |
| `public/art/chapter-06/listeni.svg` | Current-controlled sources lesson | A sensed current on a wire, a dashed lead into a diamond marked with a gain times a current, then a resistor. Caption: it listens to a current. |
| `public/art/chapter-06/twoline.svg` | Substitution lesson | Two short equations on a paper card, and an accent arrow toward the words "only v". Caption: one letter, then the other. |
| `public/art/chapter-06/desk.svg` | Boss lesson | A 10 V brick, a small box with one gain knob, and a lamp, all sitting on a desk line. Caption: one knob, one lamp. |
| `public/art/chapter-06/badge.svg` | Path (once earned), Progress, and the award card on the boss | Circle, paper fill, accent ring, a diamond with a plus, the word SOURCE. The screen name is "Source Keeper". |

Problem diagrams are drawn in code (`src/ui/source-schematic.tsx`) so the numbers can change. They use this same palette. They are not these files.
