import type { Rng } from "../../lib/rng";
import type { Chapter, ChoiceStep, NumStep, Problem } from "../types";

export const SUPERPOSITION_FOOTER =
  "Voltage Academy is a practice companion to your college coursework, not a replacement for it.";

/** Extra XP when the boss lesson is cleared without opening the solution on every step. */
export const SUPERPOSITION_BOSS_BONUS = 48;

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

// --- Curated parameter sets (every set verified for clean numbers, solveDC agreement, and zero collisions) ---

export const SCALING_SETS = [
  { Vbase: 10, R1: 100, R2: 150, kScale: 3 },
  { Vbase: 12, R1: 80, R2: 160, kScale: 5 },
  { Vbase: 15, R1: 100, R2: 200, kScale: 4 },
  { Vbase: 18, R1: 150, R2: 300, kScale: 1.5 },
  { Vbase: 20, R1: 200, R2: 300, kScale: 3 },
  { Vbase: 16, R1: 120, R2: 200, kScale: 2.5 },
] as const;

export const LADDER_SCALE_SETS = [
  { Vs: 24, Rs: 120, Ra: 200, Rb: 300, VpairTest: 6 },
  { Vs: 27, Rs: 100, Ra: 300, Rb: 600, VpairTest: 6 },
  { Vs: 25, Rs: 100, Ra: 200, Rb: 600, VpairTest: 6 },
  { Vs: 28, Rs: 200, Ra: 400, Rb: 400, VpairTest: 4 },
  { Vs: 45, Rs: 75, Ra: 200, Rb: 600, VpairTest: 12 },
  { Vs: 63, Rs: 150, Ra: 300, Rb: 600, VpairTest: 12 },
] as const;

export const TWO_VOLTAGE_SETS = [
  { V1: 12, V2: 9, R1: 200, Rm: 200, R2: 200 },
  { V1: 16, V2: 9, R1: 100, Rm: 200, R2: 600 },
  { V1: 20, V2: 9, R1: 200, Rm: 150, R2: 600 },
  { V1: 25, V2: 15, R1: 250, Rm: 500, R2: 250 },
  { V1: 24, V2: 18, R1: 300, Rm: 200, R2: 600 },
  { V1: 30, V2: 12, R1: 600, Rm: 200, R2: 300 },
] as const;

export const TWO_VOLTAGE_CURRENT_SETS = [
  { V1: 18, V2: 9, R1: 100, Rm: 200, R2: 200 },
  { V1: 24, V2: 8, R1: 200, Rm: 200, R2: 100 },
  { V1: 20, V2: 10, R1: 100, Rm: 100, R2: 200 },
  { V1: 25, V2: 15, R1: 250, Rm: 500, R2: 250 },
  { V1: 30, V2: 18, R1: 200, Rm: 300, R2: 600 },
  { V1: 28, V2: 15, R1: 200, Rm: 600, R2: 300 },
] as const;

export const MIXED_SOURCE_SETS = [
  { Vs: 12, iSrc: 0.03, rLeft: 100, rMid: 200 },
  { Vs: 15, iSrc: 0.1, rLeft: 100, rMid: 400 },
  { Vs: 21, iSrc: 0.02, rLeft: 300, rMid: 150 },
  { Vs: 20, iSrc: 0.05, rLeft: 200, rMid: 300 },
  { Vs: 24, iSrc: 0.04, rLeft: 400, rMid: 1200 },
  { Vs: 30, iSrc: 0.05, rLeft: 150, rMid: 100 },
] as const;

export const TRANSFORM_I_TO_V_SETS = [
  { iSrc: 0.06, R1: 200, R2: 100, R3: 300 },
  { iSrc: 0.05, R1: 300, R2: 100, R3: 600 },
  { iSrc: 0.08, R1: 150, R2: 50, R3: 200 },
  { iSrc: 0.09, R1: 400, R2: 200, R3: 300 },
  { iSrc: 0.1, R1: 150, R2: 250, R3: 200 },
  { iSrc: 0.06, R1: 250, R2: 150, R3: 100 },
] as const;

export const BOSS_MIXER_SETS = [
  { Vs: 25, iSrc: 0.05, rLeft: 100, rMid: 200, rRight: 600 },
  { Vs: 30, iSrc: 0.05, rLeft: 200, rMid: 120, rRight: 300 },
  { Vs: 30, iSrc: 0.08, rLeft: 300, rMid: 100, rRight: 150 },
  { Vs: 15, iSrc: 0.2, rLeft: 150, rMid: 100, rRight: 120 },
  { Vs: 25, iSrc: 0.025, rLeft: 200, rMid: 400, rRight: 1200 },
  { Vs: 24, iSrc: 0.05, rLeft: 600, rMid: 200, rRight: 300 },
] as const;

/**
 * Chapter 18: Superposition and source transforms.
 * Linearity and scaling vs. quadratic power, two-voltage superposition,
 * mixed voltage and current sources, source transformations in both directions,
 * and a dual-supply summing-node boss.
 */
