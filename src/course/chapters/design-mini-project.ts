import {
  E12_OHMS,
  ledResistorDesign,
  powerBudgetCheck,
  rcSizingForTimeConstant,
  sensorInterfaceDesign,
  worstCaseDividerBounds,
} from "../../lib/design-project";
import type { Rng } from "../../lib/rng";
import type { Chapter, ChoiceStep, NumStep, Problem } from "../types";

export const DESIGN_MINI_PROJECT_FOOTER =
  "Voltage Academy is a practice companion to your college coursework, not a replacement for it.";

/** Extra XP when the boss lesson is cleared without opening the solution on every step. */
export const DESIGN_MINI_PROJECT_BOSS_BONUS = 48;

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

// --- Curated parameter sets (verified for clean numbers, zero hint leaks, and distinct mistakes) ---

export const RAIL_BUDGET_SETS = [
  { vRail: 5, i1Ma: 120, i2Ma: 180, i3Ma: 100, railMaxW: 3.0, deratePct: 20 },
  { vRail: 5, i1Ma: 150, i2Ma: 200, i3Ma: 150, railMaxW: 4.0, deratePct: 20 },
  { vRail: 12, i1Ma: 80, i2Ma: 120, i3Ma: 50, railMaxW: 5.0, deratePct: 20 },
  { vRail: 12, i1Ma: 100, i2Ma: 150, i3Ma: 150, railMaxW: 8.0, deratePct: 25 },
  { vRail: 3.3, i1Ma: 120, i2Ma: 180, i3Ma: 100, railMaxW: 2.5, deratePct: 20 },
  { vRail: 9, i1Ma: 100, i2Ma: 140, i3Ma: 60, railMaxW: 4.5, deratePct: 20 },
] as const;

export const RAIL_OVERLOAD_SETS = [
  { vRail: 5, i1Ma: 120, i2Ma: 180, i3Ma: 300, railMaxW: 3.0, deratePct: 20 },
  { vRail: 5, i1Ma: 140, i2Ma: 160, i3Ma: 400, railMaxW: 3.5, deratePct: 20 },
  { vRail: 12, i1Ma: 100, i2Ma: 150, i3Ma: 250, railMaxW: 6.0, deratePct: 25 },
  { vRail: 12, i1Ma: 80, i2Ma: 120, i3Ma: 200, railMaxW: 5.0, deratePct: 20 },
  { vRail: 5, i1Ma: 100, i2Ma: 200, i3Ma: 350, railMaxW: 3.2, deratePct: 25 },
  { vRail: 9, i1Ma: 120, i2Ma: 130, i3Ma: 250, railMaxW: 5.0, deratePct: 20 },
] as const;

export const LED_E12_SETS = [
  { vsV: 5, vfV: 2.0, targetMa: 15, targetA: 0.015, belowE12: 180, nextUpE12: 270 },
  { vsV: 5, vfV: 1.8, targetMa: 20, targetA: 0.02, belowE12: 150, nextUpE12: 220 },
  { vsV: 9, vfV: 2.0, targetMa: 20, targetA: 0.02, belowE12: 330, nextUpE12: 470 },
  { vsV: 12, vfV: 2.0, targetMa: 20, targetA: 0.02, belowE12: 470, nextUpE12: 680 },
  { vsV: 9, vfV: 3.0, targetMa: 15, targetA: 0.015, belowE12: 390, nextUpE12: 560 },
  { vsV: 12, vfV: 3.2, targetMa: 10, targetA: 0.01, belowE12: 820, nextUpE12: 1200 },
] as const;

export const LED_POWER_SETS = [
  { vsV: 24, vfV: 2.0, targetMa: 25, targetA: 0.025, belowE12: 820 },
  { vsV: 22, vfV: 3.0, targetMa: 20, targetA: 0.02, belowE12: 820 },
  { vsV: 25, vfV: 2.5, targetMa: 20, targetA: 0.02, belowE12: 1000 },
  { vsV: 21, vfV: 3.0, targetMa: 20, targetA: 0.02, belowE12: 820 },
  { vsV: 28, vfV: 2.0, targetMa: 20, targetA: 0.02, belowE12: 1200 },
  { vsV: 18, vfV: 2.0, targetMa: 25, targetA: 0.025, belowE12: 560 },
] as const;

export const RC_FILTER_SETS = [
  { tauMs: 2, tauReqS: 0.002, rK: 4, rOhm: 4000, tolPct: 10, tolFrac: 0.1 },
  { tauMs: 5, tauReqS: 0.005, rK: 10, rOhm: 10000, tolPct: 10, tolFrac: 0.1 },
  { tauMs: 4, tauReqS: 0.004, rK: 5, rOhm: 5000, tolPct: 5, tolFrac: 0.05 },
  { tauMs: 1, tauReqS: 0.001, rK: 2, rOhm: 2000, tolPct: 10, tolFrac: 0.1 },
  { tauMs: 3, tauReqS: 0.003, rK: 6, rOhm: 6000, tolPct: 5, tolFrac: 0.05 },
  { tauMs: 8, tauReqS: 0.008, rK: 10, rOhm: 10000, tolPct: 20, tolFrac: 0.2 },
] as const;

export const RC_MARGIN_SETS = [
  { tauMs: 2, tauReqS: 0.002, rK: 2, rOhm: 2000, tolPct: 10, tolFrac: 0.1, fSignalMinHz: 50 },
  { tauMs: 1, tauReqS: 0.001, rK: 4, rOhm: 4000, tolPct: 10, tolFrac: 0.1, fSignalMinHz: 100 },
  { tauMs: 2.5, tauReqS: 0.0025, rK: 5, rOhm: 5000, tolPct: 10, tolFrac: 0.1, fSignalMinHz: 45 },
  { tauMs: 4, tauReqS: 0.004, rK: 8, rOhm: 8000, tolPct: 5, tolFrac: 0.05, fSignalMinHz: 30 },
  { tauMs: 5, tauReqS: 0.005, rK: 5, rOhm: 5000, tolPct: 5, tolFrac: 0.05, fSignalMinHz: 25 },
] as const;

export const DIVIDER_TOL_SETS = [
  { vsV: 10, rTopK: 6, rBotK: 4, rTopOhm: 6000, rBotOhm: 4000, tolPct: 10, tolFrac: 0.1 },
  { vsV: 12, rTopK: 8, rBotK: 4, rTopOhm: 8000, rBotOhm: 4000, tolPct: 10, tolFrac: 0.1 },
  { vsV: 15, rTopK: 10, rBotK: 2, rTopOhm: 10000, rBotOhm: 2000, tolPct: 5, tolFrac: 0.05 },
  { vsV: 9, rTopK: 6, rBotK: 3, rTopOhm: 6000, rBotOhm: 3000, tolPct: 10, tolFrac: 0.1 },
  { vsV: 12, rTopK: 9, rBotK: 3, rTopOhm: 9000, rBotOhm: 3000, tolPct: 5, tolFrac: 0.05 },
  { vsV: 10, rTopK: 7.5, rBotK: 2.5, rTopOhm: 7500, rBotOhm: 2500, tolPct: 10, tolFrac: 0.1 },
] as const;

export const DIVIDER_CURRENT_SETS = [
  { vsV: 12, rTopK: 9, rBotK: 3, rTopOhm: 9000, rBotOhm: 3000, tolPct: 10, tolFrac: 0.1 },
  { vsV: 15, rTopK: 10, rBotK: 2.5, rTopOhm: 10000, rBotOhm: 2500, tolPct: 10, tolFrac: 0.1 },
  { vsV: 10, rTopK: 8, rBotK: 2, rTopOhm: 8000, rBotOhm: 2000, tolPct: 10, tolFrac: 0.1 },
  { vsV: 24, rTopK: 15, rBotK: 5, rTopOhm: 15000, rBotOhm: 5000, tolPct: 5, tolFrac: 0.05 },
  { vsV: 18, rTopK: 12, rBotK: 4, rTopOhm: 12000, rBotOhm: 4000, tolPct: 10, tolFrac: 0.1 },
] as const;

export const BOSS_SENSOR_SETS = [
  { vSensorMax: 10, vAdcMax: 3.3, rTopK: 20, rTopOhm: 20000, cNf: 10, cFilterF: 10e-9, tolPct: 5, tolFrac: 0.05 },
  { vSensorMax: 12, vAdcMax: 3.3, rTopK: 27, rTopOhm: 27000, cNf: 10, cFilterF: 10e-9, tolPct: 5, tolFrac: 0.05 },
  { vSensorMax: 15, vAdcMax: 5.0, rTopK: 22, rTopOhm: 22000, cNf: 22, cFilterF: 22e-9, tolPct: 10, tolFrac: 0.1 },
  { vSensorMax: 12, vAdcMax: 5.0, rTopK: 15, rTopOhm: 15000, cNf: 47, cFilterF: 47e-9, tolPct: 10, tolFrac: 0.1 },
  { vSensorMax: 10, vAdcMax: 3.3, rTopK: 33, rTopOhm: 33000, cNf: 22, cFilterF: 22e-9, tolPct: 10, tolFrac: 0.1 },
  { vSensorMax: 15, vAdcMax: 3.3, rTopK: 39, rTopOhm: 39000, cNf: 15, cFilterF: 15e-9, tolPct: 5, tolFrac: 0.05 },
] as const;

export const BOSS_SIGN_OFF_SETS = [
  { vSensorMax: 10, vAdcMax: 3.3, rTopK: 20, rTopOhm: 20000, tolPct: 5, tolFrac: 0.05, rBotSafe: 8200, rBotUnsafe: 10000, rBotChosenK: 9.0 },
  { vSensorMax: 12, vAdcMax: 3.3, rTopK: 22, rTopOhm: 22000, tolPct: 5, tolFrac: 0.05, rBotSafe: 6800, rBotUnsafe: 8200, rBotChosenK: 7.6 },
  { vSensorMax: 15, vAdcMax: 5.0, rTopK: 22, rTopOhm: 22000, tolPct: 10, tolFrac: 0.1, rBotSafe: 8200, rBotUnsafe: 10000, rBotChosenK: 9.0 },
  { vSensorMax: 12, vAdcMax: 5.0, rTopK: 15, rTopOhm: 15000, tolPct: 10, tolFrac: 0.1, rBotSafe: 8200, rBotUnsafe: 10000, rBotChosenK: 8.8 },
  { vSensorMax: 10, vAdcMax: 3.3, rTopK: 15, rTopOhm: 15000, tolPct: 10, tolFrac: 0.1, rBotSafe: 5600, rBotUnsafe: 6800, rBotChosenK: 6.1 },
  { vSensorMax: 15, vAdcMax: 5.0, rTopK: 18, rTopOhm: 18000, tolPct: 10, tolFrac: 0.1, rBotSafe: 6800, rBotUnsafe: 8200, rBotChosenK: 7.4 },
] as const;

/**
 * Chapter 24: Model it: a design mini-project.
 * Requirements and power budgets, E12 LED current-limiting resistor design,
 * RC smoothing filter sizing, worst-case divider tolerance bounds,
 * and a sensor-to-ADC front-end boss.
 */
