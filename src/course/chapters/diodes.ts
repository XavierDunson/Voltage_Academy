import type { Rng } from "../../lib/rng";
import type { DiodeCircuitSpec } from "../../ui/schematics/diode-circuit-schematic";
import type { Chapter, ChoiceStep, NumStep, Problem, SchematicSpec } from "../types";

export const DIODES_FOOTER =
  "Voltage Academy is a practice companion to your college coursework, not a replacement for it.";

/** Extra XP when the boss lesson is cleared without opening the solution on every step. */
export const DIODES_BOSS_BONUS = 48;

function diodeSchematic(
  spec: Omit<DiodeCircuitSpec, "kind">,
  note: string,
  volts = 0,
): SchematicSpec {
  return {
    kind: "diode-circuit",
    volts,
    resistors: [],
    diodeCircuit: { kind: "diode-circuit", ...spec },
    note,
  };
}

function pick<T>(rng: Rng, items: readonly T[]): T {
  return items[rng.int(0, items.length - 1)]!;
}

function num(
  id: string,
  prompt: string,
  unit: string,
  hints: [string, string, string],
  solution: string,
  expect: string,
  mistakes: { value: string; message: string }[],
  abs?: number,
): NumStep {
  return abs === undefined
    ? { kind: "number", id, prompt, unit, hints, solution, expect, mistakes }
    : { kind: "number", id, prompt, unit, hints, solution, expect, abs, mistakes };
}

function choice(
  id: string,
  prompt: string,
  choices: { id: string; label: string }[],
  correct: string,
  hints: [string, string, string],
  solution: string,
  wrong: Record<string, string>,
): ChoiceStep {
  return { kind: "choice", id, prompt, choices, correct, hints, solution, wrong };
}

// --- Curated parameter sets (verified for realistic values, zero hint leaks, and zero mistake collisions) ---

export const IDEAL_VS_CONST_SETS = [
  { vsV: 9, vdV: 0.7, rOhm: 330 },
  { vsV: 12, vdV: 0.7, rOhm: 470 },
  { vsV: 5, vdV: 0.7, rOhm: 220 },
  { vsV: 10, vdV: 0.7, rOhm: 620 },
  { vsV: 15, vdV: 0.7, rOhm: 1000 },
  { vsV: 6, vdV: 0.7, rOhm: 530 },
] as const;

export const DIODE_REV_SETS = [
  { vsV: 9, vdV: 2.0, rOhm: 350, vsRevV: -9 },
  { vsV: 12, vdV: 2.0, rOhm: 400, vsRevV: -12 },
  { vsV: 5, vdV: 1.8, rOhm: 160, vsRevV: -5 },
  { vsV: 10, vdV: 2.2, rOhm: 390, vsRevV: -10 },
  { vsV: 15, vdV: 2.1, rOhm: 430, vsRevV: -15 },
  { vsV: 6, vdV: 1.9, rOhm: 205, vsRevV: -6 },
] as const;

export const SHOCKLEY_CURVE_SETS = [
  { isPa: 1.0, isA: 1e-12, nIdeality: 1.2, vtV: 0.02585, vdTestV: 0.72, iTargetMa: 15, iTargetA: 0.015 },
  { isPa: 2.0, isA: 2e-12, nIdeality: 1.25, vtV: 0.02585, vdTestV: 0.75, iTargetMa: 18, iTargetA: 0.018 },
  { isPa: 1.5, isA: 1.5e-12, nIdeality: 1.3, vtV: 0.02585, vdTestV: 0.78, iTargetMa: 12, iTargetA: 0.012 },
  { isPa: 0.5, isA: 5e-13, nIdeality: 1.15, vtV: 0.02585, vdTestV: 0.7, iTargetMa: 20, iTargetA: 0.02 },
  { isPa: 2.5, isA: 2.5e-12, nIdeality: 1.35, vtV: 0.02585, vdTestV: 0.8, iTargetMa: 10, iTargetA: 0.01 },
  { isPa: 0.8, isA: 8e-13, nIdeality: 1.4, vtV: 0.02585, vdTestV: 0.84, iTargetMa: 25, iTargetA: 0.025 },
] as const;

export const SHOCKLEY_LOADLINE_SETS = [
  { vsV: 5, rOhm: 250, isPa: 1.0, isA: 1e-12, nIdeality: 1.35, vtV: 0.02585, vdQ: 0.821470386, iQ: 0.016714118 },
  { vsV: 6, rOhm: 400, isPa: 2.0, isA: 2e-12, nIdeality: 1.4, vtV: 0.02585, vdQ: 0.817592864, iQ: 0.012956018 },
  { vsV: 8, rOhm: 500, isPa: 1.5, isA: 1.5e-12, nIdeality: 1.45, vtV: 0.02585, vdQ: 0.861216298, iQ: 0.014277567 },
  { vsV: 9, rOhm: 600, isPa: 0.8, isA: 8e-13, nIdeality: 1.3, vtV: 0.02585, vdQ: 0.791813344, iQ: 0.013680311 },
  { vsV: 10, rOhm: 800, isPa: 2.5, isA: 2.5e-12, nIdeality: 1.5, vtV: 0.02585, vdQ: 0.862453348, iQ: 0.011421933 },
  { vsV: 12, rOhm: 1000, isPa: 0.5, isA: 5e-13, nIdeality: 1.25, vtV: 0.02585, vdQ: 0.770168012, iQ: 0.011229832 },
] as const;

export const HALF_WAVE_SETS = [
  { vPeakV: 12, vdDropV: 0.7, fMainsHz: 60, rLoadOhm: 500, cUf: 400, cFilterF: 400e-6 },
  { vPeakV: 15, vdDropV: 0.7, fMainsHz: 60, rLoadOhm: 400, cUf: 500, cFilterF: 500e-6 },
  { vPeakV: 18, vdDropV: 0.7, fMainsHz: 50, rLoadOhm: 600, cUf: 400, cFilterF: 400e-6 },
  { vPeakV: 20, vdDropV: 0.7, fMainsHz: 60, rLoadOhm: 500, cUf: 470, cFilterF: 470e-6 },
  { vPeakV: 16, vdDropV: 0.7, fMainsHz: 50, rLoadOhm: 450, cUf: 500, cFilterF: 500e-6 },
  { vPeakV: 24, vdDropV: 0.7, fMainsHz: 60, rLoadOhm: 800, cUf: 330, cFilterF: 330e-6 },
] as const;

export const FULL_BRIDGE_SETS = [
  { vPeakV: 14, vdDropV: 1.4, fMainsHz: 60, rLoadOhm: 300, cUf: 470, cFilterF: 470e-6 },
  { vPeakV: 16, vdDropV: 1.4, fMainsHz: 60, rLoadOhm: 250, cUf: 500, cFilterF: 500e-6 },
  { vPeakV: 18, vdDropV: 1.4, fMainsHz: 50, rLoadOhm: 400, cUf: 400, cFilterF: 400e-6 },
  { vPeakV: 20, vdDropV: 1.4, fMainsHz: 60, rLoadOhm: 350, cUf: 330, cFilterF: 330e-6 },
  { vPeakV: 22, vdDropV: 1.4, fMainsHz: 50, rLoadOhm: 500, cUf: 300, cFilterF: 300e-6 },
  { vPeakV: 24, vdDropV: 1.4, fMainsHz: 60, rLoadOhm: 400, cUf: 400, cFilterF: 400e-6 },
] as const;

export const CLIPPER_SETS = [
  { vPeakV: 8, vBiasV: 3.0, vdV: 0.7, rOhm: 1000 },
  { vPeakV: 10, vBiasV: 4.0, vdV: 0.7, rOhm: 1200 },
  { vPeakV: 12, vBiasV: 5.0, vdV: 0.7, rOhm: 1500 },
  { vPeakV: 15, vBiasV: 6.0, vdV: 0.7, rOhm: 2000 },
  { vPeakV: 9, vBiasV: 3.5, vdV: 0.7, rOhm: 1000 },
  { vPeakV: 14, vBiasV: 4.5, vdV: 0.7, rOhm: 1500 },
] as const;

export const ZENER_REG_SETS = [
  { vsV: 15, vzV: 5.1, rSeriesOhm: 220, rLoadOhm: 470 },
  { vsV: 12, vzV: 6.2, rSeriesOhm: 150, rLoadOhm: 620 },
  { vsV: 18, vzV: 9.1, rSeriesOhm: 200, rLoadOhm: 910 },
  { vsV: 20, vzV: 12.0, rSeriesOhm: 160, rLoadOhm: 600 },
  { vsV: 16, vzV: 5.6, rSeriesOhm: 260, rLoadOhm: 280 },
  { vsV: 24, vzV: 10.0, rSeriesOhm: 350, rLoadOhm: 500 },
] as const;

export const BOSS_RECTIFIER_SETS = [
  { vPeakV: 16.4, vdDropV: 1.4, fMainsHz: 60, rLoadOhm: 250, cUf: 400, cFilterF: 400e-6 },
  { vPeakV: 19.4, vdDropV: 1.4, fMainsHz: 60, rLoadOhm: 200, cUf: 500, cFilterF: 500e-6 },
  { vPeakV: 13.4, vdDropV: 1.4, fMainsHz: 50, rLoadOhm: 250, cUf: 400, cFilterF: 400e-6 },
  { vPeakV: 21.4, vdDropV: 1.4, fMainsHz: 50, rLoadOhm: 250, cUf: 500, cFilterF: 500e-6 },
  { vPeakV: 22.4, vdDropV: 1.4, fMainsHz: 60, rLoadOhm: 250, cUf: 400, cFilterF: 400e-6 },
  { vPeakV: 15.8, vdDropV: 1.4, fMainsHz: 60, rLoadOhm: 200, cUf: 625, cFilterF: 625e-6 },
] as const;

export const BOSS_ZENER_SETS = [
  { vsHighV: 15.0, vsLowV: 13.75, vzV: 5.1, rSeriesOhm: 150, rLoadOhm: 300 },
  { vsHighV: 18.0, vsLowV: 16.5, vzV: 9.1, rSeriesOhm: 160, rLoadOhm: 650 },
  { vsHighV: 12.0, vsLowV: 10.8, vzV: 5.6, rSeriesOhm: 100, rLoadOhm: 280 },
  { vsHighV: 20.0, vsLowV: 18.4, vzV: 12.0, rSeriesOhm: 120, rLoadOhm: 480 },
  { vsHighV: 21.0, vsLowV: 19.25, vzV: 10.0, rSeriesOhm: 185, rLoadOhm: 400 },
  { vsHighV: 14.4, vsLowV: 13.44, vzV: 6.2, rSeriesOhm: 140, rLoadOhm: 310 },
] as const;

/**
 * Chapter 26: Diodes and diode circuits.
 * Ideal vs. constant-drop diode models, Shockley exponential & load-line Q-point,
 * half-wave & full-wave bridge rectifiers with RC ripple filtering, clippers/clampers
 * & Zener voltage regulators, and a full mains-to-regulated-rail supply boss.
 */