export const superpositionChapter: Chapter = {
  id: "superposition",
  number: 18,
  title: "Superposition and source transforms",
  blurb:
    "Slice multi-source circuits into single-source problems, flip between series voltage and parallel current branches, and avoid the power-superposition trap.",
  college: "DC circuit analysis: linearity, superposition, and source transformations.",
  topics: [
    "Linearity & scaling",
    "Superposition",
    "Source transformations",
    "Why power doesn't superpose",
  ],
  art: "sup-linearity",
  badge: "Linear Splitter",
  lessons: [
    {
      id: "linearity-scaling",
      title: "Linearity, scaling, and the power trap",
      minutes: 14,
      summary:
        "Scale a single supply and every voltage and current scales in lockstep—yet resistor power jumps by the square of the scale factor.",
      kind: "play",
      blocks: [
        { type: "art", art: "sup-linearity" },
        {
          type: "p",
          text: "Resistors obey $V = IR$, which is a straight line through the origin. Any circuit built from resistors and independent sources inherits that same straight-line behavior: double the input voltage or current and every resistor voltage and branch current in the network doubles with it.",
        },
        {
          type: "callout",
          title: "Math pit stop: linear functions vs. quadratic power",
          text: "A quantity $y(x)$ is linear when scaling the input by $k$ scales the output by $k$ ($y(kx) = k\\,y(x)$) and adding inputs adds outputs ($y(x_1 + x_2) = y(x_1) + y(x_2)$). Voltage and current are linear functions of the sources. Power is not: $P = I^2 R = V^2 / R$ squares the signal, so scaling the supply by $k$ scales power by $k^2$.",
        },
        {
          type: "math",
          tex: "I(k V_s) = k\\,I(V_s), \\qquad V_{\\text{out}}(k V_s) = k\\,V_{\\text{out}}(V_s), \\qquad P(k V_s) = k^2\\,P(V_s)",
        },
        {
          type: "p",
          text: "Linearity also unlocks a quick bench shortcut called assume-and-scale. Instead of grinding through parallel-fraction algebra on a ladder network, guess a tidy output voltage across the end branch, work backward to see what supply voltage $V_{s,\\text{test}}$ would cause it, and multiply every trial value by $k = V_s / V_{s,\\text{test}}$.",
        },
        {
          type: "callout",
          title: "Before you start",
          text: SUPERPOSITION_FOOTER,
        },
      ],
      problems: [scalingPowerProblem(), assumeAndScaleProblem()],
    },
    {
      id: "superposition-two-sources",
      title: "Superposition with two voltage sources",
      minutes: 16,
      summary:
        "Keep one battery on, replace the other with a short wire, solve the divider, and add the partial results—watching signed arrow directions.",
      kind: "play",
      blocks: [
        { type: "art", art: "sup-two-sources" },
        {
          type: "p",
          text: "Linearity gives us additivity: when two batteries $V_1$ and $V_2$ feed the same resistor network, the total response at any node or branch equals the response due to $V_1$ alone (with $V_2$ turned off) plus the response due to $V_2$ alone (with $V_1$ turned off).",
        },
        {
          type: "p",
          text: "To turn off an independent voltage source, set its voltage to $0\\text{ V}$. A part that holds $0\\text{ V}$ across its leads no matter how much current flows is an ideal wire—a short circuit to ground. Never erase the branch into an open gap, or you will drop that branch's resistor out of the parallel divider.",
        },
        {
          type: "math",
          tex: "V_n = V_n^{(1)} + V_n^{(2)}, \\qquad V_n^{(1)} = V_1\\,\\frac{R_m \\parallel R_2}{R_1 + (R_m \\parallel R_2)}, \\qquad V_n^{(2)} = V_2\\,\\frac{R_1 \\parallel R_m}{R_2 + (R_1 \\parallel R_m)}",
        },
        {
          type: "p",
          text: "Worked check: let $V_1 = 12\\text{ V}$, $V_2 = 9\\text{ V}$, and $R_1 = R_m = R_2 = 200\\ \\Omega$. Shorting $V_2$ puts $R_m \\parallel R_2 = 100\\ \\Omega$, so $V_n^{(1)} = 12 \\cdot 100/(200 + 100) = 4\\text{ V}$. Shorting $V_1$ puts $R_1 \\parallel R_m = 100\\ \\Omega$, so $V_n^{(2)} = 9 \\cdot 100/(200 + 100) = 3\\text{ V}$. Adding both slices gives $V_n = 7\\text{ V}$ and $I_m = 7 / 200 = 35\\text{ mA}$.",
        },
        {
          type: "callout",
          title: "Keep one arrow sign across every slice",
          text: "Partial node voltages add positively when both batteries share the same reference polarity, while branch currents can oppose. Pick one positive arrow direction before you start and give any slice pushing backward a minus sign.",
        },
      ],
      problems: [twoVoltageGuidedProblem(), twoVoltageCurrentProblem()],
    },
    {
      id: "mixed-sources-superposition",
      title: "Mixed voltage and current sources",
      minutes: 16,
      summary:
        "Zero a voltage source with a short wire and zero a current source with an open gap, then add both node-voltage slices.",
      kind: "play",
      blocks: [
        { type: "art", art: "sup-mixed" },
        {
          type: "p",
          text: "Most real boards mix voltage regulators with current-sourcing sensors or bias stages. Superposition handles mixed sources without changing the core idea—you just have to zero each kind of source properly.",
        },
        {
          type: "p",
          text: "Zeroing a voltage source ($V_s = 0\\text{ V}$) replaces it with a short wire. Zeroing an independent current source ($I_s = 0\\text{ A}$) forces zero amps down its branch no matter what voltage appears across it—that is a cut wire, an open circuit.",
        },
        {
          type: "math",
          tex: "V_s = 0\\text{ V} \\;\\longrightarrow\\; \\text{short wire}, \\qquad I_s = 0\\text{ A} \\;\\longrightarrow\\; \\text{open gap}",
        },
        {
          type: "math",
          tex: "V_n = V_n^{(V)} + V_n^{(I)} = V_s\\,\\frac{R_{\\text{mid}}}{R_{\\text{left}} + R_{\\text{mid}}} + I_s\\,(R_{\\text{left}} \\parallel R_{\\text{mid}})",
        },
        {
          type: "callout",
          title: "Two classic zeroing traps",
          text: "Shorting a current source ties the node straight to ground and wrongly forces that slice to zero volts. Opening a voltage source erases Rleft from the circuit so Is sees only Rmid instead of Rleft in parallel with Rmid.",
        },
      ],
      problems: [mixedNodeGuidedProblem(), mixedBranchPowerProblem()],
    },
    {
      id: "source-transformation",
      title: "Source transformations: trading series for parallel",
      minutes: 15,
      summary:
        "Flip between a voltage source in series with R and a current source I = V/R in parallel with the same R so parallel branches collapse in one line.",
      kind: "play",
      blocks: [
        { type: "art", art: "sup-transform" },
        {
          type: "p",
          text: "Remember Thévenin and Norton twins from Chapter 7: from the terminals looking out, a voltage source $V_s$ in series with $R$ behaves identically to a current source $I_s = V_s / R$ in parallel with that exact same resistance $R$. Going the other way, $I_s$ in parallel with $R$ swaps into $V_s = I_s R$ in series with $R$.",
        },
        {
          type: "math",
          tex: "I_s = \\frac{V_s}{R} \\;(\\text{parallel } R) \\quad\\Longleftrightarrow\\quad V_s = I_s R \\;(\\text{series } R)",
        },
        {
          type: "p",
          text: "Why trade one form for the other? Look at the mixed-source circuit from Lesson 3. Transforming the left voltage-source branch ($V_s$ in series with $R_{\\text{left}}$) into a parallel current source ($I_1 = V_s / R_{\\text{left}}$ in parallel with $R_{\\text{left}}$) puts both current sources in parallel ($I_{\\text{total}} = I_1 + I_s$) and both resistors in parallel ($R_{\\text{left}} \\parallel R_{\\text{mid}}$), solving $V_n$ in one multiplication.",
        },
        {
          type: "p",
          text: "It works in reverse too: when a current source in parallel with $R_1$ sits ahead of a series resistor $R_2$ and load $R_3$, flipping $I_s \\parallel R_1$ into $V_{\\text{eq}} = I_s R_1$ in series with $R_1$ merges $R_1$ and $R_2$ into one series branch and leaves a plain voltage divider.",
        },
        {
          type: "callout",
          title: "Never swap R during a transformation",
          text: "The resistor R stays the exact same ohm value when you flip between series voltage and parallel current—and keep only the single resistor paired with that source inside the transform.",
        },
      ],
      problems: [transformVtoICollapseProblem(), transformItoVDividerProblem()],
    },
    {
      id: "boss-dual-supply-mixer",
      title: "Boss: the dual-supply summing node",
      minutes: 18,
      summary:
        "Slice a loaded dual-supply summing node by superposition, find the load current, and compute true load power without falling for P1 + P2.",
      kind: "play",
      boss: true,
      blocks: [
        { type: "art", art: "sup-boss" },
        {
          type: "p",
          text: "Two active supplies—a voltage source $V_s$ through $R_{\\text{left}}$ and an upward current source $I_s$—meet at summing node $V_n$, where shunt resistor $R_{\\text{mid}}$ and output load $R_L$ both return to ground. Solve the node cleanly by superposition, find the total load current $I_L$, and report the true power delivered to $R_L$.",
        },
        {
          type: "math",
          tex: "V_n = V_n^{(V)} + V_n^{(I)}, \\qquad I_L = \\frac{V_n}{R_L}, \\qquad P_L = I_L^2 R_L = \\frac{V_n^2}{R_L} \\neq P_1 + P_2",
        },
        {
          type: "callout",
          title: "Badge",
          text: "Clearing this summing-node challenge completes Chapter 18, pays the boss bonus on top of step XP (when at least one boss step is earned without revealing the solution), and unlocks the Linear Splitter badge.",
        },
      ],
      problems: [bossDualSupplyMixerProblem()],
    },
  ],
};

