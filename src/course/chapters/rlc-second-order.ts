import type { Rng } from "../../lib/rng";
import type { Chapter, ChoiceStep, NumStep, Problem, SchematicSpec } from "../types";

export const RLC_FOOTER =
  "Voltage Academy is a practice companion to your college coursework, not a replacement for it.";

/** Extra XP when the boss lesson is cleared. Paid once, through the existing award key. */
export const RLC_BOSS_BONUS = 48;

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
  return abs !== undefined
    ? { kind: "number", id, prompt, unit, hints, solution, expect, mistakes, abs }
    : { kind: "number", id, prompt, unit, hints, solution, expect, mistakes };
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

type Regime = "overdamped" | "critical" | "underdamped";

function regimeFor(topology: "series" | "parallel", rOhms: number, lHenries: number, cFarads: number): Regime {
  const omega0 = 1 / Math.sqrt(lHenries * cFarads);
  const alpha = topology === "series" ? rOhms / (2 * lHenries) : 1 / (2 * rOhms * cFarads);
  const eps = 1e-6 * omega0;
  if (Math.abs(alpha - omega0) <= eps) return "critical";
  return alpha > omega0 ? "overdamped" : "underdamped";
}

function rlcSchematic(
  topology: "series" | "parallel",
  rOhms: number,
  lMh: number,
  cUf: number,
  note: string,
  options?: { stepVolts?: number; noteLabel?: string },
): SchematicSpec {
  const lHenries = lMh * 1e-3;
  const cFarads = cUf * 1e-6;
  const regime = regimeFor(topology, rOhms, lHenries, cFarads);
  const stepVolts = options?.stepVolts;
  return {
    kind: "rlc-response",
    volts: stepVolts ?? 0,
    resistors: [],
    rlcResponse: {
      topology,
      rOhms,
      lHenries,
      cFarads,
      regime,
      ...(stepVolts !== undefined ? { stepVolts } : {}),
      ...(options?.noteLabel ? { noteLabel: options.noteLabel } : {}),
    },
    note,
  };
}

// --- Curated parameter sets (verified over 40 seeds for clean numbers and zero collisions) ---

export const SERIES_OMEGA_SETS = [
  { vStep: 12, rOhms: 24, lMh: 4, cUf: 10 },
  { vStep: 15, rOhms: 16, lMh: 2, cUf: 5 },
  { vStep: 10, rOhms: 15, lMh: 2.5, cUf: 25 },
  { vStep: 18, rOhms: 32, lMh: 8, cUf: 20 },
  { vStep: 20, rOhms: 12, lMh: 10, cUf: 25 },
  { vStep: 16, rOhms: 70, lMh: 25, cUf: 40 },
] as const;

export const PARALLEL_OMEGA_SETS = [
  { rOhms: 25, lMh: 4, cUf: 10 },
  { rOhms: 16, lMh: 2, cUf: 5 },
  { rOhms: 10, lMh: 2.5, cUf: 25 },
  { rOhms: 8, lMh: 8, cUf: 20 },
  { rOhms: 25, lMh: 10, cUf: 25 },
  { rOhms: 10, lMh: 25, cUf: 40 },
] as const;

export const SERIES_OVER_SETS = [
  { vStep: 12, rOhms: 25, lMh: 2.5, cUf: 25 },
  { vStep: 15, rOhms: 50, lMh: 10, cUf: 25 },
  { vStep: 18, rOhms: 104, lMh: 4, cUf: 10 },
  { vStep: 16, rOhms: 104, lMh: 8, cUf: 20 },
  { vStep: 20, rOhms: 62.5, lMh: 25, cUf: 40 },
  { vStep: 14, rOhms: 50, lMh: 2, cUf: 5 },
] as const;

export const PARALLEL_REGIME_SETS = [
  { rOhms: 25, lMh: 4, cUf: 10 },
  { rOhms: 16, lMh: 2, cUf: 5 },
  { rOhms: 20, lMh: 2.5, cUf: 25 },
  { rOhms: 25, lMh: 10, cUf: 25 },
  { rOhms: 40, lMh: 8, cUf: 20 },
  { rOhms: 50, lMh: 25, cUf: 40 },
] as const;

export const SERIES_RINGING_SETS = [
  { vStep: 12, rOhms: 24, lMh: 4, cUf: 10 },
  { vStep: 15, rOhms: 16, lMh: 1, cUf: 10 },
  { vStep: 10, rOhms: 12, lMh: 2.5, cUf: 25 },
  { vStep: 18, rOhms: 24, lMh: 10, cUf: 25 },
  { vStep: 20, rOhms: 12, lMh: 4, cUf: 10 },
  { vStep: 16, rOhms: 24, lMh: 16, cUf: 10 },
] as const;

export const PARALLEL_RINGING_SETS = [
  { rOhms: 25, lMh: 4, cUf: 10 },
  { rOhms: 16, lMh: 2.5, cUf: 25 },
  { rOhms: 8, lMh: 1, cUf: 10 },
  { rOhms: 25, lMh: 10, cUf: 25 },
  { rOhms: 30, lMh: 8, cUf: 20 },
  { rOhms: 25, lMh: 16, cUf: 10 },
] as const;

export const SERIES_INIT_SETS = [
  { vStep: 12, vC0: 3, iL0: 0.08, rOhms: 25, lMh: 4, cUf: 10 },
  { vStep: 15, vC0: 4, iL0: 0.1, rOhms: 30, lMh: 5, cUf: 8 },
  { vStep: 18, vC0: 5, iL0: 0.12, rOhms: 25, lMh: 2.5, cUf: 25 },
  { vStep: 20, vC0: 6, iL0: 0.15, rOhms: 40, lMh: 8, cUf: 20 },
  { vStep: 24, vC0: 6, iL0: 0.2, rOhms: 30, lMh: 10, cUf: 25 },
  { vStep: 16, vC0: 5, iL0: 0.05, rOhms: 40, lMh: 2, cUf: 5 },
] as const;

export const PARALLEL_INIT_SETS = [
  { vC0: 10, iL0: 0.2, rOhms: 25, lMh: 4, cUf: 10 },
  { vC0: 12, iL0: 0.3, rOhms: 20, lMh: 5, cUf: 8 },
  { vC0: 15, iL0: 0.25, rOhms: 25, lMh: 2.5, cUf: 25 },
  { vC0: 16, iL0: 0.4, rOhms: 20, lMh: 8, cUf: 20 },
  { vC0: 18, iL0: 0.2, rOhms: 30, lMh: 10, cUf: 25 },
  { vC0: 20, iL0: 0.5, rOhms: 25, lMh: 2, cUf: 5 },
] as const;

export const BOSS_TUNING_SETS = [
  { vStep: 12, rOhms: 24, lMh: 4, cUf: 10 },
  { vStep: 15, rOhms: 24, lMh: 2, cUf: 5 },
  { vStep: 10, rOhms: 16, lMh: 1, cUf: 10 },
  { vStep: 18, rOhms: 12, lMh: 2.5, cUf: 25 },
  { vStep: 20, rOhms: 24, lMh: 10, cUf: 25 },
  { vStep: 16, rOhms: 24, lMh: 8, cUf: 20 },
] as const;

export const BOSS_WAVEFORM_SETS = [
  { vStep: 12, rOhms: 24, lMh: 4, cUf: 10, tMs: 0.5 },
  { vStep: 15, rOhms: 24, lMh: 2, cUf: 5, tMs: 0.25 },
  { vStep: 10, rOhms: 16, lMh: 1, cUf: 10, tMs: 0.3 },
  { vStep: 18, rOhms: 12, lMh: 2.5, cUf: 25, tMs: 0.6 },
  { vStep: 20, rOhms: 24, lMh: 10, cUf: 25, tMs: 1.25 },
  { vStep: 16, rOhms: 24, lMh: 8, cUf: 20, tMs: 1.0 },
] as const;

/**
 * Chapter 23: Second-order circuits: RLC.
 * Natural frequency ω₀ and damping α (series vs parallel), over/critical/underdamped
 * classification and characteristic roots, ringing frequency ω_d and Q, initial conditions
 * and steady-state limits, and the RLC gate driver boss.
 */
