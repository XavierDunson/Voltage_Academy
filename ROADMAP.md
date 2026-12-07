# Voltage Academy Roadmap

This roadmap tracks every chapter currently listed in `src/course/catalog.ts`, in `CHAPTERS` order, along with its unit mapping in `src/ui/theme/units.ts`, its playable status, its lessons and objectives, and its boss prerequisite.

## Path overview

```mermaid
flowchart TD
  ch01["01 units · Math warm-up (Unit A · playable)"]
  ch02["02 ohm · Charge, voltage, Ohm (Unit B · playable)"]
  ch03["03 power · Power and energy (Unit B · playable)"]
  ch04["04 networks · Series, parallel, combination (Unit B · playable)"]
  ch05["05 kirchhoff · Kirchhoff's laws (Unit B · playable)"]
  ch06["06 linear-systems · Linear systems (Unit B · playable)"]
  ch07["07 equivalents · Thévenin and Norton (Unit B · playable)"]
  ch08["08 storage · Capacitors and the exponential (Unit F · partial: 1 playable, 4 outline)"]
  ch09["09 ac · Sine waves and the unit circle (Unit E · partial: 2 playable, 3 outline)"]
  ch10["10 phasors · Phasors and impedance (Unit E · partial: 3 playable, 3 outline)"]
  ch11["11 preview · Calculus preview and devices (Unit D · playable)"]
  ch35["35 efields · Electric fields and potential (Unit I · playable)"]
  ch36["36 bfields · Magnetic fields (Unit I · playable)"]
  ch37["37 faraday · Changing fields (Unit I · playable)"]

  ch01 -->|units/boss-drawer| ch02
  ch02 -->|ohm/boss-current| ch03
  ch03 -->|power/boss-heat| ch04
  ch04 -->|networks/boss-combo| ch05
  ch05 -->|kirchhoff/boss-strip| ch06
  ch06 -->|linear-systems/boss-two-sources| ch07
  ch07 -->|equivalents/boss-black-box| ch11
  ch11 -->|preview/boss-device-bench| ch35
  ch07 -. "next in path (earlyAccess & outline open now)" .-> ch08
  ch08 -. "outline (no boss yet)" .-> ch09
  ch09 -. "outline (no boss yet)" .-> ch10
  ch35 -->|efields/boss-poster| ch36
  ch36 -->|bfields/boss-compass| ch37

  style ch08 stroke-dasharray: 5 5
  style ch09 stroke-dasharray: 5 5
  style ch10 stroke-dasharray: 5 5
```

Solid arrows show active boss gates enforced by `isLessonOpen` in `src/course/catalog.ts`. Dashed arrows and dashed boxes mark chapters that are still `partial` or `outline` (their `earlyAccess` and `outline` lessons stay readable now, and they do not have bosses yet).

---

## Chapters (in `CHAPTERS` order)

### 1. `units` — Math warm-up
- **Unit:** A (Math foundations)
- **Status:** playable
- **Unlocked by:** Open at start
- **Boss:** `units/boss-drawer`
- **Lessons:**
  - `prefixes` — *Prefixes are just scale*: milli, kilo, and mega are powers of ten with a nickname.
  - `scientific` — *Scientific notation*: One digit in front of the decimal, and the exponent carries the prefix.
  - `rearrange` — *Rearrange before you calculate*: Do the same thing to both sides. The letters are just numbers you haven't met yet.
  - `ratios` — *Ratios and fractions of a whole*: A ratio compares two pieces. A fraction of the total compares one piece to the sum.
  - `triangles` — *Triangles for vectors* (`earlyAccess`, tool: `triangle`): Law of Sines, Law of Cosines, and the ambiguous case for phasors and the power triangle.
  - `boss-drawer` — *Boss: the parts drawer* (`boss`): A mixed label sheet. Clear it to open the circuit chapters.

### 2. `ohm` — Charge, voltage, Ohm
- **Unit:** B (DC circuits)
- **Status:** playable
- **Unlocked by:** `units/boss-drawer`
- **Boss:** `ohm/boss-current`
- **Lessons:**
  - `charge` — *Current is charge going by*: I = Q/t. An amp is one coulomb passing a point each second.
  - `voltage` — *Voltage is energy per charge*: A volt is a joule per coulomb. The battery is a charge pump with a known energy budget.
  - `ohms-law` — *Ohm's law, and why it isn't magic*: In a metal, current is proportional to voltage; resistance is the constant of proportionality.
  - `bench-ohm` — *Build the loop* (bench: `ohm`): Place a battery and a resistor, wire pin to pin, press Run, read the meter.
  - `ohm-sets` — *Independent sets*: Missing voltage, missing resistance, same law.
  - `boss-current` — *Boss: a safe current* (`boss`, bench: `target-current`): Pick a resistor so the current lands in a window, then build it.

