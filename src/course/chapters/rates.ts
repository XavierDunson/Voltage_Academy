import type { Rng } from "../../lib/rng";
import type { Chapter, ChoiceStep, NumStep, Problem } from "../types";

export const RATES_FOOTER =
  "Voltage Academy is a practice companion to your college coursework, not a replacement for it.";

/** Extra XP when the boss lesson is cleared. Paid once, through the existing award key. */
export const RATES_BOSS_BONUS = 48;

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

/**
 * Chapter 16: Rates of change.
 * Secant-to-tangent slope, power rule and quadratic peaks, sine & exponential
 * derivatives, i = C dv/dt and v = L di/dt, and a piecewise driver boss.
 */
export const ratesChapter: Chapter = {
  id: "rates",
  number: 16,
  title: "Rates of change",
  blurb: "Slope between two points becomes the slope at one instant. Learn the core derivative rules and use them on capacitors and inductors.",
  college: "Intro calculus derivatives, capacitor and inductor rates",
  topics: ["Secant to tangent", "Power rule", "Sine & exponential derivatives", "i = C dv/dt and v = L di/dt"],
  art: "rates-secant",
  badge: "Slope Finder",
  lessons: [
    {
      id: "average-to-instant",
      title: "From average rate to instantaneous slope",
      minutes: 14,
      summary: "Rise over run between two points is the secant slope. Shrink the time gap toward zero and it becomes the tangent slope at one instant.",
      kind: "play",
      blocks: [
        { type: "art", art: "rates-secant" },
        {
          type: "p",
          text: "A steady voltage sitting still on a capacitor pushes zero current once the plates are charged. What drives current in a capacitor—or voltage across an inductor—is how fast a signal is changing right now. On any voltage-versus-time plot, how fast a signal changes is its slope.",
        },
        {
          type: "p",
          text: "Between two times $t_1$ and $t_2$, the average rate of change is the slope of the straight secant line connecting $(t_1, v(t_1))$ and $(t_2, v(t_2))$: total vertical rise (or drop) $\\Delta v$ divided by elapsed time $\\Delta t$.",
        },
        {
          type: "math",
          tex: "\\text{secant slope} = \\frac{\\Delta v}{\\Delta t} = \\frac{v(t_2) - v(t_1)}{t_2 - t_1}",
        },
        {
          type: "p",
          text: "On a straight ramp segment, the steepness never bends, so the average slope equals the instantaneous slope at every point inside that segment. On a curve, the steepness keeps changing. To lock onto the instantaneous slope—the derivative $dv/dt$ at one moment $t$—shrink the window $\\Delta t$ toward zero so the secant pivots into the tangent line kissing the curve at that point.",
        },
        {
          type: "math",
          tex: "\\frac{dv}{dt} = \\lim_{\\Delta t \\to 0} \\frac{v(t + \\Delta t) - v(t)}{\\Delta t}",
        },
        {
          type: "p",
          text: "Worked check: if a signal ramps linearly from $2\\text{ V}$ at $t = 0\\text{ ms}$ to $10\\text{ V}$ at $t = 4\\text{ ms}$, then $\\Delta v = 10 - 2 = 8\\text{ V}$ over $\\Delta t = 4\\text{ ms} = 0.004\\text{ s}$, giving a slope of $8 / 0.004 = 2000\\text{ V/s}$ everywhere on that segment. On a curved parabola $v(t) = (1\\text{ V/ms}^2)\\,t_{\\text{ms}}^2$, the wide secant across $1\\text{ ms}$ to $2\\text{ ms}$ is $(4 - 1)/0.001 = 3000\\text{ V/s}$, while zooming into a tight window $[1.8\\text{ ms}, 2.2\\text{ ms}]$ gives $(4.84 - 3.24)/0.0004 = 4000\\text{ V/s}$—the exact tangent slope at $t = 2\\text{ ms}$.",
        },
        {
          type: "callout",
          title: "Math pit stop: watch the time units",
          text: "Oscilloscope and waveform axes often run in milliseconds ($\\text{ms}$), while circuit equations want rates in volts per second ($\\text{V/s}$) or amps per second ($\\text{A/s}$). Always convert $\\Delta t$ from milliseconds to seconds ($\\Delta t\\text{ in s} = \\Delta t_{\\text{ms}} \\times 10^{-3}$) before dividing.",
        },
        {
          type: "callout",
          title: "Before you start",
          text: RATES_FOOTER,
        },
      ],
      problems: [piecewiseRampSlopeProblem(), secantToTangentCurveProblem()],
    },
    {
      id: "power-rule-ramps",
      title: "Power rule and parabolic waveforms",
      minutes: 14,
      summary: "Differentiate terms of the form a·tⁿ in one line, evaluate the slope at any instant, and set dv/dt = 0 to locate a peak or trough.",
      kind: "play",
      blocks: [
        { type: "art", art: "rates-power" },
        {
          type: "p",
          text: "Taking limits from scratch for every curve would take all afternoon. Polynomials follow one clean pattern called the power rule. A constant term $c$ never moves, so its slope is $0$. A power term $a t^n$ multiplies by the exponent $n$ and drops the power by $1$.",
        },
        {
          type: "math",
          tex: "\\frac{d}{dt}\\left[a t^n\\right] = a\\,n\\,t^{n-1}, \\qquad \\frac{d}{dt}[c] = 0",
        },
        {
          type: "p",
          text: "Because rates add term by term, a quadratic voltage pulse $v(t) = a t^2 + b t + c$ differentiates straight into a linear slope equation: $dv/dt = 2 a t + b$. Setting $dv/dt = 0$ finds the exact instant where a rising curve stalls out before turning downward—its peak or valley (the vertex of the parabola).",
        },
        {
          type: "math",
          tex: "v(t) = a t^2 + b t + c \\quad\\Longrightarrow\\quad \\frac{dv}{dt} = 2 a t + b = 0 \\quad\\Longrightarrow\\quad t_{\\text{vertex}} = -\\frac{b}{2a}",
        },
        {
          type: "p",
          text: "Worked check: a pulse follows $v(t) = -3 t^2 + 12 t + 7$ (with $t$ in seconds). Term by term, $dv/dt = -6 t + 12$. At $t = 1\\text{ s}$, the voltage is climbing at $-6(1) + 12 = +6\\text{ V/s}$. Setting $-6 t + 12 = 0$ puts the peak at $t_{\\text{vertex}} = -12 / (2 \\cdot (-3)) = 2\\text{ s}$, where $v(2) = -3(4) + 12(2) + 7 = 19\\text{ V}$.",
        },
        {
          type: "callout",
          title: "Math pit stop: constants shift height, never slope",
          text: "Adding $+7\\text{ V}$ to a waveform lifts the whole trace up by $7\\text{ V}$ without tilting it anywhere, so its contribution to $dv/dt$ is $0$. Keep the sign of the $t^2$ coefficient $a$: negative $a$ curves downward from a peak, positive $a$ curves upward from a trough.",
        },
      ],
      problems: [powerRuleEvalProblem(), quadraticVertexProblem()],
    },
    {
      id: "trig-exp-rates",
      title: "Rates of sine waves and exponentials",
      minutes: 14,
      summary: "Differentiate sinusoids and exponential decays with the chain rule factor ω or −1/τ.",
      kind: "play",
      blocks: [
        { type: "art", art: "rates-trig" },
        {
          type: "p",
          text: "Two curves show up in almost every AC and transient problem: sine waves and decaying exponentials. On the unit circle, a sine wave climbs fastest as it crosses $0$ upward and levels off to zero slope right at every peak and trough—that slope curve is cosine. When the sine runs at angular frequency $\\omega$ radians per second, the chain rule pulls $\\omega$ out in front.",
        },
        {
          type: "math",
          tex: "\\frac{d}{dt}\\left[A\\sin(\\omega t)\\right] = A\\omega\\cos(\\omega t), \\qquad \\omega = 2\\pi f",
        },
        {
          type: "p",
          text: "An exponential decay $v(t) = V_0 e^{-t/\\tau}$ changes at a rate proportional to how much voltage is left. Differentiating brings the inner multiplier $-1/\\tau$ down in front: the slope starts steepest (and negative) at $t = 0$, then fades toward zero along the exact same exponential shape.",
        },
        {
          type: "math",
          tex: "\\frac{d}{dt}\\left[V_0 e^{-t/\\tau}\\right] = -\\frac{V_0}{\\tau} e^{-t/\\tau}",
        },
        {
          type: "p",
          text: "Worked check: take $v(t) = 10\\sin(100 t)\\text{ V}$. Its derivative is $dv/dt = 1000\\cos(100 t)\\text{ V/s}$: at $t = 0$, $\\cos(0) = 1$, so the slope is $1000\\text{ V/s}$. For a capacitor discharging as $v(t) = 12 e^{-t/0.004}$ ($\\tau = 4\\text{ ms}$), the initial slope at $t = 0$ is $-12 / 0.004 = -3000\\text{ V/s}$, and at $t = 4\\text{ ms}$ ($t = \\tau$) it eases to $-3000 e^{-1} \\approx -1103.6\\text{ V/s}$.",
        },
        {
          type: "callout",
          title: "Math pit stop: radians and the chain-rule factor",
          text: "The sine derivative rule holds only when $\\omega t$ is in radians, never degrees. And never drop the outer multiplier $\\omega$ or $-1/\\tau$—that factor carries the $\\text{s}^{-1}$ units that turn volts into volts per second.",
        },
      ],
      problems: [sineWaveDerivativeProblem(), expDecayDerivativeProblem()],
    },
    {
      id: "cap-ind-rates",
      title: "Current in a capacitor, voltage across an inductor",
      minutes: 15,
      summary: "Turn voltage slopes into capacitor currents with i = C dv/dt and current slopes into inductor voltages with v = L di/dt.",
      kind: "play",
      blocks: [
        { type: "art", art: "rates-cap-ind" },
        {
          type: "p",
          text: "Every derivative rule you practiced now plugs straight into the two reactive parts of a circuit. Because a capacitor holds charge $q = C v$, taking the rate of change of both sides shows that current equals capacitance times voltage slope:",
        },
        {
          type: "math",
          tex: "i_C(t) = C\\,\\frac{dv}{dt}",
        },
        {
          type: "p",
          text: "When capacitor voltage climbs steadily, positive current flows in. When capacitor voltage holds flat ($dv/dt = 0$), current drops to $0\\text{ A}$—that is why a capacitor looks like an open gap to steady DC. An inductor is the exact dual: its terminal voltage equals inductance times the current slope, and for a sinusoidal current $i(t) = I_{\\text{peak}}\\sin(2\\pi f t)$, the derivative brings out $\\omega = 2\\pi f$:",
        },
        {
          type: "math",
          tex: "v_L(t) = L\\,\\frac{di}{dt}, \\qquad V_{L,\\text{peak}} = L\\,(2\\pi f\\,I_{\\text{peak}})",
        },
        {
          type: "p",
          text: "Worked check: a $100\\text{ }\\mu\\text{F}$ capacitor ramped linearly from $2\\text{ V}$ to $10\\text{ V}$ in $4\\text{ ms}$ sees $dv/dt = 8 / 0.004 = 2000\\text{ V/s}$, drawing $i_C = (100 \\times 10^{-6})(2000) = 0.2\\text{ A}$ ($200\\text{ mA}$). Meanwhile, a $20\\text{ mH}$ inductor carrying a $2\\text{ A}$ peak sine at $500\\text{ Hz}$ hits a peak slope of $2\\pi(500)(2) \\approx 6283.2\\text{ A/s}$, giving $V_{L,\\text{peak}} = (0.02)(6283.2) \\approx 125.7\\text{ V}$.",
        },
        {
          type: "callout",
          title: "Math pit stop: align your prefixes before multiplying",
          text: "Convert microfarads ($1\\text{ }\\mu\\text{F} = 10^{-6}\\text{ F}$), millihenries ($1\\text{ mH} = 10^{-3}\\text{ H}$), and milliseconds ($1\\text{ ms} = 10^{-3}\\text{ s}$) into base SI units before applying $i = C\\,dv/dt$ or $v = L\\,di/dt$. Notice that $\\text{mH} / \\text{ms}$ cancels cleanly because both carry $10^{-3}$.",
        },
      ],
      problems: [capacitorPiecewiseRampProblem(), inductorRampAndSineProblem()],
    },
    {
      id: "boss-ramp-driver",
      title: "Boss: the piecewise waveform driver",
      minutes: 18,
      summary: "Decode a multi-segment signal feeding both a capacitor and an inductor across intervals, then find a sinusoidal peak coil voltage.",
      kind: "play",
      boss: true,
      blocks: [
        { type: "art", art: "rates-boss" },
        {
          type: "p",
          text: "Bench signal generators drive reactive loads with piecewise ramps, flat holds, and pure sine tones. Across each straight piece of the waveform, the slope $\\Delta y / \\Delta t$ stays constant, setting a flat current pulse in a capacitor or a flat voltage pulse across an inductor—positive on an upward ramp, zero on a plateau, and negative on a downward fall.",
        },
        {
          type: "math",
          tex: "\\frac{\\Delta y}{\\Delta t} = \\frac{y_2 - y_1}{t_2 - t_1}, \\qquad i_C = C\\frac{dv}{dt}, \\qquad v_L = L\\frac{di}{dt}, \\qquad V_{L,\\text{peak}} = 2\\pi f L\\,I_{\\text{peak}}",
        },
        {
          type: "callout",
          title: "Badge",
          text: "Clearing both stages of the waveform driver completes Chapter 16, pays the boss bonus on top of the step XP, and unlocks the Slope Finder badge.",
        },
      ],
      problems: [bossPiecewiseCapProblem(), bossPiecewiseInductorProblem()],
    },
  ],
};