export const rlcSecondOrderChapter: Chapter = {
  id: "rlc-second-order",
  number: 23,
  title: "Second-order circuits: RLC",
  blurb:
    "An inductor resists sudden current change and a capacitor resists sudden voltage change. Put both in one circuit and energy sloshes back and forth unless resistance damps it down.",
  college: "Second-order RLC transients, characteristic roots, damping ratio, and step response",
  topics: ["ω₀ and damping α", "Over/critical/underdamped", "Ringing ω_d and Q", "Initial & step response"],
  art: "rlc-damping",
  badge: "Damping Tuner",
  lessons: [
    {
      id: "resonant-frequency-alpha",
      title: "Natural frequency ω₀ and damping rate α",
      minutes: 15,
      summary:
        "Compute the natural frequency ω₀ and f₀ from L and C, compare series and parallel damping rates α, and find the damping ratio ζ = α/ω₀.",
      kind: "play",
      blocks: [
        { type: "art", art: "rlc-damping" },
        {
          type: "p",
          text: "First-order RC and RL circuits store energy in only one element, so their voltages and currents simply glide along single exponentials. Put an inductor $L$ and a capacitor $C$ in the same circuit and you get two independent energy tanks—magnetic energy $\\tfrac{1}{2}LI^2$ in the coil and electric energy $\\tfrac{1}{2}CV^2$ in the capacitor. Just like a mass bouncing on a spring, energy can trade back and forth between the two until resistance turns it into heat.",
        },
        {
          type: "p",
          text: "Every RLC circuit is governed by two benchmark rates. The undamped natural frequency $\\omega_0$ (in $\\text{rad/s}$, or $f_0 = \\omega_0 / 2\\pi$ in $\\text{Hz}$) is how fast $L$ and $C$ would trade energy if resistance vanished. The damping rate $\\alpha$ (in $\\text{s}^{-1}$) measures how quickly the resistor drains that motion away, and their ratio $\\zeta = \\alpha / \\omega_0$ sets the shape of the transient.",
        },
        {
          type: "math",
          tex: "\\omega_0 = \\frac{1}{\\sqrt{LC}}, \\qquad f_0 = \\frac{\\omega_0}{2\\pi}, \\qquad \\zeta = \\frac{\\alpha}{\\omega_0}",
        },
        {
          type: "p",
          text: "Notice that $\\omega_0$ depends only on $L$ and $C$—it is identical whether the parts are wired in series or in parallel. What flips between the two topologies is the damping formula $\\alpha$. In a series loop, everything shares one current $i$: raising $R$ burns more power $i^2 R$ and damps the loop faster. In a parallel bank, everything shares one voltage $v$: raising $R$ shrinks the shunt leak current $v/R$, so the circuit drains slower.",
        },
        {
          type: "math",
          tex: "\\alpha_{\\text{series}} = \\frac{R}{2L}, \\qquad \\alpha_{\\text{parallel}} = \\frac{1}{2RC}",
        },
        {
          type: "p",
          text: "Worked check: pair $L = 4\\text{ mH} = 4\\times 10^{-3}\\text{ H}$ with $C = 10\\text{ }\\mu\\text{F} = 10^{-5}\\text{ F}$. Their product is $LC = 4\\times 10^{-8}\\text{ s}^2$, giving $\\sqrt{LC} = 2\\times 10^{-4}\\text{ s}$, $\\omega_0 = 5000\\text{ rad/s}$, and $f_0 = 5000/(2\\pi) \\approx 795.8\\text{ Hz}$. Wired in series with $R = 24\\text{ }\\Omega$, $\\alpha_{\\text{series}} = 24/(2\\times 0.004) = 3000\\text{ s}^{-1}$ and $\\zeta = 3000/5000 = 0.6$. Wired in parallel with $R = 25\\text{ }\\Omega$, $\\alpha_{\\text{parallel}} = 1/(2\\times 25\\times 10^{-5}) = 2000\\text{ s}^{-1}$ and $\\zeta = 2000/5000 = 0.4$.",
        },
        {
          type: "callout",
          title: "Math pit stop: prefixes inside the square root",
          text: "Always convert millihenries ($1\\text{ mH} = 10^{-3}\\text{ H}$) and microfarads ($1\\text{ }\\mu\\text{F} = 10^{-6}\\text{ F}$) into plain henries and farads before multiplying inside $\\sqrt{LC}$. Remember that $\\text{mH}\\cdot\\mu\\text{F} = 10^{-9}\\text{ s}^2$, and divide $\\omega_0$ in $\\text{rad/s}$ by $2\\pi$ to obtain hertz.",
        },
        {
          type: "callout",
          title: "Before you start",
          text: RLC_FOOTER,
        },
      ],
      problems: [seriesOmegaAlphaProblem(), parallelOmegaAlphaProblem()],
    },
    {
      id: "over-under-critical",
      title: "Overdamped, critically damped, and underdamped",
      minutes: 16,
      summary:
        "Classify damping regimes by comparing α and ω₀, solve characteristic roots s² + 2αs + ω₀² = 0, and compute critical resistance R_crit.",
      kind: "play",
      blocks: [
        { type: "art", art: "rlc-cases" },
        {
          type: "p",
          text: "Walking KVL around a series RLC loop (or summing KCL at a parallel RLC node) produces a second-order differential equation whose exponential trial solutions $e^{st}$ must satisfy one compact quadratic—the characteristic equation:",
        },
        {
          type: "math",
          tex: "s^2 + 2\\alpha s + \\omega_0^2 = 0 \\quad\\Longrightarrow\\quad s_{1,2} = -\\alpha \\pm \\sqrt{\\alpha^2 - \\omega_0^2}",
        },
        {
          type: "p",
          text: "The sign inside the square root splits every RLC circuit into three distinct behaviors. When $\\alpha > \\omega_0$ ($\\zeta > 1$), the square root is real and positive, giving two distinct negative real roots $s_1, s_2$—the circuit is overdamped and settles smoothly without overshooting. When $\\alpha < \\omega_0$ ($\\zeta < 1$), the square root turns imaginary, giving complex conjugate roots $-\\alpha \\pm j\\omega_d$—the circuit is underdamped and rings around its target. Right on the knife-edge $\\alpha = \\omega_0$ ($\\zeta = 1$), both roots merge at $s = -\\alpha$—critically damped, reaching steady state as fast as possible without overshoot.",
        },
        {
          type: "p",
          text: "Setting $\\alpha = \\omega_0$ solves directly for the critical resistance $R_{\\text{crit}}$ where overshoot just disappears. Notice the square-root ratio $\\sqrt{L/C}$, which carries units of ohms and acts as the circuit's characteristic impedance:",
        },
        {
          type: "math",
          tex: "R_{\\text{crit,series}} = 2\\sqrt{\\frac{L}{C}}, \\qquad R_{\\text{crit,parallel}} = \\frac{1}{2}\\sqrt{\\frac{L}{C}}",
        },
        {
          type: "p",
          text: "Worked check: with $L = 4\\text{ mH}$ and $C = 10\\text{ }\\mu\\text{F}$, $\\sqrt{L/C} = \\sqrt{400} = 20\\text{ }\\Omega$, so $R_{\\text{crit,series}} = 40\\text{ }\\Omega$ and $R_{\\text{crit,parallel}} = 10\\text{ }\\Omega$. If we place $R = 50\\text{ }\\Omega > 40\\text{ }\\Omega$ in series, then $\\alpha = 50/(2\\times 0.004) = 6250\\text{ s}^{-1} > \\omega_0 = 5000\\text{ rad/s}$ (overdamped). Its characteristic roots are $s_{1,2} = -6250 \\pm \\sqrt{6250^2 - 5000^2} = -6250 \\pm 3750$, giving $s_1 = -2500\\text{ s}^{-1}$ (the slow tail) and $s_2 = -10000\\text{ s}^{-1}$ (the fast drop).",
        },
        {
          type: "callout",
          title: "Math pit stop: watch the inequality direction for R_crit",
          text: "In series, larger R increases damping, so R > R_crit is overdamped and R < R_crit rings. In parallel, larger R draws less shunt current and reduces damping, so R > R_crit rings (underdamped) while R < R_crit is overdamped.",
        },
      ],
      problems: [seriesOverdampedRootsProblem(), parallelRegimeRcritProblem()],
    },
    {
      id: "underdamped-ringing",
      title: "Underdamped ringing and quality factor Q",
      minutes: 15,
      summary:
        "Calculate the damped ringing frequency ω_d = √(ω₀² − α²), ringing period T_d = 2π/ω_d, decay envelope, and quality factor Q.",
      kind: "play",
      blocks: [
        { type: "art", art: "rlc-ringing" },
        {
          type: "p",
          text: "When an RLC circuit is underdamped ($\\alpha < \\omega_0$), the square root in the characteristic roots pulls out a $j = \\sqrt{-1}$ factor: $s_{1,2} = -\\alpha \\pm j\\omega_d$. By Euler's formula, $e^{(-\\alpha \\pm j\\omega_d)t}$ pairs a shrinking exponential envelope $e^{-\\alpha t}$ with sinusoidal oscillations at the damped ringing frequency $\\omega_d$:",
        },
        {
          type: "math",
          tex: "\\omega_d = \\sqrt{\\omega_0^2 - \\alpha^2}, \\qquad T_d = \\frac{2\\pi}{\\omega_d}, \\qquad \\tau_{\\text{env}} = \\frac{1}{\\alpha}",
        },
        {
          type: "p",
          text: "Resistance drags the oscillation slightly slower than the lossless frequency, so $\\omega_d < \\omega_0$ and the ringing period $T_d$ stretches slightly longer than $2\\pi/\\omega_0$. Meanwhile, the outer envelope decays like a first-order curve with time constant $\\tau_{\\text{env}} = 1/\\alpha$ (dropping to $36.8\\%$ after $1/\\alpha$ seconds and fading below $1\\%$ after $5/\\alpha$ seconds).",
        },
        {
          type: "p",
          text: "Engineers summarize how sharply a circuit rings with the dimensionless quality factor $Q$—roughly $2\\pi$ times the ratio of stored energy to energy lost per cycle. Higher $Q$ means sharper resonance and many oscillations before dying down; $Q = 0.5$ sits right on the critically damped boundary ($\\zeta = 1$):",
        },
        {
          type: "math",
          tex: "Q = \\frac{\\omega_0}{2\\alpha} = \\frac{1}{2\\zeta}, \\qquad Q_{\\text{series}} = \\frac{1}{R}\\sqrt{\\frac{L}{C}}, \\qquad Q_{\\text{parallel}} = R\\sqrt{\\frac{C}{L}}",
        },
        {
          type: "p",
          text: "Worked check: take a series RLC with $L = 4\\text{ mH}$, $C = 10\\text{ }\\mu\\text{F}$ ($\\omega_0 = 5000\\text{ rad/s}$), and $R = 24\\text{ }\\Omega$. Then $\\alpha = 3000\\text{ s}^{-1}$, $\\omega_d = \\sqrt{5000^2 - 3000^2} = 4000\\text{ rad/s}$, $T_d = 2\\pi / 4000 \\approx 1.571\\text{ ms}$, and $Q = 5000 / (2\\times 3000) \\approx 0.833$.",
        },
        {
          type: "callout",
          title: "Math pit stop: quadrature subtraction, not linear subtraction",
          text: "Damped frequency obeys the right-triangle identity ω_d² + α² = ω₀², so compute √(ω₀² − α²) rather than subtracting ω₀ − α. Only when α is tiny compared to ω₀ (high Q) does ω_d sit very close to ω₀.",
        },
      ],
      problems: [seriesRingingQProblem(), parallelRingingEnvelopeProblem()],
    },
    {
      id: "natural-vs-step-rlc",
      title: "Initial conditions, natural, and step response",
      minutes: 16,
      summary:
        "Apply continuity of v_C and i_L at t = 0⁺ to solve initial slopes dv_C/dt(0⁺) and di_L/dt(0⁺), and determine t → ∞ steady-state limits.",
      kind: "play",
      blocks: [
        { type: "art", art: "rlc-step" },
        {
          type: "p",
          text: "A second-order circuit needs two initial numbers—one for each energy tank—to lock down its full transient curve. Because capacitor current is $i_C = C\\,dv_C/dt$ and inductor voltage is $v_L = L\\,di_L/dt$, neither capacitor voltage nor inductor current can jump instantaneously unless an infinite spike occurs:",
        },
        {
          type: "math",
          tex: "v_C(0^+) = v_C(0^-), \\qquad i_L(0^+) = i_L(0^-)",
        },
        {
          type: "p",
          text: "Those two values are only half the launchpad: you also need the starting slopes $dv_C/dt(0^+)$ and $di_L/dt(0^+)$. Freeze the circuit at the instant $t = 0^+$ by treating the capacitor as a fixed voltage $v_C(0^+)$ and the inductor as a fixed current $i_L(0^+)$. Use KVL or KCL at $t = 0^+$ to find $i_C(0^+)$ and $v_L(0^+)$, then divide by $C$ and $L$:",
        },
        {
          type: "math",
          tex: "\\left.\\frac{dv_C}{dt}\\right|_{0^+} = \\frac{i_C(0^+)}{C}, \\qquad \\left.\\frac{di_L}{dt}\\right|_{0^+} = \\frac{v_L(0^+)}{L}",
        },
        {
          type: "p",
          text: "At the opposite end of time ($t \\to \\infty$), steady DC drives every derivative to zero. An ideal capacitor acts like an open circuit ($i_C(\\infty) = 0$) and an ideal inductor acts like a short wire ($v_L(\\infty) = 0$). In a series RLC driven by a constant step $V_s$, the open capacitor blocks final current ($i_L(\\infty) = 0$) and holds the entire supply ($v_C(\\infty) = V_s$). In a source-free parallel RLC (natural response), all stored energy eventually burns up in $R$, so both $v_C(\\infty) = 0$ and $i_L(\\infty) = 0$.",
        },
        {
          type: "p",
          text: "Worked check: a source-free parallel bank ($R = 25\\text{ }\\Omega$, $L = 4\\text{ mH}$, $C = 10\\text{ }\\mu\\text{F}$) starts with $v_C(0^-) = 10\\text{ V}$ and $i_L(0^-) = 0.2\\text{ A}$. Continuity keeps $v_C(0^+) = 10\\text{ V}$ and $i_L(0^+) = 0.2\\text{ A}$. The resistor draws $i_R(0^+) = 10/25 = 0.4\\text{ A}$, so KCL ($i_R + i_L + i_C = 0$) forces $i_C(0^+) = -0.6\\text{ A}$, giving $dv_C/dt(0^+) = -0.6/(10^{-5}) = -60000\\text{ V/s}$ and $di_L/dt(0^+) = 10/0.004 = 2500\\text{ A/s}$.",
        },
        {
          type: "callout",
          title: "KVL and KCL signs at t = 0⁺",
          text: "In a series loop driven by Vs with passive current iL(0⁺), KVL gives vL(0⁺) = Vs − iL(0⁺)·R − vC(0⁺). In a source-free parallel bank with passive branch currents leaving the top node, KCL gives iC(0⁺) = −(vC(0⁺)/R + iL(0⁺)).",
        },
      ],
      problems: [seriesStepInitialsProblem(), parallelNaturalInitialsProblem()],
    },
    {
      id: "boss-suspension-rlc",
      title: "Boss: tuning an RLC gate driver",
      minutes: 18,
      summary:
        "Find ω₀ and critical gate resistance R_crit for zero overshoot, compute underdamped α and ω_d when R is too small, and verify initial di/dt and v_C(t).",
      kind: "play",
      boss: true,
      blocks: [
        { type: "art", art: "rlc-boss" },
        {
          type: "p",
          text: "A fast MOSFET gate-drive trace forms a series RLC loop: the driver switches cleanly from $0\\text{ V}$ to a step voltage $V_s$ at $t = 0$ (starting from rest: $v_C(0^-) = 0\\text{ V}$, $i_L(0^-) = 0\\text{ A}$), pushing current through series damping resistor $R$ and parasitic trace inductance $L$ to charge the gate capacitance $C$. If $R$ is smaller than $R_{\\text{crit}}$, the gate voltage overshoots and rings; tuning $R$ to $R_{\\text{crit}}$ delivers the fastest rise with zero overshoot.",
        },
        {
          type: "math",
          tex: "\\omega_0 = \\frac{1}{\\sqrt{LC}}, \\qquad R_{\\text{crit}} = 2\\sqrt{\\frac{L}{C}}, \\qquad \\alpha = \\frac{R}{2L}, \\qquad \\omega_d = \\sqrt{\\omega_0^2 - \\alpha^2}",
        },
        {
          type: "p",
          text: "For the underdamped step response starting from rest ($v_C(0) = 0$, $i_L(0) = 0$), both continuity conditions hold when the cosine and sine terms balance the initial slope:",
        },
        {
          type: "math",
          tex: "\\left.\\frac{di_L}{dt}\\right|_{0^+} = \\frac{V_s}{L}, \\qquad v_C(t) = V_s\\left[1 - e^{-\\alpha t}\\left(\\cos(\\omega_d t) + \\frac{\\alpha}{\\omega_d}\\sin(\\omega_d t)\\right)\\right]",
        },
        {
          type: "callout",
          title: "Badge",
          text: "Clear both stages of the gate-driver tuning check with at least one step solved without opening the worked solution to earn the boss bonus and unlock the Damping Tuner badge.",
        },
      ],
      problems: [bossGateTuningProblem(), bossGateWaveformProblem()],
    },
  ],
};

