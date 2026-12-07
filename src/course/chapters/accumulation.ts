import type { Rng } from "../../lib/rng";
import type { Chapter, ChoiceStep, NumStep, Problem } from "../types";

export const ACCUMULATION_FOOTER =
  "Voltage Academy is a practice companion to your college coursework, not a replacement for it.";

/** Extra XP when the boss lesson is cleared. Paid once, through the existing award key. */
export const ACCUMULATION_BOSS_BONUS = 48;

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

// --- Curated parameter sets (verified over all seeds for clean units and zero mistake collisions) ---

export const TRAPEZOID_PULSE_SETS = [
  { tRamp: 0.2, tHold: 0.3, tFall: 0.1, tTotal: 0.6, iPeak: 0.4 },
  { tRamp: 0.1, tHold: 0.4, tFall: 0.2, tTotal: 0.7, iPeak: 0.6 },
  { tRamp: 0.3, tHold: 0.2, tFall: 0.1, tTotal: 0.6, iPeak: 0.5 },
  { tRamp: 0.2, tHold: 0.5, tFall: 0.2, tTotal: 0.9, iPeak: 0.8 },
  { tRamp: 0.15, tHold: 0.35, tFall: 0.1, tTotal: 0.6, iPeak: 0.6 },
  { tRamp: 0.25, tHold: 0.4, tFall: 0.15, tTotal: 0.8, iPeak: 0.4 },
] as const;

export const TWO_SEG_PULSE_SETS = [
  { i0: 0.2, i1: 0.6, i2: 0.2, t1: 0.2, dt2: 0.4, t2: 0.6 },
  { i0: 0.1, i1: 0.5, i2: 0.3, t1: 0.3, dt2: 0.3, t2: 0.6 },
  { i0: 0.2, i1: 0.8, i2: 0.4, t1: 0.2, dt2: 0.3, t2: 0.5 },
  { i0: 0.3, i1: 0.9, i2: 0.1, t1: 0.25, dt2: 0.35, t2: 0.6 },
  { i0: 0.1, i1: 0.7, i2: 0.2, t1: 0.2, dt2: 0.4, t2: 0.6 },
  { i0: 0.2, i1: 0.6, i2: 0.4, t1: 0.4, dt2: 0.2, t2: 0.6 },
] as const;

export const POWER_ANTIDERIV_SETS = [
  { coefA: 0.06, expN: 2, tEnd: 2 },
  { coefA: 0.08, expN: 3, tEnd: 2 },
  { coefA: 0.09, expN: 2, tEnd: 2 },
  { coefA: 0.12, expN: 2, tEnd: 1.5 },
  { coefA: 0.04, expN: 3, tEnd: 2.5 },
  { coefA: 0.15, expN: 2, tEnd: 2 },
] as const;

export const FTC_WINDOW_SETS = [
  { coefA: 0.03, expN: 2, t1: 1, t2: 3, dt: 2 },
  { coefA: 0.06, expN: 2, t1: 1, t2: 2.5, dt: 1.5 },
  { coefA: 0.03, expN: 2, t1: 1.5, t2: 3, dt: 1.5 },
  { coefA: 0.015, expN: 2, t1: 1.5, t2: 3.5, dt: 2 },
  { coefA: 0.045, expN: 2, t1: 1.2, t2: 2.8, dt: 1.6 },
  { coefA: 0.06, expN: 2, t1: 1.2, t2: 2.5, dt: 1.3 },
] as const;

export const DECAY_TIME_SETS = [
  { vZero: 12, vTarget: 3, tauS: 0.8 },
  { vZero: 16, vTarget: 2, tauS: 1.2 },
  { vZero: 15, vTarget: 3, tauS: 0.6 },
  { vZero: 20, vTarget: 4, tauS: 1.5 },
  { vZero: 18, vTarget: 3, tauS: 0.9 },
  { vZero: 10, vTarget: 2, tauS: 2.0 },
] as const;

export const EXP_PULSE_SETS = [
  { iZero: 0.4, tauS: 0.25, tEnd: 0.5 },
  { iZero: 0.6, tauS: 0.2, tEnd: 0.3 },
  { iZero: 0.5, tauS: 0.4, tEnd: 0.6 },
  { iZero: 0.8, tauS: 0.25, tEnd: 0.4 },
  { iZero: 0.5, tauS: 0.3, tEnd: 0.5 },
  { iZero: 0.9, tauS: 0.2, tEnd: 0.35 },
] as const;

export const CAP_ENERGY_SETS = [
  { cMf: 12, iPeak: 1.8, tPulse: 0.2 },
  { cMf: 20, iPeak: 1.6, tPulse: 0.35 },
  { cMf: 25, iPeak: 2.4, tPulse: 0.3 },
  { cMf: 40, iPeak: 2.4, tPulse: 0.5 },
  { cMf: 50, iPeak: 3.0, tPulse: 0.4 },
  { cMf: 15, iPeak: 1.6, tPulse: 0.3 },
] as const;

export const INDUCTOR_FLUX_SETS = [
  { lMh: 40, vStart: 6, vEnd: 10, tMs: 40 },
  { lMh: 50, vStart: 5, vEnd: 15, tMs: 40 },
  { lMh: 25, vStart: 4, vEnd: 12, tMs: 30 },
  { lMh: 60, vStart: 8, vEnd: 16, tMs: 40 },
  { lMh: 80, vStart: 10, vEnd: 14, tMs: 50 },
  { lMh: 30, vStart: 6, vEnd: 12, tMs: 35 },
] as const;

export const BOSS_BUDGET_SETS = [
  { t1: 0.1, tHold: 0.2, t2: 0.3, iPeak: 1.2, tauS: 0.2, tTail: 0.3, cMf: 20, iTarget: 0.3 },
  { t1: 0.15, tHold: 0.25, t2: 0.4, iPeak: 1.0, tauS: 0.25, tTail: 0.5, cMf: 25, iTarget: 0.2 },
  { t1: 0.1, tHold: 0.25, t2: 0.35, iPeak: 1.6, tauS: 0.15, tTail: 0.3, cMf: 30, iTarget: 0.4 },
  { t1: 0.2, tHold: 0.15, t2: 0.35, iPeak: 1.5, tauS: 0.2, tTail: 0.4, cMf: 40, iTarget: 0.3 },
  { t1: 0.12, tHold: 0.18, t2: 0.3, iPeak: 1.2, tauS: 0.25, tTail: 0.45, cMf: 35, iTarget: 0.24 },
  { t1: 0.1, tHold: 0.2, t2: 0.3, iPeak: 1.4, tauS: 0.2, tTail: 0.35, cMf: 25, iTarget: 0.28 },
] as const;

/**
 * Chapter 17: Accumulation, e and ln.
 * Integrals as area under a rate curve, reversing the power rule & FTC net change,
 * e^x and ln(x) for exponential decay, Q = ∫i dt, capacitor/inductor energy,
 * and a pulse-charging budget boss.
 */
