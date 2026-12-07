# Voltage Academy — Chapter Roadmap (v3, approved by Xavier with changes, aligned with a typical UAH EE sequence)

> **Approved plan (v3).** Live build state is in [STATUS.md](STATUS.md). Do not renumber these chapters to match `main`. The IP / J1 / P column below is the plan as approved on 2026-12-06, not the repo today. The job queue's "Job 1" has already shipped.


Drafted by Foreman, Sun Dec 6 2026, ~5:55 PM CST. Xavier approved v3 the same day. The v3 note below is the approval. Live status is STATUS.md, not the IP / J1 / P column.
v2: units follow a typical University of Alabama in Huntsville (UAH) BSEE sequence and its catalog topic order.
v3 (Sun Dec 6 2026, ~5:55 PM CST): Xavier approved with two changes. (1) No course numbers in the app: no study tags, no UAH or Calhoun course numbers anywhere learners see. The course mapping lives only in "Planning notes (not shown in app)" at the bottom. (2) Digital Logic (Unit C) runs after DC circuits (Unit B), not in parallel.

## Positioning (non-negotiable)
- Voltage Academy is a **study companion that is aligned with a typical UAH EE sequence**. It is **not affiliated with, endorsed by, or a substitute for UAH, Calhoun, or any course**, and earns no credit. No UAH or Calhoun logos, colors, mascots, or branding anywhere in the app. **No course numbers or study tags appear in the app** (no UAH or Calhoun course codes). Course mapping is internal planning only.
- Footer on every chapter: "Voltage Academy is a practice companion to your college coursework, not a replacement for it."

## Product guardrails (apply to every chapter job)
- **Audience:** 17–18 year olds. Plain, friendly language.
- **Math from precalc up, just in time:** A typical EE program expects Calc I–III, Diff Eq and Linear Algebra before or alongside the core circuits courses. We can't assume that, so each EE chapter includes the math it needs as "Math Pit Stop" cards or as a full pit-stop chapter that comes right before it.
- **Tutor style, never answer-dumping:** every problem = why it matters → the thinking/plan → guided steps the learner fills in → hint ladder (nudge → method → worked step) → full solution only after an attempt plus an explicit "Show me" (costs a star).
- **Gamified (boot.dev style):** XP per step, 3/2/1 stars, streaks, a boss problem per chapter, unit badges, progress map. Progress is stored locally; no accounts, no paid services.
- **Art:** heavy original vector (SVG) art. Original characters only. Each job ships `art-briefs/chapter-NN.md` for Violet The Artist plus placeholder SVGs.
- **Reuse Xavier's tools:** Unit Circle & Polar Explorer (`XavierDunson/unit_circle_polar`) and Oblique Triangle Builder (`agentic-learning-Private-/tools/oblique-triangle-builder`), both being ported by the first-pass agent.
- **Done criteria for every chapter job:** chapter playable end to end; tests pass (math/solver units, content schema, simulator agreement, scripted play-through); PR screenshots of each lesson + boss at desktop and mobile width; art brief; README chapter list updated; Xavier merges.

## Units and chapters