### 3. `power` — Power and energy
- **Unit:** B (DC circuits)
- **Status:** playable
- **Unlocked by:** `ohm/boss-current`
- **Boss:** `power/boss-heat`
- **Lessons:**
  - `why-power` — *Power is energy per second*: A volt is joules per coulomb and an amp is coulombs per second; multiply and coulombs cancel.
  - `three-forms` — *Three formulas, one fact*: Substitute V = IR into P = VI and the other two forms fall out.
  - `energy` — *Energy is power that kept happening* (bench: `heat`): E = Pt, with time in seconds when power is in watts.
  - `boss-heat` — *Boss: which one cooks* (`boss`): Same voltage, two resistors; the smaller resistance runs hotter.

### 4. `networks` — Series, parallel, combination
- **Unit:** B (DC circuits)
- **Status:** playable
- **Unlocked by:** `power/boss-heat`
- **Boss:** `networks/boss-combo`
- **Lessons:**
  - `series` — *Series: one current, voltages stack*: The same charges pass through every part; resistances add and voltages share the battery.
  - `parallel` — *Parallel: one voltage, currents add*: Each branch is its own Ohm's-law problem; the battery sees the sum of the currents.
  - `combo` — *Combinations, one box at a time*: Find a group that is purely series or purely parallel, replace it, and repeat.
  - `boss-combo` — *Boss: build the reduction* (`boss`, bench: `combo`): Same shape, new numbers, then a bench that has to agree.

### 5. `kirchhoff` — Kirchhoff's laws
- **Unit:** B (DC circuits)
- **Status:** playable
- **Unlocked by:** `networks/boss-combo`
- **Boss:** `kirchhoff/boss-strip`
- **Lessons:**
  - `kcl` — *Junctions don't hoard charge* (bench: `kcl-probe`): Current in equals current out. One unknown, one equation.
  - `kvl` — *What goes up must come down* (bench: `kvl-probe`): Walk a loop. Rises and drops sum to zero.
  - `voltage-divider` — *The voltage divider, from the loop* (bench: `divider-probe`): Same current, so voltages are in the same ratio as resistances.
  - `current-divider` — *The current divider, from the junction* (bench: `current-probe`): Same voltage, so the smaller resistance takes the larger share.
  - `both-laws` — *Both laws on one cord* (bench: `node-probe`): Write KCL at the junction; the loop is already inside Ohm's law.
  - `boss-strip` — *Boss: the dorm-room power strip* (`boss`, bench: `strip-boss`): Plan the order, solve the strip, then let the probe agree.

### 6. `linear-systems` — Linear systems
- **Unit:** B (DC circuits)
- **Status:** playable
- **Unlocked by:** `kirchhoff/boss-strip`
- **Boss:** `linear-systems/boss-two-sources`
- **Lessons:**
  - `two-node-kcl` — *KCL with more than one unknown*: Two node voltages show up together; each branch current is a voltage difference over a resistance.
  - `shared-resistor-loops` — *Two loops that share a resistor*: KVL on each loop with the shared resistor seeing both loop currents and consistent Chapter 5 signs.
  - `substitution-elimination` — *Substitution, then elimination*: Solve one equation for a letter, eliminate a column, and check by putting the pair back into both equations.
  - `rows-as-a-matrix` — *The same work, written as rows*: What an augmented matrix is doing without turning this into a full linear-algebra course.
  - `boss-two-sources` — *Boss: two sources* (`boss`): Two-battery circuits that one loop can't swallow; report both currents and one node voltage.

### 7. `equivalents` — Thévenin and Norton
- **Unit:** B (DC circuits)
- **Status:** playable
- **Unlocked by:** `linear-systems/boss-two-sources`
- **Boss:** `equivalents/boss-black-box`
- **Lessons:**
  - `voc-open-circuit` — *Voltage with the load removed*: Voc is the Thévenin voltage, found with the divider and KVL tools from earlier chapters.
  - `rth-sources-off` — *Resistance with sources off*: Voltage sources become shorts, current sources become opens; find Rth from the load's point of view.
  - `norton-source-transform` — *Norton, the current twin*: IN = Vth/Rth with the same resistance, source transformation, and when the current-source picture is easier.
  - `boss-black-box` — *Boss: a black box* (`boss`): Measure two load points, rebuild the equivalent, and predict a third load without re-solving the inside.