export const accumulationChapter: Chapter = {
  id: "accumulation",
  number: 17,
  title: "Accumulation, e and ln",
  blurb: "Integrals turn a changing rate curve into a total, while eˣ and ln track exponential decay and stored energy.",
  college: "Intro integrals, exponential growth and decay, and stored energy",
  topics: ["Area under a curve", "Antiderivatives & FTC", "e^x and ln(x)", "Charge Q = ∫i dt & energy"],
  art: "acc-area",
  badge: "Area Builder",
  lessons: [
    {
      id: "area-is-total",
      title: "Accumulation is area under the rate curve",
      minutes: 14,
      summary: "When current changes over time, total charge is the geometric area under i(t), not just a single I × t rectangle.",
      kind: "play",
      blocks: [
        { type: "art", art: "acc-area" },
        {
          type: "p",
          text: "In DC circuits you wrote $Q = I\\cdot t$ because the current held completely flat. On a plot of rate versus time, $I\\cdot t$ is simply the area of a rectangle: height $I$ times width $t$. The moment a pulse ramps up, pauses, and tapers back down, a single rectangle stops telling the truth.",
        },
        {
          type: "p",
          text: "Picture slicing time into razor-thin vertical strips of width $\\Delta t$. Across one thin strip, the current barely changes, so that sliver adds $\\Delta Q \\approx i(t)\\,\\Delta t$ coulombs. Summing all the strips from $t_0$ to $t_1$ turns into the definite integral, which is just the exact signed area trapped between the rate curve $i(t)$ and the time axis:",
        },
        {
          type: "math",
          tex: "Q = \\int_{t_0}^{t_1} i(t)\\,dt",
        },
        {
          type: "p",
          text: "When a current pulse is piecewise-linear—built from straight ramps and flat shelves—you do not even need advanced formulas yet. Break the region into triangles and trapezoids and add their areas directly:",
        },
        {
          type: "math",
          tex: "\\text{Trapezoid area} = \\frac{y_1 + y_2}{2}\\,\\Delta t",
        },
        {
          type: "p",
          text: "Worked check: a current pulse ramps linearly from $0\\text{ A}$ to $0.4\\text{ A}$ over $0.2\\text{ s}$, holds steady at $0.4\\text{ A}$ for $0.3\\text{ s}$, and falls back to $0\\text{ A}$ in $0.1\\text{ s}$. The rising triangle covers $\\tfrac{1}{2}(0.2)(0.4) = 0.04\\text{ C}$, the flat plateau covers $(0.3)(0.4) = 0.12\\text{ C}$, and the falling triangle covers $\\tfrac{1}{2}(0.1)(0.4) = 0.02\\text{ C}$. Adding the three areas gives $Q = 0.18\\text{ C}$ ($180\\text{ mC}$).",
        },
        {
          type: "callout",
          title: "Multiply the axis units to verify the integral",
          text: "Vertical amps (coulombs per second) times horizontal seconds leaves coulombs. Whenever you multiply the two axis units on a rate graph, you find what the area means.",
        },
        {
          type: "callout",
          title: "Before you start",
          text: ACCUMULATION_FOOTER,
        },
      ],
      problems: [trapezoidPulseProblem(), twoSegPulseProblem()],
    },
    {
      id: "antiderivatives-ftc",
      title: "Antiderivatives and net change",
      minutes: 15,
      summary: "Reverse the power rule to find an antiderivative F(t), then subtract F(b) − F(a) for exact net accumulation.",
      kind: "play",
      blocks: [
        { type: "art", art: "acc-ftc" },
        {
          type: "p",
          text: "Smoothly curved rates like $i(t) = a t^2$ do not have straight edges, so triangles and trapezoids only approximate the area. Instead of chopping the graph into hundreds of strips, run the derivative rule from Chapter 16 in reverse.",
        },
        {
          type: "p",
          text: "Because differentiating $t^{n+1}$ multiplies by $n + 1$ and drops the power to $n$, dividing by $n + 1$ undoes differentiation cleanly for any $n \\neq -1$. Adding any constant $C$ gives a family of antiderivatives $F(t)$ whose slope matches the original rate curve everywhere:",
        },
        {
          type: "math",
          tex: "\\int a\\,t^n\\,dt = \\frac{a}{n + 1}\\,t^{n+1} + C \\qquad (n \\neq -1)",
        },
        {
          type: "p",
          text: "The Fundamental Theorem of Calculus connects that antiderivative directly to area: the definite integral from $t = a$ to $t = b$ equals the net change in $F(t)$ across the window, and the arbitrary constant $C$ cancels out when you subtract:",
        },
        {
          type: "math",
          tex: "\\int_a^b f(t)\\,dt = F(b) - F(a)",
        },
        {
          type: "p",
          text: "Worked check: suppose a pulsed driver ramps current quadratically as $i(t) = 0.06\\,t^2\\text{ A}$ between $t = 1\\text{ s}$ and $t = 2\\text{ s}$. Reversing the power rule gives $Q(t) = \\frac{0.06}{3} t^3 = 0.02\\,t^3$. Evaluating $Q(2) - Q(1) = 0.02(8) - 0.02(1) = 0.16 - 0.02 = 0.14\\text{ C}$ ($140\\text{ mC}$).",
        },
        {
          type: "callout",
          title: "Average value from net change",
          text: "Once you know the exact area Q over an interval from a to b, dividing Q by the width (b − a) gives the constant average current that would deliver that exact same charge.",
        },
      ],
      problems: [powerAntiderivProblem(), ftcWindowProblem()],
    },
    {
      id: "exp-and-ln",
      title: "e^x, ln(x), and exponential decay",
      minutes: 16,
      summary: "Use natural logs to solve decay times and half-life, then integrate decaying current pulses.",
      kind: "play",
      blocks: [
        { type: "art", art: "acc-exp-ln" },
        {
          type: "p",
          text: "Chapter 8 introduced $v(t) = V_0 e^{-t/\\tau}$ for discharging capacitors. The special base $e \\approx 2.71828$ is the one exponential curve whose slope at every height equals its own height. Because $\\frac{d}{dt}(e^{-t/\\tau}) = -\\frac{1}{\\tau}e^{-t/\\tau}$, reversing the derivative puts $-\\tau$ out front when you integrate.",
        },
        {
          type: "p",
          text: "To solve $V_0 e^{-t/\\tau} = V_{\\text{target}}$ for time $t$, isolate the exponential and take the natural logarithm $\\ln$, which cancels $e^{(\\cdot)}$ cleanly because $\\ln(e^u) = u$. Setting $V_{\\text{target}} = V_0 / 2$ gives the half-life $t_{1/2}$:",
        },
        {
          type: "math",
          tex: "t = -\\tau\\ln\\!\\left(\\frac{V_{\\text{target}}}{V_0}\\right) = \\tau\\ln\\!\\left(\\frac{V_0}{V_{\\text{target}}}\\right), \\qquad t_{1/2} = \\tau\\ln 2 \\approx 0.693\\,\\tau",
        },
        {
          type: "p",
          text: "To find the total charge moved by a decaying current $i(t) = I_0 e^{-t/\\tau}$ from $t = 0$ to cutoff time $T$, evaluate the antiderivative $-I_0\\tau e^{-t/\\tau}$ at the endpoints. As $T \\to \\infty$, the decaying term vanishes, revealing that the entire infinite tail holds exactly $I_0\\tau$ coulombs:",
        },
        {
          type: "math",
          tex: "Q(T) = \\int_0^T I_0 e^{-t/\\tau}\\,dt = I_0\\tau\\left(1 - e^{-T/\\tau}\\right), \\qquad Q_\\infty = I_0\\tau",
        },
        {
          type: "p",
          text: "Worked check: a pulse starts at $I_0 = 0.5\\text{ A}$ with $\\tau = 0.2\\text{ s}$. Its full infinite-tail budget is $Q_\\infty = (0.5)(0.2) = 0.1\\text{ C}$. By one half-life $t_{1/2} = 0.2\\ln 2 \\approx 0.1386\\text{ s}$, current has dropped to $0.25\\text{ A}$ and $Q = 0.1(1 - 0.5) = 0.05\\text{ C}$—half of the infinite budget.",
        },
        {
          type: "callout",
          title: "Natural log vs base-10 log",
          text: "Engineering formulas with e^(-t/τ) always invert with ln (base e, where ln(e) = 1), not log10. Using base-10 log underpredicts decay time by a factor of ln(10) ≈ 2.303.",
        },
      ],
      problems: [decayTargetTimeProblem(), expPulseIntegralProblem()],
    },
    {
      id: "charge-and-energy",
      title: "From accumulated charge to stored energy",
      minutes: 16,
      summary: "Integrate i = C dv/dt and v = L di/dt to track ΔV and Δi, then derive U = ½CV² as an area.",
      kind: "play",
      blocks: [
        { type: "art", art: "acc-energy" },
        {
          type: "p",
          text: "Energy-storage parts turn derivatives into integrals as soon as you read them backward. Since a capacitor obeys $i(t) = C\\,dv/dt$ and an inductor obeys $v(t) = L\\,di/dt$, integrating each rate equation tells you how far voltage or current moves over a pulse:",
        },
        {
          type: "math",
          tex: "\\Delta V = \\frac{1}{C}\\int_{t_0}^{t_1} i(t)\\,dt = \\frac{\\Delta Q}{C}, \\qquad \\Delta i = \\frac{1}{L}\\int_{t_0}^{t_1} v(t)\\,dt = \\frac{\\Delta\\lambda}{L}",
        },
        {
          type: "p",
          text: "That same integral picture explains why stored energy carries a factor of $\\tfrac{1}{2}$. Pushing a tiny charge $dq$ onto a capacitor at voltage $v(q) = q/C$ adds energy $dU = v(q)\\,dq$. As charge climbs from $0$ to $Q$, the voltage graph is a straight triangle from $0$ up to $V = Q/C$, whose area is half of base times height:",
        },
        {
          type: "math",
          tex: "U_C = \\int_0^Q \\frac{q}{C}\\,dq = \\frac{1}{2}Q V = \\frac{1}{2}C V^2, \\qquad U_L = \\int_0^I L\\,i\\,di = \\frac{1}{2}L I^2",
        },
        {
          type: "p",
          text: "Worked check: a $40\\text{ mF}$ capacitor starts at $0\\text{ V}$ and receives $Q = 0.4\\text{ C}$. Its voltage rises by $\\Delta V = 0.4 / 0.04 = 10\\text{ V}$, storing $U_C = \\tfrac{1}{2}(0.04)(10^2) = 2\\text{ J}$. Across a $50\\text{ mH}$ inductor, a $6\\text{ V}$ pulse lasting $20\\text{ ms}$ creates flux linkage $\\Delta\\lambda = 0.12\\text{ Wb}$, raising current by $\\Delta i = 0.12 / 0.05 = 2.4\\text{ A}$.",
        },
        {
          type: "callout",
          title: "Watch the prefix conversion before squaring",
          text: "Convert millifarads (10^-3 F) and millihenries (10^-3 H) into plain farads and henries before dividing charge or flux linkage, and before computing stored energy in joules.",
        },
      ],
      problems: [capDeltaVEnergyProblem(), inductorFluxProblem()],
    },
    {
      id: "boss-pulse-budget",
      title: "Boss: the pulse-charging budget",
      minutes: 18,
      summary: "Integrate a ramp-hold pulse plus its exponential tail, compute capacitor ΔV and stored energy, and solve decay time.",
      kind: "play",
      boss: true,
      blocks: [
        { type: "art", art: "acc-boss" },
        {
          type: "p",
          text: "A pulsed power stage feeds an initially empty buffer capacitor $C$ with a two-stage current waveform: first a linear ramp up to $I_{\\text{peak}}$ and a flat hold plateau, followed immediately by an exponential decay tail $i_{\\text{tail}}(u) = I_{\\text{peak}} e^{-u/\\tau}$ lasting $T_{\\text{tail}}$ seconds.",
        },
        {
          type: "math",
          tex: "Q_{\\text{total}} = Q_{\\text{linear}} + \\int_0^{T_{\\text{tail}}} I_{\\text{peak}} e^{-u/\\tau}\\,du, \\qquad \\Delta V = \\frac{Q_{\\text{total}}}{C}, \\qquad U = \\frac{1}{2}C(\\Delta V)^2",
        },
        {
          type: "p",
          text: "Use geometry on Stage 1, the exponential antiderivative on Stage 2, capacitor conservation for $\\Delta V$ and $U$, and natural logarithms to predict when the tail reaches a safe shutdown level.",
        },
        {
          type: "callout",
          title: "Badge",
          text: "Clearing the pulse-charging budget with at least one step solved without opening the worked solution completes Chapter 17, pays the boss bonus, and unlocks the Area Builder badge.",
        },
      ],
      problems: [bossPulseBudgetProblem()],
    },
  ],
};

