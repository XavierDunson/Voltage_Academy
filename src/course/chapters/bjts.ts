import type { Rng } from "../../lib/rng";
import type { Chapter, ChoiceStep, NumStep, Problem } from "../types";

export const BJTS_FOOTER =
  "Voltage Academy is a practice companion to your college coursework, not a replacement for it.";

/** Extra XP when the boss lesson is cleared without opening the solution on every step. */
export const BJTS_BOSS_BONUS = 48;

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

// --- Curated parameter sets (verified over 40 seeds for clean units, solid operating margins, zero hint leaks, and zero mistake collisions) ---

export const CURRENTS_BETA_SETS = [
  { ibUa: 40, ibA: 40e-6, beta: 24, vccV: 12, rcOhm: 1000 },
  { ibUa: 50, ibA: 50e-6, beta: 39, vccV: 12, rcOhm: 1000 },
  { ibUa: 80, ibA: 80e-6, beta: 25, vccV: 10, rcOhm: 1000 },
  { ibUa: 60, ibA: 60e-6, beta: 49, vccV: 15, rcOhm: 1000 },
  { ibUa: 100, ibA: 100e-6, beta: 30, vccV: 12, rcOhm: 1000 },
  { ibUa: 120, ibA: 120e-6, beta: 50, vccV: 15, rcOhm: 1000 },
] as const;

export const CURRENTS_REVERSE_SETS = [
  { icMa: 4.8, icA: 4.8e-3, beta: 24, vccV: 12, rcOhm: 1000 },
  { icMa: 7.8, icA: 7.8e-3, beta: 39, vccV: 15, rcOhm: 820 },
  { icMa: 3.8, icA: 3.8e-3, beta: 19, vccV: 10, rcOhm: 1200 },
  { icMa: 9.8, icA: 9.8e-3, beta: 49, vccV: 18, rcOhm: 680 },
  { icMa: 6.0, icA: 6.0e-3, beta: 40, vccV: 12, rcOhm: 1000 },
  { icMa: 12.5, icA: 12.5e-3, beta: 50, vccV: 18, rcOhm: 600 },
] as const;

export const FIXED_ACTIVE_SETS = [
  { vccV: 12, vbbV: 2.7, rbK: 50, rbOhm: 50000, rcOhm: 1200, beta: 100, vbeOn: 0.7, vceSat: 0.2 },
  { vccV: 15, vbbV: 3.1, rbK: 60, rbOhm: 60000, rcOhm: 1500, beta: 120, vbeOn: 0.7, vceSat: 0.2 },
  { vccV: 10, vbbV: 2.5, rbK: 45, rbOhm: 45000, rcOhm: 1000, beta: 100, vbeOn: 0.7, vceSat: 0.2 },
  { vccV: 14, vbbV: 3.2, rbK: 50, rbOhm: 50000, rcOhm: 1200, beta: 80, vbeOn: 0.7, vceSat: 0.2 },
  { vccV: 18, vbbV: 3.7, rbK: 60, rbOhm: 60000, rcOhm: 1000, beta: 150, vbeOn: 0.7, vceSat: 0.2 },
  { vccV: 16, vbbV: 2.9, rbK: 44, rbOhm: 44000, rcOhm: 1600, beta: 110, vbeOn: 0.7, vceSat: 0.2 },
] as const;

export const FIXED_SAT_SETS = [
  { vccV: 6, vbbV: 3.7, rbK: 12, rbOhm: 12000, rcOhm: 500, beta: 100, vbeOn: 0.7, vceSat: 0.2 },
  { vccV: 8, vbbV: 4.7, rbK: 10, rbOhm: 10000, rcOhm: 400, beta: 120, vbeOn: 0.7, vceSat: 0.2 },
  { vccV: 9, vbbV: 3.7, rbK: 10, rbOhm: 10000, rcOhm: 600, beta: 100, vbeOn: 0.7, vceSat: 0.2 },
  { vccV: 5, vbbV: 3.3, rbK: 10, rbOhm: 10000, rcOhm: 300, beta: 120, vbeOn: 0.7, vceSat: 0.2 },
  { vccV: 10, vbbV: 5.0, rbK: 15, rbOhm: 15000, rcOhm: 500, beta: 150, vbeOn: 0.7, vceSat: 0.2 },
  { vccV: 7, vbbV: 4.3, rbK: 12, rbOhm: 12000, rcOhm: 400, beta: 110, vbeOn: 0.7, vceSat: 0.2 },
] as const;

export const SWITCH_GUIDED_SETS = [
  { vccV: 5, vDriveV: 3.3, rLoadOhm: 320, betaMin: 50, od: 2, vbeOn: 0.7, vceSat: 0.2 },
  { vccV: 9, vDriveV: 3.3, rLoadOhm: 220, betaMin: 50, od: 2, vbeOn: 0.7, vceSat: 0.2 },
  { vccV: 10, vDriveV: 5.0, rLoadOhm: 280, betaMin: 50, od: 3, vbeOn: 0.7, vceSat: 0.2 },
  { vccV: 6, vDriveV: 3.3, rLoadOhm: 290, betaMin: 60, od: 3, vbeOn: 0.7, vceSat: 0.2 },
  { vccV: 8, vDriveV: 5.0, rLoadOhm: 260, betaMin: 40, od: 2.5, vbeOn: 0.7, vceSat: 0.2 },
  { vccV: 7, vDriveV: 3.3, rLoadOhm: 200, betaMin: 50, od: 2, vbeOn: 0.7, vceSat: 0.2 },
] as const;

export const SWITCH_TURN_SETS = [
  { vccV: 6, vDriveV: 5.0, rLoadOhm: 232, betaMin: 40, od: 2.5, vbeOn: 0.7, vceSat: 0.2 },
  { vccV: 10, vDriveV: 3.3, rLoadOhm: 490, betaMin: 40, od: 2, vbeOn: 0.7, vceSat: 0.2 },
  { vccV: 8, vDriveV: 3.3, rLoadOhm: 300, betaMin: 50, od: 3, vbeOn: 0.7, vceSat: 0.2 },
  { vccV: 5, vDriveV: 3.3, rLoadOhm: 160, betaMin: 60, od: 2, vbeOn: 0.7, vceSat: 0.2 },
  { vccV: 9, vDriveV: 5.0, rLoadOhm: 352, betaMin: 50, od: 3, vbeOn: 0.7, vceSat: 0.2 },
  { vccV: 7, vDriveV: 5.0, rLoadOhm: 170, betaMin: 40, od: 2, vbeOn: 0.7, vceSat: 0.2 },
] as const;

export const DIVIDER_GUIDED_SETS = [
  { vccV: 12, r1K: 36, r2K: 12, r1Ohm: 36000, r2Ohm: 12000, rcK: 2, rcOhm: 2000, reOhm: 1000, beta: 100, vbeOn: 0.7, vceSat: 0.2 },
  { vccV: 15, r1K: 40, r2K: 10, r1Ohm: 40000, r2Ohm: 10000, rcK: 3, rcOhm: 3000, reOhm: 1000, beta: 120, vbeOn: 0.7, vceSat: 0.2 },
  { vccV: 18, r1K: 30, r2K: 15, r1Ohm: 30000, r2Ohm: 15000, rcK: 1.5, rcOhm: 1500, reOhm: 1000, beta: 100, vbeOn: 0.7, vceSat: 0.2 },
  { vccV: 16, r1K: 24, r2K: 8, r1Ohm: 24000, r2Ohm: 8000, rcK: 2.2, rcOhm: 2200, reOhm: 1000, beta: 100, vbeOn: 0.7, vceSat: 0.2 },
  { vccV: 14, r1K: 25, r2K: 10, r1Ohm: 25000, r2Ohm: 10000, rcK: 1.8, rcOhm: 1800, reOhm: 800, beta: 90, vbeOn: 0.7, vceSat: 0.2 },
  { vccV: 20, r1K: 36, r2K: 9, r1Ohm: 36000, r2Ohm: 9000, rcK: 2.5, rcOhm: 2500, reOhm: 1200, beta: 110, vbeOn: 0.7, vceSat: 0.2 },
] as const;

export const DIVIDER_STABILITY_SETS = [
  { vccV: 12, r1K: 28, r2K: 7, r1Ohm: 28000, r2Ohm: 7000, rcK: 2.4, rcOhm: 2400, reOhm: 800, beta: 120, vbeOn: 0.7, vceSat: 0.2 },
  { vccV: 15, r1K: 30, r2K: 10, r1Ohm: 30000, r2Ohm: 10000, rcK: 2.2, rcOhm: 2200, reOhm: 1000, beta: 80, vbeOn: 0.7, vceSat: 0.2 },
  { vccV: 16, r1K: 32, r2K: 16, r1Ohm: 32000, r2Ohm: 16000, rcK: 1.8, rcOhm: 1800, reOhm: 1200, beta: 100, vbeOn: 0.7, vceSat: 0.2 },
  { vccV: 18, r1K: 36, r2K: 12, r1Ohm: 36000, r2Ohm: 12000, rcK: 2, rcOhm: 2000, reOhm: 1200, beta: 120, vbeOn: 0.7, vceSat: 0.2 },
  { vccV: 20, r1K: 45, r2K: 15, r1Ohm: 45000, r2Ohm: 15000, rcK: 2.5, rcOhm: 2500, reOhm: 1500, beta: 140, vbeOn: 0.7, vceSat: 0.2 },
  { vccV: 14, r1K: 24, r2K: 12, r1Ohm: 24000, r2Ohm: 12000, rcK: 1.5, rcOhm: 1500, reOhm: 1000, beta: 110, vbeOn: 0.7, vceSat: 0.2 },
] as const;

export const BOSS_RELAY_SETS = [
  { vccV: 10, vDriveV: 3.3, rLoadOhm: 245, betaMin: 50, od: 2, vbeOn: 0.7, vceSat: 0.2 },
  { vccV: 9, vDriveV: 5.0, rLoadOhm: 200, betaMin: 40, od: 3, vbeOn: 0.7, vceSat: 0.2 },
  { vccV: 6, vDriveV: 3.3, rLoadOhm: 116, betaMin: 40, od: 2.5, vbeOn: 0.7, vceSat: 0.2 },
  { vccV: 8, vDriveV: 3.3, rLoadOhm: 260, betaMin: 50, od: 2, vbeOn: 0.7, vceSat: 0.2 },
  { vccV: 5, vDriveV: 3.3, rLoadOhm: 150, betaMin: 40, od: 3, vbeOn: 0.7, vceSat: 0.2 },
  { vccV: 7, vDriveV: 5.0, rLoadOhm: 200, betaMin: 50, od: 2.5, vbeOn: 0.7, vceSat: 0.2 },
] as const;

export const BOSS_PREDRIVER_SETS = [
  { vccV: 15, r1K: 36, r2K: 12, r1Ohm: 36000, r2Ohm: 12000, rcK: 2.4, rcOhm: 2400, reOhm: 1000, beta: 100, vbeOn: 0.7, vceSat: 0.2 },
  { vccV: 12, r1K: 30, r2K: 10, r1Ohm: 30000, r2Ohm: 10000, rcK: 2.2, rcOhm: 2200, reOhm: 900, beta: 120, vbeOn: 0.7, vceSat: 0.2 },
  { vccV: 18, r1K: 40, r2K: 10, r1Ohm: 40000, r2Ohm: 10000, rcK: 2.7, rcOhm: 2700, reOhm: 1000, beta: 100, vbeOn: 0.7, vceSat: 0.2 },
  { vccV: 16, r1K: 32, r2K: 8, r1Ohm: 32000, r2Ohm: 8000, rcK: 2.5, rcOhm: 2500, reOhm: 1000, beta: 110, vbeOn: 0.7, vceSat: 0.2 },
  { vccV: 20, r1K: 45, r2K: 15, r1Ohm: 45000, r2Ohm: 15000, rcK: 2.2, rcOhm: 2200, reOhm: 1200, beta: 120, vbeOn: 0.7, vceSat: 0.2 },
  { vccV: 14, r1K: 28, r2K: 7, r1Ohm: 28000, r2Ohm: 7000, rcK: 2.5, rcOhm: 2500, reOhm: 800, beta: 90, vbeOn: 0.7, vceSat: 0.2 },
] as const;

/**
 * Chapter 27: BJTs: bipolar junction transistors.
 * Terminal currents (β and α), cutoff/active/saturation operating regions,
 * low-side saturated switch sizing, Thévenin voltage-divider bias with emitter
 * degeneration, and a relay driver + pre-driver Q-point boss.
 */
