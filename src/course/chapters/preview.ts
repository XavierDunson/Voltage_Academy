import type { Rng } from "../../lib/rng";
import type { Chapter, ChoiceStep, NumStep, Problem } from "../types";

export const PREVIEW_FOOTER =
  "Voltage Academy is a practice companion to your college coursework, not a replacement for it.";

/** Extra XP when the boss lesson is cleared. Paid once, through the existing award key. */
export const PREVIEW_BOSS_BONUS = 48;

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
 * Chapter 11: Calculus preview and devices (Unit D — Calculus pit stops).
 * Rates as slopes (i = C dv/dt, v = L di/dt), diodes (Shockley vs 0.7 V / LED sketch),
 * transistors as switches + op-amp golden rules & rail clipping, basic digital logic,
 * and a multi-stage signal-to-switch boss.
 */
export const previewChapter: Chapter = {
  id: "preview",
  number: 11,
  title: "Calculus preview and devices",
  blurb: "A look ahead, after the algebra and trig are doing real work. Not a replacement for those courses.",
  college: "Calculus I, then electronics: diodes, transistors, op-amps, digital logic",
  topics: ["i = C dv/dt", "Diodes", "Transistors as switches", "Op-amps", "Boolean logic"],
  art: "devices",
  badge: "Device Scout",
  lessons: [
    {
      id: "rates-in-words",
      title: "Rates, in words",
      minutes: 15,
      summary: "i = C dv/dt means current is capacitance times how fast voltage is changing, and v = L di/dt is the matching inductor law.",
      kind: "play",
      blocks: [
        { type: "art", art: "rates-ramps" },
        {
          type: "p",
          text: "You do not need a full calculus course to read the two most famous laws in electronics. The derivative $\\frac{dv}{dt}$ simply means the slope of voltage versus time: how many volts $v(t)$ changes each second. Whenever a waveform moves along a straight ramp, that instantaneous slope is exact rise over run, $\\frac{\\Delta v}{\\Delta t}$.",
        },
        {
          type: "p",
          text: "For a capacitor, $i = C\\,\\frac{dv}{dt}$ says current is capacitance times how fast voltage is changing. Follow the $100\\ \\mu\\text{F}$ example above: ramping linearly from $0\\text{ V}$ to $5\\text{ V}$ in $2\\text{ ms}$ gives a slope of $5 / 0.002 = 2500\\text{ V/s}$ and a steady charging current of $i = (100\\times 10^{-6})(2500) = +250\\text{ mA}$.",
        },
        {
          type: "p",
          text: "The instant the voltage flattens out at $5\\text{ V}$, the slope drops to $\\Delta v = 0$, so the current snaps to $0\\text{ mA}$ even though the capacitor is still holding $5\\text{ V}$. When the voltage ramps back down from $5\\text{ V}$ to $0\\text{ V}$ in $5\\text{ ms}$, the slope is negative ($-1000\\text{ V/s}$) and the current reverses sign to $-100\\text{ mA}$.",
        },
        {
          type: "math",
          tex: "i = C\\,\\dfrac{dv}{dt} = C\\,\\dfrac{\\Delta v}{\\Delta t} \\;(\\text{on a ramp}), \\qquad v = L\\,\\dfrac{di}{dt} = L\\,\\dfrac{\\Delta i}{\\Delta t}",
        },
        {
          type: "p",
          text: "An inductor flips the roles of current and voltage: $v = L\\,\\frac{di}{dt}$. Voltage across a coil is inductance times how fast current is changing. If current through a $20\\text{ mH}$ inductor ramps up by $0.6\\text{ A}$ in $4\\text{ ms}$, the slope is $150\\text{ A/s}$ and the coil develops $v = (20\\times 10^{-3})(150) = 3\\text{ V}$. Once current settles flat ($\\Delta i = 0$), an ideal inductor drops $0\\text{ V}$.",
        },
        {
          type: "callout",
          title: "Steady means zero slope",
          text: "In DC steady state nothing is changing with time: a flat capacitor voltage means $i = 0$ (open circuit), and a flat inductor current means $v = 0$ (short wire). Only *change* makes capacitor current or inductor voltage appear.",
        },
        {
          type: "callout",
          title: "Before you start",
          text: PREVIEW_FOOTER,
        },
      ],
      problems: [capRampProblem(), inductorRampProblem()],
    },
    {
      id: "diodes",
      title: "Diodes",
      minutes: 16,
      summary: "One-way conduction: compare the 0.7 V silicon (and ~2 V LED) constant-drop sketch against the exponential Shockley curve, then size a limiting resistor.",
      kind: "play",
      blocks: [
        { type: "art", art: "diode-curve" },
        {
          type: "p",
          text: "Resistors behave the same whichever way you turn them. A diode does not: it is a one-way valve for current. The triangle points in the direction conventional current is allowed to flow, from the anode to the cathode bar.",
        },
        {
          type: "p",
          text: "Under the hood, a real semiconductor junction obeys the exponential Shockley equation $I = I_S\\left(e^{V / (n V_T)} - 1\\right)$, where thermal voltage $V_T \\approx 26\\text{ mV}$ at room temperature. Because an exponential stays tiny and then shoots almost straight up, very little current flows until forward voltage nears the knee—then current climbs by decades over just a tenth of a volt.",
        },
        {
          type: "math",
          tex: "I = I_S\\!\\left(e^{V / (n V_T)} - 1\\right) \\quad\\longrightarrow\\quad \\text{bench sketch: } V_D \\approx 0.7\\text{ V (Si)},\\; V_{\\text{LED}} \\approx 2\\text{ V}",
        },
        {
          type: "p",
          text: "That steep wall is why engineers start with the constant-voltage-drop sketch: treat a conducting silicon diode as a fixed $V_D \\approx 0.7\\text{ V}$ drop, and treat a red or amber bench LED as a fixed $V_{\\text{LED}} \\approx 2\\text{ V}$ drop (which is the exact approximation used by the LED on the Chapter 2 workbench). Once you know $V_D$, ordinary KVL around a series loop gives $V_R = V_s - V_D$, so $I = (V_s - V_D)/R$ and the limiting resistor for a target current is $R = (V_s - V_D)/I$.",
        },
        {
          type: "p",
          text: "Flip the diode backward (reverse bias, cathode facing $+V_s$) or lower the supply below $V_D$, and the valve shuts: $I \\approx 0\\text{ A}$. With zero current in the loop, the series resistor drops $I R = 0\\text{ V}$, and by KVL the entire supply voltage $V_s$ sits across the blocked diode.",
        },
        {
          type: "callout",
          title: "Never wire a bare diode straight across a battery",
          text: "Because the Shockley curve rises exponentially above $V_D$, a diode without a series resistor has almost nothing left to limit current—it overheats immediately. Always put a current-limiting resistor in series.",
        },
      ],
      problems: [diodeForwardProblem(), ledResistorProblem(), diodeReverseProblem()],
    },
    {
      id: "transistors-opamps",
      title: "Transistors and op-amps",
      minutes: 18,
      summary: "Transistors as electrically controlled switches, op-amps as ultra-high-gain differential amplifiers, the two golden rules, and where supply rails break them.",
      kind: "play",
      blocks: [
        { type: "art", art: "transistor-opamp" },
        {
          type: "p",
          text: "Active devices let a tiny control signal steer a much larger power supply. The simplest way to meet a **transistor** is as an electrically controlled switch: a small voltage or current on its control pin (base on a BJT, gate on a MOSFET) decides whether current can flow through its main load channel.",
        },
        {
          type: "p",
          text: "When the control input is LOW, the transistor sits in **cutoff** (switch open): load current is $0\\text{ A}$. Drive the control input HIGH and it enters **saturation** (switch closed): the transistor drops only a small saturation voltage $V_{CE,\\text{sat}} \\approx 0.2\\text{–}0.4\\text{ V}$, leaving the external load resistor to set the current $I_{\\text{load}} = (V_{CC} - V_{CE,\\text{sat}})/R_{\\text{load}}$.",
        },
        {
          type: "p",
          text: "An **operational amplifier (op-amp)** packs dozens of transistors into one triangle with two inputs ($v_+$ non-inverting, $v_-$ inverting) and huge open-loop gain $A$: $v_{\\text{out}} = A(v_+ - v_-)$. Wire a feedback path from $v_{\\text{out}}$ back to $v_-$ (**negative feedback**), and the op-amp constantly adjusts its output until two **golden rules** hold: almost zero current enters either input pin ($i_+ = i_- \\approx 0$), and the two input voltages match ($v_- \\approx v_+$).",
        },
        {
          type: "math",
          tex: "v_{\\text{out}} = \\left(1 + \\dfrac{R_f}{R_1}\\right) v_{\\text{in}} \\;(\\text{non-inverting}), \\qquad v_{\\text{out}} = -\\dfrac{R_f}{R_{\\text{in}}}\\, v_{\\text{in}} \\;(\\text{inverting})",
        },
        {
          type: "p",
          text: "Now for the crucial catch—**where the golden rules fail**. An op-amp cannot generate a voltage higher than its positive supply rail $+V_{\\text{rail}}$ or lower than $-V_{\\text{rail}}$. If a gain-of-$5$ amplifier powered by $\\pm 12\\text{ V}$ rails receives $v_{\\text{in}} = 3\\text{ V}$, the ideal formula predicts $15\\text{ V}$, but the real output **clips (saturates)** at $+12\\text{ V}$. Once pinned to a rail, negative feedback can no longer pull $v_-$ up to $v_+$, so the virtual-short rule breaks down.",
        },
        {
          type: "callout",
          title: "Always check the rails last",
          text: "Compute the ideal feedback output first, then compare it against $\\pm V_{\\text{rail}}$. Inside the rails, the golden rules work like magic; beyond the rails, the output clips flat at the supply.",
        },
      ],
      problems: [opampNoninvRailProblem(), opampInvertingProblem(), transistorSwitchProblem()],
    },
    {
      id: "digital-logic",
      title: "A little digital logic",
      minutes: 16,
      summary: "High and low voltages as 1 and 0, AND/OR/NOT/NAND gates, why Boolean algebra is a circuit of switches, and truth tables for small gate networks.",
      kind: "play",
      blocks: [
        { type: "art", art: "logic-gates" },
        {
          type: "p",
          text: "Instead of tracking every millivolt, digital circuits divide voltage into just two legal bands: **LOW** near $0\\text{ V}$ (logical `0`) and **HIGH** near the supply rail such as $3.3\\text{ V}$ or $5\\text{ V}$ (logical `1`). Because small noise never pushes a signal across the gap between bands, transistor switches wired into **logic gates** can run billions of clean decisions per second.",
        },
        {
          type: "p",
          text: "Three basic gates—plus NAND—build every digital system you have ever used. **AND** ($A \\land B$) outputs `1` only when both inputs are `1`, just like two switches in series. **OR** ($A \\lor B$) outputs `1` when at least one input is `1`, just like two switches in parallel. **NOT** ($\\neg A$) flips `0` to `1` and `1` to `0`. **NAND** ($\\neg(A \\land B)$) is an AND followed by a NOT, so it outputs `0` only when every input is `1`.",
        },
        {
          type: "math",
          tex: "\\text{AND: } A \\land B, \\qquad \\text{OR: } A \\lor B, \\qquad \\text{NOT: } \\neg A, \\qquad \\text{NAND: } \\neg(A \\land B)",
        },
        {
          type: "p",
          text: "To check a small multi-gate network like $Y = (A \\land B) \\lor \\neg C$, trace it stage by stage in a **truth table**. With $n$ binary inputs, there are $2^n$ input rows ($2^3 = 8$ rows for $A, B, C$). For $(A \\land B) \\lor \\neg C$, every row with $C = 0$ makes $\\neg C = 1$ (4 rows), and when $C = 1$ only the single row $A = 1, B = 1$ makes $A \\land B = 1$, giving $5$ HIGH rows out of $8$.",
        },
        {
          type: "callout",
          title: "Boolean algebra is a circuit diagram",
          text: "Writing $(A \\land B) \\lor \\neg C$ is not abstract math floating apart from hardware—each symbol maps directly onto transistor switches wired in series, parallel, or inverter pairs.",
        },
      ],
      problems: [logicInterlockProblem(), logicTruthCountProblem(), logicNorSwitchProblem()],
    },
    {
      id: "boss-device-bench",
      title: "Boss: signal to switch",
      minutes: 20,
      summary: "Follow one signal from a ramping sensor through an op-amp stage, an indicator LED, and a digital enable gate. Clear it for the Device Scout badge.",
      kind: "play",
      boss: true,
      blocks: [
        { type: "art", art: "devices" },
        {
          type: "p",
          text: "Real hardware rarely stops at one part. Here a single bench module chains every look-ahead idea in Chapter 11 together from input to output:",
        },
        {
          type: "p",
          text: "First, a sensor ramps voltage across an input capacitor ($i = C\\,\\Delta v / \\Delta t$). Second, a non-inverting op-amp scales the sensor voltage while obeying its $\\pm V_{\\text{rail}}$ supply limits. Third, that output drives a status LED ($V_{\\text{LED}}$) through a current-limiting resistor. Finally, a digital interlock gate decides whether a low-side transistor switch enters saturation to power the load.",
        },
        {
          type: "math",
          tex: "i = C\\dfrac{\\Delta v}{\\Delta t} \\;\\longrightarrow\\; v_{\\text{out}} = \\text{clip}\\!\\left(\\Bigl(1 + \\dfrac{R_f}{R_1}\\Bigr)v_{\\text{in}},\\, \\pm V_{\\text{rail}}\\right) \\;\\longrightarrow\\; R_{\\text{LED}} = \\dfrac{v_{\\text{out}} - V_{\\text{LED}}}{I}",
        },
        {
          type: "callout",
          title: "Badge",
          text: "Clearing both signal-to-switch boss problems completes Chapter 11 (Unit D), pays the boss bonus on top of the step XP, and unlocks the Device Scout badge.",
        },
      ],
      problems: [bossSensorChainProblem(), bossClipAndEnableProblem()],
    },
  ],
};