// --- Lesson 1 problems (Accumulation is area under the rate curve) ---

function trapezoidPulseProblem(): Problem {
  return {
    id: "trapezoid-pulse",
    title: "Guided: area of a trapezoidal current pulse",
    intro: "A driver pushes a single trapezoidal current pulse into a node: linear ramp up to peak current, a flat hold plateau, and a linear ramp back to zero.",
    generate: (rng) => ({ ...pick(rng, TRAPEZOID_PULSE_SETS) }),
    schematic: (v) => ({
      kind: "area-curve",
      volts: 0,
      resistors: [],
      areaCurve: {
        points: [
          [0, 0],
          [v.tRamp!, v.iPeak!],
          [v.tRamp! + v.tHold!, v.iPeak!],
          [v.tTotal!, 0],
        ],
        yLabel: "i (A)",
        areaLabel: "Q = ∫ i dt",
        partLabel: "Trapezoid pulse",
      },
      note: `Current pulse rising linearly to ${v.iPeak} A over ${v.tRamp} s, holding for ${v.tHold} s, and falling to 0 A over ${v.tFall} s`,
    }),
    steps: [
      num(
        "ramp-charge",
        "From $t = 0$ to $t = {tRamp}$ s, current climbs linearly from $0$ A to ${iPeak}$ A. How much charge $Q_{\\text{ramp}}$ flows during this rising ramp?",
        "C",
        [
          "On a graph of current versus time, a linear climb from zero forms a right triangle.",
          "A triangle's area equals half of its base width times its peak height.",
          "Multiply half of {iPeak} A by the ramp time {tRamp} s.",
        ],
        "$Q_{\\text{ramp}} = \\tfrac{1}{2} \\cdot {iPeak}\\text{ A} \\cdot {tRamp}\\text{ s}$.",
        "0.5 * iPeak * tRamp",
        [
          {
            value: "iPeak * tRamp",
            message: "That is the full rectangle area as if current stayed at {iPeak} A from t = 0. A linear ramp from zero covers only half that area.",
          },
          {
            value: "iPeak / tRamp",
            message: "Dividing current by time gives the ramp slope in amps per second, not accumulated charge in coulombs.",
          },
          {
            value: "0.5 * iPeak * (tRamp + tHold)",
            message: "Count only the rising ramp ending at {tRamp} s here; save the flat plateau for the next step.",
          },
        ],
      ),
      num(
        "total-charge",
        "Next, current holds flat at ${iPeak}$ A for ${tHold}$ s and ramps linearly back to $0$ A over ${tFall}$ s (ending at $t = {tTotal}$ s). What is the total charge $Q_{\\text{total}}$ for the entire pulse?",
        "C",
        [
          "Break the trapezoid into three adjacent sections: rising triangle, middle rectangle, and falling triangle.",
          "Add your rising ramp charge, the flat plateau area (height times hold duration), and the falling triangle area (half of height times fall duration).",
          "Sum your ramp charge with {iPeak} A times {tHold} s and half of {iPeak} A times {tFall} s.",
        ],
        "$Q_{\\text{total}} = \\tfrac{1}{2}({iPeak})({tRamp}) + ({iPeak})({tHold}) + \\tfrac{1}{2}({iPeak})({tFall})$ coulombs.",
        "0.5 * iPeak * tRamp + iPeak * tHold + 0.5 * iPeak * tFall",
        [
          {
            value: "iPeak * tTotal",
            message: "That treats the entire {tTotal} s window as a flat rectangle at {iPeak} A, overcounting both sloped edges.",
          },
          {
            value: "iPeak * tHold",
            message: "That counts only the flat middle plateau and omits the rising and falling ramps.",
          },
          {
            value: "0.5 * iPeak * tTotal",
            message: "That treats the whole shape as a single triangle; the flat middle hold section contributes a full rectangle.",
          },
        ],
      ),
    ],
  };
}

