import { formatQty } from "../../lib/format";
import type { Rng } from "../../lib/rng";
import type { MosfetArtName } from "../../ui/mosfet-art";
import type { MosfetCircuitSpec } from "../../ui/schematics/mosfet-circuit-schematic";
import type { ArtName, Chapter, ChoiceStep, NumStep, Problem, SchematicSpec } from "../types";

export type { MosfetArtName, MosfetCircuitSpec };

export const MOSFETS_FOOTER =
  "Voltage Academy is a practice companion to your college coursework, not a replacement for it.";

/** Extra XP when the boss lesson is cleared without opening the solution on every step. */
export const MOSFETS_BOSS_BONUS = 48;

function mosfetArt(name: MosfetArtName): ArtName {
  return name;
}

function mosfetSchematic(spec: MosfetCircuitSpec): SchematicSpec {
  return {
    kind: "mosfet-circuit",
    volts: 0,
    resistors: [],
    mosfetCircuit: spec,
    note: spec.statusText,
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

// --- Curated parameter sets (verified for clean values, zero hint leaks, and zero mistake collisions) ---

export const REGION_SAT_SETS = [
  { vthV: 1.5, vgsV: 3.5, vdsV: 5, knMa: 4, knA: 0.004 },
  { vthV: 1.2, vgsV: 4.2, vdsV: 6, knMa: 2, knA: 0.002 },
  { vthV: 2, vgsV: 5, vdsV: 7, knMa: 6, knA: 0.006 },
  { vthV: 1, vgsV: 3.5, vdsV: 4, knMa: 8, knA: 0.008 },
  { vthV: 1.8, vgsV: 5.8, vdsV: 8, knMa: 5, knA: 0.005 },
  { vthV: 2.5, vgsV: 6.5, vdsV: 9, knMa: 3, knA: 0.003 },
] as const;

export const REGION_TRIODE_SETS = [
  { vthV: 1.5, vgsV: 6.5, vdsV: 0.4, knMa: 4, knA: 0.004 },
  { vthV: 1, vgsV: 5, vdsV: 0.5, knMa: 10, knA: 0.01 },
  { vthV: 1.8, vgsV: 4.3, vdsV: 0.2, knMa: 10, knA: 0.01 },
  { vthV: 1.2, vgsV: 5.2, vdsV: 0.6, knMa: 2.5, knA: 0.0025 },
  { vthV: 1.5, vgsV: 4, vdsV: 0.3, knMa: 5, knA: 0.005 },
  { vthV: 2, vgsV: 7, vdsV: 0.6, knMa: 10, knA: 0.01 },
] as const;

export const BIAS_SAT_SETS = [
  { vddV: 12, vgsV: 3.5, vthV: 1.5, knMa: 4, knA: 0.004, rdK: 0.5, rdOhm: 500 },
  { vddV: 10, vgsV: 4, vthV: 1, knMa: 1, knA: 0.001, rdK: 1, rdOhm: 1000 },
  { vddV: 15, vgsV: 4.5, vthV: 1.5, knMa: 2, knA: 0.002, rdK: 1, rdOhm: 1000 },
  { vddV: 9, vgsV: 3.2, vthV: 1.2, knMa: 2, knA: 0.002, rdK: 1.2, rdOhm: 1200 },
  { vddV: 12, vgsV: 4.8, vthV: 1.8, knMa: 2, knA: 0.002, rdK: 0.7, rdOhm: 700 },
  { vddV: 14, vgsV: 5, vthV: 1, knMa: 1, knA: 0.001, rdK: 1, rdOhm: 1000 },
] as const;

export const BIAS_TRIODE_SETS = [
  { vddV: 6, vgsV: 4, vthV: 1, knMa: 2, knA: 0.002, rdK: 1, rdOhm: 1000 },
  { vddV: 8, vgsV: 5.5, vthV: 1.5, knMa: 2, knA: 0.002, rdK: 1, rdOhm: 1000 },
  { vddV: 6, vgsV: 4.2, vthV: 1.2, knMa: 4, knA: 0.004, rdK: 0.5, rdOhm: 500 },
  { vddV: 14, vgsV: 5, vthV: 1, knMa: 2, knA: 0.002, rdK: 1, rdOhm: 1000 },
  { vddV: 10, vgsV: 4.5, vthV: 1.5, knMa: 4, knA: 0.004, rdK: 0.5, rdOhm: 500 },
  { vddV: 10, vgsV: 4.5, vthV: 1.5, knMa: 2, knA: 0.002, rdK: 1, rdOhm: 1000 },
] as const;

export const LOWSIDE_LOSS_SETS = [
  { vddV: 12, rLoadOhm: 3.8, rdsOnMOhm: 200, rdsOnOhm: 0.2 },
  { vddV: 24, rLoadOhm: 5.8, rdsOnMOhm: 200, rdsOnOhm: 0.2 },
  { vddV: 12, rLoadOhm: 2.3, rdsOnMOhm: 100, rdsOnOhm: 0.1 },
  { vddV: 15, rLoadOhm: 4.85, rdsOnMOhm: 150, rdsOnOhm: 0.15 },
  { vddV: 18, rLoadOhm: 2.9, rdsOnMOhm: 100, rdsOnOhm: 0.1 },
  { vddV: 20, rLoadOhm: 3.9, rdsOnMOhm: 100, rdsOnOhm: 0.1 },
] as const;

export const LOWSIDE_EFF_SETS = [
  { vddV: 12, rLoadOhm: 1.9, rdsOnMOhm: 100, rdsOnOhm: 0.1 },
  { vddV: 24, rLoadOhm: 7.44, rdsOnMOhm: 560, rdsOnOhm: 0.56 },
  { vddV: 20, rLoadOhm: 4.8, rdsOnMOhm: 200, rdsOnOhm: 0.2 },
  { vddV: 15, rLoadOhm: 2.82, rdsOnMOhm: 180, rdsOnOhm: 0.18 },
  { vddV: 18, rLoadOhm: 8.82, rdsOnMOhm: 180, rdsOnOhm: 0.18 },
  { vddV: 25, rLoadOhm: 4.6, rdsOnMOhm: 400, rdsOnOhm: 0.4 },
] as const;

export const CMOS_LOW_SETS = [
  { vddV: 5, vinV: 0.2, vtnV: 0.8, vtpMagV: 0.9 },
  { vddV: 3.3, vinV: 0.15, vtnV: 0.65, vtpMagV: 0.7 },
  { vddV: 5, vinV: 0.3, vtnV: 1, vtpMagV: 1.1 },
  { vddV: 3.3, vinV: 0.2, vtnV: 0.7, vtpMagV: 0.75 },
  { vddV: 2.5, vinV: 0.1, vtnV: 0.55, vtpMagV: 0.6 },
  { vddV: 1.8, vinV: 0.1, vtnV: 0.45, vtpMagV: 0.5 },
] as const;

export const CMOS_HIGH_SETS = [
  { vddV: 5, vinV: 4.8, vtnV: 0.8, vtpMagV: 0.9 },
  { vddV: 3.3, vinV: 3.1, vtnV: 0.6, vtpMagV: 0.7 },
  { vddV: 5, vinV: 4.6, vtnV: 0.9, vtpMagV: 1 },
  { vddV: 3.3, vinV: 3, vtnV: 0.65, vtpMagV: 0.75 },
  { vddV: 2.5, vinV: 2.3, vtnV: 0.5, vtpMagV: 0.6 },
  { vddV: 1.8, vinV: 1.7, vtnV: 0.4, vtpMagV: 0.45 },
] as const;

export const BOSS_SWITCH_SETS = [
  { vLogic: 5, vinV: 0.2, vtnV: 0.8, vtpMagV: 0.9, vthPwr: 1.5, vddV: 24, rLoadOhm: 5.7, rdsOnMOhm: 300, rdsOnOhm: 0.3 },
  { vLogic: 5, vinV: 0.1, vtnV: 0.9, vtpMagV: 1, vthPwr: 1.8, vddV: 12, rLoadOhm: 1.9, rdsOnMOhm: 100, rdsOnOhm: 0.1 },
  { vLogic: 3.3, vinV: 0.15, vtnV: 0.65, vtpMagV: 0.7, vthPwr: 1.2, vddV: 20, rLoadOhm: 4.8, rdsOnMOhm: 200, rdsOnOhm: 0.2 },
  { vLogic: 5, vinV: 0.25, vtnV: 0.85, vtpMagV: 0.95, vthPwr: 1.6, vddV: 18, rLoadOhm: 5.88, rdsOnMOhm: 120, rdsOnOhm: 0.12 },
  { vLogic: 3.3, vinV: 0.1, vtnV: 0.6, vtpMagV: 0.7, vthPwr: 1.1, vddV: 15, rLoadOhm: 2.82, rdsOnMOhm: 180, rdsOnOhm: 0.18 },
  { vLogic: 5, vinV: 0.2, vtnV: 0.9, vtpMagV: 1, vthPwr: 1.7, vddV: 25, rLoadOhm: 4.7, rdsOnMOhm: 300, rdsOnOhm: 0.3 },
] as const;

export const BOSS_BIAS_SETS = [
  { vddV: 12, vgsV: 3.5, vthV: 1.5, knMa: 2, knA: 0.002, rdK: 1, rdOhm: 1000 },
  { vddV: 15, vgsV: 4.2, vthV: 1.2, knMa: 2, knA: 0.002, rdK: 0.8, rdOhm: 800 },
  { vddV: 10, vgsV: 4, vthV: 1.5, knMa: 4, knA: 0.004, rdK: 0.5, rdOhm: 500 },
  { vddV: 14, vgsV: 5, vthV: 2, knMa: 2, knA: 0.002, rdK: 0.6, rdOhm: 600 },
  { vddV: 9, vgsV: 3.3, vthV: 1.3, knMa: 4, knA: 0.004, rdK: 0.5, rdOhm: 500 },
  { vddV: 16, vgsV: 5.5, vthV: 1.5, knMa: 1, knA: 0.001, rdK: 1, rdOhm: 1000 },
] as const;

/**
 * Chapter 28: MOSFETs and CMOS logic.
 * Cutoff, triode, and saturation regions; quadratic drain current and DC biasing;
 * low-side power MOSFET switches and R_DS(on); complementary PMOS + NMOS CMOS inverters;
 * and a logic-level MOSFET driver + CMOS input boss.
 */
export const mosfetsChapter: Chapter = {
  id: "mosfets",
  number: 28,
  title: "MOSFETs and CMOS logic",
  blurb: "An insulated gate builds a conductive channel with zero steady gate current: cutoff, triode, and saturation regions, DC drain biasing, low-side power switches, and CMOS inverters.",
  college: "Intro electronics and digital circuits: enhancement MOSFET characteristics, DC biasing, power switching, and static CMOS logic.",
  topics: [
    "Cutoff, triode, and saturation",
    "Quadratic ID and DC biasing",
    "Low-side power switches",
    "CMOS inverter logic",
  ],
  art: mosfetArt("mosfet-regions"),
  badge: "Gate Driver",
  lessons: [
    {
      id: "mosfet-cutoff-triode-sat",
      title: "Cutoff, triode, and saturation regions",
      minutes: 15,
      summary: "Use overdrive voltage Vov = VGS - Vth to separate cutoff, triode, and saturation, compute deep-triode R_DS(on), and apply the saturation square law.",
      kind: "play",
      blocks: [
        { type: "art", art: mosfetArt("mosfet-regions") },
        {
          type: "p",
          text: "Unlike a bipolar transistor that needs steady base current, an enhancement n-channel MOSFET controls current using electric field across an insulating oxide layer under its gate ($I_{\\mathrm{G}} = 0$). Until gate-source voltage $V_{\\mathrm{GS}}$ exceeds the threshold voltage $V_{\\mathrm{th}}$, no electron channel exists between source and drain and the transistor sits in cutoff ($I_{\\mathrm{D}} = 0$).",
        },
        {
          type: "p",
          text: "Once $V_{\\mathrm{GS}} > V_{\\mathrm{th}}$, the excess gate drive $V_{\\mathrm{ov}} = V_{\\mathrm{GS}} - V_{\\mathrm{th}}$ (called overdrive voltage) sets how dense the channel is. Then drain-source voltage $V_{\\mathrm{DS}}$ splits active operation into two regions: triode (ohmic/linear) when $V_{\\mathrm{DS}} < V_{\\mathrm{ov}}$, and saturation (pinch-off) when $V_{\\mathrm{DS}} \\ge V_{\\mathrm{ov}}$.",
        },
        {
          type: "callout",
          title: "Math pit stop: piecewise curves and the parabola vertex",
          text: "In triode, drain current follows an inverted parabola I_D = k_n (V_ov V_DS - 1/2 V_DS^2). Take the slope dI_D/dV_DS = k_n (V_ov - V_DS) and notice it hits zero right at the vertex V_DS = V_ov! Beyond that pinch-off point (V_DS ≥ V_ov), the curve levels off smoothly at its peak height 1/2 k_n V_ov^2.",
        },
        {
          type: "math",
          tex: "V_{\\mathrm{ov}} = V_{\\mathrm{GS}} - V_{\\mathrm{th}}, \\qquad I_{\\mathrm{D,tri}} = k_n\\!\\left(V_{\\mathrm{ov}} V_{\\mathrm{DS}} - \\frac{1}{2}V_{\\mathrm{DS}}^2\\right), \\qquad I_{\\mathrm{D,sat}} = \\frac{1}{2} k_n V_{\\mathrm{ov}}^2",
        },
        {
          type: "p",
          text: "When $V_{\\mathrm{DS}} \\ll V_{\\mathrm{ov}}$ (deep triode), the $-\\tfrac{1}{2}V_{\\mathrm{DS}}^2$ term is tiny, so $I_{\\mathrm{D}} \\approx (k_n V_{\\mathrm{ov}}) V_{\\mathrm{DS}}$ acts like an ohmic resistor whose on-resistance is $R_{\\mathrm{DS(on)}} = 1 / (k_n V_{\\mathrm{ov}})$. Raising gate drive shrinks $R_{\\mathrm{DS(on)}}$ directly.",
        },
        {
          type: "p",
          text: "Worked check: an NMOS has $V_{\\mathrm{th}} = 1.5\\text{ V}$, $k_n = 4\\text{ mA/V}^2 = 0.004\\text{ A/V}^2$, and $V_{\\mathrm{GS}} = 4.5\\text{ V}$, giving $V_{\\mathrm{ov}} = 4.5 - 1.5 = 3\\text{ V}$. At $V_{\\mathrm{DS}} = 0.2\\text{ V} < 3\\text{ V}$ (triode), $R_{\\mathrm{DS(on)}} = 1/(0.004 \\times 3) \\approx 83.33\\ \\Omega$ and $I_{\\mathrm{D}} = 0.004(3 \\cdot 0.2 - 0.5 \\cdot 0.2^2) = 2.32\\text{ mA}$. Raising $V_{\\mathrm{DS}}$ to $5\\text{ V} \\ge 3\\text{ V}$ puts it in saturation with $I_{\\mathrm{D}} = \\tfrac{1}{2}(0.004)(3^2) = 18\\text{ mA}$.",
        },
        {
          type: "callout",
          title: "Before you start",
          text: MOSFETS_FOOTER,
        },
      ],
      problems: [guidedRegionSaturationProblem(), triodeRdsonAndIdProblem()],
    },
    {
      id: "quadratic-ids-biasing",
      title: "Quadratic drain current and DC biasing",
      minutes: 16,
      summary: "Combine KVL across a drain resistor RD with the square-law model, test whether saturation holds, and solve the triode quadratic when VDS falls below Vov.",
      kind: "play",
      blocks: [
        { type: "art", art: mosfetArt("mosfet-bias") },
        {
          type: "p",
          text: "In a common-source DC bias circuit, the source sits at ground ($0\\text{ V}$), a fixed bias holds $V_{\\mathrm{GS}}$, and a drain resistor $R_{\\mathrm{D}}$ connects the drain up to supply rail $V_{\\mathrm{DD}}$. Because drain current enters from $V_{\\mathrm{DD}}$ through $R_{\\mathrm{D}}$, KVL fixes a straight load-line equation: $V_{\\mathrm{DS}} = V_{\\mathrm{DD}} - I_{\\mathrm{D}} R_{\\mathrm{D}}$.",
        },
        {
          type: "p",
          text: "Because we do not know upfront whether the drain voltage ends up above or below $V_{\\mathrm{ov}}$, engineers follow a clean two-step guess-and-check workflow: first check cutoff ($V_{\\mathrm{ov}} \\le 0$); otherwise assume saturation, compute $I_{\\mathrm{D,sat}} = \\tfrac{1}{2}k_n V_{\\mathrm{ov}}^2$, and plug it into KVL to test $V_{\\mathrm{DS,test}} = V_{\\mathrm{DD}} - I_{\\mathrm{D,sat}} R_{\\mathrm{D}}$.",
        },
        {
          type: "callout",
          title: "Math pit stop: picking the physical quadratic root",
          text: "Whenever V_DS,test drops below V_ov, saturation failed and the MOSFET actually sits in triode. Equating KVL I_D = (V_DD - V_DS) / R_D with triode I_D = k_n (V_ov V_DS - 1/2 V_DS^2) gives a quadratic in V_DS: 1/2 (k_n R_D) V_DS^2 - (1 + k_n R_D V_ov) V_DS + V_DD = 0. It always produces two positive roots, one inside (0, V_ov) and one above V_ov; only the smaller root (using the minus sign before the square root) sits in the true triode window.",
        },
        {
          type: "math",
          tex: "V_{\\mathrm{DS}} = \\frac{(1 + k_n R_{\\mathrm{D}} V_{\\mathrm{ov}}) - \\sqrt{(1 + k_n R_{\\mathrm{D}} V_{\\mathrm{ov}})^2 - 2 k_n R_{\\mathrm{D}} V_{\\mathrm{DD}}}}{k_n R_{\\mathrm{D}}}, \\qquad P_{\\mathrm{MOSFET}} = I_{\\mathrm{D}} V_{\\mathrm{DS}}",
        },
        {
          type: "p",
          text: "Worked check: with $V_{\\mathrm{DD}} = 6\\text{ V}$, $R_{\\mathrm{D}} = 1\\text{ k}\\Omega$, $V_{\\mathrm{GS}} = 4\\text{ V}$, $V_{\\mathrm{th}} = 1\\text{ V}$ ($V_{\\mathrm{ov}} = 3\\text{ V}$), and $k_n = 2\\text{ mA/V}^2$, assuming saturation predicts $I_{\\mathrm{D,sat}} = 9\\text{ mA}$ and $V_{\\mathrm{DS,test}} = 6 - 9 = -3\\text{ V} < 3\\text{ V}$, which fails saturation. Here $k_n R_{\\mathrm{D}} = 2$, giving $V_{\\mathrm{DS}}^2 - 7 V_{\\mathrm{DS}} + 6 = 0$, whose physical root in $(0, 3)$ is $V_{\\mathrm{DS}} = 1\\text{ V}$, $I_{\\mathrm{D}} = (6 - 1)/1000 = 5\\text{ mA}$, and $P_{\\mathrm{MOSFET}} = 5\\text{ mW}$.",
        },
      ],
      problems: [guidedDcBiasSatProblem(), triodeKvlQuadraticProblem()],
    },
    {
      id: "mosfet-lowside-switch",
      title: "Power MOSFET low-side switches and R_DS(on)",
      minutes: 15,
      summary: "Use a logic-level NMOS below a load to switch heavy current, find V_DS(on) drop and I^2 R_DS(on) conduction loss, and calculate load efficiency.",
      kind: "play",
      blocks: [
        { type: "art", art: mosfetArt("mosfet-switch") },
        {
          type: "p",
          text: "Why put an NMOS between the load and ground (a low-side switch) instead of above the load? Because the source is tied directly to $0\\text{ V}$ ground, a standard $3.3\\text{ V}$ or $5\\text{ V}$ microcontroller pin applied to the gate gives the full $V_{\\mathrm{GS}}$ needed to turn the transistor hard ON into deep triode without a higher gate-boost supply.",
        },
        {
          type: "p",
          text: "When switched ON, the MOSFET behaves as a small constant datasheet resistance $R_{\\mathrm{DS(on)}}$ (often tens to hundreds of milliohms) in series with the load $R_{\\mathrm{load}}$ across $V_{\\mathrm{DD}}$. When switched OFF ($V_{\\mathrm{GS}} = 0$), the open switch blocks the full $V_{\\mathrm{DD}}$ with zero current.",
        },
        {
          type: "callout",
          title: "Math pit stop: series loss and power splitting",
          text: "In a series loop carrying one current I_load = V_DD / (R_load + R_DS(on)), total supply power splits in direct proportion to resistance: P_MOSFET = I_load^2 R_DS(on) heats the switch while P_load = I_load^2 R_load drives the actuator, so efficiency simplifies cleanly to R_load / (R_load + R_DS(on)).",
        },
        {
          type: "math",
          tex: "I_{\\mathrm{load}} = \\frac{V_{\\mathrm{DD}}}{R_{\\mathrm{load}} + R_{\\mathrm{DS(on)}}}, \\qquad V_{\\mathrm{DS(on)}} = I_{\\mathrm{load}} R_{\\mathrm{DS(on)}}, \\qquad \\eta = 100\\cdot\\frac{R_{\\mathrm{load}}}{R_{\\mathrm{load}} + R_{\\mathrm{DS(on)}}}",
        },
        {
          type: "p",
          text: "Worked check: a $12\\text{ V}$ supply drives a $3.9\\ \\Omega$ coil through a low-side MOSFET with $R_{\\mathrm{DS(on)}} = 100\\text{ m}\\Omega = 0.1\\ \\Omega$. Total resistance is $4.0\\ \\Omega$, giving $I_{\\mathrm{load}} = 12 / 4.0 = 3\\text{ A}$, switch drop $V_{\\mathrm{DS(on)}} = 3 \\times 0.1 = 0.3\\text{ V}$, MOSFET heat $P_{\\mathrm{MOSFET}} = 3^2 \\times 0.1 = 0.9\\text{ W}$, load power $3^2 \\times 3.9 = 35.1\\text{ W}$, and efficiency $100 \\times 3.9 / 4.0 = 97.5\\%$.",
        },
      ],
      problems: [guidedLowsideLossProblem(), lowsideLoadEfficiencyProblem()],
    },
    {
      id: "cmos-inverter-link",
      title: "Complementary PMOS + NMOS and the CMOS inverter",
      minutes: 15,
      summary: "Connect a pull-up PMOS and pull-down NMOS with shared gates, verify cutoff vs. conducting states, confirm zero static DC current, and check noise thresholds.",
      kind: "play",
      blocks: [
        { type: "art", art: mosfetArt("mosfet-cmos") },
        {
          type: "p",
          text: "A CMOS inverter stacks two complementary transistors between $V_{\\mathrm{DD}}$ and ground: a p-channel MOSFET (PMOS) on top with its source tied to $V_{\\mathrm{DD}}$, and an n-channel MOSFET (NMOS) on the bottom with its source tied to $0\\text{ V}$. Both gates join at $V_{\\mathrm{in}}$, and both drains join at $V_{\\mathrm{out}}$.",
        },
        {
          type: "callout",
          title: "Pit stop: opposite gate polarity and zero static current",
          text: "The NMOS turns ON when its gate sits more than V_tn above ground (V_in > V_tn). The PMOS conducts when its gate sits more than |V_tp| below V_DD (V_DD - V_in > |V_tp|, or equivalently V_in < V_DD - |V_tp|). At valid LOW or HIGH logic levels, one transistor is conducting while the other is strictly in cutoff, leaving no DC path from V_DD to ground.",
        },
        {
          type: "math",
          tex: "\\text{NMOS ON: } V_{\\mathrm{in}} > V_{\\mathrm{tn}}, \\qquad \\text{PMOS ON: } V_{\\mathrm{DD}} - V_{\\mathrm{in}} > |V_{\\mathrm{tp}}|",
        },
        {
          type: "p",
          text: "Only during the brief mid-swing transition where $V_{\\mathrm{tn}} < V_{\\mathrm{in}} < V_{\\mathrm{DD}} - |V_{\\mathrm{tp}}|$ do both devices conduct together (crowbar current). Because steady logic states burn virtually zero static power—just tiny leakage and brief charging bursts when switching—billions of CMOS gates can live on one processor die.",
        },
        {
          type: "p",
          text: "Worked check: with $V_{\\mathrm{DD}} = 5\\text{ V}$, $V_{\\mathrm{tn}} = 0.8\\text{ V}$, and $|V_{\\mathrm{tp}}| = 0.9\\text{ V}$, an input of $V_{\\mathrm{in}} = 0.2\\text{ V} \\le 0.8\\text{ V}$ holds the NMOS in cutoff while the PMOS conducts ($5 - 0.2 = 4.8\\text{ V} > 0.9\\text{ V}$), pulling $V_{\\mathrm{out}} = 5\\text{ V}$ with $0.8 - 0.2 = 0.6\\text{ V}$ of margin before the NMOS begins turning on. Raising $V_{\\mathrm{in}}$ to at least $5 - 0.9 = 4.1\\text{ V}$ turns the PMOS completely off and pulls $V_{\\mathrm{out}}$ to $0\\text{ V}$.",
        },
      ],
      problems: [guidedCmosLowInputProblem(), cmosHighAndStaticProblem()],
    },
    {
      id: "boss-hbridge-switch",
      title: "Boss: logic-level MOSFET driver & CMOS input",
      minutes: 18,
      summary: "Trace a CMOS gate stage driving a low-side power MOSFET switch, then solve an active NMOS drain-bias pre-driver across overdrive, current, VDS, and region verification.",
      kind: "play",
      boss: true,
      blocks: [
        { type: "art", art: mosfetArt("mosfet-boss") },
        {
          type: "p",
          text: "Motor and H-bridge drivers bridge two worlds you just learned: a CMOS logic stage on $V_{\\mathrm{logic}}$ shapes clean $0\\text{ V} / V_{\\mathrm{logic}}$ gate signals with zero static input current, while an NMOS low-side power switch handles amps on a higher $V_{\\mathrm{DD}}$ rail and an active NMOS bias stage regulates intermediate voltage levels.",
        },
        {
          type: "math",
          tex: "I_{\\mathrm{load}} = \\frac{V_{\\mathrm{DD}}}{R_{\\mathrm{load}} + R_{\\mathrm{DS(on)}}}, \\qquad P_{\\mathrm{sw}} = I_{\\mathrm{load}}^2 R_{\\mathrm{DS(on)}}, \\qquad V_{\\mathrm{DS}} = V_{\\mathrm{DD}} - \\frac{1}{2}k_n V_{\\mathrm{ov}}^2 R_{\\mathrm{D}}",
        },
        {
          type: "callout",
          title: "Badge",
          text: "Clearing both driver checks completes Chapter 28, pays the boss bonus on top of step XP (when at least one boss step is earned without opening the worked solution), and unlocks the Gate Driver badge.",
        },
      ],
      problems: [bossCmosLowsideSwitchProblem(), bossDriverBiasVerifyProblem()],
    },
  ],
};

// --- Lesson 1 problems ---

function guidedRegionSaturationProblem(): Problem {
  return {
    id: "guided-region-saturation",
    title: "Guided: overdrive, region test, and saturation current",
    intro: "An enhancement NMOS has $V_{\\mathrm{th}} = {vthV}$ V and $k_n = {knMa}$ mA/V². With $V_{\\mathrm{GS}} = {vgsV}$ V and $V_{\\mathrm{DS}} = {vdsV}$ V, find overdrive, classify the region, and compute $I_{\\mathrm{D}}$.",
    generate: (rng) => ({ ...pick(rng, REGION_SAT_SETS) }),
    schematic: (v) =>
      mosfetSchematic({
        kind: "mosfet-circuit",
        mode: "nmos-bias",
        vddLabel: `VDS = ${v.vdsV} V`,
        gateLabel: `VGS = ${v.vgsV} V`,
        drainLabel: `kn = ${v.knMa} mA/V²`,
        loadLabel: "drain bias",
        statusText: `Vth = ${v.vthV} V`,
        highlight: "gate",
      }),
    steps: [
      num(
        "vov",
        "First check how strongly the gate is biased past threshold ($V_{\\mathrm{GS}} = {vgsV}$ V, $V_{\\mathrm{th}} = {vthV}$ V). What is the overdrive voltage $V_{\\mathrm{ov}}$?",
        "V",
        [
          "Overdrive voltage measures only the portion of gate-source voltage above threshold.",
          "Vov = VGS - Vth.",
          "Subtract {vthV} V from {vgsV} V.",
        ],
        "$V_{\\mathrm{ov}} = {vgsV} - {vthV}$ V.",
        "vgsV - vthV",
        [
          {
            value: "vgsV + vthV",
            message: "Subtract Vth rather than adding it: only voltage above threshold builds the channel.",
          },
          {
            value: "vgsV",
            message: "Do not forget to subtract threshold voltage Vth from VGS.",
          },
          {
            value: "vthV - vgsV",
            message: "Sign flipped: subtract Vth from VGS (Vov = VGS - Vth).",
          },
        ],
      ),
      choice(
        "region",
        "With positive overdrive $V_{\\mathrm{ov}}$ and drain-source voltage $V_{\\mathrm{DS}} = {vdsV}$ V, which operating region is the NMOS in?",
        [
          { id: "saturation", label: "Saturation — channel is formed (VGS > Vth) and VDS ≥ Vov" },
          { id: "triode", label: "Triode — channel is formed and VDS < Vov" },
          { id: "cutoff", label: "Cutoff — VGS ≤ Vth so no channel exists" },
          { id: "breakdown", label: "Gate breakdown — oxide conducts current straight to drain" },
        ],
        "saturation",
        [
          "Compare VDS against the overdrive voltage Vov you just calculated.",
          "When VGS > Vth and VDS meets or exceeds Vov, the channel pinches off near the drain.",
          "Decide whether VDS is larger than Vov or smaller than Vov.",
        ],
        "Because $V_{\\mathrm{GS}} > V_{\\mathrm{th}}$ and $V_{\\mathrm{DS}} = {vdsV}\\text{ V} \\ge V_{\\mathrm{ov}}$, the drain end of the channel pinches off and the MOSFET operates in saturation.",
        {
          triode: "Triode requires VDS to stay strictly smaller than Vov. Here VDS exceeds Vov.",
          cutoff: "Cutoff happens only when VGS ≤ Vth (Vov ≤ 0). Here VGS is above threshold.",
          breakdown: "Normal circuit operation keeps the insulating gate oxide intact with IG = 0.",
        },
      ),
      num(
        "id",
        "Using $k_n = {knMa}$ mA/V² (convert to A/V²), what saturation drain current $I_{\\mathrm{D}}$ flows?",
        "A",
        [
          "In saturation, drain current follows the square law in overdrive voltage Vov.",
          "ID = 1/2 · kn · Vov^2, with kn converted from mA/V^2 to A/V^2.",
          "Divide {knMa} by 1000, square your overdrive voltage Vov, and multiply by one half.",
        ],
        "$I_{\\mathrm{D}} = \\frac{1}{2}({knA}\\text{ A/V}^2)\\,V_{\\mathrm{ov}}^2$.",
        "0.5 * knA * (vgsV - vthV)^2",
        [
          {
            value: "knA * (vgsV - vthV)^2",
            message: "Include the factor of 1/2 in the saturation equation: ID = 1/2 · kn · Vov^2.",
          },
          {
            value: "0.5 * knA * vgsV^2",
            message: "Use overdrive Vov = VGS - Vth rather than the raw VGS.",
          },
          {
            value: "0.5 * knMa * (vgsV - vthV)^2",
            message: "Watch the prefix: convert {knMa} mA/V^2 to A/V^2 by dividing by 1000 (or enter mA).",
          },
          {
            value: "0.5 * knA * (vgsV - vthV)",
            message: "Remember to square the overdrive voltage Vov in 1/2 · kn · Vov^2.",
          },
        ],
      ),
    ],
  };
}

function triodeRdsonAndIdProblem(): Problem {
  return {
    id: "triode-rdson-and-id",
    title: "Your turn: triode channel resistance and current",
    intro: "Now apply a small drain voltage $V_{\\mathrm{DS}} = {vdsV}$ V with $V_{\\mathrm{GS}} = {vgsV}$ V, $V_{\\mathrm{th}} = {vthV}$ V, and $k_n = {knMa}$ mA/V². Classify the region, find $R_{\\mathrm{DS(on)}}$, and compute $I_{\\mathrm{D}}$.",
    generate: (rng) => ({ ...pick(rng, REGION_TRIODE_SETS) }),
    schematic: (v) =>
      mosfetSchematic({
        kind: "mosfet-circuit",
        mode: "nmos-bias",
        vddLabel: `VDS = ${v.vdsV} V`,
        gateLabel: `VGS = ${v.vgsV} V`,
        drainLabel: `kn = ${v.knMa} mA/V²`,
        loadLabel: "small VDS",
        statusText: `Vth = ${v.vthV} V`,
        highlight: "drain",
      }),
    steps: [
      choice(
        "region",
        "Compare $V_{\\mathrm{ov}} = V_{\\mathrm{GS}} - V_{\\mathrm{th}}$ against $V_{\\mathrm{DS}} = {vdsV}$ V. Which operating region is the MOSFET in?",
        [
          { id: "triode", label: "Triode — channel is formed (VGS > Vth) and VDS < Vov" },
          { id: "saturation", label: "Saturation — VDS exceeds Vov so current flattens" },
          { id: "cutoff", label: "Cutoff — gate is below threshold so ID = 0" },
          { id: "reverse", label: "Reverse cutoff — positive VDS forces current backward" },
        ],
        "triode",
        [
          "First subtract Vth from VGS to find overdrive Vov, then compare it to VDS.",
          "Whenever VGS > Vth and VDS < Vov, the channel stays continuous from source to drain.",
          "Decide whether VDS is smaller or larger than Vov.",
        ],
        "Here $V_{\\mathrm{ov}} = {vgsV} - {vthV} > {vdsV}\\text{ V}$, so $V_{\\mathrm{DS}} < V_{\\mathrm{ov}}$ and the MOSFET sits in the triode region.",
        {
          saturation: "Saturation requires VDS ≥ Vov; here VDS is much smaller than Vov.",
          cutoff: "Because VGS > Vth, an inversion channel is already formed.",
          reverse: "Positive VDS pulls electrons from source to drain as conventional forward ID.",
        },
      ),
      num(
        "rdson",
        "For small $V_{\\mathrm{DS}}$, what is the deep-triode channel on-resistance $R_{\\mathrm{DS(on)}} = 1 / (k_n V_{\\mathrm{ov}})$?",
        "Ω",
        [
          "Compute overdrive Vov = VGS - Vth first, and convert kn from mA/V^2 to A/V^2.",
          "R_DS(on) = 1 / (kn · Vov).",
          "Multiply ({knMa} / 1000) by ({vgsV} - {vthV}), then take the reciprocal.",
        ],
        "$R_{\\mathrm{DS(on)}} = \\frac{1}{{knA} \\cdot ({vgsV} - {vthV})}$ $\\Omega$.",
        "1 / (knA * (vgsV - vthV))",
        [
          {
            value: "1 / (knA * vgsV)",
            message: "Use overdrive Vov = VGS - Vth in the denominator, not raw VGS.",
          },
          {
            value: "1 / (knMa * (vgsV - vthV))",
            message: "Convert {knMa} mA/V^2 to A/V^2 (divide by 1000) so resistance comes out in ohms.",
          },
          {
            value: "knA * (vgsV - vthV)",
            message: "That product is channel conductance in siemens; take 1 / (kn · Vov) for ohms.",
          },
        ],
      ),
      num(
        "id",
        "Using the full triode equation at $V_{\\mathrm{DS}} = {vdsV}$ V (keeping the $-\\frac{1}{2} V_{\\mathrm{DS}}^2$ term), what is the drain current $I_{\\mathrm{D}}$?",
        "A",
        [
          "Use the curved triode expression rather than the flat saturation formula or the small-VDS linear approximation.",
          "ID = kn · (Vov · VDS - 1/2 · VDS^2).",
          "With kn in A/V^2 and Vov = {vgsV} - {vthV}, evaluate kn · (Vov · {vdsV} - 0.5 · {vdsV}^2).",
        ],
        "$I_{\\mathrm{D}} = {knA} \\cdot (({vgsV} - {vthV}) \\cdot {vdsV} - \\frac{1}{2} \\cdot {vdsV}^2)$ A.",
        "knA * ((vgsV - vthV) * vdsV - 0.5 * vdsV^2)",
        [
          {
            value: "0.5 * knA * (vgsV - vthV)^2",
            message: "That is the saturation formula. Because VDS < Vov, use the triode equation instead.",
          },
          {
            value: "knA * (vgsV - vthV) * vdsV",
            message: "Keep the -1/2 · VDS^2 curvature term from the full triode equation.",
          },
          {
            value: "knA * (vgsV * vdsV - 0.5 * vdsV^2)",
            message: "Subtract threshold Vth from VGS to get Vov before multiplying by VDS.",
          },
        ],
      ),
    ],
  };
}

// --- Lesson 2 problems ---

function guidedDcBiasSatProblem(): Problem {
  return {
    id: "guided-dc-bias-sat",
    title: "Guided: assume saturation, then check VDS",
    intro: "A common-source NMOS bias circuit has $V_{\\mathrm{DD}} = {vddV}$ V, drain resistor $R_{\\mathrm{D}} = {rdK}$ kΩ, gate bias $V_{\\mathrm{GS}} = {vgsV}$ V, threshold $V_{\\mathrm{th}} = {vthV}$ V, and $k_n = {knMa}$ mA/V².",
    generate: (rng) => ({ ...pick(rng, BIAS_SAT_SETS) }),
    schematic: (v) =>
      mosfetSchematic({
        kind: "mosfet-circuit",
        mode: "nmos-bias",
        vddLabel: `VDD = ${v.vddV} V`,
        gateLabel: `VGS = ${v.vgsV} V`,
        drainLabel: "VDS = ? · ID = ?",
        loadLabel: `RD = ${formatQty(v.rdOhm, "Ω")}`,
        statusText: `Vth = ${v.vthV} V · kn = ${v.knMa} mA/V²`,
        highlight: "drain",
      }),
    steps: [
      num(
        "id",
        "Start by assuming the MOSFET is in saturation ($V_{\\mathrm{ov}} = V_{\\mathrm{GS}} - V_{\\mathrm{th}}$). What trial drain current $I_{\\mathrm{D}}$ flows?",
        "A",
        [
          "Find Vov = VGS - Vth first, and convert kn from mA/V^2 to A/V^2.",
          "Under saturation, ID = 1/2 · kn · Vov^2.",
          "Multiply 0.5 by ({knMa} / 1000) and by ({vgsV} - {vthV})^2.",
        ],
        "$I_{\\mathrm{D}} = \\frac{1}{2}({knA})({vgsV} - {vthV})^2$ A.",
        "0.5 * knA * (vgsV - vthV)^2",
        [
          {
            value: "knA * (vgsV - vthV)^2",
            message: "Do not drop the 1/2 in the saturation square law.",
          },
          {
            value: "0.5 * knA * vgsV^2",
            message: "Subtract Vth from VGS before squaring.",
          },
          {
            value: "vddV / rdOhm",
            message: "The MOSFET does not short the drain to ground; ID is set by the gate overdrive.",
          },
        ],
      ),
      num(
        "vds",
        "Apply KVL down from $V_{\\mathrm{DD}} = {vddV}$ V through $R_{\\mathrm{D}} = {rdK}$ kΩ. What is the drain-source voltage $V_{\\mathrm{DS}}$?",
        "V",
        [
          "Subtract the resistor voltage drop ID · RD from the supply rail VDD.",
          "VDS = VDD - ID · RD (with RD in ohms and ID in amps).",
          "Multiply your ID from the previous step by {rdOhm} Ω, then subtract from {vddV} V.",
        ],
        "$V_{\\mathrm{DS}} = {vddV} - I_{\\mathrm{D}} \\cdot {rdOhm}$ V.",
        "vddV - (0.5 * knA * (vgsV - vthV)^2) * rdOhm",
        [
          {
            value: "(0.5 * knA * (vgsV - vthV)^2) * rdOhm",
            message: "That is the drop across RD itself. Subtract ID · RD from VDD to find VDS.",
          },
          {
            value: "vddV + (0.5 * knA * (vgsV - vthV)^2) * rdOhm",
            message: "Current flows down from VDD into the drain, so the drain sits lower than VDD.",
          },
          {
            value: "vddV",
            message: "Since nonzero drain current flows through RD, VDS drops below VDD.",
          },
        ],
      ),
      choice(
        "region-check",
        "Compare your $V_{\\mathrm{DS}}$ against $V_{\\mathrm{ov}} = V_{\\mathrm{GS}} - V_{\\mathrm{th}}$. Was the saturation assumption valid?",
        [
          { id: "sat-ok", label: "Yes — VDS ≥ Vov confirms the transistor operates in saturation" },
          { id: "triode", label: "No — VDS < Vov puts the transistor in triode" },
          { id: "cutoff", label: "No — VGS ≤ Vth puts the transistor in cutoff" },
          { id: "rail-clip", label: "No — VDS exceeds VDD so the channel breaks down" },
        ],
        "sat-ok",
        [
          "Compare the VDS value you just solved against Vov = VGS - Vth.",
          "Saturation holds whenever Vov > 0 and VDS ≥ Vov.",
          "Verify which side of Vov the computed drain voltage sits on.",
        ],
        "Because $V_{\\mathrm{DS}} \\ge V_{\\mathrm{ov}} > 0$, the trial saturation solution is self-consistent and valid.",
        {
          triode: "Check the two voltages again: VDS remains comfortably above Vov.",
          cutoff: "VGS is above threshold Vth, so a channel is active.",
          "rail-clip": "With positive current through RD, VDS sits strictly below VDD.",
        },
      ),
      num(
        "pmosfet",
        "What static DC power $P_{\\mathrm{MOSFET}} = I_{\\mathrm{D}} V_{\\mathrm{DS}}$ does the transistor dissipate?",
        "W",
        [
          "Power in a grounded-source MOSFET is the product of its drain current and drain-source voltage.",
          "P_MOSFET = ID · VDS.",
          "Multiply the drain current ID by the VDS voltage you computed earlier.",
        ],
        "$P_{\\mathrm{MOSFET}} = I_{\\mathrm{D}} V_{\\mathrm{DS}}$ W.",
        "(0.5 * knA * (vgsV - vthV)^2) * (vddV - (0.5 * knA * (vgsV - vthV)^2) * rdOhm)",
        [
          {
            value: "(0.5 * knA * (vgsV - vthV)^2) * vddV",
            message: "Using VDD gives total power from the supply (MOSFET + RD). Multiply ID by VDS alone.",
          },
          {
            value: "((0.5 * knA * (vgsV - vthV)^2)^2) * rdOhm",
            message: "ID^2 · RD is the heat in drain resistor RD, not in the MOSFET.",
          },
          {
            value: "(0.5 * knA * (vgsV - vthV)^2) * (vgsV - vthV)",
            message: "Multiply by the actual drain-source voltage VDS, not by overdrive Vov.",
          },
        ],
      ),
    ],
  };
}

function triodeKvlQuadraticProblem(): Problem {
  return {
    id: "triode-kvl-quadratic",
    title: "Your turn: when saturation fails, solve the triode quadratic",
    intro: "A common-source NMOS stage has $V_{\\mathrm{DD}} = {vddV}$ V, $R_{\\mathrm{D}} = {rdK}$ kΩ, $V_{\\mathrm{GS}} = {vgsV}$ V, $V_{\\mathrm{th}} = {vthV}$ V, and $k_n = {knMa}$ mA/V². Test saturation, then solve the triode operating point.",
    generate: (rng) => ({ ...pick(rng, BIAS_TRIODE_SETS) }),
    schematic: (v) =>
      mosfetSchematic({
        kind: "mosfet-circuit",
        mode: "nmos-bias",
        vddLabel: `VDD = ${v.vddV} V`,
        gateLabel: `VGS = ${v.vgsV} V`,
        drainLabel: "VDS = ? · ID = ?",
        loadLabel: `RD = ${formatQty(v.rdOhm, "Ω")}`,
        statusText: `Vth = ${v.vthV} V · kn = ${v.knMa} mA/V²`,
        highlight: "drain",
      }),
    steps: [
      choice(
        "sat-check",
        "Test saturation first: compute $I_{\\mathrm{D,sat}} = \\frac{1}{2} k_n V_{\\mathrm{ov}}^2$ and $V_{\\mathrm{DS,test}} = V_{\\mathrm{DD}} - I_{\\mathrm{D,sat}} R_{\\mathrm{D}}$. Does saturation hold?",
        [
          { id: "triode", label: "No — VDS,test < Vov, so the MOSFET is in triode" },
          { id: "sat", label: "Yes — VDS,test ≥ Vov, so saturation holds" },
          { id: "cutoff", label: "No — VGS ≤ Vth puts the device in cutoff" },
          { id: "open", label: "Yes — RD forces ID to zero regardless of VGS" },
        ],
        "triode",
        [
          "Evaluate the trial saturation current first, then subtract ID,sat · RD from VDD.",
          "Compare VDS,test against Vov = VGS - Vth: if VDS,test < Vov, saturation contradicts itself.",
          "Check whether the saturation trial leaves enough headroom above Vov.",
        ],
        "Trial $I_{\\mathrm{D,sat}}$ pulls $V_{\\mathrm{DS,test}} = V_{\\mathrm{DD}} - I_{\\mathrm{D,sat}} R_{\\mathrm{D}} < V_{\\mathrm{ov}}$, proving the device operates in the triode region.",
        {
          sat: "Check VDS,test = VDD - ID,sat · RD again: the large resistor drop pulls VDS,test below Vov.",
          cutoff: "VGS is well above threshold Vth, so the channel conducts.",
          open: "RD limits the drain voltage along the load line; it does not cut off the gate channel.",
        },
      ),
      num(
        "vds",
        "Solve the KVL + triode quadratic $(V_{\\mathrm{DD}} - V_{\\mathrm{DS}})/R_{\\mathrm{D}} = k_n (V_{\\mathrm{ov}} V_{\\mathrm{DS}} - \\frac{1}{2} V_{\\mathrm{DS}}^2)$ for the physical drain-source voltage $V_{\\mathrm{DS}}$ in $(0, V_{\\mathrm{ov}})$.",
        "V",
        [
          "Equate resistor current (VDD - VDS)/RD with triode current kn · (Vov·VDS - half·VDS^2) to form a quadratic a·VDS^2 - b·VDS + VDD = zero.",
          "Pick the smaller positive root (minus sign before the square root) so VDS stays strictly inside (zero, Vov).",
          "Use VDS = (b - sqrt(b^2 - four·a·VDD)) / (twice·a) where a = half·kn·RD and b = unity + kn·RD·Vov, with kn in A/V^2 and RD in ohms.",
        ],
        "Taking the smaller root inside $(0, V_{\\mathrm{ov}})$ gives the physical triode drain-source voltage $V_{\\mathrm{DS}}$.",
        "((1 + rdOhm * knA * (vgsV - vthV)) - sqrt((1 + rdOhm * knA * (vgsV - vthV))^2 - 2 * rdOhm * knA * vddV)) / (rdOhm * knA)",
        [
          {
            value: "((1 + rdOhm * knA * (vgsV - vthV)) + sqrt((1 + rdOhm * knA * (vgsV - vthV))^2 - 2 * rdOhm * knA * vddV)) / (rdOhm * knA)",
            message: "That is the larger quadratic root above Vov, which violates the triode condition VDS < Vov. Take the minus root.",
          },
          {
            value: "vddV - (0.5 * knA * (vgsV - vthV)^2) * rdOhm",
            message: "That uses the invalid saturation estimate. Solve the triode quadratic instead.",
          },
          {
            value: "vgsV - vthV",
            message: "Vov is the boundary between triode and saturation, not the KVL solution.",
          },
        ],
      ),
      num(
        "id",
        "Now find the actual drain current $I_{\\mathrm{D}}$ using KVL across $R_{\\mathrm{D}} = {rdK}$ kΩ.",
        "A",
        [
          "Once you know VDS, KVL across the drain resistor gives the exact current directly.",
          "ID = (VDD - VDS) / RD (with RD in ohms).",
          "Subtract your VDS from {vddV} V and divide by {rdOhm} Ω.",
        ],
        "$I_{\\mathrm{D}} = ({vddV} - V_{\\mathrm{DS}}) / {rdOhm}$ A (which also agrees with the triode square law).",
        "(vddV - (((1 + rdOhm * knA * (vgsV - vthV)) - sqrt((1 + rdOhm * knA * (vgsV - vthV))^2 - 2 * rdOhm * knA * vddV)) / (rdOhm * knA))) / rdOhm",
        [
          {
            value: "0.5 * knA * (vgsV - vthV)^2",
            message: "That is the saturation value; in triode, current is smaller and equals (VDD - VDS) / RD.",
          },
          {
            value: "vddV / rdOhm",
            message: "Subtract the triode drain-source voltage VDS from VDD before dividing by RD.",
          },
          {
            value: "(vddV - (((1 + rdOhm * knA * (vgsV - vthV)) - sqrt((1 + rdOhm * knA * (vgsV - vthV))^2 - 2 * rdOhm * knA * vddV)) / (rdOhm * knA))) / rdK",
            message: "Convert {rdK} kΩ to ohms (multiply by 1000) before dividing, or enter mA.",
          },
        ],
      ),
      num(
        "pmosfet",
        "What static power $P_{\\mathrm{MOSFET}} = I_{\\mathrm{D}} V_{\\mathrm{DS}}$ is dissipated inside the triode MOSFET?",
        "W",
        [
          "Multiply the transistor's actual drain current by its actual drain-source voltage.",
          "P_MOSFET = ID · VDS.",
          "Multiply your VDS and ID values from the previous two steps.",
        ],
        "$P_{\\mathrm{MOSFET}} = I_{\\mathrm{D}} V_{\\mathrm{DS}}$ W.",
        "(((1 + rdOhm * knA * (vgsV - vthV)) - sqrt((1 + rdOhm * knA * (vgsV - vthV))^2 - 2 * rdOhm * knA * vddV)) / (rdOhm * knA)) * ((vddV - (((1 + rdOhm * knA * (vgsV - vthV)) - sqrt((1 + rdOhm * knA * (vgsV - vthV))^2 - 2 * rdOhm * knA * vddV)) / (rdOhm * knA))) / rdOhm)",
        [
          {
            value: "((vddV - (((1 + rdOhm * knA * (vgsV - vthV)) - sqrt((1 + rdOhm * knA * (vgsV - vthV))^2 - 2 * rdOhm * knA * vddV)) / (rdOhm * knA))) / rdOhm) * vddV",
            message: "Multiplying ID by VDD gives total branch power (MOSFET + RD), not MOSFET dissipation alone.",
          },
          {
            value: "(((vddV - (((1 + rdOhm * knA * (vgsV - vthV)) - sqrt((1 + rdOhm * knA * (vgsV - vthV))^2 - 2 * rdOhm * knA * vddV)) / (rdOhm * knA))) / rdOhm)^2) * rdOhm",
            message: "ID^2 · RD is the power dissipated in resistor RD, not across the MOSFET channel.",
          },
          {
            value: "0.5 * knA * (vgsV - vthV)^2 * (vgsV - vthV)",
            message: "Use the triode ID and VDS rather than saturation current and Vov.",
          },
        ],
      ),
    ],
  };
}

// --- Lesson 3 problems ---

function guidedLowsideLossProblem(): Problem {
  return {
    id: "guided-lowside-loss",
    title: "Guided: low-side switch current, drop, and conduction heat",
    intro: "A logic-level NMOS low-side switch ($R_{\\mathrm{DS(on)}} = {rdsOnMOhm}$ mΩ when driven hard ON) switches a resistive load $R_{\\mathrm{load}} = {rLoadOhm}$ Ω connected to $V_{\\mathrm{DD}} = {vddV}$ V.",
    generate: (rng) => ({ ...pick(rng, LOWSIDE_LOSS_SETS) }),
    schematic: (v) =>
      mosfetSchematic({
        kind: "mosfet-circuit",
        mode: "lowside-switch",
        vddLabel: `VDD = ${v.vddV} V`,
        gateLabel: "Gate HIGH (ON)",
        drainLabel: `RDS(on) = ${v.rdsOnMOhm} mΩ`,
        loadLabel: `Rload = ${v.rLoadOhm} Ω`,
        statusText: "Low-side NMOS switch ON",
        highlight: "switch",
      }),
    steps: [
      num(
        "iload",
        "With the gate driven hard ON, the switch adds $R_{\\mathrm{DS(on)}} = {rdsOnMOhm}$ mΩ in series with $R_{\\mathrm{load}} = {rLoadOhm}$ Ω. What load current $I_{\\mathrm{load}}$ flows?",
        "A",
        [
          "Convert milliohms to ohms first, then add both resistances in the series loop.",
          "I_load = VDD / (R_load + R_DS(on)).",
          "Divide {vddV} V by the sum of {rLoadOhm} Ω and ({rdsOnMOhm} / 1000) Ω.",
        ],
        "$I_{\\mathrm{load}} = {vddV} / ({rLoadOhm} + {rdsOnOhm})$ A.",
        "vddV / (rLoadOhm + rdsOnOhm)",
        [
          {
            value: "vddV / rLoadOhm",
            message: "Include the switch on-resistance RDS(on) in series with Rload.",
          },
          {
            value: "vddV / (rLoadOhm + rdsOnMOhm)",
            message: "Convert {rdsOnMOhm} mΩ to ohms (divide by 1000) before adding to Rload.",
          },
          {
            value: "vddV / rdsOnOhm",
            message: "The load resistor Rload sits in series and limits the current; do not divide by RDS(on) alone.",
          },
        ],
      ),
      num(
        "vdson",
        "What small on-state drain-source voltage $V_{\\mathrm{DS(on)}}$ remains across the closed switch?",
        "V",
        [
          "Apply Ohm's law across the MOSFET's small on-resistance R_DS(on).",
          "V_DS(on) = I_load · R_DS(on).",
          "Multiply your load current by ({rdsOnMOhm} / 1000) Ω.",
        ],
        "$V_{\\mathrm{DS(on)}} = I_{\\mathrm{load}} \\cdot {rdsOnOhm}$ V.",
        "(vddV / (rLoadOhm + rdsOnOhm)) * rdsOnOhm",
        [
          {
            value: "vddV",
            message: "An ON switch drops only a small fraction of VDD; most voltage sits across Rload.",
          },
          {
            value: "(vddV / (rLoadOhm + rdsOnOhm)) * rLoadOhm",
            message: "That is the voltage across the load resistor, not across the MOSFET switch.",
          },
          {
            value: "(vddV / (rLoadOhm + rdsOnOhm)) * rdsOnMOhm",
            message: "Convert milliohms to ohms before multiplying by current in amps.",
          },
        ],
      ),
      num(
        "pmosfet",
        "How much conduction power $P_{\\mathrm{MOSFET}} = I_{\\mathrm{load}}^2 R_{\\mathrm{DS(on)}}$ heats the MOSFET?",
        "W",
        [
          "Conduction heating equals current squared times the switch on-resistance (or I_load · V_DS(on)).",
          "P_MOSFET = I_load^2 · R_DS(on).",
          "Square your load current and multiply by {rdsOnOhm} Ω.",
        ],
        "$P_{\\mathrm{MOSFET}} = I_{\\mathrm{load}}^2 \\cdot {rdsOnOhm}$ W.",
        "(vddV / (rLoadOhm + rdsOnOhm))^2 * rdsOnOhm",
        [
          {
            value: "(vddV / (rLoadOhm + rdsOnOhm))^2 * rLoadOhm",
            message: "That is power delivered to the load resistor, not heat wasted inside the MOSFET.",
          },
          {
            value: "(vddV / (rLoadOhm + rdsOnOhm)) * rdsOnOhm",
            message: "I · R gives V_DS(on) in volts; multiply by I one more time for watts.",
          },
          {
            value: "vddV^2 / rdsOnOhm",
            message: "Rload limits the current in series, so never apply the full VDD across RDS(on).",
          },
        ],
      ),
    ],
  };
}

function lowsideLoadEfficiencyProblem(): Problem {
  return {
    id: "lowside-load-efficiency",
    title: "Your turn: load power and switching efficiency",
    intro: "A {vddV} V actuator stage uses a low-side MOSFET with $R_{\\mathrm{DS(on)}} = {rdsOnMOhm}$ mΩ driving $R_{\\mathrm{load}} = {rLoadOhm}$ Ω. Find load current, load power, and efficiency (%).",
    generate: (rng) => ({ ...pick(rng, LOWSIDE_EFF_SETS) }),
    schematic: (v) =>
      mosfetSchematic({
        kind: "mosfet-circuit",
        mode: "lowside-switch",
        vddLabel: `VDD = ${v.vddV} V`,
        gateLabel: "Gate HIGH (ON)",
        drainLabel: `RDS(on) = ${v.rdsOnMOhm} mΩ`,
        loadLabel: `Rload = ${v.rLoadOhm} Ω`,
        statusText: "Power delivery & efficiency",
        highlight: "load",
      }),
    steps: [
      num(
        "iload",
        "What load current $I_{\\mathrm{load}}$ flows through the series circuit?",
        "A",
        [
          "Sum the load resistance and the switch on-resistance (converted from milliohms to ohms).",
          "I_load = VDD / (R_load + R_DS(on)).",
          "Divide {vddV} V by ({rLoadOhm} + {rdsOnOhm}) Ω.",
        ],
        "$I_{\\mathrm{load}} = {vddV} / ({rLoadOhm} + {rdsOnOhm})$ A.",
        "vddV / (rLoadOhm + rdsOnOhm)",
        [
          {
            value: "vddV / rLoadOhm",
            message: "Do not ignore RDS(on) in series with Rload.",
          },
          {
            value: "vddV / (rLoadOhm + rdsOnMOhm)",
            message: "Convert {rdsOnMOhm} mΩ into ohms before adding to Rload.",
          },
          {
            value: "vddV / rdsOnOhm",
            message: "Divide by the total series resistance Rload + RDS(on), not RDS(on) alone.",
          },
        ],
      ),
      num(
        "pload",
        "What useful power $P_{\\mathrm{load}} = I_{\\mathrm{load}}^2 R_{\\mathrm{load}}$ reaches the load?",
        "W",
        [
          "Compute power dissipated specifically across the load resistor using the series loop current.",
          "P_load = I_load^2 · R_load.",
          "Square your load current and multiply by {rLoadOhm} Ω.",
        ],
        "$P_{\\mathrm{load}} = I_{\\mathrm{load}}^2 \\cdot {rLoadOhm}$ W.",
        "(vddV / (rLoadOhm + rdsOnOhm))^2 * rLoadOhm",
        [
          {
            value: "(vddV / (rLoadOhm + rdsOnOhm))^2 * rdsOnOhm",
            message: "That is the MOSFET conduction loss; use Rload for the useful load power.",
          },
          {
            value: "vddV^2 / rLoadOhm",
            message: "Some voltage drops across RDS(on), so load voltage is slightly less than VDD.",
          },
          {
            value: "(vddV / (rLoadOhm + rdsOnOhm)) * vddV",
            message: "I_load · VDD is total supply power (load plus switch), not load power alone.",
          },
        ],
      ),
      num(
        "efficiency",
        "What is the switching stage efficiency (%) delivered to the load ($100 \\cdot P_{\\mathrm{load}} / P_{\\mathrm{total}}$)?",
        "",
        [
          "Efficiency compares useful load power against total supply power P_load + P_MOSFET.",
          "Because the same current passes through both parts, efficiency equals 100 · R_load / (R_load + R_DS(on)).",
          "Divide {rLoadOhm} Ω by ({rLoadOhm} + {rdsOnOhm}) Ω and multiply by one hundred.",
        ],
        "$\\eta = 100 \\cdot \\frac{{rLoadOhm}}{{rLoadOhm} + {rdsOnOhm}}\\%$.",
        "100 * rLoadOhm / (rLoadOhm + rdsOnOhm)",
        [
          {
            value: "rLoadOhm / (rLoadOhm + rdsOnOhm)",
            message: "The prompt asks for efficiency in percent (%): multiply the ratio by 100.",
          },
          {
            value: "100 * rdsOnOhm / (rLoadOhm + rdsOnOhm)",
            message: "That is the percentage wasted in the MOSFET switch rather than delivered to the load.",
          },
          {
            value: "100 * (rLoadOhm - rdsOnOhm) / (rLoadOhm + rdsOnOhm)",
            message: "Do not subtract MOSFET loss in the numerator: efficiency is P_load / P_total = Rload / (Rload + RDS(on)).",
          },
        ],
      ),
    ],
  };
}

// --- Lesson 4 problems ---

function guidedCmosLowInputProblem(): Problem {
  return {
    id: "guided-cmos-low-input",
    title: "Guided: CMOS inverter with a LOW input",
    intro: "A CMOS inverter runs on $V_{\\mathrm{DD}} = {vddV}$ V with $V_{\\mathrm{tn}} = {vtnV}$ V and $|V_{\\mathrm{tp}}| = {vtpMagV}$ V. The input sits at a logic LOW of $V_{\\mathrm{in}} = {vinV}$ V.",
    generate: (rng) => ({ ...pick(rng, CMOS_LOW_SETS) }),
    schematic: (v) =>
      mosfetSchematic({
        kind: "mosfet-circuit",
        mode: "cmos-inv",
        vddLabel: `VDD = ${v.vddV} V`,
        gateLabel: `Vin = ${v.vinV} V`,
        drainLabel: "Vout = ?",
        statusText: `Vtn=${v.vtnV}V · |Vtp|=${v.vtpMagV}V`,
        highlight: "gate",
      }),
    steps: [
      choice(
        "states",
        "At $V_{\\mathrm{in}} = {vinV}$ V (with $V_{\\mathrm{tn}} = {vtnV}$ V and $|V_{\\mathrm{tp}}| = {vtpMagV}$ V), which transistor conducts and which is in cutoff?",
        [
          { id: "pmos-on-nmos-off", label: "PMOS conducts, NMOS is cutoff" },
          { id: "nmos-on-pmos-off", label: "NMOS conducts, PMOS is cutoff" },
          { id: "both-on", label: "Both PMOS and NMOS conduct at once" },
          { id: "both-off", label: "Both PMOS and NMOS are in cutoff" },
        ],
        "pmos-on-nmos-off",
        [
          "Check NMOS with Vin > Vtn, and check PMOS with (VDD - Vin) > |Vtp|.",
          "When Vin sits below Vtn, the bottom pull-down stays off while the top pull-up sees a large gate-to-VDD drop.",
          "Determine which device turns ON and which stays OFF near ground.",
        ],
        "Since ${vinV} \\le {vtnV}$ V, NMOS is in cutoff; since ${vddV} - {vinV} > {vtpMagV}$ V, PMOS conducts.",
        {
          "nmos-on-pmos-off": "NMOS needs Vin > Vtn to turn on; here Vin is below Vtn.",
          "both-on": "Only inputs in the narrow middle window between Vtn and VDD - |Vtp| turn both devices on.",
          "both-off": "Since Vtn + |Vtp| < VDD, at least one transistor always conducts for any Vin in [0, VDD].",
        },
      ),
      num(
        "vout",
        "Once the inverter settles with one transistor open and one closed, what ideal static output voltage $V_{\\mathrm{out}}$ appears?",
        "V",
        [
          "The conducting upper PMOS connects the output node directly up to the supply rail while the NMOS is open.",
          "In static CMOS logic, a LOW input produces a full logic HIGH output equal to the supply rail.",
          "Enter the positive supply voltage specified in the problem.",
        ],
        "With PMOS conducting and NMOS in cutoff, the output pulls all the way up to $V_{\\mathrm{out}} = {vddV}$ V.",
        "vddV",
        [
          {
            value: "0",
            message: "Ground output occurs only when the bottom NMOS conducts and the PMOS is cutoff.",
          },
          {
            value: "vddV / 2",
            message: "Half-supply occurs only during transition when both devices conduct together.",
          },
          {
            value: "vddV - vtpMagV",
            message: "A pull-up PMOS has its source tied to VDD, so it pulls all the way to VDD with no threshold loss.",
          },
        ],
      ),
      num(
        "noise-margin",
        "How much positive input noise voltage above $V_{\\mathrm{in}} = {vinV}$ V can be added before the NMOS reaches $V_{\\mathrm{tn}} = {vtnV}$ V and begins turning on?",
        "V",
        [
          "Find the voltage gap between the current input level and the NMOS turn-on threshold.",
          "Margin = Vtn - Vin.",
          "Subtract the current input voltage from the NMOS threshold voltage.",
        ],
        "Adding $V_{\\mathrm{tn}} - V_{\\mathrm{in}} = {vtnV} - {vinV}$ V pushes the input right up to threshold.",
        "vtnV - vinV",
        [
          {
            value: "vtnV",
            message: "The input already sits at {vinV} V rather than ground, so subtract {vinV} V from Vtn.",
          },
          {
            value: "vtnV + vinV",
            message: "Subtract Vin from Vtn to measure the headroom remaining before Vtn.",
          },
          {
            value: "vddV - vinV - vtpMagV",
            message: "That checks the PMOS cutoff point rather than when the NMOS starts conducting.",
          },
        ],
      ),
    ],
  };
}

function cmosHighAndStaticProblem(): Problem {
  return {
    id: "cmos-high-and-static",
    title: "Your turn: HIGH input, zero static current, and PMOS cutoff limit",
    intro: "Drive the same CMOS inverter ($V_{\\mathrm{DD}} = {vddV}$ V, $V_{\\mathrm{tn}} = {vtnV}$ V, $|V_{\\mathrm{tp}}| = {vtpMagV}$ V) with a logic HIGH input $V_{\\mathrm{in}} = {vinV}$ V.",
    generate: (rng) => ({ ...pick(rng, CMOS_HIGH_SETS) }),
    schematic: (v) =>
      mosfetSchematic({
        kind: "mosfet-circuit",
        mode: "cmos-inv",
        vddLabel: `VDD = ${v.vddV} V`,
        gateLabel: `Vin = ${v.vinV} V`,
        drainLabel: "Vout = ?",
        statusText: `Vtn=${v.vtnV}V · |Vtp|=${v.vtpMagV}V`,
        highlight: "switch",
      }),
    steps: [
      choice(
        "states",
        "At $V_{\\mathrm{in}} = {vinV}$ V, test both $V_{\\mathrm{GS,n}} = V_{\\mathrm{in}}$ and $|V_{\\mathrm{GS,p}}| = V_{\\mathrm{DD}} - V_{\\mathrm{in}}$. Which transistor state holds?",
        [
          { id: "nmos-on-pmos-off", label: "NMOS conducts, PMOS is cutoff" },
          { id: "pmos-on-nmos-off", label: "PMOS conducts, NMOS is cutoff" },
          { id: "both-on", label: "Both PMOS and NMOS conduct at once" },
          { id: "both-off", label: "Both PMOS and NMOS are in cutoff" },
        ],
        "nmos-on-pmos-off",
        [
          "Check NMOS with Vin > Vtn and PMOS with (VDD - Vin) > |Vtp|.",
          "Near VDD, the pull-down NMOS turns strongly ON while the upper PMOS gate-to-source magnitude falls below |Vtp|.",
          "Choose the combination where the pull-down path closes and the pull-up opens.",
        ],
        "Because ${vinV} > {vtnV}$ V and ${vddV} - {vinV} \\le {vtpMagV}$ V, NMOS conducts and PMOS is cutoff.",
        {
          "pmos-on-nmos-off": "With Vin near VDD, VDD - Vin is below |Vtp|, so the PMOS cannot conduct.",
          "both-on": "Because VDD - Vin ≤ |Vtp|, the PMOS is completely turned off.",
          "both-off": "Since Vin > Vtn, the bottom NMOS conducts strongly.",
        },
      ),
      num(
        "vout",
        "What ideal static output voltage $V_{\\mathrm{out}}$ does the inverter hold?",
        "V",
        [
          "The pull-up PMOS is open while the conducting NMOS connects the output node to the reference rail.",
          "With the pull-down switch closed and pull-up open, Vout settles at ground potential.",
          "Enter ground potential in volts.",
        ],
        "With NMOS conducting and PMOS in cutoff, the output pulls all the way down to ground potential.",
        "0",
        [
          {
            value: "vddV",
            message: "The PMOS is in cutoff and cannot pull the output up to VDD.",
          },
          {
            value: "vtnV",
            message: "As Vout falls, the grounded-source NMOS stays in deep triode and pulls all the way down rather than stopping at Vtn.",
          },
          {
            value: "vddV / 2",
            message: "Mid-rail output occurs only when both transistors conduct simultaneously.",
          },
        ],
      ),
      num(
        "static-i",
        "Ignoring tiny sub-threshold leakage, what steady DC supply current flows from $V_{\\mathrm{DD}}$ to ground while holding this static output?",
        "A",
        [
          "Trace the series path from VDD down through the PMOS and NMOS to ground.",
          "Because the upper PMOS is in cutoff, the series supply path is an open circuit.",
          "With a series switch completely open and insulated gates drawing no steady current, enter the DC current in amps.",
        ],
        "Because the PMOS is in cutoff and the gates draw no DC current, steady static supply current is $0$ A.",
        "0",
        [
          {
            value: "vddV / 1000",
            message: "No steady DC current flows when one of the two series CMOS devices is in cutoff.",
          },
          {
            value: "vinV / 1000",
            message: "MOSFET gates are insulated by oxide and draw no steady input current.",
          },
        ],
      ),
      num(
        "min-high-vin",
        "To keep the PMOS strictly in cutoff (no crowbar current), what minimum input voltage $V_{\\mathrm{in,min}} = V_{\\mathrm{DD}} - |V_{\\mathrm{tp}}|$ must a logic HIGH maintain?",
        "V",
        [
          "PMOS stays in cutoff while VDD - Vin does not exceed |Vtp|.",
          "Rearrange VDD - Vin ≤ |Vtp| to solve for the lowest valid Vin.",
          "Subtract |Vtp| from VDD.",
        ],
        "$V_{\\mathrm{in,min}} = {vddV} - {vtpMagV}$ V.",
        "vddV - vtpMagV",
        [
          {
            value: "vtpMagV",
            message: "PMOS source sits at VDD rather than ground, so measure down from VDD: VDD - |Vtp|.",
          },
          {
            value: "vddV - vtnV",
            message: "Use the PMOS threshold |Vtp|, not the NMOS threshold Vtn, to cut off the PMOS.",
          },
          {
            value: "vddV + vtpMagV",
            message: "Input voltage remains inside [0, VDD]; subtract |Vtp| from VDD.",
          },
        ],
      ),
    ],
  };
}

// --- Lesson 5 (Boss) problems ---

function bossCmosLowsideSwitchProblem(): Problem {
  return {
    id: "boss-cmos-lowside-switch",
    title: "Boss part 1: CMOS gate input driving a low-side power switch",
    intro: "A CMOS inverter on $V_{\\mathrm{logic}} = {vLogic}$ V ($V_{\\mathrm{tn}} = {vtnV}$ V, $|V_{\\mathrm{tp}}| = {vtpMagV}$ V) receives $V_{\\mathrm{in}} = {vinV}$ V and drives the gate of a low-side power NMOS ($R_{\\mathrm{DS(on)}} = {rdsOnMOhm}$ mΩ, $V_{\\mathrm{th,pwr}} = {vthPwr}$ V) switching $R_{\\mathrm{load}} = {rLoadOhm}$ Ω on $V_{\\mathrm{DD}} = {vddV}$ V.",
    generate: (rng) => ({ ...pick(rng, BOSS_SWITCH_SETS) }),
    schematic: (v) =>
      mosfetSchematic({
        kind: "mosfet-circuit",
        mode: "hbridge-boss",
        vddLabel: `VDD = ${v.vddV} V`,
        gateLabel: `Vin = ${v.vinV} V`,
        drainLabel: `RDS(on) = ${v.rdsOnMOhm} mΩ`,
        loadLabel: `Rload = ${v.rLoadOhm} Ω`,
        statusText: `CMOS Vlogic = ${v.vLogic} V`,
        highlight: "switch",
      }),
    steps: [
      choice(
        "cmos-and-region",
        "With CMOS input $V_{\\mathrm{in}} = {vinV}$ V and the load holding $V_{\\mathrm{DS}}$ well below $V_{\\mathrm{ov}}$, what CMOS state and power-NMOS region result?",
        [
          { id: "pmos-triode", label: "CMOS PMOS conducts (Vgate = Vlogic), driving the power NMOS into deep triode" },
          { id: "nmos-cutoff", label: "CMOS NMOS conducts (Vgate = 0 V), holding the power NMOS in cutoff" },
          { id: "pmos-sat", label: "CMOS PMOS conducts (Vgate = Vlogic), pushing the power NMOS into saturation" },
          { id: "both-off", label: "CMOS floats at mid-rail and puts the power NMOS in cutoff" },
        ],
        "pmos-triode",
        [
          "First check the CMOS inverter for Vin ≤ Vtn, then compare the resulting gate drive against Vth,pwr and VDS.",
          "LOW input turns the CMOS PMOS on to output Vlogic, which biases the power NMOS well above Vth,pwr with small VDS.",
          "Pair the active pull-up CMOS device with the low-drop switch operating region.",
        ],
        "Because ${vinV} \\le {vtnV}$ V, CMOS PMOS pulls the power gate to ${vLogic}\\text{ V} > {vthPwr}\\text{ V}$, and the small switch drop keeps the power NMOS in deep triode.",
        {
          "nmos-cutoff": "Vin is below Vtn, so the CMOS NMOS stays in cutoff and the PMOS pulls the gate HIGH.",
          "pmos-sat": "A closed switch has VDS(on) much smaller than Vov, which puts it in deep triode rather than saturation.",
          "both-off": "Since Vin ≤ Vtn and Vlogic - Vin > |Vtp|, the PMOS conducts solidly to Vlogic.",
        },
      ),
      num(
        "iload",
        "Now solve the power stage ($V_{\\mathrm{DD}} = {vddV}$ V, $R_{\\mathrm{load}} = {rLoadOhm}$ Ω, $R_{\\mathrm{DS(on)}} = {rdsOnMOhm}$ mΩ). What load current $I_{\\mathrm{load}}$ flows?",
        "A",
        [
          "Convert milliohms to ohms and sum both series resistances across VDD.",
          "I_load = VDD / (R_load + R_DS(on)).",
          "Divide {vddV} V by ({rLoadOhm} + {rdsOnOhm}) Ω.",
        ],
        "$I_{\\mathrm{load}} = {vddV} / ({rLoadOhm} + {rdsOnOhm})$ A.",
        "vddV / (rLoadOhm + rdsOnOhm)",
        [
          {
            value: "vddV / rLoadOhm",
            message: "Remember to include switch resistance RDS(on) in series with Rload.",
          },
          {
            value: "vddV / (rLoadOhm + rdsOnMOhm)",
            message: "Convert {rdsOnMOhm} mΩ to ohms before adding to Rload.",
          },
          {
            value: "vddV / rdsOnOhm",
            message: "Rload limits current in series; divide by Rload + RDS(on).",
          },
        ],
      ),
      num(
        "vdson",
        "What on-state drain-source voltage $V_{\\mathrm{DS(on)}}$ appears across the power MOSFET?",
        "V",
        [
          "Use Ohm's law on the MOSFET switch resistance alone.",
          "V_DS(on) = I_load · R_DS(on).",
          "Multiply your load current by {rdsOnOhm} Ω.",
        ],
        "$V_{\\mathrm{DS(on)}} = I_{\\mathrm{load}} \\cdot {rdsOnOhm}$ V.",
        "(vddV / (rLoadOhm + rdsOnOhm)) * rdsOnOhm",
        [
          {
            value: "(vddV / (rLoadOhm + rdsOnOhm)) * rLoadOhm",
            message: "That is the load resistor voltage, not the drop across the switch.",
          },
          {
            value: "vLogic - vthPwr",
            message: "Vov = Vlogic - Vth,pwr is overdrive, whereas deep-triode V_DS(on) = I_load · RDS(on).",
          },
          {
            value: "(vddV / (rLoadOhm + rdsOnOhm)) * rdsOnMOhm",
            message: "Convert milliohms to ohms before multiplying by amps.",
          },
        ],
      ),
      num(
        "pmosfet",
        "What conduction loss $P_{\\mathrm{MOSFET}}$ heats the low-side power switch?",
        "W",
        [
          "Multiply squared load current by RDS(on), or multiply load current by V_DS(on).",
          "P_MOSFET = I_load^2 · R_DS(on).",
          "Square your load current and multiply by {rdsOnOhm} Ω.",
        ],
        "$P_{\\mathrm{MOSFET}} = I_{\\mathrm{load}}^2 \\cdot {rdsOnOhm}$ W.",
        "(vddV / (rLoadOhm + rdsOnOhm))^2 * rdsOnOhm",
        [
          {
            value: "(vddV / (rLoadOhm + rdsOnOhm))^2 * rLoadOhm",
            message: "That is power delivered to the load; use RDS(on) for switch heat.",
          },
          {
            value: "(vddV / (rLoadOhm + rdsOnOhm)) * rdsOnOhm",
            message: "I · R is V_DS(on) in volts; multiply by I_load again for watts.",
          },
          {
            value: "vddV * (vddV / (rLoadOhm + rdsOnOhm))",
            message: "That is total power drawn from VDD (load plus switch).",
          },
        ],
      ),
      num(
        "efficiency",
        "What overall switching efficiency (%) reaches the load?",
        "",
        [
          "Compare useful load power against total supply power.",
          "With one series current, efficiency (%) = 100 · R_load / (R_load + R_DS(on)).",
          "Divide {rLoadOhm} Ω by ({rLoadOhm} + {rdsOnOhm}) Ω and multiply by one hundred.",
        ],
        "$\\eta = 100 \\cdot \\frac{{rLoadOhm}}{{rLoadOhm} + {rdsOnOhm}}\\%$.",
        "100 * rLoadOhm / (rLoadOhm + rdsOnOhm)",
        [
          {
            value: "rLoadOhm / (rLoadOhm + rdsOnOhm)",
            message: "Multiply the ratio by 100 to enter efficiency in percent (%).",
          },
          {
            value: "100 * rdsOnOhm / (rLoadOhm + rdsOnOhm)",
            message: "That is the fraction lost in the MOSFET rather than delivered to Rload.",
          },
          {
            value: "100 * (vddV - vLogic) / vddV",
            message: "Power-stage efficiency depends on Rload vs. RDS(on), not the gate supply ratio.",
          },
        ],
      ),
    ],
  };
}

function bossDriverBiasVerifyProblem(): Problem {
  return {
    id: "boss-driver-bias-verify",
    title: "Boss part 2: active NMOS drain-bias check and region verification",
    intro: "An active pre-driver NMOS stage is biased at $V_{\\mathrm{GS}} = {vgsV}$ V with $V_{\\mathrm{th}} = {vthV}$ V, $k_n = {knMa}$ mA/V², $R_{\\mathrm{D}} = {rdK}$ kΩ, and $V_{\\mathrm{DD}} = {vddV}$ V. Verify overdrive, current, $V_{\\mathrm{DS}}$, operating region, and dissipation.",
    generate: (rng) => ({ ...pick(rng, BOSS_BIAS_SETS) }),
    schematic: (v) =>
      mosfetSchematic({
        kind: "mosfet-circuit",
        mode: "hbridge-boss",
        vddLabel: `VDD = ${v.vddV} V`,
        gateLabel: `VGS = ${v.vgsV} V`,
        drainLabel: "VDS = ? · ID = ?",
        loadLabel: `RD = ${formatQty(v.rdOhm, "Ω")}`,
        statusText: `Vth = ${v.vthV} V · kn = ${v.knMa} mA/V²`,
        highlight: "drain",
      }),
    steps: [
      num(
        "vov",
        "What overdrive voltage $V_{\\mathrm{ov}}$ does the gate bias ($V_{\\mathrm{GS}} = {vgsV}$ V, $V_{\\mathrm{th}} = {vthV}$ V) establish?",
        "V",
        [
          "Find the excess gate voltage above threshold.",
          "Vov = VGS - Vth.",
          "Subtract {vthV} V from {vgsV} V.",
        ],
        "$V_{\\mathrm{ov}} = {vgsV} - {vthV}$ V.",
        "vgsV - vthV",
        [
          {
            value: "vgsV + vthV",
            message: "Subtract Vth from VGS rather than adding.",
          },
          {
            value: "vgsV",
            message: "Subtract the threshold voltage Vth from VGS.",
          },
          {
            value: "vthV - vgsV",
            message: "Overdrive is VGS - Vth, not Vth - VGS.",
          },
        ],
      ),
      num(
        "id",
        "Assuming saturation ($k_n = {knMa}$ mA/V²), what drain current $I_{\\mathrm{D}}$ flows?",
        "A",
        [
          "Convert kn from mA/V^2 to A/V^2 and apply the saturation square law.",
          "ID = 1/2 · kn · Vov^2.",
          "Multiply 0.5 by ({knMa} / 1000) and by Vov^2.",
        ],
        "$I_{\\mathrm{D}} = \\frac{1}{2}({knA})\\,V_{\\mathrm{ov}}^2$ A.",
        "0.5 * knA * (vgsV - vthV)^2",
        [
          {
            value: "knA * (vgsV - vthV)^2",
            message: "Keep the 1/2 factor in ID = 1/2 · kn · Vov^2.",
          },
          {
            value: "0.5 * knA * vgsV^2",
            message: "Square overdrive Vov = VGS - Vth rather than raw VGS.",
          },
          {
            value: "0.5 * knMa * (vgsV - vthV)^2",
            message: "Convert {knMa} mA/V^2 to A/V^2 (divide by 1000) or enter mA.",
          },
        ],
      ),
      num(
        "vds",
        "Using $V_{\\mathrm{DD}} = {vddV}$ V and $R_{\\mathrm{D}} = {rdK}$ kΩ, what drain-source voltage $V_{\\mathrm{DS}}$ appears?",
        "V",
        [
          "Apply KVL down from VDD across RD.",
          "VDS = VDD - ID · RD (with RD in ohms).",
          "Multiply your ID by {rdOhm} Ω and subtract from {vddV} V.",
        ],
        "$V_{\\mathrm{DS}} = {vddV} - I_{\\mathrm{D}} \\cdot {rdOhm}$ V.",
        "vddV - (0.5 * knA * (vgsV - vthV)^2) * rdOhm",
        [
          {
            value: "(0.5 * knA * (vgsV - vthV)^2) * rdOhm",
            message: "That is the drop across RD alone; subtract it from VDD to get VDS.",
          },
          {
            value: "vddV + (0.5 * knA * (vgsV - vthV)^2) * rdOhm",
            message: "Subtract ID · RD from VDD because drain current flows downward from the rail.",
          },
          {
            value: "vddV",
            message: "Current through RD drops the drain node below VDD.",
          },
        ],
      ),
      choice(
        "region",
        "Compare $V_{\\mathrm{DS}}$ against $V_{\\mathrm{ov}}$ to verify the operating region of the pre-driver NMOS.",
        [
          { id: "saturation", label: "Saturation — VGS > Vth and VDS ≥ Vov" },
          { id: "triode", label: "Triode — VDS dropped below Vov" },
          { id: "cutoff", label: "Cutoff — VGS ≤ Vth so ID = 0" },
          { id: "ohmic", label: "Short circuit — VDS = 0 V across the channel" },
        ],
        "saturation",
        [
          "Compare your computed VDS value directly with Vov.",
          "Saturation holds whenever VGS > Vth and VDS ≥ Vov.",
          "Check which side of Vov the drain-source voltage lies on.",
        ],
        "Because $V_{\\mathrm{DS}} \\ge V_{\\mathrm{ov}} > 0$, saturation is confirmed.",
        {
          triode: "Check VDS vs. Vov again: VDS stays safely at or above Vov.",
          cutoff: "VGS exceeds Vth so the transistor conducts in an active channel.",
          ohmic: "VDS remains substantially positive above ground.",
        },
      ),
      num(
        "pmosfet",
        "Finally, what static DC power $P_{\\mathrm{MOSFET}} = I_{\\mathrm{D}} V_{\\mathrm{DS}}$ does the pre-driver NMOS dissipate?",
        "W",
        [
          "Multiply the transistor drain current by its drain-source voltage.",
          "P_MOSFET = ID · VDS.",
          "Multiply your ID and VDS values from earlier.",
        ],
        "$P_{\\mathrm{MOSFET}} = I_{\\mathrm{D}} V_{\\mathrm{DS}}$ W.",
        "(0.5 * knA * (vgsV - vthV)^2) * (vddV - (0.5 * knA * (vgsV - vthV)^2) * rdOhm)",
        [
          {
            value: "(0.5 * knA * (vgsV - vthV)^2) * vddV",
            message: "ID · VDD is total supply power (MOSFET + RD). Multiply by VDS alone.",
          },
          {
            value: "((0.5 * knA * (vgsV - vthV)^2)^2) * rdOhm",
            message: "ID^2 · RD is the power wasted in RD, not in the MOSFET.",
          },
          {
            value: "(0.5 * knA * (vgsV - vthV)^2) * (vgsV - vthV)",
            message: "Multiply by actual VDS rather than overdrive Vov.",
          },
        ],
      ),
    ],
  };
}