// --- Lesson 1 problems ---

function seriesOmegaAlphaProblem(): Problem {
  return {
    id: "series-omega-alpha",
    title: "Guided: series RLC natural frequency and damping",
    intro:
      "A series RLC circuit has $R = {rOhms}\\text{ }\\Omega$, $L = {lMh}\\text{ mH}$, and $C = {cUf}\\text{ }\\mu\\text{F}$ driven by a ${vStep}\\text{ V}$ step.",
    generate: (rng) => ({ ...pick(rng, SERIES_OMEGA_SETS) }),
    schematic: (v) =>
      rlcSchematic(
        "series",
        v.rOhms!,
        v.lMh!,
        v.cUf!,
        `Series RLC with Vs = ${v.vStep} V, R = ${v.rOhms} Ω, L = ${v.lMh} mH, C = ${v.cUf} µF`,
        { stepVolts: v.vStep, noteLabel: "Series RLC" },
      ),
    steps: [
      num(
        "omega0",
        "Compute the undamped natural angular frequency $\\omega_0 = 1/\\sqrt{LC}$.",
        "rad/s",
        [
          "Convert inductance from millihenries and capacitance from microfarads into henries and farads first.",
          "Multiply L times C, take the square root, then take the reciprocal.",
          "Compute 1 / sqrt(({lMh} × 10⁻³) × ({cUf} × 10⁻⁶)).",
        ],
        "$\\omega_0 = \\frac{1}{\\sqrt{({lMh}\\times 10^{-3})({cUf}\\times 10^{-6})}}$ rad/s.",
        "1 / sqrt(lMh * 1e-3 * cUf * 1e-6)",
        [
          {
            value: "sqrt(lMh * 1e-3 * cUf * 1e-6)",
            message: "That is √(LC) in seconds per radian. Take its reciprocal 1 / √(LC) for ω₀ in rad/s.",
          },
          {
            value: "1 / (lMh * 1e-3 * cUf * 1e-6)",
            message: "Remember the square root in the denominator: ω₀ = 1 / √(LC), not 1 / (LC).",
          },
          {
            value: "1 / sqrt(lMh * cUf)",
            message: "Convert {lMh} mH to henries (× 10⁻³) and {cUf} µF to farads (× 10⁻⁶) before taking the root.",
          },
        ],
      ),
      num(
        "f0",
        "Convert that natural frequency $\\omega_0$ into $f_0$ in hertz.",
        "Hz",
        [
          "One full cycle spans 2π radians, so cycles per second is smaller than radians per second.",
          "Divide your angular frequency ω₀ by 2π.",
          "Take ω₀ from the previous step and divide by (2 × π).",
        ],
        "$f_0 = \\frac{\\omega_0}{2\\pi}$ hertz.",
        "1 / (2 * pi * sqrt(lMh * 1e-3 * cUf * 1e-6))",
        [
          {
            value: "(2 * pi) / sqrt(lMh * 1e-3 * cUf * 1e-6)",
            message: "To turn rad/s into Hz, divide ω₀ by 2π rather than multiplying by 2π.",
          },
          {
            value: "1 / sqrt(lMh * 1e-3 * cUf * 1e-6)",
            message: "That is still ω₀ in rad/s. Divide by 2π to convert to Hz.",
          },
        ],
      ),
      num(
        "alpha-series",
        "What is the series damping rate $\\alpha = R/(2L)$ in $\\text{s}^{-1}$?",
        "",
        [
          "In a series loop, damping grows with resistance and shrinks with inductance.",
          "Use the series damping formula α = R / (2L), with L in henries.",
          "Divide {rOhms} Ω by (2 × {lMh} × 10⁻³ H).",
        ],
        "$\\alpha = \\frac{{rOhms}}{2({lMh}\\times 10^{-3})}$ s$^{-1}$.",
        "rOhms / (2 * lMh * 1e-3)",
        [
          {
            value: "rOhms / (lMh * 1e-3)",
            message: "Include the factor of 2 in the denominator: series α is R / (2L), not R / L.",
          },
          {
            value: "1 / (2 * rOhms * cUf * 1e-6)",
            message: "1 / (2RC) is the parallel RLC damping formula. This circuit is in series, so use R / (2L).",
          },
          {
            value: "rOhms / (2 * lMh)",
            message: "Convert {lMh} mH to henries (× 10⁻³) so α comes out in s⁻¹.",
          },
        ],
      ),
      num(
        "zeta",
        "Finally, what is the dimensionless damping ratio $\\zeta = \\alpha / \\omega_0$?",
        "",
        [
          "Compare the damping rate α directly against the natural frequency ω₀.",
          "Divide your series damping rate α by your natural angular frequency ω₀.",
          "Take the ratio of α from the third step to ω₀ from the first step.",
        ],
        "$\\zeta = \\frac{\\alpha}{\\omega_0}$ (dimensionless).",
        "(rOhms / (2 * lMh * 1e-3)) / (1 / sqrt(lMh * 1e-3 * cUf * 1e-6))",
        [
          {
            value: "(1 / sqrt(lMh * 1e-3 * cUf * 1e-6)) / (rOhms / (2 * lMh * 1e-3))",
            message: "That ratio is upside down (ω₀ / α). Damping ratio is ζ = α / ω₀.",
          },
          {
            value: "(rOhms / (lMh * 1e-3)) / (1 / sqrt(lMh * 1e-3 * cUf * 1e-6))",
            message: "Keep the factor of 2 in α = R / (2L) when dividing by ω₀.",
          },
        ],
      ),
    ],
  };
}