export const diodesChapter: Chapter = {
  id: "diodes",
  number: 26,
  title: "Diodes and diode circuits",
  blurb: "Model one-way pn junctions from the 0.7 V sketch to the Shockley curve, then build rectifiers, clippers, clampers, and Zener regulators.",
  college: "Intro electronics: diode circuit models, rectifiers with ripple filters, waveshaping, and Zener regulation",
  topics: [
    "Ideal vs. 0.7 V model",
    "Shockley & load line",
    "Rectifiers & ripple",
    "Clippers, clampers & Zeners",
  ],
  art: "diode-drop",
  badge: "Rectifier Pro",
  lessons: [
    {
      id: "ideal-and-const-drop",
      title: "Ideal diode vs. constant 0.7 V drop",
      minutes: 15,
      summary: "Model a diode as a one-way check valve: compare the zero-volt ideal switch against a fixed 0.7 V silicon drop, reverse cutoff, and component power.",
      kind: "play",
      blocks: [
        { type: "art", art: "diode-drop" },
        {
          type: "p",
          text: "A pn-junction diode acts like a one-way electrical check valve. Its schematic arrow points from the anode (p-side) toward the bar on the cathode (n-side), showing the direction conventional forward current flows. Unlike a resistor, a diode does not obey a single straight V/I ratio when polarity flips.",
        },
        {
          type: "p",
          text: "To analyze diode circuits without calculus, engineers start with two fast piecewise-linear models. Under the ideal diode model, a forward-biased diode closes like a zero-ohm switch with $V_{\\mathrm{D}} = 0\\text{ V}$, and a reverse-biased diode opens with $I_{\\mathrm{D}} = 0\\text{ A}$. Under the constant-drop silicon model, a forward-biased diode still conducts freely once $V_{\\mathrm{s}} > 0.7\\text{ V}$, but holds a steady $V_{\\mathrm{D}} = 0.7\\text{ V}$ barrier across itself (roughly $1.8\\text{ V}$ to $2.2\\text{ V}$ for many visible LEDs).",
        },
        {
          type: "math",
          tex: "I_{\\mathrm{D}} = \\begin{cases} \\dfrac{V_{\\mathrm{s}} - V_{\\mathrm{D}}}{R}, & V_{\\mathrm{s}} > V_{\\mathrm{D}} \\\\[8pt] 0, & V_{\\mathrm{s}} \\le V_{\\mathrm{D}} \\end{cases} \\qquad P_{\\mathrm{D}} = V_{\\mathrm{D}}\\,I_{\\mathrm{D}}, \\quad P_{\\mathrm{R}} = I_{\\mathrm{D}}^2\\,R",
        },
        {
          type: "p",
          text: "Worked check: wire an $8\\text{ V}$ battery in series with a silicon diode ($V_{\\mathrm{D}} = 0.7\\text{ V}$) and a $365\\ \\Omega$ resistor. The ideal model predicts $8 / 365 \\approx 21.92\\text{ mA}$, while the constant-drop model leaves $8 - 0.7 = 7.3\\text{ V}$ across the resistor for $I_{\\mathrm{D}} = 7.3 / 365 = 20\\text{ mA}$. The diode warms at $P_{\\mathrm{D}} = 0.7 \\times 0.02 = 14\\text{ mW}$, the resistor warms at $P_{\\mathrm{R}} = 7.3 \\times 0.02 = 146\\text{ mW}$, and together they match the $8 \\times 0.02 = 160\\text{ mW}$ delivered by the source. Flip the battery negative and the diode opens: $I_{\\mathrm{D}} = 0\\text{ A}$ and the full reverse supply sits across the diode.",
        },
        {
          type: "callout",
          title: "Before you start",
          text: DIODES_FOOTER,
        },
      ],
      problems: [constDropForwardPowerProblem(), reverseCutoffAndResPowerProblem()],
    },
    {
      id: "shockley-load-line",
      title: "The Shockley equation and load-line Q-point",
      minutes: 17,
      summary: "Trace the exponential Shockley diode curve using thermal voltage and ideality factor, invert it with ln, and intersect it with a KVL load line.",
      kind: "play",
      blocks: [
        { type: "art", art: "diode-shockley" },
        {
          type: "p",
          text: "A real silicon junction does not snap sharply from zero to conducting at $0.7\\text{ V}$; instead, forward current rises smoothly along an exponential curve as applied voltage lowers the junction barrier. William Shockley captured both forward and reverse bias in a single compact law.",
        },
        {
          type: "callout",
          title: "Math pit stop: thermal voltage and inverting e^x with ln",
          text: "Room temperature ($300\\text{ K}$) sets a built-in energy scale called the thermal voltage: $V_{\\mathrm{T}} = kT/q \\approx 25.85\\text{ mV} = 0.02585\\text{ V}$. Real diodes also include an ideality factor $n$ (typically $1$ to $2$) in the exponent $V_{\\mathrm{D}}/(n V_{\\mathrm{T}})$. Because $I_{\\mathrm{S}}$ sits down in picoamps ($10^{-12}\\text{ A}$), every $n V_{\\mathrm{T}}$ step forward multiplies current dramatically, and solving backward for $V_{\\mathrm{D}}$ from a known current uses the natural logarithm $\\ln$.",
        },
        {
          type: "math",
          tex: "I_{\\mathrm{D}} = I_{\\mathrm{S}}\\left(e^{V_{\\mathrm{D}}/(n V_{\\mathrm{T}})} - 1\\right) \\quad\\Longleftrightarrow\\quad V_{\\mathrm{D}} = n V_{\\mathrm{T}}\\ln\\!\\left(\\frac{I_{\\mathrm{D}}}{I_{\\mathrm{S}}} + 1\\right)",
        },
        {
          type: "p",
          text: "When you place that Shockley diode in series with $V_{\\mathrm{s}}$ and $R$, KVL imposes a second rule on $(V_{\\mathrm{D}}, I_{\\mathrm{D}})$: the straight load line $I_{\\mathrm{D}} = (V_{\\mathrm{s}} - V_{\\mathrm{D}})/R$, running from $(0, V_{\\mathrm{s}}/R)$ down to $(V_{\\mathrm{s}}, 0)$. The circuit settles at the Q-point where the load line crosses the exponential curve. Since an exponential and a line cannot be solved in one closed-form step, start from a trial silicon drop around $0.7\\text{ V}$, compute $I^{(0)} = (V_{\\mathrm{s}} - 0.7)/R$, plug $I^{(0)}$ into $n V_{\\mathrm{T}}\\ln(I/I_{\\mathrm{S}} + 1)$ to update $V_{\\mathrm{D}}$, and repeat once or twice until $V_{\\mathrm{D}}$ settles.",
        },
        {
          type: "callout",
          title: "Reverse saturation current",
          text: "For negative VD much larger in magnitude than n·VT, the exponential term shrinks close to zero, leaving ID equal to -IS—just a few picoamps of reverse leakage until breakdown.",
        },
      ],
      problems: [shockleyIvCurveProblem(), shockleyLoadLineQpointProblem()],
    },
    {
      id: "half-full-rectifiers",
      title: "Half-wave, bridge rectifiers, and ripple capacitors",
      minutes: 17,
      summary: "Convert AC sine waves into smoothed DC, comparing one-diode half-wave drops and ripple against a four-diode full-wave bridge.",
      kind: "play",
      blocks: [
        { type: "art", art: "diode-rectifier" },
        {
          type: "p",
          text: "Wall transformers deliver alternating current whose voltage swings symmetrically above and below zero with peak amplitude $V_{\\mathrm{peak}}$ and mains frequency $f_{\\mathrm{mains}}$. Rectifiers steer that AC into one direction so a filter capacitor $C$ can hold up a nearly steady DC voltage across load $R_{\\mathrm{L}}$.",
        },
        {
          type: "p",
          text: "In a half-wave rectifier, a single diode sits in series with the load. Only positive peaks exceeding one silicon drop ($0.7\\text{ V}$) charge the capacitor, so $V_{\\mathrm{out,peak}} = V_{\\mathrm{peak}} - 0.7\\text{ V}$ and recharge pulses arrive once per cycle ($f_{\\mathrm{ripple}} = f_{\\mathrm{mains}}$). In a full-wave bridge rectifier, four diodes steer both positive and negative half-cycles upright through the load. Each half-cycle pushes through two conducting diodes in series, doubling the forward loss to $2 \\times 0.7 = 1.4\\text{ V}$ ($V_{\\mathrm{out,peak}} = V_{\\mathrm{peak}} - 1.4\\text{ V}$), while recharging the capacitor twice per mains cycle ($f_{\\mathrm{ripple}} = 2 f_{\\mathrm{mains}}$).",
        },
        {
          type: "math",
          tex: "V_{\\mathrm{pp}} \\approx \\frac{V_{\\mathrm{out,peak}}}{f_{\\mathrm{ripple}}\\,R_{\\mathrm{L}}\\,C}, \\qquad V_{\\mathrm{dc}} \\approx V_{\\mathrm{out,peak}} - \\frac{V_{\\mathrm{pp}}}{2}",
        },
        {
          type: "p",
          text: "Between peaks, the diode turns off and $C$ supplies nearly constant load current $I_{\\mathrm{L}} \\approx V_{\\mathrm{out,peak}}/R_{\\mathrm{L}}$ over the ripple period $1/f_{\\mathrm{ripple}}$, producing a small sawtooth ripple $V_{\\mathrm{pp}}$ whenever $R_{\\mathrm{L}}C \\gg 1/f_{\\mathrm{ripple}}$. Worked check: a $10\\text{ V}$ peak, $50\\text{ Hz}$ source through a full-wave bridge ($1.4\\text{ V}$ drop) gives $V_{\\mathrm{out,peak}} = 8.6\\text{ V}$ and $f_{\\mathrm{ripple}} = 100\\text{ Hz}$. With $R_{\\mathrm{L}} = 500\\ \\Omega$ and $C = 430\\ \\mu\\text{F}$, $V_{\\mathrm{pp}} \\approx 8.6 / (100 \\cdot 500 \\cdot 4.3\\times 10^{-4}) = 0.4\\text{ V}$ and $V_{\\mathrm{dc}} \\approx 8.6 - 0.2 = 8.4\\text{ V}$.",
        },
        {
          type: "callout",
          title: "Bridge vs. half-wave tradeoff",
          text: "A bridge pays one extra 0.7 V drop compared with a half-wave diode, yet doubling f_ripple slices the peak-to-peak ripple in half for the very same filter capacitor.",
        },
      ],
      problems: [halfWaveRcRippleProblem(), fullWaveBridgeRippleProblem()],
    },
    {
      id: "clippers-clampers-zener",
      title: "Clippers, clampers, and Zener voltage regulation",
      minutes: 17,
      summary: "Limit peaks with biased diode clippers, shift DC baselines with clampers, and analyze shunt Zener voltage regulators.",
      kind: "play",
      blocks: [
        { type: "art", art: "diode-zener" },
        {
          type: "p",
          text: "Diodes shape signals as well as power rails. A biased shunt clipper wires a diode in series with a DC reference $V_{\\mathrm{bias}}$ across the output after a series resistor $R$. Whenever the input tries to climb above $V_{\\mathrm{bias}} + V_{\\mathrm{D}}$, the diode turns on and clamps the output flat at $V_{\\mathrm{bias}} + V_{\\mathrm{D}}$ while letting lower voltages pass unchanged. A clamper flips the topology by placing a capacitor in series and the diode in shunt: the capacitor stores a DC charge on the first peak and shifts the entire waveform up or down without slicing off its height.",
        },
        {
          type: "p",
          text: "To hold a steady DC output despite load and supply swings, a Zener diode is engineered to operate safely in reverse breakdown at a tight reference voltage $V_{\\mathrm{Z}}$. Wire the Zener in parallel with load $R_{\\mathrm{L}}$ behind series resistor $R_{\\mathrm{S}}$. Always run a three-step check before assuming regulation:",
        },
        {
          type: "math",
          tex: "V_{\\mathrm{Th}} = V_{\\mathrm{s}}\\frac{R_{\\mathrm{L}}}{R_{\\mathrm{S}} + R_{\\mathrm{L}}}, \\qquad I_{\\mathrm{S}} = \\frac{V_{\\mathrm{s}} - V_{\\mathrm{Z}}}{R_{\\mathrm{S}}}, \\qquad I_{\\mathrm{L}} = \\frac{V_{\\mathrm{Z}}}{R_{\\mathrm{L}}}, \\qquad I_{\\mathrm{Z}} = I_{\\mathrm{S}} - I_{\\mathrm{L}}",
        },
        {
          type: "p",
          text: "First remove the Zener mentally and compute the open-circuit divider voltage $V_{\\mathrm{Th}}$. If $V_{\\mathrm{Th}} < V_{\\mathrm{Z}}$, the Zener never breaks down, $I_{\\mathrm{Z}} = 0$, and $V_{\\mathrm{out}} = V_{\\mathrm{Th}}$. Once $V_{\\mathrm{Th}} \\ge V_{\\mathrm{Z}}$, the Zener clamps $V_{\\mathrm{out}} = V_{\\mathrm{Z}}$, sinks the excess current $I_{\\mathrm{Z}} = I_{\\mathrm{S}} - I_{\\mathrm{L}}$, and dissipates power $P_{\\mathrm{Z}} = V_{\\mathrm{Z}} I_{\\mathrm{Z}}$.",
        },
        {
          type: "callout",
          title: "Never skip the Thévenin breakdown check",
          text: "If RL is too small or RS is too large, VTh drops below VZ, the Zener drops out of breakdown, and Vout falls out of regulation.",
        },
      ],
      problems: [clipperAndClamperProblem(), zenerTheveninPowerProblem()],
    },
    {
      id: "boss-regulated-supply",
      title: "Boss: unregulated mains to regulated Zener rail",
      minutes: 18,
      summary: "Verify a full-wave bridge rectifier's peak and ripple valley, then qualify a downstream Zener regulator under worst-case low and high input checks.",
      kind: "play",
      boss: true,
      blocks: [
        { type: "art", art: "diode-boss" },
        {
          type: "p",
          text: "Every DC bench supply chains the stages you just mastered. Stage 1 rectifies an AC secondary through a 4-diode silicon bridge ($1.4\\text{ V}$ drop, $f_{\\mathrm{ripple}} = 2 f_{\\mathrm{mains}}$) into a reservoir capacitor $C$, creating a sawtooth rail that rides between $V_{\\mathrm{out,peak}}$ at the top of each pulse and the worst-case valley $V_{\\mathrm{dc,min}} = V_{\\mathrm{out,peak}} - V_{\\mathrm{pp}}$ right before recharge.",
        },
        {
          type: "p",
          text: "Stage 2 feeds that unregulated rail into a shunt Zener regulator ($V_{\\mathrm{Z}}$, $R_{\\mathrm{S}}$, $R_{\\mathrm{L}}$). Two worst-case checks qualify the design: at the lowest valley voltage $V_{\\mathrm{s,low}} = V_{\\mathrm{dc,min}}$, $V_{\\mathrm{Th,low}}$ must stay at or above $V_{\\mathrm{Z}}$ so the rail never drops out of regulation; at the highest peak voltage $V_{\\mathrm{s,high}} = V_{\\mathrm{out,peak}}$, the Zener must survive maximum current $I_{\\mathrm{Z,max}}$ and power $P_{\\mathrm{Z,max}}$.",
        },
        {
          type: "math",
          tex: "V_{\\mathrm{dc,min}} = V_{\\mathrm{out,peak}} - V_{\\mathrm{pp}}, \\qquad I_{\\mathrm{Z,max}} = \\frac{V_{\\mathrm{s,high}} - V_{\\mathrm{Z}}}{R_{\\mathrm{S}}} - \\frac{V_{\\mathrm{Z}}}{R_{\\mathrm{L}}}, \\qquad P_{\\mathrm{Z,max}} = V_{\\mathrm{Z}}\\,I_{\\mathrm{Z,max}}",
        },
        {
          type: "callout",
          title: "Badge",
          text: "Clearing both supply checks completes Chapter 26, pays the boss bonus on top of step XP (when at least one boss step is earned without opening the worked solution), and unlocks the Rectifier Pro badge.",
        },
      ],
      problems: [bossBridgeRippleValleyProblem(), bossZenerWorstCaseProblem()],
    },
  ],
};