export const bjtsChapter: Chapter = {
  id: "bjts",
  number: 27,
  title: "BJTs: bipolar junction transistors",
  blurb: "A tiny base current steers a much larger collector current—turning one three-terminal silicon device into either a crisp switch or a stable amplifier.",
  college: "Intro electronics: BJT current gains, operating regions, saturated switching, and voltage-divider biasing.",
  topics: ["Currents β and α", "Cutoff, active, saturation", "BJT as a switch", "Voltage-divider bias"],
  art: "bjt-currents",
  badge: "Current Valve",
  lessons: [
    {
      id: "bjt-currents-beta",
      title: "Collector, base, and emitter currents (β and α)",
      minutes: 14,
      summary: "Relate I_B, I_C, and I_E by KCL and see why β = I_C / I_B keeps α = I_C / I_E just below unity.",
      kind: "play",
      blocks: [
        { type: "art", art: "bjt-currents" },
        {
          type: "p",
          text: "Picture a bipolar junction transistor (BJT) as a precision current valve with three pins: Base (B), Collector (C), and Emitter (E). In an NPN transistor operating in its forward-active mode, feeding a small control current $I_{\\mathrm{B}}$ into the base opens a much larger current $I_{\\mathrm{C}} = \\beta\\,I_{\\mathrm{B}}$ flowing into the collector, where $\\beta$ is the common-emitter current gain (often $20$ to $200$ depending on the transistor).",
        },
        {
          type: "p",
          text: "Both currents meet inside the transistor and exit out of the emitter terminal. Treating the entire BJT package as one node, Kirchhoff's Current Law locks all three pin currents together:",
        },
        {
          type: "math",
          tex: "I_{\\mathrm{C}} = \\beta\\,I_{\\mathrm{B}}, \\qquad I_{\\mathrm{E}} = I_{\\mathrm{C}} + I_{\\mathrm{B}} = (\\beta + 1)\\,I_{\\mathrm{B}}, \\qquad \\alpha = \\frac{I_{\\mathrm{C}}}{I_{\\mathrm{E}}} = \\frac{\\beta}{\\beta + 1}",
        },
        {
          type: "callout",
          title: "Math pit stop: ratios just under one",
          text: "Because $I_{\\mathrm{B}} > 0$ adds onto $I_{\\mathrm{C}}$ inside $I_{\\mathrm{E}} = I_{\\mathrm{C}} + I_{\\mathrm{B}}$, the numerator $I_{\\mathrm{C}}$ is always slightly smaller than the denominator $I_{\\mathrm{E}}$. That makes the common-base current gain $\\alpha = I_{\\mathrm{C}}/I_{\\mathrm{E}} = \\beta/(\\beta + 1)$ strictly less than $1$—for instance $\\beta = 24$ gives $\\alpha = 24/25 = 0.96$, and $\\beta = 49$ gives $\\alpha = 49/50 = 0.98$.",
        },
        {
          type: "p",
          text: "Worked check: if $I_{\\mathrm{B}} = 50\\ \\mu\\text{A}$ and $\\beta = 39$, then $I_{\\mathrm{C}} = 39 \\times 50\\ \\mu\\text{A} = 1.95\\text{ mA}$, $I_{\\mathrm{E}} = 1.95\\text{ mA} + 0.05\\text{ mA} = 2.00\\text{ mA}$, and $\\alpha = 1.95 / 2.00 = 0.975$. Going the other way, if you measure $I_{\\mathrm{C}} = 7.8\\text{ mA}$ with $\\beta = 39$, then $I_{\\mathrm{B}} = 7.8\\text{ mA} / 39 = 200\\ \\mu\\text{A}$ and $I_{\\mathrm{E}} = 8.0\\text{ mA}$.",
        },
        {
          type: "callout",
          title: "Before you start",
          text: BJTS_FOOTER,
        },
      ],
      problems: [guidedBetaAlphaProblem(), yourTurnCurrentRelationsProblem()],
    },
    {
      id: "operating-regions",
      title: "Cutoff, active, and saturation on the output curves",
      minutes: 16,
      summary: "Test V_BB and trial V_CE to classify cutoff, forward-active, or saturation, then find I_B, I_C, V_CE, and transistor heat.",
      kind: "play",
      blocks: [
        { type: "art", art: "bjt-regions" },
        {
          type: "p",
          text: "An NPN common-emitter stage sets base current using a base supply $V_{\\mathrm{BB}}$ and resistor $R_{\\mathrm{B}}$, while the collector supply $V_{\\mathrm{CC}}$ feeds collector resistor $R_{\\mathrm{C}}$ above a grounded emitter. On the $I_{\\mathrm{C}}$–$V_{\\mathrm{CE}}$ output graph, the circuit sits in one of three distinct DC regions under the standard silicon model ($V_{\\mathrm{BE(on)}} = 0.7\\text{ V}$, $V_{\\mathrm{CE(sat)}} = 0.2\\text{ V}$):",
        },
        {
          type: "p",
          text: "1. Cutoff ($V_{\\mathrm{BB}} \\le 0.7\\text{ V}$): the base-emitter junction never turns on, so $I_{\\mathrm{B}} = 0$, $I_{\\mathrm{C}} = 0$, and $V_{\\mathrm{CE}} = V_{\\mathrm{CC}}$. 2. Forward-active ($V_{\\mathrm{BB}} > 0.7\\text{ V}$ and $V_{\\mathrm{CE}} > 0.2\\text{ V}$): the transistor acts as a controlled current source $I_{\\mathrm{C}} = \\beta\\,I_{\\mathrm{B}}$ with $V_{\\mathrm{CE}} = V_{\\mathrm{CC}} - I_{\\mathrm{C}} R_{\\mathrm{C}}$. 3. Saturation ($V_{\\mathrm{CC}} - \\beta I_{\\mathrm{B}} R_{\\mathrm{C}} \\le 0.2\\text{ V}$): the resistor $R_{\\mathrm{C}}$ cannot allow $\\beta I_{\\mathrm{B}}$ without dragging the collector below $0.2\\text{ V}$, so $V_{\\mathrm{CE}}$ hits its floor $V_{\\mathrm{CE(sat)}} = 0.2\\text{ V}$ and collector current clamps at $I_{\\mathrm{C(sat)}}$.",
        },
        {
          type: "math",
          tex: "I_{\\mathrm{B}} = \\frac{V_{\\mathrm{BB}} - V_{\\mathrm{BE(on)}}}{R_{\\mathrm{B}}}, \\qquad I_{\\mathrm{C(sat)}} = \\frac{V_{\\mathrm{CC}} - V_{\\mathrm{CE(sat)}}}{R_{\\mathrm{C}}}, \\qquad P_{\\mathrm{Q}} = V_{\\mathrm{CE}} I_{\\mathrm{C}} + V_{\\mathrm{BE(on)}} I_{\\mathrm{B}}",
        },
        {
          type: "callout",
          title: "Always test active first, then check V_CE",
          text: "When $V_{\\mathrm{BB}} > V_{\\mathrm{BE(on)}}$, compute $I_{\\mathrm{B}}$ from base-loop KVL and form the trial collector voltage $V_{\\mathrm{CE,trial}} = V_{\\mathrm{CC}} - \\beta I_{\\mathrm{B}} R_{\\mathrm{C}}$. Only if $V_{\\mathrm{CE,trial}} > V_{\\mathrm{CE(sat)}}$ is the transistor actually active. If $V_{\\mathrm{CE,trial}} \\le V_{\\mathrm{CE(sat)}}$, the BJT is saturated: discard $\\beta I_{\\mathrm{B}}$, lock $V_{\\mathrm{CE}} = V_{\\mathrm{CE(sat)}}$, and compute $I_{\\mathrm{C}} = (V_{\\mathrm{CC}} - V_{\\mathrm{CE(sat)}})/R_{\\mathrm{C}}$. Notice that saturation collapses $V_{\\mathrm{CE}}$ to $0.2\\text{ V}$, so a saturated transistor stays much cooler than one dissipating volts in active mode—though in saturation the base-emitter power $V_{\\mathrm{BE(on)}} I_{\\mathrm{B}}$ becomes a noticeable share of $P_{\\mathrm{Q}}$.",
        },
      ],
      problems: [guidedActiveQpointProblem(), yourTurnSaturationCheckProblem()],
    },
    {
      id: "bjt-as-switch",
      title: "Using an NPN transistor as a saturated low-side switch",
      minutes: 15,
      summary: "Size a microcontroller-driven low-side switch using I_C(sat), worst-case β_min, overdrive factor, and maximum R_B.",
      kind: "play",
      blocks: [
        { type: "art", art: "bjt-switch" },
        {
          type: "p",
          text: "Put a DC load $R_{\\mathrm{L}}$ (an LED chain, buzzer, or small coil) between $V_{\\mathrm{CC}}$ and the NPN collector, tie the emitter to ground, and drive the base from a logic output $V_{\\mathrm{drive}}$ ($3.3\\text{ V}$ or $5\\text{ V}$) through base resistor $R_{\\mathrm{B}}$. When $V_{\\mathrm{drive}} = 0\\text{ V}$, the transistor is in cutoff and the load is off. When $V_{\\mathrm{drive}}$ goes high, you want hard saturation ($V_{\\mathrm{CE}} = V_{\\mathrm{CE(sat)}} = 0.2\\text{ V}$) so nearly all of $V_{\\mathrm{CC}}$ lands across the load.",
        },
        {
          type: "p",
          text: "Real BJTs have wide $\\beta$ variation from part to part and across temperature. To guarantee saturation on every unit, engineers design with the datasheet minimum $\\beta_{\\min}$ and then multiply the borderline base current $I_{\\mathrm{B,min}} = I_{\\mathrm{C(sat)}} / \\beta_{\\min}$ by an overdrive factor $k_{\\mathrm{OD}}$ (typically $2$ to $5$). Finally, pick $R_{\\mathrm{B}} \\le R_{\\mathrm{B,max}}$ so the logic pin pushes at least $I_{\\mathrm{B,drive}}$ into the base:",
        },
        {
          type: "math",
          tex: "I_{\\mathrm{C(sat)}} = \\frac{V_{\\mathrm{CC}} - V_{\\mathrm{CE(sat)}}}{R_{\\mathrm{L}}}, \\qquad I_{\\mathrm{B,min}} = \\frac{I_{\\mathrm{C(sat)}}}{\\beta_{\\min}}, \\qquad I_{\\mathrm{B,drive}} = k_{\\mathrm{OD}}\\,I_{\\mathrm{B,min}}, \\qquad R_{\\mathrm{B,max}} = \\frac{V_{\\mathrm{drive}} - V_{\\mathrm{BE(on)}}}{I_{\\mathrm{B,drive}}}",
        },
        {
          type: "callout",
          title: "Why R_B,max is a ceiling, not a floor",
          text: "Ohm's law puts $R_{\\mathrm{B}}$ in the denominator of $I_{\\mathrm{B}} = (V_{\\mathrm{drive}} - V_{\\mathrm{BE(on)}})/R_{\\mathrm{B}}$. Choosing a resistor larger than $R_{\\mathrm{B,max}}$ starves the base and risks slipping out of saturation into hot active operation. Rounding down to the next standard resistor below $R_{\\mathrm{B,max}}$ increases base current and keeps the switch solidly saturated.",
        },
      ],
      problems: [guidedLowsideSwitchProblem(), yourTurnSwitchDesignProblem()],
    },
    {
      id: "voltage-divider-bias",
      title: "Thévenin base divider bias with emitter degeneration",
      minutes: 17,
      summary: "Reduce R1 and R2 to V_th and R_th, solve the exact base-emitter loop with (β + 1)R_E, and see why R_E stabilizes I_C.",
      kind: "play",
      blocks: [
        { type: "art", art: "bjt-bias" },
        {
          type: "p",
          text: "Fixed base-resistor bias is fragile: because $I_{\\mathrm{C}} = \\beta I_{\\mathrm{B}}$, doubling $\\beta$ doubles collector current and can shove an amplifier straight into saturation. Adding a voltage divider ($R_1$ from $V_{\\mathrm{CC}}$ to base, $R_2$ from base to ground) plus an emitter resistor $R_{\\mathrm{E}}$ fixes that problem using built-in negative feedback.",
        },
        {
          type: "p",
          text: "Start by turning the $V_{\\mathrm{CC}}$–$R_1$–$R_2$ bias network into its Thévenin equivalent at the base terminal ($V_{\\mathrm{th}}$ and $R_{\\mathrm{th}}$). Then walk KVL around the base-emitter loop using $I_{\\mathrm{E}} = (\\beta + 1)I_{\\mathrm{B}}$—notice how $R_{\\mathrm{E}}$ looks $(\\beta + 1)$ times larger from the base side because it carries emitter current while base current flows through $R_{\\mathrm{th}}$:",
        },
        {
          type: "math",
          tex: "V_{\\mathrm{th}} = V_{\\mathrm{CC}}\\frac{R_2}{R_1 + R_2}, \\qquad R_{\\mathrm{th}} = R_1 \\parallel R_2 = \\frac{R_1 R_2}{R_1 + R_2}, \\qquad I_{\\mathrm{B}} = \\frac{V_{\\mathrm{th}} - V_{\\mathrm{BE(on)}}}{R_{\\mathrm{th}} + (\\beta + 1)R_{\\mathrm{E}}}",
        },
        {
          type: "math",
          tex: "I_{\\mathrm{C}} = \\beta\\,I_{\\mathrm{B}}, \\qquad V_{\\mathrm{E}} = (\\beta + 1)\\,I_{\\mathrm{B}}\\,R_{\\mathrm{E}}, \\qquad V_{\\mathrm{C}} = V_{\\mathrm{CC}} - I_{\\mathrm{C}} R_{\\mathrm{C}}, \\qquad V_{\\mathrm{CE}} = V_{\\mathrm{C}} - V_{\\mathrm{E}}",
        },
        {
          type: "callout",
          title: "Why emitter degeneration tames β spread",
          text: "Multiply $I_{\\mathrm{B}}$ by $(\\beta + 1)$ to find $I_{\\mathrm{E}} = (V_{\\mathrm{th}} - V_{\\mathrm{BE(on)}})/[R_{\\mathrm{E}} + R_{\\mathrm{th}}/(\\beta + 1)]$. Whenever $(\\beta + 1)R_{\\mathrm{E}} \\gg R_{\\mathrm{th}}$, $\\beta$ nearly cancels out of $I_{\\mathrm{E}}$ and $I_{\\mathrm{C}}$. Physically, if a transistor with higher $\\beta$ tries to pull more current through $R_{\\mathrm{E}}$, the voltage $V_{\\mathrm{E}} = I_{\\mathrm{E}} R_{\\mathrm{E}}$ climbs, pinching $V_{\\mathrm{BE}} = V_{\\mathrm{B}} - V_{\\mathrm{E}}$ smaller and holding collector current steady.",
        },
      ],
      problems: [guidedDividerTheveninProblem(), yourTurnReStabilityProblem()],
    },
    {
      id: "boss-driver-stage",
      title: "Boss: designing a stable relay driver & Q-point check",
      minutes: 18,
      summary: "Size a saturated low-side relay switch with overdrive, then verify the Q-point and power dissipation of a divider-biased pre-driver.",
      kind: "play",
      boss: true,
      blocks: [
        { type: "art", art: "bjt-boss" },
        {
          type: "p",
          text: "A two-stage controller board combines both BJT roles from this chapter. Stage A is a low-side NPN switch that energizes a DC relay coil $R_{\\mathrm{coil}}$ from $V_{\\mathrm{CC}}$ when driven by a logic signal $V_{\\mathrm{drive}}$ with overdrive factor $k_{\\mathrm{OD}}$ and worst-case $\\beta_{\\min}$. Stage B is a voltage-divider-biased common-emitter pre-driver whose forward-active Q-point ($I_{\\mathrm{C}}$, $V_{\\mathrm{CE}}$) and power dissipation $P_{\\mathrm{Q}}$ must stay safely inside limits.",
        },
        {
          type: "math",
          tex: "R_{\\mathrm{B,max}} = \\frac{V_{\\mathrm{drive}} - V_{\\mathrm{BE(on)}}}{k_{\\mathrm{OD}}\\,I_{\\mathrm{C(sat)}}/\\beta_{\\min}}, \\qquad I_{\\mathrm{B}} = \\frac{V_{\\mathrm{th}} - V_{\\mathrm{BE(on)}}}{R_{\\mathrm{th}} + (\\beta + 1)R_{\\mathrm{E}}}, \\qquad P_{\\mathrm{Q}} = V_{\\mathrm{CE}} I_{\\mathrm{C}} + V_{\\mathrm{BE(on)}} I_{\\mathrm{B}}",
        },
        {
          type: "callout",
          title: "Badge",
          text: "Clearing both driver checks completes Chapter 27, pays the boss bonus on top of step XP (when at least one boss step is earned without opening the worked solution), and unlocks the Current Valve badge.",
        },
      ],
      problems: [bossRelaySwitchStageProblem(), bossPredriverQpointProblem()],
    },
  ],
};