// --- Curated parameter sets (every set independently verified in preview.test.ts) ---

export const CAP_RAMP_SETS = [
  { CuF: 200, dV_up: 6, dt_up_ms: 4, dt_down_ms: 8 },
  { CuF: 100, dV_up: 8, dt_up_ms: 5, dt_down_ms: 10 },
  { CuF: 250, dV_up: 5, dt_up_ms: 10, dt_down_ms: 5 },
  { CuF: 150, dV_up: 10, dt_up_ms: 6, dt_down_ms: 12 },
  { CuF: 400, dV_up: 9, dt_up_ms: 12, dt_down_ms: 6 },
  { CuF: 50, dV_up: 12, dt_up_ms: 3, dt_down_ms: 6 },
] as const;

export const INDUCTOR_RAMP_SETS = [
  { LmH: 40, I1: 0.2, I2: 0.8, dt_ms: 5 },
  { LmH: 25, I1: 0.1, I2: 0.9, dt_ms: 4 },
  { LmH: 50, I1: 0.3, I2: 0.9, dt_ms: 10 },
  { LmH: 30, I1: 0.4, I2: 1.0, dt_ms: 5 },
  { LmH: 60, I1: 0.2, I2: 0.7, dt_ms: 4 },
  { LmH: 20, I1: 0.5, I2: 1.4, dt_ms: 6 },
] as const;

export const SILICON_DIODE_SETS = [
  { Vs: 5.7, Vd: 0.7, R: 250 },
  { Vs: 9.7, Vd: 0.7, R: 600 },
  { Vs: 6.3, Vd: 0.7, R: 200 },
  { Vs: 12.7, Vd: 0.7, R: 400 },
  { Vs: 4.3, Vd: 0.7, R: 300 },
  { Vs: 7.9, Vd: 0.7, R: 450 },
] as const;

export const LED_RES_SETS = [
  { Vs: 5, Vled: 2, ImA: 15 },
  { Vs: 9, Vled: 2, ImA: 20 },
  { Vs: 12, Vled: 2, ImA: 25 },
  { Vs: 6, Vled: 1.8, ImA: 12 },
  { Vs: 10, Vled: 2.2, ImA: 15 },
  { Vs: 8, Vled: 2, ImA: 12 },
] as const;

export const DIODE_BLOCK_SETS = [
  { Vs: 9, R: 470 },
  { Vs: 5, R: 330 },
  { Vs: 12, R: 1000 },
  { Vs: 6, R: 220 },
] as const;

export const OPAMP_NONINV_SETS = [
  { R1: 2000, Rf: 6000, Vin_lin: 2, Vin_clip: 4.5, Vrail: 12 },
  { R1: 1000, Rf: 4000, Vin_lin: 1.5, Vin_clip: 3, Vrail: 10 },
  { R1: 2000, Rf: 4000, Vin_lin: 3, Vin_clip: 5, Vrail: 12 },
  { R1: 1000, Rf: 5000, Vin_lin: 2, Vin_clip: 3.5, Vrail: 15 },
  { R1: 3000, Rf: 9000, Vin_lin: 2.5, Vin_clip: 4.5, Vrail: 15 },
  { R1: 1500, Rf: 6000, Vin_lin: 1.8, Vin_clip: 3.5, Vrail: 12 },
] as const;