### 8. `storage` — Capacitors and the exponential
- **Unit:** F (Transients and RLC)
- **Status:** partial (1 playable `earlyAccess` lesson, 4 outline lessons)
- **Unlocked by:** Open now (`earlyAccess` and `outline` lessons stay unlocked; no boss yet)
- **Lessons:**
  - `rc-play` — *Watch one time constant* (`play`, `earlyAccess`, bench: `rc`): Playable preview of the RC charging curve and τ = RC.
  - `outline-1` — *What a capacitor stores* (`outline`): q = Cv, and why current is C dv/dt without a full calculus course; current as how fast voltage changes scaled by C.
  - `outline-2` — *Discharge, and solving for time* (`outline`): v = V0 e^(−t/RC); take ln of both sides to get t out of the exponent.
  - `outline-3` — *Inductors, briefly* (`outline`): An inductor remembers current; the RL curve is the same exponential with τ = L/R; energy lives in a magnetic field.
  - `outline-4` — *Boss: how long until 8 V* (`outline`): A charging problem that needs a logarithm; check the answer by putting t back into the exponential.

### 9. `ac` — Sine waves and the unit circle
- **Unit:** E (AC circuits)
- **Status:** partial (2 playable `earlyAccess` lessons, 3 outline lessons)
- **Unlocked by:** Open now (`earlyAccess` and `outline` lessons stay unlocked; no boss yet)
- **Lessons:**
  - `unit-circle` — *The circle your sine wave comes from* (`play`, `earlyAccess`, tool: `unit`): Drag the point and practice exact special-angle values.
  - `sine-wave` — *From the circle to a wall outlet* (`play`, `earlyAccess`, tool: `sine`): Amplitude, period, frequency, phase, and why RMS isn't the average.
  - `outline-1` — *Phase as a head start* (`outline`): Two sines of the same frequency, one shifted; lead and lag on the circle.
  - `outline-2` — *Average, peak, and peak-to-peak* (`outline`): Why the average of a household sine is zero and that isn't a problem; peak-to-peak is twice the amplitude.
  - `outline-3` — *Boss: read a scope* (`outline`): A plotted sine with axis scales; report amplitude, frequency, phase, and RMS.

### 10. `phasors` — Phasors and impedance
- **Unit:** E (AC circuits)
- **Status:** partial (3 playable `earlyAccess` lessons, 3 outline lessons)
- **Unlocked by:** Open now (`earlyAccess` and `outline` lessons stay unlocked; no boss yet)
- **Lessons:**
  - `convert` — *Rectangular, polar, and the four names* (`play`, `earlyAccess`, tool: `convert`): x = r cos θ, y = r sin θ, and negative-r spellings of the same point.
  - `demoivre` — *De Moivre: powers and roots* (`play`, `earlyAccess`, tool: `demoivre`): Multiply the angle by n; n-th roots equally spaced on a circle.
  - `curves` — *Polar curves, for the shape of r(θ)* (`play`, `earlyAccess`, tool: `graph`): Roses, cardioids, and a spiral for seeing r as a function.
  - `outline-1` — *Impedance* (`outline`): A resistor is R, a capacitor is 1/(jωC), an inductor is jωL; why j means a 90° rotation tied to the derivative of a sine.
  - `outline-2` — *Series RC in AC* (`outline`): Add impedances as complex numbers; magnitude is amplitude ratio and angle is phase between voltage and current.
  - `outline-3` — *Boss: one series impedance* (`outline`): A resistor and a capacitor at a stated frequency; find current amplitude and phase from a source voltage.

### 11. `preview` — Calculus preview and devices
- **Unit:** D (Calculus pit stops)
- **Status:** playable
- **Unlocked by:** `equivalents/boss-black-box` (highest-numbered prior chapter with a boss)
- **Boss:** `preview/boss-device-bench`
- **Lessons:**
  - `rates-in-words` — *Rates, in words*: i = C dv/dt means current is capacitance times how fast voltage is changing, and v = L di/dt is the matching inductor law; piecewise-linear ramps and flat plateaus.
  - `diodes` — *Diodes*: One-way conduction, 0.7 V silicon and ~2 V bench LED sketches versus the exponential Shockley curve, current-limiting resistor sizing, and reverse bias.
  - `transistors-opamps` — *Transistors and op-amps*: Transistors as controlled switches (cutoff vs. saturation), op-amp golden rules under negative feedback (non-inverting and inverting gain), and rail saturation clipping.
  - `digital-logic` — *A little digital logic*: High/low voltages as 1/0, AND/OR/NOT/NAND gates, switches as Boolean algebra, and truth tables for small gate networks.
  - `boss-device-bench` — *Boss: signal to switch* (`boss`): Follow a signal from a ramping sensor capacitor through an op-amp stage (with rail check), status LED resistor, and digital enable interlock into a transistor load switch; Device Scout badge.