function parallelOmegaAlphaProblem(): Problem {
  return {
    id: "parallel-omega-alpha",
    title: "Your turn: parallel RLC natural frequency and damping",
    intro:
      "Now the three elements sit in parallel across the same two nodes: $R = {rOhms}\\text{ }\\Omega$, $L = {lMh}\\text{ mH}$, and $C = {cUf}\\text{ }\\mu\\text{F}$.",
    generate: (rng) => ({ ...pick(rng, PARALLEL_OMEGA_SETS) }),
    schematic: (v) =>
      rlcSchematic(
        "parallel",
        v.rOhms!,
        v.lMh!,
        v.cUf!,
        `Parallel RLC bank with R = ${v.rOhms} Ω, L = ${v.lMh} mH, C = ${v.cUf} µF`,
        { noteLabel: "Parallel RLC" },
      ),
    steps: [
      num(
        "omega0-par",
        "Find the natural angular frequency $\\omega_0$ of this parallel RLC bank.",
        "rad/s",
        [
          "Natural frequency depends only on the LC energy pair, not on whether R is series or parallel.",
          "Use ω₀ = 1 / √(LC) with L in henries and C in farads.",
          "Compute 1 / sqrt(({lMh} × 10⁻³) × ({cUf} × 10⁻⁶)).",
        ],
        "$\\omega_0 = \\frac{1}{\\sqrt{({lMh}\\times 10^{-3})({cUf}\\times 10^{-6})}}$ rad/s.",
        "1 / sqrt(lMh * 1e-3 * cUf * 1e-6)",
        [
          {
            value: "sqrt(lMh * 1e-3 * cUf * 1e-6)",
            message: "That is √(LC) in seconds; invert it to get ω₀ in rad/s.",
          },
          {
            value: "1 / (lMh * 1e-3 * cUf * 1e-6)",
            message: "Do not drop the square root around L · C in ω₀ = 1 / √(LC).",
          },
          {
            value: "1 / sqrt(lMh * cUf)",
            message: "Convert {lMh} mH and {cUf} µF into plain H and F before taking the square root.",
          },
        ],
      ),
      num(
        "alpha-par",
        "What is the parallel damping rate $\\alpha = 1/(2RC)$ in $\\text{s}^{-1}$?",
        "",
        [
          "In parallel, larger resistance lets less current leak away, so R sits in the denominator alongside C.",
          "Use the parallel damping formula α = 1 / (2 · R · C) with C in farads.",
          "Divide 1 by (2 × {rOhms} Ω × {cUf} × 10⁻⁶ F).",
        ],
        "$\\alpha = \\frac{1}{2({rOhms})({cUf}\\times 10^{-6})}$ s$^{-1}$.",
        "1 / (2 * rOhms * cUf * 1e-6)",
        [
          {
            value: "rOhms / (2 * lMh * 1e-3)",
            message: "R / (2L) is for a series loop. For a parallel RLC bank, use α = 1 / (2RC).",
          },
          {
            value: "1 / (rOhms * cUf * 1e-6)",
            message: "Remember the factor of 2 in the denominator: parallel α is 1 / (2RC), not 1 / (RC).",
          },
          {
            value: "1 / (2 * rOhms * cUf)",
            message: "Convert {cUf} µF to farads (× 10⁻⁶) before multiplying in 2RC.",
          },
        ],
      ),
      num(
        "zeta-par",
        "Compute the damping ratio $\\zeta = \\alpha / \\omega_0$ for this parallel circuit.",
        "",
        [
          "Compare your parallel damping rate α against the natural frequency ω₀.",
          "Compute ζ = α / ω₀ using your results from the two previous steps.",
          "Divide the parallel α from step 2 by ω₀ from step 1.",
        ],
        "$\\zeta = \\frac{\\alpha}{\\omega_0}$.",
        "(1 / (2 * rOhms * cUf * 1e-6)) / (1 / sqrt(lMh * 1e-3 * cUf * 1e-6))",
        [
          {
            value: "(1 / sqrt(lMh * 1e-3 * cUf * 1e-6)) / (1 / (2 * rOhms * cUf * 1e-6))",
            message: "That is inverted (ω₀ / α). Damping ratio is ζ = α / ω₀.",
          },
          {
            value: "(rOhms / (2 * lMh * 1e-3)) / (1 / sqrt(lMh * 1e-3 * cUf * 1e-6))",
            message: "That used series α = R/(2L). Use your parallel damping α = 1/(2RC) in the numerator.",
          },
        ],
      ),
    ],
  };
}

// --- Lesson 2 problems ---

function seriesOverdampedRootsProblem(): Problem {
  return {
    id: "series-regime-roots",
    title: "Guided: damping classification and characteristic roots",
    intro:
      "A series RLC circuit with $R = {rOhms}\\text{ }\\Omega$, $L = {lMh}\\text{ mH}$, and $C = {cUf}\\text{ }\\mu\\text{F}$ is switched onto ${vStep}\\text{ V}$.",
    generate: (rng) => ({ ...pick(rng, SERIES_OVER_SETS) }),
    schematic: (v) =>
      rlcSchematic(
        "series",
        v.rOhms!,
        v.lMh!,
        v.cUf!,
        `Overdamped series RLC with Vs = ${v.vStep} V, R = ${v.rOhms} Ω, L = ${v.lMh} mH, C = ${v.cUf} µF`,
        { stepVolts: v.vStep, noteLabel: "Series overdamped" },
      ),
    steps: [
      choice(
        "regime-series",
        "Compare $\\alpha = R/(2L)$ to $\\omega_0 = 1/\\sqrt{LC}$. Which damping regime describes this series circuit?",
        [
          { id: "overdamped", label: "Overdamped (α > ω₀, two distinct negative real roots)" },
          { id: "critical", label: "Critically damped (α = ω₀, one repeated real root)" },
          { id: "underdamped", label: "Underdamped (α < ω₀, complex conjugate ringing roots)" },
        ],
        "overdamped",
        [
          "Compute α = R/(2L) and ω₀ = 1/√(LC) first, then compare which rate is larger.",
          "When α exceeds ω₀, the square-root discriminant α² − ω₀² is positive.",
          "Check whether the series damping rate beats the natural frequency here.",
        ],
        "Here $\\alpha > \\omega_0$ (and $R > 2\\sqrt{L/C}$), making $\\alpha^2 - \\omega_0^2 > 0$ so the circuit is overdamped with two real negative roots.",
        {
          critical: "Critically damped happens only at the exact equality α = ω₀. Here α is strictly larger than ω₀.",
          underdamped: "Underdamped requires α < ω₀ (or R < 2√(L/C)). Here series resistance pushes α above ω₀.",
        },
      ),
      num(
        "rcrit-series",
        "What series resistance $R_{\\text{crit}} = 2\\sqrt{L/C}$ would make this same LC pair critically damped?",
        "Ω",
        [
          "Set the series damping rate R / (2L) equal to ω₀ = 1 / √(LC) and solve for R.",
          "Use R_crit = 2 · √(L / C) with L in henries and C in farads.",
          "Multiply 2 by sqrt(({lMh} × 10⁻³) / ({cUf} × 10⁻⁶)).",
        ],
        "$R_{\\text{crit}} = 2\\sqrt{\\frac{{lMh}\\times 10^{-3}}{{cUf}\\times 10^{-6}}}$ ohms.",
        "2 * sqrt((lMh * 1e-3) / (cUf * 1e-6))",
        [
          {
            value: "0.5 * sqrt((lMh * 1e-3) / (cUf * 1e-6))",
            message: "0.5√(L/C) is the parallel critical resistance. For a series loop, R_crit is 2√(L/C).",
          },
          {
            value: "sqrt((lMh * 1e-3) / (cUf * 1e-6))",
            message: "Multiply √(L/C) by 2 to get series R_crit = 2√(L/C).",
          },
          {
            value: "2 * sqrt((cUf * 1e-6) / (lMh * 1e-3))",
            message: "The ratio inside the root is upside down: use √(L/C), not √(C/L).",
          },
        ],
      ),
      num(
        "s1-slow",
        "Find the slower (less negative) characteristic root $s_1 = -\\alpha + \\sqrt{\\alpha^2 - \\omega_0^2}$, in $\\text{s}^{-1}$.",
        "",
        [
          "Evaluate α = R/(2L) and ω₀ = 1/√(LC), then plug both into the quadratic formula s = −α ± √(α² − ω₀²).",
          "The slower root uses the plus sign in front of the square root so it sits closer to zero.",
          "Compute −α + sqrt(α² − ω₀²) using {rOhms} Ω, {lMh} mH, and {cUf} µF.",
        ],
        "$s_1 = -\\alpha + \\sqrt{\\alpha^2 - \\omega_0^2}$ s$^{-1}$ (negative, closer to zero than $s_2$).",
        "-(rOhms / (2 * lMh * 1e-3)) + sqrt((rOhms / (2 * lMh * 1e-3))^2 - 1 / (lMh * 1e-3 * cUf * 1e-6))",
        [
          {
            value: "-(rOhms / (2 * lMh * 1e-3)) - sqrt((rOhms / (2 * lMh * 1e-3))^2 - 1 / (lMh * 1e-3 * cUf * 1e-6))",
            message: "That is the faster (more negative) root s₂ with the minus sign. The slower root s₁ uses +√(α² − ω₀²).",
          },
          {
            value: "-(rOhms / (2 * lMh * 1e-3))",
            message: "−α is only the midpoint (or critical root). Add √(α² − ω₀²) for s₁.",
          },
          {
            value: "(rOhms / (2 * lMh * 1e-3)) + sqrt((rOhms / (2 * lMh * 1e-3))^2 - 1 / (lMh * 1e-3 * cUf * 1e-6))",
            message: "Keep the minus sign in −α: a passive RLC circuit has negative roots so transients decay.",
          },
        ],
      ),
      num(
        "s2-fast",
        "Find the faster (more negative) characteristic root $s_2 = -\\alpha - \\sqrt{\\alpha^2 - \\omega_0^2}$, in $\\text{s}^{-1}$.",
        "",
        [
          "Take the other branch of the quadratic formula for the same α and ω₀.",
          "Subtract √(α² − ω₀²) from −α to get the faster-decaying root.",
          "Compute −α − sqrt(α² − ω₀²) using {rOhms} Ω, {lMh} mH, and {cUf} µF.",
        ],
        "$s_2 = -\\alpha - \\sqrt{\\alpha^2 - \\omega_0^2}$ s$^{-1}$.",
        "-(rOhms / (2 * lMh * 1e-3)) - sqrt((rOhms / (2 * lMh * 1e-3))^2 - 1 / (lMh * 1e-3 * cUf * 1e-6))",
        [
          {
            value: "-(rOhms / (2 * lMh * 1e-3)) + sqrt((rOhms / (2 * lMh * 1e-3))^2 - 1 / (lMh * 1e-3 * cUf * 1e-6))",
            message: "That is the slower root s₁ from the previous step. Subtract √(α² − ω₀²) for s₂.",
          },
          {
            value: "-(rOhms / (2 * lMh * 1e-3))",
            message: "Include the −√(α² − ω₀²) term rather than stopping at −α.",
          },
        ],
      ),
    ],
  };
}