export const OPAMP_INV_SETS = [
  { Rin: 2000, Rf: 8000, Vin: 1.5, Vrail: 12 },
  { Rin: 1000, Rf: 5000, Vin: 1.8, Vrail: 12 },
  { Rin: 2500, Rf: 7500, Vin: 2, Vrail: 10 },
  { Rin: 1500, Rf: 9000, Vin: 1.5, Vrail: 12 },
  { Rin: 4000, Rf: 10000, Vin: 3, Vrail: 12 },
  { Rin: 2000, Rf: 10000, Vin: 2, Vrail: 15 },
] as const;

export const TRANSISTOR_SWITCH_SETS = [
  { Vcc: 5, Vsat: 0.2, Rload: 160 },
  { Vcc: 5.4, Vsat: 0.2, Rload: 260 },
  { Vcc: 6.3, Vsat: 0.3, Rload: 240 },
  { Vcc: 7.8, Vsat: 0.3, Rload: 250 },
  { Vcc: 8.4, Vsat: 0.4, Rload: 200 },
  { Vcc: 9.4, Vsat: 0.4, Rload: 180 },
] as const;

export const INTERLOCK_SETS = [
  { A: 0, B: 1, C: 0, Vdd: 5, A2: 1, B2: 1, C2: 1 },
  { A: 1, B: 0, C: 0, Vdd: 3.3, A2: 0, B2: 1, C2: 1 },
  { A: 0, B: 1, C: 0, Vdd: 3.3, A2: 1, B2: 0, C2: 1 },
  { A: 1, B: 0, C: 0, Vdd: 5, A2: 0, B2: 0, C2: 0 },
  { A: 0, B: 1, C: 0, Vdd: 5, A2: 0, B2: 0, C2: 1 },
  { A: 1, B: 0, C: 0, Vdd: 3.3, A2: 1, B2: 0, C2: 0 },
] as const;

export const GATE_ROWS_SETS = [{ n: 3 }, { n: 4 }, { n: 5 }] as const;

export const NOR_SETS = [
  { A: 0, B: 0 },
  { A: 0, B: 1 },
  { A: 1, B: 0 },
  { A: 1, B: 1 },
] as const;

export const BOSS_CHAIN_SETS = [
  { CuF: 100, dV: 4, dt_ms: 20, R1: 1000, Rf: 3000, Vin: 2, Vrail: 12, Vled: 2, ImA: 15 },
  { CuF: 200, dV: 6, dt_ms: 40, R1: 2000, Rf: 4000, Vin: 3, Vrail: 12, Vled: 2, ImA: 20 },
  { CuF: 250, dV: 5, dt_ms: 25, R1: 1000, Rf: 4000, Vin: 2, Vrail: 15, Vled: 2, ImA: 20 },
  { CuF: 150, dV: 8, dt_ms: 30, R1: 2000, Rf: 6000, Vin: 2.5, Vrail: 15, Vled: 2, ImA: 16 },
  { CuF: 50, dV: 6, dt_ms: 12, R1: 1500, Rf: 4500, Vin: 1.5, Vrail: 10, Vled: 1.8, ImA: 14 },
  { CuF: 120, dV: 5, dt_ms: 15, R1: 1000, Rf: 5000, Vin: 1.5, Vrail: 12, Vled: 1.8, ImA: 18 },
] as const;

export const BOSS_SWITCH_SETS = [
  { R1: 1000, Rf: 4000, Vin_high: 3, Vrail: 10, Vcc: 5, Vsat: 0.2, Rload: 160, A: 1, B: 0, C: 0 },
  { R1: 2000, Rf: 6000, Vin_high: 4.5, Vrail: 12, Vcc: 6.3, Vsat: 0.3, Rload: 240, A: 0, B: 1, C: 0 },
  { R1: 1000, Rf: 5000, Vin_high: 3.5, Vrail: 15, Vcc: 8.4, Vsat: 0.4, Rload: 200, A: 1, B: 1, C: 0 },
  { R1: 1500, Rf: 6000, Vin_high: 3.5, Vrail: 12, Vcc: 9.4, Vsat: 0.4, Rload: 180, A: 1, B: 0, C: 0 },
  { R1: 2000, Rf: 4000, Vin_high: 5, Vrail: 12, Vcc: 7.8, Vsat: 0.3, Rload: 250, A: 0, B: 1, C: 0 },
  { R1: 3000, Rf: 9000, Vin_high: 4.5, Vrail: 15, Vcc: 5.4, Vsat: 0.2, Rload: 260, A: 1, B: 1, C: 0 },
] as const;

// --- Lesson 1 problems ---

function capRampProblem(): Problem {
  return {
    id: "cap-ramp-steps",
    title: "Guided: capacitor current along a piecewise ramp",
    intro: "A voltage waveform across a `{CuF}` µF capacitor ramps smoothly upward, holds flat on a plateau, and then ramps back down to zero.",
    generate: (rng) => ({ ...pick(rng, CAP_RAMP_SETS) }),
    steps: [
      num(
        "i-rise",
        "First segment: voltage rises linearly from $0$ V to ${dV_up}$ V in ${dt_up_ms}$ ms across $C = {CuF}\\ \\mu\\text{F}$. What is the capacitor current $i$?",
        "A",
        [
          "On a straight ramp, dv/dt is simply the rise in voltage divided by the elapsed time.",
          "Use i = C · (Δv / Δt), remembering to convert µF to F (×10⁻⁶) and ms to s (×10⁻³).",
          "Start by computing the voltage slope: {dV_up} V divided by {dt_up_ms} × 10⁻³ s, then multiply by {CuF} × 10⁻⁶ F.",
        ],
        "The slope is $\\Delta v/\\Delta t = {dV_up}/({dt_up_ms}\\times 10^{-3})\\text{ V/s}$. Multiplying by $C = {CuF}\\times 10^{-6}\\text{ F}$ gives $i$.",
        "(CuF * 1e-6) * dV_up / (dt_up_ms * 1e-3)",
        [
          {
            value: "(CuF * 1e-6) * dV_up * (dt_up_ms * 1e-3)",
            message: "Divide by Δt rather than multiplying by it: steeper, shorter ramps produce larger current.",
          },
          {
            value: "(CuF * 1e-6) * (dt_up_ms * 1e-3) / dV_up",
            message: "Slope is Δv / Δt (volts per second), not Δt / Δv.",
          },
          {
            value: "-(CuF * 1e-6) * dV_up / (dt_up_ms * 1e-3)",
            message: "Voltage is rising on this segment, so Δv is positive and the charging current is positive.",
          },
        ],
      ),
      choice(
        "i-flat",
        "Second segment: the voltage now holds completely flat at ${dV_up}$ V for $5$ ms. What is the capacitor current during the plateau?",
        [
          { id: "zero", label: "0 A — flat voltage means zero slope (dv/dt = 0)" },
          { id: "same", label: "The same positive current as during the ramp, since voltage is still high" },
          { id: "negative", label: "Negative current, because a charged capacitor always pushes current back" },
          { id: "huge", label: "A huge current spike, because constant DC shorts a capacitor" },
        ],
        "zero",
        [
          "Ask how fast the voltage is changing while it sits completely flat.",
          "Plug Δv = 0 into the capacitor law i = C · (Δv / Δt).",
          "Because the plateau has no rise or fall, capacitance multiplied by no change leaves no current flowing.",
        ],
        "Even though the capacitor holds ${dV_up}\\text{ V}$, the voltage is not changing ($\\Delta v = 0$), so $i = C \\cdot 0 = 0\\text{ A}$.",
        {
          same: "Current depends on how fast voltage changes, not how tall the voltage is. A steady voltage draws no current.",
          negative: "Current only reverses when the capacitor voltage is actually falling (negative slope).",
          huge: "An ideal capacitor blocks steady DC—only a sudden jump in voltage creates a current spike.",
        },
      ),
      num(
        "i-fall",
        "Third segment: voltage ramps linearly back down from ${dV_up}$ V to $0$ V in ${dt_down_ms}$ ms across the same $C = {CuF}\\ \\mu\\text{F}$. What is the capacitor current $i$ (include the sign)?",
        "A",
        [
          "Voltage is falling from {dV_up} V down to 0 V, so Δv = v_final − v_initial is negative.",
          "Apply i = C · (Δv / Δt) using the falling duration {dt_down_ms} ms.",
          "Compute −{dV_up} V divided by {dt_down_ms} × 10⁻³ s, then scale by {CuF} × 10⁻⁶ F.",
        ],
        "Here $\\Delta v = 0 - {dV_up} = -{dV_up}\\text{ V}$ over ${dt_down_ms}\\text{ ms}$, giving a negative (discharging) current $i = C\\,\\Delta v/\\Delta t$.",
        "-(CuF * 1e-6) * dV_up / (dt_down_ms * 1e-3)",
        [
          {
            value: "(CuF * 1e-6) * dV_up / (dt_down_ms * 1e-3)",
            message: "The magnitude is right, but voltage is falling so Δv is negative—include the minus sign.",
          },
          {
            value: "-(CuF * 1e-6) * dV_up / (dt_up_ms * 1e-3)",
            message: "Use the falling ramp time ({dt_down_ms} ms) rather than the earlier rising time ({dt_up_ms} ms).",
          },
          {
            value: "-(CuF * 1e-6) * dV_up * (dt_down_ms * 1e-3)",
            message: "Divide Δv by Δt to get the slope; do not multiply by Δt.",
          },
        ],
      ),
    ],
  };
}