function twoSegPulseProblem(): Problem {
  return {
    id: "two-seg-pulse",
    title: "Your turn: two-segment trapezoid ramp",
    intro: "Current does not always start or end at zero. Here a two-stage pulse starts at $i(0) = {i0}$ A, rises linearly to ${i1}$ A at $t = {t1}$ s, and ramps linearly to ${i2}$ A over the next ${dt2}$ s.",
    generate: (rng) => ({ ...pick(rng, TWO_SEG_PULSE_SETS) }),
    schematic: (v) => ({
      kind: "area-curve",
      volts: 0,
      resistors: [],
      areaCurve: {
        points: [
          [0, v.i0!],
          [v.t1!, v.i1!],
          [v.t2!, v.i2!],
        ],
        yLabel: "i (A)",
        areaLabel: "Q = ∫ i dt",
        partLabel: "Two-segment ramp",
      },
      note: `Piecewise-linear current starting at ${v.i0} A, peaking at ${v.i1} A at t = ${v.t1} s, and finishing at ${v.i2} A at t = ${v.t2} s`,
    }),
    steps: [
      choice(
        "trap-rule",
        "Between $t = 0$ and $t = {t1}$ s, current climbs linearly from ${i0}$ A to ${i1}$ A. Why does multiplying just the top current ${i1}$ A by ${t1}$ s overestimate the charge?",
        [
          { id: "avg", label: "Current rises linearly, so only the midpoint average (i0 + i1) / 2 times dt gives the true trapezoid area" },
          { id: "slope", label: "Accumulated charge equals the slope (i1 - i0) / dt rather than the area" },
          { id: "bottom", label: "You should always multiply only the starting current i0 by dt whenever current ramps" },
          { id: "cancel", label: "Because current changes with time, the integral over any ramp is zero" },
        ],
        "avg",
        [
          "Picture the rectangle under the top height compared with the actual slanted line starting at i0.",
          "The region under a straight line connecting two non-zero values is a trapezoid.",
          "A trapezoid's area uses the mean of its two vertical sides rather than just the upper value.",
        ],
        "A straight line from $i_0$ to $i_1$ encloses a trapezoid whose exact area is the average height $\\tfrac{1}{2}(i_0 + i_1)$ multiplied by $\\Delta t$.",
        {
          slope: "Slope (i1 - i0) / dt is di/dt in amps per second, whereas charge is the area integral ∫ i dt in coulombs.",
          bottom: "Using only the bottom current i0 leaves out the entire triangular wedge rising from i0 up to i1.",
          cancel: "Positive current always adds positive charge; the area stays positive across the whole interval.",
        },
      ),
      num(
        "seg1-charge",
        "Find the charge $Q_1$ accumulated during the first segment ($t = 0$ to $t = {t1}$ s) as current climbs linearly from ${i0}$ A to ${i1}$ A.",
        "C",
        [
          "Treat the region under the straight segment as a trapezoid sitting above the time axis.",
          "Trapezoid area equals the average of the two endpoint currents times the time duration.",
          "Average {i0} A and {i1} A, then multiply by {t1} s.",
        ],
        "$Q_1 = \\frac{{i0} + {i1}}{2} \\cdot {t1}$ coulombs.",
        "0.5 * (i0 + i1) * t1",
        [
          {
            value: "i1 * t1",
            message: "That uses the peak current {i1} A across the whole interval, ignoring that current started down at {i0} A.",
          },
          {
            value: "i0 * t1",
            message: "That counts only the bottom rectangle at {i0} A and omits the rising triangular wedge above it.",
          },
          {
            value: "0.5 * (i1 - i0) * t1",
            message: "That gives only the upper triangular wedge; include the base rectangle {i0} times {t1} too by averaging the two heights.",
          },
        ],
      ),
      num(
        "total-charge",
        "Over the second segment ($t = {t1}$ s to $t = {t2}$ s, width ${dt2}$ s), current ramps linearly from ${i1}$ A to ${i2}$ A. What is the total charge $Q_{\\text{total}}$ from $t = 0$ to $t = {t2}$ s?",
        "C",
        [
          "Compute the second trapezoid area over its duration and add it to your first-segment charge.",
          "For piecewise segments, sum each segment's trapezoid area.",
          "Add your earlier first-segment charge to the average of {i1} A and {i2} A multiplied by {dt2} s.",
        ],
        "$Q_{\\text{total}} = Q_1 + \\frac{{i1} + {i2}}{2}\\cdot {dt2}$ coulombs.",
        "0.5 * (i0 + i1) * t1 + 0.5 * (i1 + i2) * dt2",
        [
          {
            value: "0.5 * (i0 + i2) * t2",
            message: "You cannot connect {i0} A straight to {i2} A across the middle peak at {i1} A; sum each segment separately.",
          },
          {
            value: "0.5 * (i1 + i2) * dt2",
            message: "That is only the second segment's charge; add the first segment's charge from the previous step.",
          },
          {
            value: "i1 * t2",
            message: "Current touches {i1} A only at the corner, not across the full {t2} s interval; integrate the two trapezoids.",
          },
        ],
      ),
    ],
  };
}

// --- Lesson 2 problems (Antiderivatives and net change) ---