function parallelRegimeRcritProblem(): Problem {
  return {
    id: "parallel-regime-rcrit",
    title: "Your turn: critical resistance and regime in parallel RLC",
    intro:
      "A parallel RLC network uses $R = {rOhms}\\text{ }\\Omega$, $L = {lMh}\\text{ mH}$, and $C = {cUf}\\text{ }\\mu\\text{F}$.",
    generate: (rng) => ({ ...pick(rng, PARALLEL_REGIME_SETS) }),
    schematic: (v) =>
      rlcSchematic(
        "parallel",
        v.rOhms!,
        v.lMh!,
        v.cUf!,
        `Parallel RLC network with R = ${v.rOhms} Ω, L = ${v.lMh} mH, C = ${v.cUf} µF`,
        { noteLabel: "Parallel check" },
      ),
    steps: [
      num(
        "rcrit-par",
        "First find the critical resistance $R_{\\text{crit}} = \\tfrac{1}{2}\\sqrt{L/C}$ for this parallel LC tank.",
        "Ω",
        [
          "Set the parallel damping rate 1 / (2RC) equal to ω₀ = 1 / √(LC) and solve for R.",
          "Use R_crit,parallel = 0.5 · √(L / C) with L in henries and C in farads.",
          "Convert {lMh} mH to henries and {cUf} µF to farads, take √(L / C), and multiply by 0.5.",
        ],
        "$R_{\\text{crit,parallel}} = \\tfrac{1}{2}\\sqrt{\\frac{{lMh}\\times 10^{-3}}{{cUf}\\times 10^{-6}}}$ ohms.",
        "0.5 * sqrt((lMh * 1e-3) / (cUf * 1e-6))",
        [
          {
            value: "2 * sqrt((lMh * 1e-3) / (cUf * 1e-6))",
            message: "2√(L/C) is the series critical resistance. In parallel, R_crit is 0.5√(L/C).",
          },
          {
            value: "sqrt((lMh * 1e-3) / (cUf * 1e-6))",
            message: "Multiply √(L/C) by 0.5 to get the parallel critical resistance.",
          },
          {
            value: "0.5 * sqrt((cUf * 1e-6) / (lMh * 1e-3))",
            message: "Keep inductance on top inside the root: √(L/C), not √(C/L).",
          },
        ],
      ),
      choice(
        "regime-par",
        "The installed parallel resistor is $R = {rOhms}\\text{ }\\Omega$, which is larger than $R_{\\text{crit}}$. Which damping regime is this parallel circuit in?",
        [
          { id: "underdamped", label: "Underdamped (larger parallel R means smaller α < ω₀, so it rings)" },
          { id: "overdamped", label: "Overdamped (larger R always means α > ω₀)" },
          { id: "critical", label: "Critically damped (α equals ω₀)" },
        ],
        "underdamped",
        [
          "Remember how R enters the parallel damping formula α = 1 / (2RC).",
          "Making R larger in parallel shrinks α below ω₀, making ζ < 1.",
          "Think about whether less shunt current in R lets the LC tank bounce or stops it.",
        ],
        "Because $\\alpha_{\\text{parallel}} = 1/(2RC)$ drops as $R$ rises, $R > R_{\\text{crit}}$ pushes $\\alpha < \\omega_0$ and makes the parallel tank underdamped.",
        {
          overdamped: "That rule fits series RLC. In parallel, raising R shrinks shunt current v/R, so damping α = 1/(2RC) drops below ω₀ and the circuit rings.",
          critical: "Critical damping happens only when R equals R_crit exactly; here R is strictly larger than R_crit.",
        },
      ),
      num(
        "zeta-par",
        "Confirm your classification by computing the damping ratio $\\zeta = \\alpha / \\omega_0$.",
        "",
        [
          "Find α = 1/(2RC) and ω₀ = 1/√(LC) in base SI units, then take their ratio.",
          "Or use the parallel identity ζ = R_crit / R = √(L/C) / (2R).",
          "Divide parallel α = 1 / (2 × {rOhms} × {cUf} × 10⁻⁶) by ω₀.",
        ],
        "$\\zeta = \\frac{\\alpha}{\\omega_0} = \\frac{R_{\\text{crit}}}{R}$ (smaller than $1$).",
        "(1 / (2 * rOhms * cUf * 1e-6)) / (1 / sqrt(lMh * 1e-3 * cUf * 1e-6))",
        [
          {
            value: "(1 / sqrt(lMh * 1e-3 * cUf * 1e-6)) / (1 / (2 * rOhms * cUf * 1e-6))",
            message: "That inverted ratio (ω₀ / α) is bigger than 1. Compute ζ = α / ω₀.",
          },
          {
            value: "(rOhms / (2 * lMh * 1e-3)) / (1 / sqrt(lMh * 1e-3 * cUf * 1e-6))",
            message: "That used series damping R/(2L). For parallel RLC, use α = 1/(2RC).",
          },
        ],
      ),
    ],
  };
}

// --- Lesson 3 problems ---

function seriesRingingQProblem(): Problem {
  return {
    id: "series-ringing-q",
    title: "Guided: ringing frequency, period, and quality factor Q",
    intro:
      "An underdamped series RLC filter uses $R = {rOhms}\\text{ }\\Omega$, $L = {lMh}\\text{ mH}$, and $C = {cUf}\\text{ }\\mu\\text{F}$ on a ${vStep}\\text{ V}$ step.",
    generate: (rng) => ({ ...pick(rng, SERIES_RINGING_SETS) }),
    schematic: (v) =>
      rlcSchematic(
        "series",
        v.rOhms!,
        v.lMh!,
        v.cUf!,
        `Underdamped series RLC with Vs = ${v.vStep} V, R = ${v.rOhms} Ω, L = ${v.lMh} mH, C = ${v.cUf} µF`,
        { stepVolts: v.vStep, noteLabel: "Series ringing" },
      ),
    steps: [
      num(
        "omega0",
        "First find the undamped natural angular frequency $\\omega_0 = 1/\\sqrt{LC}$.",
        "rad/s",
        [
          "Convert millihenries and microfarads to base henries and farads.",
          "Compute ω₀ = 1 / √(L · C).",
          "Evaluate 1 / sqrt(({lMh} × 10⁻³) × ({cUf} × 10⁻⁶)).",
        ],
        "$\\omega_0 = \\frac{1}{\\sqrt{({lMh}\\times 10^{-3})({cUf}\\times 10^{-6})}}$ rad/s.",
        "1 / sqrt(lMh * 1e-3 * cUf * 1e-6)",
        [
          {
            value: "sqrt(lMh * 1e-3 * cUf * 1e-6)",
            message: "That is √(LC) in seconds; invert it to get ω₀ in rad/s.",
          },
          {
            value: "1 / (lMh * 1e-3 * cUf * 1e-6)",
            message: "Include the square root in ω₀ = 1 / √(LC).",
          },
        ],
      ),
      num(
        "omegad",
        "Compute the series damping $\\alpha = R/(2L)$, then find the damped ringing frequency $\\omega_d = \\sqrt{\\omega_0^2 - \\alpha^2}$.",
        "rad/s",
        [
          "Damping pulls the oscillation speed down below ω₀ via the right-triangle relation ω_d² + α² = ω₀².",
          "Compute α = {rOhms} / (2 · {lMh} × 10⁻³), then evaluate √(ω₀² − α²).",
          "Square ω₀ from step 1, subtract α², and take the square root.",
        ],
        "$\\omega_d = \\sqrt{\\omega_0^2 - \\alpha^2}$ rad/s.",
        "sqrt(1 / (lMh * 1e-3 * cUf * 1e-6) - (rOhms / (2 * lMh * 1e-3))^2)",
        [
          {
            value: "1 / sqrt(lMh * 1e-3 * cUf * 1e-6)",
            message: "That is the undamped natural frequency ω₀. Damping slows the oscillation to √(ω₀² − α²).",
          },
          {
            value: "1 / sqrt(lMh * 1e-3 * cUf * 1e-6) - rOhms / (2 * lMh * 1e-3)",
            message: "Combine ω₀ and α in quadrature √(ω₀² − α²), not by subtracting ω₀ − α directly.",
          },
          {
            value: "sqrt(1 / (lMh * 1e-3 * cUf * 1e-6) + (rOhms / (2 * lMh * 1e-3))^2)",
            message: "Subtract α² inside the root rather than adding it: damping slows ringing down below ω₀.",
          },
        ],
      ),
      num(
        "td",
        "What is the ringing period $T_d = 2\\pi / \\omega_d$ between consecutive peaks?",
        "s",
        [
          "One complete ringing cycle covers 2π radians at angular speed ω_d.",
          "Divide 2π by your damped angular frequency ω_d.",
          "Compute (2 × π) divided by ω_d from the previous step.",
        ],
        "$T_d = \\frac{2\\pi}{\\omega_d}$ seconds.",
        "2 * pi / sqrt(1 / (lMh * 1e-3 * cUf * 1e-6) - (rOhms / (2 * lMh * 1e-3))^2)",
        [
          {
            value: "1 / sqrt(1 / (lMh * 1e-3 * cUf * 1e-6) - (rOhms / (2 * lMh * 1e-3))^2)",
            message: "Remember the 2π factor in T_d = 2π / ω_d because ω_d is in rad/s, not Hz.",
          },
          {
            value: "2 * pi * sqrt(lMh * 1e-3 * cUf * 1e-6)",
            message: "That uses the undamped period 2π / ω₀ instead of the stretched damped period 2π / ω_d.",
          },
          {
            value: "sqrt(1 / (lMh * 1e-3 * cUf * 1e-6) - (rOhms / (2 * lMh * 1e-3))^2) / (2 * pi)",
            message: "ω_d / (2π) is the damped frequency f_d in hertz, not the period T_d in seconds.",
          },
        ],
      ),
      num(
        "q-series",
        "What is the dimensionless quality factor $Q = \\omega_0 / (2\\alpha)$ of this series RLC circuit?",
        "",
        [
          "Quality factor compares natural frequency ω₀ to twice the damping rate α (or equals 1/(2ζ)).",
          "Use Q = ω₀ / (2α), which also equals (1 / R) · √(L / C) for a series loop.",
          "Divide ω₀ by (2 × α), or divide √(({lMh} × 10⁻³)/({cUf} × 10⁻⁶)) by {rOhms} Ω.",
        ],
        "$Q = \\frac{\\omega_0}{2\\alpha} = \\frac{1}{{rOhms}}\\sqrt{\\frac{{lMh}\\times 10^{-3}}{{cUf}\\times 10^{-6}}}$.",
        "(1 / rOhms) * sqrt((lMh * 1e-3) / (cUf * 1e-6))",
        [
          {
            value: "(1 / sqrt(lMh * 1e-3 * cUf * 1e-6)) / (rOhms / (2 * lMh * 1e-3))",
            message: "That is 1/ζ = ω₀/α, missing the factor of 2 in Q = ω₀ / (2α).",
          },
          {
            value: "(rOhms / (2 * lMh * 1e-3)) / (2 / sqrt(lMh * 1e-3 * cUf * 1e-6))",
            message: "Check which goes on top: higher Q means less damping, so ω₀ belongs in the numerator.",
          },
          {
            value: "rOhms * sqrt((cUf * 1e-6) / (lMh * 1e-3))",
            message: "R√(C/L) is the parallel Q formula. For a series RLC loop, Q = (1/R)√(L/C).",
          },
        ],
      ),
    ],
  };
}