// --- Curated parameter sets (verified for clean numbers, zero hint leaks, and distinct mistakes) ---

export const PIECEWISE_RAMP_SETS = [
  { v0: 2, v1: 10, t1Ms: 4, v2: 10, t2Ms: 8, v3: 4, t3Ms: 11, tMidMs: 2 },
  { v0: 3, v1: 15, t1Ms: 4, v2: 15, t2Ms: 7, v3: 5, t3Ms: 11, tMidMs: 2 },
  { v0: 4, v1: 14, t1Ms: 5, v2: 14, t2Ms: 9, v3: 2, t3Ms: 12, tMidMs: 3 },
  { v0: 2, v1: 14, t1Ms: 6, v2: 14, t2Ms: 9, v3: 6, t3Ms: 13, tMidMs: 3 },
  { v0: 3, v1: 19, t1Ms: 8, v2: 19, t2Ms: 11, v3: 3, t3Ms: 15, tMidMs: 4 },
  { v0: 5, v1: 20, t1Ms: 5, v2: 20, t2Ms: 8, v3: 5, t3Ms: 13, tMidMs: 2 },
] as const;

export const CURVE_SECANT_SETS = [
  { kQuad: 1, t1Ms: 1, t2Ms: 2, highlightSeg: 1, t0Ms: 2, hMs: 0.2 },
  { kQuad: 1.5, t1Ms: 1, t2Ms: 2, highlightSeg: 1, t0Ms: 2, hMs: 0.2 },
  { kQuad: 2, t1Ms: 1, t2Ms: 2, highlightSeg: 1, t0Ms: 2, hMs: 0.2 },
  { kQuad: 0.5, t1Ms: 2, t2Ms: 3, highlightSeg: 2, t0Ms: 3, hMs: 0.2 },
  { kQuad: 1, t1Ms: 2, t2Ms: 3, highlightSeg: 2, t0Ms: 3, hMs: 0.2 },
  { kQuad: 1.5, t1Ms: 2, t2Ms: 3, highlightSeg: 2, t0Ms: 3, hMs: 0.2 },
] as const;

export const POWER_RULE_SETS = [
  { aCoef: 2, pow: 3, cOffset: 7, tEval: 2 },
  { aCoef: 4, pow: 3, cOffset: 5, tEval: 2 },
  { aCoef: 5, pow: 3, cOffset: 9, tEval: 2 },
  { aCoef: 2, pow: 3, cOffset: 11, tEval: 3 },
  { aCoef: 3, pow: 4, cOffset: 6, tEval: 2 },
  { aCoef: 2, pow: 4, cOffset: 8, tEval: 2 },
] as const;