// --- Lesson 1 problems ---

function guidedBetaAlphaProblem(): Problem {
  return {
    id: "guided-beta-alpha",
    title: "Guided: collector current, emitter current, and α",
    intro: "An NPN transistor operates in its forward-active region with base current $I_{\\mathrm{B}} = {ibUa}\\ \\mu\\text{A}$ and DC current gain $\\beta = {beta}$.",
    generate: (rng) => ({ ...pick(rng, CURRENTS_BETA_SETS) }),
    schematic: (v) => ({
      kind: "bjt-circuit",
      volts: v.vccV!,
      resistors: [],
      bjtCircuit: {
        kind: "bjt-circuit",
        mode: "common-emitter",
        vccLabel: `${v.vccV} V`,
        biasLabel: `I_B = ${v.ibUa} µA, β = ${v.beta}`,
        rcLabel: `R_C = ${v.rcOhm} Ω`,
        statusText: `Forward-active, β = ${v.beta}`,
        highlight: "collector",
      },
    }),
    steps: [
      choice(
        "alpha-less-than-one",
        "Before computing numbers, why must the common-base gain $\\alpha = I_{\\mathrm{C}} / I_{\\mathrm{E}}$ always be slightly less than $1$ when $I_{\\mathrm{B}} > 0$?",
        [
          { id: "kcl-ie", label: "KCL gives I_E = I_C + I_B, so emitter current always exceeds collector current" },
          { id: "sat-drop", label: "V_CE(sat) drops 0.2 V across the collector resistor" },
          { id: "beta-invert", label: "Because α equals 1 / β, which shrinks below 1 when β is positive" },
          { id: "leak-rev", label: "Collector current flows backward out of the base terminal" },
        ],
        "kcl-ie",
        [
          "Write Kirchhoff's Current Law for the entire three-terminal transistor package.",
          "Both I_C (entering the collector) and I_B (entering the base) combine to leave through the emitter.",
          "Compare the numerator I_C against the denominator I_E = I_C + I_B in the ratio α = I_C / I_E.",
        ],
        "By KCL, $I_{\\mathrm{E}} = I_{\\mathrm{C}} + I_{\\mathrm{B}}$. With $I_{\\mathrm{B}} > 0$, $I_{\\mathrm{C}}$ is strictly less than $I_{\\mathrm{E}}$, making $\\alpha = I_{\\mathrm{C}}/I_{\\mathrm{E}} = \\beta/(\\beta + 1) < 1$.",
        {
          "sat-drop": "Saturation voltage affects V_CE on the collector loop, not the KCL identity I_E = I_C + I_B.",
          "beta-invert": "1 / β equals I_B / I_C, whereas α = I_C / I_E = β / (β + 1).",
          "leak-rev": "In forward-active NPN operation, conventional base current enters the base and exits together with I_C at the emitter.",
        },
      ),
      num(
        "ic",
        "With $I_{\\mathrm{B}} = {ibUa}\\ \\mu\\text{A}$ and $\\beta = {beta}$, what is the collector current $I_{\\mathrm{C}}$?",
        "A",
        [
          "In forward-active mode, collector current scales base current by the factor β.",
          "Convert microamps to amps first, then compute I_C = β · I_B.",
          "Multiply {beta} by {ibUa} × 10^-6 A.",
        ],
        "Converting ${ibUa}\\ \\mu\\text{A} = {ibUa}\\times 10^{-6}\\text{ A}$ gives $I_{\\mathrm{C}} = {beta} \\cdot I_{\\mathrm{B}}$.",
        "beta * ibA",
        [
          {
            value: "(beta + 1) * ibA",
            message: "That multiplies by (β + 1), which gives emitter current I_E rather than collector current I_C.",
          },
          {
            value: "ibA / beta",
            message: "Collector current is larger than base current by β, so multiply rather than dividing.",
          },
          {
            value: "beta * ibUa",
            message: "Remember the micro prefix: {ibUa} µA is {ibUa} × 10^-6 A (you can also enter mA).",
          },
        ],
      ),
      num(
        "ie",
        "Now find the total emitter current $I_{\\mathrm{E}}$ leaving the emitter pin.",
        "A",
        [
          "Both the base stream and the collector stream join together at the emitter.",
          "Use KCL: I_E = I_C + I_B = (β + 1) · I_B.",
          "Add {ibUa} × 10^-6 A to the collector current you just computed.",
        ],
        "$I_{\\mathrm{E}} = I_{\\mathrm{C}} + I_{\\mathrm{B}} = ({beta} + 1)({ibUa}\\times 10^{-6})$ A.",
        "(beta + 1) * ibA",
        [
          {
            value: "beta * ibA",
            message: "That is I_C alone. Do not drop the base current I_B entering the emitter.",
          },
          {
            value: "(beta - 1) * ibA",
            message: "Base current enters the transistor alongside collector current, so add I_B rather than subtracting it.",
          },
          {
            value: "(beta + 1) * ibUa",
            message: "Keep the microamp prefix converted to amps (or enter the result with mA).",
          },
        ],
      ),
      num(
        "alpha",
        "Finally, compute the common-base current gain $\\alpha = I_{\\mathrm{C}} / I_{\\mathrm{E}}$ (plain dimensionless ratio).",
        "",
        [
          "Form the ratio of collector current to total emitter current.",
          "Divide I_C by I_E, or write β divided by (β plus unity).",
          "Compute {beta} divided by one more than {beta} as a decimal.",
        ],
        "$\\alpha = \\frac{I_{\\mathrm{C}}}{I_{\\mathrm{E}}} = \\frac{{beta}}{{beta} + 1}$.",
        "beta / (beta + 1)",
        [
          {
            value: "1",
            message: "α approaches unity when β is huge, but I_E = I_C + I_B keeps α strictly below 1 here.",
          },
          {
            value: "1 / (beta + 1)",
            message: "That is I_B / I_E, the base fraction of emitter current. Put I_C in the numerator.",
          },
          {
            value: "(beta + 1) / beta",
            message: "Flip the ratio: collector current goes on top and larger emitter current goes on bottom.",
          },
        ],
      ),
    ],
  };
}

function yourTurnCurrentRelationsProblem(): Problem {
  return {
    id: "your-turn-current-relations",
    title: "Your turn: working backward from collector current",
    intro: "A bench ammeter measures $I_{\\mathrm{C}} = {icMa}$ mA in a forward-active NPN stage whose datasheet gain is $\\beta = {beta}$.",
    generate: (rng) => ({ ...pick(rng, CURRENTS_REVERSE_SETS) }),
    schematic: (v) => ({
      kind: "bjt-circuit",
      volts: v.vccV!,
      resistors: [],
      bjtCircuit: {
        kind: "bjt-circuit",
        mode: "common-emitter",
        vccLabel: `${v.vccV} V`,
        biasLabel: `I_C = ${v.icMa} mA, β = ${v.beta}`,
        rcLabel: `R_C = ${v.rcOhm} Ω`,
        statusText: `Active stage, β = ${v.beta}`,
        highlight: "emitter",
      },
    }),
    steps: [
      num(
        "ib",
        "Given $I_{\\mathrm{C}} = {icMa}$ mA and $\\beta = {beta}$, what base current $I_{\\mathrm{B}}$ must be entering the base?",
        "A",
        [
          "Invert the active collector current equation I_C = β · I_B.",
          "I_B = I_C / β, with I_C converted from milliamps to amps.",
          "Divide {icMa} × 10^-3 A by {beta}.",
        ],
        "$I_{\\mathrm{B}} = I_{\\mathrm{C}} / {beta} = ({icMa}\\times 10^{-3}) / {beta}$ A.",
        "icA / beta",
        [
          {
            value: "icA * beta",
            message: "Base current is β times smaller than collector current, not larger—divide by β.",
          },
          {
            value: "icA / (beta + 1)",
            message: "You were given I_C rather than I_E, so divide by β instead of (β + 1).",
          },
          {
            value: "icMa / beta",
            message: "Watch the milli prefix: convert {icMa} mA to amps (or enter µA / mA with units).",
          },
        ],
      ),
      num(
        "ie",
        "What emitter current $I_{\\mathrm{E}}$ flows out of the emitter pin?",
        "A",
        [
          "Combine the collector current and base current you now know.",
          "I_E = I_C + I_B = I_C · (β + 1) / β.",
          "Add your base current I_B to {icMa} × 10^-3 A.",
        ],
        "$I_{\\mathrm{E}} = I_{\\mathrm{C}} + I_{\\mathrm{B}} = ({icMa}\\times 10^{-3})\\cdot ({beta}+1)/{beta}$ A.",
        "icA * (beta + 1) / beta",
        [
          {
            value: "icA",
            message: "Emitter current is slightly larger than collector current because it also carries I_B.",
          },
          {
            value: "icA * (beta - 1) / beta",
            message: "Add I_B to I_C rather than subtracting it.",
          },
          {
            value: "icMa * (beta + 1) / beta",
            message: "Convert milliamps to amps (or attach mA to your answer).",
          },
        ],
      ),
      num(
        "alpha",
        "Compute $\\alpha = I_{\\mathrm{C}} / I_{\\mathrm{E}}$ for this transistor.",
        "",
        [
          "Take the ratio of collector current to emitter current.",
          "Divide collector current by emitter current, or write β over (β plus unity).",
          "Divide {beta} by one more than {beta}.",
        ],
        "$\\alpha = \\frac{{beta}}{{beta} + 1}$.",
        "beta / (beta + 1)",
        [
          {
            value: "1",
            message: "Because I_E includes I_B, α sits strictly below unity.",
          },
          {
            value: "beta",
            message: "That is β = I_C / I_B; α = I_C / I_E is always under unity.",
          },
          {
            value: "(beta + 1) / beta",
            message: "I_C is smaller than I_E, so α cannot exceed unity.",
          },
        ],
      ),
    ],
  };
}

// --- Lesson 2 problems ---