function parallelRingingEnvelopeProblem(): Problem {
  return {
    id: "underdamped-envelope-q",
    title: "Your turn: parallel tank ringing and envelope decay",
    intro:
      "An underdamped parallel RLC tank has $R = {rOhms}\\text{ }\\Omega$, $L = {lMh}\\text{ mH}$, and $C = {cUf}\\text{ }\\mu\\text{F}$.",
    generate: (rng) => ({ ...pick(rng, PARALLEL_RINGING_SETS) }),
    schematic: (v) =>
      rlcSchematic(
        "parallel",
        v.rOhms!,
        v.lMh!,
        v.cUf!,
        `Underdamped parallel tank with R = ${v.rOhms} Ω, L = ${v.lMh} mH, C = ${v.cUf} µF`,
        { noteLabel: "Parallel ringing" },
      ),
    steps: [
      num(
        "omegad-par",
        "Find the damped ringing angular frequency $\\omega_d = \\sqrt{\\omega_0^2 - \\alpha^2}$ for this parallel RLC tank.",
        "rad/s",
        [
          "First find ω₀ = 1/√(LC) and parallel α = 1/(2RC) in base SI units.",
          "Combine them with ω_d = √(ω₀² − α²).",
          "Compute sqrt(1/({lMh}×10⁻³ × {cUf}×10⁻⁶) − (1/(2 × {rOhms} × {cUf}×10⁻⁶))²).",
        ],
        "$\\omega_d = \\sqrt{\\omega_0^2 - \\alpha^2}$ rad/s using $\\alpha = 1/(2RC)$.",
        "sqrt(1 / (lMh * 1e-3 * cUf * 1e-6) - (1 / (2 * rOhms * cUf * 1e-6))^2)",
        [
          {
            value: "1 / sqrt(lMh * 1e-3 * cUf * 1e-6)",
            message: "That is the undamped frequency ω₀. Subtract α² inside the square root to get ω_d.",
          },
          {
            value: "sqrt(1 / (lMh * 1e-3 * cUf * 1e-6) + (1 / (2 * rOhms * cUf * 1e-6))^2)",
            message: "Subtract α² inside the square root instead of adding it: damping slows ringing down below ω₀.",
          },
          {
            value: "1 / sqrt(lMh * 1e-3 * cUf * 1e-6) - 1 / (2 * rOhms * cUf * 1e-6)",
            message: "Use Pythagorean quadrature √(ω₀² − α²) rather than plain subtraction ω₀ − α.",
          },
        ],
      ),
      num(
        "q-par",
        "What is the parallel quality factor $Q = \\omega_0 / (2\\alpha) = R\\sqrt{C/L}$?",
        "",
        [
          "Higher parallel resistance loses less shunt energy per cycle, raising Q.",
          "Use Q_parallel = R · √(C / L) (or ω₀ / (2α)).",
          "Multiply {rOhms} Ω by sqrt(({cUf} × 10⁻⁶) / ({lMh} × 10⁻³)).",
        ],
        "$Q = {rOhms}\\sqrt{\\frac{{cUf}\\times 10^{-6}}{{lMh}\\times 10^{-3}}}$.",
        "rOhms * sqrt((cUf * 1e-6) / (lMh * 1e-3))",
        [
          {
            value: "(1 / rOhms) * sqrt((lMh * 1e-3) / (cUf * 1e-6))",
            message: "(1/R)√(L/C) is the series Q formula. In parallel, Q = R√(C/L).",
          },
          {
            value: "2 * rOhms * sqrt((cUf * 1e-6) / (lMh * 1e-3))",
            message: "Keep the factor of 2 in Q = ω₀ / (2α), which gives R√(C/L) without an extra 2.",
          },
        ],
      ),
      num(
        "tau-env",
        "What is the envelope decay time constant $\\tau_{\\text{env}} = 1/\\alpha$ (the time for $e^{-\\alpha t}$ to fall to $e^{-1}$)?",
        "s",
        [
          "In an underdamped response e^(−αt) cos(ω_d t + φ), the exponential amplitude envelope decays at rate α.",
          "Invert parallel α = 1 / (2RC) to get τ_env = 1 / α = 2 · R · C.",
          "Multiply 2 × {rOhms} Ω × ({cUf} × 10⁻⁶ F).",
        ],
        "$\\tau_{\\text{env}} = \\frac{1}{\\alpha} = 2RC$ seconds.",
        "2 * rOhms * cUf * 1e-6",
        [
          {
            value: "rOhms * cUf * 1e-6",
            message: "RC misses the factor of 2 from α = 1/(2RC); the envelope time constant is 2RC.",
          },
          {
            value: "sqrt(lMh * 1e-3 * cUf * 1e-6)",
            message: "√(LC) is 1/ω₀ (oscillation timescale), whereas envelope decay uses 1/α = 2RC.",
          },
        ],
      ),
    ],
  };
}

// --- Lesson 4 problems ---

function seriesStepInitialsProblem(): Problem {
  return {
    id: "series-step-initials",
    title: "Guided: initial slopes and steady state in series RLC",
    intro:
      "A series circuit ($R = {rOhms}\\text{ }\\Omega$, $L = {lMh}\\text{ mH}$, $C = {cUf}\\text{ }\\mu\\text{F}$) initially has $v_C(0^-) = {vC0}\\text{ V}$ and $i_L(0^-) = {iL0}\\text{ A}$. At $t = 0$, a switch applies a constant $V_s = {vStep}\\text{ V}$ step.",
    generate: (rng) => ({ ...pick(rng, SERIES_INIT_SETS) }),
    schematic: (v) =>
      rlcSchematic(
        "series",
        v.rOhms!,
        v.lMh!,
        v.cUf!,
        `Series RLC with Vs = ${v.vStep} V, initial vC(0-) = ${v.vC0} V, iL(0-) = ${v.iL0} A`,
        { stepVolts: v.vStep, noteLabel: "Series step" },
      ),
    steps: [
      num(
        "vc0-plus",
        "Right after switching, what is the capacitor voltage $v_C(0^+)$?",
        "V",
        [
          "A capacitor stores energy in its electric field, so its voltage cannot jump instantaneously.",
          "Apply voltage continuity across the switching instant: vC(0⁺) = vC(0⁻).",
          "Read the pre-switch capacitor voltage directly from the problem setup.",
        ],
        "By continuity, $v_C(0^+) = v_C(0^-) = {vC0}\\text{ V}$.",
        "vC0",
        [
          {
            value: "vStep",
            message: "The step voltage {vStep} V appears at the source, not instantly across the capacitor. Capacitor voltage is continuous.",
          },
          {
            value: "vStep - vC0",
            message: "Do not subtract from the source here; v_C(0⁺) simply keeps its pre-switch value.",
          },
        ],
      ),
      num(
        "dvc-dt-series",
        "What is the initial capacitor voltage slope $dv_C/dt(0^+)$ in $\\text{V/s}$?",
        "",
        [
          "Since the parts are in series, the capacitor current at t = 0⁺ must equal the continuous inductor current iL(0⁺).",
          "Use dvC/dt(0⁺) = iC(0⁺) / C = iL(0⁻) / C, with C in farads.",
          "Divide {iL0} A by ({cUf} × 10⁻⁶ F).",
        ],
        "$\\left.\\frac{dv_C}{dt}\\right|_{0^+} = \\frac{i_L(0^+)}{C} = \\frac{{iL0}}{{cUf}\\times 10^{-6}}$ V/s.",
        "iL0 / (cUf * 1e-6)",
        [
          {
            value: "iL0 / cUf",
            message: "Convert {cUf} µF to farads (× 10⁻⁶) so amps divided by farads gives volts per second.",
          },
          {
            value: "(vStep / rOhms) / (cUf * 1e-6)",
            message: "The inductor holds current at iL(0⁺) = {iL0} A at the switching instant rather than jumping to Vs/R.",
          },
          {
            value: "iL0 * (cUf * 1e-6)",
            message: "Since i = C dv/dt, solving for dv/dt divides current by C instead of multiplying.",
          },
        ],
      ),
      num(
        "dil-dt-series",
        "Use KVL at $t = 0^+$ to find the inductor voltage $v_L(0^+)$, then compute $di_L/dt(0^+)$ in $\\text{A/s}$.",
        "",
        [
          "Around the series loop at t = 0⁺, the supply voltage equals iL(0⁺)·R + vL(0⁺) + vC(0⁺).",
          "Solve vL(0⁺) = Vs − iL(0⁺)·R − vC(0⁺), then divide by L in henries.",
          "Compute ({vStep} − {iL0} × {rOhms} − {vC0}) / ({lMh} × 10⁻³).",
        ],
        "KVL gives $v_L(0^+) = {vStep} - ({iL0})({rOhms}) - {vC0}$ V, so $di_L/dt(0^+) = v_L(0^+)/({lMh}\\times 10^{-3})$ A/s.",
        "(vStep - iL0 * rOhms - vC0) / (lMh * 1e-3)",
        [
          {
            value: "vStep / (lMh * 1e-3)",
            message: "Account for both the resistor drop iL(0⁺)·R and the pre-charged capacitor voltage vC(0⁺) in KVL.",
          },
          {
            value: "(vStep - vC0) / (lMh * 1e-3)",
            message: "Remember the resistor drop iL(0⁺)·R = {iL0} × {rOhms} V around the series loop.",
          },
          {
            value: "(vStep - iL0 * rOhms - vC0) / lMh",
            message: "Convert {lMh} mH to henries (× 10⁻³) before dividing vL(0⁺) by L.",
          },
        ],
      ),
      num(
        "vc-inf-series",
        "After all transients die out ($t \\to \\infty$), what steady-state voltage $v_C(\\infty)$ settles across the capacitor?",
        "V",
        [
          "In steady DC, the capacitor acts like an open circuit and the inductor acts like a plain wire.",
          "With zero steady current in the open loop, zero volts drop across R and L.",
          "Match vC(∞) to the constant driving source on the loop.",
        ],
        "At $t \\to \\infty$, $i_L(\\infty) = 0\\text{ A}$ and $v_L(\\infty) = 0\\text{ V}$, leaving $v_C(\\infty) = {vStep}\\text{ V}$.",
        "vStep",
        [
          {
            value: "vC0",
            message: "{vC0} V was the starting voltage before switching. The step supply charges it to Vs.",
          },
          {
            value: "vStep - vC0",
            message: "The step shifts the total capacitor voltage to Vs itself, not just the difference.",
          },
          {
            value: "vStep - iL0 * rOhms",
            message: "At t → ∞ the open capacitor stops all steady current, so the resistor drop falls to 0 V.",
          },
        ],
      ),
    ],
  };
}