// --- Lesson 1 problems ---

function constDropForwardPowerProblem(): Problem {
  return {
    id: "const-drop-forward-power",
    title: "Guided: ideal diode vs. 0.7 V constant-drop model",
    intro: "Compare the ideal diode model against the constant $V_{\\mathrm{D}} = {vdV}\\text{ V}$ silicon model in a series circuit ($V_{\\mathrm{s}} = {vsV}\\text{ V}$, $R = {rOhm}\\ \\Omega$).",
    generate: (rng) => ({ ...pick(rng, IDEAL_VS_CONST_SETS) }),
    schematic: (v) =>
      diodeSchematic(
        {
          mode: "series-diode",
          vsLabel: `${v.vsV} V`,
          rLabel: `${v.rOhm} Ω`,
          diodeLabel: `Si (${v.vdV} V)`,
          loadLabel: "Series R",
          statusText: "Forward loop: ideal vs. 0.7 V",
          highlight: "diode",
        },
        `Series diode loop with Vs = ${v.vsV} V, silicon drop ${v.vdV} V, and R = ${v.rOhm} Ω`,
        v.vsV!,
      ),
    steps: [
      choice(
        "forward-check",
        "The positive terminal of the {vsV} V supply connects to the diode anode, and the cathode returns through $R = {rOhm}\\ \\Omega$ to ground. How does the silicon diode behave under the constant-drop model?",
        [
          { id: "fwd", label: "Forward biased and conducting with a steady silicon barrier voltage across the diode" },
          { id: "rev", label: "Reverse biased and open, leaving zero loop current" },
          { id: "short", label: "Conducting as a zero-ohm short with zero voltage across the diode" },
          { id: "boost", label: "Forward biased and adding extra voltage onto the supply" },
        ],
        "fwd",
        [
          "Check whether the anode sits at higher potential than the cathode by more than the silicon turn-on threshold.",
          "With positive supply voltage driving into the anode, the diode is forward biased rather than cut off.",
          "Under the constant-drop silicon model, a conducting diode holds a fixed barrier drop while current flows through R.",
        ],
        "Because the anode is driven well above the cathode ($V_{\\mathrm{s}} = {vsV}\\text{ V} > {vdV}\\text{ V}$), the diode is forward biased and holds $V_{\\mathrm{D}} = {vdV}\\text{ V}$ across itself.",
        {
          rev: "Reverse bias only happens when the cathode sits higher than the anode (or when Vs falls below the turn-on drop).",
          short: "A zero-volt drop belongs to the ideal diode sketch; the constant-drop silicon model keeps VD across the conducting junction.",
          boost: "A passive pn diode drops forward voltage rather than boosting the supply.",
        },
      ),
      num(
        "i-ideal",
        "First apply the ideal diode model ($V_{\\mathrm{D}} = 0\\text{ V}$ when conducting). What loop current $I_{\\mathrm{ideal}}$ flows through $R = {rOhm}\\ \\Omega$?",
        "A",
        [
          "In the ideal model, a forward-biased diode acts like a closed wire with zero voltage across it.",
          "Apply Ohm's law directly across the resistor: I_ideal = Vs / R.",
          "Divide {vsV} V by {rOhm} Ω.",
        ],
        "Under the ideal model, $V_{\\mathrm{D}} = 0\\text{ V}$, so the entire ${vsV}\\text{ V}$ supply appears across $R$ and $I_{\\mathrm{ideal}} = {vsV} / {rOhm}\\text{ A}$.",
        "vsV / rOhm",
        [
          {
            value: "(vsV - vdV) / rOhm",
            message: "That uses the constant-drop model. This step asks for the ideal diode model with zero forward drop.",
          },
          {
            value: "(vsV + vdV) / rOhm",
            message: "A diode never adds voltage to the supply; ideal means zero drop.",
          },
          {
            value: "rOhm / vsV",
            message: "That divides resistance by voltage. Ohm's law for current is Vs / R.",
          },
        ],
      ),
      num(
        "i-const",
        "Now switch to the constant-drop silicon model ($V_{\\mathrm{D}} = {vdV}\\text{ V}$). What current $I_{\\mathrm{D}}$ actually flows around the loop?",
        "A",
        [
          "KVL around the loop subtracts the diode's fixed forward drop before finding the voltage left across R.",
          "Use ID = (Vs - VD) / R.",
          "Subtract {vdV} V from {vsV} V, then divide by {rOhm} Ω.",
        ],
        "By KVL, $V_{\\mathrm{R}} = {vsV} - {vdV}\\text{ V}$, so $I_{\\mathrm{D}} = ({vsV} - {vdV}) / {rOhm}\\text{ A}$.",
        "(vsV - vdV) / rOhm",
        [
          {
            value: "vsV / rOhm",
            message: "That is the ideal zero-drop current; remember to subtract the {vdV} V diode drop first.",
          },
          {
            value: "(vsV + vdV) / rOhm",
            message: "The diode drops {vdV} V along the KVL loop, so subtract it from {vsV} V rather than adding.",
          },
          {
            value: "vdV / rOhm",
            message: "The resistor sees the leftover voltage Vs - VD, not VD itself.",
          },
        ],
      ),
      num(
        "p-diode",
        "Under the constant-drop model ($V_{\\mathrm{D}} = {vdV}\\text{ V}$), what power $P_{\\mathrm{D}}$ does the diode itself dissipate as heat?",
        "W",
        [
          "Power in any two-terminal part equals the voltage across that part times the current flowing through it.",
          "Compute PD = VD · ID using the constant-drop current from the previous step.",
          "Multiply {vdV} V by the loop current ID you just found.",
        ],
        "$P_{\\mathrm{D}} = V_{\\mathrm{D}}\\,I_{\\mathrm{D}} = {vdV} \\cdot ({vsV} - {vdV}) / {rOhm}\\text{ W}$.",
        "vdV * ((vsV - vdV) / rOhm)",
        [
          {
            value: "(vsV - vdV) * ((vsV - vdV) / rOhm)",
            message: "That is the resistor's power VR · ID. Multiply only the diode voltage {vdV} V by ID.",
          },
          {
            value: "vsV * ((vsV - vdV) / rOhm)",
            message: "That is the total power supplied by the battery (Vs · ID), which splits between diode and resistor.",
          },
          {
            value: "vdV * (vsV / rOhm)",
            message: "Use the constant-drop current ID from the previous step rather than the ideal current.",
          },
        ],
      ),
    ],
  };
}