function guidedActiveQpointProblem(): Problem {
  return {
    id: "guided-active-qpoint",
    title: "Guided: forward-active Q-point and power dissipation",
    intro: "A fixed-bias common-emitter circuit has $V_{\\mathrm{BB}} = {vbbV}$ V, $R_{\\mathrm{B}} = {rbK}$ kΩ, $V_{\\mathrm{CC}} = {vccV}$ V, $R_{\\mathrm{C}} = {rcOhm}$ Ω, and $\\beta = {beta}$ ($V_{\\mathrm{BE(on)}} = {vbeOn}$ V, $V_{\\mathrm{CE(sat)}} = {vceSat}$ V).",
    generate: (rng) => ({ ...pick(rng, FIXED_ACTIVE_SETS) }),
    schematic: (v) => ({
      kind: "bjt-circuit",
      volts: v.vccV!,
      resistors: [],
      bjtCircuit: {
        kind: "bjt-circuit",
        mode: "common-emitter",
        vccLabel: `${v.vccV} V`,
        biasLabel: `V_BB = ${v.vbbV} V, R_B = ${v.rbK} kΩ`,
        rcLabel: `R_C = ${v.rcOhm} Ω`,
        statusText: `β = ${v.beta}, check Q-point`,
        highlight: "collector",
      },
    }),
    steps: [
      num(
        "ib",
        "First solve the base loop ($V_{\\mathrm{BB}} = {vbbV}$ V, $R_{\\mathrm{B}} = {rbK}$ kΩ, $V_{\\mathrm{BE(on)}} = {vbeOn}$ V). What base current $I_{\\mathrm{B}}$ flows?",
        "A",
        [
          "Walk KVL from V_BB through R_B and the forward-biased base-emitter junction to ground.",
          "I_B = (V_BB − V_BE(on)) / R_B.",
          "Subtract {vbeOn} V from {vbbV} V, then divide by {rbK} kΩ converted to ohms.",
        ],
        "$I_{\\mathrm{B}} = ({vbbV} - {vbeOn}) / ({rbK}\\times 10^3)$ A.",
        "(vbbV - vbeOn) / rbOhm",
        [
          {
            value: "vbbV / rbOhm",
            message: "Include the forward base-emitter drop V_BE(on) = {vbeOn} V before dividing by R_B.",
          },
          {
            value: "(vbbV - vbeOn) / rbK",
            message: "Watch the kilo prefix on R_B: convert kilohms to ohms before dividing (or type µA/mA).",
          },
          {
            value: "(vccV - vbeOn) / rbOhm",
            message: "The base loop is powered by V_BB = {vbbV} V, not the collector supply V_CC.",
          },
        ],
      ),
      choice(
        "region",
        "Compute the trial collector voltage $V_{\\mathrm{CE,trial}} = V_{\\mathrm{CC}} - \\beta I_{\\mathrm{B}} R_{\\mathrm{C}}$ ($V_{\\mathrm{CC}} = {vccV}$ V, $R_{\\mathrm{C}} = {rcOhm}$ Ω, $\\beta = {beta}$). Which operating region does this transistor sit in?",
        [
          { id: "active", label: "Forward-active: V_BB > V_BE(on) and trial V_CE stays well above V_CE(sat)" },
          { id: "saturation", label: "Saturation: β · I_B · R_C drags V_CE down to V_CE(sat)" },
          { id: "cutoff", label: "Cutoff: V_BB is too small to turn on the base-emitter junction" },
          { id: "reverse", label: "Reverse-active: collector voltage sits below ground" },
        ],
        "active",
        [
          "Check both inequalities: is V_BB above V_BE(on), and is V_CC − β·I_B·R_C still above V_CE(sat)?",
          "Multiply your I_B by β = {beta} and R_C = {rcOhm} Ω, subtract from {vccV} V, and compare against {vceSat} V.",
          "Because V_BB exceeds {vbeOn} V and the collector drop leaves plenty of headroom above {vceSat} V, the active current law holds.",
        ],
        "Because $V_{\\mathrm{BB}} > {vbeOn}\\text{ V}$ and $V_{\\mathrm{CE,trial}} = {vccV} - \\beta I_{\\mathrm{B}} R_{\\mathrm{C}} > {vceSat}\\text{ V}$, the transistor operates in the forward-active region.",
        {
          saturation: "Check β · I_B · R_C again—it leaves several volts across C–E, far above the {vceSat} V saturation floor.",
          cutoff: "V_BB = {vbbV} V is well above {vbeOn} V, so the base-emitter junction conducts forward current.",
          reverse: "With positive V_CC and V_CE > V_CE(sat), the collector-base junction remains reverse-biased in normal forward-active mode.",
        },
      ),
      num(
        "ic",
        "Since the BJT is forward-active, what is the collector current $I_{\\mathrm{C}}$?",
        "A",
        [
          "In forward-active operation, collector current tracks base current proportionally.",
          "I_C = β · I_B.",
          "Multiply {beta} by the base current I_B from the first step.",
        ],
        "$I_{\\mathrm{C}} = {beta} \\cdot I_{\\mathrm{B}}$ A.",
        "beta * ((vbbV - vbeOn) / rbOhm)",
        [
          {
            value: "(vccV - vceSat) / rcOhm",
            message: "That would be saturation current. In forward-active mode, I_C = β · I_B is smaller than I_C(sat).",
          },
          {
            value: "beta * (vbbV / rbOhm)",
            message: "Remember to subtract V_BE(on) = {vbeOn} V when finding I_B.",
          },
          {
            value: "(vbbV - vbeOn) / rbOhm",
            message: "That is base current I_B; multiply by β = {beta} for collector current.",
          },
        ],
      ),
      num(
        "vce",
        "What collector-emitter voltage $V_{\\mathrm{CE}}$ appears across the transistor?",
        "V",
        [
          "Walk KVL down from V_CC through collector resistor R_C to the collector terminal.",
          "V_CE = V_CC − I_C · R_C (with grounded emitter).",
          "Multiply your collector current I_C by {rcOhm} Ω and subtract that drop from {vccV} V.",
        ],
        "$V_{\\mathrm{CE}} = {vccV} - I_{\\mathrm{C}}({rcOhm})$ V.",
        "vccV - beta * ((vbbV - vbeOn) / rbOhm) * rcOhm",
        [
          {
            value: "beta * ((vbbV - vbeOn) / rbOhm) * rcOhm",
            message: "That is the voltage drop across R_C alone. Subtract it from V_CC = {vccV} V to get V_CE.",
          },
          {
            value: "vceSat",
            message: "The transistor is forward-active, not saturated, so V_CE sits well above V_CE(sat).",
          },
          {
            value: "vccV",
            message: "V_CE equals V_CC only in cutoff when I_C = 0.",
          },
        ],
      ),
      num(
        "pq",
        "Compute the total DC power $P_{\\mathrm{Q}} = V_{\\mathrm{CE}} I_{\\mathrm{C}} + V_{\\mathrm{BE(on)}} I_{\\mathrm{B}}$ dissipated as heat inside the transistor.",
        "W",
        [
          "Sum the collector-emitter power and the base-emitter power absorbed by the BJT.",
          "P_Q = V_CE · I_C + V_BE(on) · I_B.",
          "Multiply your V_CE by I_C, then add {vbeOn} V times I_B.",
        ],
        "$P_{\\mathrm{Q}} = V_{\\mathrm{CE}} I_{\\mathrm{C}} + {vbeOn}\\,I_{\\mathrm{B}}$ W.",
        "(vccV - beta * ((vbbV - vbeOn) / rbOhm) * rcOhm) * (beta * ((vbbV - vbeOn) / rbOhm)) + vbeOn * ((vbbV - vbeOn) / rbOhm)",
        [
          {
            value: "vccV * beta * ((vbbV - vbeOn) / rbOhm)",
            message: "That is total power delivered by V_CC (collector supply), which includes heat lost in R_C. Use V_CE across the transistor.",
          },
          {
            value: "((beta * ((vbbV - vbeOn) / rbOhm)) ^ 2) * rcOhm",
            message: "I_C^2 · R_C is the power dissipated in the collector resistor R_C, not inside the transistor.",
          },
          {
            value: "vbeOn * ((vbbV - vbeOn) / rbOhm)",
            message: "That counts only the tiny base-emitter junction power; include the dominant collector-emitter term V_CE · I_C.",
          },
        ],
      ),
    ],
  };
}

function yourTurnSaturationCheckProblem(): Problem {
  return {
    id: "your-turn-saturation-check",
    title: "Your turn: hard saturation when base drive exceeds the collector limit",
    intro: "Now crank up the base drive: $V_{\\mathrm{BB}} = {vbbV}$ V, $R_{\\mathrm{B}} = {rbK}$ kΩ, $V_{\\mathrm{CC}} = {vccV}$ V, $R_{\\mathrm{C}} = {rcOhm}$ Ω, and $\\beta = {beta}$ ($V_{\\mathrm{BE(on)}} = {vbeOn}$ V, $V_{\\mathrm{CE(sat)}} = {vceSat}$ V).",
    generate: (rng) => ({ ...pick(rng, FIXED_SAT_SETS) }),
    schematic: (v) => ({
      kind: "bjt-circuit",
      volts: v.vccV!,
      resistors: [],
      bjtCircuit: {
        kind: "bjt-circuit",
        mode: "common-emitter",
        vccLabel: `${v.vccV} V`,
        biasLabel: `V_BB = ${v.vbbV} V, R_B = ${v.rbK} kΩ`,
        rcLabel: `R_C = ${v.rcOhm} Ω`,
        statusText: `β = ${v.beta}, check region & P_Q`,
        highlight: "collector",
      },
    }),
    steps: [
      num(
        "ib",
        "First find the base current $I_{\\mathrm{B}}$ set by $V_{\\mathrm{BB}} = {vbbV}$ V and $R_{\\mathrm{B}} = {rbK}$ kΩ.",
        "A",
        [
          "Apply KVL around the base-emitter loop first.",
          "I_B = (V_BB − V_BE(on)) / R_B.",
          "Subtract {vbeOn} V from {vbbV} V and divide by {rbK} kΩ converted to ohms.",
        ],
        "$I_{\\mathrm{B}} = ({vbbV} - {vbeOn}) / ({rbK}\\times 10^3)$ A.",
        "(vbbV - vbeOn) / rbOhm",
        [
          {
            value: "vbbV / rbOhm",
            message: "Subtract the forward drop V_BE(on) = {vbeOn} V from V_BB before dividing by R_B.",
          },
          {
            value: "(vbbV - vbeOn) / rbK",
            message: "Convert kilohms to ohms before computing amps (or enter mA).",
          },
          {
            value: "(vccV - vbeOn) / rbOhm",
            message: "The base loop is driven by V_BB = {vbbV} V, not V_CC = {vccV} V.",
          },
        ],
      ),
      choice(
        "region",
        "Testing $V_{\\mathrm{CE,trial}} = V_{\\mathrm{CC}} - \\beta I_{\\mathrm{B}} R_{\\mathrm{C}}$ gives a negative voltage—physically impossible here. Which region is the BJT in?",
        [
          { id: "saturation", label: "Saturation: R_C limits I_C below β · I_B and pins V_CE at V_CE(sat)" },
          { id: "active", label: "Forward-active: I_C still equals β · I_B even with negative V_CE" },
          { id: "cutoff", label: "Cutoff: collector current drops to zero" },
          { id: "open", label: "Open collector: no current enters either base or collector" },
        ],
        "saturation",
        [
          "When trial collector current β·I_B tries to drop more than V_CC − V_CE(sat) across R_C, the collector-base junction turns forward-biased too.",
          "The collector cannot fall below ground or below its saturation voltage floor V_CE(sat).",
          "Identify the region where collector current is clamped by the external circuit rather than β · I_B.",
        ],
        "Because $\\beta I_{\\mathrm{B}} R_{\\mathrm{C}} > V_{\\mathrm{CC}} - V_{\\mathrm{CE(sat)}}$, the BJT saturates: $V_{\\mathrm{CE}}$ pins at $V_{\\mathrm{CE(sat)}}$ and $I_{\\mathrm{C}}$ is limited by $R_{\\mathrm{C}}$.",
        {
          active: "Forward-active requires V_CE > V_CE(sat); a negative trial V_CE proves the transistor has entered saturation.",
          cutoff: "Cutoff happens only when V_BB ≤ V_BE(on); here heavy base current is flowing.",
          open: "Heavy base current drives the transistor fully on into saturation rather than open.",
        },
      ),
      num(
        "ic",
        "In saturation ($V_{\\mathrm{CC}} = {vccV}$ V, $R_{\\mathrm{C}} = {rcOhm}$ Ω, $V_{\\mathrm{CE(sat)}} = {vceSat}$ V), what actual collector current $I_{\\mathrm{C}}$ flows?",
        "A",
        [
          "Because the BJT is saturated, do NOT use β · I_B; let the collector loop set I_C.",
          "Apply Ohm's law across R_C with the collector pinned at V_CE(sat): I_C = (V_CC − V_CE(sat)) / R_C.",
          "Subtract {vceSat} V from {vccV} V and divide by {rcOhm} Ω.",
        ],
        "In saturation, $I_{\\mathrm{C}} = ({vccV} - {vceSat}) / {rcOhm}$ A (far below $\\beta I_{\\mathrm{B}}$).",
        "(vccV - vceSat) / rcOhm",
        [
          {
            value: "beta * ((vbbV - vbeOn) / rbOhm)",
            message: "That is the unclamped β · I_B trial value. In saturation, I_C = β · I_B no longer holds—use (V_CC − V_CE(sat)) / R_C.",
          },
          {
            value: "vccV / rcOhm",
            message: "Include the saturation drop V_CE(sat) = {vceSat} V across collector-emitter before dividing by R_C.",
          },
          {
            value: "(vbbV - vbeOn) / rbOhm",
            message: "That is base current I_B; solve the collector loop for I_C(sat).",
          },
        ],
      ),
      num(
        "vce",
        "What is the saturated collector-emitter voltage $V_{\\mathrm{CE}}$ across the transistor?",
        "V",
        [
          "Because the transistor is saturated, V_CE does not follow V_CC − β·I_B·R_C.",
          "A saturated silicon NPN holds a fixed low collector-emitter saturation drop V_CE(sat).",
          "Enter the silicon saturation voltage V_CE(sat) stated in the problem introduction.",
        ],
        "In hard saturation, $V_{\\mathrm{CE}}$ pins at $V_{\\mathrm{CE(sat)}} = {vceSat}$ V.",
        "vceSat",
        [
          {
            value: "vccV - beta * ((vbbV - vbeOn) / rbOhm) * rcOhm",
            message: "That unclamped trial calculation goes negative. Saturation clamps V_CE at V_CE(sat).",
          },
          {
            value: "vbeOn",
            message: "You entered V_BE(on). Collector-emitter saturation voltage V_CE(sat) is smaller than V_BE(on).",
          },
          {
            value: "vccV",
            message: "V_CE equals V_CC only in cutoff; here the switch is fully on.",
          },
        ],
      ),
      num(
        "pq",
        "Finally, find the total transistor dissipation $P_{\\mathrm{Q}} = V_{\\mathrm{CE(sat)}} I_{\\mathrm{C}} + V_{\\mathrm{BE(on)}} I_{\\mathrm{B}}$ in saturation.",
        "W",
        [
          "Even though V_CE(sat) is tiny, base current is large in saturation, so include both junctions' power.",
          "P_Q = V_CE(sat) · I_C + V_BE(on) · I_B.",
          "Combine the collector-emitter product (using saturated I_C and V_CE) with {vbeOn} V × I_B.",
        ],
        "$P_{\\mathrm{Q}} = {vceSat}\\,I_{\\mathrm{C}} + {vbeOn}\\,I_{\\mathrm{B}}$ W—dramatically cooler than active mode at similar current.",
        "vceSat * ((vccV - vceSat) / rcOhm) + vbeOn * ((vbbV - vbeOn) / rbOhm)",
        [
          {
            value: "vceSat * ((vccV - vceSat) / rcOhm)",
            message: "In saturation V_CE(sat) is smaller than V_BE(on), so add the base-emitter term V_BE(on) · I_B too.",
          },
          {
            value: "vccV * ((vccV - vceSat) / rcOhm)",
            message: "Use V_CE(sat) across the transistor rather than the full supply V_CC.",
          },
          {
            value: "vceSat * (beta * ((vbbV - vbeOn) / rbOhm)) + vbeOn * ((vbbV - vbeOn) / rbOhm)",
            message: "Use the saturated collector current I_C(sat) = (V_CC − V_CE(sat))/R_C rather than β · I_B.",
          },
        ],
      ),
    ],
  };
}