function parallelNaturalInitialsProblem(): Problem {
  return {
    id: "parallel-natural-initials",
    title: "Your turn: parallel RLC initial slopes and steady state",
    intro:
      "A source-free parallel RLC bank ($R = {rOhms}\\text{ }\\Omega$, $L = {lMh}\\text{ mH}$, $C = {cUf}\\text{ }\\mu\\text{F}$) starts with $v_C(0^-) = {vC0}\\text{ V}$ and $i_L(0^-) = {iL0}\\text{ A}$ (passive current down through $L$ and $R$).",
    generate: (rng) => ({ ...pick(rng, PARALLEL_INIT_SETS) }),
    schematic: (v) =>
      rlcSchematic(
        "parallel",
        v.rOhms!,
        v.lMh!,
        v.cUf!,
        `Source-free parallel RLC with initial vC(0-) = ${v.vC0} V, iL(0-) = ${v.iL0} A`,
        { noteLabel: "Parallel natural" },
      ),
    steps: [
      num(
        "il0-plus",
        "At $t = 0^+$, what is the inductor current $i_L(0^+)$?",
        "A",
        [
          "An inductor stores energy in its magnetic field, so its current cannot jump instantaneously.",
          "Apply current continuity at t = 0⁺: iL(0⁺) = iL(0⁻).",
          "Read the initial coil current directly from the pre-switch setup.",
        ],
        "By inductor continuity, $i_L(0^+) = i_L(0^-) = {iL0}\\text{ A}$.",
        "iL0",
        [
          {
            value: "vC0 / rOhms",
            message: "V₀/R is the resistor branch current iR(0⁺), not the inductor current.",
          },
          {
            value: "-vC0 / rOhms",
            message: "Check both magnitude and continuity: the coil keeps its own starting current iL(0⁻).",
          },
        ],
      ),
      num(
        "dvc-dt-par",
        "Use KCL ($i_R + i_L + i_C = 0$) at $t = 0^+$ to find the initial capacitor voltage slope $dv_C/dt(0^+)$ in $\\text{V/s}$.",
        "",
        [
          "All three parallel branches share vC(0⁺) at t = 0⁺, so the resistor takes V₀/R and KCL forces iC = −(iR + iL).",
          "Compute iC(0⁺) = −(vC(0⁺)/R + iL(0⁺)), then divide by C in farads.",
          "Evaluate −(({vC0} / {rOhms}) + {iL0}) / ({cUf} × 10⁻⁶).",
        ],
        "Since $i_C(0^+) = -({vC0}/{rOhms} + {iL0})$ A, $\\frac{dv_C}{dt}(0^+) = \\frac{i_C(0^+)}{{cUf}\\times 10^{-6}}$ V/s.",
        "-(vC0 / rOhms + iL0) / (cUf * 1e-6)",
        [
          {
            value: "(vC0 / rOhms + iL0) / (cUf * 1e-6)",
            message: "Watch the sign from KCL: iR and iL both leave the capacitor's top plate, so dvC/dt(0⁺) is negative.",
          },
          {
            value: "-iL0 / (cUf * 1e-6)",
            message: "Include the resistor drain current vC(0⁺)/R alongside the inductor current in KCL.",
          },
          {
            value: "-(vC0 / rOhms) / (cUf * 1e-6)",
            message: "Include the inductor current iL(0⁺) alongside the resistor current in KCL.",
          },
        ],
      ),
      num(
        "dil-dt-par",
        "Since the inductor shares the same node voltage $v_C(0^+)$, what is $di_L/dt(0^+)$ in $\\text{A/s}$?",
        "",
        [
          "In parallel, the inductor sees the exact same voltage vC(0⁺) across its terminals.",
          "Apply vL = L diL/dt at t = 0⁺ with L in henries.",
          "Divide {vC0} V by ({lMh} × 10⁻³ H).",
        ],
        "$\\left.\\frac{di_L}{dt}\\right|_{0^+} = \\frac{v_C(0^+)}{L} = \\frac{{vC0}}{{lMh}\\times 10^{-3}}$ A/s.",
        "vC0 / (lMh * 1e-3)",
        [
          {
            value: "-vC0 / (lMh * 1e-3)",
            message: "With passive current entering the positive node, vL(0⁺) = +vC(0⁺), so diL/dt(0⁺) is positive.",
          },
          {
            value: "vC0 / lMh",
            message: "Convert {lMh} mH into henries (× 10⁻³) before dividing.",
          },
          {
            value: "(vC0 + iL0 * rOhms) / (lMh * 1e-3)",
            message: "In parallel, L sits directly across vC(0⁺); it does not add iL·R in series.",
          },
        ],
      ),
      choice(
        "steady-par",
        "As $t \\to \\infty$ with no external source connected, what steady-state values do $v_C(t)$ and $i_L(t)$ approach?",
        [
          { id: "zero", label: "Both v_C(∞) and i_L(∞) settle to 0" },
          { id: "vc-stays", label: "v_C(∞) remains at its initial voltage while i_L(∞) goes to 0" },
          { id: "il-stays", label: "i_L(∞) circulates forever while v_C(∞) drops to 0" },
          { id: "oscillates", label: "They oscillate forever at constant amplitude" },
        ],
        "zero",
        [
          "Without a source feeding energy back in, every cycle through R turns stored energy into heat.",
          "With positive resistance and no source, all roots have negative real parts.",
          "Think about where the initial electric and magnetic energy ends up after many time constants.",
        ],
        "With no source in the circuit, the resistor $R$ dissipates all initial stored energy, so both $v_C(\\infty) = 0\\text{ V}$ and $i_L(\\infty) = 0\\text{ A}$.",
        {
          "vc-stays": "Because R sits directly across the capacitor, any nonzero voltage drives current through R until v_C hits zero.",
          "il-stays": "Any circulating inductor current loses energy in R (and charges C), eventually decaying to zero.",
          oscillates: "Perpetual oscillation happens only in an ideal lossless LC tank (R → ∞ in parallel). Here finite R damps it out.",
        },
      ),
    ],
  };
}

// --- Lesson 5 (Boss) problems ---