function reverseCutoffAndResPowerProblem(): Problem {
  return {
    id: "reverse-cutoff-and-res-power",
    title: "Your turn: resistor dissipation and reverse-bias cutoff",
    intro: "Find forward current and resistor heating for a series LED ($V_{\\mathrm{D}} = {vdV}\\text{ V}$, $R = {rOhm}\\ \\Omega$), then flip the battery to ${vsRevV}\\text{ V}$.",
    generate: (rng) => ({ ...pick(rng, DIODE_REV_SETS) }),
    schematic: (v) =>
      diodeSchematic(
        {
          mode: "series-diode",
          vsLabel: `${v.vsV} V / ${v.vsRevV} V`,
          rLabel: `${v.rOhm} Ω`,
          diodeLabel: `LED (${v.vdV} V)`,
          loadLabel: "Series R",
          statusText: "Forward heat & reverse cutoff",
          highlight: "resistor",
        },
        `Series LED loop: forward Vs = ${v.vsV} V, Vd = ${v.vdV} V, R = ${v.rOhm} Ω, reverse test ${v.vsRevV} V`,
        v.vsV!,
      ),
    steps: [
      num(
        "i-fwd",
        "With forward supply $V_{\\mathrm{s}} = {vsV}\\text{ V}$, LED forward drop $V_{\\mathrm{D}} = {vdV}\\text{ V}$, and $R = {rOhm}\\ \\Omega$, what forward current $I_{\\mathrm{D}}$ flows?",
        "A",
        [
          "Subtract the LED's constant forward drop from the source voltage to find the voltage across R.",
          "Apply ID = (Vs - VD) / R.",
          "Divide ({vsV} - {vdV}) V by {rOhm} Ω.",
        ],
        "$I_{\\mathrm{D}} = ({vsV} - {vdV}) / {rOhm}\\text{ A}$.",
        "(vsV - vdV) / rOhm",
        [
          {
            value: "vsV / rOhm",
            message: "Include the {vdV} V LED drop by subtracting it from {vsV} V before dividing by R.",
          },
          {
            value: "(vsV + vdV) / rOhm",
            message: "Subtract VD from the supply voltage rather than adding them.",
          },
          {
            value: "vdV / rOhm",
            message: "The voltage across the resistor is Vs - VD, not VD.",
          },
        ],
      ),
      num(
        "p-res",
        "How much power $P_{\\mathrm{R}}$ does the ${rOhm}\\ \\Omega$ current-limiting resistor dissipate?",
        "W",
        [
          "You know both the resistor voltage (Vs - VD) and the loop current ID.",
          "Compute PR = ID² · R (equivalently VR · ID).",
          "Square your forward current from the first step and multiply by {rOhm} Ω.",
        ],
        "$P_{\\mathrm{R}} = I_{\\mathrm{D}}^2\\,{rOhm} = ({vsV} - {vdV})\\,I_{\\mathrm{D}}\\text{ W}$.",
        "((vsV - vdV) / rOhm)^2 * rOhm",
        [
          {
            value: "vdV * ((vsV - vdV) / rOhm)",
            message: "That is the LED power VD · ID. The resistor takes the remaining voltage (Vs - VD).",
          },
          {
            value: "vsV * ((vsV - vdV) / rOhm)",
            message: "That is total battery power; subtract LED heating or use (Vs - VD) · ID.",
          },
          {
            value: "(vsV / rOhm)^2 * rOhm",
            message: "Use the actual LED-limited current (Vs - VD) / R rather than Vs / R.",
          },
        ],
      ),
      choice(
        "rev-state",
        "Now flip the supply polarity to $V_{\\mathrm{s}} = {vsRevV}\\text{ V}$ (well above reverse breakdown). What happens in the series loop?",
        [
          { id: "open", label: "The diode blocks current like an open switch, dropping resistor voltage to nothing" },
          { id: "rev-conduct", label: "Current reverses at magnitude (|Vs| - VD) / R" },
          { id: "half", label: "Half the reverse supply drops across R and half across the diode" },
          { id: "same", label: "Forward current keeps flowing unchanged because R limits it" },
        ],
        "open",
        [
          "Check which terminal of the flipped battery now pulls higher than the other.",
          "With cathode higher than anode and no breakdown reached, the constant-drop diode acts as an open circuit.",
          "Think about what voltage remains across a series resistor when an open switch stops loop current.",
        ],
        "Reverse bias blocks conduction under the constant-drop model ($I_{\\mathrm{D}} = 0\\text{ A}$), so $V_{\\mathrm{R}} = I_{\\mathrm{D}} R = 0\\text{ V}$ and the entire reverse supply drops across the open diode.",
        {
          "rev-conduct": "A standard rectifier diode or LED conducts only one way before breakdown; flipping the source opens the path.",
          half: "With no current flowing through R, Ohm's law forces zero volts across R rather than half the supply.",
          same: "A diode is non-linear and directional, so reversing polarity stops conduction rather than reversing it symmetrically.",
        },
      ),
      num(
        "i-rev",
        "Under that reverse-biased supply $V_{\\mathrm{s}} = {vsRevV}\\text{ V}$, what current $I_{\\mathrm{D}}$ flows around the loop?",
        "A",
        [
          "Check whether any closed path for charge remains under the constant-drop model.",
          "Reverse bias turns the diode into an open circuit prior to breakdown.",
          "Enter the current carried by an open loop.",
        ],
        "Under reverse bias, the constant-drop diode acts open, so $I_{\\mathrm{D}} = 0\\text{ A}$.",
        "0",
        [
          {
            value: "(abs(vsRevV) - vdV) / rOhm",
            message: "Reverse bias does not conduct with a forward drop; the diode blocks current.",
          },
          {
            value: "vsRevV / rOhm",
            message: "The diode is not an ohmic resistor; reverse polarity shuts the loop off.",
          },
          {
            value: "-((abs(vsRevV) - vdV) / rOhm)",
            message: "No reverse conduction current flows prior to breakdown.",
          },
        ],
      ),
    ],
  };
}

// --- Lesson 2 problems ---

function shockleyIvCurveProblem(): Problem {
  return {
    id: "shockley-iv-curve",
    title: "Guided: Shockley exponential current and ln inversion",
    intro: "Analyze a silicon junction with $I_{\\mathrm{S}} = {isPa}\\times 10^{-12}\\text{ A}$, ideality $n = {nIdeality}$, and thermal voltage $V_{\\mathrm{T}} = {vtV}\\text{ V}$.",
    generate: (rng) => ({ ...pick(rng, SHOCKLEY_CURVE_SETS) }),
    schematic: (v) =>
      diodeSchematic(
        {
          mode: "series-diode",
          vsLabel: `VD = ${v.vdTestV} V`,
          rLabel: `n = ${v.nIdeality}`,
          diodeLabel: `IS = ${v.isPa} pA`,
          loadLabel: `VT = 25.85 mV`,
          statusText: "Shockley exponential I-V",
          highlight: "diode",
        },
        `Shockley diode curve with IS = ${v.isPa} pA, n = ${v.nIdeality}, VT = ${v.vtV} V`,
        v.vdTestV!,
      ),
    steps: [
      choice(
        "reverse-saturation",
        "First test deep reverse bias ($V_{\\mathrm{D}} = -5\\text{ V}$) in the Shockley equation $I_{\\mathrm{D}} = I_{\\mathrm{S}}(e^{V_{\\mathrm{D}}/(n V_{\\mathrm{T}})} - 1)$. What does $I_{\\mathrm{D}}$ approach?",
        [
          { id: "sat", label: "A tiny negative saturation current very close to -IS" },
          { id: "boom", label: "An enormous positive current because of the negative exponent" },
          { id: "ohmic", label: "A large negative current equal to VD / R" },
          { id: "plus-is", label: "A positive leakage current equal to +IS" },
        ],
        "sat",
        [
          "Check what happens to e^(-x) when x becomes a large positive number.",
          "With VD negative and large in magnitude compared to n·VT, the exponential term decays toward zero.",
          "Keep the minus sign in (0 - 1) inside the Shockley parentheses.",
        ],
        "When $V_{\\mathrm{D}} = -5\\text{ V}$, $V_{\\mathrm{D}}/(n V_{\\mathrm{T}})$ is deeply negative, so $e^{V_{\\mathrm{D}}/(n V_{\\mathrm{T}})} \\approx 0$ and $I_{\\mathrm{D}} \\approx -I_{\\mathrm{S}}$.",
        {
          boom: "A large negative exponent shrinks e^(VD/(n·VT)) toward zero rather than blowing it up.",
          ohmic: "The Shockley equation models the junction itself without an ohmic reverse short.",
          "plus-is": "The parentheses give (0 - 1), making the reverse leakage current negative (-IS).",
        },
      ),
      num(
        "id-forward",
        "Now apply forward bias $V_{\\mathrm{D}} = {vdTestV}\\text{ V}$ (with $I_{\\mathrm{S}} = {isPa}\\times 10^{-12}\\text{ A}$, $n = {nIdeality}$, $V_{\\mathrm{T}} = {vtV}\\text{ V}$). What forward current $I_{\\mathrm{D}}$ does the Shockley equation predict?",
        "A",
        [
          "Divide VD by the product (n · VT) first to get the dimensionless exponent.",
          "Raise Euler's base to that exponent, subtract one, and multiply by IS.",
          "Compute {isPa}e-12 · (exp({vdTestV} / ({nIdeality} · {vtV})) - 1).",
        ],
        "$I_{\\mathrm{D}} = ({isPa}\\times 10^{-12})\\left(e^{{vdTestV}/({nIdeality}\\cdot {vtV})} - 1\\right)\\text{ A}$.",
        "isA * (exp(vdTestV / (nIdeality * vtV)) - 1)",
        [
          {
            value: "isA * (exp(vdTestV / vtV) - 1)",
            message: "Include the ideality factor n in the denominator of the exponent: VD / (n · VT).",
          },
          {
            value: "isA * (exp((vdTestV * nIdeality) / vtV) - 1)",
            message: "The ideality factor divides VD / VT in the exponent rather than multiplying it.",
          },
          {
            value: "isA * (vdTestV / (nIdeality * vtV))",
            message: "Use the exponential e^(VD/(n·VT)) rather than a linear ratio.",
          },
        ],
      ),
      num(
        "vd-for-target",
        "Invert the Shockley equation: what forward voltage $V_{\\mathrm{D}}$ is required for this diode to carry $I_{\\mathrm{D}} = {iTargetMa}\\text{ mA}$?",
        "V",
        [
          "Divide the target current in amps by IS, then add unity before undoing the exponential.",
          "Use the natural logarithm: VD = n · VT · ln(ID / IS + 1).",
          "Convert {iTargetMa} mA to amps, divide by {isPa}e-12, add one, take ln, and multiply by {nIdeality} · {vtV}.",
        ],
        "$V_{\\mathrm{D}} = {nIdeality}\\cdot {vtV}\\,\\ln\\!\\left(\\frac{{iTargetMa}\\times 10^{-3}}{{isPa}\\times 10^{-12}} + 1\\right)\\text{ V}$.",
        "nIdeality * vtV * ln(iTargetA / isA + 1)",
        [
          {
            value: "vtV * ln(iTargetA / isA + 1)",
            message: "Remember to multiply by the ideality factor {nIdeality} when solving for VD.",
          },
          {
            value: "nIdeality * vtV * log(iTargetA / isA + 1)",
            message: "Invert base-e exponentials with natural log ln, not base-10 log.",
          },
          {
            value: "nIdeality * vtV * (iTargetA / isA)",
            message: "Take the natural logarithm ln(ID / IS + 1) instead of multiplying directly by ID / IS.",
          },
        ],
      ),
    ],
  };
}