// --- Lesson 1 problems ---

function scalingPowerProblem(): Problem {
  return {
    id: "scaling-and-power-trap",
    title: "Guided: scaling current vs. quadratic power",
    intro: "Scale a single-supply divider and compare how current and power respond.",
    generate: (rng) => {
      const s = pick(rng, SCALING_SETS);
      const Ibase = s.Vbase / (s.R1 + s.R2);
      const P0 = Ibase * Ibase * s.R2;
      const Vnew = s.kScale * s.Vbase;
      return { ...s, Ibase, P0, Vnew };
    },
    schematic: (v) => ({
      kind: "vsplit",
      volts: v.Vbase!,
      resistors: [
        { label: "R1", ohms: v.R1! },
        { label: "R2", ohms: v.R2! },
      ],
      note: "Voltage divider before scaling the supply voltage",
    }),
    steps: [
      choice(
        "linear-rule",
        "In any resistive circuit with a single supply $V_s$, resistor $R_2$ carries current $I_0$ and dissipates power $P_0$. If you multiply the supply voltage by $k$, what happens to the current and the power in $R_2$?",
        [
          { id: "k-and-k2", label: "Current scales by k, and power scales by k squared" },
          { id: "both-k", label: "Both current and power scale by k" },
          { id: "k2-and-k", label: "Current scales by k squared, and power scales by k" },
          { id: "p-unchanged", label: "Current scales by k, while power stays P0 because R2 did not change" },
        ],
        "k-and-k2",
        [
          "Check Ohm's law for current and the power formula P = I^2 R for heat.",
          "Current is linear in voltage, whereas power depends on the square of current.",
          "Scaling the drive multiplies current proportionally, while squaring that scaled current squares the multiplier for power.",
        ],
        "By Ohm's law, $I \\propto V_s$ scales by $k$, while $P = I^2 R_2$ scales by $(kI_0)^2 / I_0^2 = k^2$.",
        {
          "both-k": "Power does not scale linearly with voltage or current because P = I^2 R squares the current.",
          "k2-and-k": "Current follows V / R linearly without squaring; power is the quadratic quantity.",
          "p-unchanged": "Even with R2 fixed, more current pushes more heat per second through R2 via P = I^2 R2.",
        },
      ),
      num(
        "new-current",
        "With $V_s = {Vbase}$ V, $R_1 = {R1}$ Ω, and $R_2 = {R2}$ Ω, the divider carries $I_0 = {Ibase}$ A. Raise the supply to ${Vnew}$ V (a scale factor of ${kScale}$). What is the new current?",
        "A",
        [
          "Current is strictly proportional to the supply voltage when all resistors stay fixed.",
          "Multiply the original current by the voltage scale factor.",
          "Scale {Ibase} A by {kScale}.",
        ],
        "Scaling $V_s$ by ${kScale}$ scales the current by ${kScale}$: $I_{\\text{new}} = {kScale} \\cdot {Ibase}$ A.",
        "kScale * Ibase",
        [
          {
            value: "Ibase",
            message: "Raising the supply to {Vnew} V increases the current—scale {Ibase} A by {kScale}.",
          },
          {
            value: "kScale^2 * Ibase",
            message: "Squaring the scale factor applies to power, not current. Current scales linearly by {kScale}.",
          },
          {
            value: "Ibase / kScale",
            message: "Higher voltage drives more current, not less—multiply by {kScale} instead of dividing.",
          },
        ],
      ),
      num(
        "new-power",
        "At $V_s = {Vbase}$ V, resistor $R_2$ dissipated $P_0 = {P0}$ W. Now that the supply is ${Vnew}$ V (${kScale}$ times larger), how much power does $R_2$ dissipate?",
        "W",
        [
          "Remember that power depends on the square of current (or voltage), not the first power.",
          "P_new = k^2 * P0 when voltage and current both scale by k.",
          "Square the scale factor {kScale}, then multiply by {P0} W.",
        ],
        "Because $P = I^2 R_2$, scaling current by ${kScale}$ multiplies the power by ${kScale}^2$: $P_{\\text{new}} = {kScale}^2 \\cdot {P0}$ W.",
        "kScale^2 * P0",
        [
          {
            value: "kScale * P0",
            message: "That treats power as linear! Because P = I^2 R, scaling voltage and current by {kScale} multiplies power by {kScale} squared.",
          },
          {
            value: "2 * kScale * P0",
            message: "Square {kScale} ({kScale} times {kScale}), rather than multiplying {kScale} by two.",
          },
          {
            value: "P0",
            message: "Raising the supply voltage raises both voltage across R2 and current through R2, so power climbs sharply.",
          },
        ],
      ),
    ],
  };
}

function assumeAndScaleProblem(): Problem {
  return {
    id: "assume-and-scale",
    title: "Your turn: assume-and-scale on a combination ladder",
    intro: "Use linearity backward: pretend a clean voltage sits across $R_a \\parallel R_b$, find the trial supply voltage that creates it, and scale to the real battery.",
    generate: (rng) => ({ ...pick(rng, LADDER_SCALE_SETS) }),
    schematic: (v) => ({
      kind: "combo",
      volts: v.Vs!,
      resistors: [
        { label: "Rs", ohms: v.Rs! },
        { label: "Ra", ohms: v.Ra! },
        { label: "Rb", ohms: v.Rb! },
      ],
      note: "Series resistor Rs feeding parallel pair Ra and Rb for assume-and-scale linearity",
    }),
    steps: [
      num(
        "v-trial",
        "Suppose a trial voltage $V_{\\text{test}} = {VpairTest}$ V sits across the parallel pair $R_a = {Ra}$ Ω and $R_b = {Rb}$ Ω. Walking backward through $R_s = {Rs}$ Ω, what trial battery voltage $V_{s,\\text{test}}$ produces that state?",
        "V",
        [
          "Find the current in Ra and Rb at the trial voltage, add them to get the total current through Rs, then apply KVL.",
          "Itot_test = V_test/Ra + V_test/Rb, and Vs_test = V_test + Itot_test * Rs.",
          "Divide {VpairTest} V by {Ra} Ω and by {Rb} Ω, sum those branch currents, multiply by {Rs} Ω, and add {VpairTest} V.",
        ],
        "Branch currents sum to $I_{\\text{tot,test}} = {VpairTest}/{Ra} + {VpairTest}/{Rb}$, giving $V_{s,\\text{test}} = {VpairTest} + I_{\\text{tot,test}}\\cdot{Rs}$.",
        "VpairTest + VpairTest * (1 / Ra + 1 / Rb) * Rs",
        [
          {
            value: "VpairTest + (VpairTest / Rb) * Rs",
            message: "Rs carries the combined current of both Ra and Rb, not Rb's current alone.",
          },
          {
            value: "VpairTest * (1 / Ra + 1 / Rb) * Rs",
            message: "That is only the voltage drop across Rs. Add {VpairTest} V across the parallel pair to reach Vs_test.",
          },
          {
            value: "VpairTest + (VpairTest / Ra) * Rs",
            message: "Include both Ra and Rb branch currents when computing the current through Rs.",
          },
        ],
      ),
      num(
        "scale-factor",
        "The real battery is $V_s = {Vs}$ V instead of your trial supply $V_{s,\\text{test}}$. By what factor $k = V_s / V_{s,\\text{test}}$ must every trial current and voltage scale?",
        "",
        [
          "Linearity scales every circuit variable by the exact ratio of real input to trial input.",
          "Divide the real battery voltage by the trial supply voltage you just computed.",
          "Compute {Vs} V divided by your trial supply voltage from step one.",
        ],
        "Every voltage and current scales by $k = V_s / V_{s,\\text{test}}$.",
        "Vs / (VpairTest + VpairTest * (1 / Ra + 1 / Rb) * Rs)",
        [
          {
            value: "(VpairTest + VpairTest * (1 / Ra + 1 / Rb) * Rs) / Vs",
            message: "That ratio is upside down: you want real supply divided by trial supply.",
          },
          {
            value: "Vs / VpairTest",
            message: "Divide by the trial supply voltage Vs_test from step one, not by {VpairTest} V.",
          },
        ],
      ),
      num(
        "real-ib",
        "Scale your trial current in $R_b = {Rb}$ Ω by $k$ to find the actual current $I_b$ under $V_s = {Vs}$ V.",
        "A",
        [
          "First recall the trial current that flowed through Rb when the pair sat at the trial voltage.",
          "Ib = (V_test / Rb) * k.",
          "Divide {VpairTest} V by {Rb} Ω, then multiply by your scale factor from the previous step.",
        ],
        "$I_b = ({VpairTest}/{Rb}) \\cdot k$, which matches reducing the full network directly.",
        "(VpairTest / Rb) * (Vs / (VpairTest + VpairTest * (1 / Ra + 1 / Rb) * Rs))",
        [
          {
            value: "VpairTest / Rb",
            message: "That is only the unscaled trial current for the guessed {VpairTest} V. Multiply by the scale factor k.",
          },
          {
            value: "(VpairTest / Ra) * (Vs / (VpairTest + VpairTest * (1 / Ra + 1 / Rb) * Rs))",
            message: "That is the scaled current in Ra. Divide by {Rb} Ω for the current in Rb.",
          },
          {
            value: "(VpairTest * (1 / Ra + 1 / Rb)) * (Vs / (VpairTest + VpairTest * (1 / Ra + 1 / Rb) * Rs))",
            message: "That is the total current through Rs, before splitting between Ra and Rb.",
          },
        ],
      ),
    ],
  };
}