// --- Lesson 3 problems ---

function guidedLowsideSwitchProblem(): Problem {
  return {
    id: "guided-lowside-switch",
    title: "Guided: sizing a low-side NPN switch with overdrive",
    intro: "A logic pin at $V_{\\mathrm{drive}} = {vDriveV}$ V drives an NPN transistor switching a load $R_{\\mathrm{L}} = {rLoadOhm}$ Ω connected to $V_{\\mathrm{CC}} = {vccV}$ V. The transistor has worst-case $\\beta_{\\min} = {betaMin}$, overdrive factor $k_{\\mathrm{OD}} = {od}$, $V_{\\mathrm{BE(on)}} = {vbeOn}$ V, and $V_{\\mathrm{CE(sat)}} = {vceSat}$ V.",
    generate: (rng) => ({ ...pick(rng, SWITCH_GUIDED_SETS) }),
    schematic: (v) => ({
      kind: "bjt-circuit",
      volts: v.vccV!,
      resistors: [],
      bjtCircuit: {
        kind: "bjt-circuit",
        mode: "switch-load",
        vccLabel: `${v.vccV} V`,
        biasLabel: `V_drive = ${v.vDriveV} V, R_B = ?`,
        rcLabel: `R_L = ${v.rLoadOhm} Ω`,
        statusText: `β_min = ${v.betaMin}, OD = ${v.od}×`,
        highlight: "load",
      },
    }),
    steps: [
      num(
        "icsat",
        "When the NPN switch is saturated, what collector saturation current $I_{\\mathrm{C(sat)}}$ flows through $R_{\\mathrm{L}} = {rLoadOhm}$ Ω?",
        "A",
        [
          "In saturation, the collector sits at V_CE(sat) above ground while the top of R_L sits at V_CC.",
          "I_C(sat) = (V_CC − V_CE(sat)) / R_L.",
          "Subtract {vceSat} V from {vccV} V and divide by {rLoadOhm} Ω.",
        ],
        "$I_{\\mathrm{C(sat)}} = ({vccV} - {vceSat}) / {rLoadOhm}$ A.",
        "(vccV - vceSat) / rLoadOhm",
        [
          {
            value: "vccV / rLoadOhm",
            message: "Subtract the saturation voltage V_CE(sat) = {vceSat} V before dividing by R_L.",
          },
          {
            value: "(vDriveV - vceSat) / rLoadOhm",
            message: "The load sits under collector supply V_CC = {vccV} V, not the logic drive voltage V_drive.",
          },
          {
            value: "(vccV - vbeOn) / rLoadOhm",
            message: "Across collector-to-emitter in saturation, use V_CE(sat) = {vceSat} V rather than V_BE(on) = {vbeOn} V.",
          },
        ],
      ),
      num(
        "ibmin",
        "Using the worst-case datasheet gain $\\beta_{\\min} = {betaMin}$, what minimum base current $I_{\\mathrm{B,min}}$ just reaches the edge of saturation?",
        "A",
        [
          "At the exact boundary between active and saturation, I_C(sat) = β_min · I_B,min.",
          "I_B,min = I_C(sat) / β_min.",
          "Divide the I_C(sat) you just found by {betaMin}.",
        ],
        "$I_{\\mathrm{B,min}} = I_{\\mathrm{C(sat)}} / {betaMin}$ A.",
        "((vccV - vceSat) / rLoadOhm) / betaMin",
        [
          {
            value: "((vccV - vceSat) / rLoadOhm) * betaMin",
            message: "Base current is smaller than collector current by β_min—divide instead of multiplying.",
          },
          {
            value: "od * (((vccV - vceSat) / rLoadOhm) / betaMin)",
            message: "Wait one step for the overdrive factor—this step asks for the bare edge minimum I_B,min.",
          },
          {
            value: "(vccV - vceSat) / rLoadOhm",
            message: "That is I_C(sat) itself; divide by β_min = {betaMin} for the base current.",
          },
        ],
      ),
      num(
        "ibdrive",
        "Apply the overdrive factor $k_{\\mathrm{OD}} = {od}$ to ensure deep saturation across parts and temperature. What design base current $I_{\\mathrm{B,drive}}$ should you supply?",
        "A",
        [
          "Overdrive multiplies the edge base current so the switch stays solidly saturated.",
          "I_B,drive = k_OD · I_B,min.",
          "Multiply your I_B,min from the previous step by {od}.",
        ],
        "$I_{\\mathrm{B,drive}} = {od} \\cdot I_{\\mathrm{B,min}}$ A.",
        "od * (((vccV - vceSat) / rLoadOhm) / betaMin)",
        [
          {
            value: "((vccV - vceSat) / rLoadOhm) / betaMin",
            message: "That is the borderline I_B,min without the {od}× overdrive safety factor.",
          },
          {
            value: "(((vccV - vceSat) / rLoadOhm) / betaMin) / od",
            message: "Overdriving means pushing MORE base current, so multiply by {od} rather than dividing.",
          },
          {
            value: "(vccV - vceSat) / rLoadOhm",
            message: "That is collector saturation current I_C(sat); base drive current is much smaller.",
          },
        ],
      ),
      num(
        "rbmax",
        "With logic drive voltage $V_{\\mathrm{drive}} = {vDriveV}$ V ($V_{\\mathrm{BE(on)}} = {vbeOn}$ V), what is the maximum allowed base resistor $R_{\\mathrm{B,max}}$?",
        "Ω",
        [
          "Use base-loop KVL to relate V_drive, V_BE(on), I_B,drive, and R_B,max.",
          "R_B,max = (V_drive − V_BE(on)) / I_B,drive.",
          "Subtract {vbeOn} V from {vDriveV} V, then divide by I_B,drive.",
        ],
        "$R_{\\mathrm{B,max}} = ({vDriveV} - {vbeOn}) / I_{\\mathrm{B,drive}}$ Ω.",
        "(vDriveV - vbeOn) / (od * (((vccV - vceSat) / rLoadOhm) / betaMin))",
        [
          {
            value: "vDriveV / (od * (((vccV - vceSat) / rLoadOhm) / betaMin))",
            message: "Subtract the base-emitter drop V_BE(on) = {vbeOn} V from V_drive before dividing by I_B,drive.",
          },
          {
            value: "(vDriveV - vbeOn) / (((vccV - vceSat) / rLoadOhm) / betaMin)",
            message: "That uses borderline I_B,min instead of the overdriven I_B,drive, leaving no safety margin.",
          },
          {
            value: "(vccV - vbeOn) / (od * (((vccV - vceSat) / rLoadOhm) / betaMin))",
            message: "The base resistor connects to logic pin V_drive = {vDriveV} V, not collector supply V_CC.",
          },
        ],
      ),
    ],
  };
}