export const designMiniProjectChapter: Chapter = {
  id: "design-mini-project",
  number: 24,
  title: "Model it: a design mini-project",
  blurb:
    "Turn real-world specs into working hardware: power budgets with safety derating, standard E12 resistor picks, RC noise filtering, and worst-case tolerance checks.",
  college:
    "Circuits and systems design loop: requirements, power budgets, E12 sizing, RC smoothing, and worst-case tolerance verification.",
  topics: [
    "Requirements & power budgets",
    "LED driver & E12 values",
    "RC smoothing filter sizing",
    "Tolerance bounds & ADC front-end",
  ],
  art: "design-budget",
  badge: "Bench Designer",
  lessons: [
    {
      id: "requirements-budget",
      title: "Requirements, constraints, and power budgets",
      minutes: 14,
      summary:
        "Translate design specs into total rail current, load power, derated allowable wattage, and positive design margin.",
      kind: "play",
      blocks: [
        { type: "art", art: "design-budget" },
        {
          type: "p",
          text: "Real circuit design never starts by pulling random resistors out of a drawer. It begins with a four-step engineering loop: state your requirements (what the board must do), list your constraints (limits you cannot break, such as regulator wattage, LED max current, or microcontroller pin ceilings), model the circuit using standard parts, and verify every worst-case corner.",
        },
        {
          type: "p",
          text: "Start with the power rail. Suppose a regulator at $V_{\\text{rail}}$ feeds multiple loads drawing currents $I_1, I_2, I_3$ quoted in milliamps. Convert milliamps to amps by dividing by $1000$, add the branch currents, and multiply by $V_{\\text{rail}}$ to find the total power demanded by the board:",
        },
        {
          type: "math",
          tex: "I_{\\text{total}} = \\sum I_k, \\qquad P_{\\text{total}} = V_{\\text{rail}}\\,I_{\\text{total}}",
        },
        {
          type: "p",
          text: "Never run a regulator right at $100\\%$ of its nameplate wattage. Heat buildup, enclosure airflow, and part tolerances chip away at safety headroom, so engineers apply a derating percentage $d$ (for example, $20\\%$ derating leaves $80\\%$ of rated capacity) and verify that the design margin stays positive:",
        },
        {
          type: "math",
          tex: "P_{\\text{allow}} = P_{\\text{max}}(1 - d), \\qquad P_{\\text{margin}} = P_{\\text{allow}} - P_{\\text{total}}",
        },
        {
          type: "p",
          text: "Worked check: a $5\\text{ V}$ regulator rated at $3.0\\text{ W}$ with $20\\%$ safety derating allows $P_{\\text{allow}} = 3.0 \\times 0.80 = 2.4\\text{ W}$. Three boards drawing $120\\text{ mA}$, $180\\text{ mA}$, and $100\\text{ mA}$ pull $400\\text{ mA} = 0.40\\text{ A}$, consuming $5 \\times 0.40 = 2.0\\text{ W}$ and leaving $+0.4\\text{ W}$ of healthy margin.",
        },
        {
          type: "callout",
          title: "Math pit stop: milliamps to amps before multiplying",
          text: "Datasheets list subsystem currents in milliamps (mA), while watts equal volts times amps. Convert total milliamps to amps by dividing by 1000 before computing rail power in watts.",
        },
        {
          type: "callout",
          title: "Before you start",
          text: DESIGN_MINI_PROJECT_FOOTER,
        },
      ],
      problems: [railBudgetCheckProblem(), railOverloadAuditProblem()],
    },
    {
      id: "led-driver-design",
      title: "LED current-limiting resistor and standard E12 values",
      minutes: 15,
      summary:
        "Calculate the exact current-limiting resistor, round up to a standard E12 value so LED current stays safe, and check 2x power derating.",
      kind: "play",
      blocks: [
        { type: "art", art: "design-led" },
        {
          type: "p",
          text: "Once an LED turns on, it holds a nearly constant forward voltage drop $V_F$ (around $1.8\\text{ V}$ to $3.3\\text{ V}$ depending on color) instead of following Ohm's law proportionally. Wiring an LED straight across a $5\\text{ V}$ rail lets excessive current surge through until the diode burns out. Placing a series resistor $R$ absorbs the extra voltage $(V_S - V_F)$ and sets your target current $I_{\\text{target}}$:",
        },
        {
          type: "math",
          tex: "R_{\\text{exact}} = \\frac{V_S - V_F}{I_{\\text{target}}}",
        },
        {
          type: "p",
          text: "Resistors are stocked in standard preferred series rather than every arbitrary ohm. The E12 series provides twelve values per decade: $10, 12, 15, 18, 22, 27, 33, 39, 47, 56, 68, 82$ multiplied by powers of $10$. Because smaller resistance allows higher current, always round UP to the smallest E12 resistor $R_{\\text{chosen}} \\ge R_{\\text{exact}}$ so actual current never exceeds your target cap:",
        },
        {
          type: "math",
          tex: "I_{\\text{actual}} = \\frac{V_S - V_F}{R_{\\text{chosen}}}, \\qquad P_R = I_{\\text{actual}}^2 R_{\\text{chosen}} = \\frac{(V_S - V_F)^2}{R_{\\text{chosen}}}",
        },
        {
          type: "p",
          text: "Do not stop at current—check resistor heat. Compute $P_R$, double it for a $2\\times$ thermal safety margin ($P_{\\text{req}} = 2\\,P_R$), and choose a standard resistor package ($0.125\\text{ W}$, $0.25\\text{ W}$, $0.5\\text{ W}$, $1\\text{ W}$, $2\\text{ W}$, or $5\\text{ W}$) rated above $2\\,P_R$. On $24\\text{ V}$ rails, a common quarter-watt resistor can easily overheat!",
        },
        {
          type: "callout",
          title: "Worked check: 5 V red indicator LED",
          text: "Aiming for 15 mA max through a 2.0 V LED on a 5 V rail gives exact resistance (5 - 2)/0.015 = 200 Ω. Since 200 Ω is not in E12, round UP from 180 Ω to 220 Ω. Actual current drops safely to 3/220 ≈ 13.64 mA, resistor heat is 9/220 ≈ 40.9 mW, and 2x derating needs 81.8 mW — comfortably inside a 0.125 W or 0.25 W resistor.",
        },
      ],
      problems: [ledE12SizingProblem(), ledWattageDeratingProblem()],
    },
    {
      id: "rc-filter-sizing",
      title: "RC smoothing filter and time-constant sizing",
      minutes: 15,
      summary:
        "Size a smoothing capacitor from target time constant τ = RC, compute the -3 dB cutoff frequency, and find worst-case lowest cutoff under tolerance.",
      kind: "play",
      blocks: [
        { type: "art", art: "design-rc" },
        {
          type: "p",
          text: "Real sensor lines pick up switching ripple and high-frequency buzz on their way to a microcontroller. Placing a series resistor $R$ ahead of a shunt capacitor $C$ to ground forms an RC low-pass smoothing filter. Its response speed is governed by the time constant $\\tau = R C$. Given a required time constant $\\tau_{\\text{req}}$ and resistor $R$, solve directly for the exact capacitance and the $-3\\text{ dB}$ cutoff frequency $f_c$:",
        },
        {
          type: "math",
          tex: "C_{\\text{exact}} = \\frac{\\tau_{\\text{req}}}{R}, \\qquad f_c = \\frac{1}{2\\pi R C_{\\text{exact}}} = \\frac{1}{2\\pi \\tau_{\\text{req}}}",
        },
        {
          type: "p",
          text: "Real resistors and capacitors vary within their tolerance window $\\pm t$ (for instance, $\\pm 10\\%$ gives $t = 0.10$). Capacitance spans from $C_{\\min} = C_{\\text{exact}}(1 - t)$ to $C_{\\max} = C_{\\text{exact}}(1 + t)$. When both $R$ and $C$ drift to their upper tolerance extremes together, the time constant stretches to $R(1 + t)\\,C_{\\max}$ and drags the cutoff frequency down to its lowest worst-case value:",
        },
        {
          type: "math",
          tex: "C_{\\min} = C_{\\text{exact}}(1 - t), \\qquad C_{\\max} = C_{\\text{exact}}(1 + t), \\qquad f_{c,\\text{worst}} = \\frac{1}{2\\pi\\,R(1 + t)\\,C_{\\max}} = \\frac{f_c}{(1 + t)^2}",
        },
        {
          type: "callout",
          title: "Math pit stop: quick prefix pair kΩ × µF = ms",
          text: "Since 10³ Ω × 10⁻⁶ F = 10⁻³ s, multiplying kilohms by microfarads yields milliseconds immediately—or dividing milliseconds by kilohms gives microfarads. Always convert back to seconds and farads when computing cutoff frequency in hertz.",
        },
      ],
      problems: [rcTauAndCutoffProblem(), rcNoiseCornerProblem()],
    },
    {
      id: "tolerance-worst-case",
      title: "Component tolerances and worst-case bounds",
      minutes: 15,
      summary:
        "Push divider resistors to their opposing tolerance corners to derive V_min, V_max, and worst-case supply current.",
      kind: "play",
      blocks: [
        { type: "art", art: "design-tolerance" },
        {
          type: "p",
          text: "A resistor stamped $10\\text{ k}\\Omega \\pm 10\\%$ is only guaranteed to measure somewhere between $9.0\\text{ k}\\Omega$ and $11.0\\text{ k}\\Omega$. When two such resistors build a voltage divider $V_{\\text{out}} = V_S \\frac{R_{\\text{bot}}}{R_{\\text{top}} + R_{\\text{bot}}}$, their tolerances do not have to move together. Opposite shifts create the true worst-case voltage corners.",
        },
        {
          type: "p",
          text: "To force $V_{\\text{out}}$ as low as possible ($V_{\\min}$), let $R_{\\text{top}}$ go high ($1 + t$) while $R_{\\text{bot}}$ goes low ($1 - t$). To push $V_{\\text{out}}$ as high as possible ($V_{\\max}$), flip the corners—top low and bottom high:",
        },
        {
          type: "math",
          tex: "V_{\\min} = V_S\\,\\frac{R_{\\text{bot}}(1 - t)}{R_{\\text{top}}(1 + t) + R_{\\text{bot}}(1 - t)}, \\qquad V_{\\max} = V_S\\,\\frac{R_{\\text{bot}}(1 + t)}{R_{\\text{top}}(1 - t) + R_{\\text{bot}}(1 + t)}",
        },
        {
          type: "p",
          text: "Meanwhile, worst-case supply current happens when BOTH resistors hit their minimum tolerance $(1 - t)$ at once, shrinking the total series resistance:",
        },
        {
          type: "math",
          tex: "I_{\\max} = \\frac{V_S}{(R_{\\text{top}} + R_{\\text{bot}})(1 - t)}",
        },
        {
          type: "callout",
          title: "Never scale V_nom linearly by ±tol",
          text: "Multiplying nominal V_out by (1 + t) underestimates the true divider swing whenever R_top is larger than R_bot, because both numerator and denominator shift in opposite directions. Always plug the corner resistances into the divider equation.",
        },
      ],
      problems: [dividerWorstCaseCornersProblem(), dividerCurrentAndBoundsProblem()],
    },
    {
      id: "boss-sensor-interface",
      title: "Boss: sensor-to-ADC interface stage",
      minutes: 18,
      summary:
        "Design a tolerance-safe industrial sensor divider for a 3.3 V or 5.0 V ADC, verify RC cutoff using Thévenin resistance, and round safely in E12.",
      kind: "play",
      boss: true,
      blocks: [
        { type: "art", art: "design-boss" },
        {
          type: "p",
          text: "An industrial sensor outputs up to $V_{\\text{sensor,max}}$ ($10\\text{ V}$, $12\\text{ V}$, or $15\\text{ V}$), while your microcontroller ADC input breaks above $V_{\\text{ADC,max}}$ ($3.3\\text{ V}$ or $5.0\\text{ V}$). A two-resistor divider ($R_{\\text{top}}, R_{\\text{bot}}$) attenuates the sensor safely, and a filter capacitor $C_{\\text{filt}}$ across $R_{\\text{bot}}$ attenuates high-frequency noise.",
        },
        {
          type: "p",
          text: "Size $R_{\\text{bot,max}}$ right from the worst-case upper corner ($R_{\\text{top}}(1 - t)$ and $R_{\\text{bot}}(1 + t)$) so the ADC pin never exceeds $V_{\\text{ADC,max}}$ even when tolerances stack against you. Letting $k = V_{\\text{ADC,max}} / V_{\\text{sensor,max}}$:",
        },
        {
          type: "math",
          tex: "R_{\\text{bot,max}} = \\frac{k}{1 - k}\\,R_{\\text{top}}\\,\\frac{1 - t}{1 + t}",
        },
        {
          type: "p",
          text: "From the capacitor's view (zeroing the sensor input), $R_{\\text{top}}$ and $R_{\\text{bot}}$ sit in parallel to ground, giving Thévenin resistance $R_{\\text{th}} = R_{\\text{top}} \\parallel R_{\\text{bot}}$. That parallel equivalent sets the anti-aliasing time constant and cutoff frequency:",
        },
        {
          type: "math",
          tex: "R_{\\text{th}} = \\frac{R_{\\text{top}}\\,R_{\\text{bot}}}{R_{\\text{top}} + R_{\\text{bot}}}, \\qquad \\tau = R_{\\text{th}}\\,C_{\\text{filt}}, \\qquad f_c = \\frac{1}{2\\pi R_{\\text{th}} C_{\\text{filt}}}",
        },
        {
          type: "callout",
          title: "Badge",
          text: "Clearing both sensor-interface stages completes Chapter 24, pays the boss bonus on top of step XP (when at least one boss step is earned without opening the worked solution), and unlocks the Bench Designer badge.",
        },
      ],
      problems: [bossAdcDividerAndFilterProblem(), bossStandardE12VerificationProblem()],
    },
  ],
};