// --- Lesson 2 problems ---

function twoVoltageGuidedProblem(): Problem {
  return {
    id: "two-v-guided",
    title: "Guided: two batteries feeding a shared resistor",
    intro: "Turn off one battery at a time (short it to ground), compute each partial node voltage $V_n^{(1)}$ and $V_n^{(2)}$, then add them.",
    generate: (rng) => ({ ...pick(rng, TWO_VOLTAGE_SETS) }),
    schematic: (v) => ({
      kind: "two-sources",
      volts: v.V1!,
      volts2: v.V2!,
      resistors: [
        { label: "R1", ohms: v.R1! },
        { label: "Rm", ohms: v.Rm! },
        { label: "R2", ohms: v.R2! },
      ],
      branches: [
        { label: "I1", into: true },
        { label: "I2", into: true },
      ],
      note: "Two voltage sources V1 and V2 feeding shared center resistor Rm to ground",
    }),
    steps: [
      num(
        "vn-v1",
        "With $V_1 = {V1}$ V, $V_2 = {V2}$ V, $R_1 = {R1}$ Ω, $R_m = {Rm}$ Ω, and $R_2 = {R2}$ Ω: turn off $V_2$ (short it to ground) and find $V_n^{(1)}$, the partial node voltage due to $V_1$ alone.",
        "V",
        [
          "Shorting V2 ties the right side of R2 to ground, putting Rm and R2 in parallel.",
          "With Rm || R2 on the bottom of a divider, Vn^(1) = V1 * (Rm || R2) / (R1 + (Rm || R2)).",
          "Start by finding Rm || R2 from {Rm} Ω and {R2} Ω, then run the voltage divider from {V1} V with {R1} Ω on top.",
        ],
        "Shorting $V_2$ gives $R_m \\parallel R_2 = ({Rm}\\cdot{R2})/({Rm} + {R2})$, so $V_n^{(1)} = {V1}\\,(R_m \\parallel R_2)/(R_1 + R_m \\parallel R_2)$.",
        "V1 * ((Rm * R2) / (Rm + R2)) / (R1 + (Rm * R2) / (Rm + R2))",
        [
          {
            value: "V1 * Rm / (R1 + Rm)",
            message: "You opened V2 instead of shorting it—when V2 = 0 V, R2 sits in parallel with Rm to ground.",
          },
          {
            value: "V1 * R1 / (R1 + (Rm * R2) / (Rm + R2))",
            message: "That is the drop across R1. Node Vn sits across the parallel pair Rm || R2.",
          },
          {
            value: "V1",
            message: "R1 drops part of {V1} V before reaching node Vn.",
          },
        ],
      ),
      num(
        "vn-v2",
        "Now restore $V_2 = {V2}$ V and short $V_1 = {V1}$ V to ground. Find $V_n^{(2)}$, the partial node voltage due to $V_2$ alone.",
        "V",
        [
          "Shorting V1 puts R1 in parallel with Rm to ground, driven from V2 through R2.",
          "Vn^(2) = V2 * (R1 || Rm) / (R2 + (R1 || Rm)).",
          "Combine {R1} Ω in parallel with {Rm} Ω, then run the voltage divider from {V2} V with {R2} Ω on top.",
        ],
        "Shorting $V_1$ puts $R_1 \\parallel R_m$ at the node, so $V_n^{(2)} = {V2}\\,(R_1 \\parallel R_m)/(R_2 + R_1 \\parallel R_m)$.",
        "V2 * ((R1 * Rm) / (R1 + Rm)) / (R2 + (R1 * Rm) / (R1 + Rm))",
        [
          {
            value: "V2 * Rm / (R2 + Rm)",
            message: "Shorting V1 connects R1 to ground in parallel with Rm—never treat V1 = 0 V as an open gap.",
          },
          {
            value: "V2 * R2 / (R2 + (R1 * Rm) / (R1 + Rm))",
            message: "That is the voltage across R2. Put R1 || Rm in the divider numerator for Vn.",
          },
          {
            value: "V1 * ((Rm * R2) / (Rm + R2)) / (R1 + (Rm * R2) / (Rm + R2))",
            message: "That was slice one from V1. Now drive from {V2} V through {R2} Ω with V1 shorted.",
          },
        ],
      ),
      num(
        "vn-total",
        "Superpose both slices to find the total node voltage $V_n$ when both batteries are on.",
        "V",
        [
          "Both batteries push node Vn positive relative to ground, so their partial voltages add.",
          "Vn = Vn^(1) + Vn^(2).",
          "Sum the two partial voltages you computed in the first two steps.",
        ],
        "$V_n = V_n^{(1)} + V_n^{(2)}$.",
        "V1 * ((Rm * R2) / (Rm + R2)) / (R1 + (Rm * R2) / (Rm + R2)) + V2 * ((R1 * Rm) / (R1 + Rm)) / (R2 + (R1 * Rm) / (R1 + Rm))",
        [
          {
            value:
              "V1 * ((Rm * R2) / (Rm + R2)) / (R1 + (Rm * R2) / (Rm + R2)) - V2 * ((R1 * Rm) / (R1 + Rm)) / (R2 + (R1 * Rm) / (R1 + Rm))",
            message: "Both batteries have their positive terminal at the top, so both partial voltages raise Vn—add them.",
          },
          {
            value: "(V1 + V2) / 2",
            message: "The plain average ignores resistor weights R1, Rm, and R2. Add the two weighted partial voltages.",
          },
        ],
      ),
      num(
        "im-total",
        "What total downward current $I_m$ flows through the shared resistor $R_m = {Rm}$ Ω?",
        "A",
        [
          "Once you know the total voltage at node Vn, Ohm's law on Rm gives Im immediately.",
          "Im = Vn / Rm.",
          "Divide your total node voltage Vn by {Rm} Ω.",
        ],
        "$I_m = V_n / {Rm}$ A.",
        "(V1 * ((Rm * R2) / (Rm + R2)) / (R1 + (Rm * R2) / (Rm + R2)) + V2 * ((R1 * Rm) / (R1 + Rm)) / (R2 + (R1 * Rm) / (R1 + Rm))) / Rm",
        [
          {
            value: "V1 * ((Rm * R2) / (Rm + R2)) / (R1 + (Rm * R2) / (Rm + R2)) / Rm",
            message: "Include both sources—use the combined node voltage Vn, not Vn^(1) alone.",
          },
          {
            value: "V1 / R1 + V2 / R2",
            message: "V1/R1 + V2/R2 would only hold if Vn were clamped at 0 V. Here Vn sits above ground, so divide Vn by {Rm} Ω.",
          },
        ],
      ),
    ],
  };
}