function powerAntiderivProblem(): Problem {
  return {
    id: "power-antideriv",
    title: "Guided: reversing the power rule",
    intro: "A programmable current ramp obeys the power law $i(t) = {coefA}\\,t^{expN}$ A starting from $t = 0$.",
    generate: (rng) => ({ ...pick(rng, POWER_ANTIDERIV_SETS) }),
    steps: [
      choice(
        "reverse-power",
        "Which antiderivative $Q(t)$ differentiates back to $i(t) = {coefA}\\,t^{expN}$?",
        [
          { id: "good", label: "Q(t) = ({coefA} / ({expN} + 1)) t^({expN} + 1)" },
          { id: "deriv", label: "Q(t) = ({coefA} * {expN}) t^({expN} - 1)" },
          { id: "nodiv", label: "Q(t) = {coefA} t^({expN} + 1)" },
          { id: "oldpow", label: "Q(t) = ({coefA} / {expN}) t^{expN}" },
        ],
        "good",
        [
          "Differentiation pulls the exponent out front and drops the power by one; integration reverses both steps.",
          "Add one to the exponent first, then divide the leading coefficient by that new exponent.",
          "Check which formula returns the exact original power and coefficient when differentiated.",
        ],
        "Reversing the power rule adds $1$ to the exponent and divides by $n + 1$: $Q(t) = \\frac{{coefA}}{{expN}+1}t^{{expN}+1}$.",
        {
          deriv: "Multiplying by the old exponent and subtracting one differentiates i(t) instead of integrating it.",
          nodiv: "Differentiating t^(n+1) brings down a factor of (n + 1), so you must divide by (n + 1) to cancel it.",
          oldpow: "Integration must increase the power from n to n + 1 before dividing by the new exponent.",
        },
      ),
      num(
        "q-from-zero",
        "Evaluate $Q = \\int_0^{tEnd} {coefA}\\,t^{expN}\\,dt$ to find the charge accumulated from $t = 0$ to $t = {tEnd}$ s.",
        "C",
        [
          "Plug the upper time limit into your antiderivative Q(t), then subtract Q(0) = 0.",
          "Use Q = (a / (n + one)) times t_end^(n + one) with n = {expN}.",
          "Raise {tEnd} s to the power ({expN} plus one), multiply by {coefA}, and divide by ({expN} plus one).",
        ],
        "$Q = \\frac{{coefA}}{{expN} + 1}\\left({tEnd}^{{expN}+1} - 0\\right)$ coulombs.",
        "(coefA / (expN + 1)) * tEnd^(expN + 1)",
        [
          {
            value: "coefA * tEnd^(expN + 1)",
            message: "You increased the exponent by 1, but forgot to divide by ({expN} + 1).",
          },
          {
            value: "coefA * tEnd^expN",
            message: "That evaluates the instantaneous current i({tEnd}) in amps instead of the integrated charge in coulombs.",
          },
          {
            value: "coefA * expN * tEnd^(expN - 1)",
            message: "That differentiates i(t) at {tEnd} s instead of integrating it.",
          },
        ],
      ),
    ],
  };
}

function ftcWindowProblem(): Problem {
  return {
    id: "ftc-window",
    title: "Your turn: net charge over a shifted window",
    intro: "Now the interval does not begin at zero. A current waveform follows $i(t) = {coefA}\\,t^{expN}$ A between $t = {t1}$ s and $t = {t2}$ s (duration ${dt}$ s).",
    generate: (rng) => ({ ...pick(rng, FTC_WINDOW_SETS) }),
    steps: [
      num(
        "net-charge",
        "Use the Fundamental Theorem of Calculus, $Q = F({t2}) - F({t1})$, to find the charge delivered strictly between $t = {t1}$ s and $t = {t2}$ s.",
        "C",
        [
          "Find the antiderivative F(t) first, then evaluate it at both endpoints and subtract.",
          "F(t) = (a / (n + one)) t^(n + one), so compute F(t_end) minus F(t_start).",
          "Divide {coefA} by ({expN} plus one), then multiply by ({t2} to that power minus {t1} to that power).",
        ],
        "$Q = \\frac{{coefA}}{{expN}+1}\\left({t2}^{{expN}+1} - {t1}^{{expN}+1}\\right)$ coulombs.",
        "(coefA / (expN + 1)) * (t2^(expN + 1) - t1^(expN + 1))",
        [
          {
            value: "(coefA / (expN + 1)) * t2^(expN + 1)",
            message: "That gives the charge from t = 0 to {t2} s; subtract F({t1}) so you count only the window starting at {t1} s.",
          },
          {
            value: "(coefA / (expN + 1)) * (t2 - t1)^(expN + 1)",
            message: "Subtract F({t2}) − F({t1}) after raising each endpoint to the power, rather than raising ({t2} − {t1}) to that power.",
          },
          {
            value: "coefA * (t2^expN - t1^expN)",
            message: "That subtracts the endpoint currents instead of evaluating the antiderivative F(t) at both endpoints.",
          },
        ],
      ),
      num(
        "avg-current",
        "What steady average current $I_{\\text{avg}}$ over that ${dt}$ s interval ($t = {t1}$ s to $t = {t2}$ s) would deliver the exact same charge?",
        "A",
        [
          "An equivalent steady current delivers the exact same total charge over the same time span.",
          "Average rate on an interval equals total accumulated charge divided by interval width.",
          "Divide the net charge from the previous step by the window width {dt} s.",
        ],
        "$I_{\\text{avg}} = \\frac{Q}{{t2} - {t1}} = \\frac{Q}{{dt}}$ amps.",
        "((coefA / (expN + 1)) * (t2^(expN + 1) - t1^(expN + 1))) / dt",
        [
          {
            value: "(coefA / (expN + 1)) * (t2^(expN + 1) - t1^(expN + 1))",
            message: "That is the total charge in coulombs; divide by the elapsed time {dt} s to get average current in amps.",
          },
          {
            value: "((coefA / (expN + 1)) * (t2^(expN + 1) - t1^(expN + 1))) / t2",
            message: "Divide by the window duration {dt} s ({t2} − {t1}), not by the final timestamp {t2} s.",
          },
          {
            value: "0.5 * coefA * (t1^expN + t2^expN)",
            message: "Because the quadratic curve bends upward, averaging the two endpoint currents overestimates the true area average.",
          },
        ],
      ),
    ],
  };
}

// --- Lesson 3 problems (e^x, ln(x), and exponential decay) ---

function decayTargetTimeProblem(): Problem {
  return {
    id: "decay-target-time",
    title: "Guided: half-life and target decay time via ln",
    intro: "A capacitor discharges smoothly along $v(t) = {vZero}\\,e^{-t/{tauS}}$ V with time constant $\\tau = {tauS}$ s.",
    generate: (rng) => ({ ...pick(rng, DECAY_TIME_SETS) }),
    steps: [
      num(
        "half-life",
        "What is the half-life $t_{1/2}$ of this exponential decay—the time for $v(t)$ to fall to half of ${vZero}$ V?",
        "s",
        [
          "At half-life, the ratio v(t) / V0 equals one half, leaving e^(−t/τ) equal to one half.",
          "Take the natural log of both sides to get t_half = τ ln(two).",
          "Multiply the time constant {tauS} s by the natural logarithm of two.",
        ],
        "$t_{1/2} = \\tau\\ln 2 = {tauS}\\ln 2$ seconds.",
        "tauS * ln(2)",
        [
          {
            value: "tauS",
            message: "One time constant {tauS} s drops the curve to 1/e ≈ 36.8%, not 50%. Half-life arrives earlier at τ ln(2).",
          },
          {
            value: "tauS / 2",
            message: "Decay is exponential rather than straight-line; use τ ln(2) instead of dividing {tauS} in half.",
          },
          {
            value: "tauS * log(2)",
            message: "Use natural log ln(2) ≈ 0.693 (base e), not common base-10 log(2) ≈ 0.301.",
          },
        ],
      ),
      num(
        "target-time",
        "How many seconds does it take for $v(t) = {vZero}\\,e^{-t/{tauS}}$ V to fall all the way down to ${vTarget}$ V?",
        "s",
        [
          "Divide the target voltage by the starting voltage first to isolate the exponential term.",
          "Take ln of both sides: t = −τ ln(V_target / V0) = τ ln(V0 / V_target).",
          "Multiply {tauS} s by the natural log of ({vZero} / {vTarget}).",
        ],
        "$t = -{tauS}\\ln\\!\\left(\\frac{{vTarget}}{{vZero}}\\right) = {tauS}\\ln\\!\\left(\\frac{{vZero}}{{vTarget}}\\right)$ seconds.",
        "-tauS * ln(vTarget / vZero)",
        [
          {
            value: "tauS * ln(vTarget / vZero)",
            message: "Check the sign: since {vTarget} < {vZero}, ln(V_target / V0) is negative, so use −τ ln(V_target / V0) to get positive seconds.",
          },
          {
            value: "-tauS * log(vTarget / vZero)",
            message: "Invert base e using natural log ln, not base-10 log.",
          },
          {
            value: "tauS * (1 - vTarget / vZero)",
            message: "An exponential curve cannot be solved with linear proportion; apply ln to the voltage ratio.",
          },
        ],
      ),
    ],
  };
}