function yourTurnSwitchDesignProblem(): Problem {
  return {
    id: "your-turn-switch-design",
    title: "Your turn: design a GPIO indicator driver and pick the resistor bound",
    intro: "Size an NPN switch for load $R_{\\mathrm{L}} = {rLoadOhm}$ Ω on $V_{\\mathrm{CC}} = {vccV}$ V, driven by $V_{\\mathrm{drive}} = {vDriveV}$ V with $\\beta_{\\min} = {betaMin}$ and overdrive $k_{\\mathrm{OD}} = {od}$ ($V_{\\mathrm{BE(on)}} = {vbeOn}$ V, $V_{\\mathrm{CE(sat)}} = {vceSat}$ V).",
    generate: (rng) => ({ ...pick(rng, SWITCH_TURN_SETS) }),
    schematic: (v) => ({
      kind: "bjt-circuit",
      volts: v.vccV!,
      resistors: [],
      bjtCircuit: {
        kind: "bjt-circuit",
        mode: "switch-load",
        vccLabel: `${v.vccV} V`,
        biasLabel: `V_drive = ${v.vDriveV} V, R_B = ?`,
        rcLabel: `R_L = ${v.rLoadOhm} Ω`,
        statusText: `β_min = ${v.betaMin}, OD = ${v.od}×`,
        highlight: "load",
      },
    }),
    steps: [
      num(
        "icsat",
        "Find the saturated load current $I_{\\mathrm{C(sat)}}$ flowing through $R_{\\mathrm{L}} = {rLoadOhm}$ Ω.",
        "A",
        [
          "In hard saturation, the collector rests at V_CE(sat) above ground.",
          "I_C(sat) = (V_CC − V_CE(sat)) / R_L.",
          "Divide ({vccV} − {vceSat}) V by {rLoadOhm} Ω.",
        ],
        "$I_{\\mathrm{C(sat)}} = ({vccV} - {vceSat}) / {rLoadOhm}$ A.",
        "(vccV - vceSat) / rLoadOhm",
        [
          {
            value: "vccV / rLoadOhm",
            message: "Subtract V_CE(sat) = {vceSat} V from V_CC across the saturated transistor.",
          },
          {
            value: "(vDriveV - vceSat) / rLoadOhm",
            message: "Use collector rail V_CC = {vccV} V across R_L, not the base drive V_drive.",
          },
          {
            value: "(vccV - vbeOn) / rLoadOhm",
            message: "Use V_CE(sat) = {vceSat} V on the collector side, not V_BE(on).",
          },
        ],
      ),
      num(
        "ibdrive",
        "Combining $\\beta_{\\min} = {betaMin}$ and overdrive factor $k_{\\mathrm{OD}} = {od}$, what target base drive current $I_{\\mathrm{B,drive}}$ do you need?",
        "A",
        [
          "Divide I_C(sat) by β_min to get the edge current, then scale by the overdrive factor.",
          "I_B,drive = k_OD · (I_C(sat) / β_min).",
          "Multiply {od} by I_C(sat) / {betaMin}.",
        ],
        "$I_{\\mathrm{B,drive}} = {od} \\cdot (I_{\\mathrm{C(sat)}} / {betaMin})$ A.",
        "od * (((vccV - vceSat) / rLoadOhm) / betaMin)",
        [
          {
            value: "((vccV - vceSat) / rLoadOhm) / betaMin",
            message: "Include the {od}× overdrive multiplier so the switch saturates reliably.",
          },
          {
            value: "(((vccV - vceSat) / rLoadOhm) / betaMin) / od",
            message: "Multiply by {od} to boost base current rather than dividing.",
          },
          {
            value: "((vccV - vceSat) / rLoadOhm) * betaMin",
            message: "Divide by β_min rather than multiplying.",
          },
        ],
      ),
      num(
        "rbmax",
        "Compute the maximum base resistor $R_{\\mathrm{B,max}}$ for $V_{\\mathrm{drive}} = {vDriveV}$ V.",
        "Ω",
        [
          "Drop V_BE(on) across the base-emitter diode, leaving V_drive − V_BE(on) across R_B.",
          "R_B,max = (V_drive − V_BE(on)) / I_B,drive.",
          "Divide ({vDriveV} − {vbeOn}) V by your I_B,drive.",
        ],
        "$R_{\\mathrm{B,max}} = ({vDriveV} - {vbeOn}) / I_{\\mathrm{B,drive}}$ Ω.",
        "(vDriveV - vbeOn) / (od * (((vccV - vceSat) / rLoadOhm) / betaMin))",
        [
          {
            value: "vDriveV / (od * (((vccV - vceSat) / rLoadOhm) / betaMin))",
            message: "Subtract V_BE(on) = {vbeOn} V from V_drive first.",
          },
          {
            value: "(vDriveV - vbeOn) / (((vccV - vceSat) / rLoadOhm) / betaMin)",
            message: "Divide by overdriven I_B,drive rather than bare I_B,min.",
          },
          {
            value: "(vccV - vbeOn) / (od * (((vccV - vceSat) / rLoadOhm) / betaMin))",
            message: "Base current comes from V_drive = {vDriveV} V rather than V_CC.",
          },
        ],
      ),
      choice(
        "rb-direction",
        "Your parts bin only stocks standard 5% resistors slightly above and slightly below $R_{\\mathrm{B,max}}$. Which standard resistor value guarantees hard saturation?",
        [
          { id: "below", label: "Below R_B,max — smaller R_B supplies more base current and keeps saturation margin" },
          { id: "above", label: "Above R_B,max — larger R_B supplies more base current into the transistor" },
          { id: "above-drop", label: "Above R_B,max — larger R_B lowers V_CE(sat) closer to zero" },
          { id: "either", label: "Either side works — collector current is set only by R_L regardless of R_B" },
        ],
        "below",
        [
          "Check Ohm's law for base current: I_B = (V_drive − V_BE(on)) / R_B.",
          "Making R_B smaller increases I_B above I_B,drive, whereas making R_B larger decreases I_B below I_B,drive.",
          "Choose the direction that preserves at least the full design overdrive current.",
        ],
        "Choosing a standard value at or below $R_{\\mathrm{B,max}}$ ensures $I_{\\mathrm{B}} \\ge I_{\\mathrm{B,drive}}$, keeping the switch saturated even at $\\beta_{\\min}$.",
        {
          above: "Larger resistance decreases current by Ohm's law (I_B = V / R_B), risking active-mode overheating.",
          "above-drop": "Raising R_B starves the base and can pull V_CE UP out of saturation, not down.",
          either: "I_C stays locked at I_C(sat) only while I_B >= I_C(sat)/β; if R_B is too big, the switch drops out of saturation.",
        },
      ),
    ],
  };
}

// --- Lesson 4 problems ---

function guidedDividerTheveninProblem(): Problem {
  return {
    id: "guided-divider-thevenin",
    title: "Guided: Thévenin base divider and exact Q-point",
    intro: "Analyze a voltage-divider-biased NPN stage with $V_{\\mathrm{CC}} = {vccV}$ V, $R_1 = {r1K}$ kΩ, $R_2 = {r2K}$ kΩ, $R_{\\mathrm{C}} = {rcK}$ kΩ, $R_{\\mathrm{E}} = {reOhm}$ Ω, and $\\beta = {beta}$ ($V_{\\mathrm{BE(on)}} = {vbeOn}$ V).",
    generate: (rng) => ({ ...pick(rng, DIVIDER_GUIDED_SETS) }),
    schematic: (v) => ({
      kind: "bjt-circuit",
      volts: v.vccV!,
      resistors: [],
      bjtCircuit: {
        kind: "bjt-circuit",
        mode: "divider-bias",
        vccLabel: `${v.vccV} V`,
        biasLabel: `R1 = ${v.r1K} kΩ, R2 = ${v.r2K} kΩ`,
        rcLabel: `R_C = ${v.rcK} kΩ`,
        reLabel: `R_E = ${v.reOhm} Ω`,
        statusText: `β = ${v.beta}, V_BE(on) = 0.7 V`,
        highlight: "emitter",
      },
    }),
    steps: [
      num(
        "vth",
        "Open-circuit the transistor base to find the Thévenin voltage $V_{\\mathrm{th}}$ of the $R_1$–$R_2$ divider ($V_{\\mathrm{CC}} = {vccV}$ V, $R_1 = {r1K}$ kΩ, $R_2 = {r2K}$ kΩ).",
        "V",
        [
          "With the base disconnected, R1 and R2 form a plain unloaded voltage divider across V_CC.",
          "V_th = V_CC · R2 / (R1 + R2).",
          "Multiply {vccV} V by {r2K} kΩ and divide by ({r1K} + {r2K}) kΩ.",
        ],
        "$V_{\\mathrm{th}} = {vccV} \\cdot \\frac{{r2K}}{{r1K} + {r2K}}$ V.",
        "vccV * r2Ohm / (r1Ohm + r2Ohm)",
        [
          {
            value: "vccV * r1Ohm / (r1Ohm + r2Ohm)",
            message: "R2 sits from the base node to ground, so put R2 in the numerator instead of R1.",
          },
          {
            value: "vccV * r2Ohm / r1Ohm",
            message: "Divide by the series sum (R1 + R2), not by R1 alone.",
          },
          {
            value: "vccV - vbeOn",
            message: "The divider attenuates V_CC down to the base node before V_BE(on) enters the loop.",
          },
        ],
      ),
      num(
        "rth",
        "Turn $V_{\\mathrm{CC}}$ off (short to ground) to find the Thévenin resistance $R_{\\mathrm{th}}$ seen looking back into the divider.",
        "Ω",
        [
          "Shorting V_CC to ground puts the top of R1 at ground, sharing both nodes with R2.",
          "R_th = R1 || R2 = (R1 · R2) / (R1 + R2).",
          "Compute the parallel combination of {r1K} kΩ and {r2K} kΩ (in ohms).",
        ],
        "$R_{\\mathrm{th}} = ({r1K}\\text{ k}\\Omega \\parallel {r2K}\\text{ k}\\Omega)$.",
        "(r1Ohm * r2Ohm) / (r1Ohm + r2Ohm)",
        [
          {
            value: "r1Ohm + r2Ohm",
            message: "With V_CC shorted to ground, R1 and R2 sit in parallel rather than in series.",
          },
          {
            value: "r2Ohm",
            message: "Both R1 (to the shorted V_CC rail) and R2 (to ground) sit in parallel from the base node.",
          },
          {
            value: "r1Ohm",
            message: "Compute the parallel equivalent R1 || R2 rather than picking R1 alone.",
          },
        ],
      ),
      num(
        "ib",
        "Using the exact Thévenin base-emitter loop with $R_{\\mathrm{E}} = {reOhm}$ Ω and $\\beta = {beta}$, what is the base current $I_{\\mathrm{B}}$?",
        "A",
        [
          "Walk KVL around V_th, R_th, V_BE(on), and R_E, remembering that I_E = (β + 1)·I_B.",
          "I_B = (V_th − V_BE(on)) / [R_th + (β + 1)·R_E].",
          "Subtract {vbeOn} V from V_th, then divide by R_th + ({beta} + 1) × {reOhm} Ω.",
        ],
        "$I_{\\mathrm{B}} = \\frac{V_{\\mathrm{th}} - {vbeOn}}{R_{\\mathrm{th}} + ({beta} + 1)\\,{reOhm}}$ A.",
        "(vccV * r2Ohm / (r1Ohm + r2Ohm) - vbeOn) / ((r1Ohm * r2Ohm) / (r1Ohm + r2Ohm) + (beta + 1) * reOhm)",
        [
          {
            value: "(vccV * r2Ohm / (r1Ohm + r2Ohm) - vbeOn) / ((r1Ohm * r2Ohm) / (r1Ohm + r2Ohm) + reOhm)",
            message: "Emitter resistor R_E carries (β + 1)·I_B, so it reflects into the base loop as (β + 1)·R_E.",
          },
          {
            value: "(vccV * r2Ohm / (r1Ohm + r2Ohm)) / ((r1Ohm * r2Ohm) / (r1Ohm + r2Ohm) + (beta + 1) * reOhm)",
            message: "Subtract the base-emitter junction drop V_BE(on) = {vbeOn} V from V_th.",
          },
          {
            value: "(vccV * r2Ohm / (r1Ohm + r2Ohm) - vbeOn) / ((r1Ohm * r2Ohm) / (r1Ohm + r2Ohm))",
            message: "Include the reflected emitter resistance (β + 1)·R_E in the base-loop denominator.",
          },
        ],
      ),
      num(
        "ic",
        "In forward-active mode ($\\beta = {beta}$), what collector current $I_{\\mathrm{C}}$ flows?",
        "A",
        [
          "Multiply the exact base current you just computed by β.",
          "I_C = β · I_B.",
          "Scale your I_B from the previous step by {beta}.",
        ],
        "$I_{\\mathrm{C}} = {beta} \\cdot I_{\\mathrm{B}}$ A.",
        "beta * ((vccV * r2Ohm / (r1Ohm + r2Ohm) - vbeOn) / ((r1Ohm * r2Ohm) / (r1Ohm + r2Ohm) + (beta + 1) * reOhm))",
        [
          {
            value: "(vccV * r2Ohm / (r1Ohm + r2Ohm) - vbeOn) / ((r1Ohm * r2Ohm) / (r1Ohm + r2Ohm) + (beta + 1) * reOhm)",
            message: "That is base current I_B; multiply by β = {beta} for collector current I_C.",
          },
          {
            value: "(vccV * r2Ohm / (r1Ohm + r2Ohm) - vbeOn) / reOhm",
            message: "That uses the stiff-divider approximation ignoring R_th; use exact I_C = β · I_B with R_th included.",
          },
          {
            value: "(vccV - vceSat) / (rcOhm + reOhm)",
            message: "Check V_CE later—this stage is forward-active, not saturated.",
          },
        ],
      ),
      num(
        "ve",
        "Compute the emitter node voltage $V_{\\mathrm{E}} = I_{\\mathrm{E}} R_{\\mathrm{E}} = (\\beta + 1) I_{\\mathrm{B}} R_{\\mathrm{E}}$ above ground.",
        "V",
        [
          "All emitter current (I_C + I_B) flows through R_E to ground.",
          "V_E = (β + 1) · I_B · R_E.",
          "Multiply ({beta} + 1) × I_B by {reOhm} Ω.",
        ],
        "$V_{\\mathrm{E}} = ({beta} + 1)\\,I_{\\mathrm{B}}\\,{reOhm}$ V.",
        "(beta + 1) * ((vccV * r2Ohm / (r1Ohm + r2Ohm) - vbeOn) / ((r1Ohm * r2Ohm) / (r1Ohm + r2Ohm) + (beta + 1) * reOhm)) * reOhm",
        [
          {
            value: "vccV * r2Ohm / (r1Ohm + r2Ohm)",
            message: "That is V_th at the unloaded base; V_E sits below the loaded base voltage by V_BE(on).",
          },
          {
            value: "vccV * r2Ohm / (r1Ohm + r2Ohm) - vbeOn",
            message: "Base current drops I_B · R_th across R_th, pulling V_B slightly below V_th; compute (β + 1)·I_B·R_E.",
          },
          {
            value: "beta * ((vccV * r2Ohm / (r1Ohm + r2Ohm) - vbeOn) / ((r1Ohm * r2Ohm) / (r1Ohm + r2Ohm) + (beta + 1) * reOhm)) * rcOhm",
            message: "That is the voltage drop across collector resistor R_C rather than V_E across R_E.",
          },
        ],
      ),
      num(
        "vce",
        "Finally, find the collector-emitter voltage $V_{\\mathrm{CE}} = V_{\\mathrm{C}} - V_{\\mathrm{E}}$ (with $R_{\\mathrm{C}} = {rcK}$ kΩ).",
        "V",
        [
          "Find collector node voltage V_C = V_CC − I_C · R_C, then subtract emitter voltage V_E.",
          "V_CE = V_CC − I_C · R_C − V_E.",
          "Subtract both (I_C × {rcK} kΩ) and V_E from {vccV} V.",
        ],
        "$V_{\\mathrm{CE}} = {vccV} - I_{\\mathrm{C}}({rcK}\\times 10^3) - V_{\\mathrm{E}}$ V.",
        "vccV - (beta * ((vccV * r2Ohm / (r1Ohm + r2Ohm) - vbeOn) / ((r1Ohm * r2Ohm) / (r1Ohm + r2Ohm) + (beta + 1) * reOhm))) * rcOhm - ((beta + 1) * ((vccV * r2Ohm / (r1Ohm + r2Ohm) - vbeOn) / ((r1Ohm * r2Ohm) / (r1Ohm + r2Ohm) + (beta + 1) * reOhm)) * reOhm)",
        [
          {
            value: "vccV - (beta * ((vccV * r2Ohm / (r1Ohm + r2Ohm) - vbeOn) / ((r1Ohm * r2Ohm) / (r1Ohm + r2Ohm) + (beta + 1) * reOhm))) * rcOhm",
            message: "That is collector-to-ground voltage V_C. Remember the emitter sits at V_E above ground, so subtract V_E.",
          },
          {
            value: "vccV - ((beta + 1) * ((vccV * r2Ohm / (r1Ohm + r2Ohm) - vbeOn) / ((r1Ohm * r2Ohm) / (r1Ohm + r2Ohm) + (beta + 1) * reOhm)) * reOhm)",
            message: "Include the voltage drop I_C · R_C across the collector resistor as well.",
          },
          {
            value: "vceSat",
            message: "V_CE stays well above V_CE(sat), confirming forward-active operation.",
          },
        ],
      ),
    ],
  };
}