function shockleyLoadLineQpointProblem(): Problem {
  return {
    id: "shockley-load-line-qpoint",
    title: "Your turn: load-line intercepts and Q-point intersection",
    intro: "Wire a Shockley diode ($I_{\\mathrm{S}} = {isPa}\\times 10^{-12}\\text{ A}$, $n = {nIdeality}$, $V_{\\mathrm{T}} = {vtV}\\text{ V}$) in series with $V_{\\mathrm{s}} = {vsV}\\text{ V}$ and $R = {rOhm}\\ \\Omega$.",
    generate: (rng) => ({ ...pick(rng, SHOCKLEY_LOADLINE_SETS) }),
    schematic: (v) =>
      diodeSchematic(
        {
          mode: "series-diode",
          vsLabel: `${v.vsV} V`,
          rLabel: `${v.rOhm} Ω`,
          diodeLabel: `IS=${v.isPa} pA, n=${v.nIdeality}`,
          loadLabel: "Q-point",
          statusText: "KVL load line + Shockley curve",
          highlight: "diode",
        },
        `Series Shockley Q-point with Vs = ${v.vsV} V, R = ${v.rOhm} Ω, IS = ${v.isPa} pA, n = ${v.nIdeality}`,
        v.vsV!,
      ),
    steps: [
      num(
        "isc",
        "First trace the KVL load line $I_{\\mathrm{D}} = (V_{\\mathrm{s}} - V_{\\mathrm{D}})/R$. What is the vertical-axis short-circuit intercept $I_{\\mathrm{sc}}$ when $V_{\\mathrm{D}} = 0\\text{ V}$?",
        "A",
        [
          "Set the diode drop to zero inside the load-line equation to find where it crosses the current axis.",
          "I_sc = Vs / R.",
          "Divide {vsV} V by {rOhm} Ω.",
        ],
        "Setting $V_{\\mathrm{D}} = 0\\text{ V}$ on the load line gives $I_{\\mathrm{sc}} = {vsV} / {rOhm}\\text{ A}$.",
        "vsV / rOhm",
        [
          {
            value: "(vsV - 0.7) / rOhm",
            message: "The vertical-axis intercept occurs right at VD = 0 V rather than at a 0.7 V diode drop.",
          },
          {
            value: "rOhm / vsV",
            message: "Current equals voltage divided by resistance, not resistance over voltage.",
          },
          {
            value: "vsV * rOhm",
            message: "Divide Vs by R instead of multiplying them.",
          },
        ],
      ),
      num(
        "vd-q",
        "Find the Q-point diode voltage $V_{\\mathrm{D},Q}$ where the load line crosses the Shockley curve (start from a silicon trial drop near $0.7\\text{ V}$, compute the trial load-line current, feed it into $n V_{\\mathrm{T}}\\ln(I/I_{\\mathrm{S}} + 1)$, and refine once if needed).",
        "V",
        [
          "Begin with a rough silicon knee trial voltage to get an initial resistor current (Vs - V_trial) / R.",
          "Plug that trial current into VD = n · VT · ln(I / IS + 1) to get a refined diode voltage.",
          "Recompute I = ({vsV} - V_refined) / {rOhm} and apply {nIdeality} · {vtV} · ln(I / {isPa}e-12 + 1) once more until VD settles.",
        ],
        "Iterating between $I = ({vsV} - V_{\\mathrm{D}})/{rOhm}$ and $V_{\\mathrm{D}} = {nIdeality}\\cdot {vtV}\\ln(I/{isPa}\\times 10^{-12} + 1)$ converges to $V_{\\mathrm{D},Q} \\approx {vdQ}\\text{ V}$.",
        "vdQ",
        [
          {
            value: "0.7",
            message: "0.7 V is only the constant-drop starting guess; iterate once into the Shockley ln formula to find the real Q-point.",
          },
          {
            value: "vtV * ln(((vsV - 0.7) / rOhm) / isA + 1)",
            message: "Keep the ideality factor {nIdeality} multiplying VT inside VD = n · VT · ln(I / IS + 1).",
          },
          {
            value: "vsV",
            message: "Most of Vs drops across the series resistor at the Q-point rather than across the diode.",
          },
        ],
      ),
      num(
        "id-q",
        "Using that Q-point diode voltage $V_{\\mathrm{D},Q}$ on the KVL load line, what is the Q-point current $I_{\\mathrm{D},Q}$?",
        "A",
        [
          "Every Q-point sits directly on the straight KVL load line.",
          "Substitute your Q-point voltage into ID,Q = (Vs - VD,Q) / R.",
          "Subtract your Q-point diode voltage from {vsV} V and divide by {rOhm} Ω.",
        ],
        "From KVL along the load line, $I_{\\mathrm{D},Q} = ({vsV} - V_{\\mathrm{D},Q}) / {rOhm}\\text{ A}$, matching the Shockley curve at $V_{\\mathrm{D},Q}$.",
        "(vsV - vdQ) / rOhm",
        [
          {
            value: "vsV / rOhm",
            message: "Subtract the Q-point diode voltage VD,Q from Vs before dividing by R.",
          },
          {
            value: "vdQ / rOhm",
            message: "The voltage across R is (Vs - VD,Q), not VD,Q itself.",
          },
          {
            value: "(vsV + vdQ) / rOhm",
            message: "Subtract VD,Q from the supply voltage along the loop rather than adding it.",
          },
        ],
      ),
    ],
  };
}

// --- Lesson 3 problems ---

function halfWaveRcRippleProblem(): Problem {
  return {
    id: "half-wave-rc-ripple",
    title: "Guided: half-wave rectifier peak and RC ripple",
    intro: "An AC secondary of peak amplitude ${vPeakV}\\text{ V}$ at ${fMainsHz}\\text{ Hz}$ drives a single-diode half-wave rectifier ($V_{\\mathrm{drop}} = {vdDropV}\\text{ V}$) feeding $R_{\\mathrm{L}} = {rLoadOhm}\\ \\Omega$ and $C = {cUf}\\ \\mu\\text{F}$.",
    generate: (rng) => ({ ...pick(rng, HALF_WAVE_SETS) }),
    schematic: (v) =>
      diodeSchematic(
        {
          mode: "rectifier-rc",
          vsLabel: `${v.vPeakV} V pk, ${v.fMainsHz} Hz`,
          rLabel: `RL = ${v.rLoadOhm} Ω`,
          diodeLabel: `Si (${v.vdDropV} V)`,
          loadLabel: `C = ${v.cUf} µF`,
          statusText: "Half-wave + C filter",
          highlight: "load",
        },
        `Half-wave rectifier: Vpeak = ${v.vPeakV} V at ${v.fMainsHz} Hz, drop = ${v.vdDropV} V, RL = ${v.rLoadOhm} Ω, C = ${v.cUf} µF`,
        v.vPeakV!,
      ),
    steps: [
      num(
        "v-out-peak",
        "Allowing one silicon forward drop ($V_{\\mathrm{drop}} = {vdDropV}\\text{ V}$), what peak DC output voltage $V_{\\mathrm{out,peak}}$ reaches the capacitor?",
        "V",
        [
          "At the positive AC crest, the diode subtracts one forward barrier from the input peak.",
          "V_out,peak = V_peak - V_drop.",
          "Subtract {vdDropV} V from {vPeakV} V.",
        ],
        "Because one diode conducts in series on the positive half-cycle, $V_{\\mathrm{out,peak}} = {vPeakV} - {vdDropV}\\text{ V}$.",
        "vPeakV - vdDropV",
        [
          {
            value: "vPeakV",
            message: "Subtract the {vdDropV} V silicon diode drop from the AC peak voltage.",
          },
          {
            value: "vPeakV - 2 * vdDropV",
            message: "A half-wave rectifier places only one diode in series with the load, not two.",
          },
          {
            value: "vPeakV / sqrt(2) - vdDropV",
            message: "The filter capacitor charges to the peak voltage minus the diode drop, not the RMS voltage.",
          },
        ],
      ),
      num(
        "f-ripple",
        "How often does the capacitor recharge—what is the ripple frequency $f_{\\mathrm{ripple}}$ across $R_{\\mathrm{L}}$?",
        "Hz",
        [
          "Think about how many positive crests arrive per mains cycle when negative half-cycles are blocked.",
          "A half-wave rectifier passes one pulse per input cycle, matching the mains frequency.",
          "Enter the AC mains frequency directly in hertz.",
        ],
        "A half-wave diode blocks negative half-cycles, giving one recharge peak per cycle: $f_{\\mathrm{ripple}} = {fMainsHz}\\text{ Hz}$.",
        "fMainsHz",
        [
          {
            value: "2 * fMainsHz",
            message: "Doubling the mains frequency happens in a full-wave rectifier. Half-wave passes only one half-cycle per period.",
          },
          {
            value: "fMainsHz / 2",
            message: "Every single mains cycle brings one positive peak, so the ripple frequency is not halved.",
          },
        ],
      ),
      num(
        "v-ripple-pp",
        "Using $V_{\\mathrm{pp}} \\approx V_{\\mathrm{out,peak}} / (f_{\\mathrm{ripple}}\\,R_{\\mathrm{L}}\\,C)$ with $R_{\\mathrm{L}} = {rLoadOhm}\\ \\Omega$ and $C = {cUf}\\ \\mu\\text{F}$, what is the peak-to-peak ripple voltage $V_{\\mathrm{pp}}$?",
        "V",
        [
          "Convert the filter capacitance from microfarads into farads before multiplying.",
          "Divide V_out,peak from the first step by (f_ripple · RL · C).",
          "Divide V_out,peak by ({fMainsHz} · {rLoadOhm} · {cUf}e-6).",
        ],
        "$V_{\\mathrm{pp}} \\approx ({vPeakV} - {vdDropV}) / ({fMainsHz} \\cdot {rLoadOhm} \\cdot {cUf}\\times 10^{-6})\\text{ V}$.",
        "(vPeakV - vdDropV) / (fMainsHz * rLoadOhm * cFilterF)",
        [
          {
            value: "(vPeakV - vdDropV) / (2 * fMainsHz * rLoadOhm * cFilterF)",
            message: "That uses 2·f_mains from a full-wave rectifier; half-wave uses f_mains.",
          },
          {
            value: "vPeakV / (fMainsHz * rLoadOhm * cFilterF)",
            message: "Use the rectified capacitor peak V_out,peak in the numerator rather than the raw AC peak.",
          },
          {
            value: "(vPeakV - vdDropV) / (fMainsHz * rLoadOhm * cUf)",
            message: "Convert {cUf} µF to farads (multiply by 1e-6) before computing Vpp.",
          },
        ],
      ),
      num(
        "v-dc-approx",
        "Using the triangular-ripple midpoint $V_{\\mathrm{dc}} \\approx V_{\\mathrm{out,peak}} - V_{\\mathrm{pp}}/2$, what average DC voltage sits across the load?",
        "V",
        [
          "The average DC level sits halfway between the capacitor peak and the bottom of the ripple droop.",
          "Subtract half of Vpp from V_out,peak.",
          "Take V_out,peak from the first step and subtract half of Vpp from the previous step.",
        ],
        "$V_{\\mathrm{dc}} \\approx V_{\\mathrm{out,peak}} - V_{\\mathrm{pp}}/2$.",
        "(vPeakV - vdDropV) - ((vPeakV - vdDropV) / (fMainsHz * rLoadOhm * cFilterF)) / 2",
        [
          {
            value: "(vPeakV - vdDropV) - ((vPeakV - vdDropV) / (fMainsHz * rLoadOhm * cFilterF))",
            message: "Subtracting full Vpp gives the lowest valley voltage; the average DC sits halfway up at V_out,peak - Vpp / 2.",
          },
          {
            value: "(vPeakV - vdDropV) + ((vPeakV - vdDropV) / (fMainsHz * rLoadOhm * cFilterF)) / 2",
            message: "The capacitor discharges downward between peaks, so subtract Vpp / 2 instead of adding it.",
          },
          {
            value: "vPeakV - ((vPeakV - vdDropV) / (fMainsHz * rLoadOhm * cFilterF)) / 2",
            message: "Start from the rectified peak V_out,peak (after the diode drop), not V_peak.",
          },
        ],
      ),
    ],
  };
}