function expPulseIntegralProblem(): Problem {
  return {
    id: "exp-pulse-integral",
    title: "Your turn: integrating a decaying current pulse",
    intro: "A transient current decays as $i(t) = {iZero}\\,e^{-t/{tauS}}$ A starting at $t = 0$.",
    generate: (rng) => ({ ...pick(rng, EXP_PULSE_SETS) }),
    steps: [
      num(
        "infinite-tail",
        "If this current ran forever from $t = 0$ to $\\infty$, what total charge $Q_\\infty = \\int_0^\\infty {iZero}\\,e^{-t/{tauS}}\\,dt$ would it deliver?",
        "C",
        [
          "Look at what happens to the decaying term e^(−T/τ) inside I0 τ (1 − e^(−T/τ)) as T grows without bound.",
          "Because e^(−T/τ) shrinks to zero as T → ∞, the infinite-tail area reduces to I0 times τ.",
          "Multiply the initial current {iZero} A by the time constant {tauS} s.",
        ],
        "$Q_\\infty = {iZero} \\cdot {tauS}$ coulombs.",
        "iZero * tauS",
        [
          {
            value: "iZero / tauS",
            message: "Multiply current by the time constant (amps × seconds = coulombs) rather than dividing.",
          },
          {
            value: "iZero * tauS * exp(-1)",
            message: "As T → ∞, e^(−T/τ) vanishes to zero instead of stopping at e^(-1).",
          },
          {
            value: "iZero * tauS * (1 - exp(-1))",
            message: "That gives only the charge delivered during the first time constant τ, not the full integral out to infinity.",
          },
        ],
      ),
      num(
        "finite-tail",
        "If a switch cuts that current off early at $T = {tEnd}$ s, how much charge $Q = \\int_0^{tEnd} {iZero}\\,e^{-t/{tauS}}\\,dt$ actually passed before cutoff?",
        "C",
        [
          "Evaluate the exponential antiderivative between zero and the cutoff time.",
          "Use Q(T) = I0 τ (one − e^(−T/τ)) with your I0 × τ product from the previous step.",
          "Multiply ({iZero} × {tauS}) by (one minus e^(−{tEnd} / {tauS})).",
        ],
        "$Q = {iZero} \\cdot {tauS}\\left(1 - e^{-{tEnd}/{tauS}}\\right)$ coulombs.",
        "iZero * tauS * (1 - exp(-tEnd / tauS))",
        [
          {
            value: "iZero * tauS * exp(-tEnd / tauS)",
            message: "That is the unused charge left in the tail after {tEnd} s; subtract it from 1 to get what flowed before cutoff.",
          },
          {
            value: "iZero * exp(-tEnd / tauS)",
            message: "That is the instantaneous current at {tEnd} s in amps, not the integrated charge in coulombs.",
          },
          {
            value: "iZero * tEnd",
            message: "Current decays exponentially instead of staying flat at {iZero} A; integrate I0 τ (1 − e^(−T/τ)).",
          },
        ],
      ),
    ],
  };
}

// --- Lesson 4 problems (From accumulated charge to stored energy) ---

function capDeltaVEnergyProblem(): Problem {
  return {
    id: "cap-dv-energy",
    title: "Guided: from current pulse to ΔV and stored energy",
    intro: "An initially empty ${cMf}$ mF capacitor absorbs a triangular current pulse that ramps linearly from $0$ A to ${iPeak}$ A over ${tPulse}$ s.",
    generate: (rng) => ({ ...pick(rng, CAP_ENERGY_SETS) }),
    steps: [
      num(
        "pulse-q",
        "How much total charge $Q = \\int_0^{tPulse} i(t)\\,dt$ does this triangular pulse deliver to the capacitor?",
        "C",
        [
          "The current rises linearly from zero, forming a right triangle above the time axis.",
          "Integrate by taking the triangle area: half of peak current times pulse duration.",
          "Multiply half of {iPeak} A by {tPulse} s.",
        ],
        "$Q = \\tfrac{1}{2} \\cdot {iPeak} \\cdot {tPulse}$ coulombs.",
        "0.5 * iPeak * tPulse",
        [
          {
            value: "iPeak * tPulse",
            message: "That assumes a flat rectangle at {iPeak} A instead of a triangle ramp from zero; take half that area.",
          },
          {
            value: "iPeak / tPulse",
            message: "Dividing current by time gives the slope di/dt, not accumulated charge in coulombs.",
          },
          {
            value: "0.5 * iPeak * tPulse * cMf * 1e-3",
            message: "Charge depends only on the current integral here; capacitance enters in the next step for ΔV.",
          },
        ],
      ),
      num(
        "cap-dv",
        "Using $\\Delta V = \\frac{1}{C}\\int i\\,dt$, what voltage $\\Delta V$ builds across the ${cMf}$ mF capacitor?",
        "V",
        [
          "Convert millifarads into farads first, then divide accumulated charge by capacitance.",
          "ΔV = Q / C, where one millifarad equals ten to the minus three farads.",
          "Divide your charge Q from the previous step by ({cMf} × ten to the minus three) F.",
        ],
        "$\\Delta V = \\frac{Q}{{cMf} \\times 10^{-3}\\text{ F}}$ volts.",
        "(0.5 * iPeak * tPulse) / (cMf * 1e-3)",
        [
          {
            value: "(0.5 * iPeak * tPulse) / cMf",
            message: "Convert {cMf} mF to farads by multiplying by 0.001 before dividing.",
          },
          {
            value: "(0.5 * iPeak * tPulse) * (cMf * 1e-3)",
            message: "Divide charge by capacitance (ΔV = Q / C) instead of multiplying.",
          },
          {
            value: "(iPeak * tPulse) / (cMf * 1e-3)",
            message: "Use the triangular pulse charge Q from the first step, not the rectangle iPeak × tPulse.",
          },
        ],
      ),
      num(
        "cap-energy",
        "Finally, how much energy $U = \\tfrac{1}{2} C (\\Delta V)^2$ is stored in that ${cMf}$ mF capacitor?",
        "J",
        [
          "Remember that energy integrates v(q) = q/C from zero to Q, bringing in a triangle factor of half.",
          "Use U = half of C times ΔV squared (in farads and volts).",
          "Multiply half of ({cMf} × ten to the minus three) F by the square of your ΔV from the previous step.",
        ],
        "$U = \\tfrac{1}{2}({cMf} \\times 10^{-3})(\\Delta V)^2$ joules.",
        "0.5 * (cMf * 1e-3) * ((0.5 * iPeak * tPulse) / (cMf * 1e-3))^2",
        [
          {
            value: "(cMf * 1e-3) * ((0.5 * iPeak * tPulse) / (cMf * 1e-3))^2",
            message: "You dropped the half factor from integrating v(q) = q/C; stored energy is half of C V², not C V².",
          },
          {
            value: "0.5 * (cMf * 1e-3) * ((0.5 * iPeak * tPulse) / (cMf * 1e-3))",
            message: "Remember to square ΔV in half of C ΔV².",
          },
          {
            value: "0.5 * cMf * ((0.5 * iPeak * tPulse) / (cMf * 1e-3))^2",
            message: "Convert {cMf} mF to farads (multiply by 0.001) before computing joules.",
          },
        ],
      ),
    ],
  };
}