function twoVoltageCurrentProblem(): Problem {
  return {
    id: "two-v-opposing-current",
    title: "Your turn: opposing signs on a branch current",
    intro: "Solve for the rightward current $I_1$ leaving $V_1$ through $R_1$. Watch the sign when $V_2$ pushes backward into grounded $V_1$.",
    generate: (rng) => ({ ...pick(rng, TWO_VOLTAGE_CURRENT_SETS) }),
    schematic: (v) => ({
      kind: "two-sources",
      volts: v.V1!,
      volts2: v.V2!,
      resistors: [
        { label: "R1", ohms: v.R1! },
        { label: "Rm", ohms: v.Rm! },
        { label: "R2", ohms: v.R2! },
      ],
      branches: [
        { label: "I1", into: true },
        { label: "I2", into: false },
      ],
      note: "Two-battery network tracking signed rightward branch current I1 through R1",
    }),
    steps: [
      num(
        "i1-v1",
        "Short $V_2 = {V2}$ V to ground and leave $V_1 = {V1}$ V on ($R_1 = {R1}$ Ω, $R_m = {Rm}$ Ω, $R_2 = {R2}$ Ω). What rightward current $I_1^{(1)}$ leaves $V_1$ through $R_1$?",
        "A",
        [
          "Find the equivalent resistance seen by V1 when V2 is shorted: R1 in series with (Rm || R2).",
          "I1^(1) = V1 / (R1 + (Rm || R2)).",
          "Combine {Rm} Ω in parallel with {R2} Ω, add {R1} Ω, and divide into {V1} V.",
        ],
        "With $V_2$ shorted, $R_{\\text{eq}} = {R1} + ({Rm} \\parallel {R2})$, so $I_1^{(1)} = {V1} / R_{\\text{eq}}$.",
        "V1 / (R1 + (Rm * R2) / (Rm + R2))",
        [
          {
            value: "V1 / (R1 + Rm)",
            message: "Shorting V2 puts R2 in parallel with Rm, lowering the resistance seen by V1.",
          },
          {
            value: "V1 / R1",
            message: "Node Vn is not ground when Rm and R2 sit below it—divide by R1 + (Rm || R2).",
          },
        ],
      ),
      num(
        "i1-v2",
        "Now short $V_1$ to ground and turn $V_2 = {V2}$ V back on. Keeping rightward as positive, what signed contribution $I_1^{(2)}$ flows through $R_1 = {R1}$ Ω?",
        "A",
        [
          "When V2 acts alone with V1 shorted, current flows leftward from Vn down R1 to ground—opposite to the I1 arrow.",
          "Find the node voltage Vn^(2) = V2 * (R1 || Rm) / (R2 + (R1 || Rm)), then negate Vn^(2) / R1.",
          "Compute Vn^(2) from {V2} V, divide by {R1} Ω, and attach a minus sign because it points leftward.",
        ],
        "From $V_2$ alone, $V_n^{(2)}$ drives current leftward back into grounded $V_1$, giving $I_1^{(2)} = -V_n^{(2)} / {R1}$.",
        "-(V2 * ((R1 * Rm) / (R1 + Rm)) / (R2 + (R1 * Rm) / (R1 + Rm))) / R1",
        [
          {
            value: "(V2 * ((R1 * Rm) / (R1 + Rm)) / (R2 + (R1 * Rm) / (R1 + Rm))) / R1",
            message: "Watch the arrow! I1 is defined rightward, while V2 pushes leftward through R1—include the minus sign.",
          },
          {
            value: "-V2 / (R1 + R2)",
            message: "Rm sits in parallel with R1 to ground; include Rm when finding Vn^(2) first.",
          },
        ],
      ),
      num(
        "i1-total",
        "Add both signed slices to find the total rightward current $I_1$ leaving $V_1$ when both batteries are active.",
        "A",
        [
          "Because both partial currents share the same rightward reference direction, add them directly (respecting the minus sign on slice two).",
          "I1 = I1^(1) + I1^(2).",
          "Combine your positive slice from step one with your negative slice from step two.",
        ],
        "Summing the signed slices gives $I_1 = I_1^{(1)} + I_1^{(2)} = (V_1 - V_n) / {R1}$.",
        "V1 / (R1 + (Rm * R2) / (Rm + R2)) - (V2 * ((R1 * Rm) / (R1 + Rm)) / (R2 + (R1 * Rm) / (R1 + Rm))) / R1",
        [
          {
            value: "V1 / (R1 + (Rm * R2) / (Rm + R2)) + (V2 * ((R1 * Rm) / (R1 + Rm)) / (R2 + (R1 * Rm) / (R1 + Rm))) / R1",
            message: "Adding the magnitudes ignores that V2 pushes leftward against I1. Keep the minus sign on slice two.",
          },
          {
            value: "(V1 - V2) / (R1 + R2)",
            message: "Center resistor Rm carries current to ground too, so the two batteries do not form one simple outer loop.",
          },
        ],
      ),
    ],
  };
}

// --- Lesson 3 problems ---