// --- Lesson 1 problems ---

function railBudgetCheckProblem(): Problem {
  return {
    id: "rail-budget-check",
    title: "Guided: rail current, load power, and derated margin",
    intro:
      "A ${vRail}$ V bench rail (nameplate limit ${railMaxW}$ W, {deratePct} percent safety derating) powers three boards drawing ${i1Ma}$ mA, ${i2Ma}$ mA, and ${i3Ma}$ mA.",
    generate: (rng) => ({ ...pick(rng, RAIL_BUDGET_SETS) }),
    schematic: (v) => {
      const budget = powerBudgetCheck(v.vRail!, [v.i1Ma!, v.i2Ma!, v.i3Ma!], v.railMaxW!, v.deratePct!);
      return {
        kind: "design-spec",
        volts: v.vRail!,
        resistors: [],
        designSpec: {
          kind: "design-spec",
          mode: "led-budget",
          vinLabel: `${v.vRail} V rail`,
          rLabel: "3 loads",
          loadLabel: `${v.i1Ma}/${v.i2Ma}/${v.i3Ma} mA`,
          targetLabel: `Max ${v.railMaxW} W (-${v.deratePct}%)`,
          statusText: budget.withinBudget ? "BUDGET CHECK" : "OVER LIMIT",
          highlight: "margin",
        },
        note: `${v.vRail} V power budget: ${v.i1Ma} mA + ${v.i2Ma} mA + ${v.i3Ma} mA against ${v.railMaxW} W (${v.deratePct}% derated)`,
      };
    },
    steps: [
      choice(
        "derate-purpose",
        "Why does the specification enforce a {deratePct} percent safety derating on the {railMaxW} W regulator instead of loading it straight up to {railMaxW} W?",
        [
          { id: "headroom", label: "To keep thermal headroom so heat and tolerances do not push the rail past its limit" },
          { id: "boost", label: "Because derating raises the {vRail} V output rail to compensate for line losses" },
          { id: "double", label: "Because milliamps double inside a regulator when three boards share one supply" },
          { id: "zero", label: "To force total load power to zero watts during steady operation" },
        ],
        "headroom",
        [
          "Think about what happens to regulator temperature and reliability near 100 percent rated wattage.",
          "Derating holds continuous load power comfortably below the thermal ceiling.",
          "Real components heat up and vary slightly from nominal specs, so reliable designs preserve power headroom.",
        ],
        "Safety derating reserves thermal headroom below the ${railMaxW}\\text{ W}$ nameplate ceiling so heat and component variation never overload the regulator.",
        {
          boost: "Derating is a power-limit margin on how much wattage you draw; it never increases the regulated voltage.",
          double: "Branch currents add linearly by KCL rather than doubling inside the regulator.",
          zero: "The rail still supplies real power to the three boards, capped below the derated wattage limit.",
        },
      ),
      num(
        "total-current",
        "Sum the three subsystem loads ({i1Ma} mA, {i2Ma} mA, and {i3Ma} mA) to find the total rail current in amps.",
        "A",
        [
          "Total current leaving the rail equals the sum of all parallel subsystem currents.",
          "Add the three milliamp draws first, then divide by 1000 to convert mA to A.",
          "Sum {i1Ma}, {i2Ma}, and {i3Ma} in milliamps, then shift the decimal three places left for amps.",
        ],
        "Total current is $I_{\\text{total}} = ({i1Ma} + {i2Ma} + {i3Ma})\\text{ mA} / 1000$ A.",
        "(i1Ma + i2Ma + i3Ma) / 1000",
        [
          {
            value: "i1Ma + i2Ma + i3Ma",
            message: "Those numbers are in milliamps—divide by 1000 to convert to amps (or enter mA with the unit).",
          },
          {
            value: "(i1Ma + i2Ma) / 1000",
            message: "Include all three subsystem currents on the rail, not only the first two.",
          },
          {
            value: "(i1Ma + i2Ma + i3Ma) / 100",
            message: "Milli means thousandths (divide by 1000), not hundredths.",
          },
        ],
      ),
      num(
        "total-power",
        "At $V_{\\text{rail}} = {vRail}$ V, what total electrical power $P_{\\text{total}}$ do the three loads consume together?",
        "W",
        [
          "Rail power equals rail voltage multiplied by total rail current in amps.",
          "Compute P_total = V_rail times I_total.",
          "Multiply {vRail} V by the total current in amps from the previous step.",
        ],
        "$P_{\\text{total}} = {vRail}\\text{ V} \\times I_{\\text{total}}$ watts.",
        "vRail * (i1Ma + i2Ma + i3Ma) / 1000",
        [
          {
            value: "vRail * (i1Ma + i2Ma + i3Ma)",
            message: "You multiplied volts by milliamps instead of amps—divide by 1000 to get watts.",
          },
          {
            value: "vRail / ((i1Ma + i2Ma + i3Ma) / 1000)",
            message: "Power is the product V times I, not the ratio V / I.",
          },
          {
            value: "vRail * (i1Ma + i2Ma) / 1000",
            message: "Include the third subsystem current when finding total rail power.",
          },
        ],
      ),
      num(
        "allowable-power",
        "With a {deratePct} percent safety derating applied to the {railMaxW} W regulator limit, what is the maximum allowable load power $P_{\\text{allow}}$?",
        "W",
        [
          "Derating removes {deratePct} percent from the nameplate limit so the supply runs cooler.",
          "Multiply nameplate max power by (1 minus derating fraction).",
          "Subtract {deratePct} hundredths from one, then multiply that factor by {railMaxW} W.",
        ],
        "$P_{\\text{allow}} = {railMaxW}(1 - {deratePct}/100)$ W.",
        "railMaxW * (1 - deratePct / 100)",
        [
          {
            value: "railMaxW",
            message: "{railMaxW} W is the raw nameplate max before applying the {deratePct} percent derating.",
          },
          {
            value: "railMaxW * (deratePct / 100)",
            message: "That gives the reserved safety margin itself, not the remaining allowable load power.",
          },
          {
            value: "railMaxW * (1 + deratePct / 100)",
            message: "Safety derating lowers the allowable power limit below nameplate max—subtract instead of adding.",
          },
        ],
      ),
      num(
        "budget-margin",
        "What is the remaining power design margin $P_{\\text{margin}} = P_{\\text{allow}} - P_{\\text{total}}$?",
        "W",
        [
          "Design margin measures how many watts remain between actual load power and the derated limit.",
          "Subtract P_total from P_allow.",
          "Take the allowable power from the previous step and subtract total load power from earlier.",
        ],
        "$P_{\\text{margin}} = P_{\\text{allow}} - P_{\\text{total}}$ watts—positive headroom confirms the rail clears budget.",
        "railMaxW * (1 - deratePct / 100) - vRail * (i1Ma + i2Ma + i3Ma) / 1000",
        [
          {
            value: "railMaxW - vRail * (i1Ma + i2Ma + i3Ma) / 1000",
            message: "Compare load power against the derated allowable limit rather than the raw nameplate limit.",
          },
          {
            value: "vRail * (i1Ma + i2Ma + i3Ma) / 1000 - railMaxW * (1 - deratePct / 100)",
            message: "Margin is allowable power minus actual load power, so a passing rail has a positive margin.",
          },
          {
            value: "railMaxW * (1 - deratePct / 100) + vRail * (i1Ma + i2Ma + i3Ma) / 1000",
            message: "Subtract total load power from allowable power instead of adding the two wattages.",
          },
        ],
      ),
    ],
  };
}