function inductorFluxProblem(): Problem {
  return {
    id: "inductor-flux",
    title: "Your turn: inductor flux linkage and energy",
    intro: "An inductor $L = {lMh}$ mH initially carries $0$ A. Over ${tMs}$ ms, its voltage ramps linearly from ${vStart}$ V to ${vEnd}$ V.",
    generate: (rng) => ({ ...pick(rng, INDUCTOR_FLUX_SETS) }),
    steps: [
      num(
        "flux-linkage",
        "What magnetic flux linkage $\\Delta\\lambda = \\int v(t)\\,dt$ accumulates across the inductor during this ${tMs}$ ms ramp?",
        "Wb",
        [
          "Flux linkage is the area under the voltage-versus-time trapezoid, with time converted to seconds.",
          "Multiply the average of starting and ending voltages by the pulse width in seconds.",
          "Average {vStart} V and {vEnd} V, then multiply by ({tMs} × ten to the minus three) s.",
        ],
        "$\\Delta\\lambda = \\frac{{vStart} + {vEnd}}{2} \\cdot ({tMs} \\times 10^{-3}\\text{ s})$ webers.",
        "0.5 * (vStart + vEnd) * (tMs * 1e-3)",
        [
          {
            value: "0.5 * (vStart + vEnd) * tMs",
            message: "Convert {tMs} ms to seconds (divide by 1000) so volt-seconds gives webers.",
          },
          {
            value: "vEnd * (tMs * 1e-3)",
            message: "Voltage ramps linearly from {vStart} V to {vEnd} V, so average the endpoints instead of holding at {vEnd} V.",
          },
          {
            value: "vStart * (tMs * 1e-3)",
            message: "Voltage ramps upward from {vStart} V to {vEnd} V; include the upper triangle by averaging both endpoints.",
          },
        ],
      ),
      num(
        "inductor-di",
        "Using $\\Delta i = \\frac{1}{L}\\int v\\,dt$, what current $I_{\\text{final}}$ flows through the ${lMh}$ mH inductor at the end of the ramp?",
        "A",
        [
          "Convert inductance from millihenries into henries, then divide flux linkage by L.",
          "Δi = Δλ / L, with one millihenry equal to ten to the minus three henries.",
          "Divide your flux linkage from the previous step by ({lMh} × ten to the minus three) H.",
        ],
        "$I_{\\text{final}} = \\frac{\\Delta\\lambda}{{lMh} \\times 10^{-3}\\text{ H}}$ amps.",
        "(0.5 * (vStart + vEnd) * (tMs * 1e-3)) / (lMh * 1e-3)",
        [
          {
            value: "(0.5 * (vStart + vEnd) * (tMs * 1e-3)) / lMh",
            message: "Convert {lMh} mH into henries by multiplying by 0.001 before dividing.",
          },
          {
            value: "(0.5 * (vStart + vEnd) * (tMs * 1e-3)) * (lMh * 1e-3)",
            message: "Divide flux linkage by inductance (Δi = Δλ / L) rather than multiplying.",
          },
          {
            value: "(vEnd * (tMs * 1e-3)) / (lMh * 1e-3)",
            message: "Use the trapezoidal flux linkage from the first step, not vEnd × Δt.",
          },
        ],
      ),
      num(
        "inductor-energy",
        "How much magnetic energy $U_L = \\tfrac{1}{2} L I_{\\text{final}}^2$ is now stored in the ${lMh}$ mH inductor?",
        "J",
        [
          "Inductor energy mirrors capacitor energy with inductance L and current I in place of C and V.",
          "Use U_L = half of L times I_final squared, with L in henries.",
          "Multiply half of ({lMh} × ten to the minus three) H by the square of your current from the previous step.",
        ],
        "$U_L = \\tfrac{1}{2}({lMh} \\times 10^{-3}) I_{\\text{final}}^2$ joules.",
        "0.5 * (lMh * 1e-3) * ((0.5 * (vStart + vEnd) * (tMs * 1e-3)) / (lMh * 1e-3))^2",
        [
          {
            value: "(lMh * 1e-3) * ((0.5 * (vStart + vEnd) * (tMs * 1e-3)) / (lMh * 1e-3))^2",
            message: "Include the half factor from integrating L i di: stored energy is half of L I², not L I².",
          },
          {
            value: "0.5 * (lMh * 1e-3) * ((0.5 * (vStart + vEnd) * (tMs * 1e-3)) / (lMh * 1e-3))",
            message: "Remember to square the current I_final in half of L I².",
          },
          {
            value: "0.5 * lMh * ((0.5 * (vStart + vEnd) * (tMs * 1e-3)) / (lMh * 1e-3))^2",
            message: "Convert {lMh} mH to henries (multiply by 0.001) before computing joules.",
          },
        ],
      ),
    ],
  };
}

// --- Lesson 5 (Boss: the pulse-charging budget) ---

export function buildBossPulsePoints(v: Record<string, number>): [number, number][] {
  const t1 = v.t1!;
  const t2 = v.t2!;
  const iPeak = v.iPeak!;
  const tauS = v.tauS!;
  const tTail = v.tTail!;
  const points: [number, number][] = [
    [0, 0],
    [t1, iPeak],
    [t2, iPeak],
  ];
  const samples = 24;
  for (let k = 1; k <= samples; k++) {
    const u = (k / samples) * tTail;
    points.push([t2 + u, iPeak * Math.exp(-u / tauS)]);
  }
  return points;
}