function bossGateTuningProblem(): Problem {
  return {
    id: "boss-gate-tuning",
    title: "Round 1: critical tuning and underdamped ringing",
    intro:
      "A gate-driver trace has $L = {lMh}\\text{ mH}$ and $C = {cUf}\\text{ }\\mu\\text{F}$ driven by a ${vStep}\\text{ V}$ step. Right now a small resistor $R = {rOhms}\\text{ }\\Omega$ is installed on the board.",
    generate: (rng) => ({ ...pick(rng, BOSS_TUNING_SETS) }),
    schematic: (v) =>
      rlcSchematic(
        "series",
        v.rOhms!,
        v.lMh!,
        v.cUf!,
        `Gate driver series RLC: Vs = ${v.vStep} V, R = ${v.rOhms} Ω, L = ${v.lMh} mH, C = ${v.cUf} µF`,
        { stepVolts: v.vStep, noteLabel: "Gate driver" },
      ),
    steps: [
      num(
        "boss-omega0",
        "First find the trace's natural angular frequency $\\omega_0 = 1/\\sqrt{LC}$.",
        "rad/s",
        [
          "Convert millihenries and microfarads into henries and farads before multiplying.",
          "Use ω₀ = 1 / √(L · C).",
          "Compute 1 / sqrt(({lMh} × 10⁻³) × ({cUf} × 10⁻⁶)).",
        ],
        "$\\omega_0 = \\frac{1}{\\sqrt{({lMh}\\times 10^{-3})({cUf}\\times 10^{-6})}}$ rad/s.",
        "1 / sqrt(lMh * 1e-3 * cUf * 1e-6)",
        [
          {
            value: "sqrt(lMh * 1e-3 * cUf * 1e-6)",
            message: "That is √(LC) in seconds per radian. Take 1 / √(LC) for ω₀ in rad/s.",
          },
          {
            value: "1 / (lMh * 1e-3 * cUf * 1e-6)",
            message: "Keep the square root around L · C in ω₀ = 1 / √(LC).",
          },
        ],
      ),
      num(
        "boss-rcrit",
        "What critical resistance $R_{\\text{crit}}$ would give the fastest gate rise with zero overshoot?",
        "Ω",
        [
          "Zero overshoot with fastest response happens at the critically damped boundary α = ω₀.",
          "For a series RLC gate loop, R_crit = 2 · √(L / C).",
          "Multiply 2 by sqrt(({lMh} × 10⁻³) / ({cUf} × 10⁻⁶)).",
        ],
        "$R_{\\text{crit}} = 2\\sqrt{\\frac{{lMh}\\times 10^{-3}}{{cUf}\\times 10^{-6}}}$ ohms.",
        "2 * sqrt((lMh * 1e-3) / (cUf * 1e-6))",
        [
          {
            value: "0.5 * sqrt((lMh * 1e-3) / (cUf * 1e-6))",
            message: "0.5√(L/C) is for a parallel circuit. This gate loop is in series, so R_crit = 2√(L/C).",
          },
          {
            value: "sqrt((lMh * 1e-3) / (cUf * 1e-6))",
            message: "Do not drop the factor of 2 in series R_crit = 2√(L/C).",
          },
        ],
      ),
      num(
        "boss-alpha",
        "With the smaller $R = {rOhms}\\text{ }\\Omega$ currently soldered on the board, what is the actual damping rate $\\alpha = R/(2L)$ in $\\text{s}^{-1}$?",
        "",
        [
          "Use the installed series resistor {rOhms} Ω rather than R_crit.",
          "Series α = R / (2L) with L in henries.",
          "Divide {rOhms} Ω by (2 × {lMh} × 10⁻³ H).",
        ],
        "$\\alpha = \\frac{{rOhms}}{2({lMh}\\times 10^{-3})}$ s$^{-1}$ (smaller than $\\omega_0$, so the gate rings).",
        "rOhms / (2 * lMh * 1e-3)",
        [
          {
            value: "rOhms / (lMh * 1e-3)",
            message: "Remember the 2 in the denominator: α = R / (2L).",
          },
          {
            value: "1 / (2 * rOhms * cUf * 1e-6)",
            message: "Use the series formula R / (2L), not parallel 1 / (2RC).",
          },
        ],
      ),
      num(
        "boss-omegad",
        "Find the actual damped ringing frequency $\\omega_d = \\sqrt{\\omega_0^2 - \\alpha^2}$ on the board.",
        "rad/s",
        [
          "Use ω₀ from step 1 and your installed α from step 3.",
          "Evaluate ω_d = √(ω₀² − α²).",
          "Square ω₀, subtract α², and take the square root.",
        ],
        "$\\omega_d = \\sqrt{\\omega_0^2 - \\alpha^2}$ rad/s.",
        "sqrt(1 / (lMh * 1e-3 * cUf * 1e-6) - (rOhms / (2 * lMh * 1e-3))^2)",
        [
          {
            value: "1 / sqrt(lMh * 1e-3 * cUf * 1e-6)",
            message: "That is the undamped frequency ω₀. Subtract α² under the square root for ω_d.",
          },
          {
            value: "1 / sqrt(lMh * 1e-3 * cUf * 1e-6) - rOhms / (2 * lMh * 1e-3)",
            message: "Use quadrature √(ω₀² − α²) rather than linear subtraction ω₀ − α.",
          },
          {
            value: "sqrt(1 / (lMh * 1e-3 * cUf * 1e-6) + (rOhms / (2 * lMh * 1e-3))^2)",
            message: "Subtract α² inside the square root rather than adding it.",
          },
        ],
      ),
    ],
  };
}

function bossGateWaveformProblem(): Problem {
  return {
    id: "boss-gate-waveform",
    title: "Round 2: initial current slope and step voltage check",
    intro:
      "Still on the underdamped gate driver ($V_s = {vStep}\\text{ V}$, $R = {rOhms}\\text{ }\\Omega$, $L = {lMh}\\text{ mH}$, $C = {cUf}\\text{ }\\mu\\text{F}$) starting from rest ($v_C(0^-) = 0\\text{ V}$, $i_L(0^-) = 0\\text{ A}$), verify the launch slope and check $v_C$ at $t = {tMs}\\text{ ms}$.",
    generate: (rng) => ({ ...pick(rng, BOSS_WAVEFORM_SETS) }),
    schematic: (v) =>
      rlcSchematic(
        "series",
        v.rOhms!,
        v.lMh!,
        v.cUf!,
        `Gate driver step response from rest: Vs = ${v.vStep} V, R = ${v.rOhms} Ω, L = ${v.lMh} mH, C = ${v.cUf} µF, probe at t = ${v.tMs} ms`,
        { stepVolts: v.vStep, noteLabel: `t = ${v.tMs} ms` },
      ),
    steps: [
      num(
        "boss-didt0",
        "At $t = 0^+$ (starting from $0\\text{ V}$ and $0\\text{ A}$), what is the initial inductor current slope $di_L/dt(0^+)$ in $\\text{A/s}$?",
        "",
        [
          "At t = 0⁺, vC(0⁺) = 0 and iL(0⁺) = 0, so the resistor drops zero volts and the entire step Vs sits across L.",
          "Use diL/dt(0⁺) = Vs / L with L in henries.",
          "Divide {vStep} V by ({lMh} × 10⁻³ H).",
        ],
        "At $t = 0^+$, $v_L(0^+) = {vStep}\\text{ V}$, so $di_L/dt(0^+) = {vStep} / ({lMh}\\times 10^{-3})$ A/s.",
        "vStep / (lMh * 1e-3)",
        [
          {
            value: "vStep / rOhms",
            message: "Vs/R is a steady current in amps, not the initial slope di/dt in A/s.",
          },
          {
            value: "vStep / lMh",
            message: "Convert {lMh} mH into henries (× 10⁻³) before dividing.",
          },
          {
            value: "(vStep / rOhms) / (lMh * 1e-3)",
            message: "Divide Vs (volts) by L, not Vs/R (amps) by L.",
          },
        ],
      ),
      num(
        "boss-omegad-check",
        "Re-confirm the damped ringing frequency $\\omega_d$ before evaluating the step waveform.",
        "rad/s",
        [
          "Compute ω₀ = 1/√(LC) and α = R/(2L) first.",
          "Evaluate ω_d = √(ω₀² − α²).",
          "Compute sqrt(1/({lMh}×10⁻³ × {cUf}×10⁻⁶) − ({rOhms}/(2 × {lMh}×10⁻³))²).",
        ],
        "$\\omega_d = \\sqrt{\\omega_0^2 - \\alpha^2}$ rad/s.",
        "sqrt(1 / (lMh * 1e-3 * cUf * 1e-6) - (rOhms / (2 * lMh * 1e-3))^2)",
        [
          {
            value: "1 / sqrt(lMh * 1e-3 * cUf * 1e-6)",
            message: "That is the undamped frequency ω₀. Subtract α² under the square root to get ω_d.",
          },
          {
            value: "rOhms / (2 * lMh * 1e-3)",
            message: "That is α in s⁻¹; evaluate √(ω₀² − α²) for ω_d.",
          },
        ],
      ),
      num(
        "boss-vc-t",
        "Evaluate the underdamped capacitor step voltage $v_C(t)$ at $t = {tMs}\\text{ ms}$ (angles $\\omega_d t$ are in radians).",
        "V",
        [
          "Convert {tMs} ms to seconds first, and keep your calculator in radian mode for cos(ω_d t) and sin(ω_d t).",
          "Use vC(t) = Vs · [1 − e^(−αt) · (cos(ω_d t) + (α / ω_d) · sin(ω_d t))].",
          "Plug α, ω_d, Vs = {vStep} V, and t = {tMs} × 10⁻³ s into the underdamped step formula.",
        ],
        "$v_C({tMs}\\text{ ms}) = {vStep}\\left[1 - e^{-\\alpha t}\\left(\\cos(\\omega_d t) + \\frac{\\alpha}{\\omega_d}\\sin(\\omega_d t)\\right)\\right]$ V.",
        "vStep * (1 - exp(-(rOhms / (2 * lMh * 1e-3)) * (tMs * 1e-3)) * (cos(sqrt(1 / (lMh * 1e-3 * cUf * 1e-6) - (rOhms / (2 * lMh * 1e-3))^2) * (tMs * 1e-3)) + ((rOhms / (2 * lMh * 1e-3)) / sqrt(1 / (lMh * 1e-3 * cUf * 1e-6) - (rOhms / (2 * lMh * 1e-3))^2)) * sin(sqrt(1 / (lMh * 1e-3 * cUf * 1e-6) - (rOhms / (2 * lMh * 1e-3))^2) * (tMs * 1e-3))))",
        [
          {
            value:
              "vStep * (1 - exp(-(rOhms / (2 * lMh * 1e-3)) * (tMs * 1e-3)) * cos(sqrt(1 / (lMh * 1e-3 * cUf * 1e-6) - (rOhms / (2 * lMh * 1e-3))^2) * (tMs * 1e-3)))",
            message: "Do not drop the (α/ω_d)·sin(ω_d t) term—without it, the curve starts with nonzero slope instead of zero initial current.",
          },
          {
            value:
              "vStep * (1 + exp(-(rOhms / (2 * lMh * 1e-3)) * (tMs * 1e-3)) * (cos(sqrt(1 / (lMh * 1e-3 * cUf * 1e-6) - (rOhms / (2 * lMh * 1e-3))^2) * (tMs * 1e-3)) + ((rOhms / (2 * lMh * 1e-3)) / sqrt(1 / (lMh * 1e-3 * cUf * 1e-6) - (rOhms / (2 * lMh * 1e-3))^2)) * sin(sqrt(1 / (lMh * 1e-3 * cUf * 1e-6) - (rOhms / (2 * lMh * 1e-3))^2) * (tMs * 1e-3))))",
            message: "Watch the sign: subtract e^(−αt)(...) from 1 so vC(0) starts at 0 V instead of 2·Vs.",
          },
          {
            value:
              "vStep * (1 - cos(sqrt(1 / (lMh * 1e-3 * cUf * 1e-6) - (rOhms / (2 * lMh * 1e-3))^2) * (tMs * 1e-3)))",
            message: "Include the decaying exponential e^(−αt) and sine term; an RLC circuit loses energy in R instead of swinging undamped.",
          },
          {
            value: "vStep * (1 - exp(-(tMs * 1e-3) / (rOhms * cUf * 1e-6)))",
            message: "That is the first-order RC formula, which ignores inductor inertia L and cannot ring.",
          },
        ],
      ),
    ],
  };
}
