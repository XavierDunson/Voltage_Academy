# Chapter 5 art briefs

For Violet. These are the shipping SVGs. Replacing the file at the path below swaps the picture; the lesson code only knows the filename.

Palette is the design-system tokens, not baked-in hex. This chapter is unit B (DC circuits), so live current and the accent are the unit accent (`--accent` / `--accent-ink`), sources use `--k-pwr`, paper is `--paper` and `--paper-hi`, and ink is `--ink`. The SVG files use those variables and are inlined so the unit wrapper can set them. Type is Source Serif 4 for the sentence and JetBrains Mono for the numbers. No characters from anywhere else, no logos, no school marks. Mood: a quiet desk, warm paper, thin ink lines. Not a cartoon, not a textbook plate.

Heroes are 640×280. The badge is 72×72. Each hero has a small `05` chip in the corner so the set stays one family.

| File | Where it shows | Scene |
|---|---|---|
| `public/art/chapter-05/junction.svg` | Chapter card, and the KCL lesson | A charger brick, one cable into a teal junction, then a split: up to a phone (the screen) and down to a small battery shape. Caption: the junction doesn't keep any. |
| `public/art/chapter-05/loopwalk.svg` | KVL lesson | One loop. Rust battery marked "rise", two resistor drops, four little bulbs along the top wire, a dashed teal arrow that walks the loop. Caption: what goes up comes back down. |
| `public/art/chapter-05/splitv.svg` | Voltage-divider lesson | Adapter, R1 on top, R2 on the bottom, a teal tap labeled Vout feeding a tiny desk lamp. |
| `public/art/chapter-05/spliti.svg` | Current-divider lesson | A hub, one thick teal arrow in, then a thick share and a thin share. The easier path is the thicker one. |
| `public/art/chapter-05/twolaws.svg` | Both-laws lesson | A cord resistor, then two branches. A teal "KVL" chip on the walk and an ink "KCL" chip on the node. |
| `public/art/chapter-05/strip.svg` | Boss lesson | A 12 V brick, a dark power strip with three sockets, a lamp, a phone, and a short string of lights. Caption: one cord, three loads, both laws. |
| `public/art/chapter-05/badge.svg` | Path (once earned), Progress, and the award card on the boss | Circle, paper fill, teal ring, three branches from a node, the word KEEPER. The screen name is "Kirchhoff's Keeper". |

Problem diagrams are drawn in code (`src/ui/lab-schematic.tsx`) so the numbers can change. They use this same palette. They are not these files.