export const QUADRATIC_VERTEX_SETS = [
  { aCoef: -2, bCoef: 12, cOffset: 5, tCheck: 1 },
  { aCoef: -3, bCoef: 18, cOffset: 7, tCheck: 1 },
  { aCoef: -4, bCoef: 20, cOffset: 3, tCheck: 1 },
  { aCoef: -2, bCoef: 16, cOffset: 9, tCheck: 1 },
  { aCoef: -5, bCoef: 25, cOffset: 4, tCheck: 1 },
  { aCoef: -3, bCoef: 24, cOffset: 11, tCheck: 2 },
] as const;

export const SINE_RATE_SETS = [
  { amp: 6, omega: 200, tSec: 0.005 },
  { amp: 8, omega: 250, tSec: 0.002 },
  { amp: 10, omega: 300, tSec: 0.002 },
  { amp: 5, omega: 400, tSec: 0.003 },
  { amp: 12, omega: 250, tSec: 0.004 },
  { amp: 4, omega: 500, tSec: 0.001 },
] as const;

export const EXP_RATE_SETS = [
  { v0: 12, tauMs: 4, tEvalMs: 4 },
  { v0: 15, tauMs: 5, tEvalMs: 5 },
  { v0: 16, tauMs: 8, tEvalMs: 4 },
  { v0: 10, tauMs: 2, tEvalMs: 4 },
  { v0: 20, tauMs: 5, tEvalMs: 10 },
  { v0: 18, tauMs: 6, tEvalMs: 3 },
] as const;

export const CAP_PIECEWISE_SETS = [
  { cUf: 100, v0: 2, v1: 10, t1Ms: 4, t2Ms: 7, v3: 2, t3Ms: 11 },
  { cUf: 200, v0: 1, v1: 13, t1Ms: 6, t2Ms: 9, v3: 1, t3Ms: 12 },
  { cUf: 50, v0: 3, v1: 15, t1Ms: 3, t2Ms: 6, v3: 3, t3Ms: 9 },
  { cUf: 250, v0: 2, v1: 14, t1Ms: 4, t2Ms: 8, v3: 2, t3Ms: 12 },
  { cUf: 400, v0: 2, v1: 12, t1Ms: 5, t2Ms: 8, v3: 2, t3Ms: 13 },
  { cUf: 150, v0: 4, v1: 16, t1Ms: 4, t2Ms: 7, v3: 4, t3Ms: 11 },
] as const;

export const IND_RAMP_SINE_SETS = [
  { lMh: 20, i0: 1, i1: 7, t1Ms: 4, i2: 1, t2Ms: 8, iPeak: 2, freqHz: 500 },
  { lMh: 10, i0: 0.5, i1: 3.5, t1Ms: 2, i2: 0.5, t2Ms: 5, iPeak: 3, freqHz: 400 },
  { lMh: 40, i0: 1, i1: 4, t1Ms: 5, i2: 1, t2Ms: 9, iPeak: 1.5, freqHz: 250 },
  { lMh: 25, i0: 2, i1: 8, t1Ms: 5, i2: 2, t2Ms: 10, iPeak: 2, freqHz: 600 },
  { lMh: 50, i0: 1, i1: 7, t1Ms: 4, i2: 1, t2Ms: 8, iPeak: 1.2, freqHz: 300 },
] as const;

export const BOSS_CAP_SETS = [
  { cUf: 100, v0: 2, v1: 14, t1Ms: 4, t2Ms: 7, v2: 2, t3Ms: 10 },
  { cUf: 200, v0: 1, v1: 11, t1Ms: 5, t2Ms: 8, v2: 3, t3Ms: 10 },
  { cUf: 250, v0: 2, v1: 10, t1Ms: 4, t2Ms: 6, v2: 1, t3Ms: 9 },
  { cUf: 50, v0: 4, v1: 16, t1Ms: 3, t2Ms: 6, v2: 1, t3Ms: 8 },
  { cUf: 400, v0: 3, v1: 15, t1Ms: 4, t2Ms: 7, v2: 3, t3Ms: 11 },
] as const;

export const BOSS_IND_SETS = [
  { lMh: 20, i0: 0, i1: 6, t1Ms: 3, i2: 2, t2Ms: 5, t3Ms: 8, iPeak: 2.5, freqHz: 400 },
  { lMh: 15, i0: 1, i1: 7, t1Ms: 3, i2: 1, t2Ms: 6, t3Ms: 9, iPeak: 3, freqHz: 500 },
  { lMh: 25, i0: 0.5, i1: 8.5, t1Ms: 4, i2: 2.5, t2Ms: 6, t3Ms: 9, iPeak: 2, freqHz: 600 },
  { lMh: 30, i0: 1, i1: 5, t1Ms: 2, i2: 0.5, t2Ms: 5, t3Ms: 8, iPeak: 1.5, freqHz: 400 },
  { lMh: 40, i0: 0, i1: 9, t1Ms: 3, i2: 3, t2Ms: 5, t3Ms: 8, iPeak: 2, freqHz: 350 },
] as const;

// --- Lesson 1 problems (From average rate to instantaneous slope) ---

function piecewiseRampSlopeProblem(): Problem {
  return {
    id: "piecewise-ramp-slope",
    title: "Guided: rise over run on a piecewise waveform",
    intro: "A function generator produces the piecewise voltage trace below. Find the voltage step and slope across the highlighted rising ramp.",
    generate: (rng) => ({ ...pick(rng, PIECEWISE_RAMP_SETS) }),
    schematic: (v) => ({
      kind: "slope-wave",
      volts: 0,
      resistors: [],
      slopeWave: {
        points: [
          [0, v.v0!],
          [v.t1Ms!, v.v1!],
          [v.t2Ms!, v.v2!],
          [v.t3Ms!, v.v3!],
        ],
        yLabel: "v (V)",
        highlightSegment: 0,
        partLabel: "Segment 1",
      },
      note: `Piecewise voltage waveform rising from ${v.v0} V to ${v.v1} V over 0 to ${v.t1Ms} ms`,
    }),
    steps: [
      num(
        "dv",
        "On the highlighted ramp from $t = 0$ ms to $t = {t1Ms}$ ms, the signal starts at $v(0) = {v0}$ V and climbs to $v({t1Ms}\\text{ ms}) = {v1}$ V. What is the voltage change $\\Delta v$?",
        "V",
        [
          "Change means ending value minus starting value, not the ending height by itself.",
          "Compute Δv = ending voltage − starting voltage across the highlighted ramp.",
          "Subtract {v0} V from {v1} V.",
        ],
        "$\\Delta v = {v1} - {v0}$ V.",
        "v1 - v0",
        [
          {
            value: "v1",
            message: "{v1} V is the ending level above zero, not the change. Subtract the starting value {v0} V.",
          },
          {
            value: "v0 - v1",
            message: "The sign is flipped—the signal climbs upward, so Δv = ending minus starting is positive.",
          },
          {
            value: "v1 + v0",
            message: "Adding the endpoints doubles up the offset; subtract the start from the end to get the rise.",
          },
        ],
      ),
      num(
        "secant",
        "That rise takes $\\Delta t = {t1Ms}$ ms. What is the average rate of change $\\Delta v / \\Delta t$ on the highlighted segment, in V/s?",
        "",
        [
          "A rate of change compares how much the voltage rose to how many seconds it took.",
          "Average slope = Δv / Δt, converting milliseconds to seconds first.",
          "Divide your Δv from the first step by ({t1Ms} × 10⁻³ s).",
        ],
        "Converting ${t1Ms}\\text{ ms} = {t1Ms}\\times 10^{-3}\\text{ s}$ gives $\\Delta v / \\Delta t = ({v1} - {v0}) / ({t1Ms}\\times 10^{-3})$ V/s.",
        "(v1 - v0) / (t1Ms * 1e-3)",
        [
          {
            value: "(v1 - v0) / t1Ms",
            message: "That gives volts per millisecond. Convert {t1Ms} ms to seconds (× 10⁻³) to get V/s.",
          },
          {
            value: "t1Ms * 1e-3 / (v1 - v0)",
            message: "That fraction is upside down (s/V instead of V/s). Put Δv on top and Δt in the denominator.",
          },
          {
            value: "v1 / (t1Ms * 1e-3)",
            message: "Use the change Δv = {v1} − {v0} V in the numerator, not the endpoint voltage {v1} V alone.",
          },
        ],
      ),
      choice(
        "tangent-concept",
        "Because the highlighted ramp is a straight line from $0$ ms to ${t1Ms}$ ms, how does the instantaneous slope $dv/dt$ right at $t = {tMidMs}$ ms compare to the average slope you just found?",
        [
          { id: "equal", label: "It is identical, because a straight line keeps the same slope at every instant" },
          { id: "zero", label: "It is zero, because an instant has zero time width" },
          { id: "half", label: "It is half as big, because {tMidMs} ms sits partway up the ramp" },
          { id: "growing", label: "It grows larger toward {t1Ms} ms as the voltage gets higher" },
        ],
        "equal",
        [
          "Look at the shape of the highlighted segment—does its steepness bend anywhere between the endpoints?",
          "Along a straight line, any tiny zoom-in window has the exact same rise over run.",
          "Compare the steepness at {tMidMs} ms with the constant steepness across the whole straight segment.",
        ],
        "A straight ramp has constant steepness everywhere inside the interval, so the instantaneous slope at $t = {tMidMs}$ ms matches the secant slope.",
        {
          zero: "Δt approaches zero in the limit, and Δv shrinks in proportion, so the ratio Δv/Δt stays finite and nonzero.",
          half: "Height increases along the ramp, but steepness (rise per second) stays constant across the entire straight line.",
          growing: "A curved parabola gets steeper as it climbs; a straight line segment maintains one constant rate.",
        },
      ),
    ],
  };
}