function railOverloadAuditProblem(): Problem {
  return {
    id: "rail-overload-audit",
    title: "Your turn: spotting an over-budget rail",
    intro:
      "A ${vRail}$ V system rail (rated ${railMaxW}$ W with {deratePct} percent derating) feeds a microcontroller (${i1Ma}$ mA), sensors (${i2Ma}$ mA), and a radio module (${i3Ma}$ mA). Audit the budget.",
    generate: (rng) => ({ ...pick(rng, RAIL_OVERLOAD_SETS) }),
    schematic: (v) => {
      const budget = powerBudgetCheck(v.vRail!, [v.i1Ma!, v.i2Ma!, v.i3Ma!], v.railMaxW!, v.deratePct!);
      return {
        kind: "design-spec",
        volts: v.vRail!,
        resistors: [],
        designSpec: {
          kind: "design-spec",
          mode: "led-budget",
          vinLabel: `${v.vRail} V rail`,
          rLabel: "3 loads",
          loadLabel: `${v.i1Ma}/${v.i2Ma}/${v.i3Ma} mA`,
          targetLabel: `Max ${v.railMaxW} W (-${v.deratePct}%)`,
          statusText: budget.withinBudget ? "PASS" : "AUDIT MARGIN",
          highlight: "margin",
        },
        note: `${v.vRail} V overload audit: ${v.i1Ma} mA + ${v.i2Ma} mA + ${v.i3Ma} mA against ${v.railMaxW} W (${v.deratePct}% derated)`,
      };
    },
    steps: [
      num(
        "allowable-w",
        "First find the derated allowable power $P_{\\text{allow}}$ for the {railMaxW} W regulator with {deratePct} percent safety derating.",
        "W",
        [
          "Multiply the regulator nameplate rating by the usable fraction left after derating.",
          "P_allow = P_max times (1 minus derating fraction).",
          "Subtract {deratePct} hundredths from one and multiply by {railMaxW} W.",
        ],
        "$P_{\\text{allow}} = {railMaxW}(1 - {deratePct}/100)$ W.",
        "railMaxW * (1 - deratePct / 100)",
        [
          {
            value: "railMaxW",
            message: "Apply the {deratePct} percent derating instead of using the raw nameplate max.",
          },
          {
            value: "railMaxW * (deratePct / 100)",
            message: "That is the reserved margin, not the usable allowable load power.",
          },
          {
            value: "railMaxW * (1 + deratePct / 100)",
            message: "Derating reduces allowable wattage below {railMaxW} W.",
          },
        ],
      ),
      num(
        "total-w",
        "Next compute the total power $P_{\\text{total}}$ drawn at {vRail} V by all three loads ({i1Ma} mA, {i2Ma} mA, and {i3Ma} mA).",
        "W",
        [
          "Sum all three branch currents in milliamps and convert to amps before multiplying by voltage.",
          "P_total = V_rail times (sum of loads in amps).",
          "Divide the sum of {i1Ma}, {i2Ma}, and {i3Ma} by 1000, then multiply by {vRail} V.",
        ],
        "$P_{\\text{total}} = {vRail} \\times ({i1Ma} + {i2Ma} + {i3Ma}) / 1000$ W.",
        "vRail * (i1Ma + i2Ma + i3Ma) / 1000",
        [
          {
            value: "vRail * (i1Ma + i2Ma + i3Ma)",
            message: "Convert milliamps to amps (divide by 1000) so the product lands in watts.",
          },
          {
            value: "vRail * (i1Ma + i2Ma) / 1000",
            message: "Include the radio module load ({i3Ma} mA) in the total rail power.",
          },
          {
            value: "(i1Ma + i2Ma + i3Ma) / 1000",
            message: "That gives total current in amps; multiply by {vRail} V to get watts.",
          },
        ],
      ),
      num(
        "margin-w",
        "Compute the signed design margin $P_{\\text{margin}} = P_{\\text{allow}} - P_{\\text{total}}$. Enter a negative value if the rail exceeds its derated limit.",
        "W",
        [
          "Use the consistent margin definition: allowable power minus actual load power.",
          "P_margin = P_allow - P_total.",
          "Subtract the total load wattage from the derated allowable wattage you computed first.",
        ],
        "$P_{\\text{margin}} = P_{\\text{allow}} - P_{\\text{total}}$ W—a negative value flags a derated budget violation.",
        "railMaxW * (1 - deratePct / 100) - vRail * (i1Ma + i2Ma + i3Ma) / 1000",
        [
          {
            value: "vRail * (i1Ma + i2Ma + i3Ma) / 1000 - railMaxW * (1 - deratePct / 100)",
            message: "Keep the order P_allow minus P_total so an over-budget rail shows a negative margin.",
          },
          {
            value: "railMaxW - vRail * (i1Ma + i2Ma + i3Ma) / 1000",
            message: "Compare load power against the derated allowable limit, not the undiminished nameplate max.",
          },
          {
            value: "railMaxW * (1 - deratePct / 100) - vRail * (i1Ma + i2Ma) / 1000",
            message: "Include the radio module power when checking the full rail margin.",
          },
        ],
      ),
      choice(
        "budget-verdict",
        "Based on your signed margin, does this rail pass the derated power budget, and what engineering fix restores positive headroom?",
        [
          { id: "fail-fix", label: "Fails budget: upgrade the regulator rating or move the radio onto its own rail" },
          { id: "pass", label: "Passes budget: derating is optional whenever total watts stay near nameplate max" },
          { id: "series-r", label: "Fails budget: insert a series resistor on the supply line to burn extra watts" },
          { id: "parallel-wire", label: "Passes budget: wiring two ground return leads cuts load wattage in half" },
        ],
        "fail-fix",
        [
          "Check the sign of the margin you computed in the previous step.",
          "A negative margin means the loads violate the required safety derating.",
          "Either increase available supply capacity or shed heavy load onto a separate regulator.",
        ],
        "Because $P_{\\text{margin}} < 0$, the design fails its derated budget; either upgrade the regulator or move the heavy radio module to a dedicated rail.",
        {
          pass: "Derated budgets are hard reliability constraints, not optional suggestions—exceeding P_allow leaves zero thermal margin.",
          "series-r": "Adding a series resistor dissipates extra heat and sags rail voltage without reducing load demand.",
          "parallel-wire": "Adding return wires lowers trace resistance slightly but never halves the power drawn by active subsystems.",
        },
      ),
    ],
  };
}

// --- Lesson 2 problems ---

function ledE12SizingProblem(): Problem {
  return {
    id: "led-e12-sizing",
    title: "Guided: exact resistor, upward E12 pick, and actual current",
    intro:
      "Design a current-limiting resistor for an LED ($V_F = {vfV}$ V, max target ${targetMa}$ mA) on a $V_S = {vsV}$ V rail. Standard E12 decade values: 10, 12, 15, 18, 22, 27, 33, 39, 47, 56, 68, 82.",
    generate: (rng) => {
      const s = pick(rng, LED_E12_SETS);
      const design = ledResistorDesign(s.vsV, s.vfV, s.targetA, E12_OHMS);
      return {
        ...s,
        chosenE12: design.chosenOhm,
      };
    },
    schematic: (v) => {
      const design = ledResistorDesign(v.vsV!, v.vfV!, v.targetA!, E12_OHMS);
      return {
        kind: "design-spec",
        volts: v.vsV!,
        resistors: [{ label: "R", ohms: design.chosenOhm }],
        designSpec: {
          kind: "design-spec",
          mode: "led-budget",
          vinLabel: `Vs = ${v.vsV} V`,
          rLabel: "R = ? (E12)",
          loadLabel: `Vf = ${v.vfV} V`,
          targetLabel: `I <= ${v.targetMa} mA`,
          statusText: "ROUND UP E12",
          highlight: "series",
        },
        note: `LED driver: Vs = ${v.vsV} V, Vf = ${v.vfV} V, target <= ${v.targetMa} mA (E12 R = ${design.chosenOhm} Ω)`,
      };
    },
    steps: [
      num(
        "exact-r",
        "First compute the exact resistance $R_{\\text{exact}} = (V_S - V_F) / I_{\\text{target}}$ needed for {targetMa} mA at $V_S = {vsV}$ V and $V_F = {vfV}$ V.",
        "Ω",
        [
          "Only the remaining voltage (Vs minus Vf) sits across the series resistor.",
          "Convert target milliamps to amps, then divide (Vs minus Vf) by I_target.",
          "Subtract {vfV} V from {vsV} V, then divide by {targetA} A.",
        ],
        "$R_{\\text{exact}} = ({vsV} - {vfV}) / {targetA}$ Ω.",
        "(vsV - vfV) / targetA",
        [
          {
            value: "vsV / targetA",
            message: "Subtract the LED forward drop {vfV} V from {vsV} V before dividing by target current.",
          },
          {
            value: "(vsV + vfV) / targetA",
            message: "The LED uses up {vfV} V of the supply, leaving (Vs - Vf) across the resistor rather than (Vs + Vf).",
          },
          {
            value: "targetA / (vsV - vfV)",
            message: "Ohm's law gives R = V / I, not I / V.",
          },
        ],
      ),
      num(
        "chosen-e12",
        "Pick the standard E12 resistor value (from 10, 12, 15, 18, 22, 27, 33, 39, 47, 56, 68, 82 per decade) that keeps LED current safely at or below {targetMa} mA.",
        "Ω",
        [
          "Choosing a smaller resistor lets current climb above your {targetMa} mA ceiling.",
          "Round UP from the exact resistance to the nearest standard E12 step.",
          "Look at the two E12 decade entries bracketing your exact ohms and select the higher one.",
        ],
        "Rounding UP from $R_{\\text{exact}}$ to the nearest E12 step selects $R_{\\text{chosen}} = {chosenE12}\\ \\Omega$, guaranteeing $I_{\\text{actual}} \\le {targetMa}\\text{ mA}$.",
        "chosenE12",
        [
          {
            value: "belowE12",
            message: "Rounding down drops resistance below R_exact and pushes LED current above {targetMa} mA. Round UP in E12.",
          },
          {
            value: "(vsV - vfV) / targetA",
            message: "That exact resistance is not a standard E12 part—round up to the nearest E12 step.",
          },
          {
            value: "nextUpE12",
            message: "That E12 value is one step higher than necessary; pick the closest E12 value at or above R_exact.",
          },
        ],
      ),
      num(
        "actual-i",
        "Using your chosen {chosenE12} Ω standard resistor ($V_S = {vsV}$ V, $V_F = {vfV}$ V), what actual current $I_{\\text{actual}}$ flows through the LED?",
        "A",
        [
          "Current depends on the actual standard resistor installed on the board, not the unrounded ideal.",
          "I_actual = (Vs minus Vf) / R_chosen.",
          "Divide the resistor drop ({vsV} minus {vfV} V) by {chosenE12} Ω.",
        ],
        "$I_{\\text{actual}} = ({vsV} - {vfV}) / {chosenE12}$ A, safely below {targetMa} mA.",
        "(vsV - vfV) / chosenE12",
        [
          {
            value: "vsV / chosenE12",
            message: "Remember to subtract the {vfV} V LED drop from {vsV} V before dividing by {chosenE12} Ω.",
          },
          {
            value: "targetA",
            message: "Using the larger E12 resistor lowers actual current slightly below the {targetMa} mA target.",
          },
          {
            value: "(vsV - vfV) / belowE12",
            message: "Divide by the chosen upward E12 resistor ({chosenE12} Ω) rather than {belowE12} Ω.",
          },
        ],
      ),
      num(
        "resistor-power",
        "How much electrical power $P_R$ does the {chosenE12} Ω resistor dissipate as heat?",
        "W",
        [
          "Use the voltage across the resistor itself, not the LED drop or full supply.",
          "Compute P_R = I_actual squared times R_chosen, or (Vs minus Vf) squared over R_chosen.",
          "Square the resistor voltage drop ({vsV} minus {vfV} V) and divide by {chosenE12} Ω.",
        ],
        "$P_R = ({vsV} - {vfV})^2 / {chosenE12}$ W.",
        "((vsV - vfV)^2) / chosenE12",
        [
          {
            value: "(vsV^2) / chosenE12",
            message: "Only (Vs - Vf) drops across the resistor; the LED holds {vfV} V.",
          },
          {
            value: "vfV * (vsV - vfV) / chosenE12",
            message: "That computes the power inside the LED, not the resistor.",
          },
          {
            value: "(vsV - vfV) / chosenE12",
            message: "That is current in amps—multiply by the resistor drop ({vsV} - {vfV} V) to obtain watts.",
          },
        ],
      ),
    ],
  };
}

