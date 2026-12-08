# Status

Checked 2026-12-07 against `main` at `cb50efa` (merge of PR #12). Open pull requests that day: [#5](https://github.com/XavierDunson/Voltage_Academy/pull/5), [#7](https://github.com/XavierDunson/Voltage_Academy/pull/7), [#13](https://github.com/XavierDunson/Voltage_Academy/pull/13), [#14](https://github.com/XavierDunson/Voltage_Academy/pull/14).

Update this file in the same PR that starts or finishes a chapter. Path order is the `CHAPTERS` array in `src/course/catalog.ts`. The `number` field is the number the app shows. [ROADMAP.md](ROADMAP.md) is the approved 37-chapter plan. Those two numberings are not the same. Do not renumber either one to match the other.

The repo-root `ROADMAP.md` is a separate running note of the path. For chapter 9 it describes five playable lessons. The mounted chapter does not match that. Trust `CHAPTERS` and this file.

## Overlaps — do not start these

**Two chapter 6s.** `main` chapter 6 is `linear-systems` ("Linear systems"), playable, merged as PR #9 from `antigravity/ch06-linear-systems`. Open [PR #7](https://github.com/XavierDunson/Voltage_Academy/pull/7) (`cursor/chapter-6-dependent-sources-9231`) is also "Chapter 6": active and passive elements and dependent sources. PR #7 was opened before linear systems merged, GitHub reports it not cleanly mergeable, and its text still treats linear systems as a later outline. Dependent sources are not on `main`. Do not open a third chapter 6.

**Chapter 9 is merged and not mounted.** PR #12 (`antigravity/ch09-ac`) added a five-lesson playable chapter in `src/course/chapters/ac.ts`. The merge with chapter 8 left `catalog.ts` serving the older inline chapter: lessons `unit-circle` and `sine-wave` are playable, and phase, peak/RMS, and the scope boss are still outlines. `catalog.ts` imports `acChapter` and does not put it in `CHAPTERS`. `units.ts` imports the chapter 9 bonus and footer and does not register a presentation. The typechecker then fails: art names `ac-phase`, `ac-peak`, and `ac-scope`, and schematic kind `scope`, are not on the shared types. On 2026-12-07, `npm test` had 1 failure (`presentationFor("ac")` is missing) and `npm run build` failed `tsc`. That is unfinished mount work on the merged chapter, not a new chapter.

**Chapters 10 and 11 are open PRs.** [PR #13](https://github.com/XavierDunson/Voltage_Academy/pull/13) (`antigravity/ch10-phasors`) replaces the partial `phasors` chapter with a full playable chapter, including impedance and series RC. [PR #14](https://github.com/XavierDunson/Voltage_Academy/pull/14) (`antigravity/ch11-preview`) replaces the `preview` outline with playable lessons on rates, diodes, transistors and op-amps, a little digital logic, and a boss. GitHub reports both not cleanly mergeable into current `main`. Do not rebuild `phasors` or `preview`. A full op-amp, diode, transistor, digital, or rates chapter overlaps PR #14; wait until that PR is merged or closed.

## How `main` differs from the plan

`CHAPTERS` order on `main`: 1 Math warm-up, 2 Charge voltage Ohm, 3 Power, 4 Series/parallel, 5 Kirchhoff, 6 Linear systems, 7 Thévenin and Norton, 8 Capacitors and the exponential, 9 Sine waves (mounted playable), 10 Phasors (partial), 11 Calculus preview (outline), 15 Flip-flops and state machines (built on branch `antigravity/ch15-flip-flops-fsm`), 16 Rates of change (built on branch `antigravity/ch16-rates`), 17 Accumulation, e and ln (built on branch `antigravity/ch17-accumulation`), 18 Superposition and source transforms (built on branch `antigravity/ch18-superposition`), 19 Operational amplifiers (built on branch `antigravity/ch19-op-amps`), 20 AC steady-state analysis (built on branch `antigravity/ch20-ac-steady-state`), 21 AC power (built on branch `antigravity/ch21-ac-power`), 22 Bits and number systems (built on branch `antigravity/ch22-bits-numbers`), 23 Second-order RLC circuits (built on branch `antigravity/ch23-rlc-second-order`), 24 Model it: a design mini-project (built on branch `antigravity/ch24-design-mini-project`), 25 Semiconductors 101 (built on branch `antigravity/ch25-semiconductors`), 26 Diodes and diode circuits (built on branch `antigravity/ch26-diodes`), 27 BJTs: bipolar junction transistors (built on branch `antigravity/ch27-bjts`), 28 MOSFETs and CMOS logic (built on branch `antigravity/ch28-mosfets`), 29 Small-signal amplifiers (built on branch `antigravity/ch29-small-signal`), then 35 Electric fields, 36 Magnetic fields, 37 Changing fields.

Against [ROADMAP.md](ROADMAP.md):

- Plan chapters 1–3 (prefixes, unit circle, triangles) are not three chapters. Prefixes and a triangles tool lesson are main chapter 1. The unit circle is main chapter 9.
- Plan chapter 4 (charge through power) is main chapters 2 and 3.
- Plan chapter 5 (Kirchhoff plus series/parallel) is main chapters 4 and 5.
- Plan chapter 6 (dependent sources) is not on `main`. It is open PR #7. Main's chapter 6 is linear systems, which is the math the plan puts inside nodal and mesh analysis (plan chapter 7), not that chapter itself.
- Plan chapter 8 (superposition and source transformations) is built on branch `antigravity/ch18-superposition` as shown chapter 18 `superposition`, extending the source-transformation overview in main chapter 7 with full linearity/scaling, two-voltage superposition, mixed-source zeroing, source transformations in both directions, and the power non-superposition trap.
- Plan chapter 9 (Thévenin, Norton, maximum power) is main chapter 7, without a maximum-power lesson.
- Plan chapter 18 (capacitors and inductors) and the first-order half of plan chapter 22 are one chapter on `main`: chapter 8. Second-order RLC is built on branch `antigravity/ch23-rlc-second-order` as shown chapter 23 `rlc-second-order`.
- Plan chapters 35–37 use the same numbers on `main`.
- Main chapter 11, "Calculus preview and devices", is not in the plan. The plan spreads that survey across later chapters.

## Plan chapters

| Plan # | Title | State |
|---|---|---|
| 1 | Power-Up: Units, Prefixes & Algebra | Live on main as chapter 1 `units` ("Math warm-up"), playable. The triangles lesson lives here too. |
| 2 | Angles & the Unit Circle | On main as chapter 9 `ac`. Mounted playable (5 lessons + boss). |
| 3 | Triangles & Vectors | Not its own chapter. Tool lesson `units/triangles` is live inside main chapter 1. |
| 4 | Charge, Current, Voltage, Power & Ohm's Law | Live, split: main chapter 2 `ohm` and chapter 3 `power`. Both playable. |
| 5 | Kirchhoff's Laws: Series & Parallel | Live, split: main chapter 4 `networks` and chapter 5 `kirchhoff` (merged PR #4). Both playable. |
| 6 | Active & Passive Elements, Dependent Sources | Open PR #7, branch `cursor/chapter-6-dependent-sources-9231`. Not on main. Collides with main chapter 6. |
| 7 | Nodal & Mesh Analysis | Not started under this title. Related: main chapter 6 `linear-systems` is playable (merged PR #9, branch `antigravity/ch06-linear-systems`) and covers two-node KCL, two-loop KVL, substitution, elimination, and a first matrix. |
| 8 | Superposition & Source Transformations | Built on branch `antigravity/ch18-superposition` as chapter 18 `superposition` (Unit B, 5 playable lessons + `SuperpositionMixSchematic` + boss). |
| 9 | Thevenin, Norton & Maximum Power Transfer | Live on main as chapter 7 `equivalents` (merged PR #10, branch `antigravity/ch07-thevenin-norton`). No maximum-power lesson. |
| 10 | Operational Amplifiers | Built on branch `antigravity/ch19-op-amps` as chapter 19 `op-amps` (Unit B, 5 playable lessons + `OpAmpSchematic` + boss). Main chapter 11 outline still mentions op-amps; open PR #14 builds that preview. |
| 11 | Bits & Number Systems | Built on branch `antigravity/ch22-bits-numbers` as chapter 22 `bits-numbers` (Unit C, 5 playable lessons + `BitGridSchematic` + boss). |
| 12 | Boolean Algebra & Gates | Not started. PR #14's preview includes a short digital-logic lesson, not this chapter. |
| 13 | Karnaugh Maps & Combinational Design | Not started. |
| 14 | Building Blocks & a Taste of HDL | Not started. |
| 15 | Flip-Flops & Finite-State Machines | Built on branch `antigravity/ch15-flip-flops-fsm` as chapter 15 `flip-flops-fsm` (Unit C, 5 playable lessons + `FsmLab` + boss). |
| 16 | Rates of Change | Built on branch `antigravity/ch16-rates` as chapter 16 `rates` (Unit D, 5 playable lessons + `SlopeWaveSchematic` + boss). |
| 17 | Accumulation, e and ln | Built on branch `antigravity/ch17-accumulation` as chapter 17 `accumulation` (Unit D, 5 playable lessons + `AreaCurveSchematic` + boss). |
| 18 | Capacitors & Inductors | Live on main as chapter 8 `storage` (merged PR #11, branch `antigravity/ch08-storage`), including a short inductor lesson. |
| 19 | Complex Numbers & Phasors | Partial on main as chapter 10 `phasors`: 3 playable tool lessons, 3 outlines. Open PR #13. |
| 20 | Impedance & AC Steady-State Analysis | Built on branch `antigravity/ch20-ac-steady-state` as chapter 20 `ac-steady-state` (Unit E, 5 playable lessons + `AcNetSchematic` + boss). Outline also sits in main chapter 10 / open PR #13. |
| 21 | AC Power | Built on branch `antigravity/ch21-ac-power` as chapter 21 `ac-power` (Unit E, 5 playable lessons + `PowerTriangleSchematic` + boss). RMS appears in the main chapter 9 sine lessons. |
| 22 | First-Order Circuits: RC & RL Transients | Not its own chapter. RC and RL step responses are inside main chapter 8. |
| 23 | Second-Order Circuits: RLC | Built on branch `antigravity/ch23-rlc-second-order` as chapter 23 `rlc-second-order` (Unit F, 5 playable lessons + `RlcResponseSchematic` + boss). |
| 24 | Model It: A Design Mini-Project | Built on branch `antigravity/ch24-design-mini-project` as chapter 24 `design-mini-project` (Unit F, 5 playable lessons + `DesignSpecSchematic` + boss). |
| 25 | Semiconductors 101 | Built on branch `antigravity/ch25-semiconductors` as chapter 25 `semiconductors` (Unit G, 5 playable lessons + `PnJunctionSchematic` + boss). |
| 26 | Diodes & Diode Circuits | Built on branch `antigravity/ch26-diodes` as chapter 26 `diodes` (Unit G, 5 playable lessons + `DiodeCircuitSchematic` + boss). PR #14's preview also includes a diode lesson. |
| 27 | BJTs | Built on branch `antigravity/ch27-bjts` as chapter 27 `bjts` (Unit G, 5 playable lessons + `BjtCircuitSchematic` + boss). PR #14's preview includes transistors as switches. |
| 28 | MOSFETs | Built on branch `antigravity/ch28-mosfets` as chapter 28 `mosfets` (Unit G, 5 playable lessons + `MosfetCircuitSchematic` + boss). |
| 29 | Small-Signal Amplifiers | Built on branch `antigravity/ch29-small-signal` as chapter 29 `small-signal` (Unit G, 5 playable lessons + `SmallSignalSchematic` + boss). |
| 30 | Signals & Fourier Series | Not started. |
| 31 | The Fourier Transform | Not started. |
| 32 | Laplace & Transfer Functions | Not started. |
| 33 | Impulse Response & Convolution | Not started. |
| 34 | Frequency Response & Filters | Not started. |
| 35 | Electric Fields & Potential | Live on main as chapter 35 `efields` (merged PR #3). Playable. |
| 36 | Currents & Magnetic Fields | Live on main as chapter 36 `bfields` (merged PR #3). Playable. |
| 37 | Changing Fields & Maxwell | Live on main as chapter 37 `faraday` (merged PR #3). Playable. |

## Path on main

| Shown # | id | Title | State |
|---|---|---|---|
| 1 | `units` | Math warm-up | Live on main. Playable. |
| 2 | `ohm` | Charge, voltage, Ohm | Live on main. Playable. |
| 3 | `power` | Power and energy | Live on main. Playable. |
| 4 | `networks` | Series, parallel, combination | Live on main. Playable. |
| 5 | `kirchhoff` | Kirchhoff's laws | Live on main. Merged PR #4. Playable. |
| 6 | `linear-systems` | Linear systems | Live on main. Merged PR #9. Playable. See the chapter 6 overlap. |
| 7 | `equivalents` | Thévenin and Norton | Live on main. Merged PR #10. Playable. |
| 8 | `storage` | Capacitors and the exponential | Live on main. Merged PR #11. Playable. |
| 9 | `ac` | Sine waves and the unit circle | Live on main. Merged PR #12 + mount fix. Playable. |
| 10 | `phasors` | Phasors and impedance | Partial on main (3 playable, 3 outline). Open PR #13. |
| 11 | `preview` | Calculus preview and devices | Outline only. Open PR #14. |
| 15 | `flip-flops-fsm` | Flip-flops and state machines | Built on `antigravity/ch15-flip-flops-fsm`. Playable (5 lessons + `FsmLab` + boss). |
| 16 | `rates` | Rates of change | Built on `antigravity/ch16-rates`. Playable (5 lessons + `SlopeWaveSchematic` + boss). |
| 17 | `accumulation` | Accumulation, e and ln | Built on `antigravity/ch17-accumulation`. Playable (5 lessons + `AreaCurveSchematic` + boss). |
| 18 | `superposition` | Superposition and source transforms | Built on `antigravity/ch18-superposition`. Playable (5 lessons + `SuperpositionMixSchematic` + boss). |
| 19 | `op-amps` | Operational amplifiers | Built on `antigravity/ch19-op-amps`. Playable (5 lessons + `OpAmpSchematic` + boss). |
| 20 | `ac-steady-state` | AC steady-state analysis | Built on `antigravity/ch20-ac-steady-state`. Playable (5 lessons + `AcNetSchematic` + boss). |
| 21 | `ac-power` | AC power | Built on `antigravity/ch21-ac-power`. Playable (5 lessons + `PowerTriangleSchematic` + boss). |
| 22 | `bits-numbers` | Bits and number systems | Built on `antigravity/ch22-bits-numbers`. Playable (5 lessons + `BitGridSchematic` + boss). |
| 23 | `rlc-second-order` | Second-order circuits: RLC | Built on `antigravity/ch23-rlc-second-order`. Playable (5 lessons + `RlcResponseSchematic` + boss). |
| 24 | `design-mini-project` | Model it: a design mini-project | Built on `antigravity/ch24-design-mini-project`. Playable (5 lessons + `DesignSpecSchematic` + boss). |
| 25 | `semiconductors` | Semiconductors 101 | Built on `antigravity/ch25-semiconductors`. Playable (5 lessons + `PnJunctionSchematic` + boss). |
| 26 | `diodes` | Diodes and diode circuits | Built on `antigravity/ch26-diodes`. Playable (5 lessons + `DiodeCircuitSchematic` + boss). |
| 27 | `bjts` | BJTs: bipolar junction transistors | Built on `antigravity/ch27-bjts`. Playable (5 lessons + `BjtCircuitSchematic` + boss). |
| 28 | `mosfets` | MOSFETs and CMOS logic | Built on `antigravity/ch28-mosfets`. Playable (5 lessons + `MosfetCircuitSchematic` + boss). |
| 29 | `small-signal` | Small-signal amplifiers | Built on `antigravity/ch29-small-signal`. Playable (5 lessons + `SmallSignalSchematic` + boss). |
| 35 | `efields` | Electric fields and potential | Live on main. Merged PR #3. Playable. |
| 36 | `bfields` | Magnetic fields | Live on main. Merged PR #3. Playable. |
| 37 | `faraday` | Changing fields | Live on main. Merged PR #3. Playable. |

## Other open work

| PR | Branch | What it is |
|---|---|---|
| [#5](https://github.com/XavierDunson/Voltage_Academy/pull/5) | `cursor/course-position-aes-gcm-7ca7` | Encrypts saved progress. Not a chapter. Base is older than the reskin. |
| [#7](https://github.com/XavierDunson/Voltage_Academy/pull/7) | `cursor/chapter-6-dependent-sources-9231` | Dependent sources, calling itself chapter 6. |
| [#13](https://github.com/XavierDunson/Voltage_Academy/pull/13) | `antigravity/ch10-phasors` | Full phasors chapter. |
| [#14](https://github.com/XavierDunson/Voltage_Academy/pull/14) | `antigravity/ch11-preview` | Playable preview chapter. |

Merged branches still on the remote, already on `main`: `antigravity/ch06-linear-systems`, `antigravity/ch07-thevenin-norton`, `antigravity/ch08-storage`, `antigravity/ch09-ac`, `cursor/kirchhoff-laws-b2a6`, `cursor/electromagnetics-unit-1020`, `cursor/reskin-paper-lab-3c2c`, `cursor/voltage-academy-ea37`, `cursor/add-funding-yml-0204`, `design-ruleset`. Do not reuse them for a new chapter.

## Backlog lines from RULES.md

Checked the same day, without changing app code:

- No CI workflow yet. Still true (`.github/` has `FUNDING.yml` only).
- `/#/preview` is already limited to dev builds in `src/course/preview.ts`.
- "UAH" is still in the README "Add a lesson" paragraph and in a comment in `src/course/catalog.ts`. Learner-facing lesson text does not carry school names. Do not add any.
- `.github/FUNDING.yml` is on `main` (merged PR #8). The backlog line that says sponsorship is not set up is stale.
- Bundle size was not remeasured for this docs change.