function secantToTangentCurveProblem(): Problem {
  return {
    id: "secant-to-tangent-curve",
    title: "Your turn: shrinking the window on a curved signal",
    intro: "A curved sensor signal follows $v(t_{\\text{ms}}) = {kQuad}\\,t_{\\text{ms}}^2$ volts (sampled on the plot below). Compare a wide secant slope to a tight window zoomed in around $t = {t0Ms}$ ms.",
    generate: (rng) => {
      const s = pick(rng, CURVE_SECANT_SETS);
      const taMs = Number((s.t0Ms - s.hMs).toFixed(2));
      const tbMs = Number((s.t0Ms + s.hMs).toFixed(2));
      const v1 = Number((s.kQuad * s.t1Ms * s.t1Ms).toFixed(4));
      const v2 = Number((s.kQuad * s.t2Ms * s.t2Ms).toFixed(4));
      const va = Number((s.kQuad * taMs * taMs).toFixed(4));
      const vb = Number((s.kQuad * tbMs * tbMs).toFixed(4));
      const v0AtT0 = Number((s.kQuad * s.t0Ms * s.t0Ms).toFixed(4));
      return {
        kQuad: s.kQuad,
        t1Ms: s.t1Ms,
        t2Ms: s.t2Ms,
        highlightSeg: s.highlightSeg,
        t0Ms: s.t0Ms,
        hMs: s.hMs,
        taMs,
        tbMs,
        v1,
        v2,
        va,
        vb,
        v0AtT0,
      };
    },
    schematic: (v) => ({
      kind: "slope-wave",
      volts: 0,
      resistors: [],
      slopeWave: {
        points: [
          [0, 0],
          [1, Number((v.kQuad! * 1).toFixed(4))],
          [2, Number((v.kQuad! * 4).toFixed(4))],
          [3, Number((v.kQuad! * 9).toFixed(4))],
          [4, Number((v.kQuad! * 16).toFixed(4))],
        ],
        yLabel: "v (V)",
        highlightSegment: v.highlightSeg!,
        partLabel: `Interval [${v.t1Ms}, ${v.t2Ms}] ms`,
      },
      note: `Sampled parabolic curve v(t_ms) = ${v.kQuad} t_ms^2 with secant segment from ${v.t1Ms} ms to ${v.t2Ms} ms highlighted`,
    }),
    steps: [
      num(
        "secant-wide",
        "On the highlighted interval from $t_1 = {t1Ms}$ ms ($v = {v1}$ V) to $t_2 = {t2Ms}$ ms ($v = {v2}$ V), what is the average secant slope in V/s?",
        "",
        [
          "Take the vertical change between the two endpoints and divide by the interval duration in seconds.",
          "secant = (v2 − v1) / (t2 − t1), with Δt converted from ms to s.",
          "Compute ({v2} − {v1}) / (({t2Ms} − {t1Ms}) × 10⁻³).",
        ],
        "Secant slope $= ({v2} - {v1}) / (({t2Ms} - {t1Ms})\\times 10^{-3})$ V/s.",
        "(v2 - v1) / ((t2Ms - t1Ms) * 1e-3)",
        [
          {
            value: "(v2 - v1) / (t2Ms - t1Ms)",
            message: "You divided by milliseconds rather than seconds—multiply by 1000 (or convert Δt to seconds first) for V/s.",
          },
          {
            value: "(v1 - v2) / ((t2Ms - t1Ms) * 1e-3)",
            message: "The curve is climbing, so the slope is positive. Subtract v1 from v2.",
          },
          {
            value: "v2 / (t2Ms * 1e-3)",
            message: "That finds the secant from the origin (0, 0) instead of between {t1Ms} ms and {t2Ms} ms.",
          },
        ],
      ),
      num(
        "secant-zoom",
        "Now shrink the window symmetrically around $t_0 = {t0Ms}$ ms: from $t_a = {taMs}$ ms ($v_a = {va}$ V) to $t_b = {tbMs}$ ms ($v_b = {vb}$ V). What is this zoomed-in slope in V/s?",
        "",
        [
          "Apply the exact same rise-over-run formula to the narrower window between ta and tb.",
          "Slope = (vb − va) / ((tb − ta) × 10⁻³ s).",
          "Divide ({vb} − {va}) by (({tbMs} − {taMs}) × 10⁻³).",
        ],
        "Zoomed slope $= ({vb} - {va}) / (({tbMs} - {taMs})\\times 10^{-3})$ V/s—on a parabola, a symmetric window lands right on the tangent slope at $t_0 = {t0Ms}$ ms.",
        "(vb - va) / ((tbMs - taMs) * 1e-3)",
        [
          {
            value: "(vb - va) / (tbMs - taMs)",
            message: "Remember to convert the window width ({tbMs} − {taMs}) ms to seconds before dividing.",
          },
          {
            value: "v0AtT0 / (t0Ms * 1e-3)",
            message: "Dividing v({t0Ms} ms) by {t0Ms} ms gives the average slope from t = 0, which is only half the tangent slope on a parabola.",
          },
          {
            value: "(vb - va) / (t0Ms * 1e-3)",
            message: "Divide by the narrow window width ({tbMs} − {taMs}) ms, not by the center time {t0Ms} ms.",
          },
          {
            value: "(va - vb) / ((tbMs - taMs) * 1e-3)",
            message: "The curve rises across this window, so keep (vb − va) positive.",
          },
        ],
      ),
    ],
  };
}

// --- Lesson 2 problems (Power rule and parabolic waveforms) ---