function inductorRampProblem(): Problem {
  return {
    id: "inductor-ramp",
    title: "Your turn: voltage across a ramping inductor",
    intro: "Now flip to the magnetic twin: an inductor of `{LmH}` mH responds to how fast its current changes.",
    generate: (rng) => ({ ...pick(rng, INDUCTOR_RAMP_SETS) }),
    steps: [
      num(
        "v-ind",
        "Current through a $L = {LmH}$ mH inductor ramps linearly from ${I1}$ A to ${I2}$ A in ${dt_ms}$ ms. What voltage $v = L\\,\\Delta i/\\Delta t$ develops across the coil?",
        "V",
        [
          "Find how much the current changed first: Δi = I_final − I_initial.",
          "Apply the inductor law v = L · (Δi / Δt). Notice millihenries (10⁻³ H) and milliseconds (10⁻³ s) carry the same 10⁻³ prefix.",
          "Subtract {I1} A from {I2} A, divide by {dt_ms} × 10⁻³ s, and multiply by {LmH} × 10⁻³ H.",
        ],
        "With $\\Delta i = {I2} - {I1}\\text{ A}$ over ${dt_ms}\\text{ ms}$, $v = L\\,\\Delta i/\\Delta t = ({LmH}\\times 10^{-3})({I2} - {I1})/({dt_ms}\\times 10^{-3})$.",
        "(LmH * 1e-3) * (I2 - I1) / (dt_ms * 1e-3)",
        [
          {
            value: "(LmH * 1e-3) * I2 / (dt_ms * 1e-3)",
            message: "Use the change in current Δi = I2 − I1, not the final value I2 alone.",
          },
          {
            value: "(LmH * 1e-3) * (I1 - I2) / (dt_ms * 1e-3)",
            message: "Current is increasing from {I1} A to {I2} A, so Δi is positive and the voltage is positive.",
          },
          {
            value: "(LmH * 1e-3) * (I2 - I1) * (dt_ms * 1e-3)",
            message: "Divide Δi by Δt to get amps per second; multiplying by Δt shrinks the voltage instead.",
          },
        ],
      ),
      choice(
        "v-steady",
        "Once the current finishes ramping and stays steady at ${I2}$ A, what happens to the voltage across an ideal inductor?",
        [
          { id: "zero", label: "It drops to 0 V because di/dt is zero" },
          { id: "holds", label: "It stays locked at the ramp voltage while current flows" },
          { id: "flips", label: "It reverses sign to keep current moving" },
          { id: "climbs", label: "It keeps rising as magnetic energy accumulates" },
        ],
        "zero",
        [
          "Check what the slope di/dt equals when current is no longer changing.",
          "Substitute Δi = 0 into v = L · (Δi / Δt).",
          "With steady current and zero coil resistance, the inductor acts like a plain wire with no voltage drop.",
        ],
        "A constant current has $\\frac{di}{dt} = 0$, so $v = L \\cdot 0 = 0\\text{ V}$—an ideal inductor behaves like a short wire in steady DC.",
        {
          holds: "An ideal inductor only develops voltage while current is changing, not while current is constant.",
          flips: "Voltage only flips negative when current ramps downward (decreasing current).",
          climbs: "Magnetic energy ½LI² stays constant once current stops climbing, so no extra voltage is needed.",
        },
      ),
    ],
  };
}

// --- Lesson 2 problems ---

function diodeForwardProblem(): Problem {
  return {
    id: "diode-forward",
    title: "Guided: forward-bias silicon diode current",
    intro: "A supply $V_s$ drives a forward-biased silicon diode ($V_D = {Vd}$ V in the constant-drop sketch) in series with resistor $R$.",
    generate: (rng) => ({ ...pick(rng, SILICON_DIODE_SETS) }),
    schematic: (v) => ({
      kind: "diode-loop",
      volts: v.Vs!,
      volts2: v.Vd!,
      resistors: [{ label: "R", ohms: v.R! }],
      note: "Forward-biased silicon diode in series with limiting resistor R across supply Vs",
    }),
    steps: [
      num(
        "vr",
        "Supply $V_s = {Vs}$ V, silicon diode drop $V_D = {Vd}$ V, series resistor $R = {R}$ Ω. By KVL, what voltage $V_R$ sits across the resistor?",
        "V",
        [
          "Walk KVL around the single loop: the battery's rise splits between the resistor and the conducting diode.",
          "V_R = Vs − VD.",
          "Subtract the diode's forward drop {Vd} V from the supply {Vs} V.",
        ],
        "By KVL, $V_s - V_R - V_D = 0$, so $V_R = {Vs} - {Vd}$ V.",
        "Vs - Vd",
        [
          {
            value: "Vs",
            message: "Don't forget the silicon diode takes {Vd} V of the loop voltage before the resistor sees the rest.",
          },
          {
            value: "Vs + Vd",
            message: "The diode drops voltage rather than adding to the battery—subtract {Vd} V from {Vs} V.",
          },
          {
            value: "Vd",
            message: "{Vd} V is the drop across the diode itself; the resistor gets the remaining voltage Vs − VD.",
          },
        ],
      ),
      num(
        "id",
        "Using that resistor voltage $V_R$ and $R = {R}$ Ω, find the forward diode current $I$.",
        "A",
        [
          "The resistor and diode are in series, so they carry the exact same current.",
          "Apply Ohm's law to the resistor: I = (Vs − VD) / R.",
          "Divide the resistor voltage from step 1 by {R} Ω.",
        ],
        "In a series loop $I = V_R / R = ({Vs} - {Vd}) / {R}$.",
        "(Vs - Vd) / R",
        [
          {
            value: "Vs / R",
            message: "That divides the full supply Vs by R, ignoring the {Vd} V diode drop.",
          },
          {
            value: "(Vs + Vd) / R",
            message: "Subtract VD from Vs in the numerator rather than adding it.",
          },
          {
            value: "Vd / R",
            message: "Use the voltage across the resistor (Vs − VD), not the voltage across the diode.",
          },
        ],
      ),
    ],
  };
}

function ledResistorProblem(): Problem {
  return {
    id: "led-resistor",
    title: "Your turn: size a bench LED current-limiting resistor",
    intro: "Choose the series resistor that keeps a bench LED at its target current without burning it out.",
    generate: (rng) => ({ ...pick(rng, LED_RES_SETS) }),
    schematic: (v) => ({
      kind: "diode-loop",
      volts: v.Vs!,
      volts2: v.Vled!,
      resistors: [{ label: "R", ohms: 0 }],
      branches: [{ label: `LED ${v.Vled} V`, into: true }],
      note: "Bench LED with unknown current-limiting resistor R across supply Vs",
    }),
    steps: [
      num(
        "rled",
        "A bench LED drops $V_{\\text{LED}} = {Vled}$ V from a $V_s = {Vs}$ V supply. What series resistor $R$ sets the LED current to ${ImA}$ mA?",
        "Ω",
        [
          "First find how many volts the resistor must absorb: Vs − V_LED.",
          "Then use Ohm's law R = (Vs − V_LED) / I, converting {ImA} mA to amps (×10⁻³).",
          "Subtract {Vled} V from {Vs} V, then divide by {ImA} × 10⁻³ A.",
        ],
        "The resistor drops $V_s - V_{\\text{LED}} = {Vs} - {Vled}$ V at ${ImA}\\text{ mA}$, so $R = ({Vs} - {Vled}) / ({ImA}\\times 10^{-3})$.",
        "(Vs - Vled) / (ImA * 1e-3)",
        [
          {
            value: "Vs / (ImA * 1e-3)",
            message: "Subtract the LED's {Vled} V forward drop from {Vs} V before dividing by current.",
          },
          {
            value: "(Vs + Vled) / (ImA * 1e-3)",
            message: "The LED subtracts voltage from the supply rather than adding to it.",
          },
          {
            value: "Vled / (ImA * 1e-3)",
            message: "Divide the resistor's voltage (Vs − V_LED) by the current, not V_LED itself.",
          },
        ],
      ),
    ],
  };
}