function yourTurnReStabilityProblem(): Problem {
  return {
    id: "your-turn-re-stability",
    title: "Your turn: emitter feedback and full divider bias check",
    intro: "Verify Q-point stability on a second divider-biased stage: $V_{\\mathrm{CC}} = {vccV}$ V, $R_1 = {r1K}$ kΩ, $R_2 = {r2K}$ kΩ, $R_{\\mathrm{C}} = {rcK}$ kΩ, $R_{\\mathrm{E}} = {reOhm}$ Ω, $\\beta = {beta}$ ($V_{\\mathrm{BE(on)}} = {vbeOn}$ V).",
    generate: (rng) => ({ ...pick(rng, DIVIDER_STABILITY_SETS) }),
    schematic: (v) => ({
      kind: "bjt-circuit",
      volts: v.vccV!,
      resistors: [],
      bjtCircuit: {
        kind: "bjt-circuit",
        mode: "divider-bias",
        vccLabel: `${v.vccV} V`,
        biasLabel: `R1 = ${v.r1K} kΩ, R2 = ${v.r2K} kΩ`,
        rcLabel: `R_C = ${v.rcK} kΩ`,
        reLabel: `R_E = ${v.reOhm} Ω`,
        statusText: `β = ${v.beta}, stabilize Q-point`,
        highlight: "emitter",
      },
    }),
    steps: [
      choice(
        "re-stabilizes",
        "Why does placing emitter resistor $R_{\\mathrm{E}}$ below the emitter make $I_{\\mathrm{C}}$ much less sensitive to part-to-part changes in $\\beta$?",
        [
          { id: "neg-fb", label: "Higher I_E raises V_E = I_E·R_E, shrinking V_BE = V_B − V_E and opposing the rise in I_B" },
          { id: "clamps-sat", label: "R_E forces the transistor into saturation where I_C depends only on V_CC" },
          { id: "cuts-beta", label: "R_E physically reduces the transistor's silicon β down to unity" },
          { id: "shorts-r2", label: "R_E shorts R2 to ground so base current cannot change" },
        ],
        "neg-fb",
        [
          "Think about how emitter voltage V_E = I_E · R_E responds when β increases and tries to boost I_C and I_E.",
          "With base voltage V_B held nearly steady by the divider, rising V_E pushes V_BE = V_B − V_E down.",
          "Look for the negative-feedback mechanism (matching (β + 1)·R_E >> R_th canceling β in I_E).",
        ],
        "Emitter degeneration provides negative feedback: any rise in $I_{\\mathrm{E}}$ lifts $V_{\\mathrm{E}} = I_{\\mathrm{E}} R_{\\mathrm{E}}$, lowering $V_{\\mathrm{BE}} = V_{\\mathrm{B}} - V_{\\mathrm{E}}$ and reducing $I_{\\mathrm{B}}$; algebraically $(\\beta + 1)R_{\\mathrm{E}} \\gg R_{\\mathrm{th}}$ nearly cancels $\\beta$ from $I_{\\mathrm{E}}$.",
        {
          "clamps-sat": "Emitter degeneration keeps the amplifier stably inside forward-active mode rather than saturating it.",
          "cuts-beta": "The device parameter β stays unchanged; circuit feedback around R_E stabilizes I_E against β variations.",
          "shorts-r2": "R_E connects from emitter to ground, leaving the R1–R2 base divider intact.",
        },
      ),
      num(
        "ic",
        "Using the exact Thévenin equivalent ($V_{\\mathrm{th}}$, $R_{\\mathrm{th}}$) and $(\\beta + 1)R_{\\mathrm{E}}$, compute the collector current $I_{\\mathrm{C}}$.",
        "A",
        [
          "Compute V_th and R_th for the R1–R2 divider first, then solve for I_B and multiply by β.",
          "I_C = β · (V_th − V_BE(on)) / [R_th + (β + 1)·R_E].",
          "Find V_th = {vccV}·{r2K}/({r1K}+{r2K}) and R_th = {r1K}||{r2K} kΩ, plug into I_B, and scale by {beta}.",
        ],
        "$I_{\\mathrm{C}} = {beta}\\,\\frac{V_{\\mathrm{th}} - {vbeOn}}{R_{\\mathrm{th}} + ({beta} + 1)\\,{reOhm}}$ A.",
        "beta * ((vccV * r2Ohm / (r1Ohm + r2Ohm) - vbeOn) / ((r1Ohm * r2Ohm) / (r1Ohm + r2Ohm) + (beta + 1) * reOhm))",
        [
          {
            value: "(vccV * r2Ohm / (r1Ohm + r2Ohm) - vbeOn) / ((r1Ohm * r2Ohm) / (r1Ohm + r2Ohm) + (beta + 1) * reOhm)",
            message: "That is base current I_B; multiply by β = {beta} to find collector current I_C.",
          },
          {
            value: "(vccV * r2Ohm / (r1Ohm + r2Ohm) - vbeOn) / reOhm",
            message: "That stiff-divider shortcut omits R_th and β/(β + 1); include R_th in the exact denominator.",
          },
          {
            value: "beta * ((vccV * r2Ohm / (r1Ohm + r2Ohm) - vbeOn) / ((r1Ohm * r2Ohm) / (r1Ohm + r2Ohm) + reOhm))",
            message: "Reflect R_E into the base loop as (β + 1)·R_E rather than plain R_E.",
          },
        ],
      ),
      num(
        "ve",
        "What emitter voltage $V_{\\mathrm{E}}$ appears across $R_{\\mathrm{E}} = {reOhm}$ Ω?",
        "V",
        [
          "Multiply total emitter current I_E = (β + 1)·I_B (or I_C·(β + 1)/β) by R_E.",
          "V_E = (β + 1) · I_B · R_E.",
          "Scale I_C by ({beta} + 1)/{beta} and multiply by {reOhm} Ω.",
        ],
        "$V_{\\mathrm{E}} = I_{\\mathrm{E}}\\,{reOhm}$ V.",
        "(beta + 1) * ((vccV * r2Ohm / (r1Ohm + r2Ohm) - vbeOn) / ((r1Ohm * r2Ohm) / (r1Ohm + r2Ohm) + (beta + 1) * reOhm)) * reOhm",
        [
          {
            value: "vccV * r2Ohm / (r1Ohm + r2Ohm)",
            message: "V_E sits below the loaded base voltage by V_BE(on), not at V_th.",
          },
          {
            value: "vccV * r2Ohm / (r1Ohm + r2Ohm) - vbeOn",
            message: "Account for the voltage drop I_B · R_th across the divider resistance.",
          },
          {
            value: "beta * ((vccV * r2Ohm / (r1Ohm + r2Ohm) - vbeOn) / ((r1Ohm * r2Ohm) / (r1Ohm + r2Ohm) + (beta + 1) * reOhm)) * rcOhm",
            message: "That is the drop across R_C; multiply I_E by R_E = {reOhm} Ω for V_E.",
          },
        ],
      ),
      num(
        "vce",
        "Find the Q-point collector-emitter voltage $V_{\\mathrm{CE}}$ ($R_{\\mathrm{C}} = {rcK}$ kΩ).",
        "V",
        [
          "Subtract both the collector resistor drop I_C·R_C and emitter voltage V_E from V_CC.",
          "V_CE = V_CC − I_C · R_C − V_E.",
          "Compute {vccV} V − I_C × {rcK} kΩ − V_E.",
        ],
        "$V_{\\mathrm{CE}} = {vccV} - I_{\\mathrm{C}}({rcK}\\times 10^3) - V_{\\mathrm{E}}$ V.",
        "vccV - (beta * ((vccV * r2Ohm / (r1Ohm + r2Ohm) - vbeOn) / ((r1Ohm * r2Ohm) / (r1Ohm + r2Ohm) + (beta + 1) * reOhm))) * rcOhm - ((beta + 1) * ((vccV * r2Ohm / (r1Ohm + r2Ohm) - vbeOn) / ((r1Ohm * r2Ohm) / (r1Ohm + r2Ohm) + (beta + 1) * reOhm)) * reOhm)",
        [
          {
            value: "vccV - (beta * ((vccV * r2Ohm / (r1Ohm + r2Ohm) - vbeOn) / ((r1Ohm * r2Ohm) / (r1Ohm + r2Ohm) + (beta + 1) * reOhm))) * rcOhm",
            message: "That gives V_C relative to ground; subtract V_E to obtain V_CE.",
          },
          {
            value: "vccV - ((beta + 1) * ((vccV * r2Ohm / (r1Ohm + r2Ohm) - vbeOn) / ((r1Ohm * r2Ohm) / (r1Ohm + r2Ohm) + (beta + 1) * reOhm)) * reOhm)",
            message: "Subtract the collector resistor drop I_C · R_C as well.",
          },
          {
            value: "vceSat",
            message: "The Q-point sits cleanly inside forward-active mode, far above V_CE(sat).",
          },
        ],
      ),
    ],
  };
}

// --- Lesson 5 (Boss) problems ---

function bossRelaySwitchStageProblem(): Problem {
  return {
    id: "boss-relay-switch-stage",
    title: "Boss part 1: sizing a saturated relay coil driver",
    intro: "A relay coil of resistance $R_{\\mathrm{coil}} = {rLoadOhm}$ Ω runs on $V_{\\mathrm{CC}} = {vccV}$ V and is switched low-side by an NPN transistor driven from $V_{\\mathrm{drive}} = {vDriveV}$ V ($\u03b2_{\\min} = {betaMin}$, overdrive $k_{\\mathrm{OD}} = {od}$, $V_{\\mathrm{BE(on)}} = {vbeOn}$ V, $V_{\\mathrm{CE(sat)}} = {vceSat}$ V).",
    generate: (rng) => ({ ...pick(rng, BOSS_RELAY_SETS) }),
    schematic: (v) => ({
      kind: "bjt-circuit",
      volts: v.vccV!,
      resistors: [],
      bjtCircuit: {
        kind: "bjt-circuit",
        mode: "driver-boss",
        vccLabel: `${v.vccV} V`,
        biasLabel: `V_drive = ${v.vDriveV} V, R_B = ?`,
        rcLabel: `Relay ${v.rLoadOhm} Ω`,
        statusText: `β_min = ${v.betaMin}, OD = ${v.od}×`,
        highlight: "load",
      },
    }),
    steps: [
      num(
        "ic-relay",
        "When the NPN relay driver is saturated, what collector current $I_{\\mathrm{C(sat)}}$ energizes the {rLoadOhm} Ω relay coil?",
        "A",
        [
          "In saturation, the transistor drops V_CE(sat) between collector and ground.",
          "I_C(sat) = (V_CC − V_CE(sat)) / R_coil.",
          "Divide ({vccV} − {vceSat}) V by {rLoadOhm} Ω.",
        ],
        "$I_{\\mathrm{C(sat)}} = ({vccV} - {vceSat}) / {rLoadOhm}$ A.",
        "(vccV - vceSat) / rLoadOhm",
        [
          {
            value: "vccV / rLoadOhm",
            message: "Subtract V_CE(sat) = {vceSat} V from V_CC across the saturated switch.",
          },
          {
            value: "(vDriveV - vceSat) / rLoadOhm",
            message: "The relay coil sits on the {vccV} V collector rail, not V_drive.",
          },
          {
            value: "(vccV - vbeOn) / rLoadOhm",
            message: "Use V_CE(sat) = {vceSat} V on the collector side instead of V_BE(on).",
          },
        ],
      ),
      num(
        "ib-drive",
        "With worst-case $\\beta_{\\min} = {betaMin}$ and overdrive factor $k_{\\mathrm{OD}} = {od}$, what overdriven base current $I_{\\mathrm{B,drive}}$ guarantees saturation?",
        "A",
        [
          "Find I_B,min = I_C(sat) / β_min, then scale up by the overdrive factor.",
          "I_B,drive = k_OD · I_C(sat) / β_min.",
          "Multiply {od} by I_C(sat) / {betaMin}.",
        ],
        "$I_{\\mathrm{B,drive}} = {od} \\cdot I_{\\mathrm{C(sat)}} / {betaMin}$ A.",
        "od * (((vccV - vceSat) / rLoadOhm) / betaMin)",
        [
          {
            value: "((vccV - vceSat) / rLoadOhm) / betaMin",
            message: "Apply the {od}× overdrive factor on top of I_B,min.",
          },
          {
            value: "(((vccV - vceSat) / rLoadOhm) / betaMin) / od",
            message: "Multiply by {od} to guarantee deep saturation rather than dividing.",
          },
          {
            value: "((vccV - vceSat) / rLoadOhm) * betaMin",
            message: "Base current is β_min times smaller than collector current.",
          },
        ],
      ),
      num(
        "rb-max",
        "What is the maximum base resistor $R_{\\mathrm{B,max}}$ from the $V_{\\mathrm{drive}} = {vDriveV}$ V logic pin?",
        "Ω",
        [
          "Divide the voltage remaining across R_B by the required base drive current.",
          "R_B,max = (V_drive − V_BE(on)) / I_B,drive.",
          "Divide ({vDriveV} − {vbeOn}) V by I_B,drive.",
        ],
        "$R_{\\mathrm{B,max}} = ({vDriveV} - {vbeOn}) / I_{\\mathrm{B,drive}}$ Ω.",
        "(vDriveV - vbeOn) / (od * (((vccV - vceSat) / rLoadOhm) / betaMin))",
        [
          {
            value: "vDriveV / (od * (((vccV - vceSat) / rLoadOhm) / betaMin))",
            message: "Include the forward drop V_BE(on) = {vbeOn} V across base-emitter.",
          },
          {
            value: "(vDriveV - vbeOn) / (((vccV - vceSat) / rLoadOhm) / betaMin)",
            message: "Use overdriven I_B,drive rather than borderline I_B,min.",
          },
          {
            value: "(vccV - vbeOn) / (od * (((vccV - vceSat) / rLoadOhm) / betaMin))",
            message: "Base drive comes from V_drive = {vDriveV} V, not collector supply V_CC.",
          },
        ],
      ),
    ],
  };
}