function powerRuleEvalProblem(): Problem {
  return {
    id: "power-rule-eval",
    title: "Guided: power rule on a monomial term",
    intro: "Use the power rule to find the symbolic derivative first, then evaluate the slope at a given instant.",
    generate: (rng) => {
      const s = pick(rng, POWER_RULE_SETS);
      return {
        ...s,
        dCoef: s.aCoef * s.pow,
        dPow: s.pow - 1,
      };
    },
    steps: [
      choice(
        "rule-form",
        "For $v(t) = {aCoef} t^{pow} + {cOffset}$, which expression gives the derivative $dv/dt$?",
        [
          { id: "power", label: "dv/dt = {dCoef} t^{dPow}" },
          { id: "no-mult", label: "dv/dt = {aCoef} t^{dPow}" },
          { id: "no-drop", label: "dv/dt = {dCoef} t^{pow}" },
          { id: "keep-const", label: "dv/dt = {dCoef} t^{dPow} + {cOffset}" },
        ],
        "power",
        [
          "Bring the exponent down to multiply the coefficient, drop the power by one, and remember constants have zero slope.",
          "Apply d/dt[a tⁿ] = a·n·tⁿ⁻¹ and d/dt[c] = 0.",
          "Multiply leading factor {aCoef} by exponent {pow}, reduce the exponent by one, and drop the constant offset {cOffset}.",
        ],
        "Multiplying ${aCoef} \\times {pow} = {dCoef}$ and reducing the exponent gives $dv/dt = {dCoef} t^{dPow}$ (the constant ${cOffset}$ differentiates to $0$).",
        {
          "no-mult": "You lowered the exponent, but you also have to bring the original exponent {pow} down as a multiplier.",
          "no-drop": "You brought {pow} down in front, but forgot to subtract 1 from the exponent.",
          "keep-const": "A constant offset +{cOffset} shifts the graph vertically without changing its slope, so its derivative is 0.",
        },
      ),
      num(
        "slope-at-t",
        "Evaluate that instantaneous slope $dv/dt$ at $t = {tEval}$ s, in V/s.",
        "",
        [
          "Plug the given time into the derivative expression you just selected.",
          "Evaluate a · n · tⁿ⁻¹ at t = {tEval} s.",
          "Multiply {dCoef} by {tEval}^{dPow}.",
        ],
        "$dv/dt({tEval}) = {dCoef} \\cdot ({tEval})^{dPow}$ V/s.",
        "aCoef * pow * tEval^(pow - 1)",
        [
          {
            value: "aCoef * tEval^(pow - 1)",
            message: "You forgot to multiply by the exponent {pow} from the power rule.",
          },
          {
            value: "aCoef * pow * tEval^pow",
            message: "The exponent in the derivative drops by one (to {dPow}), not staying at {pow}.",
          },
          {
            value: "aCoef * pow * tEval^(pow - 1) + cOffset",
            message: "The constant {cOffset} disappears when taking the derivative—do not add it back into dv/dt.",
          },
        ],
      ),
    ],
  };
}

function quadraticVertexProblem(): Problem {
  return {
    id: "quadratic-vertex",
    title: "Your turn: finding the peak of a parabolic pulse",
    intro: "A voltage pulse rises and falls along $v(t) = {aCoef} t^2 + {bCoef} t + {cOffset}$ (with $t$ in seconds). Differentiate term by term, then find when the pulse hits its peak.",
    generate: (rng) => ({ ...pick(rng, QUADRATIC_VERTEX_SETS) }),
    steps: [
      num(
        "slope-early",
        "What is the instantaneous slope $dv/dt$ at $t = {tCheck}$ s, in V/s?",
        "",
        [
          "Differentiate each term separately: the quadratic term, the linear term, and the constant.",
          "For a·t² + b·t + c, the slope formula is twice the leading coefficient times t plus the linear coefficient.",
          "Multiply double {aCoef} by {tCheck}, then add {bCoef}.",
        ],
        "$dv/dt = 2({aCoef})t + {bCoef}$. Plugging in $t = {tCheck}$ s gives the slope in V/s.",
        "2 * aCoef * tCheck + bCoef",
        [
          {
            value: "aCoef * tCheck + bCoef",
            message: "Remember the power rule brings down the exponent from t², doubling {aCoef}.",
          },
          {
            value: "2 * aCoef * tCheck + bCoef + cOffset",
            message: "The constant {cOffset} differentiates to zero and drops out of dv/dt.",
          },
          {
            value: "-2 * aCoef * tCheck + bCoef",
            message: "Keep the negative sign on {aCoef} when differentiating the quadratic term.",
          },
        ],
      ),
      num(
        "vertex-time",
        "At what time $t_{\\text{peak}}$ does the pulse reach its peak (where $dv/dt = 0$)?",
        "s",
        [
          "At the peak of a smooth curve, the tangent line goes completely flat.",
          "Set the linear slope expression equal to zero and solve for t.",
          "Compute −{bCoef} divided by double {aCoef}.",
        ],
        "Setting $2({aCoef})t + {bCoef} = 0$ gives $t_{\\text{peak}} = -{bCoef} / (2 \\cdot ({aCoef}))$ s.",
        "-bCoef / (2 * aCoef)",
        [
          {
            value: "-bCoef / aCoef",
            message: "You forgot the factor of 2 from differentiating t²—divide by twice {aCoef}.",
          },
          {
            value: "bCoef / (2 * aCoef)",
            message: "Watch the sign when moving {bCoef} to the other side: the peak occurs at a positive time.",
          },
          {
            value: "-2 * aCoef / bCoef",
            message: "That ratio is inverted—solve 2a·t + b = 0 for t, which puts b in the numerator.",
          },
        ],
      ),
      num(
        "peak-voltage",
        "Using your peak time $t_{\\text{peak}}$, what is the maximum voltage $v(t_{\\text{peak}})$?",
        "V",
        [
          "Substitute your peak time back into the original voltage formula, not into the derivative.",
          "Evaluate v(t) = a·t² + b·t + c at t = t_peak.",
          "Plug t_peak into {aCoef}·t² + {bCoef}·t + {cOffset}.",
        ],
        "Plug $t_{\\text{peak}} = -{bCoef}/(2\\cdot({aCoef}))$ into ${aCoef}t^2 + {bCoef}t + {cOffset}$ to get the crest voltage.",
        "aCoef * (-bCoef / (2 * aCoef))^2 + bCoef * (-bCoef / (2 * aCoef)) + cOffset",
        [
          {
            value: "aCoef * (-bCoef / (2 * aCoef))^2 + bCoef * (-bCoef / (2 * aCoef))",
            message: "Do not drop the constant offset +{cOffset} V when evaluating the original voltage v(t).",
          },
          {
            value: "cOffset",
            message: "{cOffset} V is the starting height at t = 0, before the pulse rises to its peak.",
          },
          {
            value: "-aCoef * (-bCoef / (2 * aCoef))^2 + bCoef * (-bCoef / (2 * aCoef)) + cOffset",
            message: "Keep the negative sign on {aCoef} when squaring t_peak.",
          },
        ],
      ),
    ],
  };
}

// --- Lesson 3 problems (Rates of sine waves and exponentials) ---

function sineWaveDerivativeProblem(): Problem {
  return {
    id: "sine-wave-derivative",
    title: "Guided: slope of a sinusoidal signal",
    intro: "An AC signal oscillates as $v(t) = {amp}\\sin({omega} t)$ V, where ${omega}$ is in rad/s. Find its derivative rule and slopes.",
    generate: (rng) => ({ ...pick(rng, SINE_RATE_SETS) }),
    steps: [
      choice(
        "sine-deriv-rule",
        "Which expression gives the derivative $dv/dt$ of $v(t) = {amp}\\sin({omega} t)$?",
        [
          { id: "chain", label: "{amp} · {omega} · cos({omega} t)" },
          { id: "no-omega", label: "{amp} · cos({omega} t)" },
          { id: "neg-cos", label: "−{amp} · {omega} · cos({omega} t)" },
          { id: "keep-sin", label: "{amp} · {omega} · sin({omega} t)" },
        ],
        "chain",
        [
          "Sine turns into positive cosine, and the chain rule pulls the inner rate out front.",
          "Use d/dt[A sin(ωt)] = A·ω·cos(ωt).",
          "Differentiate the outer sine to cosine and multiply the amplitude {amp} by the angular speed {omega}.",
        ],
        "By the chain rule, $\\frac{d}{dt}[{amp}\\sin({omega} t)] = {amp} \\cdot {omega} \\cos({omega} t)$.",
        {
          "no-omega": "You remembered sin differentiates to cos, but forgot the chain-rule factor {omega}.",
          "neg-cos": "The derivative of sin is +cos (cos differentiates to −sin, not the other way around).",
          "keep-sin": "Differentiating sine switches the function to cosine because slope is zero at the peaks and steepest at the zero-crossings.",
        },
      ),
      num(
        "max-slope-t0",
        "At $t = 0$ s, the sine wave crosses zero heading upward. What is the instantaneous slope $dv/dt$ at $t = 0$ s, in V/s?",
        "",
        [
          "At t = 0, cos(0) equals 1, so the slope hits its maximum possible magnitude.",
          "Plug t = 0 into A·ω·cos(ωt), which leaves A·ω.",
          "Multiply amplitude {amp} V by angular frequency {omega} rad/s.",
        ],
        "Since $\\cos(0) = 1$, $dv/dt(0) = {amp} \\times {omega}$ V/s.",
        "amp * omega",
        [
          {
            value: "amp",
            message: "{amp} V is the peak amplitude. Multiply by ω = {omega} rad/s to get the maximum slope in V/s.",
          },
          {
            value: "0",
            message: "The voltage v(0) is 0 V, but the wave crosses zero at its steepest slope, not flat.",
          },
          {
            value: "-amp * omega",
            message: "The sine wave climbs upward at t = 0, so the slope is positive (+A·ω).",
          },
        ],
      ),
      num(
        "slope-at-t",
        "Now evaluate $dv/dt$ at $t = {tSec}$ s (remember trig inputs are in radians), in V/s.",
        "",
        [
          "Use the cosine derivative formula at t = {tSec} s, making sure your calculator uses radians.",
          "Evaluate A·ω·cos(ω·t) at the given instant.",
          "Multiply {amp} × {omega} × cos({omega} × {tSec}).",
        ],
        "$dv/dt({tSec}) = {amp} \\cdot {omega} \\cos({omega} \\cdot {tSec})$ V/s.",
        "amp * omega * cos(omega * tSec)",
        [
          {
            value: "amp * cos(omega * tSec)",
            message: "You forgot to multiply by the chain-rule factor ω = {omega} rad/s.",
          },
          {
            value: "amp * omega * sin(omega * tSec)",
            message: "That used sin instead of cos—the derivative of sin(ωt) is ω cos(ωt).",
          },
          {
            value: "amp * omega * cos(omega * tSec * pi / 180)",
            message: "The product ω·t is already in radians, not degrees—do not convert it by π/180.",
          },
        ],
      ),
    ],
  };
}