function diodeReverseProblem(): Problem {
  return {
    id: "diode-reverse",
    title: "Check the direction: reverse bias",
    intro: "Someone flipped the diode upside down in the breadboard so its cathode bar faces $+V_s$. Trace what happens.",
    generate: (rng) => ({ ...pick(rng, DIODE_BLOCK_SETS) }),
    schematic: (v) => ({
      kind: "diode-loop",
      volts: v.Vs!,
      resistors: [{ label: "R", ohms: v.R! }],
      branches: [{ label: "Si diode", into: false }],
      note: "Reverse-biased silicon diode blocking current in series with resistor R",
    }),
    steps: [
      choice(
        "rev-state",
        "The silicon diode's cathode bar faces the positive terminal of $V_s = {Vs}$ V (reverse bias). What happens to the loop current?",
        [
          { id: "blocks", label: "Essentially 0 A — the diode blocks reverse current" },
          { id: "same", label: "The same current flows, just reversed around the loop" },
          { id: "short", label: "The diode turns into a short wire and draws Vs / R" },
          { id: "forward", label: "It still conducts with a 0.7 V drop" },
        ],
        "blocks",
        [
          "Check which way the diode triangle points relative to the battery's positive terminal.",
          "Current is trying to push against the cathode bar, which is reverse bias.",
          "In the one-way valve model, reverse bias shuts the path completely so no appreciable current moves.",
        ],
        "A reverse-biased diode blocks current ($I \\approx 0\\text{ A}$) until breakdown—it behaves like an open switch.",
        {
          same: "A diode is not symmetric like a resistor; flipping it stops current instead of reversing it.",
          short: "Forward bias acts like a small fixed drop, not reverse bias. Reverse bias acts like an open circuit.",
          forward: "The 0.7 V drop only happens when the anode is more positive than the cathode (forward bias).",
        },
      ),
      num(
        "vr-rev",
        "With the reverse-biased diode blocking ($I = 0$ A), what voltage appears across the series resistor $R = {R}$ Ω?",
        "V",
        [
          "Use Ohm's law directly on the resistor: V_R = I · R.",
          "When no current flows through a resistor, its voltage drop disappears.",
          "Multiply the blocked loop current by {R} Ω to get the resistor's voltage drop.",
        ],
        "Since $I = 0\\text{ A}$, Ohm's law gives $V_R = I R = 0 \\cdot {R} = 0\\text{ V}$.",
        "0 * R",
        [
          {
            value: "Vs",
            message: "With zero current, a resistor cannot hold a voltage drop. All {Vs} V sits across the open diode instead.",
          },
          {
            value: "Vs - 0.7",
            message: "The diode is off in reverse bias, so there is no 0.7 V forward drop and no current in R.",
          },
          {
            value: "0.7",
            message: "0.7 V only appears across a forward-conducting silicon diode, not across an unpowered resistor.",
          },
        ],
      ),
      num(
        "vd-rev",
        "By KVL around the blocked loop, what reverse voltage sits across the diode itself?",
        "V",
        [
          "Walk KVL around the loop: Vs = V_R + V_diode.",
          "You just found V_R = 0 V, so the entire battery voltage has to appear somewhere else in the loop.",
          "With no drop left on the resistor, the blocked diode holds off the full battery voltage stated above.",
        ],
        "KVL gives $V_{\\text{diode}} = V_s - V_R = {Vs} - 0 = {Vs}\\text{ V}$ across the open, reverse-biased diode.",
        "Vs",
        [
          {
            value: "0",
            message: "KVL still holds on an open loop! Since V_R = 0 V, the full battery voltage sits across the open diode.",
          },
          {
            value: "0.7",
            message: "0.7 V only applies when the diode conducts forward. In reverse bias it holds off the full supply.",
          },
          {
            value: "Vs - 0.7",
            message: "There is no 0.7 V drop subtracted here—the resistor drops 0 V, so the diode sees all of Vs.",
          },
        ],
      ),
    ],
  };
}

// --- Lesson 3 problems ---

function opampNoninvRailProblem(): Problem {
  return {
    id: "opamp-noninv-rail",
    title: "Guided: non-inverting amplifier and rail clipping",
    intro: "Apply the golden rules to find the non-inverting gain and linear output, then push the input hard enough to hit the supply rail.",
    generate: (rng) => ({ ...pick(rng, OPAMP_NONINV_SETS) }),
    schematic: (v) => ({
      kind: "opamp-noninv",
      volts: v.Vin_lin!,
      volts2: v.Vrail!,
      resistors: [
        { label: "R1", ohms: v.R1! },
        { label: "Rf", ohms: v.Rf! },
      ],
      note: "Non-inverting op-amp with feedback Rf, ground resistor R1, and ±Vrail supply rails",
    }),
    steps: [
      num(
        "gain",
        "Feedback resistor $R_f = {Rf}$ Ω and ground resistor $R_1 = {R1}$ Ω. What is the closed-loop voltage gain $A_v$ of this non-inverting amplifier?",
        "",
        [
          "With zero input current into v−, Rf and R1 form a plain voltage divider from Vout back to v−.",
          "Setting v− = v+ = Vin gives Av = 1 + Rf / R1.",
          "Divide {Rf} Ω by {R1} Ω, then add 1.",
        ],
        "For a non-inverting op-amp, $A_v = 1 + R_f/R_1 = 1 + {Rf}/{R1}$.",
        "1 + Rf / R1",
        [
          {
            value: "Rf / R1",
            message: "Don't forget the +1! A non-inverting amplifier has gain 1 + Rf/R1 (never less than 1).",
          },
          {
            value: "1 + R1 / Rf",
            message: "The ratio is flipped: feedback resistor Rf goes in the numerator and R1 in the denominator.",
          },
          {
            value: "-(Rf / R1)",
            message: "−Rf/R1 is the inverting amplifier gain. Here the signal enters the + pin, so gain is positive 1 + Rf/R1.",
          },
        ],
      ),
      num(
        "vout-lin",
        "With $\\pm{Vrail}$ V supply rails and input $v_{\\text{in}} = {Vin_lin}$ V, what is $v_{\\text{out}}$?",
        "V",
        [
          "Multiply the input voltage by your closed-loop gain, then check whether the result stays inside ±{Vrail} V.",
          "v_out = (1 + Rf / R1) · v_in whenever |v_out| ≤ V_rail.",
          "Multiply your gain from step 1 by {Vin_lin} V and verify it is smaller than {Vrail} V.",
        ],
        "$v_{\\text{out}} = (1 + {Rf}/{R1})\\cdot {Vin_lin}$ V, which sits safely inside the $\\pm{Vrail}$ V rails.",
        "(1 + Rf / R1) * Vin_lin",
        [
          {
            value: "(Rf / R1) * Vin_lin",
            message: "That uses Rf/R1 instead of 1 + Rf/R1 for the non-inverting gain.",
          },
          {
            value: "Vrail",
            message: "This input stays inside the supply rails—the op-amp is operating linearly and does not clip here.",
          },
          {
            value: "-(1 + Rf / R1) * Vin_lin",
            message: "A non-inverting amplifier preserves the sign of Vin, so Vout is positive.",
          },
        ],
      ),
      num(
        "vout-clip",
        "Now raise the input to $v_{\\text{in}} = {Vin_clip}$ V on the same $\\pm{Vrail}$ V rails (assuming rail-to-rail output). What is the actual output voltage $v_{\\text{out}}$?",
        "V",
        [
          "Compute the ideal output first, then ask if the power supply can actually deliver that voltage.",
          "When ideal (1 + Rf / R1) · Vin exceeds the positive supply rail, the op-amp saturates (clips) at the rail.",
          "Multiply your closed-loop gain by {Vin_clip} V, see that it overshoots the positive supply, and clamp to the upper rail.",
        ],
        "The ideal formula predicts $(1 + {Rf}/{R1})\\cdot {Vin_clip}$ V, which exceeds $+{Vrail}$ V. The output clips flat at $+{Vrail}$ V and the virtual-short rule breaks down.",
        "Vrail",
        [
          {
            value: "(1 + Rf / R1) * Vin_clip",
            message: "That is the ideal formula value, but it exceeds the +{Vrail} V power supply—the output clips at the positive rail.",
          },
          {
            value: "-Vrail",
            message: "Vin is positive on a non-inverting stage, so the output clips against the positive rail, not the negative rail.",
          },
          {
            value: "(Rf / R1) * Vin_clip",
            message: "Remember both the +1 in the gain formula and the hard ceiling imposed by the +{Vrail} V rail.",
          },
        ],
      ),
    ],
  };
}