function fullWaveBridgeRippleProblem(): Problem {
  return {
    id: "full-wave-bridge-ripple",
    title: "Your turn: full-wave bridge rectifier and halved ripple",
    intro: "Drive a 4-diode silicon bridge ($V_{\\mathrm{drop}} = {vdDropV}\\text{ V}$ total) from $V_{\\mathrm{peak}} = {vPeakV}\\text{ V}$ at ${fMainsHz}\\text{ Hz}$, feeding $R_{\\mathrm{L}} = {rLoadOhm}\\ \\Omega$ and $C = {cUf}\\ \\mu\\text{F}$.",
    generate: (rng) => ({ ...pick(rng, FULL_BRIDGE_SETS) }),
    schematic: (v) =>
      diodeSchematic(
        {
          mode: "rectifier-rc",
          vsLabel: `${v.vPeakV} V pk, ${v.fMainsHz} Hz`,
          rLabel: `RL = ${v.rLoadOhm} Ω`,
          diodeLabel: `Bridge (${v.vdDropV} V)`,
          loadLabel: `C = ${v.cUf} µF`,
          statusText: "Full-wave bridge + C",
          highlight: "load",
        },
        `Full-wave silicon bridge: Vpeak = ${v.vPeakV} V at ${v.fMainsHz} Hz, drop = ${v.vdDropV} V, RL = ${v.rLoadOhm} Ω, C = ${v.cUf} µF`,
        v.vPeakV!,
      ),
    steps: [
      choice(
        "bridge-compare",
        "Compared with a single-diode half-wave rectifier driven by the same AC peak and capacitor, what changes in a 4-diode silicon bridge?",
        [
          { id: "two-drops-twice-f", label: "Two diodes conduct per half-cycle (1.4 V loss) while ripple frequency doubles to cut droop" },
          { id: "one-drop-twice-f", label: "Only one diode conducts per half-cycle (0.7 V loss) while ripple frequency doubles" },
          { id: "two-drops-same-f", label: "Two diodes conduct (1.4 V loss) and ripple frequency matches mains frequency" },
          { id: "double-peak", label: "Output peak doubles to twice the AC peak because four diodes add together" },
        ],
        "two-drops-twice-f",
        [
          "Trace the loop through the bridge on a positive half-cycle: current enters via one diode and returns via another.",
          "Two series silicon diodes drop twice the single-diode barrier, while steering both half-cycles doubles the recharge rate.",
          "Pick the option that includes both the two-diode forward loss and the doubled recharge frequency.",
        ],
        "Each half-cycle sends current through two silicon diodes in series ($2 \\times 0.7 = 1.4\\text{ V}$ total drop), and rectifying both polarities doubles $f_{\\mathrm{ripple}}$ to $2 f_{\\mathrm{mains}}$.",
        {
          "one-drop-twice-f": "Current must leave through one bridge diode and return to the transformer through a second diode, giving two drops.",
          "two-drops-same-f": "Flipping the negative half-cycle upright delivers two recharge crests per mains cycle, doubling the ripple frequency.",
          "double-peak": "A bridge rectifier steers polarity without stepping up voltage; diodes drop voltage rather than multiplying it.",
        },
      ),
      num(
        "v-out-peak",
        "With $V_{\\mathrm{peak}} = {vPeakV}\\text{ V}$ and two conducting silicon diodes ($V_{\\mathrm{drop}} = {vdDropV}\\text{ V}$), what peak voltage $V_{\\mathrm{out,peak}}$ charges $C$?",
        "V",
        [
          "Subtract the total two-diode forward drop from the secondary peak voltage.",
          "V_out,peak = V_peak - V_drop.",
          "Subtract {vdDropV} V from {vPeakV} V.",
        ],
        "$V_{\\mathrm{out,peak}} = {vPeakV} - {vdDropV}\\text{ V}$.",
        "vPeakV - vdDropV",
        [
          {
            value: "vPeakV - 0.7",
            message: "A bridge places two diodes in series on every conduction path, so subtract {vdDropV} V instead of 0.7 V.",
          },
          {
            value: "vPeakV",
            message: "Remember to subtract the two-diode bridge forward drop from V_peak.",
          },
        ],
      ),
      num(
        "f-ripple",
        "What ripple frequency $f_{\\mathrm{ripple}}$ reaches the filter capacitor in this full-wave bridge?",
        "Hz",
        [
          "Both positive and negative half-cycles charge the capacitor.",
          "Full-wave ripple frequency equals twice the AC mains frequency.",
          "Double {fMainsHz} Hz.",
        ],
        "Full-wave rectification turns each mains cycle into two pulses: $f_{\\mathrm{ripple}} = 2 \\cdot {fMainsHz}\\text{ Hz}$.",
        "2 * fMainsHz",
        [
          {
            value: "fMainsHz",
            message: "That is the half-wave ripple frequency. A bridge recharges on both half-cycles (2·f_mains).",
          },
          {
            value: "fMainsHz / 2",
            message: "Full-wave rectification doubles the pulse frequency rather than halving it.",
          },
        ],
      ),
      num(
        "v-ripple-pp",
        "Compute the peak-to-peak ripple voltage $V_{\\mathrm{pp}}$ across $R_{\\mathrm{L}} = {rLoadOhm}\\ \\Omega$ and $C = {cUf}\\ \\mu\\text{F}$.",
        "V",
        [
          "Use the full-wave ripple frequency you just computed in the denominator.",
          "Vpp = V_out,peak / (f_ripple · RL · C), with C converted to farads.",
          "Divide V_out,peak by (2 · {fMainsHz} · {rLoadOhm} · {cUf}e-6).",
        ],
        "$V_{\\mathrm{pp}} \\approx ({vPeakV} - {vdDropV}) / (2 \\cdot {fMainsHz} \\cdot {rLoadOhm} \\cdot {cUf}\\times 10^{-6})\\text{ V}$.",
        "(vPeakV - vdDropV) / (2 * fMainsHz * rLoadOhm * cFilterF)",
        [
          {
            value: "(vPeakV - vdDropV) / (fMainsHz * rLoadOhm * cFilterF)",
            message: "Include the factor of 2 in f_ripple = 2·f_mains for a full-wave bridge.",
          },
          {
            value: "(vPeakV - 0.7) / (2 * fMainsHz * rLoadOhm * cFilterF)",
            message: "Use V_out,peak with the full {vdDropV} V two-diode bridge drop in the numerator.",
          },
          {
            value: "(vPeakV - vdDropV) / (2 * fMainsHz * rLoadOhm * cUf)",
            message: "Convert {cUf} µF to farads (multiply by 1e-6) before computing Vpp.",
          },
        ],
      ),
      num(
        "v-dc-approx",
        "Finally, estimate the average DC output voltage $V_{\\mathrm{dc}} \\approx V_{\\mathrm{out,peak}} - V_{\\mathrm{pp}}/2$.",
        "V",
        [
          "Average DC sits halfway down the sawtooth ripple between peak and valley.",
          "Subtract half of Vpp from V_out,peak.",
          "Take V_out,peak minus half of Vpp from the previous step.",
        ],
        "$V_{\\mathrm{dc}} \\approx V_{\\mathrm{out,peak}} - V_{\\mathrm{pp}}/2$.",
        "(vPeakV - vdDropV) - ((vPeakV - vdDropV) / (2 * fMainsHz * rLoadOhm * cFilterF)) / 2",
        [
          {
            value: "(vPeakV - vdDropV) - ((vPeakV - vdDropV) / (2 * fMainsHz * rLoadOhm * cFilterF))",
            message: "Subtract half of Vpp for the average DC voltage; subtracting full Vpp gives the valley.",
          },
          {
            value: "(vPeakV - vdDropV) + ((vPeakV - vdDropV) / (2 * fMainsHz * rLoadOhm * cFilterF)) / 2",
            message: "Capacitor droop pulls voltage below V_out,peak, so subtract Vpp / 2 instead of adding.",
          },
        ],
      ),
    ],
  };
}

// --- Lesson 4 problems ---

function clipperAndClamperProblem(): Problem {
  return {
    id: "clipper-and-clamper-check",
    title: "Guided: biased diode clipper and DC clamper",
    intro: "A ${vPeakV}\\text{ V}$ peak sine wave drives $R = {rOhm}\\ \\Omega$ into a positive shunt diode ($V_{\\mathrm{D}} = {vdV}\\text{ V}$) tied to bias $V_{\\mathrm{bias}} = {vBiasV}\\text{ V}$.",
    generate: (rng) => ({ ...pick(rng, CLIPPER_SETS) }),
    schematic: (v) =>
      diodeSchematic(
        {
          mode: "clipper",
          vsLabel: `±${v.vPeakV} V sine`,
          rLabel: `${v.rOhm} Ω`,
          diodeLabel: `Si (${v.vdV} V)`,
          loadLabel: `Vbias = ${v.vBiasV} V`,
          statusText: "Biased positive shunt clipper",
          highlight: "diode",
        },
        `Biased shunt clipper: ±${v.vPeakV} V input, R = ${v.rOhm} Ω, Si diode (${v.vdV} V), Vbias = ${v.vBiasV} V`,
        v.vPeakV!,
      ),
    steps: [
      num(
        "v-clip-pos",
        "When the input climbs high enough on the positive half-cycle, the downward-pointing diode turns on into the ${vBiasV}$ V reference ($V_{\\mathrm{D}} = {vdV}\\text{ V}$). At what flat ceiling voltage $V_{\\mathrm{clip}}$ does the output limit?",
        "V",
        [
          "Wait until the anode at the output node sits one forward drop above the cathode tied to V_bias.",
          "V_clip = V_bias + VD.",
          "Add {vdV} V to {vBiasV} V.",
        ],
        "The shunt diode begins conducting once $V_{\\mathrm{out}}$ reaches $V_{\\mathrm{bias}} + V_{\\mathrm{D}} = {vBiasV} + {vdV}\\text{ V}$, clamping any higher input peaks flat.",
        "vBiasV + vdV",
        [
          {
            value: "vBiasV",
            message: "Remember to add the {vdV} V forward drop across the conducting diode on top of V_bias.",
          },
          {
            value: "vBiasV - vdV",
            message: "The anode sits at the output node and the cathode at V_bias, so V_out rises VD above V_bias.",
          },
          {
            value: "vPeakV - vdV",
            message: "The bias reference sets the clipping ceiling (V_bias + VD), not the input amplitude.",
          },
        ],
      ),
      num(
        "v-clip-neg",
        "On the negative half-cycle of the $\\pm {vPeakV}\\text{ V}$ input, the shunt diode is reverse biased. With an unloaded output, what minimum negative peak voltage appears at $V_{\\mathrm{out}}$?",
        "V",
        [
          "When the shunt diode acts like an open switch, zero current flows through the series resistor R.",
          "With zero drop across R, the output follows the full negative swing of the input source.",
          "Attach a negative sign to the sine wave's peak amplitude.",
        ],
        "During the negative half-cycle, the diode stays off, zero current flows in $R$, and the output tracks all the way down to $-{vPeakV}\\text{ V}$.",
        "-vPeakV",
        [
          {
            value: "-(vBiasV + vdV)",
            message: "One upward-pointing/downward-shunt diode clips only the positive half-cycle; the negative half passes freely.",
          },
          {
            value: "0",
            message: "Without a reverse-oriented shunt diode to ground, negative swings pass unclipped.",
          },
          {
            value: "vPeakV",
            message: "Watch the negative polarity on the bottom half-cycle of the sine wave.",
          },
        ],
      ),
      choice(
        "clamper-role",
        "Swap the series resistor for a coupling capacitor in a positive diode clamper circuit driven by the same $\\pm {vPeakV}\\text{ V}$ sine wave. How does a clamper transform the waveform?",
        [
          { id: "shifts-dc", label: "It keeps the full peak-to-peak height while shifting the DC baseline upward" },
          { id: "slices-top", label: "It chops off the positive peak flat just like a clipper" },
          { id: "halves-amp", label: "It divides the peak-to-peak amplitude in half across the capacitor" },
          { id: "doubles-f", label: "It flips negative half-cycles upright to double the ripple frequency" },
        ],
        "shifts-dc",
        [
          "Once the coupling capacitor charges to a steady DC voltage, its voltage adds directly to the AC input.",
          "Adding a constant DC offset moves every point of the sine wave up or down together without flattening the peaks.",
          "Choose the response that preserves the peak-to-peak swing while restoring a DC offset.",
        ],
        "A clamper charges the series capacitor on one crest so it behaves like a battery in series, shifting the entire waveform's DC level while preserving its peak-to-peak swing.",
        {
          "slices-top": "Slicing peaks flat is what a clipper does with a series resistor; a series capacitor in a clamper shifts the baseline instead.",
          "halves-amp": "With an open load or long RC time constant, the capacitor stores a fixed DC offset rather than attenuating the AC swing.",
          "doubles-f": "Flipping negative half-cycles upright describes a full-wave rectifier, not a clamper.",
        },
      ),
    ],
  };
}