### 35. `efields` — Electric fields and potential
- **Unit:** I (Electromagnetics)
- **Status:** playable
- **Unlocked by:** `preview/boss-device-bench` (or dev-only `/#/preview`)
- **Boss:** `efields/boss-poster`
- **Lessons:**
  - `coulomb` — *Like charges shove*: Coulomb's law: the force falls as 1/r², and the sign only picks the direction.
  - `components` — *Arrows have pieces*: Split a vector into x and y, add the pieces separately, then rebuild the length.
  - `field` — *The field is the force per charge* (viz: `charges`): E = F/q = kq/r². Field arrows add.
  - `potential` — *Potential is energy per charge* (viz: `potential`): V = kq/r is a scalar; between plates, a uniform field is V/d.
  - `capacitor` — *A sandwich that stores energy*: C = ε₀A/d, then Q = CV and U = ½CV².
  - `boss-poster` — *Boss: the poster on the wall* (`boss`, viz: `charges`): One stuck poster, four quantities that have to agree, and the Field Walker badge.

### 36. `bfields` — Magnetic fields
- **Unit:** I (Electromagnetics)
- **Status:** playable
- **Unlocked by:** `efields/boss-poster`
- **Boss:** `bfields/boss-compass`
- **Lessons:**
  - `lorentz` — *A moving charge gets shoved sideways*: F = |q|vB sin θ, perpendicular to velocity and field.
  - `wire-force` — *The same push, on a whole wire*: F = ILB sin θ.
  - `long-wire` — *Circles around a straight wire* (viz: `wire`): B = μ₀ I / (2πr). Thumb along the current, fingers along the field.
  - `solenoid` — *A coil with the field kept inside*: Inside a long solenoid, B = μ₀ n I and inductance L = μ₀ n² A ℓ.
  - `two-wires` — *Two cables in the same trench*: Same direction attracts; midpoint fields cancel for same direction and add for opposite direction.
  - `boss-compass` — *Boss: the compass on the desk* (`boss`, viz: `wire`): A lamp cord, Earth's field, and a force on a second wire; Compass Hand badge.

### 37. `faraday` — Changing fields
- **Unit:** I (Electromagnetics)
- **Status:** playable
- **Unlocked by:** `bfields/boss-compass`
- **Boss:** `faraday/boss-crank`
- **Lessons:**
  - `flux` — *Flux is field times area, with a cosine*: Φ = BA cos θ from the normal.
  - `induction` — *A changing flux makes a voltage*: Average emf = N ΔΦ/Δt; change the field or the area.
  - `lenz` — *The induced current fights the change*: Oppose the change in flux, not the field itself.
  - `generator` — *A spinning coil, and a transformer* (viz: `generator`): Peak emf = NBAω when flux is zero; transformers share changing flux between coils.
  - `maxwell` — *Four laws, told as a story*: Charges source E, no magnetic charge, changing B makes E, changing E makes B.
  - `boss-crank` — *Boss: the crank light* (`boss`, viz: `generator`): Flux, a shove, a steady spin, why the bulb makes you work, and the Flux Keeper badge.

---

## Recommended build order

With Unit B (DC circuits, Chapters 2–7) and Unit D (Calculus preview and devices, Chapter 11) now playable, the remaining work is finishing the three `partial` chapters (`storage`, `ac`, `phasors`):

1. **Chapter 8 (`storage` — Capacitors and the exponential) first.** It directly extends Chapter 7: any resistive network driving a capacitor collapses to its Thévenin equivalent $(V_{\text{th}}, R_{\text{th}})$, giving $\tau = R_{\text{th}} C$. The transient solver (`simulateTransient`, `rcChargeVoltage`, `rcDischargeVoltage` in `src/lib/solver.ts`) and the `rc` bench mission are already implemented, so finishing the 4 outline lessons and boss completes Unit F cleanly.
2. **Chapter 9 (`ac` — Sine waves and the unit circle) second.** The interactive `unit` and `sine` tools already exist in `src/ui/CircleTools.tsx`; finishing the 3 remaining lessons (phase lead/lag, average vs. peak-to-peak, and the scope-reading boss) builds the bridge from precalc trigonometry into AC circuits.
3. **Chapter 10 (`phasors` — Phasors and impedance) third.** It depends on Chapter 9's sine-wave vocabulary and builds directly on the existing `convert`, `demoivre`, and `graph` tools plus `src/lib/complex.ts` to add impedance, series RC in AC, and the series-impedance boss, completing Unit E.
