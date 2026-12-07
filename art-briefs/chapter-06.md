# Chapter 6 art briefs

For Violet. These are the shipping SVGs. Replacing the file at the path below swaps the picture; the lesson code only knows the filename.

Palette is the design-system tokens, not baked-in hex. This chapter is unit B (DC circuits), so live current and the accent are the unit accent (`--accent` / `--accent-ink`), sources use `--k-pwr`, secondary loops use `--k-sig`, verification marks use `--k-ana`, ground uses `--k-gnd`, paper is `--paper` and `--paper-hi`, and ink is `--ink`. The SVG files use those variables and are inlined so the unit wrapper can set them. Type is Source Serif 4 for the sentence and JetBrains Mono for the numbers and symbols. No characters from anywhere else, no logos, no school marks. Mood: a quiet lab notebook, warm paper, thin ink lines.

Heroes are 640×280. The badge is 72×72. Each hero has a small `06` chip in the corner so the set stays one family.

| File | Where it shows | Scene |
|---|---|---|
| `public/art/chapter-06/two-nodes.svg` | Chapter card, and Lesson 1 (KCL with more than one unknown) | A two-node resistor ladder fed by `Vs`, with `V1` and `V2` pill labels over the two junctions, ground marked `0 V`, and an accent branch arrow showing `(V1 − V2) / R2` across the shared resistor. Caption: Two nodes, two equations, one shared branch. |
| `public/art/chapter-06/two-loops.svg` | Lesson 2 (Two loops that share a resistor) | Two adjacent rectangular loops sharing a vertical center resistor `Rm`. Clockwise dashed loop arrows `I1` (accent) and `I2` (signal blue) run in opposite directions along the shared wall. Caption: The middle resistor feels both loops: I1 − I2. |
| `public/art/chapter-06/solve-pair.svg` | Lesson 3 (Substitution, then elimination) | Two aligned linear equations in a paper card on the left, an accent arrow pointing to a verification card on the right with green checkmarks on both lines. Caption: One pair has to satisfy both equations. |
| `public/art/chapter-06/row-matrix.svg` | Lesson 4 (The same work, written as rows) | An initial 2×2 augmented matrix `[a, −b | e; −c, d | f]` with an accent row-operation arrow `R2 + m·R1` leading to an upper-triangular matrix with a highlighted `0` in the bottom-left entry. Caption: Same elimination, without rewriting the letters. |
| `public/art/chapter-06/two-sources.svg` | Lesson 5 (Boss: two sources) | Left battery `V1` and right battery `V2` both drawn in power red, feeding a shared center node `Vn` and center load `Rm` above ground, with branch current arrows `I1` and `I2`. Caption: Two batteries, one shared node, one system. |
| `public/art/chapter-06/badge.svg` | Path (once earned), Progress, and the award card on the boss | Circle, paper-hi fill, accent ring, 2×2 bracketed matrix with accent diagonal pivots and an open zero in the bottom-left, labeled `SOLVER`. The screen name is "Systems Solver". |

Problem diagrams are drawn in code (`src/ui/lab-schematic.tsx`) so the generated circuit values can change per play. They use the same token palette. They are not these files.