function opampInvertingProblem(): Problem {
  return {
    id: "opamp-inverting",
    title: "Your turn: inverting amplifier",
    intro: "Now ground the $+$ pin and feed $v_{\\text{in}}$ through $R_{\\text{in}}$ into the $-$ pin. Negative feedback turns $v_-$ into a virtual ground.",
    generate: (rng) => ({ ...pick(rng, OPAMP_INV_SETS) }),
    schematic: (v) => ({
      kind: "opamp-inv",
      volts: v.Vin!,
      volts2: v.Vrail!,
      resistors: [
        { label: "Rin", ohms: v.Rin! },
        { label: "Rf", ohms: v.Rf! },
      ],
      note: "Inverting op-amp with input resistor Rin, feedback resistor Rf, and ±Vrail supply rails",
    }),
    steps: [
      num(
        "vout-inv",
        "With $R_{\\text{in}} = {Rin}$ Ω, $R_f = {Rf}$ Ω, $\\pm{Vrail}$ V rails, and $v_{\\text{in}} = {Vin}$ V, find $v_{\\text{out}}$ (include the sign).",
        "V",
        [
          "Input current I = Vin / Rin cannot enter the op-amp pin, so all of it continues through Rf to Vout.",
          "Since v− ≈ 0 V, Vout = −(Rf / Rin) · Vin (and verify it stays inside ±{Vrail} V).",
          "Divide {Rf} Ω by {Rin} Ω, multiply by {Vin} V, and flip the sign.",
        ],
        "With $v_- \\approx 0\\text{ V}$, $v_{\\text{out}} = -({Rf}/{Rin})\\cdot {Vin}$ V, which stays cleanly inside $\\pm{Vrail}$ V.",
        "-(Rf / Rin) * Vin",
        [
          {
            value: "(Rf / Rin) * Vin",
            message: "The size is right, but an inverting amplifier flips the sign—include the minus sign.",
          },
          {
            value: "-(1 + Rf / Rin) * Vin",
            message: "The +1 belongs only to the non-inverting amplifier; inverting gain is simply −Rf / Rin.",
          },
          {
            value: "-(Rin / Rf) * Vin",
            message: "Feedback resistor Rf belongs in the numerator and Rin in the denominator.",
          },
        ],
      ),
      choice(
        "vminus-ground",
        "While this inverting amplifier stays inside its $\\pm{Vrail}$ V rails, what is the voltage at the inverting input pin $v_-$?",
        [
          { id: "vground", label: "0 V (virtual ground), because negative feedback keeps v− ≈ v+" },
          { id: "vin", label: "Equal to Vin, because Rin connects directly to the input source" },
          { id: "vout", label: "Equal to Vout, because Rf connects back to the output" },
          { id: "rail", label: "Pinned to the positive supply rail" },
        ],
        "vground",
        [
          "Look at what voltage the non-inverting (+) pin is wired to.",
          "Recall the virtual-short golden rule under negative feedback: v− ≈ v+.",
          "Since the + pin is tied straight to ground and the amplifier is not clipping, the − pin sits at the exact same potential.",
        ],
        "Because $v_+$ is wired to ground ($0\\text{ V}$) and the op-amp is operating linearly with negative feedback, $v_- \\approx v_+ = 0\\text{ V}$—a virtual ground.",
        {
          vin: "Rin sits between Vin and v−, dropping the full Vin across Rin so v− stays at 0 V.",
          vout: "Rf drops the voltage between v− (0 V) and Vout; the two pins are not at the same voltage.",
          rail: "The input pin stays at virtual ground while linear; only a saturated output slams into a rail.",
        },
      ),
    ],
  };
}

function transistorSwitchProblem(): Problem {
  return {
    id: "transistor-switch",
    title: "Transistor as a load switch",
    intro: "A small control pin switches a low-side NPN transistor wired beneath load resistor $R_{\\text{load}}$ and supply $V_{CC}$.",
    generate: (rng) => ({ ...pick(rng, TRANSISTOR_SWITCH_SETS) }),
    steps: [
      choice(
        "cutoff-state",
        "First, the control input is driven to $0$ V (cutoff). What happens to the transistor switch and the load current through $R_{\\text{load}} = {Rload}$ Ω?",
        [
          { id: "off", label: "Switch open (cutoff), load current is 0 A" },
          { id: "on", label: "Switch closed (saturation), full load current flows" },
          { id: "half", label: "Switch halfway open, passing half of Vcc / Rload" },
          { id: "rev", label: "Current flows backward from ground into Vcc" },
        ],
        "off",
        [
          "Think of the control pin as the lever that opens or closes the switch.",
          "With 0 V on the control pin, the transistor is in cutoff—no channel connects collector to emitter.",
          "An open switch breaks the path to ground, so no current moves through the load.",
        ],
        "In cutoff the transistor behaves like an open switch, so $I_{\\text{load}} = 0\\text{ A}$.",
        {
          on: "Saturation happens when the control pin is driven HIGH, not at 0 V.",
          half: "A digital switch is driven into cutoff (OFF) at 0 V, not held at halfway conduction.",
          rev: "A passive load and low-side switch cannot pump current backward into the supply.",
        },
      ),
      num(
        "sat-current",
        "Now drive the control pin HIGH so the transistor saturates with switch drop $V_{CE,\\text{sat}} = {Vsat}$ V. With $V_{CC} = {Vcc}$ V and $R_{\\text{load}} = {Rload}$ Ω, what load current flows?",
        "A",
        [
          "Use KVL down the load branch: Vcc splits across Rload and the small saturation drop V_CE,sat.",
          "I_load = (Vcc − V_CE,sat) / Rload.",
          "Subtract {Vsat} V from {Vcc} V, then divide by {Rload} Ω.",
        ],
        "When saturated, the voltage left across the load is $V_{CC} - V_{CE,\\text{sat}} = {Vcc} - {Vsat}$ V, so $I_{\\text{load}} = ({Vcc} - {Vsat})/{Rload}$.",
        "(Vcc - Vsat) / Rload",
        [
          {
            value: "Vcc / Rload",
            message: "Include the transistor's saturation drop: subtract {Vsat} V from {Vcc} V before dividing by {Rload} Ω.",
          },
          {
            value: "(Vcc + Vsat) / Rload",
            message: "The saturated transistor drops {Vsat} V instead of boosting the supply—subtract Vsat from Vcc.",
          },
          {
            value: "Vsat / Rload",
            message: "{Vsat} V sits across the transistor switch; the load sees the rest of the supply (Vcc − Vsat).",
          },
        ],
      ),
    ],
  };
}

// --- Lesson 4 problems ---