function expDecayDerivativeProblem(): Problem {
  return {
    id: "exp-decay-derivative",
    title: "Your turn: decay rate of an exponential voltage",
    intro: "A capacitor discharges from $V_0 = {v0}$ V with time constant $\\tau = {tauMs}$ ms, following $v(t) = {v0} e^{-t/\\tau}$.",
    generate: (rng) => ({ ...pick(rng, EXP_RATE_SETS) }),
    steps: [
      num(
        "exp-slope-t0",
        "What is the initial rate of change $dv/dt$ right at $t = 0$ s, in V/s? (Include the negative sign.)",
        "",
        [
          "Because the voltage is falling, the slope must be negative; at t = 0 the exponential factor equals one.",
          "Use d/dt[V0 e^(−t/τ)] = −(V0 / τ)·e^(−t/τ), with τ converted to seconds.",
          "Compute −{v0} / ({tauMs} × 10⁻³ s).",
        ],
        "At $t = 0$, $e^0 = 1$, so $dv/dt(0) = -{v0} / ({tauMs}\\times 10^{-3})$ V/s.",
        "-v0 / (tauMs * 1e-3)",
        [
          {
            value: "v0 / (tauMs * 1e-3)",
            message: "The size is right, but the voltage is decaying downward, so dv/dt is negative.",
          },
          {
            value: "-v0 / tauMs",
            message: "Convert τ = {tauMs} ms to seconds (× 10⁻³) before dividing to get V/s.",
          },
          {
            value: "-v0 * (tauMs * 1e-3)",
            message: "Shorter time constants decay faster—divide by τ rather than multiplying by τ.",
          },
        ],
      ),
      num(
        "exp-slope-t",
        "What is the rate of change $dv/dt$ at $t = {tEvalMs}$ ms, in V/s?",
        "",
        [
          "Scale your initial slope from t = 0 by the exponential decay factor at t = {tEvalMs} ms.",
          "Evaluate −(V0 / τ)·e^(−t/τ) using consistent time units in the exponent.",
          "Multiply your initial slope by exp(−{tEvalMs} / {tauMs}).",
        ],
        "At $t = {tEvalMs}\\text{ ms}$, $t/\\tau = {tEvalMs}/{tauMs}$, so $dv/dt = (-{v0} / ({tauMs}\\times 10^{-3}))\\,e^{-{tEvalMs}/{tauMs}}$ V/s.",
        "-(v0 / (tauMs * 1e-3)) * exp(-tEvalMs / tauMs)",
        [
          {
            value: "(v0 / (tauMs * 1e-3)) * exp(-tEvalMs / tauMs)",
            message: "Keep the minus sign: a discharging capacitor continues sloping downward.",
          },
          {
            value: "-(v0 / tauMs) * exp(-tEvalMs / tauMs)",
            message: "Convert τ = {tauMs} ms into seconds in the leading V0/τ factor for V/s.",
          },
          {
            value: "-v0 * exp(-tEvalMs / tauMs)",
            message: "You dropped the 1/τ chain-rule factor out front—without dividing by τ you only have volts, not V/s.",
          },
          {
            value: "v0 * exp(-tEvalMs / tauMs)",
            message: "That is the voltage v(t) itself, not its derivative dv/dt.",
          },
        ],
      ),
    ],
  };
}

// --- Lesson 4 problems (Current in a capacitor, voltage across an inductor) ---

function capacitorPiecewiseRampProblem(): Problem {
  return {
    id: "capacitor-piecewise-ramp",
    title: "Guided: current from a piecewise voltage ramp",
    intro: "The piecewise voltage waveform below drives a ${cUf}\\text{ }\\mu\\text{F}$ capacitor. Find the ramp slope, the charging current, and the plateau current.",
    generate: (rng) => ({ ...pick(rng, CAP_PIECEWISE_SETS) }),
    schematic: (v) => ({
      kind: "slope-wave",
      volts: 0,
      resistors: [],
      slopeWave: {
        points: [
          [0, v.v0!],
          [v.t1Ms!, v.v1!],
          [v.t2Ms!, v.v1!],
          [v.t3Ms!, v.v3!],
        ],
        yLabel: "v (V)",
        highlightSegment: 0,
        partLabel: `C = ${v.cUf} µF`,
      },
      note: `Piecewise voltage waveform driving a ${v.cUf} µF capacitor, rising from ${v.v0} V to ${v.v1} V over 0 to ${v.t1Ms} ms, then holding flat until ${v.t2Ms} ms`,
    }),
    steps: [
      num(
        "dvdt-rise",
        "On the highlighted rising segment from $t = 0$ ms to $t = {t1Ms}$ ms, the capacitor voltage climbs from ${v0}$ V to ${v1}$ V. What is $dv/dt$, in V/s?",
        "",
        [
          "Subtract the starting voltage from the ending voltage, then divide by the duration in seconds.",
          "dv/dt = (v1 − v0) / Δt with Δt in seconds.",
          "Compute ({v1} − {v0}) / ({t1Ms} × 10⁻³).",
        ],
        "$dv/dt = ({v1} - {v0}) / ({t1Ms}\\times 10^{-3})$ V/s.",
        "(v1 - v0) / (t1Ms * 1e-3)",
        [
          {
            value: "(v1 - v0) / t1Ms",
            message: "Convert {t1Ms} ms to seconds (× 10⁻³) so the slope comes out in V/s rather than V/ms.",
          },
          {
            value: "v1 / (t1Ms * 1e-3)",
            message: "Use the voltage change ({v1} − {v0}) V instead of just the final voltage {v1} V.",
          },
          {
            value: "(v0 - v1) / (t1Ms * 1e-3)",
            message: "The voltage rises across the first segment, so dv/dt is positive.",
          },
        ],
      ),
      num(
        "icap-rise",
        "What constant current $i_C = C\\,dv/dt$ flows into the ${cUf}\\text{ }\\mu\\text{F}$ capacitor during that rising segment?",
        "A",
        [
          "Scale the voltage slope you just found by the capacitance in farads (not microfarads).",
          "iC = C · (dv/dt), where 1 µF = 10⁻⁶ F.",
          "Multiply ({cUf} × 10⁻⁶ F) by your dv/dt from the first step.",
        ],
        "$i_C = ({cUf}\\times 10^{-6}) \\cdot (dv/dt)$ A.",
        "(cUf * 1e-6) * ((v1 - v0) / (t1Ms * 1e-3))",
        [
          {
            value: "cUf * ((v1 - v0) / (t1Ms * 1e-3))",
            message: "Convert {cUf} µF to farads (× 10⁻⁶) before multiplying.",
          },
          {
            value: "(cUf * 1e-3) * ((v1 - v0) / (t1Ms * 1e-3))",
            message: "Microfarads are 10⁻⁶ F, not millifarads (10⁻³ F).",
          },
          {
            value: "((v1 - v0) / (t1Ms * 1e-3)) / (cUf * 1e-6)",
            message: "Current is C times dv/dt, not dv/dt divided by C.",
          },
        ],
      ),
      num(
        "icap-flat",
        "From $t = {t1Ms}$ ms to $t = {t2Ms}$ ms, the waveform holds steady at ${v1}$ V. What capacitor current flows during that flat plateau?",
        "A",
        [
          "Current depends on how fast the voltage is changing, not on how high the voltage sits.",
          "Along a horizontal plateau, dv/dt vanishes, so iC = C · dv/dt drops immediately.",
          "Multiply capacitance by the flat-segment slope between equal endpoints {v1} V and {v1} V.",
        ],
        "A steady voltage has $dv/dt = 0\\text{ V/s}$, so $i_C = C \\cdot 0 = 0\\text{ A}$.",
        "0",
        [
          {
            value: "(cUf * 1e-6) * v1",
            message: "C·V is the stored charge in coulombs, not current. Steady voltage means zero slope and zero current.",
          },
          {
            value: "(cUf * 1e-6) * (v1 / ((t2Ms - t1Ms) * 1e-3))",
            message: "Voltage stays constant at {v1} V, so Δv = {v1} − {v1} = 0—do not divide {v1} V by the plateau width.",
          },
          {
            value: "(cUf * 1e-6) * ((v1 - v0) / (t1Ms * 1e-3))",
            message: "That was the current during the rising ramp; once the voltage stops changing, capacitor current stops too.",
          },
        ],
      ),
    ],
  };
}