function bossPredriverQpointProblem(): Problem {
  return {
    id: "boss-predriver-qpoint",
    title: "Boss part 2: pre-driver divider Q-point & dissipation check",
    intro: "Verify the pre-driver stage: $V_{\\mathrm{CC}} = {vccV}$ V, $R_1 = {r1K}$ kΩ, $R_2 = {r2K}$ kΩ, $R_{\\mathrm{C}} = {rcK}$ kΩ, $R_{\\mathrm{E}} = {reOhm}$ Ω, and $\\beta = {beta}$ ($V_{\\mathrm{BE(on)}} = {vbeOn}$ V, $V_{\\mathrm{CE(sat)}} = {vceSat}$ V).",
    generate: (rng) => ({ ...pick(rng, BOSS_PREDRIVER_SETS) }),
    schematic: (v) => ({
      kind: "bjt-circuit",
      volts: v.vccV!,
      resistors: [],
      bjtCircuit: {
        kind: "bjt-circuit",
        mode: "driver-boss",
        vccLabel: `${v.vccV} V`,
        biasLabel: `R1 = ${v.r1K} kΩ, R2 = ${v.r2K} kΩ`,
        rcLabel: `R_C = ${v.rcK} kΩ`,
        reLabel: `R_E = ${v.reOhm} Ω`,
        statusText: `Pre-driver Q-point, β = ${v.beta}`,
        highlight: "collector",
      },
    }),
    steps: [
      num(
        "vth",
        "Find the base Thévenin voltage $V_{\\mathrm{th}}$ of the pre-driver divider.",
        "V",
        [
          "Apply the unloaded divider formula across R1 and R2.",
          "V_th = V_CC · R2 / (R1 + R2).",
          "Multiply {vccV} V by {r2K} kΩ and divide by ({r1K} + {r2K}) kΩ.",
        ],
        "$V_{\\mathrm{th}} = {vccV} \\cdot \\frac{{r2K}}{{r1K} + {r2K}}$ V.",
        "vccV * r2Ohm / (r1Ohm + r2Ohm)",
        [
          {
            value: "vccV * r1Ohm / (r1Ohm + r2Ohm)",
            message: "Put bottom resistor R2 in the numerator rather than R1.",
          },
          {
            value: "vccV * r2Ohm / r1Ohm",
            message: "Divide by (R1 + R2), not by R1 alone.",
          },
          {
            value: "vccV - vbeOn",
            message: "Compute the R1–R2 divider voltage first.",
          },
        ],
      ),
      num(
        "ic",
        "Using exact $R_{\\mathrm{th}} = R_1 \\parallel R_2$ and $(\\beta + 1) R_{\\mathrm{E}}$ ($\\beta = {beta}$, $R_{\\mathrm{E}} = {reOhm}$ Ω), what is the Q-point collector current $I_{\\mathrm{C}}$?",
        "A",
        [
          "Find R_th = R1 || R2, compute I_B = (V_th − V_BE(on)) / [R_th + (β + 1)·R_E], then multiply by β.",
          "I_C = β · (V_th − V_BE(on)) / [R_th + (β + 1)·R_E].",
          "Compute R_th from {r1K} kΩ || {r2K} kΩ, solve I_B, and multiply by {beta}.",
        ],
        "$I_{\\mathrm{C}} = {beta}\\,\\frac{V_{\\mathrm{th}} - {vbeOn}}{R_{\\mathrm{th}} + ({beta} + 1)\\,{reOhm}}$ A.",
        "beta * ((vccV * r2Ohm / (r1Ohm + r2Ohm) - vbeOn) / ((r1Ohm * r2Ohm) / (r1Ohm + r2Ohm) + (beta + 1) * reOhm))",
        [
          {
            value: "(vccV * r2Ohm / (r1Ohm + r2Ohm) - vbeOn) / ((r1Ohm * r2Ohm) / (r1Ohm + r2Ohm) + (beta + 1) * reOhm)",
            message: "That is base current I_B; scale by β = {beta} to obtain I_C.",
          },
          {
            value: "(vccV * r2Ohm / (r1Ohm + r2Ohm) - vbeOn) / reOhm",
            message: "Include R_th in the exact denominator rather than using the stiff-divider shortcut.",
          },
          {
            value: "beta * ((vccV * r2Ohm / (r1Ohm + r2Ohm) - vbeOn) / ((r1Ohm * r2Ohm) / (r1Ohm + r2Ohm) + reOhm))",
            message: "Multiply R_E by (β + 1) when reflecting it to the base loop.",
          },
        ],
      ),
      num(
        "vce",
        "Compute the Q-point collector-emitter voltage $V_{\\mathrm{CE}}$ ($R_{\\mathrm{C}} = {rcK}$ kΩ).",
        "V",
        [
          "Walk KVL from V_CC down through R_C, the transistor V_CE, and R_E to ground.",
          "V_CE = V_CC − I_C · R_C − (β + 1)·I_B · R_E.",
          "Subtract (I_C × {rcK} kΩ) and I_E × {reOhm} Ω from {vccV} V.",
        ],
        "$V_{\\mathrm{CE}} = {vccV} - I_{\\mathrm{C}}({rcK}\\times 10^3) - I_{\\mathrm{E}}({reOhm})$ V.",
        "vccV - (beta * ((vccV * r2Ohm / (r1Ohm + r2Ohm) - vbeOn) / ((r1Ohm * r2Ohm) / (r1Ohm + r2Ohm) + (beta + 1) * reOhm))) * rcOhm - ((beta + 1) * ((vccV * r2Ohm / (r1Ohm + r2Ohm) - vbeOn) / ((r1Ohm * r2Ohm) / (r1Ohm + r2Ohm) + (beta + 1) * reOhm)) * reOhm)",
        [
          {
            value: "vccV - (beta * ((vccV * r2Ohm / (r1Ohm + r2Ohm) - vbeOn) / ((r1Ohm * r2Ohm) / (r1Ohm + r2Ohm) + (beta + 1) * reOhm))) * rcOhm",
            message: "That is V_C above ground; subtract V_E = I_E · R_E to get V_CE.",
          },
          {
            value: "vccV - ((beta + 1) * ((vccV * r2Ohm / (r1Ohm + r2Ohm) - vbeOn) / ((r1Ohm * r2Ohm) / (r1Ohm + r2Ohm) + (beta + 1) * reOhm)) * reOhm)",
            message: "Also subtract the voltage drop I_C · R_C across the collector resistor.",
          },
          {
            value: "vceSat",
            message: "This stage remains forward-active with V_CE several volts above V_CE(sat).",
          },
        ],
      ),
      num(
        "pq",
        "Verify the pre-driver transistor power dissipation $P_{\\mathrm{Q}} = V_{\\mathrm{CE}} I_{\\mathrm{C}} + V_{\\mathrm{BE(on)}} I_{\\mathrm{B}}$ at this Q-point.",
        "W",
        [
          "Combine the power across collector-emitter and base-emitter using your Q-point currents and voltages.",
          "P_Q = V_CE · I_C + V_BE(on) · I_B.",
          "Multiply V_CE by I_C and add {vbeOn} V times I_B.",
        ],
        "$P_{\\mathrm{Q}} = V_{\\mathrm{CE}} I_{\\mathrm{C}} + {vbeOn}\\,I_{\\mathrm{B}}$ W.",
        "(vccV - (beta * ((vccV * r2Ohm / (r1Ohm + r2Ohm) - vbeOn) / ((r1Ohm * r2Ohm) / (r1Ohm + r2Ohm) + (beta + 1) * reOhm))) * rcOhm - ((beta + 1) * ((vccV * r2Ohm / (r1Ohm + r2Ohm) - vbeOn) / ((r1Ohm * r2Ohm) / (r1Ohm + r2Ohm) + (beta + 1) * reOhm)) * reOhm)) * (beta * ((vccV * r2Ohm / (r1Ohm + r2Ohm) - vbeOn) / ((r1Ohm * r2Ohm) / (r1Ohm + r2Ohm) + (beta + 1) * reOhm))) + vbeOn * ((vccV * r2Ohm / (r1Ohm + r2Ohm) - vbeOn) / ((r1Ohm * r2Ohm) / (r1Ohm + r2Ohm) + (beta + 1) * reOhm))",
        [
          {
            value: "vccV * (beta * ((vccV * r2Ohm / (r1Ohm + r2Ohm) - vbeOn) / ((r1Ohm * r2Ohm) / (r1Ohm + r2Ohm) + (beta + 1) * reOhm)))",
            message: "Use V_CE across the transistor rather than the full supply V_CC (which includes R_C and R_E heat).",
          },
          {
            value: "vbeOn * ((vccV * r2Ohm / (r1Ohm + r2Ohm) - vbeOn) / ((r1Ohm * r2Ohm) / (r1Ohm + r2Ohm) + (beta + 1) * reOhm))",
            message: "That counts only the base-emitter junction power; include V_CE · I_C.",
          },
          {
            value: "((beta * ((vccV * r2Ohm / (r1Ohm + r2Ohm) - vbeOn) / ((r1Ohm * r2Ohm) / (r1Ohm + r2Ohm) + (beta + 1) * reOhm))) ^ 2) * rcOhm",
            message: "I_C^2 · R_C is the resistor heat in R_C, not transistor dissipation P_Q.",
          },
        ],
      ),
      choice(
        "qpoint-status",
        "Based on $V_{\\mathrm{CE}}$ and $I_{\\mathrm{C}}$, is the pre-driver operating in its intended linear amplifier region?",
        [
          { id: "active", label: "Yes — forward-active, with V_BE forward-biased and V_CE well above V_CE(sat)" },
          { id: "saturated", label: "No — saturated, because V_CE collapsed to V_CE(sat)" },
          { id: "cutoff", label: "No — cutoff, because V_th fell below V_BE(on)" },
          { id: "overpower", label: "No — V_CE exceeds V_CC, indicating reverse breakdown" },
        ],
        "active",
        [
          "Compare V_th against V_BE(on), and compare your V_CE against V_CE(sat) and V_CC.",
          "A linear common-emitter pre-driver sits strictly between saturation (V_CE(sat)) and cutoff (V_CC).",
          "Confirm whether V_CE has comfortable volts of swing above V_CE(sat).",
        ],
        "With $V_{\\mathrm{th}} > {vbeOn}\\text{ V}$ and $V_{\\mathrm{CE}}$ sitting comfortably between $V_{\\mathrm{CE(sat)}}$ and $V_{\\mathrm{CC}}$, the pre-driver sits squarely in forward-active mode.",
        {
          saturated: "Saturation only happens if V_CE drops down to {vceSat} V; here several volts remain across collector-emitter.",
          cutoff: "V_th exceeds {vbeOn} V and active collector current is flowing, so the stage is not cut off.",
          overpower: "Both R_C and R_E drop positive voltage from V_CC, keeping V_CE strictly below V_CC.",
        },
      ),
    ],
  };
}