function ledWattageDeratingProblem(): Problem {
  return {
    id: "led-wattage-derating",
    title: "Your turn: high-rail LED and 2x thermal derating",
    intro:
      "An industrial panel LED ($V_F = {vfV}$ V, max target ${targetMa}$ mA) runs from a $V_S = {vsV}$ V supply rail. Standard E12 decade values: 10, 12, 15, 18, 22, 27, 33, 39, 47, 56, 68, 82.",
    generate: (rng) => {
      const s = pick(rng, LED_POWER_SETS);
      const design = ledResistorDesign(s.vsV, s.vfV, s.targetA, E12_OHMS);
      return {
        ...s,
        chosenE12: design.chosenOhm,
      };
    },
    schematic: (v) => {
      const design = ledResistorDesign(v.vsV!, v.vfV!, v.targetA!, E12_OHMS);
      return {
        kind: "design-spec",
        volts: v.vsV!,
        resistors: [{ label: "R", ohms: design.chosenOhm }],
        designSpec: {
          kind: "design-spec",
          mode: "led-budget",
          vinLabel: `Vs = ${v.vsV} V`,
          rLabel: "R = ? (E12)",
          loadLabel: `Vf = ${v.vfV} V`,
          targetLabel: `I <= ${v.targetMa} mA`,
          statusText: "2x WATTAGE CHECK",
          highlight: "series",
        },
        note: `Industrial LED on ${v.vsV} V rail: Vf = ${v.vfV} V, E12 R = ${design.chosenOhm} Ω, 2x derated check`,
      };
    },
    steps: [
      num(
        "chosen-e12",
        "Compute $(V_S - V_F) / I_{\\text{target}}$ for $V_S = {vsV}$ V, $V_F = {vfV}$ V, and {targetMa} mA, then pick the nearest upward E12 standard resistor.",
        "Ω",
        [
          "Find exact resistance from (Vs minus Vf) over target current in amps first.",
          "Round UP to the next value in the E12 list (10, 12, 15, 18, 22, 27, 33, 39, 47, 56, 68, 82 × 10ⁿ).",
          "Divide ({vsV} minus {vfV} V) by {targetA} A and take the E12 step immediately above it.",
        ],
        "Exact resistance $( {vsV} - {vfV} ) / {targetA}$ rounds UP in E12 to ${chosenE12}\\ \\Omega$.",
        "chosenE12",
        [
          {
            value: "(vsV - vfV) / targetA",
            message: "Round that exact resistance UP to a standard E12 value.",
          },
          {
            value: "belowE12",
            message: "Rounding down pushes LED current above {targetMa} mA—choose the E12 value above exact R.",
          },
          {
            value: "vsV / targetA",
            message: "Subtract the forward voltage {vfV} V from {vsV} V before finding the E12 resistor.",
          },
        ],
      ),
      num(
        "resistor-power",
        "With that {chosenE12} Ω resistor installed, how many watts $P_R$ does the resistor dissipate?",
        "W",
        [
          "Power equals the square of resistor voltage drop divided by the chosen E12 resistance.",
          "P_R = (Vs minus Vf)² / R_chosen.",
          "Square ({vsV} minus {vfV} V) and divide by {chosenE12} Ω.",
        ],
        "$P_R = ({vsV} - {vfV})^2 / {chosenE12}$ W.",
        "((vsV - vfV)^2) / chosenE12",
        [
          {
            value: "(vsV^2) / chosenE12",
            message: "Subtract {vfV} V from {vsV} V before squaring—only the excess drops across the resistor.",
          },
          {
            value: "vfV * (vsV - vfV) / chosenE12",
            message: "That gives the LED's power rather than the resistor's dissipation.",
          },
          {
            value: "(vsV - vfV) / chosenE12",
            message: "That gives actual current in amps; multiply by ({vsV} - {vfV} V) for watts.",
          },
        ],
      ),
      num(
        "derated-wattage",
        "Applying a 2x thermal safety factor, what minimum continuous wattage requirement $2\\,P_R$ must the resistor package clear?",
        "W",
        [
          "Thermal derating requires double the actual dissipated power.",
          "Multiply P_R from the previous step by 2.",
          "Double the resistor power dissipation you just calculated.",
        ],
        "Minimum 2x derated power rating is $2\\,P_R$ watts.",
        "2 * ((vsV - vfV)^2) / chosenE12",
        [
          {
            value: "((vsV - vfV)^2) / chosenE12",
            message: "Apply the 2x safety factor—double the actual dissipation P_R.",
          },
          {
            value: "0.5 * ((vsV - vfV)^2) / chosenE12",
            message: "Multiply P_R by 2 for thermal headroom instead of halving it.",
          },
          {
            value: "2 * (vsV^2) / chosenE12",
            message: "Use the resistor voltage drop ({vsV} - {vfV} V) rather than full {vsV} V.",
          },
        ],
      ),
      choice(
        "standard-rating",
        "Which smallest standard resistor wattage rating safely meets or exceeds your 2x derated requirement?",
        [
          { id: "w025", label: "0.25 W (1/4 W)" },
          { id: "w05", label: "0.5 W (1/2 W)" },
          { id: "w1", label: "1 W" },
          { id: "w5", label: "5 W" },
        ],
        "w1",
        [
          "Compare your 2x derated wattage against 0.25 W, 0.5 W, 1 W, and 5 W.",
          "Notice that 2 × P_R lands above half a watt yet well under one full watt.",
          "Pick the smallest standard wattage rating strictly above your 2 × P_R value.",
        ],
        "Because $2\\,P_R$ sits between $0.5\\text{ W}$ and $1\\text{ W}$, a common $0.25\\text{ W}$ or $0.5\\text{ W}$ part violates derating; a $1\\text{ W}$ resistor is the smallest safe choice.",
        {
          w025: "A quarter-watt resistor is rated for less than half the actual dissipation here and would overheat rapidly.",
          w05: "Half a watt sits below 2 × P_R, leaving insufficient thermal safety margin on a high-voltage rail.",
          w5: "A 5 W wirewound resistor survives easily, but 1 W already satisfies 2x derating cleanly and compactly.",
        },
      ),
    ],
  };
}

// --- Lesson 3 problems ---

function rcTauAndCutoffProblem(): Problem {
  return {
    id: "rc-tau-and-cutoff",
    title: "Guided: capacitance from τ, cutoff frequency, and tolerance ceiling",
    intro:
      "An RC smoothing filter uses $R = {rK}$ kΩ and targets a nominal time constant of ${tauMs}$ ms, built with $\\pm {tolPct}$ percent tolerance resistors and capacitors.",
    generate: (rng) => ({ ...pick(rng, RC_FILTER_SETS) }),
    schematic: (v) => {
      const rc = rcSizingForTimeConstant(v.tauReqS!, v.rOhm!, v.tolFrac!);
      return {
        kind: "design-spec",
        volts: 0,
        farads: rc.cExactF,
        resistors: [{ label: "R", ohms: v.rOhm! }],
        designSpec: {
          kind: "design-spec",
          mode: "rc-stage",
          vinLabel: "Vin (ripple)",
          rLabel: `R = ${v.rK} kΩ`,
          loadLabel: `C = ? (±${v.tolPct}%)`,
          targetLabel: `τ = ${v.tauMs} ms`,
          statusText: `±${v.tolPct}% CORNER`,
          highlight: "load",
        },
        note: `RC low-pass filter: R = ${v.rK} kΩ, target τ = ${v.tauMs} ms, ±${v.tolPct}% tolerance`,
      };
    },
    steps: [
      num(
        "c-exact",
        "Using $\\tau = R C$, what exact nominal capacitance $C_{\\text{exact}}$ achieves $\\tau_{\\text{req}} = {tauMs}$ ms with $R = {rK}$ kΩ?",
        "F",
        [
          "Rearrange τ = R · C to isolate capacitance C.",
          "C_exact = τ_req / R, converting milliseconds to seconds and kilohms to ohms.",
          "Divide {tauMs} × 10⁻³ s by {rK} × 10³ Ω (or enter microfarads).",
        ],
        "$C_{\\text{exact}} = \\tau_{\\text{req}} / R = ({tauMs}\\times 10^{-3}) / ({rK}\\times 10^3)$ F.",
        "tauReqS / rOhm",
        [
          {
            value: "tauReqS * rOhm",
            message: "Since τ = R · C, solve for C by dividing τ by R rather than multiplying.",
          },
          {
            value: "rOhm / tauReqS",
            message: "That ratio is upside down (R / τ instead of τ / R).",
          },
          {
            value: "tauMs / rK",
            message: "Watch prefixes: ms divided by kΩ gives microfarads (10⁻⁶ F), not full farads.",
          },
        ],
      ),
      num(
        "c-worst-max",
        "Under $\\pm {tolPct}$ percent component tolerance, what is the maximum worst-case capacitance $C_{\\max}$?",
        "F",
        [
          "Maximum tolerance pushes the capacitor upward from nominal by {tolPct} percent.",
          "Multiply C_exact by (1 plus tolerance fraction).",
          "Scale your nominal capacitance from the first step upward by {tolPct} percent.",
        ],
        "$C_{\\max} = C_{\\text{exact}}(1 + {tolFrac})$ F.",
        "(tauReqS / rOhm) * (1 + tolFrac)",
        [
          {
            value: "(tauReqS / rOhm) * (1 - tolFrac)",
            message: "That is the minimum corner C_min. Maximum capacitance adds the tolerance fraction.",
          },
          {
            value: "tauReqS / rOhm",
            message: "Include the +{tolPct} percent tolerance shift on top of the nominal capacitance.",
          },
          {
            value: "(tauReqS / rOhm) * tolFrac",
            message: "That gives only the tolerance delta rather than C_exact × (1 + tol).",
          },
        ],
      ),
      num(
        "fc-nom",
        "What is the nominal $-3$ dB cutoff frequency $f_c = 1 / (2\\pi R C_{\\text{exact}})$ in hertz?",
        "Hz",
        [
          "Remember that R · C_exact equals the target time constant τ_req in seconds.",
          "f_c = 1 / (2π · τ_req), with τ_req in seconds.",
          "Divide 1 by (2π times {tauReqS} s).",
        ],
        "$f_c = 1 / (2\\pi\\,{tauReqS})$ Hz.",
        "1 / (2 * pi * tauReqS)",
        [
          {
            value: "1 / tauReqS",
            message: "Multiply τ by 2π in the denominator to convert radians per second into hertz.",
          },
          {
            value: "1 / (2 * pi * tauMs)",
            message: "Convert τ from milliseconds to seconds before computing frequency in hertz.",
          },
          {
            value: "2 * pi / tauReqS",
            message: "Frequency in hertz is 1 / (2π τ), not 2π / τ.",
          },
        ],
      ),
      num(
        "fc-worst",
        "When BOTH $R$ and $C$ hit their $+{tolPct}$ percent high corners simultaneously, what is the lowest worst-case cutoff frequency $f_{c,\\text{worst}}$?",
        "Hz",
        [
          "Both R and C sit at (1 + tol) times nominal, making the product R_max · C_max larger.",
          "Evaluate 1 / (2π · R_max · C_max), which equals f_c / (1 + tol)².",
          "Divide your nominal cutoff frequency by (1 + {tolFrac}) squared.",
        ],
        "With both parts high by $+{tolPct}\\%$, $R_{\\max} C_{\\max} = \\tau_{\\text{req}}(1 + {tolFrac})^2$, so $f_{c,\\text{worst}} = f_c / (1 + {tolFrac})^2$ Hz.",
        "1 / (2 * pi * rOhm * (1 + tolFrac) * (tauReqS / rOhm) * (1 + tolFrac))",
        [
          {
            value: "1 / (2 * pi * tauReqS * (1 + tolFrac))",
            message: "Both R and C have ±{tolPct} percent tolerance—each contributes a (1 + tol) factor in the denominator.",
          },
          {
            value: "1 / (2 * pi * tauReqS * (1 - tolFrac)^2)",
            message: "Using (1 - tol) produces the highest cutoff corner rather than the lowest worst-case cutoff.",
          },
          {
            value: "1 / (2 * pi * tauReqS)",
            message: "High R and high C lengthen the time constant and pull the worst-case cutoff frequency downward.",
          },
        ],
      ),
    ],
  };
}