function inductorRampAndSineProblem(): Problem {
  return {
    id: "inductor-ramp-and-sine",
    title: "Your turn: inductor voltage on a ramp, then a sine wave",
    intro: "A ${lMh}\\text{ mH}$ inductor carries the piecewise current trace below, then switches to a sinusoidal test current.",
    generate: (rng) => ({ ...pick(rng, IND_RAMP_SINE_SETS) }),
    schematic: (v) => ({
      kind: "slope-wave",
      volts: 0,
      resistors: [],
      slopeWave: {
        points: [
          [0, v.i0!],
          [v.t1Ms!, v.i1!],
          [v.t2Ms!, v.i2!],
        ],
        yLabel: "i (A)",
        highlightSegment: 0,
        partLabel: `L = ${v.lMh} mH`,
      },
      note: `Piecewise current waveform through a ${v.lMh} mH inductor rising from ${v.i0} A to ${v.i1} A over 0 to ${v.t1Ms} ms`,
    }),
    steps: [
      num(
        "vl-ramp",
        "On the highlighted rising ramp from $0$ ms to ${t1Ms}$ ms, current climbs from ${i0}$ A to ${i1}$ A. What voltage $v_L = L\\,di/dt$ appears across the ${lMh}$ mH inductor?",
        "V",
        [
          "Find the current slope di/dt in amps per second, then scale by inductance in henries.",
          "vL = L · (Δi / Δt), converting mH to H and ms to s.",
          "Compute ({lMh} × 10⁻³ H) × ({i1} − {i0}) / ({t1Ms} × 10⁻³ s).",
        ],
        "$v_L = ({lMh}\\times 10^{-3}) \\cdot (({i1} - {i0}) / ({t1Ms}\\times 10^{-3}))$ V.",
        "(lMh * 1e-3) * ((i1 - i0) / (t1Ms * 1e-3))",
        [
          {
            value: "(lMh * 1e-3) * (i1 - i0)",
            message: "You multiplied L by the current step Δi instead of the slope Δi / Δt.",
          },
          {
            value: "(lMh * 1e-3) * ((i1 - i0) / t1Ms)",
            message: "Convert {t1Ms} ms to seconds (× 10⁻³) so both milli prefixes match base units.",
          },
          {
            value: "((i1 - i0) / (t1Ms * 1e-3)) / (lMh * 1e-3)",
            message: "Inductor voltage multiplies L by di/dt rather than dividing.",
          },
          {
            value: "lMh * ((i1 - i0) / (t1Ms * 1e-3))",
            message: "Convert {lMh} mH to henries (× 10⁻³) before multiplying by di/dt.",
          },
        ],
      ),
      num(
        "vl-sine-peak",
        "Now drive that same ${lMh}$ mH inductor with a sinusoidal current $i(t) = {iPeak}\\sin(2\\pi f t)$ at $f = {freqHz}$ Hz. What is the peak voltage amplitude across the inductor?",
        "V",
        [
          "Differentiate the sine wave first to find its peak current slope, then multiply by L.",
          "For i(t) = Ipeak sin(2πft), peak di/dt is 2πf · Ipeak, so Vpeak = L · 2πf · Ipeak.",
          "Multiply ({lMh} × 10⁻³ H) × 2π × {freqHz} Hz × {iPeak} A.",
        ],
        "$\\omega = 2\\pi({freqHz})$, so $V_{L,\\text{peak}} = ({lMh}\\times 10^{-3}) \\cdot 2\\pi({freqHz}) \\cdot {iPeak}$ V.",
        "(lMh * 1e-3) * iPeak * 2 * pi * freqHz",
        [
          {
            value: "(lMh * 1e-3) * iPeak * freqHz",
            message: "Frequency in Hz must be converted to angular frequency ω = 2πf before differentiating sin(2πft).",
          },
          {
            value: "(lMh * 1e-3) * iPeak",
            message: "The chain rule pulls 2πf out of the sine derivative—do not forget the frequency factor.",
          },
          {
            value: "lMh * iPeak * 2 * pi * freqHz",
            message: "Convert {lMh} mH to henries (× 10⁻³) before multiplying.",
          },
        ],
      ),
    ],
  };
}

// --- Lesson 5 (Boss: the piecewise waveform driver) ---

