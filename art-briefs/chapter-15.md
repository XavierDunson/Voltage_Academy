# Chapter 15 art briefs

For Violet. These are the shipping SVGs for Chapter 15 (Flip-flops and state machines). Replacing the file at the path below swaps the picture; the lesson code only knows the art key.

Palette is the design-system tokens, not baked-in hex. This chapter belongs to unit C (Digital logic), so active flip-flop loops, rising clock edges, and the active state bubble use `--accent` / `--accent-ink`, complementary outputs and setup windows use `--k-sig`, forbidden/stop indicators use `--k-pwr`, paper is `--paper` and `--paper-hi`, and ink is `--ink`. The SVG files use those CSS custom properties and are inlined so `<UnitTheme>` sets them. Type is Source Serif 4 for captions and JetBrains Mono for state codes and timing symbols. No copied assets, logos, mascots, or school marks. Mood: a calm lab notebook, warm paper, thin ink lines.

Heroes are 640×280 with a small `15` chip in the corner. The badge is 72×72.

| File | Where it shows | Scene |
|---|---|---|
| `public/art/chapter-15/latches.svg` | Lesson 1 (From gates to memory: SR and D latches) | Cross-coupled NOR SR latch schematic on the left with `S`, `R`, `Q`, and `Q̄` feedback loops beside a four-row truth summary (`Hold`, `Set`, `Reset`, `Forbidden`). Caption: Cross-coupled NOR feedback remembers one bit after inputs drop. |
| `public/art/chapter-15/dff-edge.svg` | Lesson 2 (Edge-triggered D flip-flops and timing) | Rising-edge D flip-flop symbol on the left beside `CLK`, `D`, and `Q` waveforms highlighting the `t_su` / `t_h` sampling window and `t_CQ` propagation delay. Caption: An edge-triggered flip-flop samples D only on the rising clock edge. |
| `public/art/chapter-15/counters.svg` | Lesson 3 (T, JK flip-flops, and synchronous counters) | Three chained `T=1` toggle flip-flop stages on the left beside aligned `CLK`, `f/2`, `f/4`, and `f/8` square waves on the right. Caption: Each toggle stage divides the clock by two; n bits count to 2ⁿ. |
| `public/art/chapter-15/fsm-diagram.svg` | Chapter 15 card (`art: "ff-fsm"`), and Lesson 4 (Finite-state machines: Moore and Mealy) | Moore block diagram (`Next Logic` → `State Reg (Q1, Q0)` → `Output Decode` with state feedback) beside a four-state bubble ring (`00`, `01`, `10`, `11`). Caption: Moore outputs depend only on the current state inside the register. |
| `public/art/chapter-15/boss-crosswalk.svg` | Lesson 5 (Boss: the campus crosswalk controller) | Top-down campus intersection diagram showing NS/EW lanes and pedestrian crosswalk stripes beside the four-state light schedule and `f_max = 1 / T_min` check. Caption: Size the register, decode the lights, and prove the clock rate fits. |
| `public/art/chapter-15/badge.svg` | Path (once earned), Progress, and the award card on the boss | Circle, paper-hi fill, accent ring, three-node state loop inside the medal, labeled `FSM`. The screen name is "State Keeper". |

Interactive FSM stepping and live state bubbles are drawn dynamically in code (`src/ui/FsmLab.tsx`) using the same CSS custom-property palette. They are not these static SVG files.