function rcNoiseCornerProblem(): Problem {
  return {
    id: "rc-noise-corner",
    title: "Your turn: low-pass bandwidth margin check",
    intro:
      "A sensor smoothing stage pairs $R = {rK}$ kΩ with a capacitor sized for nominal $\\tau = {tauMs}$ ms using $\\pm {tolPct}$ percent parts. Check bounds against a {fSignalMinHz} Hz signal.",
    generate: (rng) => ({ ...pick(rng, RC_MARGIN_SETS) }),
    schematic: (v) => {
      const rc = rcSizingForTimeConstant(v.tauReqS!, v.rOhm!, v.tolFrac!);
      return {
        kind: "design-spec",
        volts: 0,
        farads: rc.cExactF,
        resistors: [{ label: "R", ohms: v.rOhm! }],
        designSpec: {
          kind: "design-spec",
          mode: "rc-stage",
          vinLabel: `Vin (${v.fSignalMinHz} Hz)`,
          rLabel: `R = ${v.rK} kΩ`,
          loadLabel: `C = ? (±${v.tolPct}%)`,
          targetLabel: `τ = ${v.tauMs} ms`,
          statusText: "BW MARGIN CHECK",
          highlight: "margin",
        },
        note: `RC bandwidth margin: R = ${v.rK} kΩ, nominal τ = ${v.tauMs} ms, signal up to ${v.fSignalMinHz} Hz`,
      };
    },
    steps: [
      num(
        "c-min",
        "Compute the worst-case minimum capacitance $C_{\\min}$ for nominal $C_{\\text{exact}} = \\tau / R$ under $\\pm {tolPct}$ percent tolerance.",
        "F",
        [
          "First find C_exact = τ_req / R in farads, then apply the negative tolerance extreme.",
          "C_min = (τ_req / R) × (1 minus tolerance fraction).",
          "Divide {tauReqS} s by {rOhm} Ω, then multiply by (1 minus {tolFrac}).",
        ],
        "$C_{\\min} = ({tauReqS} / {rOhm})(1 - {tolFrac})$ F.",
        "(tauReqS / rOhm) * (1 - tolFrac)",
        [
          {
            value: "(tauReqS / rOhm) * (1 + tolFrac)",
            message: "Adding the tolerance fraction gives C_max; subtract it for C_min.",
          },
          {
            value: "tauReqS / rOhm",
            message: "That is the nominal capacitance before applying the -{tolPct} percent tolerance corner.",
          },
          {
            value: "tauMs / rK * (1 - tolFrac)",
            message: "Watch prefixes: ms / kΩ produces microfarads (10⁻⁶ F), not farads.",
          },
        ],
      ),
      num(
        "fc-worst",
        "Find the lowest worst-case cutoff frequency $f_{c,\\text{worst}}$ when both $R$ and $C$ hit $+{tolPct}$ percent together.",
        "Hz",
        [
          "Lowest cutoff frequency occurs at maximum R and maximum C.",
          "f_c,worst = 1 / (2π · τ_req · (1 + tol)²).",
          "Compute 1 / (2π × {tauReqS}) and divide by (1 + {tolFrac}) squared.",
        ],
        "$f_{c,\\text{worst}} = 1 / (2\\pi\\,{tauReqS}\\,(1 + {tolFrac})^2)$ Hz.",
        "1 / (2 * pi * tauReqS * (1 + tolFrac)^2)",
        [
          {
            value: "1 / (2 * pi * tauReqS * (1 + tolFrac))",
            message: "Both R and C vary by ±{tolPct} percent, so include (1 + tol)² in the denominator.",
          },
          {
            value: "1 / (2 * pi * tauReqS * (1 - tolFrac)^2)",
            message: "Using (1 - tol)² gives the highest cutoff frequency corner, not the lowest.",
          },
          {
            value: "1 / (2 * pi * tauReqS)",
            message: "That is the nominal cutoff frequency; shift it down for the +tol corner.",
          },
        ],
      ),
      choice(
        "bw-check",
        "Your useful sensor signal moves up to {fSignalMinHz} Hz, and the worst-case cutoff must stay above {fSignalMinHz} Hz to avoid early -3 dB attenuation. Does this RC stage clear the requirement?",
        [
          { id: "yes", label: "Yes — worst-case lowest cutoff stays safely above {fSignalMinHz} Hz" },
          { id: "no-low", label: "No — tolerance pushes worst-case cutoff below {fSignalMinHz} Hz" },
          { id: "no-high", label: "No — only the highest cutoff corner determines signal attenuation" },
          { id: "cancel", label: "Tolerance cancels in R·C so cutoff stays fixed at nominal f_c" },
        ],
        "yes",
        [
          "Compare the worst-case lowest f_c you just computed against {fSignalMinHz} Hz.",
          "Because f_c,worst exceeds the highest useful signal frequency, the passband stays intact.",
          "Check whether your worst-case Hz number is larger than {fSignalMinHz}.",
        ],
        "Since $f_{c,\\text{worst}} > {fSignalMinHz}\\text{ Hz}$ even when both $R$ and $C$ drift high simultaneously, the useful signal stays inside the passband across all tolerance corners.",
        {
          "no-low": "Check your f_c,worst number again—it remains above {fSignalMinHz} Hz across the full tolerance corner.",
          "no-high": "Lowering f_c pulls attenuation into the signal band, so the lowest f_c corner sets the passband limit.",
          cancel: "Tolerances in a product R·C compound rather than cancelling—both high together push R·C up by (1 + tol)².",
        },
      ),
    ],
  };
}

// --- Lesson 4 problems ---

function dividerWorstCaseCornersProblem(): Problem {
  return {
    id: "divider-worst-case-corners",
    title: "Guided: corner selection, V_min, and V_max",
    intro:
      "A $V_S = {vsV}$ V reference feeds a voltage divider with nominal $R_{\\text{top}} = {rTopK}$ kΩ and $R_{\\text{bot}} = {rBotK}$ kΩ, both having $\\pm {tolPct}$ percent tolerance.",
    generate: (rng) => ({ ...pick(rng, DIVIDER_TOL_SETS) }),
    schematic: (v) => {
      worstCaseDividerBounds(v.vsV!, v.rTopOhm!, v.rBotOhm!, v.tolFrac!);
      return {
        kind: "design-spec",
        volts: v.vsV!,
        resistors: [
          { label: "Rtop", ohms: v.rTopOhm! },
          { label: "Rbot", ohms: v.rBotOhm! },
        ],
        designSpec: {
          kind: "design-spec",
          mode: "worst-case",
          vinLabel: `Vs = ${v.vsV} V`,
          rLabel: `Rtop ${v.rTopK} kΩ`,
          loadLabel: `Rbot ${v.rBotK} kΩ`,
          targetLabel: `±${v.tolPct}% Vmin/Vmax`,
          statusText: "CORNER BOUNDS",
          highlight: "margin",
        },
        note: `Divider tolerance corners: Vs = ${v.vsV} V, Rtop = ${v.rTopK} kΩ, Rbot = ${v.rBotK} kΩ, ±${v.tolPct}%`,
      };
    },
    steps: [
      choice(
        "corner-choice",
        "Which resistor tolerance extreme pair drives the divider output voltage to its worst-case MAXIMUM?",
        [
          { id: "top-lo-bot-hi", label: "Top resistor at -tol (low) and bottom resistor at +tol (high)" },
          { id: "both-hi", label: "Both top and bottom resistors at +tol (high)" },
          { id: "top-hi-bot-lo", label: "Top resistor at +tol (high) and bottom resistor at -tol (low)" },
          { id: "both-lo", label: "Both top and bottom resistors at -tol (low)" },
        ],
        "top-lo-bot-hi",
        [
          "Look at the ratio R_bot / (R_top + R_bot): making the bottom leg larger and the top leg smaller raises output voltage.",
          "Push R_top down to (1 - tol) and R_bot up to (1 + tol).",
          "Choose the opposite-sign pair that maximizes the bottom leg share of the total resistance.",
        ],
        "Shrinking $R_{\\text{top}}$ while growing $R_{\\text{bot}}$ sends the largest possible fraction of $V_S$ to the bottom tap, creating $V_{\\max}$.",
        {
          "both-hi": "Scaling both resistors up by (1 + tol) leaves the divider ratio—and V_out—unchanged at V_nom.",
          "top-hi-bot-lo": "Top high and bottom low shrinks the bottom leg share and produces the worst-case MINIMUM V_min.",
          "both-lo": "Scaling both resistors down by (1 - tol) increases supply current, yet leaves output voltage at V_nom.",
        },
      ),
      num(
        "v-min",
        "Now compute the worst-case MINIMUM divider voltage $V_{\\min}$ ($R_{\\text{top}}$ high by {tolPct} percent, $R_{\\text{bot}}$ low by {tolPct} percent).",
        "V",
        [
          "Evaluate R_top,hi = R_top · (1 + tol) and R_bot,lo = R_bot · (1 - tol) first.",
          "Plug those corner resistances into Vs · R_bot,lo / (R_top,hi + R_bot,lo).",
          "Multiply {vsV} V by {rBotK}(1 - {tolFrac}) and divide by {rTopK}(1 + {tolFrac}) + {rBotK}(1 - {tolFrac}).",
        ],
        "$V_{\\min} = {vsV}\\,\\frac{{rBotK}(1 - {tolFrac})}{{rTopK}(1 + {tolFrac}) + {rBotK}(1 - {tolFrac})}$ V.",
        "(vsV * rBotOhm * (1 - tolFrac)) / (rTopOhm * (1 + tolFrac) + rBotOhm * (1 - tolFrac))",
        [
          {
            value: "(vsV * rBotOhm) / (rTopOhm + rBotOhm)",
            message: "That is the nominal voltage without tolerances. Push R_top high and R_bot low for V_min.",
          },
          {
            value: "((vsV * rBotOhm) / (rTopOhm + rBotOhm)) * (1 - tolFrac)",
            message: "Do not just scale V_nom by (1 - tol); evaluate the divider using the corner resistor values.",
          },
          {
            value: "(vsV * rBotOhm * (1 + tolFrac)) / (rTopOhm * (1 - tolFrac) + rBotOhm * (1 + tolFrac))",
            message: "That evaluates the maximum corner V_max rather than the minimum corner V_min.",
          },
        ],
      ),
      num(
        "v-max",
        "Next compute the worst-case MAXIMUM divider voltage $V_{\\max}$ ($R_{\\text{top}}$ low by {tolPct} percent, $R_{\\text{bot}}$ high by {tolPct} percent).",
        "V",
        [
          "Evaluate R_top,lo = R_top · (1 - tol) and R_bot,hi = R_bot · (1 + tol).",
          "Plug into Vs · R_bot,hi / (R_top,lo + R_bot,hi).",
          "Multiply {vsV} V by {rBotK}(1 + {tolFrac}) and divide by {rTopK}(1 - {tolFrac}) + {rBotK}(1 + {tolFrac}).",
        ],
        "$V_{\\max} = {vsV}\\,\\frac{{rBotK}(1 + {tolFrac})}{{rTopK}(1 - {tolFrac}) + {rBotK}(1 + {tolFrac})}$ V.",
        "(vsV * rBotOhm * (1 + tolFrac)) / (rTopOhm * (1 - tolFrac) + rBotOhm * (1 + tolFrac))",
        [
          {
            value: "(vsV * rBotOhm) / (rTopOhm + rBotOhm)",
            message: "Include resistor tolerances: set R_top low and R_bot high for V_max.",
          },
          {
            value: "((vsV * rBotOhm) / (rTopOhm + rBotOhm)) * (1 + tolFrac)",
            message: "Scaling V_nom linearly by (1 + tol) misses the shift in the denominator—use the corner resistors.",
          },
          {
            value: "(vsV * rBotOhm * (1 - tolFrac)) / (rTopOhm * (1 + tolFrac) + rBotOhm * (1 - tolFrac))",
            message: "That gives V_min; flip the corner signs so R_top goes low and R_bot goes high.",
          },
        ],
      ),
    ],
  };
}

