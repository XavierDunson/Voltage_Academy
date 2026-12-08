import type { Rng } from "../../lib/rng";
import type { SmallSignalSpec } from "../../ui/schematics/small-signal-schematic";
import type { SmallSignalArtName } from "../../ui/small-signal-art";
import type { ArtName, Chapter, ChoiceStep, NumStep, Problem, SchematicSpec } from "../types";

export type { SmallSignalArtName, SmallSignalSpec };

export const SMALL_SIGNAL_FOOTER =
  "Voltage Academy is a practice companion to your college coursework, not a replacement for it.";

/** Extra XP when the boss lesson is cleared without opening the solution on every step. */
export const SMALL_SIGNAL_BOSS_BONUS = 48;

function ssArt(name: SmallSignalArtName): ArtName {
  return name;
}

function ssSchematic(spec: SmallSignalSpec, note: string): SchematicSpec {
  return {
    kind: "small-signal-pi",
    volts: 0,
    resistors: [],
    smallSignal: spec,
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

// --- Curated parameter sets (verified for clean numbers, zero hint leaks, and zero mistake collisions) ---

export const QPOINT_BJT_SETS = [
  { icMa: 1.034, icA: 0.001034, vtV: 0.02585, vbeMv: 4, vbeV: 0.004 },
  { icMa: 1.551, icA: 0.001551, vtV: 0.02585, vbeMv: 5, vbeV: 0.005 },
  { icMa: 2.068, icA: 0.002068, vtV: 0.02585, vbeMv: 3, vbeV: 0.003 },
  { icMa: 2.585, icA: 0.002585, vtV: 0.02585, vbeMv: 4, vbeV: 0.004 },
  { icMa: 3.102, icA: 0.003102, vtV: 0.02585, vbeMv: 5, vbeV: 0.005 },
  { icMa: 4.136, icA: 0.004136, vtV: 0.02585, vbeMv: 2, vbeV: 0.002 },
] as const;

export const QPOINT_MOSFET_SETS = [
  { idMa: 1.2, idA: 0.0012, vovV: 0.24, vtV: 0.02585, vgsMv: 10, vgsV: 0.01 },
  { idMa: 1.5, idA: 0.0015, vovV: 0.25, vtV: 0.02585, vgsMv: 15, vgsV: 0.015 },
  { idMa: 2.0, idA: 0.002, vovV: 0.25, vtV: 0.02585, vgsMv: 10, vgsV: 0.01 },
  { idMa: 2.7, idA: 0.0027, vovV: 0.3, vtV: 0.02585, vgsMv: 12, vgsV: 0.012 },
  { idMa: 3.0, idA: 0.003, vovV: 0.25, vtV: 0.02585, vgsMv: 8, vgsV: 0.008 },
  { idMa: 4.5, idA: 0.0045, vovV: 0.3, vtV: 0.02585, vgsMv: 10, vgsV: 0.01 },
] as const;

export const BJT_HYBRID_PI_SETS = [
  { icMa: 1.0, icA: 0.001, beta: 100, vaV: 50, vtV: 0.02585 },
  { icMa: 1.5, icA: 0.0015, beta: 120, vaV: 60, vtV: 0.02585 },
  { icMa: 2.0, icA: 0.002, beta: 100, vaV: 80, vtV: 0.02585 },
  { icMa: 2.5, icA: 0.0025, beta: 150, vaV: 100, vtV: 0.02585 },
  { icMa: 3.0, icA: 0.003, beta: 120, vaV: 90, vtV: 0.02585 },
  { icMa: 4.0, icA: 0.004, beta: 160, vaV: 120, vtV: 0.02585 },
] as const;

export const MOSFET_HYBRID_PI_SETS = [
  { idMa: 1.0, idA: 0.001, vovV: 0.2, lambdaPerV: 0.02, vtV: 0.02585 },
  { idMa: 1.6, idA: 0.0016, vovV: 0.25, lambdaPerV: 0.025, vtV: 0.02585 },
  { idMa: 2.0, idA: 0.002, vovV: 0.25, lambdaPerV: 0.01, vtV: 0.02585 },
  { idMa: 2.5, idA: 0.0025, vovV: 0.25, lambdaPerV: 0.02, vtV: 0.02585 },
  { idMa: 4.0, idA: 0.004, vovV: 0.4, lambdaPerV: 0.01, vtV: 0.02585 },
  { idMa: 5.0, idA: 0.005, vovV: 0.4, lambdaPerV: 0.02, vtV: 0.02585 },
] as const;

export const CE_GAIN_SETS = [
  { gmMs: 40, gmS: 0.04, rPiK: 2.5, rPiOhm: 2500, roK: 60, roOhm: 60000, rBiasK: 10, rBiasOhm: 10000, rcK: 12, rcOhm: 12000, rLoadK: 10, rLoadOhm: 10000 },
  { gmMs: 50, gmS: 0.05, rPiK: 2, rPiOhm: 2000, roK: 30, roOhm: 30000, rBiasK: 8, rBiasOhm: 8000, rcK: 15, rcOhm: 15000, rLoadK: 10, rLoadOhm: 10000 },
  { gmMs: 30, gmS: 0.03, rPiK: 4, rPiOhm: 4000, roK: 60, roOhm: 60000, rBiasK: 12, rBiasOhm: 12000, rcK: 20, rcOhm: 20000, rLoadK: 30, rLoadOhm: 30000 },
  { gmMs: 60, gmS: 0.06, rPiK: 2, rPiOhm: 2000, roK: 24, roOhm: 24000, rBiasK: 8, rBiasOhm: 8000, rcK: 8, rcOhm: 8000, rLoadK: 12, rLoadOhm: 12000 },
  { gmMs: 80, gmS: 0.08, rPiK: 1.5, rPiOhm: 1500, roK: 20, roOhm: 20000, rBiasK: 6, rBiasOhm: 6000, rcK: 5, rcOhm: 5000, rLoadK: 12, rLoadOhm: 12000 },
  { gmMs: 25, gmS: 0.025, rPiK: 4, rPiOhm: 4000, roK: 40, roOhm: 40000, rBiasK: 12, rBiasOhm: 12000, rcK: 10, rcOhm: 10000, rLoadK: 24, rLoadOhm: 24000 },
] as const;

export const CS_GAIN_SETS = [
  { gmMs: 12, gmS: 0.012, roK: 30, roOhm: 30000, rGateK: 100, rGateOhm: 100000, rdK: 15, rdOhm: 15000, rLoadK: 15, rLoadOhm: 15000 },
  { gmMs: 15, gmS: 0.015, roK: 60, roOhm: 60000, rGateK: 120, rGateOhm: 120000, rdK: 20, rdOhm: 20000, rLoadK: 30, rLoadOhm: 30000 },
  { gmMs: 16, gmS: 0.016, roK: 40, roOhm: 40000, rGateK: 150, rGateOhm: 150000, rdK: 10, rdOhm: 10000, rLoadK: 24, rLoadOhm: 24000 },
  { gmMs: 20, gmS: 0.02, roK: 24, roOhm: 24000, rGateK: 200, rGateOhm: 200000, rdK: 12, rdOhm: 12000, rLoadK: 24, rLoadOhm: 24000 },
  { gmMs: 10, gmS: 0.01, roK: 45, roOhm: 45000, rGateK: 100, rGateOhm: 100000, rdK: 15, rdOhm: 15000, rLoadK: 45, rLoadOhm: 45000 },
  { gmMs: 18, gmS: 0.018, roK: 20, roOhm: 20000, rGateK: 180, rGateOhm: 180000, rdK: 5, rdOhm: 5000, rLoadK: 12, rLoadOhm: 12000 },
] as const;

export const CE_LOADING_SETS = [
  { gmMs: 40, gmS: 0.04, rPiK: 3, rPiOhm: 3000, rBiasK: 12, rBiasOhm: 12000, rSigK: 0.6, rSigOhm: 600, rcK: 12, rcOhm: 12000, roK: 60, roOhm: 60000, rLoadK: 10, rLoadOhm: 10000, vSigMv: 5, vSigV: 0.005 },
  { gmMs: 50, gmS: 0.05, rPiK: 2, rPiOhm: 2000, rBiasK: 6, rBiasOhm: 6000, rSigK: 0.5, rSigOhm: 500, rcK: 15, rcOhm: 15000, roK: 30, roOhm: 30000, rLoadK: 10, rLoadOhm: 10000, vSigMv: 4, vSigV: 0.004 },
  { gmMs: 30, gmS: 0.03, rPiK: 4, rPiOhm: 4000, rBiasK: 12, rBiasOhm: 12000, rSigK: 1, rSigOhm: 1000, rcK: 20, rcOhm: 20000, roK: 60, roOhm: 60000, rLoadK: 30, rLoadOhm: 30000, vSigMv: 6, vSigV: 0.006 },
  { gmMs: 60, gmS: 0.06, rPiK: 2.5, rPiOhm: 2500, rBiasK: 10, rBiasOhm: 10000, rSigK: 0.5, rSigOhm: 500, rcK: 8, rcOhm: 8000, roK: 24, roOhm: 24000, rLoadK: 12, rLoadOhm: 12000, vSigMv: 5, vSigV: 0.005 },
  { gmMs: 80, gmS: 0.08, rPiK: 2.5, rPiOhm: 2500, rBiasK: 10, rBiasOhm: 10000, rSigK: 1, rSigOhm: 1000, rcK: 5, rcOhm: 5000, roK: 20, roOhm: 20000, rLoadK: 12, rLoadOhm: 12000, vSigMv: 8, vSigV: 0.008 },
  { gmMs: 25, gmS: 0.025, rPiK: 4, rPiOhm: 4000, rBiasK: 12, rBiasOhm: 12000, rSigK: 2, rSigOhm: 2000, rcK: 10, rcOhm: 10000, roK: 40, roOhm: 40000, rLoadK: 24, rLoadOhm: 24000, vSigMv: 10, vSigV: 0.01 },
] as const;

export const CS_LOADING_SETS = [
  { gmMs: 12, gmS: 0.012, rGateK: 90, rGateOhm: 90000, rSigK: 10, rSigOhm: 10000, rdK: 15, rdOhm: 15000, roK: 30, roOhm: 30000, rLoadK: 15, rLoadOhm: 15000, vSigMv: 10, vSigV: 0.01 },
  { gmMs: 15, gmS: 0.015, rGateK: 80, rGateOhm: 80000, rSigK: 20, rSigOhm: 20000, rdK: 20, rdOhm: 20000, roK: 60, roOhm: 60000, rLoadK: 30, rLoadOhm: 30000, vSigMv: 8, vSigV: 0.008 },
  { gmMs: 16, gmS: 0.016, rGateK: 75, rGateOhm: 75000, rSigK: 25, rSigOhm: 25000, rdK: 10, rdOhm: 10000, roK: 40, roOhm: 40000, rLoadK: 24, rLoadOhm: 24000, vSigMv: 10, vSigV: 0.01 },
  { gmMs: 20, gmS: 0.02, rGateK: 120, rGateOhm: 120000, rSigK: 30, rSigOhm: 30000, rdK: 12, rdOhm: 12000, roK: 24, roOhm: 24000, rLoadK: 24, rLoadOhm: 24000, vSigMv: 5, vSigV: 0.005 },
  { gmMs: 10, gmS: 0.01, rGateK: 180, rGateOhm: 180000, rSigK: 20, rSigOhm: 20000, rdK: 15, rdOhm: 15000, roK: 45, roOhm: 45000, rLoadK: 45, rLoadOhm: 45000, vSigMv: 12, vSigV: 0.012 },
  { gmMs: 18, gmS: 0.018, rGateK: 160, rGateOhm: 160000, rSigK: 40, rSigOhm: 40000, rdK: 5, rdOhm: 5000, roK: 20, roOhm: 20000, rLoadK: 12, rLoadOhm: 12000, vSigMv: 10, vSigV: 0.01 },
] as const;

export const BOSS_STAGE1_SETS = [
  { ic1Ma: 1.0, ic1A: 0.001, beta1: 100, va1V: 60, vtV: 0.02585, rBias1K: 10, rBias1Ohm: 10000, rc1K: 12, rc1Ohm: 12000 },
  { ic1Ma: 1.5, ic1A: 0.0015, beta1: 120, va1V: 45, vtV: 0.02585, rBias1K: 8, rBias1Ohm: 8000, rc1K: 15, rc1Ohm: 15000 },
  { ic1Ma: 2.0, ic1A: 0.002, beta1: 100, va1V: 120, vtV: 0.02585, rBias1K: 6, rBias1Ohm: 6000, rc1K: 20, rc1Ohm: 20000 },
  { ic1Ma: 2.5, ic1A: 0.0025, beta1: 150, va1V: 60, vtV: 0.02585, rBias1K: 10, rBias1Ohm: 10000, rc1K: 8, rc1Ohm: 8000 },
  { ic1Ma: 3.0, ic1A: 0.003, beta1: 120, va1V: 60, vtV: 0.02585, rBias1K: 8, rBias1Ohm: 8000, rc1K: 5, rc1Ohm: 5000 },
  { ic1Ma: 2.0, ic1A: 0.002, beta1: 160, va1V: 80, vtV: 0.02585, rBias1K: 12, rBias1Ohm: 12000, rc1K: 10, rc1Ohm: 10000 },
] as const;

export const BOSS_CASCADE_SETS = [
  { rSigK: 0.5, rSigOhm: 500, rIn1K: 2, rIn1Ohm: 2000, rOut1K: 10, rOut1Ohm: 10000, av1Open: -40, id2Ma: 2.0, id2A: 0.002, vov2V: 0.25, lambda2PerV: 0.025, rGate2K: 40, rGate2Ohm: 40000, rd2K: 5, rd2Ohm: 5000, rLoadK: 6, rLoadOhm: 6000 },
  { rSigK: 1, rSigOhm: 1000, rIn1K: 3, rIn1Ohm: 3000, rOut1K: 15, rOut1Ohm: 15000, av1Open: -50, id2Ma: 2.5, id2A: 0.0025, vov2V: 0.25, lambda2PerV: 0.02, rGate2K: 45, rGate2Ohm: 45000, rd2K: 30, rd2Ohm: 30000, rLoadK: 18, rLoadOhm: 18000 },
  { rSigK: 1, rSigOhm: 1000, rIn1K: 4, rIn1Ohm: 4000, rOut1K: 8, rOut1Ohm: 8000, av1Open: -30, id2Ma: 1.25, id2A: 0.00125, vov2V: 0.25, lambda2PerV: 0.02, rGate2K: 32, rGate2Ohm: 32000, rd2K: 10, rd2Ohm: 10000, rLoadK: 16, rLoadOhm: 16000 },
  { rSigK: 0.6, rSigOhm: 600, rIn1K: 2.4, rIn1Ohm: 2400, rOut1K: 12, rOut1Ohm: 12000, av1Open: -45, id2Ma: 2.0, id2A: 0.002, vov2V: 0.4, lambda2PerV: 0.025, rGate2K: 48, rGate2Ohm: 48000, rd2K: 30, rd2Ohm: 30000, rLoadK: 18, rLoadOhm: 18000 },
  { rSigK: 2, rSigOhm: 2000, rIn1K: 6, rIn1Ohm: 6000, rOut1K: 10, rOut1Ohm: 10000, av1Open: -60, id2Ma: 2.5, id2A: 0.0025, vov2V: 0.25, lambda2PerV: 0.01, rGate2K: 40, rGate2Ohm: 40000, rd2K: 24, rd2Ohm: 24000, rLoadK: 35, rLoadOhm: 35000 },
  { rSigK: 1.5, rSigOhm: 1500, rIn1K: 4.5, rIn1Ohm: 4500, rOut1K: 6, rOut1Ohm: 6000, av1Open: -35, id2Ma: 2.5, id2A: 0.0025, vov2V: 0.25, lambda2PerV: 0.01, rGate2K: 24, rGate2Ohm: 24000, rd2K: 10, rd2Ohm: 10000, rLoadK: 12, rLoadOhm: 12000 },
] as const;

/**
 * Chapter 29: Small-signal amplifiers.
 * Linearization around the DC Q-point, hybrid-pi parameters (gm, r_pi, r_o),
 * common-emitter and common-source voltage gain, input/output resistance and loading,
 * and a two-stage amplifier loading budget boss.
 */
export const smallSignalChapter: Chapter = {
  id: "small-signal",
  number: 29,
  title: "Small-signal amplifiers",
  blurb:
    "Linearize transistors around a DC Q-point into the hybrid-π model, compute common-emitter and common-source gain, and budget loading loss across cascaded stages.",
  college:
    "Analog electronics and microelectronics: BJT and MOSFET small-signal models, common-emitter and common-source amplifiers, input/output resistance, and cascaded stage loading.",
  topics: [
    "DC Q-point linearization",
    "Hybrid-π gm, rπ, and r0",
    "CE & CS voltage gain",
    "Rin, Rout & cascade loading",
  ],
  art: ssArt("ss-bias"),
  badge: "Gain Architect",
  lessons: [
    {
      id: "bias-to-small-signal",
      title: "Linearizing around the DC Q-point",
      minutes: 15,
      summary:
        "Split steady DC bias from tiny AC ripples: constant supplies become AC ground and the tangent slope at the Q-point becomes transconductance gm.",
      kind: "play",
      blocks: [
        { type: "art", art: ssArt("ss-bias") },
        {
          type: "p",
          text: "A microphone or sensor puts out millivolt wiggles on top of a steady DC bias point (the Q-point). Solving an exponential BJT curve or a square-law MOSFET curve at every instant is unnecessary when the signal wiggle is small: zoom in close enough on any smooth curve and it looks like a straight tangent line.",
        },
        {
          type: "callout",
          title: "Math pit stop: slope at the Q-point",
          text: "The derivative at the bias point gives the straight-line slope relating a tiny change in input voltage to a tiny change in output current. That slope is transconductance $g_m$—current out per volt in—measured in siemens (S, where $1\\text{ mS} = 1\\text{ mA/V} = 10^{-3}\\text{ S}$). Notice the capital S: uppercase S means siemens, while lowercase s means seconds.",
        },
        {
          type: "p",
          text: "To draw the AC small-signal circuit, turn off all independent DC sources using superposition of AC variations alone. A fixed DC voltage supply ($V_{CC}$ or $V_{DD}$) holds constant potential ($\\Delta V = 0$), so it acts like a wire straight to AC ground. An ideal DC current source holds constant current ($\\Delta I = 0$), so it opens up, while large coupling and bypass capacitors act as AC shorts.",
        },
        {
          type: "math",
          tex: "g_m = \\frac{I_C}{V_T}\\ \\text{(BJT)}, \\qquad g_m = \\frac{2 I_D}{V_{\\mathrm{ov}}}\\ \\text{(MOSFET)}, \\qquad V_T = 25.85\\text{ mV at }300\\text{ K}",
        },
        {
          type: "p",
          text: "Worked check: a BJT biased at $I_C = 2.585\\text{ mA}$ at $300\\text{ K}$ ($V_T = 25.85\\text{ mV}$) has $g_m = 2.585\\text{ mA} / 25.85\\text{ mV} = 0.1\\text{ S} = 100\\text{ mS}$. A tiny $v_{be} = 3\\text{ mV}$ ripple then swings the collector current by $i_c = g_m v_{be} = (100\\text{ mS})(3\\text{ mV}) = 0.3\\text{ mA}$.",
        },
        {
          type: "callout",
          title: "Before you start",
          text: SMALL_SIGNAL_FOOTER,
        },
      ],
      problems: [qPointAcGroundBjtProblem(), qPointMosfetGmProblem()],
    },
    {
      id: "hybrid-pi-gm-ro",
      title: "Hybrid-π parameters: gm, rπ, and r0",
      minutes: 16,
      summary:
        "Turn bias numbers into the full hybrid-π equivalent circuit: transconductance gm, base input resistance rπ, and Early or channel-length output resistance r0.",
      kind: "play",
      blocks: [
        { type: "art", art: ssArt("ss-hybrid-pi") },
        {
          type: "p",
          text: "Once we linearize around the Q-point, we replace the transistor symbol with its hybrid-$\\pi$ small-signal circuit. On the input side, a BJT still draws tiny base current variations $i_b = i_c / \\beta$, giving a finite base-emitter resistor $r_\\pi = v_{be}/i_b = \\beta / g_m$. A MOSFET's oxide-insulated gate draws zero low-frequency current, so its $r_\\pi$ is infinite (an open circuit).",
        },
        {
          type: "p",
          text: "On the output side, real transistors are not ideal horizontal current sources. In a BJT, collector voltage modulates base width (the Early effect, parameterized by $V_A$). In a MOSFET, drain voltage shortens the effective channel (parameterized by $\\lambda$). Both add a finite parallel output resistor $r_o$ across the collector-emitter or drain-source port.",
        },
        {
          type: "math",
          tex: "r_\\pi = \\frac{\\beta}{g_m} = \\frac{\\beta V_T}{I_C}, \\quad r_o = \\frac{V_A}{I_C}\\ \\text{(BJT)}; \\qquad r_\\pi = \\infty, \\quad r_o = \\frac{1}{\\lambda I_D}\\ \\text{(MOSFET)}",
        },
        {
          type: "callout",
          title: "Intrinsic ceiling of a single transistor",
          text: "Even before adding external load resistors, ro sits across the output terminals and caps the maximum magnitude of unloaded voltage gain a single transistor can deliver at gm · ro.",
        },
      ],
      problems: [bjtHybridPiExtractProblem(), mosfetHybridPiExtractProblem()],
    },
    {
      id: "common-emitter-source-gain",
      title: "Common-emitter and common-source voltage gain",
      minutes: 16,
      summary:
        "Combine parallel collector or drain resistances to find stage output resistance Rout, unloaded gain, loaded gain, and why CE/CS amplifiers invert by 180°.",
      kind: "play",
      blocks: [
        { type: "art", art: ssArt("ss-gain") },
        {
          type: "p",
          text: "In a common-emitter (CE) or common-source (CS) amplifier with the emitter/source tied to AC ground, the collector resistor $R_C$ (or drain resistor $R_D$) connects from the output node to the DC supply—which is AC ground. That puts $r_o$, $R_C$ (or $R_D$), and any attached load $R_L$ all in parallel from the output node to AC ground.",
        },
        {
          type: "p",
          text: "To find the amplifier's own output resistance $R_{\\mathrm{out}}$, detach $R_L$ and zero the input ($v_{\\mathrm{in}} = 0$). Zeroing $v_{\\mathrm{in}}$ shuts off the dependent source $g_m v_{\\mathrm{in}} = 0$ (an open circuit), leaving $R_{\\mathrm{out}} = R_C \\parallel r_o$ (CE) or $R_D \\parallel r_o$ (CS). Turn $v_{\\mathrm{in}}$ back on and the controlled current $g_m v_{\\mathrm{in}}$ pulls downward out of the output node, driving $v_{\\mathrm{out}}$ negative:",
        },
        {
          type: "math",
          tex: "R_{\\mathrm{out}} = R_C \\parallel r_o, \\qquad A_{v,\\text{unloaded}} = -g_m R_{\\mathrm{out}}, \\qquad A_{v,\\text{loaded}} = -g_m (R_{\\mathrm{out}} \\parallel R_L)",
        },
        {
          type: "callout",
          title: "Why the minus sign means a 180° flip",
          text: "When the input signal nudges positive, transistor current increases, dropping more voltage across RC or RD below the supply rail and pulling vout downward. A positive wiggle in becomes a negative wiggle out.",
        },
      ],
      problems: [ceStageGainProblem(), csStageGainProblem()],
    },
    {
      id: "rin-rout-loading",
      title: "Input resistance, output resistance, and loading loss",
      minutes: 17,
      summary:
        "Model any amplifier stage as a two-port block (Rin, Av_open, Rout) and compute signal loss across both source-to-input and output-to-load dividers.",
      kind: "play",
      blocks: [
        { type: "art", art: ssArt("ss-loading") },
        {
          type: "p",
          text: "Real signal sources are not ideal batteries—a microphone, antenna, or sensor brings a series resistance $R_{\\mathrm{sig}}$. Looking into a CE BJT base, the bias resistors $R_{\\text{bias}}$ and hybrid-$\\pi$ input resistance $r_\\pi$ sit in parallel to AC ground, giving $R_{\\mathrm{in}} = R_{\\text{bias}} \\parallel r_\\pi$. Looking into a CS MOSFET gate, $r_\\pi = \\infty$, so $R_{\\mathrm{in}} = R_G$ can be chosen much larger than $R_{\\mathrm{sig}}$.",
        },
        {
          type: "p",
          text: "Because $R_{\\mathrm{sig}}$ and $R_{\\mathrm{in}}$ form a voltage divider at the input port while $R_{\\mathrm{out}}$ and $R_L$ form a second voltage divider at the output port, the overall source-to-load gain $A_{v,\\text{overall}} = v_{\\mathrm{out}} / v_{\\mathrm{sig}}$ shrinks by both divider fractions:",
        },
        {
          type: "math",
          tex: "A_{v,\\text{overall}} = \\left(\\frac{R_{\\mathrm{in}}}{R_{\\mathrm{sig}} + R_{\\mathrm{in}}}\\right)\\, A_{v,\\text{open}} \\,\\left(\\frac{R_L}{R_{\\mathrm{out}} + R_L}\\right), \\qquad V_{\\mathrm{out}} = A_{v,\\text{overall}}\\, V_{\\mathrm{sig}}",
        },
        {
          type: "callout",
          title: "Design checklist for keeping your gain",
          text: "Make Rin much larger than Rsig so the input divider stays close to one, and make Rout much smaller than RL so the output divider does not throw away hard-earned gain.",
        },
      ],
      problems: [ceLoadingChainProblem(), csLoadingAdvantageProblem()],
    },
    {
      id: "boss-two-stage-amp",
      title: "Boss: two-stage amplifier loading budget",
      minutes: 20,
      summary:
        "Extract Stage 1 BJT hybrid-π and two-port parameters, extract Stage 2 MOSFET parameters, and budget every divider across a two-stage cascade.",
      kind: "play",
      boss: true,
      blocks: [
        { type: "art", art: ssArt("ss-boss") },
        {
          type: "p",
          text: "To hit high gain while handling realistic source and load resistances, engineers cascade stages: Stage 1 (a BJT common-emitter amplifier) feeds Stage 2 (a MOSFET common-source amplifier). Every boundary—source to Stage 1, Stage 1 to Stage 2, and Stage 2 to the load—acts as a voltage divider that trims the open-circuit gain product.",
        },
        {
          type: "math",
          tex: "A_{v,\\text{total}} = \\left(\\frac{R_{\\mathrm{in1}}}{R_{\\mathrm{sig}} + R_{\\mathrm{in1}}}\\right)\\, A_{v1,\\text{open}}\\, \\left(\\frac{R_{\\mathrm{in2}}}{R_{\\mathrm{out1}} + R_{\\mathrm{in2}}}\\right)\\, A_{v2,\\text{open}}\\, \\left(\\frac{R_L}{R_{\\mathrm{out2}} + R_L}\\right)",
        },
        {
          type: "callout",
          title: "Badge",
          text: "Clearing both cascade budget problems completes Chapter 29, pays the boss bonus on top of step XP (when at least one boss step is earned without opening the worked solution), and unlocks the Gain Architect badge.",
        },
      ],
      problems: [bossStage1ParamsProblem(), bossCascadeLoadingProblem()],
    },
  ],
};

// --- Lesson 1 problems ---

function qPointAcGroundBjtProblem(): Problem {
  return {
    id: "qpoint-ac-ground-bjt",
    title: "Guided: AC ground and BJT Q-point transconductance",
    intro:
      "Turn off steady DC supplies to isolate the small-signal AC picture, then compute the BJT transconductance $g_m$ and collector ripple $i_c$ at $300\\text{ K}$ ($V_T = 25.85\\text{ mV}$).",
    generate: (rng) => ({ ...pick(rng, QPOINT_BJT_SETS) }),
    schematic: (v) =>
      ssSchematic(
        {
          kind: "small-signal-pi",
          mode: "hybrid-pi",
          gmLabel: "gm = ?",
          rInLabel: "rπ",
          rOutLabel: "ro",
          loadLabel: "AC gnd",
          statusText: `BJT Q-point: IC = ${v.icMa} mA`,
          highlight: "gm",
        },
        `BJT hybrid-pi linearization around IC = ${v.icMa} mA at 300 K`,
      ),
    steps: [
      choice(
        "dc-supply-ac",
        "When drawing the small-signal AC circuit for a BJT amplifier, why do constant DC voltage rails like $V_{CC}$ or $V_{DD}$ connect straight to AC ground?",
        [
          {
            id: "ac-ground",
            label: "Its voltage never varies with the AC signal (ΔV = 0), so it sits at AC ground",
          },
          {
            id: "open-circuit",
            label: "It turns into an open circuit because DC rails block AC current",
          },
          {
            id: "adds-vcc",
            label: "Its DC voltage adds directly onto vout as a positive offset",
          },
          {
            id: "doubles-gm",
            label: "It stays at +VCC in the AC schematic and doubles gm",
          },
        ],
        "ac-ground",
        [
          "Small-signal analysis tracks only changes around the DC bias point, not the DC level itself.",
          "By superposition, setting an independent DC voltage source to zero voltage variation turns it into a short to ground.",
          "Pick the choice that states ΔV = 0 forces the constant-voltage node to act as AC ground.",
        ],
        "A constant DC voltage supply holds $\\Delta V = 0$ across itself regardless of AC current, so in the AC small-signal schematic it shorts directly to AC ground.",
        {
          "open-circuit":
            "An open circuit corresponds to ΔI = 0 (an ideal DC current source). A constant DC voltage source forces ΔV = 0, which is a short to AC ground.",
          "adds-vcc":
            "DC bias levels are solved separately in the DC Q-point step; small-signal AC circuits track variations vout around the bias point.",
          "doubles-gm":
            "The DC supply sets the Q-point current IC first, which sets gm once; in the AC picture the constant rail is zeroed to AC ground.",
        },
      ),
      num(
        "bjt-gm",
        "At $300\\text{ K}$ ($V_T = 25.85\\text{ mV}$), a BJT is biased at $I_C = {icMa}$ mA. Compute its small-signal transconductance $g_m$ (enter in S or mS).",
        "S",
        [
          "Transconductance is the slope of collector current versus base-emitter voltage at the Q-point.",
          "For a BJT in forward-active mode, gm = IC / VT.",
          "Convert {icMa} mA to amps and divide by thermal voltage VT (or divide mA by mV to get mS).",
        ],
        "At the Q-point, $g_m = I_C / V_T = ({icMa}\\text{ mA}) / (25.85\\text{ mV})$.",
        "icA / vtV",
        [
          {
            value: "vtV / icA",
            message: "That is the reciprocal VT / IC in ohms. Transconductance is current divided by voltage: gm = IC / VT.",
          },
          {
            value: "2 * icA / vtV",
            message: "The factor of 2 belongs to the square-law MOSFET overdrive formula, not the exponential BJT formula IC / VT.",
          },
          {
            value: "icA * vtV",
            message: "Multiply is dimensional mismatch; divide collector current IC by thermal voltage VT.",
          },
        ],
      ),
      num(
        "delta-ic",
        "A small AC signal $v_{be} = {vbeMv}$ mV rides on the base-emitter junction. What small-signal collector current amplitude $i_c = g_m v_{be}$ flows?",
        "A",
        [
          "On the tangent line around the Q-point, collector current variation is proportional to base-emitter voltage variation.",
          "Apply the linear small-signal gain relation ic = gm · vbe.",
          "Multiply your transconductance gm (in siemens) by {vbeMv} mV converted to volts.",
        ],
        "Linearizing around the Q-point gives $i_c = g_m v_{be}$, multiplying your transconductance in siemens by ${vbeMv}\\times 10^{-3}\\text{ V}$.",
        "(icA / vtV) * vbeV",
        [
          {
            value: "(vtV / icA) * vbeV",
            message: "Multiply vbe by gm (siemens), not by 1 / gm (ohms).",
          },
          {
            value: "(2 * icA / vtV) * vbeV",
            message: "Use the BJT transconductance IC / VT rather than 2 IC / VT.",
          },
          {
            value: "icA",
            message: "The small-signal ripple ic = gm · vbe is only the AC change around the DC bias current IC, not IC itself.",
          },
        ],
      ),
    ],
  };
}

function qPointMosfetGmProblem(): Problem {
  return {
    id: "qpoint-mosfet-gm",
    title: "Your turn: MOSFET Q-point linearization",
    intro:
      "Check how a DC current source behaves in the AC schematic, then compute MOSFET saturation transconductance $g_m$ and drain current ripple $i_d$.",
    generate: (rng) => ({ ...pick(rng, QPOINT_MOSFET_SETS) }),
    schematic: (v) =>
      ssSchematic(
        {
          kind: "small-signal-pi",
          mode: "hybrid-pi",
          gmLabel: "gm = ?",
          rInLabel: "Gate (open)",
          rOutLabel: "ro",
          loadLabel: "AC gnd",
          statusText: `MOSFET Q-point: ID = ${v.idMa} mA, Vov = ${v.vovV} V`,
          highlight: "gm",
        },
        `MOSFET Q-point linearization around ID = ${v.idMa} mA, Vov = ${v.vovV} V`,
      ),
    steps: [
      choice(
        "current-src-ac",
        "Suppose a MOSFET stage is biased by an ideal constant DC current source $I_{\\text{bias}}$. What replaces an ideal DC current source in the small-signal AC circuit?",
        [
          {
            id: "open",
            label: "An open circuit, because its AC current variation ΔI is zero",
          },
          {
            id: "short",
            label: "A short circuit to AC ground, just like VCC",
          },
          {
            id: "resistor",
            label: "A resistor equal to Vov / Ibias",
          },
          {
            id: "wire-gate",
            label: "A direct wire from gate to drain",
          },
        ],
        "open",
        [
          "Zeroing an independent current source removes all current flowing through that branch in the AC model.",
          "A branch carrying zero AC current (ΔI = 0) regardless of AC voltage across it acts as an open circuit.",
          "Choose the option matching zero AC current variation.",
        ],
        "An ideal DC current source fixes total current constant ($\\Delta I = 0$), so in the small-signal AC equivalent circuit it becomes an open circuit.",
        {
          short:
            "A short to AC ground represents ΔV = 0 (a constant DC voltage rail). Constant current means ΔI = 0, an open circuit.",
          resistor:
            "An ideal current source has infinite incremental resistance, so it opens rather than acting as Vov / Ibias.",
          "wire-gate":
            "Turning off a DC bias current source never adds a new connection between gate and drain.",
        },
      ),
      num(
        "mos-gm",
        "A MOSFET biased in saturation at $I_D = {idMa}$ mA has overdrive voltage $V_{\\mathrm{ov}} = {vovV}$ V. What is its small-signal transconductance $g_m$?",
        "S",
        [
          "Differentiating the square-law saturation equation ID ∝ Vov² brings down a factor from the exponent.",
          "For a saturation MOSFET, gm = 2 ID / Vov.",
          "Convert {idMa} mA to amps, double it, and divide by {vovV} V.",
        ],
        "In saturation, $g_m = 2 I_D / V_{\\mathrm{ov}} = 2({idMa}\\text{ mA}) / ({vovV}\\text{ V})$.",
        "2 * idA / vovV",
        [
          {
            value: "idA / vovV",
            message: "Include the factor of 2 from differentiating the square-law drain current: gm = 2 ID / Vov.",
          },
          {
            value: "idA / vtV",
            message: "IC / VT is for exponential BJTs. For a saturation MOSFET, compute 2 ID / Vov.",
          },
          {
            value: "vovV / (2 * idA)",
            message: "That is the reciprocal in ohms. Transconductance is 2 ID / Vov in siemens.",
          },
        ],
      ),
      num(
        "mos-ic",
        "If a small AC gate-source wiggle $v_{gs} = {vgsMv}$ mV arrives at the gate, what AC drain current amplitude $i_d = g_m v_{gs}$ results?",
        "A",
        [
          "Scale the gate voltage ripple by the MOSFET transconductance you just found.",
          "id = gm · vgs.",
          "Multiply your gm (in siemens) by {vgsMv} mV converted to volts.",
        ],
        "$i_d = g_m v_{gs}$, multiplying $g_m$ by ${vgsMv}\\times 10^{-3}\\text{ V}$.",
        "(2 * idA / vovV) * vgsV",
        [
          {
            value: "(idA / vovV) * vgsV",
            message: "Remember the factor of 2 in MOSFET gm = 2 ID / Vov before multiplying by vgs.",
          },
          {
            value: "idA",
            message: "id = gm · vgs is the AC current variation around ID, not the DC bias current ID itself.",
          },
          {
            value: "(vovV / (2 * idA)) * vgsV",
            message: "Multiply vgs by gm (siemens), not by 1 / gm.",
          },
        ],
      ),
    ],
  };
}

// --- Lesson 2 problems ---

function bjtHybridPiExtractProblem(): Problem {
  return {
    id: "bjt-hybrid-pi-extract",
    title: "Guided: extract gm, rπ, and r0 for a BJT",
    intro:
      "Compute all three hybrid-$\\pi$ small-signal parameters ($g_m$, $r_\\pi$, and $r_o$) for a forward-active BJT at $300\\text{ K}$ ($V_T = 25.85\\text{ mV}$).",
    generate: (rng) => ({ ...pick(rng, BJT_HYBRID_PI_SETS) }),
    schematic: (v) =>
      ssSchematic(
        {
          kind: "small-signal-pi",
          mode: "hybrid-pi",
          gmLabel: "gm = ?",
          rInLabel: "rπ = ?",
          rOutLabel: "ro = ?",
          loadLabel: "Open",
          statusText: `BJT: IC = ${v.icMa} mA, β = ${v.beta}, VA = ${v.vaV} V`,
          highlight: "input",
        },
        `Hybrid-pi parameter extraction for BJT at IC = ${v.icMa} mA, beta = ${v.beta}, VA = ${v.vaV} V`,
      ),
    steps: [
      num(
        "gm",
        "A BJT is biased at $I_C = {icMa}$ mA with $\\beta = {beta}$ and Early voltage $V_A = {vaV}$ V ($V_T = 25.85\\text{ mV}$). Compute transconductance $g_m$.",
        "S",
        [
          "Transconductance depends only on the collector DC current and thermal voltage.",
          "gm = IC / VT.",
          "Convert {icMa} mA to amps and divide by thermal voltage VT.",
        ],
        "$g_m = I_C / V_T = ({icMa}\\text{ mA}) / (25.85\\text{ mV})$.",
        "icA / vtV",
        [
          {
            value: "vtV / icA",
            message: "Resistance VT / IC is in ohms; transconductance is IC / VT in siemens.",
          },
          {
            value: "2 * icA / vtV",
            message: "Do not include a factor of 2 for a BJT: gm = IC / VT.",
          },
          {
            value: "icA / (beta * vtV)",
            message: "Dividing by β gives input conductance 1 / rπ rather than gm.",
          },
        ],
      ),
      num(
        "rpi",
        "Using $\\beta = {beta}$ and your $g_m$, compute the small-signal base-emitter input resistance $r_\\pi$.",
        "Ω",
        [
          "Because ic = β · ib and ic = gm · vbe, solving vbe / ib ties rπ directly to β and gm.",
          "rπ = β / gm (equivalently β · VT / IC).",
          "Divide {beta} by your transconductance gm in siemens.",
        ],
        "$r_\\pi = \\beta / g_m = \\beta V_T / I_C$.",
        "beta / (icA / vtV)",
        [
          {
            value: "(icA / vtV) / beta",
            message: "That is input conductance gπ = gm / β in siemens. Invert it for rπ = β / gm in ohms.",
          },
          {
            value: "vtV / icA",
            message: "VT / IC is re (or 1 / gm). Multiply by β to find base-emitter resistance rπ = β / gm.",
          },
          {
            value: "vaV / icA",
            message: "VA / IC is the collector output resistance ro, whereas rπ = β / gm sits at the input.",
          },
        ],
      ),
      num(
        "ro",
        "Using Early voltage $V_A = {vaV}$ V and $I_C = {icMa}$ mA, compute the Early output resistance $r_o$.",
        "Ω",
        [
          "The Early effect gives the collector curves a gentle upward slope in active mode.",
          "ro = VA / IC.",
          "Divide {vaV} V by {icMa} mA converted to amps.",
        ],
        "Early output resistance is $r_o = V_A / I_C = {vaV} / ({icMa}\\times 10^{-3})$ $\\Omega$.",
        "vaV / icA",
        [
          {
            value: "beta * vtV / icA",
            message: "That is rπ at the input port. Collector output resistance uses Early voltage: ro = VA / IC.",
          },
          {
            value: "icA / vaV",
            message: "Ohms equal volts divided by amps (VA / IC), not IC / VA.",
          },
          {
            value: "vaV / (beta * icA)",
            message: "Do not divide by β in the Early resistance formula; ro = VA / IC directly.",
          },
        ],
      ),
    ],
  };
}

function mosfetHybridPiExtractProblem(): Problem {
  return {
    id: "mosfet-hybrid-pi-extract",
    title: "Your turn: MOSFET gm, r0, and insulated gate",
    intro:
      "Contrast the MOSFET hybrid-$\\pi$ model against the BJT, then extract $g_m$ and channel-length modulation resistance $r_o$.",
    generate: (rng) => ({ ...pick(rng, MOSFET_HYBRID_PI_SETS) }),
    schematic: (v) =>
      ssSchematic(
        {
          kind: "small-signal-pi",
          mode: "hybrid-pi",
          gmLabel: "gm = ?",
          rInLabel: "rπ = ∞",
          rOutLabel: "ro = ?",
          loadLabel: "Open",
          statusText: `MOSFET: ID = ${v.idMa} mA, Vov = ${v.vovV} V, λ = ${v.lambdaPerV} /V`,
          highlight: "output",
        },
        `MOSFET hybrid-pi parameters at ID = ${v.idMa} mA, Vov = ${v.vovV} V, lambda = ${v.lambdaPerV} /V`,
      ),
    steps: [
      choice(
        "mos-gate-rpi",
        "In the low-frequency hybrid-$\\pi$ model of an ideal MOSFET, what element connects between the gate and source terminals?",
        [
          {
            id: "open",
            label: "An open circuit (infinite rπ), because the insulated gate draws zero DC or low-frequency AC current",
          },
          {
            id: "rpi-beta",
            label: "A resistor rπ = β / gm, identical to a BJT",
          },
          {
            id: "short",
            label: "A short circuit holding vgs = 0 V",
          },
          {
            id: "ro",
            label: "Output resistance ro = 1 / (λ ID) sitting directly across the gate",
          },
        ],
        "open",
        [
          "Think about the thin insulating oxide layer separating a MOSFET gate from the silicon channel.",
          "Because no low-frequency current enters the gate terminal, vgs / ig goes to infinity.",
          "Pick the option corresponding to zero gate current and infinite input resistance.",
        ],
        "The insulating oxide blocks low-frequency gate current ($i_g = 0$), so $r_\\pi = \\infty$ (an open circuit) between gate and source.",
        {
          "rpi-beta":
            "Only BJTs draw base current (beta-related rπ). A MOSFET has an insulated gate with zero low-frequency gate current.",
          short:
            "If gate and source were shorted together, vgs would always be zero and the controlled source gm · vgs could never turn on.",
          ro:
            "Channel-length modulation resistance ro appears across the drain-source output port, not across the gate-source input.",
        },
      ),
      num(
        "gm",
        "A MOSFET is biased in saturation at $I_D = {idMa}$ mA with overdrive voltage $V_{\\mathrm{ov}} = {vovV}$ V and $\\lambda = {lambdaPerV}$ V$^{-1}$. Compute $g_m$.",
        "S",
        [
          "Use the saturation MOSFET transconductance relation.",
          "gm = 2 ID / Vov.",
          "Double {idMa} mA (in amps) and divide by {vovV} V.",
        ],
        "$g_m = 2 I_D / V_{\\mathrm{ov}} = 2({idMa}\\text{ mA}) / ({vovV}\\text{ V})$.",
        "2 * idA / vovV",
        [
          {
            value: "idA / vovV",
            message: "Remember the factor of 2 in MOSFET transconductance: gm = 2 ID / Vov.",
          },
          {
            value: "idA / vtV",
            message: "Do not use BJT thermal voltage VT here; use overdrive voltage Vov in gm = 2 ID / Vov.",
          },
          {
            value: "vovV / (2 * idA)",
            message: "That gives ohms instead of siemens: flip the ratio to 2 ID / Vov.",
          },
        ],
      ),
      num(
        "ro",
        "Compute the MOSFET small-signal output resistance $r_o$ using $\\lambda = {lambdaPerV}$ V$^{-1}$ and $I_D = {idMa}$ mA.",
        "Ω",
        [
          "Channel-length modulation parameter λ plays the same role as 1 / VA in a BJT.",
          "ro = 1 / (λ · ID).",
          "Multiply {lambdaPerV} by {idMa} mA (converted to amps), then take the reciprocal.",
        ],
        "$r_o = 1 / (\\lambda I_D) = 1 / ({lambdaPerV} \\cdot {idMa}\\times 10^{-3})$ $\\Omega$.",
        "1 / (lambdaPerV * idA)",
        [
          {
            value: "lambdaPerV * idA",
            message: "That is the output conductance go = λ ID in siemens. Take 1 / (λ ID) for ohms.",
          },
          {
            value: "1 / lambdaPerV",
            message: "1 / λ is the equivalent Early voltage VA in volts; divide by ID as well to get ohms.",
          },
          {
            value: "1 / (lambdaPerV * 2 * idA)",
            message: "There is no factor of 2 in ro; use ro = 1 / (λ ID).",
          },
        ],
      ),
    ],
  };
}

// --- Lesson 3 problems ---

function ceStageGainProblem(): Problem {
  return {
    id: "ce-stage-gain",
    title: "Guided: common-emitter Rout, unloaded gain, and loaded gain",
    intro:
      "Walk through phase inversion, collector output resistance $R_{\\mathrm{out}}$, and both unloaded and loaded voltage gain for a common-emitter amplifier.",
    generate: (rng) => ({ ...pick(rng, CE_GAIN_SETS) }),
    schematic: (v) =>
      ssSchematic(
        {
          kind: "small-signal-pi",
          mode: "ce-stage",
          gmLabel: `gm = ${v.gmMs} mS`,
          rInLabel: `Rin = ${v.rBiasK}k || ${v.rPiK}k`,
          rOutLabel: `RC ${v.rcK}k || ro ${v.roK}k`,
          loadLabel: `RL = ${v.rLoadK} kΩ`,
          statusText: `CE stage: RC = ${v.rcK} kΩ, ro = ${v.roK} kΩ, RL = ${v.rLoadK} kΩ`,
          highlight: "output",
        },
        `Common-emitter stage with gm = ${v.gmMs} mS, RC = ${v.rcK} kOhm, ro = ${v.roK} kOhm, RL = ${v.rLoadK} kOhm`,
      ),
    steps: [
      choice(
        "ce-inversion",
        "When small-signal base voltage $v_{\\mathrm{in}}$ swings slightly positive, why is the common-emitter voltage gain $A_v = -g_m (R_C \\parallel r_o)$ negative ($180^\\circ$ inverted)?",
        [
          {
            id: "current-drop",
            label: "Higher vbe increases collector current pulled down through RC || ro, pulling vout down",
          },
          {
            id: "negative-gm",
            label: "Transconductance gm itself is a negative constant in forward-active mode",
          },
          {
            id: "reverse-bias",
            label: "A positive base wiggle pushes the transistor into cutoff so vout collapses",
          },
          {
            id: "negative-r",
            label: "Parallel resistance RC || ro turns negative at signal frequencies",
          },
        ],
        "current-drop",
        [
          "Trace the direction of the controlled current source gm · vbe in the collector branch.",
          "The controlled current flows from the collector node downward into ground, so it leaves the output node.",
          "Increasing current drawn downward out of a grounded parallel resistor network drops the output node voltage below zero AC.",
        ],
        "Positive $v_{\\mathrm{in}}$ increases $g_m v_{\\mathrm{in}}$ downward into AC ground, pulling current through $R_C \\parallel r_o$ from AC ground ($0\\text{ V}$) so $v_{\\mathrm{out}} = -(g_m v_{\\mathrm{in}})(R_C \\parallel r_o) < 0$.",
        {
          "negative-gm":
            "Transconductance gm = IC / VT is strictly positive; the minus sign comes from current leaving the collector output node.",
          "reverse-bias":
            "A small positive base wiggle keeps the transistor comfortably in forward-active mode and increases collector current.",
          "negative-r":
            "Resistors RC and ro are passive positive resistances; passive parallel combinations stay positive.",
        },
      ),
      num(
        "ce-rout",
        "A CE stage has $g_m = {gmMs}$ mS, $r_\\pi = {rPiK}$ k$\\Omega$, $r_o = {roK}$ k$\\Omega$, $R_C = {rcK}$ k$\\Omega$, $R_{\\text{bias}} = {rBiasK}$ k$\\Omega$, and external load $R_L = {rLoadK}$ k$\\Omega$. Looking back into the collector (with $R_L$ disconnected), what is the stage output resistance $R_{\\mathrm{out}}$?",
        "Ω",
        [
          "To find Rout, zero the input (vin = 0) so the controlled source gm · vin shuts off, then see what reaches AC ground from the collector.",
          "Both RC (to AC-grounded VCC) and ro (to AC-grounded emitter) sit in parallel at the collector: Rout = RC || ro.",
          "Compute the parallel combination of {rcK} kΩ and {roK} kΩ (leave RL out of Rout).",
        ],
        "With $v_{\\mathrm{in}} = 0$, $g_m v_{\\mathrm{in}} = 0$ opens, leaving $R_{\\mathrm{out}} = R_C \\parallel r_o = ({rcK}\\text{ k}\\Omega) \\parallel ({roK}\\text{ k}\\Omega)$.",
        "(rcOhm * roOhm) / (rcOhm + roOhm)",
        [
          {
            value: "rcOhm",
            message: "Early output resistance ro sits in parallel with RC at the collector, pulling Rout below RC alone.",
          },
          {
            value: "rcOhm + roOhm",
            message: "Both RC and ro run from the collector node to AC ground, so they are in parallel rather than series.",
          },
          {
            value: "1 / (1 / rcOhm + 1 / roOhm + 1 / rLoadOhm)",
            message: "Stage output resistance Rout is defined before connecting the external load RL.",
          },
        ],
      ),
      num(
        "ce-av-unloaded",
        "What is the signed unloaded voltage gain $A_{v,\\text{unloaded}}$ (before $R_L$ is connected)? Keep the negative sign.",
        "",
        [
          "Multiply transconductance by the unloaded resistance seen at the collector, keeping the inversion sign.",
          "Av,unloaded = -gm · Rout = -gm · (RC || ro).",
          "Multiply minus {gmMs} mS (converted to siemens) by your Rout in ohms.",
        ],
        "$A_{v,\\text{unloaded}} = -g_m (R_C \\parallel r_o)$.",
        "-gmS * ((rcOhm * roOhm) / (rcOhm + roOhm))",
        [
          {
            value: "gmS * ((rcOhm * roOhm) / (rcOhm + roOhm))",
            message: "A common-emitter stage inverts by 180°, so keep the negative sign on Av.",
          },
          {
            value: "-gmS * rcOhm",
            message: "Remember to include ro in parallel with RC: Rout = RC || ro.",
          },
          {
            value: "-gmS * (1 / (1 / rcOhm + 1 / roOhm + 1 / rLoadOhm))",
            message: "Wait until the next step for RL; this step asks for the unloaded open-circuit gain.",
          },
        ],
      ),
      num(
        "ce-av-loaded",
        "Now attach load $R_L = {rLoadK}$ k$\\Omega$ to the collector. What is the signed loaded voltage gain $A_{v,\\text{loaded}} = v_{\\mathrm{out}} / v_{\\mathrm{in}}$?",
        "",
        [
          "Attaching RL puts one more parallel path from the collector to AC ground.",
          "Av,loaded = -gm · (Rout || RL), or equivalently Av,unloaded · RL / (Rout + RL).",
          "Combine your Rout with {rLoadK} kΩ in parallel, then multiply by minus {gmMs} mS (in siemens).",
        ],
        "With $R_L$ attached, $R_{\\text{eff}} = R_{\\mathrm{out}} \\parallel R_L$ and $A_{v,\\text{loaded}} = -g_m R_{\\text{eff}}$.",
        "-gmS * (1 / (1 / rcOhm + 1 / roOhm + 1 / rLoadOhm))",
        [
          {
            value: "gmS * (1 / (1 / rcOhm + 1 / roOhm + 1 / rLoadOhm))",
            message: "Keep the negative sign for the 180° common-emitter phase flip.",
          },
          {
            value: "-gmS * ((rcOhm * roOhm) / (rcOhm + roOhm))",
            message: "Connecting RL loads the collector node, dropping the gain magnitude below Av,unloaded.",
          },
          {
            value: "-gmS * ((rcOhm * rLoadOhm) / (rcOhm + rLoadOhm))",
            message: "Include Early resistance ro in parallel alongside RC and RL.",
          },
        ],
      ),
    ],
  };
}

function csStageGainProblem(): Problem {
  return {
    id: "cs-stage-gain",
    title: "Your turn: common-source output resistance and loaded gain",
    intro:
      "Apply the exact same output-node parallel reduction to a MOSFET common-source (CS) amplifier driving load $R_L$.",
    generate: (rng) => ({ ...pick(rng, CS_GAIN_SETS) }),
    schematic: (v) =>
      ssSchematic(
        {
          kind: "small-signal-pi",
          mode: "ce-stage",
          gmLabel: `gm = ${v.gmMs} mS`,
          rInLabel: `RG = ${v.rGateK} kΩ`,
          rOutLabel: `RD ${v.rdK}k || ro ${v.roK}k`,
          loadLabel: `RL = ${v.rLoadK} kΩ`,
          statusText: `CS stage: RD = ${v.rdK} kΩ, ro = ${v.roK} kΩ, RL = ${v.rLoadK} kΩ`,
          highlight: "output",
        },
        `Common-source stage with gm = ${v.gmMs} mS, RD = ${v.rdK} kOhm, ro = ${v.roK} kOhm, RL = ${v.rLoadK} kOhm`,
      ),
    steps: [
      num(
        "cs-rout",
        "A common-source MOSFET stage has $g_m = {gmMs}$ mS, $r_o = {roK}$ k$\\Omega$, $R_D = {rdK}$ k$\\Omega$, gate resistor $R_G = {rGateK}$ k$\\Omega$, and load $R_L = {rLoadK}$ k$\\Omega$. What is the stage output resistance $R_{\\mathrm{out}}$ (without $R_L$)?",
        "Ω",
        [
          "With the gate AC input set to zero, gm · vgs turns off and becomes an open circuit.",
          "Rout = RD || ro.",
          "Combine {rdK} kΩ and {roK} kΩ in parallel.",
        ],
        "With $v_{\\mathrm{in}} = 0$, $R_{\\mathrm{out}} = R_D \\parallel r_o = ({rdK}\\text{ k}\\Omega) \\parallel ({roK}\\text{ k}\\Omega)$.",
        "(rdOhm * roOhm) / (rdOhm + roOhm)",
        [
          {
            value: "rdOhm",
            message: "Remember channel-length modulation resistance ro sits in parallel with RD: Rout = RD || ro.",
          },
          {
            value: "rdOhm + roOhm",
            message: "Both RD and ro go from the drain to AC ground, so they combine in parallel rather than series.",
          },
          {
            value: "1 / (1 / rdOhm + 1 / roOhm + 1 / rLoadOhm)",
            message: "Rout is the amplifier's own output resistance without external load RL.",
          },
        ],
      ),
      num(
        "cs-av-unloaded",
        "Compute the signed unloaded voltage gain $A_{v,\\text{unloaded}}$ from gate to drain (with $R_L$ open).",
        "",
        [
          "Like the CE stage, the CS controlled current pulls downward out of the drain node.",
          "Av,unloaded = -gm · Rout = -gm · (RD || ro).",
          "Multiply minus {gmMs} mS (in siemens) by your Rout in ohms.",
        ],
        "$A_{v,\\text{unloaded}} = -g_m (R_D \\parallel r_o)$.",
        "-gmS * ((rdOhm * roOhm) / (rdOhm + roOhm))",
        [
          {
            value: "gmS * ((rdOhm * roOhm) / (rdOhm + roOhm))",
            message: "A common-source amplifier inverts polarity by 180°, so keep the minus sign.",
          },
          {
            value: "-gmS * rdOhm",
            message: "Include ro in parallel with RD when computing Rout = RD || ro.",
          },
          {
            value: "-gmS * (1 / (1 / rdOhm + 1 / roOhm + 1 / rLoadOhm))",
            message: "Compute the open-circuit gain first before attaching RL.",
          },
        ],
      ),
      num(
        "cs-av-loaded",
        "Now attach the load $R_L = {rLoadK}$ k$\\Omega$ at the drain. Compute the signed loaded voltage gain $A_{v,\\text{loaded}}$.",
        "",
        [
          "RL adds in parallel with Rout at the drain node.",
          "Av,loaded = -gm · (RD || ro || RL) = Av,unloaded · RL / (Rout + RL).",
          "Scale Av,unloaded by {rLoadK} kΩ divided by (Rout + {rLoadK} kΩ).",
        ],
        "$A_{v,\\text{loaded}} = -g_m (R_D \\parallel r_o \\parallel R_L)$.",
        "-gmS * (1 / (1 / rdOhm + 1 / roOhm + 1 / rLoadOhm))",
        [
          {
            value: "gmS * (1 / (1 / rdOhm + 1 / roOhm + 1 / rLoadOhm))",
            message: "Keep the negative sign for the 180° common-source inversion.",
          },
          {
            value: "-gmS * ((rdOhm * roOhm) / (rdOhm + roOhm))",
            message: "Attaching RL in parallel pulls the drain resistance and gain magnitude down.",
          },
          {
            value: "-gmS * ((rdOhm * rLoadOhm) / (rdOhm + rLoadOhm))",
            message: "Do not omit ro in parallel with RD and RL.",
          },
        ],
      ),
    ],
  };
}

// --- Lesson 4 problems ---

function ceLoadingChainProblem(): Problem {
  return {
    id: "ce-loading-chain",
    title: "Guided: CE input resistance, input divider, and overall gain",
    intro:
      "Track the signal all the way from a source $v_{\\mathrm{sig}}$ behind $R_{\\mathrm{sig}}$ through $R_{\\mathrm{in}}$, across the stage gain, and out to load $R_L$.",
    generate: (rng) => ({ ...pick(rng, CE_LOADING_SETS) }),
    schematic: (v) =>
      ssSchematic(
        {
          kind: "small-signal-pi",
          mode: "loading-model",
          gmLabel: `gm = ${v.gmMs} mS`,
          rInLabel: `Rbias ${v.rBiasK}k || rπ ${v.rPiK}k`,
          rOutLabel: `RC ${v.rcK}k || ro ${v.roK}k`,
          loadLabel: `RL = ${v.rLoadK} kΩ`,
          statusText: `Source: vsig = ${v.vSigMv} mV, Rsig = ${v.rSigK} kΩ`,
          highlight: "input",
        },
        `CE two-port loading model: Rsig = ${v.rSigK} kOhm, Rbias = ${v.rBiasK} kOhm, rpi = ${v.rPiK} kOhm, RL = ${v.rLoadK} kOhm`,
      ),
    steps: [
      num(
        "rin",
        "A common-emitter BJT stage has $r_\\pi = {rPiK}$ k$\\Omega$ and base bias equivalent resistance $R_{\\text{bias}} = {rBiasK}$ k$\\Omega$ to AC ground. What total input resistance $R_{\\mathrm{in}}$ does the source see?",
        "Ω",
        [
          "Both the bias network and the transistor base-emitter junction connect from the input node to AC ground.",
          "Rin = Rbias || rπ.",
          "Combine {rBiasK} kΩ and {rPiK} kΩ in parallel.",
        ],
        "Looking into the base node, $R_{\\text{bias}}$ and $r_\\pi$ sit in parallel to AC ground: $R_{\\mathrm{in}} = ({rBiasK}\\text{ k}\\Omega) \\parallel ({rPiK}\\text{ k}\\Omega)$.",
        "(rBiasOhm * rPiOhm) / (rBiasOhm + rPiOhm)",
        [
          {
            value: "rPiOhm",
            message: "The bias network Rbias provides a parallel AC path to ground alongside rπ, reducing Rin below rπ.",
          },
          {
            value: "rBiasOhm + rPiOhm",
            message: "Rbias and rπ share both the base node and AC ground, so they are in parallel rather than series.",
          },
          {
            value: "rBiasOhm",
            message: "Base current also enters rπ to the AC-grounded emitter, pulling Rin down to Rbias || rπ.",
          },
        ],
      ),
      num(
        "in-div",
        "A signal source has $v_{\\mathrm{sig}} = {vSigMv}$ mV behind series resistance $R_{\\mathrm{sig}} = {rSigK}$ k$\\Omega$ driving that $R_{\\mathrm{in}}$. What input divider fraction $v_{\\mathrm{in}} / v_{\\mathrm{sig}}$ reaches the base?",
        "",
        [
          "Rsig in series with Rin forms a plain two-resistor voltage divider.",
          "vin / vsig = Rin / (Rsig + Rin).",
          "Divide your Rin by the sum of {rSigK} kΩ (in ohms) and Rin.",
        ],
        "The source-to-input voltage divider passes $v_{\\mathrm{in}} / v_{\\mathrm{sig}} = R_{\\mathrm{in}} / (R_{\\mathrm{sig}} + R_{\\mathrm{in}})$.",
        "((rBiasOhm * rPiOhm) / (rBiasOhm + rPiOhm)) / (rSigOhm + (rBiasOhm * rPiOhm) / (rBiasOhm + rPiOhm))",
        [
          {
            value: "rSigOhm / (rSigOhm + (rBiasOhm * rPiOhm) / (rBiasOhm + rPiOhm))",
            message: "That is the fraction lost across Rsig. Put Rin in the numerator for the voltage reaching the base.",
          },
          {
            value: "rPiOhm / (rSigOhm + rPiOhm)",
            message: "Use the full parallel input resistance Rin = Rbias || rπ instead of rπ alone.",
          },
          {
            value: "((rBiasOhm * rPiOhm) / (rBiasOhm + rPiOhm)) / rSigOhm",
            message: "Divide Rin by the total series sum (Rsig + Rin), not by Rsig alone.",
          },
        ],
      ),
      num(
        "av-overall",
        "Given $g_m = {gmMs}$ mS, $R_C = {rcK}$ k$\\Omega$, $r_o = {roK}$ k$\\Omega$, and load $R_L = {rLoadK}$ k$\\Omega$, compute the signed overall voltage gain $A_{v,\\text{overall}} = v_{\\mathrm{out}} / v_{\\mathrm{sig}}$.",
        "",
        [
          "Multiply the input divider fraction by the loaded stage voltage gain from base to collector.",
          "Av,overall = [Rin / (Rsig + Rin)] · [-gm · (RC || ro || RL)].",
          "Combine {rcK} kΩ, {roK} kΩ, and {rLoadK} kΩ in parallel, multiply by minus {gmMs} mS, then multiply by your input divider.",
        ],
        "$A_{v,\\text{overall}} = \\frac{R_{\\mathrm{in}}}{R_{\\mathrm{sig}} + R_{\\mathrm{in}}} \\cdot \\left[-g_m (R_C \\parallel r_o \\parallel R_L)\\right]$.",
        "(((rBiasOhm * rPiOhm) / (rBiasOhm + rPiOhm)) / (rSigOhm + (rBiasOhm * rPiOhm) / (rBiasOhm + rPiOhm))) * (-gmS * (1 / (1 / rcOhm + 1 / roOhm + 1 / rLoadOhm)))",
        [
          {
            value: "-gmS * (1 / (1 / rcOhm + 1 / roOhm + 1 / rLoadOhm))",
            message: "That is Av,loaded (vout / vin). Multiply by the input divider Rin / (Rsig + Rin) to get vout / vsig.",
          },
          {
            value: "-gmS * ((rcOhm * roOhm) / (rcOhm + roOhm))",
            message: "That unloaded gain omits both the input divider with Rsig and output loading from RL.",
          },
          {
            value: "(((rBiasOhm * rPiOhm) / (rBiasOhm + rPiOhm)) / (rSigOhm + (rBiasOhm * rPiOhm) / (rBiasOhm + rPiOhm))) * (gmS * (1 / (1 / rcOhm + 1 / roOhm + 1 / rLoadOhm)))",
            message: "Keep the negative sign because the CE stage inverts the signal.",
          },
        ],
      ),
      num(
        "vout",
        "With source amplitude $v_{\\mathrm{sig}} = {vSigMv}$ mV, what signed output voltage $V_{\\mathrm{out}}$ appears across load $R_L$?",
        "V",
        [
          "The overall gain already accounts for both input and output loading from vsig to Vout.",
          "Vout = Av,overall · vsig.",
          "Multiply your signed overall gain by {vSigMv} mV converted to volts.",
        ],
        "$V_{\\mathrm{out}} = A_{v,\\text{overall}} \\cdot ({vSigMv}\\times 10^{-3}\\text{ V})$.",
        "((((rBiasOhm * rPiOhm) / (rBiasOhm + rPiOhm)) / (rSigOhm + (rBiasOhm * rPiOhm) / (rBiasOhm + rPiOhm))) * (-gmS * (1 / (1 / rcOhm + 1 / roOhm + 1 / rLoadOhm)))) * vSigV",
        [
          {
            value: "(-gmS * (1 / (1 / rcOhm + 1 / roOhm + 1 / rLoadOhm))) * vSigV",
            message: "Scale vsig by the overall gain Av,overall (with the input divider), not Av,loaded alone.",
          },
          {
            value: "((((rBiasOhm * rPiOhm) / (rBiasOhm + rPiOhm)) / (rSigOhm + (rBiasOhm * rPiOhm) / (rBiasOhm + rPiOhm))) * (gmS * (1 / (1 / rcOhm + 1 / roOhm + 1 / rLoadOhm)))) * vSigV",
            message: "With positive vsig and an inverting CE stage, Vout is negative.",
          },
          {
            value: "(-gmS * ((rcOhm * roOhm) / (rcOhm + roOhm))) * vSigV",
            message: "Remember to include both source loading and RL output loading before multiplying by vsig.",
          },
        ],
      ),
    ],
  };
}

function csLoadingAdvantageProblem(): Problem {
  return {
    id: "cs-loading-advantage",
    title: "Your turn: MOSFET gate input resistance and loading loss",
    intro:
      "See how a high gate-bias resistor $R_G$ preserves a high-impedance sensor's voltage before the CS gain and load divider act.",
    generate: (rng) => ({ ...pick(rng, CS_LOADING_SETS) }),
    schematic: (v) =>
      ssSchematic(
        {
          kind: "small-signal-pi",
          mode: "loading-model",
          gmLabel: `gm = ${v.gmMs} mS`,
          rInLabel: `RG = ${v.rGateK} kΩ`,
          rOutLabel: `RD ${v.rdK}k || ro ${v.roK}k`,
          loadLabel: `RL = ${v.rLoadK} kΩ`,
          statusText: `Sensor: vsig = ${v.vSigMv} mV, Rsig = ${v.rSigK} kΩ`,
          highlight: "load",
        },
        `CS two-port loading model: Rsig = ${v.rSigK} kOhm, RG = ${v.rGateK} kOhm, RD = ${v.rdK} kOhm, ro = ${v.roK} kOhm, RL = ${v.rLoadK} kOhm`,
      ),
    steps: [
      num(
        "rin",
        "A common-source MOSFET stage uses gate-bias resistor $R_G = {rGateK}$ k$\\Omega$ to AC ground ($r_\\pi = \\infty$). What is its input resistance $R_{\\mathrm{in}}$?",
        "Ω",
        [
          "Because the insulated gate acts like an open circuit, all input signal current flows solely into RG.",
          "Rin = RG || ∞ = RG.",
          "Enter the resistance of the gate-bias resistor wired from the gate node to AC ground (in ohms or kΩ).",
        ],
        "With $r_\\pi = \\infty$, the gate draws zero current, so $R_{\\mathrm{in}} = R_G = {rGateK}\\text{ k}\\Omega$.",
        "rGateOhm",
        [
          {
            value: "rGateOhm + rSigOhm",
            message: "Rsig belongs to the signal source; looking into the amplifier gate terminals sees only RG.",
          },
          {
            value: "(rGateOhm * rdOhm) / (rGateOhm + rdOhm)",
            message: "Drain resistor RD sits on the output side and is isolated from the gate input.",
          },
          {
            value: "rSigOhm",
            message: "Input resistance Rin is measured looking into the amplifier, not back into Rsig.",
          },
        ],
      ),
      num(
        "in-div",
        "A high-impedance sensor ($v_{\\mathrm{sig}} = {vSigMv}$ mV, $R_{\\mathrm{sig}} = {rSigK}$ k$\\Omega$) drives that $R_{\\mathrm{in}} = {rGateK}$ k$\\Omega$. What fraction $v_{\\mathrm{in}} / v_{\\mathrm{sig}}$ reaches the gate?",
        "",
        [
          "Rsig and Rin form the input voltage divider.",
          "vin / vsig = RG / (Rsig + RG).",
          "Divide {rGateK} kΩ by ({rSigK} + {rGateK}) kΩ.",
        ],
        "Input voltage divider gives $v_{\\mathrm{in}} / v_{\\mathrm{sig}} = {rGateK} / ({rSigK} + {rGateK})$.",
        "rGateOhm / (rSigOhm + rGateOhm)",
        [
          {
            value: "rSigOhm / (rSigOhm + rGateOhm)",
            message: "That is the fraction dropped across Rsig; put RG in the numerator for the gate voltage.",
          },
          {
            value: "rGateOhm / rSigOhm",
            message: "Divide RG by the total series resistance (Rsig + RG), not by Rsig alone.",
          },
          {
            value: "1",
            message: "While RG is larger than Rsig, a finite bias resistor still creates a small voltage drop across Rsig.",
          },
        ],
      ),
      num(
        "av-overall",
        "Given $g_m = {gmMs}$ mS, $R_D = {rdK}$ k$\\Omega$, $r_o = {roK}$ k$\\Omega$, and load $R_L = {rLoadK}$ k$\\Omega$, compute the signed overall voltage gain $A_{v,\\text{overall}} = v_{\\mathrm{out}} / v_{\\mathrm{sig}}$.",
        "",
        [
          "Multiply the input divider by the loaded drain-side voltage gain.",
          "Av,overall = [RG / (Rsig + RG)] · [-gm · (RD || ro || RL)].",
          "Combine {rdK} kΩ, {roK} kΩ, and {rLoadK} kΩ in parallel, multiply by minus {gmMs} mS, then scale by your input divider.",
        ],
        "$A_{v,\\text{overall}} = \\frac{R_G}{R_{\\mathrm{sig}} + R_G} \\cdot \\left[-g_m (R_D \\parallel r_o \\parallel R_L)\\right]$.",
        "(rGateOhm / (rSigOhm + rGateOhm)) * (-gmS * (1 / (1 / rdOhm + 1 / roOhm + 1 / rLoadOhm)))",
        [
          {
            value: "-gmS * (1 / (1 / rdOhm + 1 / roOhm + 1 / rLoadOhm))",
            message: "Remember to multiply the loaded gain by the input divider RG / (Rsig + RG).",
          },
          {
            value: "(rGateOhm / (rSigOhm + rGateOhm)) * (gmS * (1 / (1 / rdOhm + 1 / roOhm + 1 / rLoadOhm)))",
            message: "Keep the negative sign for the 180° common-source inversion.",
          },
          {
            value: "(rGateOhm / (rSigOhm + rGateOhm)) * (-gmS * ((rdOhm * roOhm) / (rdOhm + roOhm)))",
            message: "Include output loading from RL in parallel with RD || ro.",
          },
        ],
      ),
      num(
        "vout",
        "With sensor amplitude $v_{\\mathrm{sig}} = {vSigMv}$ mV, what signed output voltage $V_{\\mathrm{out}}$ appears across $R_L$?",
        "V",
        [
          "Apply the overall source-to-load gain directly to the raw sensor voltage vsig.",
          "Vout = Av,overall · vsig.",
          "Multiply your signed overall gain by {vSigMv} mV converted to volts.",
        ],
        "$V_{\\mathrm{out}} = A_{v,\\text{overall}} \\cdot ({vSigMv}\\times 10^{-3}\\text{ V})$.",
        "(rGateOhm / (rSigOhm + rGateOhm)) * (-gmS * (1 / (1 / rdOhm + 1 / roOhm + 1 / rLoadOhm))) * vSigV",
        [
          {
            value: "(-gmS * (1 / (1 / rdOhm + 1 / roOhm + 1 / rLoadOhm))) * vSigV",
            message: "Include the input divider factor before multiplying by vsig.",
          },
          {
            value: "(rGateOhm / (rSigOhm + rGateOhm)) * (gmS * (1 / (1 / rdOhm + 1 / roOhm + 1 / rLoadOhm))) * vSigV",
            message: "Because the CS stage inverts, positive vsig drives Vout negative.",
          },
          {
            value: "(rGateOhm / (rSigOhm + rGateOhm)) * (-gmS * ((rdOhm * roOhm) / (rdOhm + roOhm))) * vSigV",
            message: "Account for RL loading at the drain before multiplying by vsig.",
          },
        ],
      ),
    ],
  };
}

// --- Lesson 5 (Boss) problems ---

function bossStage1ParamsProblem(): Problem {
  return {
    id: "boss-stage1-params",
    title: "Boss part 1: Stage 1 BJT hybrid-π and two-port parameters",
    intro:
      "Characterize Stage 1 (a BJT common-emitter stage biased at $I_{C1} = {ic1Ma}$ mA, $\\beta_1 = {beta1}$, $V_{A1} = {va1V}$ V, $R_{\\text{bias1}} = {rBias1K}$ k$\\Omega$, $R_{C1} = {rc1K}$ k$\\Omega$, with $V_T = 25.85\\text{ mV}$) before wiring it into Stage 2.",
    generate: (rng) => ({ ...pick(rng, BOSS_STAGE1_SETS) }),
    schematic: (v) =>
      ssSchematic(
        {
          kind: "small-signal-pi",
          mode: "two-stage",
          gmLabel: "gm1 = ?",
          rInLabel: "Rin1 = ?",
          rOutLabel: "Rout1 = ?",
          loadLabel: "Stage 2",
          statusText: `Stage 1 CE: IC1 = ${v.ic1Ma} mA, β1 = ${v.beta1}, VA1 = ${v.va1V} V`,
          highlight: "gm",
        },
        `Boss Stage 1 CE extraction: IC1 = ${v.ic1Ma} mA, beta1 = ${v.beta1}, VA1 = ${v.va1V} V, Rbias1 = ${v.rBias1K} kOhm, RC1 = ${v.rc1K} kOhm`,
      ),
    steps: [
      num(
        "gm1",
        "Compute Stage 1 BJT transconductance $g_{m1}$ at $I_{C1} = {ic1Ma}$ mA and $300\\text{ K}$ ($V_T = 25.85\\text{ mV}$).",
        "S",
        [
          "Use the forward-active BJT transconductance formula.",
          "gm1 = IC1 / VT.",
          "Convert {ic1Ma} mA to amps and divide by thermal voltage VT.",
        ],
        "$g_{m1} = I_{C1} / V_T = ({ic1Ma}\\text{ mA}) / (25.85\\text{ mV})$.",
        "ic1A / vtV",
        [
          {
            value: "vtV / ic1A",
            message: "Flip the fraction: transconductance is IC1 / VT in siemens, not VT / IC1 in ohms.",
          },
          {
            value: "2 * ic1A / vtV",
            message: "Do not add a MOSFET factor of 2 for a BJT: gm1 = IC1 / VT.",
          },
          {
            value: "ic1A / (beta1 * vtV)",
            message: "Dividing by β1 produces 1 / rπ1 rather than gm1.",
          },
        ],
      ),
      num(
        "rpi1",
        "Using $\\beta_1 = {beta1}$ and your $g_{m1}$, compute Stage 1 base-emitter resistance $r_{\\pi 1}$.",
        "Ω",
        [
          "Relate base current to base-emitter voltage using current gain β1.",
          "rπ1 = β1 / gm1.",
          "Divide {beta1} by your gm1 in siemens.",
        ],
        "$r_{\\pi 1} = \\beta_1 / g_{m1}$.",
        "beta1 / (ic1A / vtV)",
        [
          {
            value: "(ic1A / vtV) / beta1",
            message: "That is input conductance gm1 / β1. Invert it for rπ1 = β1 / gm1.",
          },
          {
            value: "vtV / ic1A",
            message: "Multiply 1 / gm1 by β1 to obtain rπ1.",
          },
          {
            value: "va1V / ic1A",
            message: "VA1 / IC1 is the Early output resistance ro1, not the input resistance rπ1.",
          },
        ],
      ),
      num(
        "rin1",
        "Stage 1 has base bias equivalent resistance $R_{\\text{bias1}} = {rBias1K}$ k$\\Omega$ to AC ground. What is Stage 1's total input resistance $R_{\\mathrm{in1}}$?",
        "Ω",
        [
          "Rbias1 and rπ1 share the base node and AC ground.",
          "Rin1 = Rbias1 || rπ1.",
          "Compute the parallel combination of {rBias1K} kΩ and your rπ1.",
        ],
        "$R_{\\mathrm{in1}} = R_{\\text{bias1}} \\parallel r_{\\pi 1}$.",
        "(rBias1Ohm * (beta1 / (ic1A / vtV))) / (rBias1Ohm + (beta1 / (ic1A / vtV)))",
        [
          {
            value: "beta1 / (ic1A / vtV)",
            message: "Include Rbias1 in parallel with rπ1 to get total stage input resistance Rin1.",
          },
          {
            value: "rBias1Ohm + (beta1 / (ic1A / vtV))",
            message: "Rbias1 and rπ1 are in parallel from base to AC ground, not in series.",
          },
          {
            value: "rBias1Ohm",
            message: "Base current through rπ1 lowers Rin1 below Rbias1 alone.",
          },
        ],
      ),
      num(
        "rout1",
        "With Early voltage $V_{A1} = {va1V}$ V and collector resistor $R_{C1} = {rc1K}$ k$\\Omega$, what is Stage 1's output resistance $R_{\\mathrm{out1}}$?",
        "Ω",
        [
          "First find Early resistance ro1 = VA1 / IC1, then look back into the collector with vin = 0.",
          "Rout1 = RC1 || ro1.",
          "Divide {va1V} V by {ic1Ma} mA (in amps) to get ro1, then combine in parallel with {rc1K} kΩ.",
        ],
        "$r_{o1} = {va1V} / ({ic1Ma}\\times 10^{-3})$ $\\Omega$, so $R_{\\mathrm{out1}} = R_{C1} \\parallel r_{o1}$.",
        "(rc1Ohm * (va1V / ic1A)) / (rc1Ohm + (va1V / ic1A))",
        [
          {
            value: "rc1Ohm",
            message: "Include Early output resistance ro1 = VA1 / IC1 in parallel with RC1.",
          },
          {
            value: "va1V / ic1A",
            message: "That is ro1 alone; RC1 sits in parallel with ro1 from collector to AC ground.",
          },
          {
            value: "rc1Ohm + (va1V / ic1A)",
            message: "Combine RC1 and ro1 in parallel, not in series.",
          },
        ],
      ),
      num(
        "av1-open",
        "Compute Stage 1's signed open-circuit (unloaded) voltage gain $A_{v1,\\text{open}}$. Keep the negative sign.",
        "",
        [
          "Multiply minus gm1 by Stage 1's open-circuit output resistance.",
          "Av1,open = -gm1 · Rout1.",
          "Multiply minus gm1 (in siemens) by your Rout1 (in ohms).",
        ],
        "$A_{v1,\\text{open}} = -g_{m1} R_{\\mathrm{out1}}$.",
        "-(ic1A / vtV) * ((rc1Ohm * (va1V / ic1A)) / (rc1Ohm + (va1V / ic1A)))",
        [
          {
            value: "(ic1A / vtV) * ((rc1Ohm * (va1V / ic1A)) / (rc1Ohm + (va1V / ic1A)))",
            message: "Stage 1 is an inverting CE stage, so Av1,open must be negative.",
          },
          {
            value: "-(ic1A / vtV) * rc1Ohm",
            message: "Use Rout1 = RC1 || ro1 rather than RC1 alone.",
          },
          {
            value: "-(ic1A / vtV) * (va1V / ic1A)",
            message: "Use Rout1 = RC1 || ro1 rather than ro1 alone.",
          },
        ],
      ),
    ],
  };
}

function bossCascadeLoadingProblem(): Problem {
  return {
    id: "boss-cascade-loading",
    title: "Boss part 2: Stage 2 MOSFET parameters and cascade loading budget",
    intro:
      "Stage 1 ($R_{\\mathrm{in1}} = {rIn1K}$ k$\\Omega$, $R_{\\mathrm{out1}} = {rOut1K}$ k$\\Omega$, $A_{v1,\\text{open}} = {av1Open}$) is driven by $R_{\\mathrm{sig}} = {rSigK}$ k$\\Omega$ and feeds Stage 2 (MOSFET CS: $I_{D2} = {id2Ma}$ mA, $V_{\\mathrm{ov2}} = {vov2V}$ V, $\\lambda_2 = {lambda2PerV}$ V$^{-1}$, $R_{G2} = {rGate2K}$ k$\\Omega$, $R_{D2} = {rd2K}$ k$\\Omega$) driving final load $R_L = {rLoadK}$ k$\\Omega$.",
    generate: (rng) => ({ ...pick(rng, BOSS_CASCADE_SETS) }),
    schematic: (v) =>
      ssSchematic(
        {
          kind: "small-signal-pi",
          mode: "two-stage",
          gmLabel: `Av1=${v.av1Open}, gm2=?`,
          rInLabel: `${v.rSigK}k → ${v.rIn1K}k`,
          rOutLabel: `${v.rOut1K}k → ${v.rGate2K}k`,
          loadLabel: `RL = ${v.rLoadK} kΩ`,
          statusText: `Cascade: Rsig=${v.rSigK}k, RG2=${v.rGate2K}k, RL=${v.rLoadK}k`,
          highlight: "load",
        },
        `Two-stage cascade loading budget: Stage 1 (Rin1=${v.rIn1K}k, Rout1=${v.rOut1K}k, Av1=${v.av1Open}) into Stage 2 MOSFET driving RL=${v.rLoadK}k`,
      ),
    steps: [
      num(
        "gm2",
        "First find Stage 2 MOSFET transconductance $g_{m2}$ at $I_{D2} = {id2Ma}$ mA and $V_{\\mathrm{ov2}} = {vov2V}$ V.",
        "S",
        [
          "Apply the saturation MOSFET transconductance formula.",
          "gm2 = 2 ID2 / Vov2.",
          "Double {id2Ma} mA (in amps) and divide by {vov2V} V.",
        ],
        "$g_{m2} = 2 I_{D2} / V_{\\mathrm{ov2}}$.",
        "2 * id2A / vov2V",
        [
          {
            value: "id2A / vov2V",
            message: "Include the factor of 2 in MOSFET transconductance: gm2 = 2 ID2 / Vov2.",
          },
          {
            value: "vov2V / (2 * id2A)",
            message: "Invert the fraction to get siemens: gm2 = 2 ID2 / Vov2.",
          },
          {
            value: "2 * id2A * vov2V",
            message: "Divide 2 ID2 by Vov2 rather than multiplying.",
          },
        ],
      ),
      num(
        "rout2",
        "With $\\lambda_2 = {lambda2PerV}$ V$^{-1}$ and $R_{D2} = {rd2K}$ k$\\Omega$, compute Stage 2's output resistance $R_{\\mathrm{out2}}$ (before $R_L$).",
        "Ω",
        [
          "First find ro2 = 1 / (λ2 · ID2), then combine in parallel with RD2.",
          "Rout2 = RD2 || ro2.",
          "Compute 1 / ({lambda2PerV} × {id2Ma} mA in amps) and put it in parallel with {rd2K} kΩ.",
        ],
        "$r_{o2} = 1 / (\\lambda_2 I_{D2})$ and $R_{\\mathrm{out2}} = R_{D2} \\parallel r_{o2}$.",
        "(rd2Ohm * (1 / (lambda2PerV * id2A))) / (rd2Ohm + (1 / (lambda2PerV * id2A)))",
        [
          {
            value: "rd2Ohm",
            message: "Include channel-length modulation resistance ro2 = 1 / (λ2 ID2) in parallel with RD2.",
          },
          {
            value: "1 / (lambda2PerV * id2A)",
            message: "That is ro2 alone; RD2 sits in parallel with ro2 at the drain.",
          },
          {
            value: "rd2Ohm + (1 / (lambda2PerV * id2A))",
            message: "RD2 and ro2 both run to AC ground, so combine them in parallel.",
          },
        ],
      ),
      num(
        "av2-open",
        "Compute Stage 2's signed open-circuit voltage gain $A_{v2,\\text{open}}$. Keep the negative sign.",
        "",
        [
          "A common-source stage has the same inverting gain sign as a common-emitter stage.",
          "Av2,open = -gm2 · Rout2.",
          "Multiply minus gm2 (in siemens) by your Rout2 (in ohms).",
        ],
        "$A_{v2,\\text{open}} = -g_{m2} R_{\\mathrm{out2}}$.",
        "-(2 * id2A / vov2V) * ((rd2Ohm * (1 / (lambda2PerV * id2A))) / (rd2Ohm + (1 / (lambda2PerV * id2A))))",
        [
          {
            value: "(2 * id2A / vov2V) * ((rd2Ohm * (1 / (lambda2PerV * id2A))) / (rd2Ohm + (1 / (lambda2PerV * id2A))))",
            message: "Keep the negative sign for the 180° common-source inversion.",
          },
          {
            value: "-(2 * id2A / vov2V) * rd2Ohm",
            message: "Use Rout2 = RD2 || ro2 rather than RD2 alone.",
          },
          {
            value: "-(2 * id2A / vov2V) * (1 / (lambda2PerV * id2A))",
            message: "Use Rout2 = RD2 || ro2 rather than ro2 alone.",
          },
        ],
      ),
      num(
        "input-div",
        "Compute the input voltage divider factor $R_{\\mathrm{in1}} / (R_{\\mathrm{sig}} + R_{\\mathrm{in1}})$ between $R_{\\mathrm{sig}} = {rSigK}$ k$\\Omega$ and $R_{\\mathrm{in1}} = {rIn1K}$ k$\\Omega$.",
        "",
        [
          "Only the fraction across Rin1 enters Stage 1.",
          "inputDivider = Rin1 / (Rsig + Rin1).",
          "Divide {rIn1K} kΩ by ({rSigK} + {rIn1K}) kΩ.",
        ],
        "Input divider $= {rIn1K} / ({rSigK} + {rIn1K})$.",
        "rIn1Ohm / (rSigOhm + rIn1Ohm)",
        [
          {
            value: "rSigOhm / (rSigOhm + rIn1Ohm)",
            message: "That is the fraction dropped across Rsig; put Rin1 in the numerator.",
          },
          {
            value: "rIn1Ohm / rSigOhm",
            message: "The divider denominator is the series sum (Rsig + Rin1).",
          },
          {
            value: "1",
            message: "Finite source resistance Rsig drops part of the signal before Stage 1.",
          },
        ],
      ),
      num(
        "interstage-div",
        "Compute the interstage loading factor $R_{\\mathrm{in2}} / (R_{\\mathrm{out1}} + R_{\\mathrm{in2}})$ where Stage 2 input resistance is $R_{\\mathrm{in2}} = R_{G2} = {rGate2K}$ k$\\Omega$ and $R_{\\mathrm{out1}} = {rOut1K}$ k$\\Omega$.",
        "",
        [
          "Stage 1's output port drives Stage 2's input port as a voltage divider.",
          "interstageLoading = Rin2 / (Rout1 + Rin2).",
          "Divide {rGate2K} kΩ by ({rOut1K} + {rGate2K}) kΩ.",
        ],
        "Interstage loading $= {rGate2K} / ({rOut1K} + {rGate2K})$.",
        "rGate2Ohm / (rOut1Ohm + rGate2Ohm)",
        [
          {
            value: "rOut1Ohm / (rOut1Ohm + rGate2Ohm)",
            message: "Put the receiving Stage 2 input resistance RG2 in the numerator.",
          },
          {
            value: "rGate2Ohm / rOut1Ohm",
            message: "Include the sum (Rout1 + Rin2) in the denominator.",
          },
          {
            value: "1",
            message: "Even with a MOSFET gate, finite bias resistor RG2 forms a divider with Rout1.",
          },
        ],
      ),
      num(
        "output-div",
        "Compute the output loading factor $R_L / (R_{\\mathrm{out2}} + R_L)$ for final load $R_L = {rLoadK}$ k$\\Omega$.",
        "",
        [
          "Stage 2's output resistance and final load RL form the final voltage divider.",
          "outputLoading = RL / (Rout2 + RL).",
          "Divide {rLoadK} kΩ by (Rout2 + {rLoadK} kΩ).",
        ],
        "Output loading $= {rLoadK}\\text{ k}\\Omega / (R_{\\mathrm{out2}} + {rLoadK}\\text{ k}\\Omega)$.",
        "rLoadOhm / (((rd2Ohm * (1 / (lambda2PerV * id2A))) / (rd2Ohm + (1 / (lambda2PerV * id2A)))) + rLoadOhm)",
        [
          {
            value: "((rd2Ohm * (1 / (lambda2PerV * id2A))) / (rd2Ohm + (1 / (lambda2PerV * id2A)))) / (((rd2Ohm * (1 / (lambda2PerV * id2A))) / (rd2Ohm + (1 / (lambda2PerV * id2A)))) + rLoadOhm)",
            message: "Put the load RL in the numerator for the output voltage divider.",
          },
          {
            value: "rLoadOhm / (rd2Ohm + rLoadOhm)",
            message: "Use Rout2 = RD2 || ro2 in the denominator rather than RD2 alone.",
          },
          {
            value: "1",
            message: "Finite RL loads Stage 2's output resistance Rout2.",
          },
        ],
      ),
      num(
        "total-gain",
        "Multiply all five pieces ($\\text{inputDivider} \\cdot A_{v1,\\text{open}} \\cdot \\text{interstageLoading} \\cdot A_{v2,\\text{open}} \\cdot \\text{outputLoading}$) to find the total cascade gain $A_{v,\\text{total}} = v_{\\mathrm{out}} / v_{\\mathrm{sig}}$.",
        "",
        [
          "Chain every divider and open-circuit stage gain together; pay careful attention to the two minus signs.",
          "Av,total = inputDivider · Av1,open · interstageLoading · Av2,open · outputLoading.",
          "Multiply your three loading factors with {av1Open} and your signed Av2,open from earlier.",
        ],
        "Two inverting stages flip polarity twice ($180^\\circ + 180^\\circ = 360^\\circ$), yielding a positive total cascade gain $A_{v,\\text{total}}$.",
        "(rIn1Ohm / (rSigOhm + rIn1Ohm)) * av1Open * (rGate2Ohm / (rOut1Ohm + rGate2Ohm)) * (-(2 * id2A / vov2V) * ((rd2Ohm * (1 / (lambda2PerV * id2A))) / (rd2Ohm + (1 / (lambda2PerV * id2A))))) * (rLoadOhm / (((rd2Ohm * (1 / (lambda2PerV * id2A))) / (rd2Ohm + (1 / (lambda2PerV * id2A)))) + rLoadOhm))",
        [
          {
            value: "-(rIn1Ohm / (rSigOhm + rIn1Ohm)) * av1Open * (rGate2Ohm / (rOut1Ohm + rGate2Ohm)) * (-(2 * id2A / vov2V) * ((rd2Ohm * (1 / (lambda2PerV * id2A))) / (rd2Ohm + (1 / (lambda2PerV * id2A))))) * (rLoadOhm / (((rd2Ohm * (1 / (lambda2PerV * id2A))) / (rd2Ohm + (1 / (lambda2PerV * id2A)))) + rLoadOhm))",
            message: "Two inverting stages cancel their 180° flips ((-1)·(-1) = +1), so the total cascade gain is positive.",
          },
          {
            value: "av1Open * (-(2 * id2A / vov2V) * ((rd2Ohm * (1 / (lambda2PerV * id2A))) / (rd2Ohm + (1 / (lambda2PerV * id2A)))))",
            message: "Include all three loading divider losses (input, interstage, and output) instead of multiplying open-circuit gains alone.",
          },
          {
            value: "(rIn1Ohm / (rSigOhm + rIn1Ohm)) * av1Open * (-(2 * id2A / vov2V) * ((rd2Ohm * (1 / (lambda2PerV * id2A))) / (rd2Ohm + (1 / (lambda2PerV * id2A))))) * (rLoadOhm / (((rd2Ohm * (1 / (lambda2PerV * id2A))) / (rd2Ohm + (1 / (lambda2PerV * id2A)))) + rLoadOhm))",
            message: "Include the interstage loading factor between Rout1 and Rin2 alongside the input and output dividers.",
          },
        ],
      ),
    ],
  };
}