function zenerTheveninPowerProblem(): Problem {
  return {
    id: "zener-thevenin-power",
    title: "Your turn: Zener Thévenin check, current, and power",
    intro: "A ${vsV}\\text{ V}$ unregulated source feeds $R_{\\mathrm{S}} = {rSeriesOhm}\\ \\Omega$ into a parallel Zener diode ($V_{\\mathrm{Z}} = {vzV}\\text{ V}$) and load $R_{\\mathrm{L}} = {rLoadOhm}\\ \\Omega$.",
    generate: (rng) => ({ ...pick(rng, ZENER_REG_SETS) }),
    schematic: (v) =>
      diodeSchematic(
        {
          mode: "zener-reg",
          vsLabel: `${v.vsV} V`,
          rLabel: `Rs = ${v.rSeriesOhm} Ω`,
          diodeLabel: `Zener Vz = ${v.vzV} V`,
          loadLabel: `RL = ${v.rLoadOhm} Ω`,
          statusText: "Shunt Zener voltage regulator",
          highlight: "diode",
        },
        `Zener regulator: Vs = ${v.vsV} V, Rs = ${v.rSeriesOhm} Ω, Vz = ${v.vzV} V, RL = ${v.rLoadOhm} Ω`,
        v.vsV!,
      ),
    steps: [
      num(
        "v-th",
        "First remove the Zener mentally to test whether reverse breakdown occurs. What open-Zener Thévenin voltage $V_{\\mathrm{Th}}$ sits across $R_{\\mathrm{L}} = {rLoadOhm}\\ \\Omega$?",
        "V",
        [
          "Without the Zener conducting, Rs and RL form a plain two-resistor voltage divider.",
          "Compute V_Th = Vs · RL / (RS + RL).",
          "Multiply {vsV} V by {rLoadOhm} Ω and divide by ({rSeriesOhm} + {rLoadOhm}) Ω.",
        ],
        "Removing the Zener leaves the unloaded divider $V_{\\mathrm{Th}} = {vsV} \\cdot {rLoadOhm} / ({rSeriesOhm} + {rLoadOhm})\\text{ V}$, which exceeds ${vzV}\\text{ V}$ so the Zener regulates.",
        "vsV * rLoadOhm / (rSeriesOhm + rLoadOhm)",
        [
          {
            value: "vsV * rSeriesOhm / (rSeriesOhm + rLoadOhm)",
            message: "Put the load resistor RL in the numerator of the divider to find the output node voltage, not RS.",
          },
          {
            value: "vzV",
            message: "Calculate the open-Zener divider voltage first to verify whether breakdown even happens.",
          },
        ],
      ),
      num(
        "i-zener",
        "Because $V_{\\mathrm{Th}} > {vzV}\\text{ V}$, the Zener locks $V_{\\mathrm{out}} = {vzV}\\text{ V}$. Using KCL at the output node ($I_{\\mathrm{Z}} = I_{\\mathrm{S}} - I_{\\mathrm{L}}$), what current $I_{\\mathrm{Z}}$ flows through the Zener diode?",
        "A",
        [
          "Find the series current IS = (Vs - VZ) / RS and the load current IL = VZ / RL separately.",
          "Apply KCL at the regulated node: IZ = IS - IL.",
          "Compute ({vsV} - {vzV}) / {rSeriesOhm} minus {vzV} / {rLoadOhm}.",
        ],
        "$I_{\\mathrm{S}} = ({vsV} - {vzV})/{rSeriesOhm}$, $I_{\\mathrm{L}} = {vzV}/{rLoadOhm}$, and $I_{\\mathrm{Z}} = I_{\\mathrm{S}} - I_{\\mathrm{L}}$.",
        "(vsV - vzV) / rSeriesOhm - vzV / rLoadOhm",
        [
          {
            value: "(vsV - vzV) / rSeriesOhm",
            message: "That is the total series current IS. Subtract the load current IL = VZ / RL to find IZ.",
          },
          {
            value: "vzV / rLoadOhm",
            message: "That is the load current IL. KCL gives the Zener shunt current as IS - IL.",
          },
          {
            value: "(vsV - vzV) / rSeriesOhm + vzV / rLoadOhm",
            message: "Series current splits between the Zener and the load, so subtract IL from IS rather than adding.",
          },
        ],
      ),
      num(
        "p-zener",
        "How much power $P_{\\mathrm{Z}} = V_{\\mathrm{Z}} I_{\\mathrm{Z}}$ does the regulating Zener diode dissipate as heat?",
        "W",
        [
          "Multiply the constant Zener breakdown voltage by the Zener current you just computed.",
          "PZ = VZ · IZ.",
          "Multiply {vzV} V by IZ from the previous step.",
        ],
        "$P_{\\mathrm{Z}} = {vzV}\\,I_{\\mathrm{Z}}\\text{ W}$.",
        "vzV * ((vsV - vzV) / rSeriesOhm - vzV / rLoadOhm)",
        [
          {
            value: "vzV * ((vsV - vzV) / rSeriesOhm)",
            message: "Use the Zener current IZ rather than the total series current IS.",
          },
          {
            value: "vsV * ((vsV - vzV) / rSeriesOhm - vzV / rLoadOhm)",
            message: "The voltage across the Zener itself is VZ ({vzV} V), not the unregulated source Vs.",
          },
          {
            value: "vzV * (vzV / rLoadOhm)",
            message: "That is the load resistor's power VZ · IL, not the Zener dissipation.",
          },
        ],
      ),
    ],
  };
}

// --- Lesson 5 (Boss) problems ---

function bossBridgeRippleValleyProblem(): Problem {
  return {
    id: "boss-bridge-ripple-valley",
    title: "Boss part 1: bridge rectifier peak and worst-case valley",
    intro: "A silicon full-wave bridge ($V_{\\mathrm{drop}} = {vdDropV}\\text{ V}$) rectifies a ${vPeakV}\\text{ V}$ peak AC secondary at ${fMainsHz}\\text{ Hz}$ into $C = {cUf}\\ \\mu\\text{F}$ with effective DC stage load $R_{\\mathrm{eff}} = {rLoadOhm}\\ \\Omega$.",
    generate: (rng) => ({ ...pick(rng, BOSS_RECTIFIER_SETS) }),
    schematic: (v) =>
      diodeSchematic(
        {
          mode: "rectifier-rc",
          vsLabel: `${v.vPeakV} V pk, ${v.fMainsHz} Hz`,
          rLabel: `Reff = ${v.rLoadOhm} Ω`,
          diodeLabel: `Bridge (${v.vdDropV} V)`,
          loadLabel: `C = ${v.cUf} µF`,
          statusText: "Stage 1: bridge + ripple",
          highlight: "load",
        },
        `Boss Stage 1 bridge rectifier: Vpeak = ${v.vPeakV} V, ${v.fMainsHz} Hz, drop = ${v.vdDropV} V, Reff = ${v.rLoadOhm} Ω, C = ${v.cUf} µF`,
        v.vPeakV!,
      ),
    steps: [
      num(
        "v-out-peak",
        "Subtracting the two-diode bridge forward loss ($V_{\\mathrm{drop}} = {vdDropV}\\text{ V}$), what peak voltage $V_{\\mathrm{out,peak}}$ charges the reservoir capacitor?",
        "V",
        [
          "Every half-cycle in a silicon bridge puts two diodes in series with the AC crest.",
          "V_out,peak = V_peak - V_drop.",
          "Subtract {vdDropV} V from {vPeakV} V.",
        ],
        "$V_{\\mathrm{out,peak}} = {vPeakV} - {vdDropV}\\text{ V}$.",
        "vPeakV - vdDropV",
        [
          {
            value: "vPeakV - 0.7",
            message: "A 4-diode bridge places two silicon diodes in series on every pulse, dropping {vdDropV} V.",
          },
          {
            value: "vPeakV",
            message: "Subtract the bridge diode forward drop from the AC secondary peak.",
          },
        ],
      ),
      num(
        "v-ripple-pp",
        "With full-wave ripple frequency $f_{\\mathrm{ripple}} = 2 f_{\\mathrm{mains}}$, compute the peak-to-peak ripple voltage $V_{\\mathrm{pp}}$ across $R_{\\mathrm{eff}} = {rLoadOhm}\\ \\Omega$ and $C = {cUf}\\ \\mu\\text{F}$.",
        "V",
        [
          "Remember that full-wave rectification doubles the mains frequency when finding f_ripple, and convert C to farads.",
          "Vpp = V_out,peak / (2 · f_mains · Reff · C).",
          "Divide V_out,peak from step one by (2 · {fMainsHz} · {rLoadOhm} · {cUf}e-6).",
        ],
        "$V_{\\mathrm{pp}} = ({vPeakV} - {vdDropV}) / (2 \\cdot {fMainsHz} \\cdot {rLoadOhm} \\cdot {cUf}\\times 10^{-6})\\text{ V}$.",
        "(vPeakV - vdDropV) / (2 * fMainsHz * rLoadOhm * cFilterF)",
        [
          {
            value: "(vPeakV - vdDropV) / (fMainsHz * rLoadOhm * cFilterF)",
            message: "Use the full-wave ripple frequency 2·f_mains in the denominator.",
          },
          {
            value: "vPeakV / (2 * fMainsHz * rLoadOhm * cFilterF)",
            message: "Use the rectified peak V_out,peak (after the bridge diode drop) in the numerator.",
          },
          {
            value: "(vPeakV - vdDropV) / (2 * fMainsHz * rLoadOhm * cUf)",
            message: "Convert {cUf} µF into farads (1e-6) before multiplying.",
          },
        ],
      ),
      num(
        "v-dc-approx",
        "What is the approximate average DC voltage $V_{\\mathrm{dc}} \\approx V_{\\mathrm{out,peak}} - V_{\\mathrm{pp}}/2$ leaving the filter capacitor?",
        "V",
        [
          "The average DC level sits halfway between the crest and the ripple trough.",
          "V_dc = V_out,peak - Vpp / 2.",
          "Take V_out,peak minus half of Vpp from the previous step.",
        ],
        "$V_{\\mathrm{dc}} \\approx V_{\\mathrm{out,peak}} - V_{\\mathrm{pp}}/2$.",
        "(vPeakV - vdDropV) - ((vPeakV - vdDropV) / (2 * fMainsHz * rLoadOhm * cFilterF)) / 2",
        [
          {
            value: "(vPeakV - vdDropV) - ((vPeakV - vdDropV) / (2 * fMainsHz * rLoadOhm * cFilterF))",
            message: "Subtracting full Vpp gives the lowest valley; average DC subtracts half of Vpp.",
          },
          {
            value: "(vPeakV - vdDropV) + ((vPeakV - vdDropV) / (2 * fMainsHz * rLoadOhm * cFilterF)) / 2",
            message: "Ripple sags below V_out,peak, so subtract Vpp / 2 instead of adding.",
          },
        ],
      ),
      num(
        "v-dc-min",
        "What is the worst-case minimum valley voltage $V_{\\mathrm{dc,min}} = V_{\\mathrm{out,peak}} - V_{\\mathrm{pp}}$ right before each recharge pulse?",
        "V",
        [
          "At the very bottom of the sawtooth droop, the full peak-to-peak ripple has subtracted from the peak.",
          "V_dc,min = V_out,peak - Vpp.",
          "Subtract the full Vpp from V_out,peak.",
        ],
        "$V_{\\mathrm{dc,min}} = V_{\\mathrm{out,peak}} - V_{\\mathrm{pp}}$.",
        "(vPeakV - vdDropV) - (vPeakV - vdDropV) / (2 * fMainsHz * rLoadOhm * cFilterF)",
        [
          {
            value: "(vPeakV - vdDropV) - ((vPeakV - vdDropV) / (2 * fMainsHz * rLoadOhm * cFilterF)) / 2",
            message: "That is the average DC midpoint; the lowest valley drops by the full Vpp.",
          },
          {
            value: "vPeakV - (vPeakV - vdDropV) / (2 * fMainsHz * rLoadOhm * cFilterF)",
            message: "Start from V_out,peak (after the 1.4 V bridge drop), not raw V_peak.",
          },
          {
            value: "(vPeakV - vdDropV) + (vPeakV - vdDropV) / (2 * fMainsHz * rLoadOhm * cFilterF)",
            message: "The valley is lower than the peak, so subtract Vpp rather than adding.",
          },
        ],
      ),
    ],
  };
}