function dividerCurrentAndBoundsProblem(): Problem {
  return {
    id: "divider-current-and-bounds",
    title: "Your turn: full bounds and worst-case supply current",
    intro:
      "A ${vsV}$ V supply drives a divider ($R_{\\text{top}} = {rTopK}$ kΩ, $R_{\\text{bot}} = {rBotK}$ kΩ) made from $\\pm {tolPct}$ percent tolerance resistors.",
    generate: (rng) => ({ ...pick(rng, DIVIDER_CURRENT_SETS) }),
    schematic: (v) => {
      worstCaseDividerBounds(v.vsV!, v.rTopOhm!, v.rBotOhm!, v.tolFrac!);
      return {
        kind: "design-spec",
        volts: v.vsV!,
        resistors: [
          { label: "Rtop", ohms: v.rTopOhm! },
          { label: "Rbot", ohms: v.rBotOhm! },
        ],
        designSpec: {
          kind: "design-spec",
          mode: "worst-case",
          vinLabel: `Vs = ${v.vsV} V`,
          rLabel: `Rtop ${v.rTopK} kΩ`,
          loadLabel: `Rbot ${v.rBotK} kΩ`,
          targetLabel: `±${v.tolPct}% Imax`,
          statusText: "WORST-CASE AUDIT",
          highlight: "load",
        },
        note: `Divider bounds & max current: Vs = ${v.vsV} V, Rtop = ${v.rTopK} kΩ, Rbot = ${v.rBotK} kΩ, ±${v.tolPct}%`,
      };
    },
    steps: [
      num(
        "v-nom",
        "What is the nominal unloaded output voltage $V_{\\text{nom}}$?",
        "V",
        [
          "Nominal voltage uses the exact labeled values of R_top and R_bot without tolerance shifts.",
          "V_nom = Vs · R_bot / (R_top + R_bot).",
          "Multiply {vsV} V by {rBotK} kΩ and divide by ({rTopK} + {rBotK}) kΩ.",
        ],
        "$V_{\\text{nom}} = {vsV} \\cdot {rBotK} / ({rTopK} + {rBotK})$ V.",
        "(vsV * rBotOhm) / (rTopOhm + rBotOhm)",
        [
          {
            value: "(vsV * rTopOhm) / (rTopOhm + rBotOhm)",
            message: "Output taps the bottom leg to ground, so put R_bot in the numerator rather than R_top.",
          },
          {
            value: "vsV / 2",
            message: "The resistors are unequal ({rTopK} kΩ and {rBotK} kΩ), so output is not half the supply.",
          },
        ],
      ),
      num(
        "v-max",
        "Compute the worst-case maximum output voltage $V_{\\max}$ under $\\pm {tolPct}$ percent tolerance.",
        "V",
        [
          "Maximize the output by lowering R_top and raising R_bot.",
          "V_max = Vs · R_bot(1 + tol) / (R_top(1 - tol) + R_bot(1 + tol)).",
          "Evaluate the top leg at -{tolPct} percent and the bottom leg at +{tolPct} percent, then apply the divider formula.",
        ],
        "$V_{\\max} = {vsV}\\,\\frac{{rBotK}(1 + {tolFrac})}{{rTopK}(1 - {tolFrac}) + {rBotK}(1 + {tolFrac})}$ V.",
        "(vsV * rBotOhm * (1 + tolFrac)) / (rTopOhm * (1 - tolFrac) + rBotOhm * (1 + tolFrac))",
        [
          {
            value: "((vsV * rBotOhm) / (rTopOhm + rBotOhm)) * (1 + tolFrac)",
            message: "Use the corner resistor formula rather than multiplying V_nom by (1 + tol).",
          },
          {
            value: "(vsV * rBotOhm * (1 - tolFrac)) / (rTopOhm * (1 + tolFrac) + rBotOhm * (1 - tolFrac))",
            message: "That is V_min; push R_top low and R_bot high to find V_max.",
          },
          {
            value: "(vsV * rBotOhm) / (rTopOhm + rBotOhm)",
            message: "Remember to apply the ±{tolPct} percent worst-case corners.",
          },
        ],
      ),
      num(
        "i-max",
        "What is the worst-case maximum current $I_{\\max}$ drawn from the {vsV} V supply when both resistors sit at their lowest tolerance bound?",
        "A",
        [
          "Supply current peaks when total series resistance drops to its smallest possible value.",
          "I_max = Vs / ((R_top + R_bot) · (1 - tol)).",
          "Convert {rTopK} kΩ + {rBotK} kΩ to ohms, scale by (1 - {tolFrac}), and divide into {vsV} V.",
        ],
        "Both resistors low together leaves total resistance $(R_{\\text{top}} + R_{\\text{bot}})(1 - {tolFrac})$, giving $I_{\\max} = {vsV} / ((R_{\\text{top}} + R_{\\text{bot}})(1 - {tolFrac}))$ A.",
        "vsV / ((rTopOhm + rBotOhm) * (1 - tolFrac))",
        [
          {
            value: "vsV / (rTopOhm + rBotOhm)",
            message: "That is nominal supply current. Both resistors can drift -{tolPct} percent low together, raising branch current.",
          },
          {
            value: "vsV / ((rTopOhm + rBotOhm) * (1 + tolFrac))",
            message: "Raising resistance lowers current; maximum current happens at the minimum resistance corner (1 - tol).",
          },
          {
            value: "vsV / (rTopOhm * (1 - tolFrac))",
            message: "Supply current flows through both R_top and R_bot in series to ground.",
          },
        ],
      ),
    ],
  };
}

// --- Lesson 5 (Boss) problems ---

function bossAdcDividerAndFilterProblem(): Problem {
  return {
    id: "boss-adc-divider-and-filter",
    title: "Boss part 1: tolerance-safe ADC divider and Thévenin RC filter",
    intro:
      "Interface a 0 to ${vSensorMax}$ V sensor into a ${vAdcMax}$ V ADC pin using $R_{\\text{top}} = {rTopK}$ kΩ, shunt filter $C_{\\text{filt}} = {cNf}$ nF across the ADC input, and $\\pm {tolPct}$ percent resistor tolerance.",
    generate: (rng) => ({ ...pick(rng, BOSS_SENSOR_SETS) }),
    schematic: (v) => {
      const design = sensorInterfaceDesign(v.vSensorMax!, v.vAdcMax!, v.rTopOhm!, v.cFilterF!, v.tolFrac!);
      return {
        kind: "design-spec",
        volts: v.vSensorMax!,
        farads: v.cFilterF!,
        resistors: [
          { label: "Rtop", ohms: v.rTopOhm! },
          { label: "Rbot,max", ohms: Math.round(design.rBotMaxOhm) },
        ],
        designSpec: {
          kind: "design-spec",
          mode: "sensor-boss",
          vinLabel: `0–${v.vSensorMax} V`,
          rLabel: `Rtop ${v.rTopK} kΩ`,
          loadLabel: `Rbot || ${v.cNf} nF`,
          targetLabel: `ADC <= ${v.vAdcMax} V`,
          statusText: `±${v.tolPct}% DESIGN`,
          highlight: "load",
        },
        note: `Sensor-to-ADC boss: ${v.vSensorMax} V sensor -> ${v.vAdcMax} V ADC, Rtop = ${v.rTopK} kΩ, Cfilt = ${v.cNf} nF, ±${v.tolPct}%`,
      };
    },
    steps: [
      num(
        "rbot-max",
        "Solve for the maximum allowable nominal bottom resistor $R_{\\text{bot,max}}$ so that at the worst-case high corner ($R_{\\text{top}}$ low, $R_{\\text{bot}}$ high by {tolPct} percent) with {vSensorMax} V input, the ADC pin never exceeds {vAdcMax} V.",
        "Ω",
        [
          "Set the worst-case V_max corner formula equal to V_ADC,max and isolate R_bot,max.",
          "With ratio k = V_ADC,max / V_sensor,max, R_bot,max = (k / (1 - k)) · R_top · (1 - tol) / (1 + tol).",
          "Compute ratio k = {vAdcMax} / {vSensorMax}, form (k / (1 - k)) times {rTopK} kΩ, then scale by (1 - {tolFrac}) / (1 + {tolFrac}).",
        ],
        "Setting $V_{\\max} = {vAdcMax}\\text{ V}$ gives $R_{\\text{bot,max}} = \\frac{k}{1 - k}\\,R_{\\text{top}}\\,\\frac{1 - {tolFrac}}{1 + {tolFrac}}$ ohms.",
        "((vAdcMax / vSensorMax) / (1 - vAdcMax / vSensorMax)) * rTopOhm * ((1 - tolFrac) / (1 + tolFrac))",
        [
          {
            value: "((vAdcMax / vSensorMax) / (1 - vAdcMax / vSensorMax)) * rTopOhm",
            message: "That is the nominal divider resistance without tolerance protection—at the worst-case corner it exceeds {vAdcMax} V.",
          },
          {
            value: "((vAdcMax / vSensorMax) / (1 - vAdcMax / vSensorMax)) * rTopOhm * ((1 + tolFrac) / (1 - tolFrac))",
            message: "The tolerance ratio is upside down: shrink R_bot,max by (1 - tol) / (1 + tol) to protect the ADC.",
          },
          {
            value: "(vAdcMax / vSensorMax) * rTopOhm",
            message: "Use k / (1 - k) for the divider ratio and apply the (1 - tol) / (1 + tol) protection factor.",
          },
        ],
      ),
      num(
        "v-nom-out",
        "With that tolerance-safe nominal $R_{\\text{bot,max}}$ and $R_{\\text{top}} = {rTopK}$ kΩ, what nominal ADC voltage appears when the sensor sits at {vSensorMax} V?",
        "V",
        [
          "At nominal resistor values, no tolerance shift is present, so V_nom sits below {vAdcMax} V.",
          "Apply the standard nominal divider equation V_nom = V_sensor,max · R_bot,max / (R_top + R_bot,max).",
          "Plug your exact R_bot,max and {rTopK} kΩ into the unloaded voltage divider formula with {vSensorMax} V.",
        ],
        "At nominal parts, $V_{\\text{nom}} = {vSensorMax}\\,\\frac{R_{\\text{bot,max}}}{R_{\\text{top}} + R_{\\text{bot,max}}}$ V—leaving safety guard headroom below {vAdcMax} V.",
        "(vSensorMax * (((vAdcMax / vSensorMax) / (1 - vAdcMax / vSensorMax)) * rTopOhm * ((1 - tolFrac) / (1 + tolFrac)))) / (rTopOhm + (((vAdcMax / vSensorMax) / (1 - vAdcMax / vSensorMax)) * rTopOhm * ((1 - tolFrac) / (1 + tolFrac))))",
        [
          {
            value: "vAdcMax",
            message: "{vAdcMax} V occurs only at the worst-case tolerance extreme; nominal voltage is safely lower.",
          },
          {
            value: "(vSensorMax * rTopOhm) / (rTopOhm + (((vAdcMax / vSensorMax) / (1 - vAdcMax / vSensorMax)) * rTopOhm * ((1 - tolFrac) / (1 + tolFrac))))",
            message: "Put R_bot,max in the divider numerator rather than R_top—that value is the voltage dropped across R_top.",
          },
        ],
      ),
      num(
        "r-th",
        "To analyze the smoothing capacitor $C_{\\text{filt}} = {cNf}$ nF across the ADC node, find the Thévenin resistance $R_{\\text{th}} = R_{\\text{top}} \\parallel R_{\\text{bot,max}}$ seen by $C_{\\text{filt}}$.",
        "Ω",
        [
          "Zeroing the sensor voltage ties the top of R_top to ground, putting R_top and R_bot,max in parallel.",
          "R_th = (R_top · R_bot,max) / (R_top + R_bot,max).",
          "Take the product over sum of {rTopK} kΩ (in ohms) and R_bot,max from the first step.",
        ],
        "With the input source zeroed, $R_{\\text{th}} = R_{\\text{top}} \\parallel R_{\\text{bot,max}}$ ohms.",
        "(rTopOhm * (((vAdcMax / vSensorMax) / (1 - vAdcMax / vSensorMax)) * rTopOhm * ((1 - tolFrac) / (1 + tolFrac)))) / (rTopOhm + (((vAdcMax / vSensorMax) / (1 - vAdcMax / vSensorMax)) * rTopOhm * ((1 - tolFrac) / (1 + tolFrac))))",
        [
          {
            value: "rTopOhm + (((vAdcMax / vSensorMax) / (1 - vAdcMax / vSensorMax)) * rTopOhm * ((1 - tolFrac) / (1 + tolFrac)))",
            message: "From the capacitor's port with Vs zeroed, R_top and R_bot sit in parallel to ground, not in series.",
          },
          {
            value: "rTopOhm",
            message: "Both R_top and R_bot share the node in parallel; combine R_top || R_bot instead of using R_top alone.",
          },
          {
            value: "((vAdcMax / vSensorMax) / (1 - vAdcMax / vSensorMax)) * rTopOhm * ((1 - tolFrac) / (1 + tolFrac))",
            message: "Combine R_top in parallel with R_bot,max rather than using R_bot,max by itself.",
          },
        ],
      ),
      num(
        "tau-filt",
        "With that Thévenin resistance and $C_{\\text{filt}} = {cNf}$ nF, what is the filter time constant $\\tau = R_{\\text{th}}\\,C_{\\text{filt}}$?",
        "s",
        [
          "A capacitor wired across a divider charges and discharges through the divider's Thévenin resistance.",
          "Multiply R_th in ohms by C_filt in farads (1 nF = 10⁻⁹ F).",
          "Convert {cNf} nF to farads and multiply by R_th from the previous step.",
        ],
        "$\\tau = R_{\\text{th}} \\times ({cNf}\\times 10^{-9})$ seconds.",
        "((rTopOhm * (((vAdcMax / vSensorMax) / (1 - vAdcMax / vSensorMax)) * rTopOhm * ((1 - tolFrac) / (1 + tolFrac)))) / (rTopOhm + (((vAdcMax / vSensorMax) / (1 - vAdcMax / vSensorMax)) * rTopOhm * ((1 - tolFrac) / (1 + tolFrac))))) * cFilterF",
        [
          {
            value: "rTopOhm * cFilterF",
            message: "Use the parallel Thévenin resistance R_th = R_top || R_bot rather than R_top alone.",
          },
          {
            value: "(((vAdcMax / vSensorMax) / (1 - vAdcMax / vSensorMax)) * rTopOhm * ((1 - tolFrac) / (1 + tolFrac))) * cFilterF",
            message: "Use R_th = R_top || R_bot rather than R_bot alone.",
          },
        ],
      ),
      num(
        "fc-filt",
        "Finally, compute the nominal $-3$ dB anti-aliasing cutoff frequency $f_c = 1 / (2\\pi R_{\\text{th}} C_{\\text{filt}})$.",
        "Hz",
        [
          "Cutoff frequency equals one over two pi times the Thévenin filter time constant.",
          "f_c = 1 / (2π · τ) with τ in seconds.",
          "Divide 1 by (2π times the time constant in seconds from the previous step).",
        ],
        "$f_c = 1 / (2\\pi\\,R_{\\text{th}}\\,C_{\\text{filt}})$ Hz.",
        "1 / (2 * pi * ((rTopOhm * (((vAdcMax / vSensorMax) / (1 - vAdcMax / vSensorMax)) * rTopOhm * ((1 - tolFrac) / (1 + tolFrac)))) / (rTopOhm + (((vAdcMax / vSensorMax) / (1 - vAdcMax / vSensorMax)) * rTopOhm * ((1 - tolFrac) / (1 + tolFrac))))) * cFilterF)",
        [
          {
            value: "1 / (2 * pi * rTopOhm * cFilterF)",
            message: "Use R_th = R_top || R_bot rather than R_top alone—parallel resistance shifts cutoff higher.",
          },
          {
            value: "1 / (((rTopOhm * (((vAdcMax / vSensorMax) / (1 - vAdcMax / vSensorMax)) * rTopOhm * ((1 - tolFrac) / (1 + tolFrac)))) / (rTopOhm + (((vAdcMax / vSensorMax) / (1 - vAdcMax / vSensorMax)) * rTopOhm * ((1 - tolFrac) / (1 + tolFrac))))) * cFilterF)",
            message: "Include 2π in the denominator to convert radians per second into hertz.",
          },
        ],
      ),
    ],
  };
}