function mixedNodeGuidedProblem(): Problem {
  return {
    id: "mixed-node-guided",
    title: "Guided: voltage and current sources at one node",
    intro: "Zero one source at a time—open $I_s$, then short $V_s$—and add both partial voltages at node $V_n$.",
    generate: (rng) => ({ ...pick(rng, MIXED_SOURCE_SETS) }),
    schematic: (v) => ({
      kind: "superposition-mix",
      volts: v.Vs!,
      amps: v.iSrc!,
      resistors: [],
      superpositionMix: {
        volts: v.Vs!,
        amps: v.iSrc!,
        rLeft: v.rLeft!,
        rMid: v.rMid!,
        targetLabel: "Vn",
      },
      note: "Voltage source Vs through Rleft meeting upward current source Is and center resistor Rmid at node Vn",
    }),
    steps: [
      num(
        "vn-vs",
        "Network: $V_s = {Vs}$ V in series with $R_{\\text{left}} = {rLeft}$ Ω, center $R_{\\text{mid}} = {rMid}$ Ω to ground, and upward current source $I_s = {iSrc}$ A into node $V_n$. Turn off $I_s$ (open gap) and find $V_n^{(V)}$.",
        "V",
        [
          "When a current source is turned off, its branch becomes an open wire carrying zero current.",
          "With Is opened, Rleft and Rmid form an unloaded voltage divider: Vn^(V) = Vs * Rmid / (Rleft + Rmid).",
          "Multiply {Vs} V by {rMid} Ω and divide by ({rLeft} + {rMid}) Ω.",
        ],
        "Opening $I_s$ leaves a plain voltage divider: $V_n^{(V)} = {Vs} \\cdot {rMid} / ({rLeft} + {rMid})$.",
        "Vs * rMid / (rLeft + rMid)",
        [
          {
            value: "Vs * rLeft / (rLeft + rMid)",
            message: "That is the drop across Rleft. Node Vn sits across Rmid to ground.",
          },
          {
            value: "Vs",
            message: "Rleft sits between Vs and node Vn, so Vs divides between Rleft and Rmid.",
          },
          {
            value: "0",
            message: "Turning off a current source opens its branch—do not short node Vn to ground!",
          },
        ],
      ),
      num(
        "vn-is",
        "Now short $V_s = {Vs}$ V to ground and restore $I_s = {iSrc}$ A. Find the partial node voltage $V_n^{(I)}$.",
        "V",
        [
          "Shorting Vs ties the far end of Rleft directly to ground, parallel to Rmid.",
          "All of Is enters node Vn and flows to ground through Rleft || Rmid: Vn^(I) = Is * (Rleft || Rmid).",
          "Compute {rLeft} Ω in parallel with {rMid} Ω, then multiply by {iSrc} A.",
        ],
        "Shorting $V_s$ puts ${rLeft}\\ \\Omega \\parallel {rMid}\\ \\Omega$ across $I_s$, so $V_n^{(I)} = {iSrc} \\cdot ({rLeft} \\parallel {rMid})$.",
        "iSrc * (rLeft * rMid) / (rLeft + rMid)",
        [
          {
            value: "iSrc * rMid",
            message: "You treated Vs = 0 V as an open circuit instead of a short, dropping Rleft from the parallel path.",
          },
          {
            value: "iSrc * (rLeft + rMid)",
            message: "With Vs shorted to ground, Rleft and Rmid share node Vn and ground—they are in parallel, not series.",
          },
        ],
      ),
      num(
        "vn-total",
        "Sum both contributions to find the total node voltage $V_n$ when both sources run together.",
        "V",
        [
          "Both Vs and the upward Is push node Vn above ground, so their contributions add.",
          "Vn = Vn^(V) + Vn^(I).",
          "Add the partial voltage from step one to the partial voltage from step two.",
        ],
        "$V_n = V_n^{(V)} + V_n^{(I)}$.",
        "Vs * rMid / (rLeft + rMid) + iSrc * (rLeft * rMid) / (rLeft + rMid)",
        [
          {
            value: "Vs * rMid / (rLeft + rMid) - iSrc * (rLeft * rMid) / (rLeft + rMid)",
            message: "Is points upward into node Vn, adding to Vn rather than pulling it down.",
          },
          {
            value: "Vs + iSrc * rMid",
            message: "Include Rleft in both slices—it divides Vs in slice one and shunts Is in slice two.",
          },
        ],
      ),
    ],
  };
}

function mixedBranchPowerProblem(): Problem {
  return {
    id: "mixed-branch-power",
    title: "Your turn: branch current and resistor power with mixed sources",
    intro: "Find the total downward current $I_m$ through $R_{\\text{mid}}$, then compute the real power it dissipates.",
    generate: (rng) => ({ ...pick(rng, MIXED_SOURCE_SETS) }),
    schematic: (v) => ({
      kind: "superposition-mix",
      volts: v.Vs!,
      amps: v.iSrc!,
      resistors: [],
      superpositionMix: {
        volts: v.Vs!,
        amps: v.iSrc!,
        rLeft: v.rLeft!,
        rMid: v.rMid!,
        targetLabel: "Im",
      },
      note: "Mixed voltage and current sources driving center resistor Rmid",
    }),
    steps: [
      num(
        "imid",
        "With $V_s = {Vs}$ V, $R_{\\text{left}} = {rLeft}$ Ω, $R_{\\text{mid}} = {rMid}$ Ω, and upward $I_s = {iSrc}$ A, find the total downward current $I_m$ through $R_{\\text{mid}}$.",
        "A",
        [
          "Use superposition on the two currents through Rmid—or find total Vn first and divide by Rmid.",
          "Im = Vs / (Rleft + Rmid) + Is * Rleft / (Rleft + Rmid).",
          "Combine the Vs slice ({Vs} / ({rLeft} + {rMid})) with the current-divider share of {iSrc} A.",
        ],
        "By superposition, $I_m = {Vs}/({rLeft} + {rMid}) + {iSrc}\\cdot{rLeft}/({rLeft} + {rMid}) = V_n / {rMid}$.",
        "(Vs * rMid / (rLeft + rMid) + iSrc * (rLeft * rMid) / (rLeft + rMid)) / rMid",
        [
          {
            value: "Vs / (rLeft + rMid) + iSrc",
            message: "Not all of Is flows down Rmid—part of it flows leftward through Rleft to shorted Vs.",
          },
          {
            value: "Vs / (rLeft + rMid)",
            message: "That is only the contribution from Vs. Add Is's current-divider share through Rmid.",
          },
          {
            value: "iSrc * rLeft / (rLeft + rMid)",
            message: "That is only the contribution from Is. Add Vs's contribution too.",
          },
        ],
      ),
      num(
        "pmid",
        "Compute the total power dissipated in $R_{\\text{mid}} = {rMid}$ Ω when both sources are active together.",
        "W",
        [
          "Power is nonlinear, so compute it strictly from the combined total current (or total voltage)—never add single-source powers.",
          "Pm = Im^2 * Rmid.",
          "Square your total current Im from step one and multiply by {rMid} Ω.",
        ],
        "Combining currents first gives $P_m = I_m^2\\,{rMid}$ W (never $P_1 + P_2$).",
        "((Vs * rMid / (rLeft + rMid) + iSrc * (rLeft * rMid) / (rLeft + rMid)) / rMid)^2 * rMid",
        [
          {
            value: "(Vs / (rLeft + rMid))^2 * rMid + (iSrc * rLeft / (rLeft + rMid))^2 * rMid",
            message: "Power cannot be superposed! Adding P1 + P2 drops the cross term 2·I1·I2·Rmid. Square total Im first.",
          },
          {
            value: "((Vs * rMid / (rLeft + rMid) + iSrc * (rLeft * rMid) / (rLeft + rMid)) / rMid) * rMid",
            message: "Im times Rmid gives volts across Rmid, not watts. Square Im before multiplying by Rmid.",
          },
        ],
      ),
    ],
  };
}

// --- Lesson 4 problems ---