Status key: **IP** = in progress (first-pass agent `bc-ba5735ee…`; topics are Foreman's guesses until its PR is read) · **J1** = Job 1 (next) · P = planned.

### Unit A — Precalculus Foundations
| # | Chapter | Covers | Tools | Status |
|---|---|---|---|---|
| 1 | Power-Up: Units, Prefixes & Algebra (guess) | sci notation, SI prefixes, solving for a variable, functions & graphs | — | IP |
| 2 | Angles & the Unit Circle (guess) | radians, trig functions, exact values, graphs of sinusoids | Unit Circle Explorer | IP |
| 3 | Triangles & Vectors (guess) | Law of Sines/Cosines, vectors and components | Oblique Triangle Builder | IP |
Precalc topics not in Ch 1–3 (exponentials/logs, complex numbers, De Moivre) come later as pit-stop chapters (17 and 19), right before the EE topic that needs them.

### Unit B — Circuits I, DC half
| # | Chapter | Covers | Math pit stop | Status |
|---|---|---|---|---|
| 4 | Charge, Current, Voltage, Power & Ohm's Law (guess) | V, I, P = VI, Ohm's law, the workbench | proportional reasoning, linear graphs | IP |
| 5 | Kirchhoff's Laws: Series & Parallel | KCL, KVL, series/parallel equivalents, voltage/current dividers | signed sums, reciprocals | **J1** |
| 6 | Active & Passive Elements, Dependent Sources | passive sign convention, power balance, the four dependent source types | — | P |
| 7 | Nodal & Mesh Analysis | node-voltage and mesh-current methods, supernodes/supermeshes | 2×2/3×3 linear systems, intro matrices | P |
| 8 | Superposition & Source Transformations | linearity, superposition, source transforms | linear functions | P |
| 9 | Thevenin, Norton & Maximum Power Transfer | equivalents, the V–I line, max power transfer | lines/intercepts, finding a max from a graph | P |
| 10 | Operational Amplifiers | ideal op-amp rules, inverting/non-inverting, summing, difference, buffer | ratios, feedback as an equation | P |

### Unit C — Digital Logic
**Runs after Unit B (DC circuits), not in parallel.** Chapters 11–15 start once Ch 10 ships. Order: number systems → Boolean algebra → K-maps → building blocks and a taste of HDL → flip-flops and state machines.
| # | Chapter | Covers | Status |
|---|---|---|---|
| 11 | Bits & Number Systems | binary, hex, two's complement | P |
| 12 | Boolean Algebra & Gates | truth tables, laws, De Morgan, gate circuits | P |
| 13 | Karnaugh Maps & Combinational Design | SOP/POS, K-map minimization, design from a word problem | P |
| 14 | Building Blocks & a Taste of HDL | mux, decoder, adder; reading/writing tiny Verilog-style descriptions in a sandbox; SSI/MSI vs programmable logic | P |
| 15 | Flip-Flops & Finite-State Machines | latches, flip-flops, counters, FSM design (e.g., traffic light) | P |

### Unit D — Calculus Pit Stops
Kept short and EE-focused; they're there to unlock Units E–G, not to replace a calculus course.
| # | Chapter | Covers | Status |
|---|---|---|---|
| 16 | Rates of Change | slope of a curve, derivative rules for polynomials/sin/cos, i = C dv/dt preview | P |
| 17 | Accumulation, e and ln | integrals as area/accumulation, eˣ and ln (precalc refresher), exponential decay | P |

### Unit E — Circuits I, AC half
| # | Chapter | Covers | Math / tools | Status |
|---|---|---|---|---|
| 18 | Capacitors & Inductors | i–v relations, energy, series/parallel C and L | derivatives from Ch 16 | P |
| 19 | Complex Numbers & Phasors | a+bi, polar form, Euler, De Moivre, rect↔polar, phasors | Unit Circle Explorer (De Moivre, Converter) | P |
| 20 | Impedance & AC Steady-State Analysis | Z_R, Z_L, Z_C; phasor KCL/KVL; nodal/mesh/Thevenin in AC | workbench AC mode + phasor diagram | P |
| 21 | AC Power | RMS, average/reactive/apparent power, power factor, max power transfer in AC | power triangle (trig again) | P |

### Unit F — Circuits & Systems Modeling
Circuit and system design and modeling with our own simulator (no paid tools). Covers transients, which build on differential equations.
| # | Chapter | Covers | Math pit stop | Status |
|---|---|---|---|---|
| 22 | First-Order Circuits: RC & RL Transients | time constant, step response, switching | first-order ODEs | P |
| 23 | Second-Order Circuits: RLC | over/under/critically damped, resonance preview | second-order ODEs, characteristic equation | P |
| 24 | Model It: A Design Mini-Project | design loop (requirements → model → simulate → verify) on a sensor or LED-driver circuit | — | P |

### Unit G — Electronics
| # | Chapter | Covers | Status |
|---|---|---|---|
| 25 | Semiconductors 101 | crystals, energy bands, electrons/holes, doping, pn junction | P |
| 26 | Diodes & Diode Circuits | models, LEDs, rectifiers, clippers, Zener regulators | P |
| 27 | BJTs | regions, DC biasing, switch and amplifier | P |
| 28 | MOSFETs | regions, biasing, MOSFET as switch (link to digital Unit C) | P |
| 29 | Small-Signal Amplifiers | small-signal models, gain, input/output resistance; real op-amp limits | P |

### Unit H — Signals & Systems
| # | Chapter | Covers | Status |
|---|---|---|---|
| 30 | Signals & Fourier Series | periodic signals as sums of sinusoids, spectrum intuition | P |
| 31 | The Fourier Transform | spectra of pulses, filtering in frequency | P |
| 32 | Laplace & Transfer Functions | s-domain circuits, poles/zeros | P |
| 33 | Impulse Response & Convolution | LTI systems, convolution as "flip and slide" | P |
| 34 | Frequency Response & Filters | Bode plots, dB, RC/RLC filters | P |

### Unit I — Electricity & Magnetism
Conceptual and visual, calculus-light.
| # | Chapter | Covers | Status |
|---|---|---|---|
| 35 | Electric Fields & Potential | Coulomb, field lines, potential, capacitance from geometry | P |
| 36 | Currents & Magnetic Fields | Biot–Savart/Ampère intuition, inductance from geometry | P |
| 37 | Changing Fields & Maxwell | Faraday's law, induction, Maxwell's equations as a story | P |

### Later (short list; upper division, beyond the core audience)
- Electromagnetic waves, transmission lines, antennas
- Discrete-time signals, sampling, Z-transform, DFT, intro DSP
- Probability and random signals/noise for EE
- Control systems and robotics (block diagrams, feedback, stability)
- Programming → computer organization → embedded systems
- Specialty areas: communications/radar, controls, digital hardware/VLSI, advanced electronics, optics, power/photovoltaics, AI/ML
- Capstone-style "build a real project" guide

## Job queue
1. Job 1 → Ch 5 Kirchhoff's Laws (job-01.md). Launch after the first-pass PR merges.
2. Job 2 → Ch 6 Active/Passive Elements & Dependent Sources.
3. Then Ch 7 → 10 to finish Unit B (DC circuits).
4. Unit C Digital Logic (Ch 11 → 15) starts only after Unit B is done; it does not run in parallel. Then Ch 16 → 17, Ch 18 → 21, and so on. Keep 1–2 agents at once.
Engine work (AC mode, transient sim, logic sandbox, HDL sandbox) rides inside the first chapter that needs it. If it's big, split that into an "-a engine" job and a "-b content" job.

## Planning notes (not shown in app)

**INTERNAL — agents only. Not for learners.** This section has course numbers and school names so the plan can stay aligned with a typical degree sequence. None of it goes in any learner-facing UI, lesson content, art, alt text, or marketing. No course numbers. No school names. Keep the no-affiliation line in the app.

### Unit → course mapping (typical UAH BSEE sequence)
- **Unit A — Precalculus Foundations** ↔ UAH MA 112 → MA 113
  - Topic order follows MA 112 (functions, polynomials, complex-number operations) then MA 113 (trig, identities, laws of sines/cosines, vectors, trig form of complex numbers, De Moivre).
- **Unit B — Circuits I, DC half** ↔ UAH EE 215
  - EE 215 catalog order: current/voltage/power → Kirchhoff's & Ohm's laws → active/passive elements, independent/dependent sources → DC analysis techniques → max power transfer → (AC half in Unit E) → op-amps.
- **Unit C — Digital Logic** ↔ UAH EE 202 / EE 203
  - EE 202 only needs EGR 101, so this unit has no circuits prerequisite and can be built alongside Units B/E. Catalog order: Boolean algebra → K-maps → HDL design → building blocks → standard vs programmable logic → finite-state machines. (Number representation borrowed from CPE 221.)
- **Unit D — Calculus Pit Stops** ↔ UAH MA 171 / MA 172, PH 112 ideas
- **Unit E — Circuits I, AC half** ↔ UAH EE 215
  - EE 215 order continues: energy-storage elements → impedances → AC steady-state analysis → AC power.
- **Unit F — Circuits & Systems Modeling** ↔ UAH EE 223, with MA 238 pit stops
  - EE 223 = circuit/system design and modeling with simulation tools plus design principles. We use our own simulator (no paid tools). Covers transients, which build on Diff Eq.
- **Unit G — Electronics** ↔ UAH EE 315 / EE 316, with an EE 310 preview
  - EE 315 order: diodes → BJTs → FETs → op-amps → DC and AC small-signal models. EE 310 contributes the "why" (energy bands, carriers, pn junction).
- **Unit H — Signals & Systems** ↔ UAH EE 382
  - EE 382 order: Fourier series → Fourier and Laplace transforms → transfer functions & impulse response → convolution → transient response, modeling & simulation.
- **Unit I — Electricity & Magnetism** ↔ UAH PH 112 → EE 307
  - EE 307 order: electrostatics → potential → fields and currents → moving charge / magnetic fields → time-varying fields → Maxwell's equations. Conceptual and visual, calculus-light.
- Later list ↔ EE 308 Electromagnetic Engineering (plane waves, transmission lines, antennas); EE 383 Discrete-Time Systems (sampling, Z-transform, DFT, intro DSP) + EE 384 DSP Lab; EE 385 Probability & Statistics for ECE (random signals, noise); EE 386 Control & Robotics (block diagrams, feedback, stability); CPE 211/221/323 programming → computer organization → embedded systems; Track electives: communications/radar, controls, digital hardware/VLSI, electronics II, optics, power/photovoltaics, AI/ML; EE 494 capstone-style "build a real project" guide

### UAH BSEE spine (2026–27, 129 hrs) — what we align to
Source: UAH 2026–27 EE checksheet and flowchart (links at bottom). Prerequisites in brackets; "w/con" = can be taken at the same time.

| Year | UAH courses (in flowchart order) |
|---|---|
| Before Y1 | MA 112 Precalculus Algebra → MA 113 Precalculus Trigonometry (or placement) |
| Y1 | MA 171 Calc I [MA 113] · EGR 101 Computing for Engineers · CH 121/125 · PH 111/114 Physics w/Calc I [MA 171] · MA 172 Calc II [MA 171] |
| Y2 | PH 112/115 Physics II [MA 172, PH 111] · MA 201 Calc III [MA 172] · **EE 215 Electrical Circuit Analysis I** [w/con PH 112, MA 201] · CPE 211 Programming [EGR 101] · **EE 202 Intro Digital Logic** [EGR 101] · PH 113 · MA 238 Diff Eq [w/con MA 201] · MA 244 Linear Algebra [MA 172] · **EE 223 Design & Modeling of Circuits & Systems** [EE 202, EE 215] · CPE 221 Computer Org [CPE 211; w/con EE 202] · EE 203 Digital Logic Lab [EE 202] |
| Y3 | **EE 310 Solid State** [PH 113; w/con MA 238] · **EE 307 Electricity & Magnetism** [PH 112, MA 201, EE 215] · **EE 382 Continuous-Time Systems** [EE 215, MA 238, MA 244] · **EE 315 Intro Electronics** [EE 215] · CPE 323/325 Embedded [CPE 221] · EE 308 EM Engineering [EE 307] · EE 383 Discrete-Time Systems [EE 382] · EE 386 Control/Robotics [EE 382] · EE 385 Prob & Stats for ECE · EE 316 Electronics Lab [w/con EE 315] |
| Y4 | ISE 321 Eng Economy · track + approved EE electives · EE 384 DSP Lab · EE 494 Design Projects (capstone) |

Note: UAH's current sheet has **no separate "Circuits II"**. AC circuits and op-amps sit in EE 215; transients/modeling show up in EE 223 and EE 382.

### Calhoun → UAH transfer notes (for Xavier; verify with advisors and an official Alabama Transfers guide)
UAH's EE transfer page lists these Alabama community college courses: ENG 101/102 → EH 101/102; **MTH 125 Calc I, MTH 126 Calc II, MTH 227 Calc III, MTH 238 Applied Diff Eq, MTH 237 Linear Algebra**, physics with calculus I/II (the page writes PH 213/214, Calhoun's catalog says **PHY 213/214**), **CHM 111**, CIS 251 C Programming, MTH 270 Probability & Statistics, PHY 218 Modern Physics. Calhoun's Pre-Engineering A.S. has the same math/physics/chemistry core. Calhoun also offers MTH 112/113 Precalculus Algebra/Trig (AGSC core). Course-by-course equivalencies: UAH's transfer equivalency tool. Note: UAH says no ET (Engineering Technology) courses count toward the BSEE.


