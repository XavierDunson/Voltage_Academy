import type { Rng } from "../../lib/rng";
import type { Chapter, ChoiceStep, NumStep, Problem } from "../types";

export const AC_STEADY_FOOTER =
  "Voltage Academy is a practice companion to your college coursework, not a replacement for it.";

/** Extra XP when the boss lesson is cleared. Paid once, through the existing award key. */
export const AC_STEADY_BOSS_BONUS = 48;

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
): NumStep {
  return { kind: "number", id, prompt, unit, hints, solution, expect, mistakes };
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

// --- Curated parameter sets (verified over 40 seeds for clean units and zero mistake collisions) ---

export const INDUCTOR_REACTANCE_SETS = [
  { vsPeak: 12, freqHz: 100, rOhms: 80, lMh: 50 },
  { vsPeak: 15, freqHz: 200, rOhms: 120, lMh: 40 },
  { vsPeak: 10, freqHz: 250, rOhms: 150, lMh: 60 },
  { vsPeak: 18, freqHz: 400, rOhms: 100, lMh: 25 },
  { vsPeak: 20, freqHz: 500, rOhms: 180, lMh: 30 },
  { vsPeak: 24, freqHz: 800, rOhms: 200, lMh: 15 },
] as const;

export const CAPACITOR_REACTANCE_SETS = [
  { vsPeak: 12, freqHz: 100, rOhms: 150, cUf: 25 },
  { vsPeak: 15, freqHz: 200, rOhms: 120, cUf: 10 },
  { vsPeak: 10, freqHz: 250, rOhms: 180, cUf: 15 },
  { vsPeak: 18, freqHz: 400, rOhms: 110, cUf: 4 },
  { vsPeak: 20, freqHz: 500, rOhms: 220, cUf: 6 },
  { vsPeak: 24, freqHz: 1000, rOhms: 160, cUf: 1.5 },
] as const;

export const SERIES_RC_SETS = [
  { vsPeak: 15, freqHz: 100, rOhms: 60, cUf: 20 },
  { vsPeak: 12, freqHz: 200, rOhms: 100, cUf: 10 },
  { vsPeak: 20, freqHz: 250, rOhms: 80, cUf: 15 },
  { vsPeak: 18, freqHz: 400, rOhms: 120, cUf: 5 },
  { vsPeak: 24, freqHz: 500, rOhms: 50, cUf: 4 },
  { vsPeak: 10, freqHz: 1000, rOhms: 100, cUf: 2.5 },
] as const;

export const SERIES_RLC_SETS = [
  { vsPeak: 20, freqHz: 500, rOhms: 40, lMh: 20, cUf: 10 },
  { vsPeak: 24, freqHz: 250, rOhms: 50, lMh: 25, cUf: 6 },
  { vsPeak: 18, freqHz: 400, rOhms: 35, lMh: 35, cUf: 10 },
  { vsPeak: 15, freqHz: 200, rOhms: 45, lMh: 20, cUf: 12 },
  { vsPeak: 25, freqHz: 800, rOhms: 55, lMh: 25, cUf: 4 },
  { vsPeak: 16, freqHz: 1000, rOhms: 80, lMh: 10, cUf: 1.2 },
] as const;

export const PARALLEL_ADMITTANCE_SETS = [
  { vsPeak: 12, freqHz: 500, rOhms: 50, lMh: 20, cUf: 15 },
  { vsPeak: 15, freqHz: 250, rOhms: 40, lMh: 25, cUf: 8 },
  { vsPeak: 10, freqHz: 400, rOhms: 80, lMh: 25, cUf: 12 },
  { vsPeak: 18, freqHz: 200, rOhms: 50, lMh: 30, cUf: 10 },
  { vsPeak: 20, freqHz: 800, rOhms: 100, lMh: 15, cUf: 5 },
  { vsPeak: 24, freqHz: 1000, rOhms: 60, lMh: 8, cUf: 1.2 },
] as const;

export const PARALLEL_Z_SETS = [
  { vsPeak: 12, freqHz: 400, rOhms: 60, lMh: 40, cUf: 12 },
  { vsPeak: 16, freqHz: 500, rOhms: 80, lMh: 15, cUf: 3 },
  { vsPeak: 20, freqHz: 250, rOhms: 50, lMh: 40, cUf: 25 },
  { vsPeak: 14, freqHz: 800, rOhms: 100, lMh: 25, cUf: 4 },
  { vsPeak: 18, freqHz: 200, rOhms: 40, lMh: 20, cUf: 10 },
  { vsPeak: 24, freqHz: 1000, rOhms: 120, lMh: 25, cUf: 3 },
] as const;

export const AC_DIVIDER_SETS = [
  { vsPeak: 15, freqHz: 500, rOhms: 50, cUf: 4 },
  { vsPeak: 20, freqHz: 250, rOhms: 120, cUf: 8 },
  { vsPeak: 12, freqHz: 200, rOhms: 50, cUf: 10 },
  { vsPeak: 18, freqHz: 400, rOhms: 100, cUf: 8 },
  { vsPeak: 24, freqHz: 1000, rOhms: 150, cUf: 2 },
  { vsPeak: 16, freqHz: 100, rOhms: 40, cUf: 20 },
] as const;

export const AC_THEVENIN_SETS = [
  { vsPeak: 12, freqHz: 500, rOhms: 60, cUf: 3 },
  { vsPeak: 18, freqHz: 250, rOhms: 120, cUf: 10 },
  { vsPeak: 15, freqHz: 400, rOhms: 50, cUf: 5 },
  { vsPeak: 20, freqHz: 800, rOhms: 160, cUf: 2.5 },
  { vsPeak: 24, freqHz: 200, rOhms: 48, cUf: 10 },
  { vsPeak: 16, freqHz: 1000, rOhms: 125, cUf: 2.5 },
] as const;

export const BOSS_INDUCTIVE_SETS = [
  { vsPeak: 24, freqHz: 600, rOhms: 40, lMh: 25, cUf: 8 },
  { vsPeak: 20, freqHz: 500, rOhms: 45, lMh: 35, cUf: 10 },
  { vsPeak: 18, freqHz: 800, rOhms: 40, lMh: 22, cUf: 4 },
  { vsPeak: 15, freqHz: 400, rOhms: 50, lMh: 40, cUf: 12 },
  { vsPeak: 30, freqHz: 1000, rOhms: 50, lMh: 20, cUf: 3 },
  { vsPeak: 25, freqHz: 750, rOhms: 55, lMh: 25, cUf: 5 },
] as const;

export const BOSS_CAPACITIVE_SETS = [
  { vsPeak: 20, freqHz: 250, rOhms: 45, lMh: 15, cUf: 8 },
  { vsPeak: 18, freqHz: 200, rOhms: 40, lMh: 20, cUf: 8 },
  { vsPeak: 24, freqHz: 400, rOhms: 35, lMh: 10, cUf: 5 },
  { vsPeak: 15, freqHz: 500, rOhms: 30, lMh: 8, cUf: 4 },
  { vsPeak: 22, freqHz: 300, rOhms: 40, lMh: 12, cUf: 6 },
  { vsPeak: 16, freqHz: 600, rOhms: 35, lMh: 5, cUf: 3 },
] as const;

/**
 * Chapter 20: Impedance and AC steady-state.
 * Element impedances (Z_R, Z_L, Z_C), series AC phasor KVL, parallel admittance
 * and KCL, complex AC dividers & Thévenin equivalents, and the AC crossover boss.
 */
export const acSteadyStateChapter: Chapter = {
  id: "ac-steady-state",
  number: 20,
  title: "Impedance and AC steady-state",
  blurb: "Resistors, inductors, and capacitors become complex impedances Z, letting phasor KVL, KCL, dividers, and Thévenin work just like DC.",
  college: "Intro circuits: sinusoidal steady-state analysis, impedance, and AC network theorems",
  topics: ["Impedance Z_R, Z_L, Z_C", "Series AC & phase", "Admittance & parallel AC", "AC divider & Thévenin"],
  art: "ac-net-z",
  badge: "Phasor Analyst",
  lessons: [
    {
      id: "impedance-elements",
      title: "Impedance of R, L, and C",
      minutes: 14,
      summary: "Turn resistors, inductors, and capacitors into complex impedances Z_R, Z_L, and Z_C so AC circuits obey phasor Ohm's law.",
      kind: "play",
      blocks: [
        { type: "art", art: "ac-net-z" },
        {
          type: "p",
          text: "With a steady DC battery, a capacitor acts like an open gap and an inductor acts like a short wire. Swap in a sine wave at frequency $f$, and neither part holds still: their voltages and currents oscillate continuously, and inductors and capacitors shift voltage and current by a quarter cycle ($90^\\circ$) relative to each other.",
        },
        {
          type: "p",
          text: "Math Pit Stop: in electrical engineering we write $j = \\sqrt{-1}$ so the letter $i$ stays free for current. On the complex phasor plane, multiplying by $+j$ rotates an arrow $+90^\\circ$ counterclockwise, while multiplying by $-j = 1/j$ rotates it $-90^\\circ$ clockwise. Angular frequency $\\omega = 2\\pi f$ converts cycles per second (hertz) into radians per second.",
        },
        {
          type: "p",
          text: "Because differentiating a sine wave pulls out a factor of $\\omega$ and shifts phase by $+90^\\circ$ ($\\times j$), the differential laws $v_L = L\\,di/dt$ and $i_C = C\\,dv/dt$ turn into pure algebra for phasor amplitudes $\\mathbf{V} = \\mathbf{I}Z$:",
        },
        {
          type: "math",
          tex: "Z_R = R, \\qquad Z_L = j\\omega L = j(2\\pi f L), \\qquad Z_C = \\frac{1}{j\\omega C} = -\\frac{j}{\\omega C} = -\\frac{j}{2\\pi f C}",
        },
        {
          type: "p",
          text: "The magnitudes $X_L = \\omega L$ (inductive reactance) and $X_C = 1/(\\omega C)$ (capacitive reactance) are both measured in ohms ($\\Omega$). A resistor keeps voltage and current in phase ($0^\\circ$). An inductor's $+j$ makes voltage lead current by $+90^\\circ$, and a capacitor's $-j$ makes voltage lag current by $-90^\\circ$.",
        },
        {
          type: "p",
          text: "Worked check at $f = 500\\text{ Hz}$ ($\\omega = 2\\pi(500) \\approx 3141.6\\text{ rad/s}$): a $100\\ \\Omega$ resistor stays $Z_R = 100\\ \\Omega$. A $20\\text{ mH}$ ($0.02\\text{ H}$) inductor has $X_L = 3141.6 \\times 0.02 \\approx 62.83\\ \\Omega$, so $Z_L = +j\\,62.83\\ \\Omega$. A $5\\ \\mu\\text{F}$ ($5\\times 10^{-6}\\text{ F}$) capacitor has $X_C = 1 / (3141.6 \\times 5\\times 10^{-6}) \\approx 63.66\\ \\Omega$, so $Z_C = -j\\,63.66\\ \\Omega$.",
        },
        {
          type: "callout",
          title: "Prefixes before multiplying by omega",
          text: "Always convert millihenries ($1\\text{ mH} = 10^{-3}\\text{ H}$) to henries and microfarads ($1\\ \\mu\\text{F} = 10^{-6}\\text{ F}$) to farads before computing $X_L$ or $X_C$, and always keep the $2\\pi$ inside $\\omega = 2\\pi f$.",
        },
        {
          type: "callout",
          title: "Before you start",
          text: AC_STEADY_FOOTER,
        },
      ],
      problems: [inductorReactanceProblem(), capacitorReactanceProblem()],
    },
    {
      id: "series-rlc-phasor",
      title: "Series impedance and phasor KVL",
      minutes: 16,
      summary: "Add R, jX_L, and -jX_C in rectangular form to find |Z|, ∠Z, peak current |I|, and element voltages in series AC loops.",
      kind: "play",
      blocks: [
        { type: "art", art: "ac-net-series" },
        {
          type: "p",
          text: "In a single series loop, the exact same phasor current $\\mathbf{I}$ passes through every part. Applying KVL around the loop gives $\\mathbf{V}_s = \\mathbf{I}Z_R + \\mathbf{I}Z_L + \\mathbf{I}Z_C = \\mathbf{I}\\,Z_{\\text{eq}}$, so series impedances add just like series resistors—except they add as complex numbers!",
        },
        {
          type: "p",
          text: "Math Pit Stop: never add $R + X_L + X_C$ straight across. $R$ points along the horizontal real axis, $+jX_L$ points straight up, and $-jX_C$ points straight down. Inductive and capacitive reactances oppose one another first ($X_{\\text{net}} = X_L - X_C$), and then $R$ and $X_{\\text{net}}$ form the perpendicular legs of the impedance right triangle:",
        },
        {
          type: "math",
          tex: "Z = R + j(X_L - X_C), \\qquad |Z| = \\sqrt{R^2 + (X_L - X_C)^2}, \\qquad \\angle Z = \\arctan\\!\\left(\\frac{X_L - X_C}{R}\\right)",
        },
        {
          type: "p",
          text: "Once you have $|Z|$, phasor Ohm's law gives peak loop current $|\\mathbf{I}| = |\\mathbf{V}_s| / |Z|$, and each part's peak voltage is $|\\mathbf{V}_R| = |\\mathbf{I}|R$, $|\\mathbf{V}_L| = |\\mathbf{I}|X_L$, and $|\\mathbf{V}_C| = |\\mathbf{I}|X_C$. Because $\\mathbf{V}_L$ and $\\mathbf{V}_C$ point $180^\\circ$ opposite and sit $90^\\circ$ away from $\\mathbf{V}_R$, individual peak drops can exceed $|\\mathbf{V}_s|$ while still obeying $\\sqrt{|\\mathbf{V}_R|^2 + (|\\mathbf{V}_L| - |\\mathbf{V}_C|)^2} = |\\mathbf{V}_s|$.",
        },
        {
          type: "p",
          text: "Worked check: a $20\\text{ V}$ peak $500\\text{ Hz}$ source drives $R = 40\\ \\Omega$, $L = 20\\text{ mH}$ ($X_L \\approx 62.83\\ \\Omega$), and $C = 10\\ \\mu\\text{F}$ ($X_C \\approx 31.83\\ \\Omega$) in series. Net reactance is $X_L - X_C \\approx +31.00\\ \\Omega$, so $|Z| = \\sqrt{40^2 + 31.00^2} \\approx 50.61\\ \\Omega$ at $\\angle Z = \\arctan(31.00/40) \\approx +37.78^\\circ$. Peak current is $|I| = 20/50.61 \\approx 0.395\\text{ A}$, giving $|V_R| \\approx 15.81\\text{ V}$, $|V_L| \\approx 24.83\\text{ V}$, and $|V_C| \\approx 12.58\\text{ V}$.",
        },
        {
          type: "callout",
          title: "Sign of the series impedance angle",
          text: "When $X_L > X_C$, the loop is net inductive ($\\angle Z > 0^\\circ$) and current lags the source. When $X_C > X_L$, the loop is net capacitive ($\\angle Z < 0^\\circ$) and current leads the source.",
        },
      ],
      problems: [seriesRcProblem(), seriesRlcProblem()],
    },
    {
      id: "parallel-admittance",
      title: "Parallel AC branches and admittance",
      minutes: 16,
      summary: "Flip impedances into admittance Y = G + jB so parallel AC branches add directly in siemens, then recover total current |I| and |Z_eq|.",
      kind: "play",
      blocks: [
        { type: "art", art: "ac-net-parallel" },
        {
          type: "p",
          text: "When $R$, $L$, and $C$ sit in parallel across the same AC source, they share the same voltage $\\mathbf{V}_s$, and KCL says the branch currents add: $\\mathbf{I}_{\\text{total}} = \\mathbf{I}_R + \\mathbf{I}_L + \\mathbf{I}_C$. Combining three complex fractions inside $1/(1/Z_1 + 1/Z_2 + 1/Z_3)$ is tedious—unless you flip each impedance into admittance $Y = 1/Z$ first.",
        },
        {
          type: "p",
          text: "Math Pit Stop: admittance $Y = G + jB$ is measured in siemens ($\\text{S}$). Its real part is conductance $G = 1/R$, and its imaginary part is susceptance $B$. Notice that inverting $+j$ gives $-j$ and inverting $-j$ gives $+j$, so the reactive signs flip compared with impedance:",
        },
        {
          type: "math",
          tex: "G = \\frac{1}{R}, \\qquad B_L = -\\frac{1}{\\omega L}, \\qquad B_C = \\omega C, \\qquad Y_{\\text{eq}} = G + j(B_L + B_C)",
        },
        {
          type: "p",
          text: "Just like parallel conductances in DC, parallel admittances add straight across in rectangular form! Total admittance magnitude is $|Y_{\\text{eq}}| = \\sqrt{G^2 + (B_L + B_C)^2}$, total peak current is $|\\mathbf{I}_{\\text{total}}| = |\\mathbf{V}_s| \\cdot |Y_{\\text{eq}}|$, and equivalent impedance magnitude is $|Z_{\\text{eq}}| = 1 / |Y_{\\text{eq}}|$.",
        },
        {
          type: "p",
          text: "Worked check: connect $R = 50\\ \\Omega$, $L = 20\\text{ mH}$, and $C = 10\\ \\mu\\text{F}$ in parallel across $12\\text{ V}$ peak at $500\\text{ Hz}$. Then $G = 1/50 = 0.02\\text{ S}$ ($20\\text{ mS}$), $B_L = -1/(3141.6 \\times 0.02) \\approx -0.01592\\text{ S}$, and $B_C = 3141.6 \\times 10\\times 10^{-6} \\approx +0.03142\\text{ S}$. Total susceptance is $B_L + B_C \\approx +0.01550\\text{ S}$, giving $|Y_{\\text{eq}}| = \\sqrt{0.02^2 + 0.01550^2} \\approx 0.02530\\text{ S}$, total current $|I_{\\text{total}}| = 12 \\times 0.02530 \\approx 0.3036\\text{ A}$, and $|Z_{\\text{eq}}| \\approx 39.52\\ \\Omega$.",
        },
        {
          type: "callout",
          title: "Why branch currents cancel at the node",
          text: "In parallel, $i_L$ lags voltage by $90^\\circ$ ($-j$) while $i_C$ leads voltage by $90^\\circ$ ($+j$). Those two reactive currents flow $180^\\circ$ out of phase and circulate between $L$ and $C$, so the source only supplies their difference.",
        },
      ],
      problems: [parallelAdmittanceProblem(), parallelKclCheckProblem()],
    },
    {
      id: "ac-nodal-thevenin",
      title: "AC voltage dividers and Thévenin equivalents",
      minutes: 16,
      summary: "Apply complex voltage division and parallel impedance reduction to find AC Thévenin equivalents V_th and Z_th.",
      kind: "play",
      blocks: [
        { type: "art", art: "ac-net-thevenin" },
        {
          type: "p",
          text: "Every DC network theorem—nodal KCL, voltage division, and Thévenin equivalence—carries straight into AC steady state when resistors $R$ become complex impedances $Z$. Consider a series resistor $R$ feeding a shunt capacitor $C$ across output terminals $a$–$b$.",
        },
        {
          type: "p",
          text: "Math Pit Stop: to divide complex numbers $\\mathbf{A}/\\mathbf{B}$, either divide their magnitudes and subtract their angles ($|\\mathbf{A}|/|\\mathbf{B}|$ at $\\angle\\mathbf{A} - \\angle\\mathbf{B}$), or multiply top and bottom by the complex conjugate $\\mathbf{B}^*$ to make the denominator real. For our $R$–$C$ divider with output across $C$:",
        },
        {
          type: "math",
          tex: "\\mathbf{V}_{\\text{th}} = \\mathbf{V}_s \\frac{Z_C}{R + Z_C}, \\qquad |\\mathbf{V}_{\\text{th}}| = |\\mathbf{V}_s| \\frac{X_C}{\\sqrt{R^2 + X_C^2}}, \\qquad \\angle\\mathbf{V}_{\\text{th}} = -\\arctan\\!\\left(\\frac{R}{X_C}\\right)",
        },
        {
          type: "p",
          text: "Next, turn off the AC source ($V_s = 0\\text{ V}$, a short to ground) and look back into terminals $a$–$b$: $R$ and $Z_C$ sit in parallel! Rationalizing $Z_{\\text{th}} = R \\parallel Z_C = \\frac{R(-jX_C)}{R - jX_C}$ with the conjugate $(R + jX_C)$ separates its resistive real part from its capacitive imaginary part:",
        },
        {
          type: "math",
          tex: "Z_{\\text{th}} = R \\parallel Z_C = \\frac{R X_C^2 - j R^2 X_C}{R^2 + X_C^2}, \\qquad |Z_{\\text{th}}| = \\frac{R\\,X_C}{\\sqrt{R^2 + X_C^2}}",
        },
        {
          type: "p",
          text: "Worked check: let $V_s = 15\\text{ V}$ peak at $500\\text{ Hz}$ drive $R = 60\\ \\Omega$ into $C = 4\\ \\mu\\text{F}$ ($X_C \\approx 79.58\\ \\Omega$). The denominator magnitude is $\\sqrt{60^2 + 79.58^2} \\approx 99.66\\ \\Omega$, so $|V_{\\text{th}}| = 15 \\times 79.58 / 99.66 \\approx 11.98\\text{ V}$ at $\\angle V_{\\text{th}} = -\\arctan(60 / 79.58) \\approx -37.02^\\circ$. Meanwhile $|Z_{\\text{th}}| = (60 \\times 79.58)/99.66 \\approx 47.91\\ \\Omega$ with $\\text{Re}(Z_{\\text{th}}) = 60(79.58^2)/99.66^2 \\approx 38.25\\ \\Omega$. Shorting $a$–$b$ bypasses $C$, giving Norton current $|I_N| = |V_{\\text{th}}|/|Z_{\\text{th}}| = 15/60 = 0.25\\text{ A}$.",
        },
        {
          type: "callout",
          title: "Complex magnitudes never simply add",
          text: "In an AC divider, $|R + Z_C|$ is $\\sqrt{R^2 + X_C^2}$, never $R + X_C$. That keeps $|\\mathbf{V}_R| + |\\mathbf{V}_C| > |\\mathbf{V}_s|$ possible while phasor KVL $\\mathbf{V}_R + \\mathbf{V}_C = \\mathbf{V}_s$ holds exactly.",
        },
      ],
      problems: [acDividerVthProblem(), acTheveninEquivProblem()],
    },
    {
      id: "boss-ac-crossover",
      title: "Boss: the AC crossover stage",
      minutes: 20,
      summary: "Analyze complete series RLC crossover stages from reactances X_L and X_C through |Z|, ∠Z, peak current |I|, and capacitor voltage |V_C|.",
      kind: "play",
      boss: true,
      blocks: [
        { type: "art", art: "ac-net-boss" },
        {
          type: "p",
          text: "An audio crossover stage passes a sinusoidal signal through a series RLC network of resistance $R$, inductance $L$, and capacitance $C$. Before connecting downstream speakers, you must predict how the stage behaves both above and below its crossover balance point.",
        },
        {
          type: "math",
          tex: "X_L = 2\\pi f L, \\quad X_C = \\frac{1}{2\\pi f C}, \\quad |Z| = \\sqrt{R^2 + (X_L - X_C)^2}, \\quad \\angle Z = \\arctan\\!\\left(\\frac{X_L - X_C}{R}\\right)",
        },
        {
          type: "math",
          tex: "|I| = \\frac{|V_s|}{|Z|}, \\qquad |V_C| = |I|\\,X_C",
        },
        {
          type: "p",
          text: "Compute $X_L$ and $X_C$ in ohms, combine them with $R$ on the impedance triangle for $|Z|$ and signed $\\angle Z$, find peak current $|I|$, and calculate the peak capacitor voltage $|V_C|$ (notice that near resonance, $|V_C|$ can even rise above the source peak $|V_s|$!).",
        },
        {
          type: "callout",
          title: "Badge",
          text: "Clearing both crossover stages with at least one step solved without opening the worked solution completes Chapter 20, pays the boss bonus, and unlocks the Phasor Analyst badge.",
        },
      ],
      problems: [bossInductiveCrossoverProblem(), bossCapacitiveCrossoverProblem()],
    },
  ],
};

// --- Lesson 1 problems (Impedance of R, L, and C) ---

function inductorReactanceProblem(): Problem {
  return {
    id: "inductor-reactance",
    title: "Guided: inductor angular frequency and reactance",
    intro: "A lab generator applies $V_s = {vsPeak}$ V peak at $f = {freqHz}$ Hz to a series circuit containing $R = {rOhms}\\ \\Omega$ and inductor $L = {lMh}$ mH. Start by finding the inductor's reactance $X_L$ and impedance angle.",
    generate: (rng) => ({ ...pick(rng, INDUCTOR_REACTANCE_SETS) }),
    schematic: (v) => ({
      kind: "ac-net",
      volts: v.vsPeak!,
      resistors: [],
      acNet: {
        topology: "series-rl",
        vsPeak: v.vsPeak!,
        freqHz: v.freqHz!,
        rOhms: v.rOhms!,
        lMh: v.lMh!,
        noteLabel: "Focus on Z_L = jωL",
      },
      note: `Series RL AC circuit with ${v.vsPeak} V peak at ${v.freqHz} Hz, R = ${v.rOhms} Ω, and L = ${v.lMh} mH`,
    }),
    steps: [
      num(
        "omega",
        "The source operates at $f = {freqHz}$ Hz. What is the angular frequency $\\omega = 2\\pi f$?",
        "rad/s",
        [
          "Frequency f counts cycles per second, and one full cycle sweeps one full circle in radians.",
          "Use omega equals two pi times f to convert hertz into radians per second.",
          "Multiply twice pi by {freqHz} Hz.",
        ],
        "$\\omega = 2\\pi f = 2\\pi \\cdot {freqHz}$ rad/s.",
        "2 * pi * freqHz",
        [
          {
            value: "freqHz",
            message: "{freqHz} is the cyclic frequency f in hertz. Multiply by 2π to convert cycles/s into rad/s.",
          },
          {
            value: "pi * freqHz",
            message: "One full revolution around the circle is 2π radians, not π radians.",
          },
          {
            value: "1 / freqHz",
            message: "1 / f is the period T in seconds, whereas ω = 2πf is angular frequency in rad/s.",
          },
        ],
      ),
      num(
        "xl",
        "Using your $\\omega$, find the inductive reactance $X_L = |Z_L| = \\omega L$ of the $L = {lMh}$ mH inductor.",
        "Ω",
        [
          "Convert millihenries into henries before multiplying by angular frequency.",
          "X_L equals omega times L, where one millihenry is ten to the minus three henries.",
          "Multiply your angular frequency from the first step by ({lMh} times ten to the minus three) H.",
        ],
        "$X_L = \\omega L = 2\\pi({freqHz})({lMh} \\times 10^{-3})$ ohms.",
        "2 * pi * freqHz * (lMh * 1e-3)",
        [
          {
            value: "2 * pi * freqHz * lMh",
            message: "Convert {lMh} mH to henries by multiplying by 0.001 before multiplying by ω.",
          },
          {
            value: "freqHz * (lMh * 1e-3)",
            message: "Include the 2π factor in ω = 2πf; multiplying f by L alone misses 2π.",
          },
          {
            value: "1 / (2 * pi * freqHz * (lMh * 1e-3))",
            message: "Inductive reactance grows directly with frequency (X_L = ωL); do not take the reciprocal.",
          },
        ],
      ),
      choice(
        "zl-phase",
        "Because $Z_L = j\\omega L$ carries a $+j$ factor, how does inductor voltage $\\mathbf{V}_L$ compare in phase with inductor current $\\mathbf{I}_L$?",
        [
          { id: "lead90", label: "Voltage leads current by 90° (+90° impedance angle)" },
          { id: "lag90", label: "Voltage lags current by 90° (-90° impedance angle)" },
          { id: "inphase", label: "Voltage and current stay in phase (0° impedance angle)" },
          { id: "invert", label: "Voltage and current are 180° opposite (-180° impedance angle)" },
        ],
        "lead90",
        [
          "Multiplying by +j rotates a phasor by a quarter-turn counterclockwise on the complex plane.",
          "In V_L = (j omega L) * I_L, the +j factor places V_L ahead of I_L.",
          "Because +j sits on the upper vertical axis, voltage has a positive quarter-turn offset relative to current.",
        ],
        "Since $Z_L = j\\omega L = X_L\\angle +90^\\circ$, multiplying $\\mathbf{I}_L$ by $Z_L$ shifts $\\mathbf{V}_L$ ahead of $\\mathbf{I}_L$ by $+90^\\circ$.",
        {
          lag90: "Lagging by 90° (-j) belongs to a capacitor (Z_C = -j/(ωC)). An inductor has +jωL, so voltage leads current.",
          inphase: "Only a pure resistor keeps voltage and current in phase at 0°. Because v_L = L di/dt, peak voltage occurs when current slope is steepest.",
          invert: "180° corresponds to multiplying by -1 rather than +j. Since j² = -1, j itself is a quarter-turn rotation.",
        },
      ),
    ],
  };
}

function capacitorReactanceProblem(): Problem {
  return {
    id: "capacitor-reactance",
    title: "Your turn: capacitive reactance and phase",
    intro: "Now examine the capacitor $C = {cUf}\\ \\mu$F in an AC test bench with $V_s = {vsPeak}$ V peak at $f = {freqHz}$ Hz (alongside $R = {rOhms}\\ \\Omega$).",
    generate: (rng) => ({ ...pick(rng, CAPACITOR_REACTANCE_SETS) }),
    schematic: (v) => ({
      kind: "ac-net",
      volts: v.vsPeak!,
      resistors: [],
      acNet: {
        topology: "series-rc",
        vsPeak: v.vsPeak!,
        freqHz: v.freqHz!,
        rOhms: v.rOhms!,
        cUf: v.cUf!,
        noteLabel: "Focus on Z_C = -j/(ωC)",
      },
      note: `Series RC AC circuit with ${v.vsPeak} V peak at ${v.freqHz} Hz, R = ${v.rOhms} Ω, and C = ${v.cUf} µF`,
    }),
    steps: [
      num(
        "xc",
        "Find the capacitive reactance $X_C = \\frac{1}{2\\pi f C}$ of the $C = {cUf}\\ \\mu$F capacitor at $f = {freqHz}$ Hz.",
        "Ω",
        [
          "Convert microfarads into farads first, and remember reactance is the reciprocal of omega times C.",
          "X_C equals one divided by (two pi f C) with C in farads.",
          "Multiply twice pi by {freqHz} Hz and ({cUf} times ten to the minus six) F, then invert.",
        ],
        "$X_C = \\frac{1}{2\\pi({freqHz})({cUf} \\times 10^{-6})}$ ohms.",
        "1 / (2 * pi * freqHz * (cUf * 1e-6))",
        [
          {
            value: "1 / (2 * pi * freqHz * cUf)",
            message: "Convert {cUf} µF into farads (multiply by 10^-6) before inverting.",
          },
          {
            value: "2 * pi * freqHz * (cUf * 1e-6)",
            message: "That is ωC (susceptance in siemens). Capacitive reactance in ohms is the reciprocal 1 / (ωC).",
          },
          {
            value: "1 / (freqHz * (cUf * 1e-6))",
            message: "Remember the 2π factor inside ω = 2πf in the denominator 1 / (2πfC).",
          },
        ],
      ),
      num(
        "zc-angle",
        "What is the signed impedance phase angle $\\angle Z_C$ of $Z_C = -j/(\\omega C)$ in degrees?",
        "deg",
        [
          "Write Z_C in rectangular form: zero real part and a negative imaginary part.",
          "A pure -j factor points straight down along the negative imaginary axis.",
          "Enter the negative quarter-turn angle in degrees.",
        ],
        "Because $1/j = -j$, $Z_C = -j X_C$ points straight down along $-j$ at $-90^\\circ$.",
        "-90",
        [
          {
            value: "90",
            message: "That is the +j angle of an inductor. Because 1/j = -j, a capacitor's impedance sits along the negative imaginary axis.",
          },
          {
            value: "0",
            message: "Zero degrees belongs to a resistor. A capacitor shifts voltage behind current by a quarter cycle.",
          },
          {
            value: "-180",
            message: "-180° is a half cycle (-1), whereas -j is a quarter-turn clockwise from the positive real axis.",
          },
        ],
      ),
      num(
        "ic-alone",
        "If the ${vsPeak}$ V peak source at ${freqHz}$ Hz were placed directly across that capacitor alone, what peak current $|I_C| = V_s / X_C$ would flow?",
        "A",
        [
          "Phasor Ohm's law for magnitudes divides source voltage by reactance.",
          "Use |I_C| = V_s / X_C with the reactance you found in the first step.",
          "Divide {vsPeak} V by your capacitive reactance X_C.",
        ],
        "$|I_C| = \\frac{{vsPeak}}{X_C} = {vsPeak} \\cdot 2\\pi({freqHz})({cUf} \\times 10^{-6})$ amps.",
        "vsPeak * 2 * pi * freqHz * (cUf * 1e-6)",
        [
          {
            value: "vsPeak / (2 * pi * freqHz * (cUf * 1e-6))",
            message: "You divided by ωC instead of dividing by X_C = 1/(ωC). Dividing by 1/(ωC) multiplies by ωC.",
          },
          {
            value: "vsPeak / rOhms",
            message: "That would be the current through a {rOhms} Ω resistor alone; here divide {vsPeak} V by X_C.",
          },
          {
            value: "vsPeak * 2 * pi * freqHz * cUf",
            message: "Remember to convert {cUf} µF to farads (10^-6 F) so the current comes out in amps.",
          },
        ],
      ),
    ],
  };
}

// --- Lesson 2 problems (Series impedance and phasor KVL) ---

function seriesRcProblem(): Problem {
  return {
    id: "series-rc-phasor",
    title: "Guided: series RC impedance, phase, and current",
    intro: "A ${vsPeak}$ V peak sine at $f = {freqHz}$ Hz drives $R = {rOhms}\\ \\Omega$ in series with $C = {cUf}\\ \\mu$F. Combine $Z_R = R$ and $Z_C = -j X_C$ on the impedance triangle.",
    generate: (rng) => ({ ...pick(rng, SERIES_RC_SETS) }),
    schematic: (v) => ({
      kind: "ac-net",
      volts: v.vsPeak!,
      resistors: [],
      acNet: {
        topology: "series-rc",
        vsPeak: v.vsPeak!,
        freqHz: v.freqHz!,
        rOhms: v.rOhms!,
        cUf: v.cUf!,
        noteLabel: "Z = R - jX_C",
      },
      note: `Series RC network driven by ${v.vsPeak} V peak at ${v.freqHz} Hz with R = ${v.rOhms} Ω and C = ${v.cUf} µF`,
    }),
    steps: [
      num(
        "xc",
        "First find the capacitive reactance $X_C = \\frac{1}{2\\pi f C}$ at $f = {freqHz}$ Hz for $C = {cUf}\\ \\mu$F.",
        "Ω",
        [
          "Convert microfarads into farads, then invert angular frequency times capacitance.",
          "X_C equals one divided by (two pi f C).",
          "Multiply twice pi by {freqHz} Hz and ({cUf} times ten to the minus six) F, then take the reciprocal.",
        ],
        "$X_C = \\frac{1}{2\\pi({freqHz})({cUf} \\times 10^{-6})}$ ohms.",
        "1 / (2 * pi * freqHz * (cUf * 1e-6))",
        [
          {
            value: "1 / (2 * pi * freqHz * cUf)",
            message: "Convert {cUf} µF to farads (multiply by 10^-6) before computing X_C.",
          },
          {
            value: "2 * pi * freqHz * (cUf * 1e-6)",
            message: "Capacitive reactance is 1 / (ωC), not ωC.",
          },
          {
            value: "1 / (freqHz * (cUf * 1e-6))",
            message: "Do not drop 2π from ω = 2πf when computing 1 / (ωC).",
          },
        ],
      ),
      num(
        "zmag",
        "Combine $R = {rOhms}\\ \\Omega$ and $Z_C = -j X_C$ to find the series impedance magnitude $|Z| = \\sqrt{R^2 + X_C^2}$.",
        "Ω",
        [
          "R sits on the real axis and -jX_C sits perpendicular to it along the imaginary axis.",
          "Use the Pythagorean theorem: |Z| equals the square root of (R squared plus X_C squared).",
          "Square {rOhms} Ω and square your X_C from the first step, add them, and take the square root.",
        ],
        "$|Z| = \\sqrt{{rOhms}^2 + X_C^2}$ ohms.",
        "sqrt(rOhms^2 + (1 / (2 * pi * freqHz * (cUf * 1e-6)))^2)",
        [
          {
            value: "rOhms + 1 / (2 * pi * freqHz * (cUf * 1e-6))",
            message: "Do not add R and X_C like two resistors in DC. They sit 90° apart, so combine them with √(R² + X_C²).",
          },
          {
            value: "abs(rOhms - 1 / (2 * pi * freqHz * (cUf * 1e-6)))",
            message: "R and -jX_C are orthogonal legs of a right triangle, so their squares add inside the square root.",
          },
          {
            value: "sqrt(rOhms^2 + (1 / (freqHz * (cUf * 1e-6)))^2)",
            message: "Make sure X_C inside |Z| includes 2π in 1 / (2πfC).",
          },
        ],
      ),
      num(
        "zdeg",
        "What is the signed impedance phase angle $\\angle Z$ of $Z = R - j X_C$ in degrees?",
        "deg",
        [
          "Since Z = R - jX_C lies in the fourth quadrant (positive real, negative imaginary), its angle is negative.",
          "Compute -arctan(X_C / R) and convert radians to degrees.",
          "Take the arctangent of (your X_C divided by {rOhms}), convert to degrees, and keep the negative sign.",
        ],
        "$\\angle Z = -\\arctan\\!\\left(\\frac{X_C}{{rOhms}}\\right)$ degrees.",
        "-atan((1 / (2 * pi * freqHz * (cUf * 1e-6))) / rOhms) * 180 / pi",
        [
          {
            value: "atan((1 / (2 * pi * freqHz * (cUf * 1e-6))) / rOhms) * 180 / pi",
            message: "The size is right, but Z = R - jX_C has a negative imaginary part, so ∠Z is negative.",
          },
          {
            value: "-atan(rOhms / (1 / (2 * pi * freqHz * (cUf * 1e-6)))) * 180 / pi",
            message: "The ratio is imaginary part over real part (-X_C / R), not R / X_C.",
          },
          {
            value: "-atan((1 / (2 * pi * freqHz * (cUf * 1e-6))) / rOhms)",
            message: "Your calculator or expression returned radians. Multiply by 180 / π to convert into degrees.",
          },
        ],
      ),
      num(
        "imag",
        "Using your $|Z|$ and $V_s = {vsPeak}$ V peak, what is the peak loop current $|I| = V_s / |Z|$?",
        "A",
        [
          "Peak current magnitude equals peak source voltage divided by total impedance magnitude.",
          "Use |I| = V_s / |Z|.",
          "Divide {vsPeak} V by the |Z| you found in step two.",
        ],
        "$|I| = \\frac{{vsPeak}}{|Z|}$ amps.",
        "vsPeak / sqrt(rOhms^2 + (1 / (2 * pi * freqHz * (cUf * 1e-6)))^2)",
        [
          {
            value: "vsPeak / (rOhms + 1 / (2 * pi * freqHz * (cUf * 1e-6)))",
            message: "You divided by the scalar sum R + X_C instead of the complex magnitude |Z| = √(R² + X_C²).",
          },
          {
            value: "vsPeak / rOhms",
            message: "The capacitor opposes AC current too; divide by |Z| rather than R alone.",
          },
          {
            value: "vsPeak * sqrt(rOhms^2 + (1 / (2 * pi * freqHz * (cUf * 1e-6)))^2)",
            message: "Current equals voltage divided by impedance (V_s / |Z|), not multiplied by impedance.",
          },
        ],
      ),
    ],
  };
}

function seriesRlcProblem(): Problem {
  return {
    id: "series-rlc-phasor-loop",
    title: "Your turn: full series RLC loop and phasor KVL",
    intro: "A ${vsPeak}$ V peak source at $f = {freqHz}$ Hz drives $R = {rOhms}\\ \\Omega$, $L = {lMh}$ mH, and $C = {cUf}\\ \\mu$F in series.",
    generate: (rng) => ({ ...pick(rng, SERIES_RLC_SETS) }),
    schematic: (v) => ({
      kind: "ac-net",
      volts: v.vsPeak!,
      resistors: [],
      acNet: {
        topology: "series-rlc",
        vsPeak: v.vsPeak!,
        freqHz: v.freqHz!,
        rOhms: v.rOhms!,
        lMh: v.lMh!,
        cUf: v.cUf!,
        noteLabel: "Z = R + j(X_L - X_C)",
      },
      note: `Series RLC AC loop with ${v.vsPeak} V peak at ${v.freqHz} Hz, R = ${v.rOhms} Ω, L = ${v.lMh} mH, and C = ${v.cUf} µF`,
    }),
    steps: [
      num(
        "xnet",
        "Compute both reactances at $f = {freqHz}$ Hz and find the signed net reactance $X_{\\text{net}} = X_L - X_C$ in $Z = R + j(X_L - X_C)$.",
        "Ω",
        [
          "Z_L points along +j and Z_C points along -j, so they oppose each other along the imaginary axis.",
          "Find X_L = 2πfL and X_C = one / (2πfC) in ohms, then subtract X_C from X_L.",
          "Subtract capacitive reactance (for {cUf} µF) from inductive reactance (for {lMh} mH) at {freqHz} Hz, keeping the sign.",
        ],
        "$X_{\\text{net}} = 2\\pi f L - \\frac{1}{2\\pi f C}$ ohms.",
        "2 * pi * freqHz * (lMh * 1e-3) - 1 / (2 * pi * freqHz * (cUf * 1e-6))",
        [
          {
            value: "2 * pi * freqHz * (lMh * 1e-3) + 1 / (2 * pi * freqHz * (cUf * 1e-6))",
            message: "Inductive (+j) and capacitive (-j) reactances point in opposite directions, so subtract X_C from X_L rather than adding.",
          },
          {
            value: "1 / (2 * pi * freqHz * (cUf * 1e-6)) - 2 * pi * freqHz * (lMh * 1e-3)",
            message: "Check the sign: Z = R + j(X_L - X_C), so inductive reactance is positive and capacitive reactance is subtracted.",
          },
          {
            value: "2 * pi * freqHz * lMh - 1 / (2 * pi * freqHz * cUf)",
            message: "Convert mH to henries (10^-3) and µF to farads (10^-6) before subtracting.",
          },
        ],
      ),
      num(
        "zmag",
        "Now find the total series impedance magnitude $|Z| = \\sqrt{R^2 + (X_L - X_C)^2}$ with $R = {rOhms}\\ \\Omega$.",
        "Ω",
        [
          "Combine the real resistance R with the net imaginary reactance X_net as perpendicular triangle legs.",
          "Use |Z| = sqrt(R squared plus X_net squared).",
          "Square {rOhms} Ω and square your X_net from step one, sum them, and take the square root.",
        ],
        "$|Z| = \\sqrt{{rOhms}^2 + (X_L - X_C)^2}$ ohms.",
        "sqrt(rOhms^2 + (2 * pi * freqHz * (lMh * 1e-3) - 1 / (2 * pi * freqHz * (cUf * 1e-6)))^2)",
        [
          {
            value: "sqrt(rOhms^2 + (2 * pi * freqHz * (lMh * 1e-3) + 1 / (2 * pi * freqHz * (cUf * 1e-6)))^2)",
            message: "Use the net reactance (X_L - X_C), not (X_L + X_C), because +jX_L and -jX_C partially cancel.",
          },
          {
            value: "rOhms + abs(2 * pi * freqHz * (lMh * 1e-3) - 1 / (2 * pi * freqHz * (cUf * 1e-6)))",
            message: "Resistance and net reactance are 90° apart, so take √(R² + X_net²) instead of a scalar sum.",
          },
          {
            value: "sqrt(rOhms^2 + (2 * pi * freqHz * (lMh * 1e-3))^2)",
            message: "Do not omit the capacitor; subtract X_C from X_L before squaring.",
          },
        ],
      ),
      num(
        "imag",
        "With source $V_s = {vsPeak}$ V peak, what is the series peak current $|I| = V_s / |Z|$?",
        "A",
        [
          "All three series parts share the same loop current set by the total impedance magnitude.",
          "Divide peak source voltage by |Z|.",
          "Divide {vsPeak} V by your |Z| from step two.",
        ],
        "$|I| = \\frac{{vsPeak}}{|Z|}$ amps.",
        "vsPeak / sqrt(rOhms^2 + (2 * pi * freqHz * (lMh * 1e-3) - 1 / (2 * pi * freqHz * (cUf * 1e-6)))^2)",
        [
          {
            value: "vsPeak / rOhms",
            message: "Include the net reactance in |Z|; dividing by R alone ignores the inductor and capacitor.",
          },
          {
            value: "vsPeak / (rOhms + abs(2 * pi * freqHz * (lMh * 1e-3) - 1 / (2 * pi * freqHz * (cUf * 1e-6))))",
            message: "Use the Pythagorean impedance magnitude |Z|, not the scalar sum R + |X_net|.",
          },
          {
            value: "vsPeak / sqrt(rOhms^2 + (2 * pi * freqHz * (lMh * 1e-3) + 1 / (2 * pi * freqHz * (cUf * 1e-6)))^2)",
            message: "Make sure |Z| used (X_L - X_C) rather than (X_L + X_C).",
          },
        ],
      ),
      num(
        "vl",
        "What is the peak voltage $|V_L| = |I| \\cdot X_L$ across the ${lMh}$ mH inductor alone?",
        "V",
        [
          "Phasor Ohm's law for a single series component multiplies the shared loop current by that part's reactance.",
          "Multiply |I| from step three by X_L = 2πfL (not by X_net or R).",
          "Take your loop current |I| and multiply by the inductive reactance of {lMh} mH at {freqHz} Hz.",
        ],
        "$|V_L| = |I| \\cdot X_L = |I| \\cdot 2\\pi({freqHz})({lMh} \\times 10^{-3})$ volts.",
        "(vsPeak / sqrt(rOhms^2 + (2 * pi * freqHz * (lMh * 1e-3) - 1 / (2 * pi * freqHz * (cUf * 1e-6)))^2)) * (2 * pi * freqHz * (lMh * 1e-3))",
        [
          {
            value: "vsPeak",
            message: "The inductor does not see the full source voltage by itself; multiply loop current |I| by X_L.",
          },
          {
            value: "(vsPeak / sqrt(rOhms^2 + (2 * pi * freqHz * (lMh * 1e-3) - 1 / (2 * pi * freqHz * (cUf * 1e-6)))^2)) * abs(2 * pi * freqHz * (lMh * 1e-3) - 1 / (2 * pi * freqHz * (cUf * 1e-6)))",
            message: "That gives the net reactive voltage |V_L + V_C|. Multiply |I| by X_L alone for the inductor voltage.",
          },
          {
            value: "(vsPeak / sqrt(rOhms^2 + (2 * pi * freqHz * (lMh * 1e-3) - 1 / (2 * pi * freqHz * (cUf * 1e-6)))^2)) * rOhms",
            message: "Multiplying by R gives the resistor voltage |V_R|. Use X_L for the inductor voltage.",
          },
        ],
      ),
    ],
  };
}

// --- Lesson 3 problems (Parallel AC branches and admittance) ---

function parallelAdmittanceProblem(): Problem {
  return {
    id: "parallel-rlc-admittance",
    title: "Guided: parallel conductance, susceptances, and total current",
    intro: "A ${vsPeak}$ V peak source at $f = {freqHz}$ Hz feeds $R = {rOhms}\\ \\Omega$, $L = {lMh}$ mH, and $C = {cUf}\\ \\mu$F connected in parallel.",
    generate: (rng) => ({ ...pick(rng, PARALLEL_ADMITTANCE_SETS) }),
    schematic: (v) => ({
      kind: "ac-net",
      volts: v.vsPeak!,
      resistors: [],
      acNet: {
        topology: "parallel-rlc",
        vsPeak: v.vsPeak!,
        freqHz: v.freqHz!,
        rOhms: v.rOhms!,
        lMh: v.lMh!,
        cUf: v.cUf!,
        noteLabel: "Y = G + j(B_L + B_C)",
      },
      note: `Parallel RLC circuit driven by ${v.vsPeak} V peak at ${v.freqHz} Hz with R = ${v.rOhms} Ω, L = ${v.lMh} mH, and C = ${v.cUf} µF`,
    }),
    steps: [
      num(
        "g",
        "First convert the $R = {rOhms}\\ \\Omega$ branch into conductance $G = 1/R$.",
        "S",
        [
          "Conductance is the real part of admittance, equal to the reciprocal of resistance.",
          "G equals one divided by R in siemens.",
          "Take the reciprocal of {rOhms} Ω.",
        ],
        "$G = \\frac{1}{{rOhms}}$ siemens.",
        "1 / rOhms",
        [
          {
            value: "rOhms",
            message: "{rOhms} Ω is resistance. Flip it (1 / R) to get conductance in siemens.",
          },
          {
            value: "vsPeak / rOhms",
            message: "V_s / R is the resistor branch current in amps, not conductance G = 1 / R in siemens.",
          },
        ],
      ),
      num(
        "bl",
        "What is the signed inductive susceptance $B_L = -\\frac{1}{2\\pi f L}$ of the $L = {lMh}$ mH branch at $f = {freqHz}$ Hz?",
        "S",
        [
          "Flip Z_L = j omega L to get Y_L = -j / (omega L), remembering 1/j = -j.",
          "B_L equals minus one divided by (two pi f L) with L converted into henries.",
          "Evaluate -1 / (2π times {freqHz} Hz times ({lMh} times ten to the minus three) H).",
        ],
        "$B_L = -\\frac{1}{2\\pi({freqHz})({lMh} \\times 10^{-3})}$ siemens.",
        "-1 / (2 * pi * freqHz * (lMh * 1e-3))",
        [
          {
            value: "1 / (2 * pi * freqHz * (lMh * 1e-3))",
            message: "Watch the sign: since 1/j = -j, inductive admittance is negative imaginary, so B_L is negative.",
          },
          {
            value: "2 * pi * freqHz * (lMh * 1e-3)",
            message: "That is inductive reactance X_L in ohms. Invert and negate it (-1 / X_L) to get susceptance in siemens.",
          },
          {
            value: "-1 / (2 * pi * freqHz * lMh)",
            message: "Convert {lMh} mH to henries (multiply by 10^-3) before computing -1 / (ωL).",
          },
        ],
      ),
      num(
        "ymag",
        "Include capacitive susceptance $B_C = 2\\pi f C$ for $C = {cUf}\\ \\mu$F and compute the total parallel admittance magnitude $|Y_{\\text{eq}}| = \\sqrt{G^2 + (B_L + B_C)^2}$.",
        "S",
        [
          "Add signed B_L and positive B_C = 2πfC first so the opposing reactive currents partially cancel.",
          "Combine real conductance G and net susceptance (B_L + B_C) with Pythagoras.",
          "Find B_C for {cUf} µF at {freqHz} Hz, add it to your negative B_L, square that net susceptance plus G squared, and take the square root.",
        ],
        "$|Y_{\\text{eq}}| = \\sqrt{G^2 + (B_L + B_C)^2}$ siemens.",
        "sqrt((1 / rOhms)^2 + (-1 / (2 * pi * freqHz * (lMh * 1e-3)) + 2 * pi * freqHz * (cUf * 1e-6))^2)",
        [
          {
            value: "sqrt((1 / rOhms)^2 + (1 / (2 * pi * freqHz * (lMh * 1e-3)) + 2 * pi * freqHz * (cUf * 1e-6))^2)",
            message: "B_L is negative and B_C is positive, so they cancel rather than adding magnitudes.",
          },
          {
            value: "1 / rOhms + abs(-1 / (2 * pi * freqHz * (lMh * 1e-3)) + 2 * pi * freqHz * (cUf * 1e-6))",
            message: "Conductance and net susceptance are 90° apart; use √(G² + B_net²) instead of adding linearly.",
          },
          {
            value: "sqrt((1 / rOhms)^2 + (1 / (2 * pi * freqHz * (lMh * 1e-3)))^2)",
            message: "Include the capacitor's susceptance +ωC along with B_L.",
          },
        ],
      ),
      num(
        "itot",
        "Using your $|Y_{\\text{eq}}|$ and $V_s = {vsPeak}$ V peak, what total peak current $|I_{\\text{total}}| = V_s \\cdot |Y_{\\text{eq}}|$ leaves the source?",
        "A",
        [
          "In admittance form, total current equals source voltage times total admittance magnitude.",
          "Use |I_total| = V_s * |Y_eq|.",
          "Multiply {vsPeak} V by your |Y_eq| from step three.",
        ],
        "$|I_{\\text{total}}| = {vsPeak} \\cdot |Y_{\\text{eq}}|$ amps.",
        "vsPeak * sqrt((1 / rOhms)^2 + (-1 / (2 * pi * freqHz * (lMh * 1e-3)) + 2 * pi * freqHz * (cUf * 1e-6))^2)",
        [
          {
            value: "vsPeak * (1 / rOhms + 1 / (2 * pi * freqHz * (lMh * 1e-3)) + 2 * pi * freqHz * (cUf * 1e-6))",
            message: "That added the three branch current magnitudes directly. Because i_L and i_C are 180° apart and 90° from i_R, use phasor sum V_s · |Y_eq|.",
          },
          {
            value: "vsPeak / sqrt(rOhms^2 + (2 * pi * freqHz * (lMh * 1e-3) - 1 / (2 * pi * freqHz * (cUf * 1e-6)))^2)",
            message: "That used the series RLC formula. Parallel branches add in admittance Y = G + j(B_L + B_C).",
          },
          {
            value: "vsPeak / sqrt((1 / rOhms)^2 + (-1 / (2 * pi * freqHz * (lMh * 1e-3)) + 2 * pi * freqHz * (cUf * 1e-6))^2)",
            message: "Multiply V_s by admittance |Y_eq| (since I = V Y = V / Z), rather than dividing by |Y_eq|.",
          },
        ],
      ),
    ],
  };
}

function parallelKclCheckProblem(): Problem {
  return {
    id: "parallel-kcl-check",
    title: "Your turn: parallel KCL cancellation and |Z_eq|",
    intro: "A ${vsPeak}$ V peak source at $f = {freqHz}$ Hz feeds $R = {rOhms}\\ \\Omega$, $L = {lMh}$ mH, and $C = {cUf}\\ \\mu$F in parallel.",
    generate: (rng) => ({ ...pick(rng, PARALLEL_Z_SETS) }),
    schematic: (v) => ({
      kind: "ac-net",
      volts: v.vsPeak!,
      resistors: [],
      acNet: {
        topology: "parallel-rlc",
        vsPeak: v.vsPeak!,
        freqHz: v.freqHz!,
        rOhms: v.rOhms!,
        lMh: v.lMh!,
        cUf: v.cUf!,
        noteLabel: "|Z_eq| = 1 / |Y_eq|",
      },
      note: `Parallel RLC network at ${v.freqHz} Hz with R = ${v.rOhms} Ω, L = ${v.lMh} mH, and C = ${v.cUf} µF`,
    }),
    steps: [
      choice(
        "cancel-why",
        "In a parallel RLC circuit, why can the total source current magnitude $|I_{\\text{total}}|$ be smaller than an individual reactive branch current $|I_L|$ or $|I_C|$?",
        [
          {
            id: "opposite",
            label: "Inductor current lags V by 90° and capacitor current leads V by 90°, so i_L and i_C point 180° apart and cancel at the node",
          },
          {
            id: "resistor",
            label: "The parallel resistor absorbs reactive current before it leaves the source node",
          },
          {
            id: "kcl-off",
            label: "Kirchhoff's current law only holds for average DC values, not sinusoidal peak values",
          },
          {
            id: "zero-v",
            label: "The parallel capacitor drops the node voltage toward zero at high frequency",
          },
        ],
        "opposite",
        [
          "Check the phase angles of Y_L = -j/(omega L) and Y_C = +j omega C relative to the shared node voltage.",
          "Opposite imaginary signs (+j and -j) mean two phasor currents point in opposite directions.",
          "When two sinusoidal currents sit half a cycle apart, one flows out of the node while the other flows into it.",
        ],
        "Because $\\mathbf{I}_L$ carries $-j$ ($-90^\\circ$) and $\\mathbf{I}_C$ carries $+j$ ($+90^\\circ$), they point $180^\\circ$ opposite and cancel at the node by phasor KCL.",
        {
          resistor: "The resistor current i_R sits at 0° (in phase with V), perpendicular to i_L and i_C, so it cannot cancel reactive current.",
          "kcl-off": "KCL holds identically at every instant and in phasor form: I_total = I_R + I_L + I_C as complex vectors.",
          "zero-v": "An ideal voltage source fixes the voltage across every parallel branch at V_s regardless of frequency.",
        },
      ),
      num(
        "bc",
        "Find the capacitive susceptance $B_C = 2\\pi f C$ of the $C = {cUf}\\ \\mu$F branch at $f = {freqHz}$ Hz.",
        "S",
        [
          "Flip Z_C = -j / (omega C) to get Y_C = +j omega C, so susceptance B_C is positive omega C.",
          "Convert microfarads to farads, then multiply by 2πf.",
          "Multiply twice pi by {freqHz} Hz and ({cUf} times ten to the minus six) F.",
        ],
        "$B_C = 2\\pi({freqHz})({cUf} \\times 10^{-6})$ siemens.",
        "2 * pi * freqHz * (cUf * 1e-6)",
        [
          {
            value: "-2 * pi * freqHz * (cUf * 1e-6)",
            message: "Watch the sign: Z_C has -j, so Y_C = 1/Z_C has +j, making B_C positive.",
          },
          {
            value: "1 / (2 * pi * freqHz * (cUf * 1e-6))",
            message: "That is capacitive reactance X_C in ohms. Susceptance is the reciprocal B_C = ωC in siemens.",
          },
          {
            value: "2 * pi * freqHz * cUf",
            message: "Convert {cUf} µF into farads (10^-6 F) so B_C comes out in siemens.",
          },
        ],
      ),
      num(
        "zeq",
        "Combine $G = 1/{rOhms}$, $B_L = -1/(\\omega L)$, and your $B_C$ to find $|Y_{\\text{eq}}|$, then invert for $|Z_{\\text{eq}}| = 1 / |Y_{\\text{eq}}|$.",
        "Ω",
        [
          "First find total admittance magnitude sqrt(G squared plus (B_L + B_C) squared), then take its reciprocal.",
          "|Z_eq| equals one divided by |Y_eq|.",
          "Compute G = one / {rOhms} and B_L for {lMh} mH, combine with B_C for |Y_eq|, and invert to get ohms.",
        ],
        "$|Z_{\\text{eq}}| = \\frac{1}{\\sqrt{G^2 + (B_L + B_C)^2}}$ ohms.",
        "1 / sqrt((1 / rOhms)^2 + (-1 / (2 * pi * freqHz * (lMh * 1e-3)) + 2 * pi * freqHz * (cUf * 1e-6))^2)",
        [
          {
            value: "sqrt((1 / rOhms)^2 + (-1 / (2 * pi * freqHz * (lMh * 1e-3)) + 2 * pi * freqHz * (cUf * 1e-6))^2)",
            message: "That is |Y_eq| in siemens. Invert it (1 / |Y_eq|) to find equivalent impedance |Z_eq| in ohms.",
          },
          {
            value: "sqrt(rOhms^2 + (2 * pi * freqHz * (lMh * 1e-3) - 1 / (2 * pi * freqHz * (cUf * 1e-6)))^2)",
            message: "That is the series RLC impedance. For parallel parts, add admittances first and then take 1 / |Y_eq|.",
          },
          {
            value: "1 / (1 / rOhms + 1 / (2 * pi * freqHz * (lMh * 1e-3)) + 2 * pi * freqHz * (cUf * 1e-6))",
            message: "Add G and (B_L + B_C) orthogonally via √(G² + (B_L + B_C)²), not as a scalar sum.",
          },
        ],
      ),
      num(
        "itot",
        "Using your $|Z_{\\text{eq}}|$ and $V_s = {vsPeak}$ V peak, what total peak current $|I_{\\text{total}}| = V_s / |Z_{\\text{eq}}|$ does the source deliver?",
        "A",
        [
          "Once you know |Z_eq|, Ohm's law for magnitudes gives total source current directly.",
          "Use |I_total| = V_s / |Z_eq|.",
          "Divide {vsPeak} V by the |Z_eq| you just computed.",
        ],
        "$|I_{\\text{total}}| = \\frac{{vsPeak}}{|Z_{\\text{eq}}|}$ amps.",
        "vsPeak * sqrt((1 / rOhms)^2 + (-1 / (2 * pi * freqHz * (lMh * 1e-3)) + 2 * pi * freqHz * (cUf * 1e-6))^2)",
        [
          {
            value: "vsPeak / rOhms",
            message: "That is only the resistor current; the net reactive susceptance (B_L + B_C) also draws orthogonal current.",
          },
          {
            value: "vsPeak / sqrt(rOhms^2 + (2 * pi * freqHz * (lMh * 1e-3) - 1 / (2 * pi * freqHz * (cUf * 1e-6)))^2)",
            message: "Use the parallel equivalent |Z_eq|, not the series impedance.",
          },
          {
            value: "vsPeak * (1 / rOhms + 1 / (2 * pi * freqHz * (lMh * 1e-3)) + 2 * pi * freqHz * (cUf * 1e-6))",
            message: "Account for 180° cancellation between inductive and capacitive branch currents before multiplying by V_s.",
          },
        ],
      ),
    ],
  };
}

// --- Lesson 4 problems (AC voltage dividers and Thévenin equivalents) ---

function acDividerVthProblem(): Problem {
  return {
    id: "ac-divider-vth",
    title: "Guided: complex AC voltage divider across C",
    intro: "A ${vsPeak}$ V peak sine at $f = {freqHz}$ Hz feeds a series resistor $R = {rOhms}\\ \\Omega$ into a shunt capacitor $C = {cUf}\\ \\mu$F across open output terminals $a$–$b$.",
    generate: (rng) => ({ ...pick(rng, AC_DIVIDER_SETS) }),
    schematic: (v) => ({
      kind: "ac-net",
      volts: v.vsPeak!,
      resistors: [],
      acNet: {
        topology: "divider",
        vsPeak: v.vsPeak!,
        freqHz: v.freqHz!,
        rOhms: v.rOhms!,
        cUf: v.cUf!,
        noteLabel: "V_th across C",
      },
      note: `AC RC voltage divider with ${v.vsPeak} V peak at ${v.freqHz} Hz, series R = ${v.rOhms} Ω, and shunt C = ${v.cUf} µF across output terminals a-b`,
    }),
    steps: [
      num(
        "xc",
        "Find the capacitive reactance $X_C = \\frac{1}{2\\pi f C}$ of the shunt $C = {cUf}\\ \\mu$F branch at $f = {freqHz}$ Hz.",
        "Ω",
        [
          "Convert microfarads to farads first, then take 1 / (omega C).",
          "Use X_C = one / (2πfC).",
          "Multiply twice pi by {freqHz} Hz and ({cUf} times ten to the minus six) F, then invert.",
        ],
        "$X_C = \\frac{1}{2\\pi({freqHz})({cUf} \\times 10^{-6})}$ ohms.",
        "1 / (2 * pi * freqHz * (cUf * 1e-6))",
        [
          {
            value: "1 / (2 * pi * freqHz * cUf)",
            message: "Convert {cUf} µF into farads (10^-6 F) before computing X_C.",
          },
          {
            value: "2 * pi * freqHz * (cUf * 1e-6)",
            message: "Capacitive reactance is 1 / (ωC), not ωC.",
          },
          {
            value: "1 / (freqHz * (cUf * 1e-6))",
            message: "Remember the 2π factor inside ω = 2πf.",
          },
        ],
      ),
      num(
        "vth-mag",
        "By complex voltage division $\\mathbf{V}_{\\text{th}} = \\mathbf{V}_s \\frac{Z_C}{R + Z_C}$, what is the open-circuit output magnitude $|V_{\\text{th}}|$?",
        "V",
        [
          "Take magnitudes of numerator and denominator: |Z_C| = X_C, and |R - jX_C| uses the Pythagorean theorem.",
          "|V_th| equals V_s times X_C divided by sqrt(R squared plus X_C squared).",
          "Divide your X_C by sqrt({rOhms} squared plus X_C squared), then scale by {vsPeak} V.",
        ],
        "$|V_{\\text{th}}| = {vsPeak} \\cdot \\frac{X_C}{\\sqrt{{rOhms}^2 + X_C^2}}$ volts.",
        "vsPeak * (1 / (2 * pi * freqHz * (cUf * 1e-6))) / sqrt(rOhms^2 + (1 / (2 * pi * freqHz * (cUf * 1e-6)))^2)",
        [
          {
            value: "vsPeak * (1 / (2 * pi * freqHz * (cUf * 1e-6))) / (rOhms + 1 / (2 * pi * freqHz * (cUf * 1e-6)))",
            message: "R and Z_C are 90° apart, so |R + Z_C| = √(R² + X_C²), never the scalar sum R + X_C.",
          },
          {
            value: "vsPeak * rOhms / sqrt(rOhms^2 + (1 / (2 * pi * freqHz * (cUf * 1e-6)))^2)",
            message: "That is the resistor voltage magnitude |V_R|. Terminals a-b measure across C, so put X_C in the numerator.",
          },
          {
            value: "vsPeak * (1 / (2 * pi * freqHz * (cUf * 1e-6))) / rOhms",
            message: "Include X_C inside the denominator magnitude √(R² + X_C²) as well.",
          },
        ],
      ),
      num(
        "vth-deg",
        "Taking $\\mathbf{V}_s$ as the $0^\\circ$ reference, what is the signed phase angle $\\angle V_{\\text{th}}$ in degrees?",
        "deg",
        [
          "Subtract the denominator angle of (R - jX_C) from the numerator angle of Z_C = -jX_C, or rationalize Z_C / (R - jX_C).",
          "Both ways simplify to angle(V_th) = -arctan(R / X_C) in degrees.",
          "Compute -arctan({rOhms} / your X_C) and convert radians to degrees.",
        ],
        "$\\angle V_{\\text{th}} = -90^\\circ - (-\\arctan(X_C/{rOhms})) = -\\arctan\\!\\left(\\frac{{rOhms}}{X_C}\\right)$ degrees.",
        "-atan(rOhms / (1 / (2 * pi * freqHz * (cUf * 1e-6)))) * 180 / pi",
        [
          {
            value: "atan(rOhms / (1 / (2 * pi * freqHz * (cUf * 1e-6)))) * 180 / pi",
            message: "The output across the capacitor lags the input source, so ∠V_th must be negative.",
          },
          {
            value: "-atan((1 / (2 * pi * freqHz * (cUf * 1e-6))) / rOhms) * 180 / pi",
            message: "That is the angle of the denominator (R - jX_C) alone. Dividing -jX_C by (R - jX_C) gives -90° - (-arctan(X_C/R)) = -arctan(R/X_C).",
          },
          {
            value: "-90",
            message: "-90° is the angle between V_C and current, not between V_C and the source V_s.",
          },
        ],
      ),
    ],
  };
}

function acTheveninEquivProblem(): Problem {
  return {
    id: "ac-thevenin-equiv",
    title: "Your turn: parallel Thévenin impedance Z_th and Norton check",
    intro: "Turn off the ${vsPeak}$ V peak source ($f = {freqHz}$ Hz) in the same divider topology ($R = {rOhms}\\ \\Omega$ series, $C = {cUf}\\ \\mu$F shunt across terminals $a$–$b$) to find $Z_{\\text{th}} = R \\parallel Z_C$.",
    generate: (rng) => ({ ...pick(rng, AC_THEVENIN_SETS) }),
    schematic: (v) => ({
      kind: "ac-net",
      volts: v.vsPeak!,
      resistors: [],
      acNet: {
        topology: "divider",
        vsPeak: v.vsPeak!,
        freqHz: v.freqHz!,
        rOhms: v.rOhms!,
        cUf: v.cUf!,
        noteLabel: "Z_th = R || Z_C",
      },
      note: `AC Thévenin network with ${v.vsPeak} V peak at ${v.freqHz} Hz, R = ${v.rOhms} Ω, and C = ${v.cUf} µF across terminals a-b`,
    }),
    steps: [
      num(
        "zth-mag",
        "With $V_s$ shorted, $R$ and $Z_C$ sit in parallel. Compute the Thévenin impedance magnitude $|Z_{\\text{th}}| = |R \\parallel Z_C| = \\frac{R\\,X_C}{\\sqrt{R^2 + X_C^2}}$.",
        "Ω",
        [
          "Take the magnitude of product over complex sum: |R * (-jX_C)| / |R - jX_C|.",
          "First find X_C = one / (2πfC), then evaluate (R * X_C) / sqrt(R squared plus X_C squared).",
          "Multiply {rOhms} Ω by X_C (for {cUf} µF at {freqHz} Hz) and divide by sqrt({rOhms} squared plus X_C squared).",
        ],
        "$|Z_{\\text{th}}| = \\frac{{rOhms}\\,X_C}{\\sqrt{{rOhms}^2 + X_C^2}}$ ohms.",
        "(rOhms * (1 / (2 * pi * freqHz * (cUf * 1e-6)))) / sqrt(rOhms^2 + (1 / (2 * pi * freqHz * (cUf * 1e-6)))^2)",
        [
          {
            value: "(rOhms * (1 / (2 * pi * freqHz * (cUf * 1e-6)))) / (rOhms + (1 / (2 * pi * freqHz * (cUf * 1e-6))))",
            message: "In AC, the denominator of R || Z_C is |R - jX_C| = √(R² + X_C²), not the DC sum R + X_C.",
          },
          {
            value: "sqrt(rOhms^2 + (1 / (2 * pi * freqHz * (cUf * 1e-6)))^2)",
            message: "That is the series magnitude |R + Z_C|. With V_s shorted, R and C are in parallel looking back from terminals a-b.",
          },
          {
            value: "rOhms",
            message: "In AC steady state, the shunt capacitor also conducts in parallel with R when V_s is turned off.",
          },
        ],
      ),
      num(
        "zth-re",
        "Rationalize $Z_{\\text{th}} = \\frac{R(-j X_C)(R + j X_C)}{R^2 + X_C^2}$ to find its real (resistive) part $\\text{Re}(Z_{\\text{th}}) = \\frac{R\\,X_C^2}{R^2 + X_C^2}$.",
        "Ω",
        [
          "Multiplying numerator -j R X_C by (R + j X_C) turns -j times +j into +1, creating the real term R X_C squared.",
          "Divide R * X_C squared by (R squared plus X_C squared).",
          "Multiply {rOhms} Ω by X_C squared and divide by ({rOhms} squared plus X_C squared).",
        ],
        "$\\text{Re}(Z_{\\text{th}}) = \\frac{{rOhms}\\,X_C^2}{{rOhms}^2 + X_C^2}$ ohms.",
        "(rOhms * (1 / (2 * pi * freqHz * (cUf * 1e-6)))^2) / (rOhms^2 + (1 / (2 * pi * freqHz * (cUf * 1e-6)))^2)",
        [
          {
            value: "rOhms",
            message: "Because the parallel capacitor shunts R, the effective series resistance Re(Z_th) is smaller than {rOhms} Ω.",
          },
          {
            value: "(rOhms^2 * (1 / (2 * pi * freqHz * (cUf * 1e-6)))) / (rOhms^2 + (1 / (2 * pi * freqHz * (cUf * 1e-6)))^2)",
            message: "That is the magnitude of the imaginary reactance |Im(Z_th)| = R² X_C / (R² + X_C²); the real part has R X_C² on top.",
          },
          {
            value: "(rOhms * (1 / (2 * pi * freqHz * (cUf * 1e-6)))^2) / (rOhms + (1 / (2 * pi * freqHz * (cUf * 1e-6))))^2",
            message: "The denominator from (R - jX_C)(R + jX_C) is R² + X_C², not (R + X_C)².",
          },
        ],
      ),
      num(
        "zth-deg",
        "What is the signed phase angle $\\angle Z_{\\text{th}}$ of the Thévenin impedance in degrees?",
        "deg",
        [
          "From product over sum, angle(Z_th) = angle(-j R X_C) - angle(R - j X_C), or use Im(Z_th) / Re(Z_th).",
          "Both simplify cleanly to -arctan(R / X_C) in degrees.",
          "Evaluate -arctan({rOhms} / X_C) and convert radians to degrees.",
        ],
        "$\\angle Z_{\\text{th}} = -\\arctan\\!\\left(\\frac{{rOhms}}{X_C}\\right)$ degrees.",
        "-atan(rOhms / (1 / (2 * pi * freqHz * (cUf * 1e-6)))) * 180 / pi",
        [
          {
            value: "atan(rOhms / (1 / (2 * pi * freqHz * (cUf * 1e-6)))) * 180 / pi",
            message: "A parallel RC impedance has a negative imaginary part (capacitive), so ∠Z_th must be negative.",
          },
          {
            value: "-atan((1 / (2 * pi * freqHz * (cUf * 1e-6))) / rOhms) * 180 / pi",
            message: "Look at the rationalized ratio Im/Re = -(R² X_C)/(R X_C²) = -R/X_C, not -X_C/R.",
          },
          {
            value: "-90",
            message: "Only a pure capacitor has a -90° impedance angle; here R pulls the angle between 0° and -90°.",
          },
        ],
      ),
      num(
        "in-mag",
        "Check the AC Norton twin: compute the short-circuit current magnitude $|I_N| = |V_{\\text{th}}| / |Z_{\\text{th}}|$ when terminals $a$–$b$ are wired together.",
        "A",
        [
          "Notice that shorting terminals a and b directly to ground shorts out the shunt capacitor C.",
          "With C bypassed by the short wire, the full source voltage drops across R alone (or check |V_th| / |Z_th|).",
          "Divide the source peak {vsPeak} V by {rOhms} Ω (which matches |V_th| divided by |Z_th|).",
        ],
        "Shorting $a$–$b$ places $V_s$ directly across $R$, so $|I_N| = |V_{\\text{th}}|/|Z_{\\text{th}}| = {vsPeak}/{rOhms}$ amps.",
        "vsPeak / rOhms",
        [
          {
            value: "vsPeak / sqrt(rOhms^2 + (1 / (2 * pi * freqHz * (cUf * 1e-6)))^2)",
            message: "Shorting terminals a-b puts 0 V across C, so C carries no current; only R limits the short-circuit current.",
          },
          {
            value: "vsPeak / (rOhms + 1 / (2 * pi * freqHz * (cUf * 1e-6)))",
            message: "When terminals a-b are shorted, the shunt capacitor is bypassed completely.",
          },
        ],
      ),
    ],
  };
}

// --- Lesson 5 (Boss: the AC crossover stage) ---

function bossInductiveCrossoverProblem(): Problem {
  return {
    id: "crossover-series-stage",
    title: "Boss part 1: series RLC crossover stage",
    intro: "A ${vsPeak}$ V peak signal at $f = {freqHz}$ Hz drives a series crossover stage with $R = {rOhms}\\ \\Omega$, $L = {lMh}$ mH, and $C = {cUf}\\ \\mu$F.",
    generate: (rng) => ({ ...pick(rng, BOSS_INDUCTIVE_SETS) }),
    schematic: (v) => ({
      kind: "ac-net",
      volts: v.vsPeak!,
      resistors: [],
      acNet: {
        topology: "series-rlc",
        vsPeak: v.vsPeak!,
        freqHz: v.freqHz!,
        rOhms: v.rOhms!,
        lMh: v.lMh!,
        cUf: v.cUf!,
        noteLabel: "Crossover stage 1",
      },
      note: `Series RLC crossover stage driven by ${v.vsPeak} V peak at ${v.freqHz} Hz with R = ${v.rOhms} Ω, L = ${v.lMh} mH, and C = ${v.cUf} µF`,
    }),
    steps: [
      num(
        "xl",
        "Compute the inductive reactance $X_L = 2\\pi f L$ at $f = {freqHz}$ Hz for $L = {lMh}$ mH.",
        "Ω",
        [
          "Convert millihenries into henries, then multiply by angular frequency.",
          "Use X_L = 2πfL with L in henries.",
          "Multiply twice pi by {freqHz} Hz and ({lMh} times ten to the minus three) H.",
        ],
        "$X_L = 2\\pi({freqHz})({lMh} \\times 10^{-3})$ ohms.",
        "2 * pi * freqHz * (lMh * 1e-3)",
        [
          {
            value: "2 * pi * freqHz * lMh",
            message: "Convert {lMh} mH to henries (10^-3 H) before multiplying.",
          },
          {
            value: "freqHz * (lMh * 1e-3)",
            message: "Include 2π inside ω = 2πf when computing X_L = ωL.",
          },
        ],
      ),
      num(
        "xc",
        "Compute the capacitive reactance $X_C = \\frac{1}{2\\pi f C}$ at $f = {freqHz}$ Hz for $C = {cUf}\\ \\mu$F.",
        "Ω",
        [
          "Convert microfarads into farads first, then take the reciprocal of omega times C.",
          "Use X_C = one / (2πfC) with C in farads.",
          "Multiply twice pi by {freqHz} Hz and ({cUf} times ten to the minus six) F, then invert.",
        ],
        "$X_C = \\frac{1}{2\\pi({freqHz})({cUf} \\times 10^{-6})}$ ohms.",
        "1 / (2 * pi * freqHz * (cUf * 1e-6))",
        [
          {
            value: "1 / (2 * pi * freqHz * cUf)",
            message: "Convert {cUf} µF into farads (10^-6 F) before inverting.",
          },
          {
            value: "2 * pi * freqHz * (cUf * 1e-6)",
            message: "Capacitive reactance is 1 / (ωC), not ωC.",
          },
        ],
      ),
      num(
        "zmag",
        "Combine $R = {rOhms}\\ \\Omega$ with your $X_L$ and $X_C$ to find the total impedance magnitude $|Z| = \\sqrt{R^2 + (X_L - X_C)^2}$.",
        "Ω",
        [
          "Net reactance is X_L minus X_C, sitting perpendicular to R.",
          "Use |Z| = sqrt(R squared plus (X_L - X_C) squared).",
          "Subtract X_C from X_L, square it alongside {rOhms} squared, and take the square root.",
        ],
        "$|Z| = \\sqrt{{rOhms}^2 + (X_L - X_C)^2}$ ohms.",
        "sqrt(rOhms^2 + (2 * pi * freqHz * (lMh * 1e-3) - 1 / (2 * pi * freqHz * (cUf * 1e-6)))^2)",
        [
          {
            value: "sqrt(rOhms^2 + (2 * pi * freqHz * (lMh * 1e-3) + 1 / (2 * pi * freqHz * (cUf * 1e-6)))^2)",
            message: "Reactances +jX_L and -jX_C subtract on the imaginary axis; use (X_L - X_C)².",
          },
          {
            value: "rOhms + abs(2 * pi * freqHz * (lMh * 1e-3) - 1 / (2 * pi * freqHz * (cUf * 1e-6)))",
            message: "Combine R and (X_L - X_C) with Pythagoras √(R² + (X_L - X_C)²), not scalar addition.",
          },
        ],
      ),
      num(
        "zdeg",
        "What is the signed impedance phase angle $\\angle Z = \\arctan\\!\\left(\\frac{X_L - X_C}{R}\\right)$ in degrees?",
        "deg",
        [
          "Compare X_L and X_C to check the sign of the imaginary part (X_L - X_C).",
          "Compute arctan((X_L - X_C) / R) and convert radians to degrees.",
          "Take arctan of ((X_L - X_C) divided by {rOhms}), then convert to degrees.",
        ],
        "$\\angle Z = \\arctan\\!\\left(\\frac{X_L - X_C}{{rOhms}}\\right)$ degrees.",
        "atan((2 * pi * freqHz * (lMh * 1e-3) - 1 / (2 * pi * freqHz * (cUf * 1e-6))) / rOhms) * 180 / pi",
        [
          {
            value: "-atan((2 * pi * freqHz * (lMh * 1e-3) - 1 / (2 * pi * freqHz * (cUf * 1e-6))) / rOhms) * 180 / pi",
            message: "Check the sign of X_L - X_C: here X_L > X_C, so the net impedance is inductive (+angle).",
          },
          {
            value: "atan(rOhms / (2 * pi * freqHz * (lMh * 1e-3) - 1 / (2 * pi * freqHz * (cUf * 1e-6)))) * 180 / pi",
            message: "Put the imaginary part (X_L - X_C) in the numerator and real part R in the denominator.",
          },
          {
            value: "atan((2 * pi * freqHz * (lMh * 1e-3) - 1 / (2 * pi * freqHz * (cUf * 1e-6))) / rOhms)",
            message: "Convert the angle from radians into degrees by multiplying by 180 / π.",
          },
        ],
      ),
      num(
        "imag",
        "With $V_s = {vsPeak}$ V peak, find the peak loop current $|I| = V_s / |Z|$.",
        "A",
        [
          "Divide peak source voltage by the total series impedance magnitude.",
          "Use |I| = V_s / |Z|.",
          "Divide {vsPeak} V by your |Z| from step three.",
        ],
        "$|I| = \\frac{{vsPeak}}{|Z|}$ amps.",
        "vsPeak / sqrt(rOhms^2 + (2 * pi * freqHz * (lMh * 1e-3) - 1 / (2 * pi * freqHz * (cUf * 1e-6)))^2)",
        [
          {
            value: "vsPeak / rOhms",
            message: "Include the reactive impedance in |Z| rather than dividing by R alone.",
          },
          {
            value: "vsPeak / (rOhms + abs(2 * pi * freqHz * (lMh * 1e-3) - 1 / (2 * pi * freqHz * (cUf * 1e-6))))",
            message: "Use the Pythagorean impedance magnitude |Z|, not the scalar sum R + |X_L - X_C|.",
          },
        ],
      ),
      num(
        "vc",
        "Finally, find the peak voltage $|V_C| = |I| \\cdot X_C$ across the ${cUf}\\ \\mu$F capacitor.",
        "V",
        [
          "Multiply the loop current magnitude by the capacitor's own reactance.",
          "Use |V_C| = |I| * X_C with X_C from step two.",
          "Multiply your current |I| from step five by your X_C from step two.",
        ],
        "$|V_C| = |I| \\cdot X_C$ volts.",
        "(vsPeak / sqrt(rOhms^2 + (2 * pi * freqHz * (lMh * 1e-3) - 1 / (2 * pi * freqHz * (cUf * 1e-6)))^2)) * (1 / (2 * pi * freqHz * (cUf * 1e-6)))",
        [
          {
            value: "vsPeak",
            message: "The capacitor sees |I| · X_C, not the full source voltage {vsPeak} V.",
          },
          {
            value: "(vsPeak / sqrt(rOhms^2 + (2 * pi * freqHz * (lMh * 1e-3) - 1 / (2 * pi * freqHz * (cUf * 1e-6)))^2)) * (2 * pi * freqHz * (lMh * 1e-3))",
            message: "That used X_L (giving |V_L|). Multiply |I| by X_C for the capacitor voltage.",
          },
          {
            value: "(vsPeak / sqrt(rOhms^2 + (2 * pi * freqHz * (lMh * 1e-3) - 1 / (2 * pi * freqHz * (cUf * 1e-6)))^2)) * rOhms",
            message: "That gives the resistor voltage |V_R|. Multiply |I| by X_C for |V_C|.",
          },
        ],
      ),
    ],
  };
}

function bossCapacitiveCrossoverProblem(): Problem {
  return {
    id: "crossover-capacitive-stage",
    title: "Boss part 2: capacitive crossover stage and reactive peak",
    intro: "Now test the same topology at a lower frequency $f = {freqHz}$ Hz ($V_s = {vsPeak}$ V peak, $R = {rOhms}\\ \\Omega$, $L = {lMh}$ mH, $C = {cUf}\\ \\mu$F) where capacitive reactance dominates.",
    generate: (rng) => ({ ...pick(rng, BOSS_CAPACITIVE_SETS) }),
    schematic: (v) => ({
      kind: "ac-net",
      volts: v.vsPeak!,
      resistors: [],
      acNet: {
        topology: "series-rlc",
        vsPeak: v.vsPeak!,
        freqHz: v.freqHz!,
        rOhms: v.rOhms!,
        lMh: v.lMh!,
        cUf: v.cUf!,
        noteLabel: "Crossover stage 2",
      },
      note: `Capacitive-dominant series RLC crossover stage driven by ${v.vsPeak} V peak at ${v.freqHz} Hz`,
    }),
    steps: [
      num(
        "zmag",
        "Compute $X_L$ and $X_C$ at $f = {freqHz}$ Hz and find the total impedance magnitude $|Z| = \\sqrt{R^2 + (X_L - X_C)^2}$.",
        "Ω",
        [
          "Find X_L = 2πfL and X_C = one / (2πfC) in ohms first.",
          "Subtract X_C from X_L to get net reactance, then combine with R via Pythagoras.",
          "Compute sqrt({rOhms} squared plus (X_L - X_C) squared) for {lMh} mH and {cUf} µF at {freqHz} Hz.",
        ],
        "$|Z| = \\sqrt{{rOhms}^2 + (X_L - X_C)^2}$ ohms.",
        "sqrt(rOhms^2 + (2 * pi * freqHz * (lMh * 1e-3) - 1 / (2 * pi * freqHz * (cUf * 1e-6)))^2)",
        [
          {
            value: "sqrt(rOhms^2 + (2 * pi * freqHz * (lMh * 1e-3) + 1 / (2 * pi * freqHz * (cUf * 1e-6)))^2)",
            message: "Inductive (+j) and capacitive (-j) reactances oppose each other; use (X_L - X_C)².",
          },
          {
            value: "rOhms + abs(2 * pi * freqHz * (lMh * 1e-3) - 1 / (2 * pi * freqHz * (cUf * 1e-6)))",
            message: "Do not add R and |X_L - X_C| linearly; combine orthogonal legs with Pythagoras.",
          },
        ],
      ),
      num(
        "zdeg",
        "What is the signed impedance phase angle $\\angle Z$ in degrees?",
        "deg",
        [
          "Because X_C exceeds X_L here, the net imaginary part (X_L - X_C) is negative.",
          "Compute arctan((X_L - X_C) / R) in degrees.",
          "Take arctan of ((X_L - X_C) divided by {rOhms}), then convert from radians to degrees.",
        ],
        "$\\angle Z = \\arctan\\!\\left(\\frac{X_L - X_C}{{rOhms}}\\right)$ degrees.",
        "atan((2 * pi * freqHz * (lMh * 1e-3) - 1 / (2 * pi * freqHz * (cUf * 1e-6))) / rOhms) * 180 / pi",
        [
          {
            value: "-atan((2 * pi * freqHz * (lMh * 1e-3) - 1 / (2 * pi * freqHz * (cUf * 1e-6))) / rOhms) * 180 / pi",
            message: "Since X_C > X_L, the net reactance is negative, so ∠Z must be negative.",
          },
          {
            value: "atan(rOhms / (2 * pi * freqHz * (lMh * 1e-3) - 1 / (2 * pi * freqHz * (cUf * 1e-6)))) * 180 / pi",
            message: "Put net reactance (X_L - X_C) over R, not R over net reactance.",
          },
        ],
      ),
      choice(
        "phase-rel",
        "Because this stage has $\\angle Z < 0^\\circ$, how does the loop current $\\mathbf{I} = \\mathbf{V}_s / Z$ compare in phase with $\\mathbf{V}_s$?",
        [
          { id: "lead", label: "Current leads source voltage because subtracting a negative impedance angle makes ∠I positive" },
          { id: "lag", label: "Current lags source voltage because negative ∠Z subtracts from current phase" },
          { id: "inphase", label: "Current stays in phase with source voltage because R sets the loop angle" },
          { id: "cancel", label: "Current drops to zero because X_L and X_C always cancel out" },
        ],
        "lead",
        [
          "In polar division I = V_s / Z, angles subtract: angle(I) = angle(V_s) - angle(Z).",
          "Subtracting a negative impedance angle produces a positive angle for current.",
          "A net capacitive load draws current ahead of the applied voltage.",
        ],
        "Since $\\angle\\mathbf{I} = 0^\\circ - (\\angle Z) = -\\angle Z > 0^\\circ$, current leads the source voltage in a capacitive-dominant circuit.",
        {
          lag: "Current lags when ∠Z > 0° (inductive). Subtracting a negative ∠Z flips the sign positive so current leads.",
          inphase: "Current stays at 0° only at resonance when X_L = X_C so ∠Z = 0°.",
          cancel: "X_L and X_C only cancel completely at the single resonant frequency; here X_C > X_L leaves net capacitive reactance.",
        },
      ),
      num(
        "vc",
        "Compute the peak capacitor voltage $|V_C| = (V_s / |Z|) \\cdot X_C$ (notice how it compares with $V_s = {vsPeak}$ V!).",
        "V",
        [
          "First get loop current |I| = V_s / |Z|, then multiply by capacitive reactance X_C.",
          "Use |V_C| = (V_s / |Z|) * X_C.",
          "Divide {vsPeak} V by your |Z| from step one, then multiply by X_C.",
        ],
        "$|V_C| = \\frac{{vsPeak}}{|Z|} \\cdot X_C$ volts.",
        "(vsPeak / sqrt(rOhms^2 + (2 * pi * freqHz * (lMh * 1e-3) - 1 / (2 * pi * freqHz * (cUf * 1e-6)))^2)) * (1 / (2 * pi * freqHz * (cUf * 1e-6)))",
        [
          {
            value: "vsPeak",
            message: "In series AC, |V_C| can even exceed the source peak {vsPeak} V because V_L partially cancels V_C in phasor KVL!",
          },
          {
            value: "(vsPeak / sqrt(rOhms^2 + (2 * pi * freqHz * (lMh * 1e-3) - 1 / (2 * pi * freqHz * (cUf * 1e-6)))^2)) * abs(2 * pi * freqHz * (lMh * 1e-3) - 1 / (2 * pi * freqHz * (cUf * 1e-6)))",
            message: "That gives the net reactive drop |V_L + V_C|. Multiply |I| by X_C alone for the capacitor peak voltage.",
          },
          {
            value: "(vsPeak / sqrt(rOhms^2 + (2 * pi * freqHz * (lMh * 1e-3) - 1 / (2 * pi * freqHz * (cUf * 1e-6)))^2)) * rOhms",
            message: "That gives the resistor voltage |V_R|. Multiply |I| by X_C for |V_C|.",
          },
        ],
      ),
    ],
  };
}