function bossStandardE12VerificationProblem(): Problem {
  return {
    id: "boss-standard-e12-verification",
    title: "Boss part 2: E12 selection and final safety sign-off",
    intro:
      "Real boards use standard parts. Suppose $R_{\\text{bot,max}}$ landed just under ${rBotChosenK}$ kΩ for your ${vSensorMax}$ V to ${vAdcMax}$ V stage ($R_{\\text{top}} = {rTopK}$ kΩ, $\\pm {tolPct}$ percent tolerance), between standard E12 values {rBotSafe} Ω and {rBotUnsafe} Ω.",
    generate: (rng) => ({ ...pick(rng, BOSS_SIGN_OFF_SETS) }),
    schematic: (v) => {
      worstCaseDividerBounds(v.vSensorMax!, v.rTopOhm!, v.rBotSafe!, v.tolFrac!);
      return {
        kind: "design-spec",
        volts: v.vSensorMax!,
        resistors: [
          { label: "Rtop", ohms: v.rTopOhm! },
          { label: "Rbot (E12)", ohms: v.rBotSafe! },
        ],
        designSpec: {
          kind: "design-spec",
          mode: "sensor-boss",
          vinLabel: `0–${v.vSensorMax} V`,
          rLabel: `Rtop ${v.rTopK} kΩ`,
          loadLabel: `E12 Rbot (±${v.tolPct}%)`,
          targetLabel: `ADC <= ${v.vAdcMax} V`,
          statusText: "E12 SIGN-OFF",
          highlight: "margin",
        },
        note: `E12 boss sign-off: Rtop = ${v.rTopK} kΩ, Rbot = ${v.rBotSafe} Ω, ±${v.tolPct}% tolerance`,
      };
    },
    steps: [
      choice(
        "e12-direction",
        "To guarantee the ADC never sees more than {vAdcMax} V under worst-case tolerance, should you choose {rBotSafe} Ω or {rBotUnsafe} Ω from the E12 series?",
        [
          { id: "down", label: "Round DOWN to {rBotSafe} Ω so divider attenuation stays strong enough" },
          { id: "up", label: "Round UP to {rBotUnsafe} Ω just like an LED current-limiting resistor" },
          { id: "either", label: "Either E12 value stays below {vAdcMax} V because tolerances cancel out" },
          { id: "open", label: "Omit R_bot completely to stop current draw from the sensor" },
        ],
        "down",
        [
          "Check which direction of R_bot keeps divider output voltage below the maximum allowed ceiling.",
          "Lowering R_bot reduces divider output voltage, whereas raising R_bot pushes output voltage up.",
          "Compare whether increasing or decreasing R_bot pulls the worst-case voltage safely below the ADC limit.",
        ],
        "Because $R_{\\text{bot,max}}$ is an upper ceiling on the bottom resistor, rounding DOWN to ${rBotSafe}\\ \\Omega$ strengthens attenuation and keeps $V_{\\max} < {vAdcMax}\\text{ V}$.",
        {
          up: "Unlike an LED resistor where smaller R raises current, raising R_bot in a divider raises ADC voltage past {vAdcMax} V.",
          either: "Worst-case tolerances stack against you rather than cancelling; {rBotUnsafe} Ω violates {vAdcMax} V.",
          open: "Removing R_bot puts the full {vSensorMax} V sensor rail directly onto the {vAdcMax} V ADC pin.",
        },
      ),
      num(
        "v-max-safe",
        "Verify the worst-case peak ADC voltage $V_{\\max}$ using $R_{\\text{top}} = {rTopK}$ kΩ and your chosen $R_{\\text{bot}} = {rBotSafe}$ Ω at $\\pm {tolPct}$ percent tolerance and {vSensorMax} V sensor input.",
        "V",
        [
          "Use the maximum output corner: top resistor low (-tol) and bottom resistor high (+tol).",
          "V_max = V_sensor,max · R_bot(1 + tol) / (R_top(1 - tol) + R_bot(1 + tol)).",
          "Evaluate {vSensorMax} V across {rTopK} kΩ × (1 - {tolFrac}) on top and {rBotSafe} Ω × (1 + {tolFrac}) on bottom.",
        ],
        "With $R_{\\text{bot}} = {rBotSafe}\\ \\Omega$, worst-case $V_{\\max}$ lands safely below ${vAdcMax}\\text{ V}$.",
        "(vSensorMax * rBotSafe * (1 + tolFrac)) / (rTopOhm * (1 - tolFrac) + rBotSafe * (1 + tolFrac))",
        [
          {
            value: "(vSensorMax * rBotUnsafe * (1 + tolFrac)) / (rTopOhm * (1 - tolFrac) + rBotUnsafe * (1 + tolFrac))",
            message: "That uses {rBotUnsafe} Ω, which pushes worst-case voltage above {vAdcMax} V. Verify using {rBotSafe} Ω.",
          },
          {
            value: "(vSensorMax * rBotSafe) / (rTopOhm + rBotSafe)",
            message: "Include the ±{tolPct} percent worst-case corner shifts rather than evaluating nominal resistance.",
          },
          {
            value: "((vSensorMax * rBotSafe) / (rTopOhm + rBotSafe)) * (1 + tolFrac)",
            message: "Evaluate the divider with opposing corner resistors instead of multiplying V_nom by (1 + tol).",
          },
        ],
      ),
      num(
        "i-max-safe",
        "What worst-case maximum current $I_{\\max}$ does the {vSensorMax} V sensor supply into this {rTopK} kΩ / {rBotSafe} Ω divider when both resistors hit -{tolPct} percent together?",
        "A",
        [
          "Divider current peaks when both series resistors fall to their lowest tolerance limit.",
          "I_max = V_sensor,max / ((R_top + R_bot) · (1 - tol)).",
          "Add {rTopOhm} Ω and {rBotSafe} Ω, multiply by (1 - {tolFrac}), and divide into {vSensorMax} V.",
        ],
        "$I_{\\max} = {vSensorMax} / (({rTopOhm} + {rBotSafe})(1 - {tolFrac}))$ A.",
        "vSensorMax / ((rTopOhm + rBotSafe) * (1 - tolFrac))",
        [
          {
            value: "vSensorMax / (rTopOhm + rBotSafe)",
            message: "Apply the -{tolPct} percent tolerance factor on both resistors to get the worst-case max current.",
          },
          {
            value: "vSensorMax / ((rTopOhm + rBotSafe) * (1 + tolFrac))",
            message: "Maximum resistance lowers current; use (1 - tol) in the denominator for I_max.",
          },
          {
            value: "vSensorMax / (rBotSafe * (1 - tolFrac))",
            message: "Sensor current flows through both R_top and R_bot in series.",
          },
        ],
      ),
    ],
  };
}