function bossPulseBudgetProblem(): Problem {
  return {
    id: "pulse-budget",
    title: "Boss: pulse-charging budget",
    intro: "A pulsed power stage drives a ramp-hold pulse followed by an exponential decay tail into an empty ${cMf}$ mF capacitor.",
    generate: (rng) => ({ ...pick(rng, BOSS_BUDGET_SETS) }),
    schematic: (v) => ({
      kind: "area-curve",
      volts: 0,
      resistors: [],
      areaCurve: {
        points: buildBossPulsePoints(v),
        yLabel: "i (A)",
        areaLabel: "Q = ∫ i dt",
        partLabel: `C = ${v.cMf} mF`,
      },
      note: `Charging current ramping to ${v.iPeak} A over ${v.t1} s, holding for ${v.tHold} s, then decaying exponentially with tau = ${v.tauS} s for ${v.tTail} s into a ${v.cMf} mF capacitor`,
    }),
    steps: [
      num(
        "q-linear",
        "Stage 1: from $t = 0$ to $t = {t1}$ s, current climbs linearly from $0$ A to ${iPeak}$ A, then holds flat at ${iPeak}$ A for ${tHold}$ s (ending at $t = {t2}$ s). What charge $Q_1$ flows during Stage 1?",
        "C",
        [
          "Break Stage 1 into a rising triangle and a flat rectangle.",
          "Add half of peak current times ramp duration to peak current times hold duration.",
          "Combine half of {iPeak} A times {t1} s with {iPeak} A times {tHold} s.",
        ],
        "$Q_1 = \\tfrac{1}{2}({iPeak})({t1}) + ({iPeak})({tHold})$ coulombs.",
        "0.5 * iPeak * t1 + iPeak * tHold",
        [
          {
            value: "iPeak * t2",
            message: "That treats the rising ramp as a flat rectangle from t = 0; only the {tHold} s plateau is rectangular.",
          },
          {
            value: "0.5 * iPeak * t2",
            message: "That treats the whole stage as a triangle and drops half of the flat hold plateau.",
          },
          {
            value: "iPeak * tHold",
            message: "Include the rising triangle over the first {t1} s along with the flat hold.",
          },
        ],
      ),
      num(
        "q-tail",
        "Stage 2: starting at $t = {t2}$ s, current decays as $i_{\\text{tail}}(u) = {iPeak}\\,e^{-u/{tauS}}$ A for $T_{\\text{tail}} = {tTail}$ s (where $u = t - {t2}$). What charge $Q_2$ arrives in this exponential tail?",
        "C",
        [
          "Integrate the exponential tail from elapsed tail time zero to T_tail.",
          "Use Q_tail = I_peak τ (one minus e^(−T_tail / τ)).",
          "Multiply {iPeak} A by {tauS} s, then scale by (one minus e^(−{tTail} / {tauS})).",
        ],
        "$Q_2 = {iPeak} \\cdot {tauS}\\left(1 - e^{-{tTail}/{tauS}}\\right)$ coulombs.",
        "iPeak * tauS * (1 - exp(-tTail / tauS))",
        [
          {
            value: "iPeak * tauS",
            message: "That is the infinite-time tail; the gate closes at {tTail} s, so include (1 − e^(−T_tail / τ)).",
          },
          {
            value: "iPeak * tauS * exp(-tTail / tauS)",
            message: "That is the unused tail left after {tTail} s; subtract e^(−T_tail / τ) from 1 to get what arrived.",
          },
          {
            value: "iPeak * exp(-tTail / tauS)",
            message: "That is the final tail current in amps at cutoff, not integrated charge in coulombs.",
          },
        ],
      ),
      num(
        "q-total",
        "What is the total pulse charge $Q_{\\text{total}} = Q_1 + Q_2$ accumulated across both stages?",
        "C",
        [
          "Total charge adds the area under both stages of the pulse waveform.",
          "Sum your Stage 1 ramp-and-hold charge and your Stage 2 exponential tail charge.",
          "Add Q_linear from Stage 1 and Q_tail from Stage 2 together.",
        ],
        "$Q_{\\text{total}} = Q_1 + Q_2$ coulombs.",
        "0.5 * iPeak * t1 + iPeak * tHold + iPeak * tauS * (1 - exp(-tTail / tauS))",
        [
          {
            value: "0.5 * iPeak * t1 + iPeak * tHold",
            message: "That counts only Stage 1; add the exponential tail charge from Stage 2 as well.",
          },
          {
            value: "iPeak * tauS * (1 - exp(-tTail / tauS))",
            message: "That counts only the exponential tail; include the Stage 1 ramp-and-hold charge too.",
          },
          {
            value: "0.5 * iPeak * t1 + iPeak * tHold + iPeak * tauS",
            message: "Use the truncated {tTail} s tail charge rather than the infinite-tail limit.",
          },
        ],
      ),
      num(
        "v-rise",
        "Feeding all of $Q_{\\text{total}}$ into the initially empty ${cMf}$ mF capacitor raises its voltage by how many volts?",
        "V",
        [
          "Convert millifarads into farads first, then divide total charge by capacitance.",
          "Use ΔV = Q_total / C with one millifarad equal to ten to the minus three farads.",
          "Divide your Q_total from the previous step by ({cMf} × ten to the minus three) F.",
        ],
        "$\\Delta V = \\frac{Q_{\\text{total}}}{{cMf} \\times 10^{-3}\\text{ F}}$ volts.",
        "(0.5 * iPeak * t1 + iPeak * tHold + iPeak * tauS * (1 - exp(-tTail / tauS))) / (cMf * 1e-3)",
        [
          {
            value: "(0.5 * iPeak * t1 + iPeak * tHold + iPeak * tauS * (1 - exp(-tTail / tauS))) / cMf",
            message: "Convert {cMf} mF to farads by multiplying by 0.001 before dividing.",
          },
          {
            value: "(0.5 * iPeak * t1 + iPeak * tHold + iPeak * tauS * (1 - exp(-tTail / tauS))) * (cMf * 1e-3)",
            message: "Divide total charge by capacitance (Q / C) instead of multiplying.",
          },
          {
            value: "(0.5 * iPeak * t1 + iPeak * tHold) / (cMf * 1e-3)",
            message: "Divide Q_total from both stages by C, not just Stage 1 charge.",
          },
        ],
      ),
      num(
        "stored-energy",
        "How much stored energy $U$ sits on that ${cMf}$ mF capacitor at its final voltage $\\Delta V$?",
        "J",
        [
          "Stored energy integrates v(q) = q/C from empty to full charge.",
          "Use U = half of C times ΔV squared, with C in farads.",
          "Multiply half of ({cMf} × ten to the minus three) F by the square of your ΔV from the previous step.",
        ],
        "$U = \\tfrac{1}{2}({cMf} \\times 10^{-3})(\\Delta V)^2$ joules.",
        "0.5 * (cMf * 1e-3) * ((0.5 * iPeak * t1 + iPeak * tHold + iPeak * tauS * (1 - exp(-tTail / tauS))) / (cMf * 1e-3))^2",
        [
          {
            value: "(cMf * 1e-3) * ((0.5 * iPeak * t1 + iPeak * tHold + iPeak * tauS * (1 - exp(-tTail / tauS))) / (cMf * 1e-3))^2",
            message: "Include the half factor from integrating v(q) = q/C: U = half of C V², not C V².",
          },
          {
            value: "0.5 * (cMf * 1e-3) * ((0.5 * iPeak * t1 + iPeak * tHold + iPeak * tauS * (1 - exp(-tTail / tauS))) / (cMf * 1e-3))",
            message: "Remember to square ΔV in half of C ΔV².",
          },
          {
            value: "0.5 * cMf * ((0.5 * iPeak * t1 + iPeak * tHold + iPeak * tauS * (1 - exp(-tTail / tauS))) / (cMf * 1e-3))^2",
            message: "Convert {cMf} mF to farads (multiply by 0.001) before computing joules.",
          },
        ],
      ),
      num(
        "decay-time",
        "Finally, how many seconds $u$ after the plateau ends ($t = {t2}$ s) would the exponential tail $i_{\\text{tail}}(u) = {iPeak}\\,e^{-u/{tauS}}$ A take to drop to ${iTarget}$ A?",
        "s",
        [
          "Isolate the exponential decay factor e^(−u/τ) first by dividing target current by peak current.",
          "Invert the exponential with natural log: u = −τ ln(I_target / I_peak).",
          "Multiply {tauS} s by the natural log of ({iPeak} / {iTarget}).",
        ],
        "$u = -{tauS}\\ln\\!\\left(\\frac{{iTarget}}{{iPeak}}\\right) = {tauS}\\ln\\!\\left(\\frac{{iPeak}}{{iTarget}}\\right)$ seconds.",
        "-tauS * ln(iTarget / iPeak)",
        [
          {
            value: "tauS * ln(iTarget / iPeak)",
            message: "Flip the sign: since {iTarget} < {iPeak}, ln(I_target / I_peak) is negative, so use −τ ln(I_target / I_peak).",
          },
          {
            value: "-tauS * log(iTarget / iPeak)",
            message: "Use natural logarithm ln (base e), not common base-10 log.",
          },
          {
            value: "tauS * (1 - iTarget / iPeak)",
            message: "Exponential decay cannot be inverted linearly; take the natural log of the current ratio.",
          },
        ],
      ),
    ],
  };
}