function transformVtoICollapseProblem(): Problem {
  return {
    id: "transform-collapse-mix",
    title: "Guided: transform a voltage branch to collapse parallel sources",
    intro: "Turn the $V_s$–$R_{\\text{left}}$ branch into a parallel current source so both currents add in one line.",
    generate: (rng) => ({ ...pick(rng, MIXED_SOURCE_SETS) }),
    schematic: (v) => ({
      kind: "superposition-mix",
      volts: v.Vs!,
      amps: v.iSrc!,
      resistors: [],
      superpositionMix: {
        volts: v.Vs!,
        amps: v.iSrc!,
        rLeft: v.rLeft!,
        rMid: v.rMid!,
        targetLabel: "Vn",
      },
      note: "Mixed-source network ready for a voltage-to-current source transformation on the left branch",
    }),
    steps: [
      num(
        "i-branch",
        "Transform the left branch ($V_s = {Vs}$ V in series with $R_{\\text{left}} = {rLeft}$ Ω) into a Norton current source $I_1$ in parallel with $R_{\\text{left}}$. What is $I_1$?",
        "A",
        [
          "Transform only the Vs–Rleft branch—leave Rmid and Is untouched for now.",
          "I1 = Vs / Rleft.",
          "Divide {Vs} V by {rLeft} Ω.",
        ],
        "Source transformation sets $I_1 = V_s / R_{\\text{left}} = {Vs} / {rLeft}$ A in parallel with ${rLeft}\\ \\Omega$.",
        "Vs / rLeft",
        [
          {
            value: "Vs / (rLeft + rMid)",
            message: "Transform only Vs and its series resistor Rleft—leave Rmid out of this conversion.",
          },
          {
            value: "Vs * rLeft",
            message: "Divide voltage by resistance to get current (I = V / R).",
          },
        ],
      ),
      num(
        "i-total",
        "Now both $I_1$ and $I_s = {iSrc}$ A feed node $V_n$ upward in parallel. What is their combined current $I_{\\text{total}}$?",
        "A",
        [
          "Parallel current sources pointing in the same direction simply add.",
          "Itotal = I1 + Is.",
          "Add your transformed current I1 to {iSrc} A.",
        ],
        "Parallel upward sources sum directly: $I_{\\text{total}} = {Vs}/{rLeft} + {iSrc}$ A.",
        "Vs / rLeft + iSrc",
        [
          {
            value: "Vs / rLeft - iSrc",
            message: "Both upward current arrows enter node Vn, so they add rather than cancel.",
          },
          {
            value: "Vs / (rLeft + rMid) + iSrc",
            message: "Use I1 = Vs / Rleft from step one, without Rmid in the denominator.",
          },
        ],
      ),
      num(
        "vn-collapsed",
        "Combine $R_{\\text{left}} = {rLeft}$ Ω and $R_{\\text{mid}} = {rMid}$ Ω in parallel across $I_{\\text{total}}$ to find node voltage $V_n$.",
        "V",
        [
          "After transforming, Rleft and Rmid both hang from node Vn down to ground in parallel.",
          "Vn = Itotal * (Rleft || Rmid).",
          "Multiply your combined current from step two by ({rLeft} × {rMid}) / ({rLeft} + {rMid}).",
        ],
        "$V_n = I_{\\text{total}} ({rLeft} \\parallel {rMid})$—matching Lesson 3's superposition voltage identically.",
        "(Vs / rLeft + iSrc) * (rLeft * rMid) / (rLeft + rMid)",
        [
          {
            value: "(Vs / rLeft + iSrc) * (rLeft + rMid)",
            message: "Rleft and Rmid sit in parallel across node Vn and ground, not in series.",
          },
          {
            value: "(Vs / rLeft + iSrc) * rMid",
            message: "Rleft stays in parallel with Rmid after the source transformation—combine both resistors first.",
          },
        ],
      ),
    ],
  };
}

function transformItoVDividerProblem(): Problem {
  return {
    id: "transform-i-to-v",
    title: "Your turn: transform a current source into a series divider",
    intro: "Flip $I_s \\parallel R_1$ into an equivalent voltage source in series with $R_1$, then solve the remaining voltage divider.",
    generate: (rng) => ({ ...pick(rng, TRANSFORM_I_TO_V_SETS) }),
    schematic: (v) => ({
      kind: "current-src",
      volts: 0,
      amps: v.iSrc!,
      resistors: [
        { label: "R1", ohms: v.R1! },
        { label: "R2", ohms: v.R2! },
        { label: "R3", ohms: v.R3! },
      ],
      note: "Current source Is in parallel with R1 feeding series R2 and output resistor R3 across terminals a and b",
    }),
    steps: [
      num(
        "veq",
        "Current source $I_s = {iSrc}$ A sits in parallel with $R_1 = {R1}$ Ω. Transform that parallel pair into a voltage source $V_{\\text{eq}}$ in series with $R_1$. What is $V_{\\text{eq}}$?",
        "V",
        [
          "Include only Is and the parallel resistor R1 directly across its leads.",
          "Veq = Is * R1.",
          "Multiply {iSrc} A by {R1} Ω.",
        ],
        "Source transformation gives $V_{\\text{eq}} = {iSrc} \\cdot {R1}$ V in series with ${R1}\\ \\Omega$.",
        "iSrc * R1",
        [
          {
            value: "iSrc * (R1 + R2)",
            message: "R2 is in series downstream, not in parallel with Is—transform only Is and R1.",
          },
          {
            value: "iSrc / R1",
            message: "Multiply current by resistance for voltage (V = I · R).",
          },
        ],
      ),
      num(
        "v-ab",
        "Now $V_{\\text{eq}}$ drives $R_1 = {R1}$ Ω, $R_2 = {R2}$ Ω, and $R_3 = {R3}$ Ω in one single series loop. Find the open-circuit voltage $V_{ab}$ across $R_3$.",
        "V",
        [
          "R1 and R2 sit in series on top of the divider, with R3 across terminals a and b at the bottom.",
          "Vab = Veq * R3 / (R1 + R2 + R3).",
          "Multiply your Veq from step one by {R3} Ω, then divide by ({R1} + {R2} + {R3}) Ω.",
        ],
        "The transformed loop is a single divider: $V_{ab} = V_{\\text{eq}}\\cdot{R3}/({R1} + {R2} + {R3})$.",
        "(iSrc * R1) * R3 / (R1 + R2 + R3)",
        [
          {
            value: "(iSrc * R1) * R3 / (R2 + R3)",
            message: "Keep R1 in series with Veq! Leaving R1 out loses part of the divider resistance.",
          },
          {
            value: "(iSrc * R1) * (R1 + R2) / (R1 + R2 + R3)",
            message: "Terminals a and b sit across R3, so R3 goes in the numerator.",
          },
          {
            value: "iSrc * R3",
            message: "Part of Is flows through R1—solve the transformed divider Veq · R3 / (R1 + R2 + R3).",
          },
        ],
      ),
    ],
  };
}

// --- Lesson 5 (Boss) problem ---