function logicInterlockProblem(): Problem {
  return {
    id: "logic-interlock",
    title: "Guided: trace a two-gate safety interlock",
    intro: "A `{Vdd}` V logic board implements $Y = (A \\land B) \\lor \\neg C$. Trace each gate one step at a time.",
    generate: (rng) => ({ ...pick(rng, INTERLOCK_SETS) }),
    steps: [
      choice(
        "and-stage",
        "Set the inputs to $A = {A}$, $B = {B}$, and $C = {C}$. First, what is the output of the AND gate ($A \\land B$)?",
        [
          { id: "zero", label: "0 (LOW), because AND needs both inputs to be 1" },
          { id: "one", label: "1 (HIGH), because at least one of A or B is 1" },
          { id: "invert", label: "It depends on C before checking A and B" },
        ],
        "zero",
        [
          "Remember the switch picture: an AND gate acts like two switches wired in series.",
          "Both A and B must be HIGH for A ∧ B to output HIGH.",
          "One of the two inputs here is LOW, so the series path stays broken.",
        ],
        "With $A = {A}$ and $B = {B}$, one input is `0`, so $A \\land B = 0$.",
        {
          one: "Needing at least one HIGH input is the OR rule, not the AND rule. AND requires both inputs to be 1.",
          invert: "The AND gate only looks at its own two inputs, A and B; C enters the separate NOT gate.",
        },
      ),
      choice(
        "or-stage",
        "Still at $A = {A}$, $B = {B}$, and $C = {C}$, what is the final output $Y = (A \\land B) \\lor \\neg C$?",
        [
          { id: "one", label: "1 (HIGH), because ¬C is 1 and OR only needs one HIGH input" },
          { id: "zero", label: "0 (LOW), because the AND gate output is 0" },
          { id: "undef", label: "Undefined, because the two inputs to the OR gate disagree" },
        ],
        "one",
        [
          "Evaluate the NOT gate on C first: inverting LOW produces HIGH.",
          "Then feed both intermediate results into the OR gate.",
          "Since the inverted C branch is HIGH, the parallel OR stage passes a HIGH output regardless of the AND branch.",
        ],
        "Because $C = 0$, $\\neg C = 1$. Then $Y = 0 \\lor 1 = 1$ (HIGH).",
        {
          zero: "OR outputs 1 whenever at least one branch is 1. Here ¬C = 1 overrides the 0 from A ∧ B.",
          undef: "A logic gate always produces a clean 0 or 1; when an OR gate gets 0 and 1, it outputs 1.",
        },
      ),
      num(
        "second-vec",
        "Now test a second input row on the same network $Y = (A \\land B) \\lor \\neg C$: set $A = {A2}$, $B = {B2}$, and $C = {C2}$. Enter the Boolean output $Y$ (`0` or `1`).",
        "",
        [
          "Split the network into two pieces: compute A ∧ B first, and compute ¬C separately.",
          "Combine the two results with OR: the output is HIGH if either piece is HIGH, and LOW only if both pieces are LOW.",
          "Check whether both A and B are HIGH, then check whether C is LOW, and combine those two bits with OR.",
        ],
        "Evaluate $A \\land B$ for $({A2}, {B2})$ and $\\neg C$ for $C = {C2}$, then OR the two bits to get $Y$.",
        "A2 * B2 + (1 - C2) - A2 * B2 * (1 - C2)",
        [
          {
            value: "1 - (A2 * B2 + (1 - C2) - A2 * B2 * (1 - C2))",
            message: "Double-check the NOT gate on C and the AND condition on A and B—your bit is inverted.",
          },
          {
            value: "2",
            message: "Boolean outputs are strictly binary (0 or 1); even if both OR inputs are 1, 1 ∨ 1 = 1.",
          },
        ],
      ),
    ],
  };
}

function logicTruthCountProblem(): Problem {
  return {
    id: "logic-truth-count",
    title: "Your turn: truth-table size and NAND rows",
    intro: "Each new binary input doubles the number of combinations a truth table has to check.",
    generate: (rng) => ({ ...pick(rng, GATE_ROWS_SETS) }),
    steps: [
      num(
        "total-rows",
        "How many total input rows are in the complete truth table of a ${n}$-input logic gate?",
        "",
        [
          "Each input can be either 0 or 1 (2 choices), independent of the other inputs.",
          "With n binary inputs, the total number of rows is 2ⁿ.",
          "Raise 2 to the power {n}.",
        ],
        "Each of the ${n}$ inputs has $2$ states, giving $2^{n}$ total rows.",
        "2 ^ n",
        [
          {
            value: "2 * n",
            message: "Each added input doubles the table (2ⁿ), rather than adding 2 rows (2n).",
          },
          {
            value: "2 ^ (n - 1)",
            message: "That counts the rows for {n} − 1 inputs; include all {n} inputs in 2ⁿ.",
          },
          {
            value: "n + 1",
            message: "Count every combination of 0s and 1s across all {n} inputs: 2 × 2 × … ({n} times).",
          },
        ],
      ),
      num(
        "nand-true",
        "For that ${n}$-input **NAND** gate, how many rows of its truth table produce a `1` (HIGH) output?",
        "",
        [
          "First ask how many rows make an n-input AND gate output HIGH.",
          "NAND is NOT-AND: it outputs LOW only on the single all-1s row, and HIGH on every other row.",
          "Subtract that single all-HIGH row from your total row count from step 1.",
        ],
        "An ${n}$-input NAND gate outputs `0` only when all ${n}$ inputs are `1`, so it outputs `1` on $2^{n} - 1$ rows.",
        "2 ^ n - 1",
        [
          {
            value: "1",
            message: "Only 1 HIGH row is an AND gate. NAND flips every output of AND, leaving all other rows HIGH.",
          },
          {
            value: "2 ^ n",
            message: "One row—the all-1s row—drives a NAND output LOW, so subtract 1 from the total rows.",
          },
          {
            value: "2 ^ (n - 1)",
            message: "Half the rows would match a single input wire, not an {n}-input NAND gate.",
          },
        ],
      ),
    ],
  };
}

function logicNorSwitchProblem(): Problem {
  return {
    id: "logic-nor-switch",
    title: "NOR evaluation and switch wiring",
    intro: "Practice a NOR gate $Y = \\neg(A \\lor B)$ and tie Boolean gates straight back to physical switches.",
    generate: (rng) => ({ ...pick(rng, NOR_SETS) }),
    steps: [
      num(
        "nor-val",
        "Evaluate the NOR gate $Y = \\neg(A \\lor B)$ when $A = {A}$ and $B = {B}$. Enter `0` or `1`.",
        "",
        [
          "Evaluate the OR inside the parentheses first, then invert the result with NOT.",
          "NOR outputs HIGH only when both inputs are LOW.",
          "Check if A or B is HIGH; if either is HIGH the OR is HIGH and NOT flips it LOW, otherwise it flips HIGH.",
        ],
        "First compute ${A} \\lor {B}$, then invert it: $Y = \\neg({A} \\lor {B})$.",
        "(1 - A) * (1 - B)",
        [
          {
            value: "1 - (1 - A) * (1 - B)",
            message: "That is the OR output before the NOT bubble. Invert it for NOR.",
          },
          {
            value: "2",
            message: "Digital logic gates only output binary LOW or HIGH, never 2.",
          },
        ],
      ),
      choice(
        "switch-wiring",
        "Why does an **AND** gate behave like two switches in series while an **OR** gate behaves like two switches in parallel?",
        [
          { id: "series-and", label: "Series switches need both closed to complete the path; parallel switches only need either one closed" },
          { id: "series-or", label: "Series switches only need one closed; parallel switches need both closed" },
          { id: "same", label: "Both gates use series switches and only differ in supply voltage" },
          { id: "resistors", label: "Logic gates use voltage dividers instead of switches" },
        ],
        "series-and",
        [
          "Trace a path from the battery to a lamp through two switches in a single line (series).",
          "Now trace two switches sitting side by side in separate branches (parallel).",
          "Match requiring both switches closed to AND, and allowing either branch to carry current to OR.",
        ],
        "Two switches in series only complete the circuit when both are closed (AND); two switches in parallel complete it when either switch is closed (OR).",
        {
          "series-or": "That has series and parallel swapped: opening either switch in a series chain breaks the whole loop.",
          same: "Logic functions come from how transistor switches are wired in series or parallel, not from changing the supply voltage.",
          resistors: "Digital gates rely on transistors driven cleanly ON or OFF as switches, not analog resistor dividers.",
        },
      ),
    ],
  };
}

// --- Lesson 5 (Boss) problems ---