function bossPiecewiseCapProblem(): Problem {
  return {
    id: "boss-piecewise-cap",
    title: "Boss part 1: piecewise voltage ramp driving a capacitor",
    intro: "A multi-segment voltage waveform feeds a ${cUf}\\text{ }\\mu\\text{F}$ capacitor across rising, flat, and falling intervals.",
    generate: (rng) => ({ ...pick(rng, BOSS_CAP_SETS) }),
    schematic: (v) => ({
      kind: "slope-wave",
      volts: 0,
      resistors: [],
      slopeWave: {
        points: [
          [0, v.v0!],
          [v.t1Ms!, v.v1!],
          [v.t2Ms!, v.v1!],
          [v.t3Ms!, v.v2!],
        ],
        yLabel: "v (V)",
        highlightSegment: 0,
        partLabel: `C = ${v.cUf} µF`,
      },
      note: `Piecewise driver voltage feeding a ${v.cUf} µF capacitor across 0–${v.t1Ms} ms (rise), ${v.t1Ms}–${v.t2Ms} ms (flat), and ${v.t2Ms}–${v.t3Ms} ms (fall)`,
    }),
    steps: [
      num(
        "slope-seg1",
        "On Segment 1 ($t = 0$ ms to $t = {t1Ms}$ ms), voltage rises from ${v0}$ V to ${v1}$ V. What is the slope $dv/dt$ on Segment 1, in V/s?",
        "",
        [
          "Take the change in voltage over Segment 1 and divide by the elapsed time in seconds.",
          "dv/dt = (v1 − v0) / (Δt in s).",
          "Compute ({v1} − {v0}) / ({t1Ms} × 10⁻³).",
        ],
        "$dv/dt = ({v1} - {v0}) / ({t1Ms}\\times 10^{-3})$ V/s.",
        "(v1 - v0) / (t1Ms * 1e-3)",
        [
          {
            value: "(v1 - v0) / t1Ms",
            message: "Convert {t1Ms} ms to seconds (× 10⁻³) to report the slope in V/s.",
          },
          {
            value: "v1 / (t1Ms * 1e-3)",
            message: "Subtract the starting voltage {v0} V from {v1} V to get the voltage rise Δv.",
          },
          {
            value: "(v0 - v1) / (t1Ms * 1e-3)",
            message: "Segment 1 slopes upward from {v0} V to {v1} V, so the slope is positive.",
          },
        ],
      ),
      num(
        "cap-current-seg1",
        "That waveform feeds a ${cUf}\\text{ }\\mu\\text{F}$ capacitor. What current $i_C$ flows during Segment 1?",
        "A",
        [
          "Multiply the capacitance in farads by the Segment 1 voltage slope you just found.",
          "iC = C · dv/dt with 1 µF = 10⁻⁶ F.",
          "Multiply ({cUf} × 10⁻⁶ F) by your slope from the first step.",
        ],
        "$i_C = ({cUf}\\times 10^{-6}) \\cdot (dv/dt)$ A.",
        "(cUf * 1e-6) * ((v1 - v0) / (t1Ms * 1e-3))",
        [
          {
            value: "cUf * ((v1 - v0) / (t1Ms * 1e-3))",
            message: "Convert {cUf} µF to farads (× 10⁻⁶) before multiplying.",
          },
          {
            value: "(cUf * 1e-3) * ((v1 - v0) / (t1Ms * 1e-3))",
            message: "Microfarads are 10⁻⁶ F, not millifarads (10⁻³ F).",
          },
          {
            value: "((v1 - v0) / (t1Ms * 1e-3)) / (cUf * 1e-6)",
            message: "Multiply C by dv/dt rather than dividing.",
          },
        ],
      ),
      num(
        "cap-current-seg3",
        "After holding flat at ${v1}$ V until $t = {t2Ms}$ ms, the waveform drops linearly from ${v1}$ V at $t = {t2Ms}$ ms down to ${v2}$ V at $t = {t3Ms}$ ms. What signed current $i_C$ flows during that falling segment? (Include the negative sign.)",
        "A",
        [
          "Find the slope of the falling segment using only the falling interval's width, then multiply by C.",
          "iC = C · (v_end − v_start) / (t_end − t_start), converting ms to s and µF to F.",
          "Compute ({cUf} × 10⁻⁶) × ({v2} − {v1}) / (({t3Ms} − {t2Ms}) × 10⁻³).",
        ],
        "The falling segment lasts $({t3Ms} - {t2Ms})\\text{ ms}$ with $\\Delta v = {v2} - {v1}\\text{ V}$, giving a negative current $i_C = C\\,\\Delta v / \\Delta t$.",
        "(cUf * 1e-6) * ((v2 - v1) / ((t3Ms - t2Ms) * 1e-3))",
        [
          {
            value: "-(cUf * 1e-6) * ((v2 - v1) / ((t3Ms - t2Ms) * 1e-3))",
            message: "The voltage is falling from {v1} V down to {v2} V, so dv/dt and capacitor current are negative.",
          },
          {
            value: "(cUf * 1e-6) * ((v2 - v1) / (t3Ms * 1e-3))",
            message: "Divide by the falling interval duration ({t3Ms} − {t2Ms}) ms, not the total clock time {t3Ms} ms.",
          },
          {
            value: "(cUf * 1e-6) * ((v2 - v1) / (t3Ms - t2Ms))",
            message: "Convert the interval width ({t3Ms} − {t2Ms}) ms into seconds (× 10⁻³).",
          },
        ],
      ),
    ],
  };
}

function bossPiecewiseInductorProblem(): Problem {
  return {
    id: "boss-piecewise-inductor",
    title: "Boss part 2: current ramp and sine drive on an inductor",
    intro: "Second stage on the bench: a ${lMh}\\text{ mH}$ inductor carries the piecewise current waveform below, then switches to a sine wave.",
    generate: (rng) => ({ ...pick(rng, BOSS_IND_SETS) }),
    schematic: (v) => ({
      kind: "slope-wave",
      volts: 0,
      resistors: [],
      slopeWave: {
        points: [
          [0, v.i0!],
          [v.t1Ms!, v.i1!],
          [v.t2Ms!, v.i2!],
          [v.t3Ms!, v.i2!],
        ],
        yLabel: "i (A)",
        highlightSegment: 1,
        partLabel: `L = ${v.lMh} mH`,
      },
      note: `Piecewise current waveform through a ${v.lMh} mH inductor with highlighted Segment 2 falling from ${v.i1} A at ${v.t1Ms} ms to ${v.i2} A at ${v.t2Ms} ms`,
    }),
    steps: [
      num(
        "slope-seg2",
        "On the highlighted middle segment from $t = {t1Ms}$ ms to $t = {t2Ms}$ ms, current falls from ${i1}$ A to ${i2}$ A. What is the slope $di/dt$, in A/s? (Watch the sign.)",
        "",
        [
          "Take ending current minus starting current over just this segment's duration in seconds.",
          "di/dt = (i2 − i1) / ((t2 − t1) in s).",
          "Compute ({i2} − {i1}) / (({t2Ms} − {t1Ms}) × 10⁻³).",
        ],
        "$di/dt = ({i2} - {i1}) / (({t2Ms} - {t1Ms})\\times 10^{-3})$ A/s.",
        "(i2 - i1) / ((t2Ms - t1Ms) * 1e-3)",
        [
          {
            value: "-(i2 - i1) / ((t2Ms - t1Ms) * 1e-3)",
            message: "Current drops from {i1} A to {i2} A on this segment, so di/dt is negative.",
          },
          {
            value: "(i2 - i1) / (t2Ms * 1e-3)",
            message: "Use the segment duration ({t2Ms} − {t1Ms}) ms, not the endpoint timestamp {t2Ms} ms.",
          },
          {
            value: "(i2 - i1) / (t2Ms - t1Ms)",
            message: "Convert ({t2Ms} − {t1Ms}) ms to seconds (× 10⁻³) for A/s.",
          },
        ],
      ),
      num(
        "inductor-v-seg2",
        "What signed voltage $v_L = L\\,di/dt$ appears across the ${lMh}$ mH inductor during that highlighted segment?",
        "V",
        [
          "Scale the current slope from the previous step by inductance L in henries.",
          "vL = L · di/dt with 1 mH = 10⁻³ H.",
          "Multiply ({lMh} × 10⁻³ H) by your di/dt from the previous step.",
        ],
        "$v_L = ({lMh}\\times 10^{-3}) \\cdot (di/dt)$ V.",
        "(lMh * 1e-3) * ((i2 - i1) / ((t2Ms - t1Ms) * 1e-3))",
        [
          {
            value: "-(lMh * 1e-3) * ((i2 - i1) / ((t2Ms - t1Ms) * 1e-3))",
            message: "Keep the negative sign from di/dt: falling current induces a negative inductor voltage.",
          },
          {
            value: "((i2 - i1) / ((t2Ms - t1Ms) * 1e-3)) / (lMh * 1e-3)",
            message: "Multiply L by di/dt rather than dividing.",
          },
          {
            value: "(lMh * 1e-3) * (i2 - i1)",
            message: "Multiply L by the rate di/dt (in A/s), not by Δi alone.",
          },
        ],
      ),
      num(
        "inductor-peak-sine",
        "Finally, switch the driver to a sine current $i(t) = {iPeak}\\sin(2\\pi f t)$ with $I_{\\text{peak}} = {iPeak}$ A and $f = {freqHz}$ Hz into the same ${lMh}$ mH inductor. What is the peak voltage magnitude across the inductor?",
        "V",
        [
          "Differentiate the sine wave to get the maximum di/dt, then multiply by L in henries.",
          "Peak inductor voltage for a sine current is Vpeak = L · 2πf · Ipeak.",
          "Multiply ({lMh} × 10⁻³ H) × 2π × {freqHz} Hz × {iPeak} A.",
        ],
        "$V_{L,\\text{peak}} = ({lMh}\\times 10^{-3}) \\cdot 2\\pi({freqHz}) \\cdot {iPeak}$ V.",
        "(lMh * 1e-3) * iPeak * 2 * pi * freqHz",
        [
          {
            value: "(lMh * 1e-3) * iPeak * freqHz",
            message: "Multiply by angular frequency ω = 2πf, not just f in hertz.",
          },
          {
            value: "(lMh * 1e-3) * iPeak",
            message: "Do not drop the 2πf factor from differentiating sin(2πft).",
          },
          {
            value: "lMh * iPeak * 2 * pi * freqHz",
            message: "Convert {lMh} mH to henries (× 10⁻³) before multiplying.",
          },
        ],
      ),
    ],
  };
}