### Sources
- UAH 2026–27 EE Academic Checksheet (courses, prerequisites): https://www.uah.edu/images/Engineering/CUEE/student_forms/26-27_documents/electrical_engineering_checksheet.pdf
- UAH 2026–27 EE Academic Flowchart (semester sequence): https://www.uah.edu/images/Engineering/CUEE/student_forms/26-27_documents/2026-27_ee_flowchart.pdf
- UAH EE Approved Technical Electives (tracks): https://www.uah.edu/images/Engineering/CUEE/student_forms/26-27_documents/electrical_engineering_approved_technical_electives.pdf
- UAH catalog descriptions (mirrored by LER; UAH's own catalog/Banner pages didn't load from the box): https://ler.me/programs/university-of-alabama-in-huntsville-electrical-engineering-bsee (EE 202, 215, 223, 307, 308, 310, 315, 382, 383, 385, 386, CPE 211, 221 course pages linked from there)
- MA 113 description: https://ler.me/courses/ma-113-precalculus-trigonometry-019d8e8f-19ef-7e88-a26d-16e13505f315 · MA 112 description (UAH Banner, Spring 2022): https://ssbprod.uah.edu/PROD/bwckctlg.p_display_courses?one_subj=MA&sel_attr=&sel_coll=&sel_crse_end=112&sel_crse_strt=112&sel_dept=&sel_divs=&sel_levl=&sel_schd=&sel_subj=
- UAH EE transfer articulation: https://www.uah.edu/admissions?catid=25%3Aadmissions&id=5071%3Atransfer-electrical-eng&view=article
- UAH transfer equivalency tool: https://apps.uah.edu/transfer-articulation/
- Calhoun Pre-Engineering A.S.: https://catalog.calhoun.edu/general-studies/general-studies-preengineering-concentration
- Calhoun AGSC-approved courses: https://alabamatransfers.com/colleges/john-c-calhoun-state-community-college
Local copies of the UAH PDFs (and text versions): /workspace/voltage-academy-plan/sources/