function bossSensorChainProblem(): Problem {
  return {
    id: "boss-sensor-chain",
    title: "Boss part 1: sensor ramp, op-amp stage, and status LED",
    intro: "Trace the bench module from the input capacitor ramp through the non-inverting amplifier into the status LED.",
    generate: (rng) => ({ ...pick(rng, BOSS_CHAIN_SETS) }),
    schematic: (v) => ({
      kind: "opamp-noninv",
      volts: v.Vin!,
      volts2: v.Vrail!,
      resistors: [
        { label: "R1", ohms: v.R1! },
        { label: "Rf", ohms: v.Rf! },
      ],
      note: "Boss stage 2 non-inverting op-amp amplifying sensor voltage Vin inside ±Vrail rails",
    }),
    steps: [
      num(
        "boss-icap",
        "Stage 1 (Rate): the sensor ramps a $C = {CuF}\\ \\mu\\text{F}$ capacitor upward by $\\Delta v = {dV}$ V in $\\Delta t = {dt_ms}$ ms. What charging current $i$ flows into the capacitor?",
        "A",
        [
          "Use the capacitor rate law on a linear ramp: current equals capacitance times voltage slope.",
          "i = C · (Δv / Δt), with µF = 10⁻⁶ F and ms = 10⁻³ s.",
          "Divide {dV} V by {dt_ms} × 10⁻³ s, then multiply by {CuF} × 10⁻⁶ F.",
        ],
        "$i = ({CuF}\\times 10^{-6})\\cdot {dV} / ({dt_ms}\\times 10^{-3})$ A.",
        "(CuF * 1e-6) * dV / (dt_ms * 1e-3)",
        [
          {
            value: "(CuF * 1e-6) * dV * (dt_ms * 1e-3)",
            message: "Divide Δv by Δt to get volts per second rather than multiplying by Δt.",
          },
          {
            value: "-(CuF * 1e-6) * dV / (dt_ms * 1e-3)",
            message: "The sensor is ramping upward, so Δv is positive and the charging current is positive.",
          },
        ],
      ),
      num(
        "boss-vout",
        "Stage 2 (Amplifier): the non-inverting op-amp ($R_1 = {R1}$ Ω, $R_f = {Rf}$ Ω, $\\pm{Vrail}$ V rails) receives $v_{\\text{in}} = {Vin}$ V. What is $v_{\\text{out}}$?",
        "V",
        [
          "Find the non-inverting closed-loop gain first, then check against the ±{Vrail} V supply rails.",
          "v_out = (1 + Rf / R1) · v_in when the result stays within the rails.",
          "Compute (1 + {Rf}/{R1}) and multiply by {Vin} V.",
        ],
        "$v_{\\text{out}} = (1 + {Rf}/{R1})\\cdot {Vin}$ V, which stays below the $+{Vrail}$ V rail.",
        "(1 + Rf / R1) * Vin",
        [
          {
            value: "(Rf / R1) * Vin",
            message: "Don't drop the +1 in the non-inverting gain formula 1 + Rf / R1.",
          },
          {
            value: "Vrail",
            message: "Check the arithmetic: (1 + Rf/R1)·Vin stays inside ±{Vrail} V here, so the op-amp does not clip.",
          },
          {
            value: "-(1 + Rf / R1) * Vin",
            message: "This is a non-inverting stage, so positive Vin gives positive Vout.",
          },
        ],
      ),
      num(
        "boss-rled",
        "Stage 3 (Indicator LED): that output voltage $v_{\\text{out}}$ drives a status LED ($V_{\\text{LED}} = {Vled}$ V) through a series resistor $R_{\\text{LED}}$ to ground. Size $R_{\\text{LED}}$ for a ${ImA}$ mA LED current.",
        "Ω",
        [
          "Use your v_out from stage 2 as the supply driving the LED and series resistor.",
          "R_LED = (v_out − V_LED) / I, converting {ImA} mA to amps.",
          "Subtract {Vled} V from your stage-2 v_out, then divide by {ImA} × 10⁻³ A.",
        ],
        "With $v_{\\text{out}}$ from stage 2, $R_{\\text{LED}} = (v_{\\text{out}} - {Vled}) / ({ImA}\\times 10^{-3})$.",
        "((1 + Rf / R1) * Vin - Vled) / (ImA * 1e-3)",
        [
          {
            value: "((1 + Rf / R1) * Vin) / (ImA * 1e-3)",
            message: "Subtract the LED's {Vled} V forward drop from v_out before dividing by current.",
          },
          {
            value: "(Vrail - Vled) / (ImA * 1e-3)",
            message: "The LED is driven by the amplifier output v_out from stage 2, not directly by the +{Vrail} V rail.",
          },
          {
            value: "((1 + Rf / R1) * Vin + Vled) / (ImA * 1e-3)",
            message: "The LED drops voltage in series with R_LED, so subtract V_LED from v_out instead of adding it.",
          },
        ],
      ),
    ],
  };
}

function bossClipAndEnableProblem(): Problem {
  return {
    id: "boss-clip-and-enable",
    title: "Boss part 2: overload clip, enable gate, and load switch",
    intro: "Now hit the amplifier with an overload spike, evaluate the digital enable interlock, and compute the switched load current.",
    generate: (rng) => ({ ...pick(rng, BOSS_SWITCH_SETS) }),
    steps: [
      num(
        "boss-clip",
        "A sensor spike drives $v_{\\text{in}} = {Vin_high}$ V into the non-inverting stage ($R_1 = {R1}$ Ω, $R_f = {Rf}$ Ω, $\\pm{Vrail}$ V rails). Assuming rail-to-rail output, what is the actual $v_{\\text{out}}$?",
        "V",
        [
          "Multiply the input spike by the closed-loop gain (1 + Rf / R1) and compare against the supply rail.",
          "An op-amp cannot output a voltage higher than its positive power supply rail.",
          "Compute (1 + {Rf}/{R1}) · {Vin_high} V, notice it exceeds the upper supply limit, and clamp to that rail.",
        ],
        "Ideal gain predicts $(1 + {Rf}/{R1})\\cdot {Vin_high}$ V, which exceeds $+{Vrail}$ V, so the stage clips at $+{Vrail}$ V.",
        "Vrail",
        [
          {
            value: "(1 + Rf / R1) * Vin_high",
            message: "The ideal formula overshoots the +{Vrail} V rail—clamp v_out at the positive supply.",
          },
          {
            value: "(Rf / R1) * Vin_high",
            message: "Check both the +1 in non-inverting gain and the +{Vrail} V rail ceiling.",
          },
          {
            value: "-Vrail",
            message: "The input spike is positive on a non-inverting amp, so it clips at the positive rail.",
          },
        ],
      ),
      choice(
        "boss-enable",
        "The digital interlock computes $\\text{EN} = (A \\lor B) \\land \\neg C$ to drive the low-side transistor switch. With $A = {A}$, $B = {B}$, and $C = {C}$, what does $\\text{EN}$ command?",
        [
          { id: "sat", label: "EN = 1 (HIGH) — drive the transistor into saturation (switch ON)" },
          { id: "cut", label: "EN = 0 (LOW) — keep the transistor in cutoff (switch OFF)" },
          { id: "inv-sat", label: "EN = 1 (HIGH) — force the transistor into cutoff" },
          { id: "inv-cut", label: "EN = 0 (LOW) — drive the transistor into saturation" },
        ],
        "sat",
        [
          "Evaluate (A ∨ B) first and ¬C second, then combine them with AND.",
          "Here at least one of A or B is HIGH, and C is LOW so ¬C is HIGH.",
          "Both inputs to the final AND gate are HIGH, sending a HIGH command to close the low-side transistor switch.",
        ],
        "With $A = {A}, B = {B}, C = {C}$, $A \\lor B = 1$ and $\\neg C = 1$, so $\\text{EN} = 1 \\land 1 = 1$, driving the transistor into saturation (ON).",
        {
          cut: "Check ¬C: because C = 0, ¬C = 1, and at least one of A or B is 1, so EN is HIGH.",
          "inv-sat": "A HIGH control signal turns a low-side NPN switch ON (saturation), not OFF.",
          "inv-cut": "Both the logic evaluation (EN = 1) and the switch state (HIGH = saturation) are flipped here.",
        },
      ),
      num(
        "boss-iload",
        "With $\\text{EN}$ HIGH, the transistor saturates ($V_{CE,\\text{sat}} = {Vsat}$ V) below a load resistor $R_{\\text{load}} = {Rload}$ Ω powered by $V_{CC} = {Vcc}$ V. What load current flows?",
        "A",
        [
          "Subtract the saturated transistor's small collector-emitter drop from Vcc to get the voltage across Rload.",
          "I_load = (Vcc − V_CE,sat) / Rload.",
          "Subtract {Vsat} V from {Vcc} V, then divide by {Rload} Ω.",
        ],
        "In saturation the load sees $V_{CC} - V_{CE,\\text{sat}} = {Vcc} - {Vsat}$ V, giving $I_{\\text{load}} = ({Vcc} - {Vsat})/{Rload}$.",
        "(Vcc - Vsat) / Rload",
        [
          {
            value: "Vcc / Rload",
            message: "Remember to subtract the {Vsat} V saturation drop across the transistor before dividing by {Rload} Ω.",
          },
          {
            value: "(Vcc + Vsat) / Rload",
            message: "The transistor drops {Vsat} V rather than adding to Vcc—subtract it.",
          },
          {
            value: "Vsat / Rload",
            message: "Use the voltage across Rload (Vcc − Vsat), not the voltage across the transistor.",
          },
        ],
      ),
    ],
  };
}