function bossZenerWorstCaseProblem(): Problem {
  return {
    id: "boss-zener-worst-case",
    title: "Boss part 2: worst-case Zener regulation and power rating",
    intro: "Feed an unregulated rail swinging from valley $V_{\\mathrm{s,low}} = {vsLowV}\\text{ V}$ up to peak $V_{\\mathrm{s,high}} = {vsHighV}\\text{ V}$ into a Zener regulator ($V_{\\mathrm{Z}} = {vzV}\\text{ V}$, $R_{\\mathrm{S}} = {rSeriesOhm}\\ \\Omega$, $R_{\\mathrm{L}} = {rLoadOhm}\\ \\Omega$).",
    generate: (rng) => ({ ...pick(rng, BOSS_ZENER_SETS) }),
    schematic: (v) =>
      diodeSchematic(
        {
          mode: "zener-reg",
          vsLabel: `${v.vsLowV}–${v.vsHighV} V`,
          rLabel: `Rs = ${v.rSeriesOhm} Ω`,
          diodeLabel: `Zener Vz = ${v.vzV} V`,
          loadLabel: `RL = ${v.rLoadOhm} Ω`,
          statusText: "Stage 2: worst-case low/high Zener",
          highlight: "diode",
        },
        `Boss Stage 2 Zener regulator: Vs = ${v.vsLowV}-${v.vsHighV} V, Rs = ${v.rSeriesOhm} Ω, Vz = ${v.vzV} V, RL = ${v.rLoadOhm} Ω`,
        v.vsLowV!,
      ),
    steps: [
      num(
        "v-th-low",
        "Worst-case LOW check (at the ripple valley $V_{\\mathrm{s,low}} = {vsLowV}\\text{ V}$): compute the open-Zener Thévenin voltage $V_{\\mathrm{Th,low}}$ to prove the Zener still stays in breakdown ($V_{\\mathrm{Th,low}} \\ge {vzV}\\text{ V}$).",
        "V",
        [
          "Remove the Zener mentally and use the lowest input valley voltage in the Rs-RL divider.",
          "V_Th,low = Vs,low · RL / (RS + RL).",
          "Multiply {vsLowV} V by {rLoadOhm} Ω and divide by ({rSeriesOhm} + {rLoadOhm}) Ω.",
        ],
        "At the ripple valley, $V_{\\mathrm{Th,low}} = {vsLowV} \\cdot {rLoadOhm} / ({rSeriesOhm} + {rLoadOhm})\\text{ V} \\ge {vzV}\\text{ V}$, confirming regulation holds even at minimum input.",
        "vsLowV * rLoadOhm / (rSeriesOhm + rLoadOhm)",
        [
          {
            value: "vsHighV * rLoadOhm / (rSeriesOhm + rLoadOhm)",
            message: "Test regulation at the lowest ripple valley ({vsLowV} V), not at the high peak.",
          },
          {
            value: "vsLowV * rSeriesOhm / (rSeriesOhm + rLoadOhm)",
            message: "Put the load resistor RL in the numerator of the divider rather than RS.",
          },
        ],
      ),
      num(
        "i-load",
        "While regulating cleanly at $V_{\\mathrm{out}} = {vzV}\\text{ V}$, what steady load current $I_{\\mathrm{L}}$ flows into $R_{\\mathrm{L}} = {rLoadOhm}\\ \\Omega$?",
        "A",
        [
          "The Zener clamps the parallel load node directly at VZ.",
          "Apply Ohm's law on the load resistor: IL = VZ / RL.",
          "Divide {vzV} V by {rLoadOhm} Ω.",
        ],
        "With the output clamped at $V_{\\mathrm{Z}}$, $I_{\\mathrm{L}} = {vzV} / {rLoadOhm}\\text{ A}$.",
        "vzV / rLoadOhm",
        [
          {
            value: "vsLowV / rLoadOhm",
            message: "The Zener clamps the load voltage at {vzV} V rather than the unregulated valley voltage.",
          },
          {
            value: "vzV / rSeriesOhm",
            message: "Divide VZ by the load resistance RL rather than RS.",
          },
        ],
      ),
      num(
        "i-series-high",
        "Now run the worst-case HIGH check at the ripple crest $V_{\\mathrm{s,high}} = {vsHighV}\\text{ V}$: what maximum series current $I_{\\mathrm{S,max}}$ flows through $R_{\\mathrm{S}} = {rSeriesOhm}\\ \\Omega$?",
        "A",
        [
          "Subtract the clamped output voltage VZ from the highest input crest to find the voltage across RS.",
          "IS,max = (Vs,high - VZ) / RS.",
          "Divide ({vsHighV} - {vzV}) V by {rSeriesOhm} Ω.",
        ],
        "At the highest input peak, $I_{\\mathrm{S,max}} = ({vsHighV} - {vzV}) / {rSeriesOhm}\\text{ A}$.",
        "(vsHighV - vzV) / rSeriesOhm",
        [
          {
            value: "(vsLowV - vzV) / rSeriesOhm",
            message: "Use the high crest {vsHighV} V for maximum series current rather than the low valley.",
          },
          {
            value: "vsHighV / rSeriesOhm",
            message: "The output end of RS sits at VZ, so subtract VZ from {vsHighV} V first.",
          },
          {
            value: "(vsHighV - vzV) / (rSeriesOhm + rLoadOhm)",
            message: "Because the Zener pins V_out at VZ, RS carries (Vs,high - VZ) across RS alone.",
          },
        ],
      ),
      num(
        "i-zener-high",
        "At that same ripple peak ($V_{\\mathrm{s,high}} = {vsHighV}\\text{ V}$), what maximum shunt current $I_{\\mathrm{Z,max}}$ must the Zener diode sink?",
        "A",
        [
          "Apply KCL at the regulated output node: the Zener takes whatever series current does not enter the load.",
          "IZ,max = IS,max - IL.",
          "Subtract IL from IS,max that you found in the previous two steps.",
        ],
        "$I_{\\mathrm{Z,max}} = I_{\\mathrm{S,max}} - I_{\\mathrm{L}}$.",
        "(vsHighV - vzV) / rSeriesOhm - vzV / rLoadOhm",
        [
          {
            value: "(vsHighV - vzV) / rSeriesOhm",
            message: "That is total series current IS,max. Subtract the constant load current IL.",
          },
          {
            value: "(vsLowV - vzV) / rSeriesOhm - vzV / rLoadOhm",
            message: "Worst-case Zener current occurs at the highest ripple crest, not at the valley.",
          },
          {
            value: "(vsHighV - vzV) / rSeriesOhm + vzV / rLoadOhm",
            message: "Current entering through RS splits between the load and Zener, so subtract IL from IS,max.",
          },
        ],
      ),
      num(
        "p-zener-max",
        "What is the Zener diode's worst-case maximum power dissipation $P_{\\mathrm{Z,max}} = V_{\\mathrm{Z}} I_{\\mathrm{Z,max}}$ so you can pick a safe wattage rating?",
        "W",
        [
          "Power rating must cover the highest Zener current multiplied by the regulated breakdown voltage.",
          "PZ,max = VZ · IZ,max.",
          "Multiply {vzV} V by IZ,max from the previous step.",
        ],
        "$P_{\\mathrm{Z,max}} = {vzV}\\,I_{\\mathrm{Z,max}}\\text{ W}$. Choose a Zener wattage rating comfortably above this ceiling.",
        "vzV * ((vsHighV - vzV) / rSeriesOhm - vzV / rLoadOhm)",
        [
          {
            value: "vzV * ((vsLowV - vzV) / rSeriesOhm - vzV / rLoadOhm)",
            message: "Size the Zener power rating for the worst-case high input peak, not the valley.",
          },
          {
            value: "vzV * ((vsHighV - vzV) / rSeriesOhm)",
            message: "Multiply VZ by the Zener current IZ,max rather than the total series current IS,max.",
          },
          {
            value: "vsHighV * ((vsHighV - vzV) / rSeriesOhm - vzV / rLoadOhm)",
            message: "The voltage across the Zener is VZ ({vzV} V), not the unregulated crest voltage.",
          },
        ],
      ),
    ],
  };
}