function bossDualSupplyMixerProblem(): Problem {
  return {
    id: "dual-supply-mixer",
    title: "Boss: solve the loaded dual-supply summing node",
    intro: "Find each source's partial contribution at summing node $V_n$, compute the total load current $I_L$, and calculate true power in $R_L$.",
    generate: (rng) => ({ ...pick(rng, BOSS_MIXER_SETS) }),
    schematic: (v) => ({
      kind: "superposition-mix",
      volts: v.Vs!,
      amps: v.iSrc!,
      resistors: [],
      superpositionMix: {
        volts: v.Vs!,
        amps: v.iSrc!,
        rLeft: v.rLeft!,
        rMid: v.rMid!,
        rRight: v.rRight!,
      },
      note: "Dual-supply summing node with voltage source Vs, Rleft, shunt Rmid, upward current source Is, and load RL",
    }),
    steps: [
      num(
        "vn-vs",
        "Circuit: $V_s = {Vs}$ V through $R_{\\text{left}} = {rLeft}$ Ω, shunt $R_{\\text{mid}} = {rMid}$ Ω, upward $I_s = {iSrc}$ A, and load $R_L = {rRight}$ Ω from node $V_n$ to ground. Open $I_s$ and find the partial node voltage $V_n^{(V)}$.",
        "V",
        [
          "With Is opened, both Rmid and RL hang in parallel from node Vn to ground.",
          "Compute R_right = Rmid || RL, then Vn^(V) = Vs * R_right / (Rleft + R_right).",
          "Combine {rMid} Ω in parallel with {rRight} Ω first, then run the voltage divider from {Vs} V across {rLeft} Ω.",
        ],
        "Opening $I_s$ puts ${rMid}\\ \\Omega \\parallel {rRight}\\ \\Omega$ on the bottom of the divider, yielding $V_n^{(V)}$.",
        "Vs * (1 / (1 / rMid + 1 / rRight)) / (rLeft + 1 / (1 / rMid + 1 / rRight))",
        [
          {
            value: "Vs * rMid / (rLeft + rMid)",
            message: "Do not drop the load RL! Both Rmid and RL hang across node Vn in parallel.",
          },
          {
            value: "Vs * rRight / (rLeft + rRight)",
            message: "Shunt resistor Rmid is still in parallel with RL—include both in R_right.",
          },
          {
            value: "Vs * rLeft / (rLeft + 1 / (1 / rMid + 1 / rRight))",
            message: "That is the drop across Rleft. Put Rmid || RL in the numerator for node Vn.",
          },
        ],
      ),
      num(
        "vn-is",
        "Now short $V_s = {Vs}$ V to ground and restore $I_s = {iSrc}$ A. Find the partial node voltage $V_n^{(I)}$.",
        "V",
        [
          "With Vs shorted, all three grounded resistors—Rleft, Rmid, and RL—sit in parallel at node Vn.",
          "Find R_par = 1 / (1/Rleft + 1/Rmid + 1/RL), then multiply by Is.",
          "Combine {rLeft} Ω, {rMid} Ω, and {rRight} Ω in parallel, then multiply by {iSrc} A.",
        ],
        "Shorting $V_s$ puts all three resistors in parallel at $V_n$, giving $V_n^{(I)} = {iSrc}\\,(R_{\\text{left}} \\parallel R_{\\text{mid}} \\parallel R_L)$.",
        "iSrc / (1 / rLeft + 1 / rMid + 1 / rRight)",
        [
          {
            value: "iSrc / (1 / rMid + 1 / rRight)",
            message: "Shorting Vs ties Rleft to ground too—include Rleft in the three-way parallel resistance.",
          },
          {
            value: "iSrc * rRight",
            message: "Current Is splits across Rleft, Rmid, and RL together, not RL alone.",
          },
          {
            value: "iSrc * (rLeft + rMid + rRight)",
            message: "All three resistors meet at node Vn and ground—combine them in parallel, not series.",
          },
        ],
      ),
      num(
        "i-load",
        "Add both partial voltages ($V_n = V_n^{(V)} + V_n^{(I)}$) and compute the total current $I_L$ through the load $R_L = {rRight}$ Ω.",
        "A",
        [
          "Add your two partial node voltages to get total Vn, then apply Ohm's law across RL.",
          "IL = (Vn^(V) + Vn^(I)) / RL.",
          "Sum your answers from steps one and two, then divide by {rRight} Ω.",
        ],
        "Superposing node voltages gives $V_n = V_n^{(V)} + V_n^{(I)}$, so $I_L = V_n / {rRight}$ A.",
        "(Vs / rLeft + iSrc) / (1 / rLeft + 1 / rMid + 1 / rRight) / rRight",
        [
          {
            value: "(Vs * (1 / (1 / rMid + 1 / rRight)) / (rLeft + 1 / (1 / rMid + 1 / rRight))) / rRight",
            message: "Include both Vn^(V) and Vn^(I) before dividing by {rRight} Ω.",
          },
          {
            value: "(iSrc / (1 / rLeft + 1 / rMid + 1 / rRight)) / rRight",
            message: "That leaves out Vn^(V) from Vs. Sum both voltage slices first.",
          },
          {
            value: "Vs / rLeft + iSrc",
            message: "That is the total Norton source current before splitting among Rleft, Rmid, and RL.",
          },
        ],
      ),
      num(
        "p-load",
        "Compute the true load power $P_L$ dissipated in $R_L = {rRight}$ Ω with both supplies active.",
        "W",
        [
          "Never add partial powers P1 + P2 from the two slices. Use the combined total load current or voltage.",
          "PL = IL^2 * RL (or Vn^2 / RL).",
          "Square your total load current IL from step three and multiply by {rRight} Ω.",
        ],
        "True load power uses total current: $P_L = I_L^2\\,{rRight}$ W. Adding $P_1 + P_2$ misses the cross term $2 I_1 I_2 R_L$.",
        "((Vs / rLeft + iSrc) / (1 / rLeft + 1 / rMid + 1 / rRight) / rRight)^2 * rRight",
        [
          {
            value:
              "((Vs * (1 / (1 / rMid + 1 / rRight)) / (rLeft + 1 / (1 / rMid + 1 / rRight)))^2 + (iSrc / (1 / rLeft + 1 / rMid + 1 / rRight))^2) / rRight",
            message:
              "Power does not superpose! Adding P1 + P2 leaves out the cross term 2·I1·I2·RL. Square the total current IL instead.",
          },
          {
            value: "((Vs / rLeft + iSrc) / (1 / rLeft + 1 / rMid + 1 / rRight) / rRight) * rRight",
            message: "IL times RL is the node voltage Vn in volts, not watts. Square IL before multiplying by RL.",
          },
          {
            value: "(Vs * (1 / (1 / rMid + 1 / rRight)) / (rLeft + 1 / (1 / rMid + 1 / rRight)))^2 / rRight",
            message: "That is only P1 from Vs alone. Use the total combined load current IL.",
          },
        ],
      ),
      choice(
        "power-nonlinearity",
        "Compare your true load power $P_L$ with $P_1 + P_2$ (what you would get by calculating load power for $V_s$ alone and $I_s$ alone and adding them). Why can't power be superposed directly?",
        [
          {
            id: "cross-term",
            label: "Power depends on current squared, so (I1 + I2)^2 R includes an extra 2*I1*I2*R cross term",
          },
          {
            id: "source-waste",
            label: "Shorting Vs wastes extra internal power inside Rleft during the second slice",
          },
          {
            id: "kcl-single",
            label: "Kirchhoff's current law only holds when one source is turned on at a time",
          },
          {
            id: "r-changes",
            label: "Load resistance drops when two sources drive the summing node together",
          },
        ],
        "cross-term",
        [
          "Expand the quadratic formula P = (I1 + I2)^2 * RL algebraically.",
          "Power is a quadratic function of current, not a linear function, so f(a + b) differs from f(a) + f(b).",
          "Look for the choice that points to squaring a sum of two currents.",
        ],
        "Expanding $P_L = (I_1 + I_2)^2 R_L = I_1^2 R_L + I_2^2 R_L + 2 I_1 I_2 R_L = P_1 + P_2 + 2 I_1 I_2 R_L$ proves why linear superposition applies to $V$ and $I$, never directly to $P$.",
        {
          "source-waste": "Each slice is an exact algebraic tool on an ideal linear network—nothing is wasted inside Rleft.",
          "kcl-single": "KCL holds at every instant regardless of how many sources are active at once.",
          "r-changes": "An ideal resistor RL keeps constant resistance regardless of voltage or current.",
        },
      ),
    ],
  };
}
