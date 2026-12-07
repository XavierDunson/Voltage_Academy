import type { Rng } from "../../lib/rng";
import type { Chapter, ChoiceStep, NumStep, Problem } from "../types";

export const OP_AMPS_FOOTER =
  "Voltage Academy is a practice companion to your college coursework, not a replacement for it.";

/** Extra XP when the boss lesson is cleared without opening the solution on every step. */
export const OP_AMPS_BOSS_BONUS = 48;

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

export const BUFFER_SAG_SETS = [
  { Vs: 12, R1: 600, R2: 300, RL: 300 },
  { Vs: 15, R1: 400, R2: 600, RL: 300 },
  { Vs: 18, R1: 300, R2: 600, RL: 300 },
  { Vs: 18, R1: 600, R2: 1200, RL: 600 },
  { Vs: 15, R1: 500, R2: 1000, RL: 1000 },
  { Vs: 24, R1: 800, R2: 400, RL: 400 },
] as const;

export const BUFFER_LOAD_SETS = [
  { Vs: 12, R1: 300, R2: 900, RL: 450 },
  { Vs: 15, R1: 500, R2: 1000, RL: 250 },
  { Vs: 18, R1: 600, R2: 300, RL: 150 },
  { Vs: 16, R1: 400, R2: 1200, RL: 300 },
  { Vs: 20, R1: 600, R2: 400, RL: 200 },
  { Vs: 24, R1: 800, R2: 400, RL: 160 },
] as const;

export const INVERTING_SETS = [
  { vIn: 1.5, rInK: 5, rFk: 20, rIn: 5000, rF: 20000 },
  { vIn: 2, rInK: 4, rFk: 12, rIn: 4000, rF: 12000 },
  { vIn: 1.2, rInK: 2, rFk: 10, rIn: 2000, rF: 10000 },
  { vIn: 2.5, rInK: 5, rFk: 15, rIn: 5000, rF: 15000 },
  { vIn: 0.8, rInK: 2, rFk: 14, rIn: 2000, rF: 14000 },
  { vIn: 1.8, rInK: 3, rFk: 18, rIn: 3000, rF: 18000 },
] as const;

export const INVERTING_NEG_SETS = [
  { vIn: -1.5, rInK: 3, rFk: 15, rIn: 3000, rF: 15000 },
  { vIn: -2, rInK: 5, rFk: 20, rIn: 5000, rF: 20000 },
  { vIn: -1.2, rInK: 4, rFk: 24, rIn: 4000, rF: 24000 },
  { vIn: -0.8, rInK: 2, rFk: 18, rIn: 2000, rF: 18000 },
  { vIn: -2.5, rInK: 10, rFk: 30, rIn: 10000, rF: 30000 },
  { vIn: -1.6, rInK: 8, rFk: 32, rIn: 8000, rF: 32000 },
] as const;

export const NONINV_SETS = [
  { vIn: 1.5, rGk: 4, rFk: 20, rG: 4000, rF: 20000 },
  { vIn: 1.2, rGk: 5, rFk: 15, rG: 5000, rF: 15000 },
  { vIn: 2, rGk: 3, rFk: 12, rG: 3000, rF: 12000 },
  { vIn: 0.8, rGk: 2, rFk: 14, rG: 2000, rF: 14000 },
  { vIn: 1.6, rGk: 5, rFk: 25, rG: 5000, rF: 25000 },
  { vIn: 2.5, rGk: 10, rFk: 20, rG: 10000, rF: 20000 },
] as const;

export const NONINV_CURRENT_SETS = [
  { vIn: 1.2, rGk: 4, rFk: 12, rG: 4000, rF: 12000 },
  { vIn: 1.5, rGk: 3, rFk: 12, rG: 3000, rF: 12000 },
  { vIn: 2, rGk: 5, rFk: 20, rG: 5000, rF: 20000 },
  { vIn: 1.8, rGk: 6, rFk: 24, rG: 6000, rF: 24000 },
  { vIn: 2.4, rGk: 8, rFk: 24, rG: 8000, rF: 24000 },
  { vIn: 1, rGk: 2, rFk: 16, rG: 2000, rF: 16000 },
] as const;

export const SUMMING_RAIL_SETS = [
  { v1: 2, v2: 3, r1k: 4, r2k: 5, rFk: 20, r1: 4000, r2: 5000, rF: 20000, railV: 15 },
  { v1: 3, v2: 2, r1k: 6, r2k: 5, rFk: 25, r1: 6000, r2: 5000, rF: 25000, railV: 12 },
  { v1: 1.5, v2: 2.5, r1k: 3, r2k: 10, rFk: 24, r1: 3000, r2: 10000, rF: 24000, railV: 12 },
  { v1: 2.4, v2: 1.6, r1k: 4, r2k: 8, rFk: 25, r1: 4000, r2: 8000, rF: 25000, railV: 15 },
  { v1: 3.6, v2: 1.2, r1k: 6, r2k: 4, rFk: 20, r1: 6000, r2: 4000, rF: 20000, railV: 12 },
  { v1: 1.8, v2: 2.8, r1k: 3, r2k: 7, rFk: 18, r1: 3000, r2: 7000, rF: 18000, railV: 15 },
] as const;

export const DIFF_AMP_SETS = [
  { v1: 1.5, v2: 3.5, r1k: 5, rFk: 15, r1: 5000, rF: 15000, railV: 12 },
  { v1: 4.5, v2: 2.5, r1k: 4, rFk: 16, r1: 4000, rF: 16000, railV: 12 },
  { v1: 1.4, v2: 3, r1k: 2, rFk: 10, r1: 2000, rF: 10000, railV: 12 },
  { v1: 3.6, v2: 1.6, r1k: 4, rFk: 12, r1: 4000, rF: 12000, railV: 15 },
  { v1: 1.8, v2: 3.6, r1k: 3, rFk: 12, r1: 3000, rF: 12000, railV: 15 },
  { v1: 3.2, v2: 2, r1k: 2, rFk: 14, r1: 2000, rF: 14000, railV: 12 },
] as const;

export const BOSS_CASCADE_SETS = [
  { v1: 2.4, v2: 2.6, r1k: 2, rF1k: 12, rGk: 4, rF2k: 16, r1: 2000, rF1: 12000, rG: 4000, rF2: 16000, railV: 12 },
  { v1: 2.2, v2: 2.5, r1k: 3, rF1k: 12, rGk: 5, rF2k: 25, r1: 3000, rF1: 12000, rG: 5000, rF2: 25000, railV: 12 },
  { v1: 2.3, v2: 2.5, r1k: 2, rF1k: 14, rGk: 5, rF2k: 20, r1: 2000, rF1: 14000, rG: 5000, rF2: 20000, railV: 15 },
  { v1: 2.1, v2: 2.4, r1k: 4, rF1k: 20, rGk: 3, rF2k: 18, r1: 4000, rF1: 20000, rG: 3000, rF2: 18000, railV: 15 },
  { v1: 1.95, v2: 2.2, r1k: 3, rF1k: 24, rGk: 5, rF2k: 15, r1: 3000, rF1: 24000, rG: 5000, rF2: 15000, railV: 12 },
  { v1: 2.4, v2: 2.7, r1k: 2, rF1k: 10, rGk: 3, rF2k: 15, r1: 2000, rF1: 10000, rG: 3000, rF2: 15000, railV: 12 },
] as const;

export const BOSS_CLIP_SETS = [
  { vMid: 2.5, rGk: 4, rF2k: 20, rG: 4000, rF2: 20000, railV: 12 },
  { vMid: 2.6, rGk: 3, rF2k: 15, rG: 3000, rF2: 15000, railV: 12 },
  { vMid: 2.8, rGk: 3, rF2k: 18, rG: 3000, rF2: 18000, railV: 15 },
  { vMid: 3.5, rGk: 4, rF2k: 16, rG: 4000, rF2: 16000, railV: 15 },
  { vMid: 2.4, rGk: 2, rF2k: 14, rG: 2000, rF2: 14000, railV: 12 },
  { vMid: 4.5, rGk: 3, rF2k: 9, rG: 3000, rF2: 9000, railV: 15 },
] as const;

/**
 * Chapter 19: Operational amplifiers.
 * Golden rules & unity-gain voltage follower, inverting amplifier,
 * non-inverting amplifier, summing & balanced difference stages with supply rails,
 * and a cascaded bridge sensor front-end boss.
 */
export const opAmpsChapter: Chapter = {
  id: "op-amps",
  number: 19,
  title: "Operational amplifiers",
  blurb: "Negative feedback tames huge open-loop gain into exact resistor ratios: buffers, inverting, non-inverting, summing, and difference stages.",
  college: "Intro circuits and analog electronics: ideal op-amp golden rules, feedback topologies, and supply-rail limits.",
  topics: ["Golden rules & buffer", "Inverting amplifier", "Non-inverting amplifier", "Summing, difference & rails"],
  art: "oa-golden",
  badge: "Feedback Crafter",
  lessons: [
    {
      id: "ideal-op-amp-rules",
      title: "Golden rules and the voltage follower",
      minutes: 15,
      summary: "Zero input current and V- = V+ under negative feedback explain why a unity-gain buffer stops a voltage divider from sagging.",
      kind: "play",
      blocks: [
        { type: "art", art: "oa-golden" },
        {
          type: "p",
          text: "An operational amplifier (op-amp) senses the tiny voltage gap between its non-inverting ($+$) and inverting ($-$) input pins and multiplies that difference by an enormous open-loop gain $A_{OL}$ (often $10^5$ or higher), driving an output stage powered by supply rails $\\pm V_{\\text{rail}}$. On its own, even a single millivolt between $V_+$ and $V_-$ slams the output against a supply rail.",
        },
        {
          type: "callout",
          title: "Math pit stop: feedback as an equation",
          text: "Instead of leaving the op-amp open-loop, connect a feedback path from $V_{\\text{out}}$ back to the inverting ($-$) terminal. That turns the circuit into a self-correcting equation: if $V_{\\text{out}}$ climbs too high, $V_-$ rises above $V_+$, flipping $(V_+ - V_-)$ negative and pulling $V_{\\text{out}}$ straight back down. Because $A_{OL}$ is huge while $V_{\\text{out}} = A_{OL}(V_+ - V_-)$ stays bounded inside the rails, $(V_+ - V_-) = V_{\\text{out}}/A_{OL} \\approx 0$.",
        },
        {
          type: "math",
          tex: "I_+ = I_- = 0, \\qquad V_- = V_+ \\quad (\\text{under negative feedback inside the rails})",
        },
        {
          type: "p",
          text: "Those two facts are the ideal op-amp golden rules. Wire $V_{\\text{out}}$ directly back to $V_-$ and apply a signal to $V_+$ and you build a unity-gain voltage follower (buffer): $V_{\\text{out}} = V_- = V_+$. It adds no voltage gain, yet its job is essential—because $I_+ = 0$, it draws zero current from whatever came before it while supplying full load current from its own power rails.",
        },
        {
          type: "p",
          text: "Worked check: a $12\\text{ V}$ supply drives a $600\\ \\Omega$ / $300\\ \\Omega$ divider aiming for $12 \\cdot 300 / (600 + 300) = 4\\text{ V}$. Hang a $300\\ \\Omega$ load straight across the $300\\ \\Omega$ leg and the parallel pair drops to $150\\ \\Omega$, pulling the voltage down to $12 \\cdot 150 / (600 + 150) = 2.4\\text{ V}$. Drop a voltage follower between the divider and the load and $I_+ = 0$ leaves the divider completely unloaded at $4\\text{ V}$, while the op-amp output pushes $4 / 300 \\approx 13.33\\text{ mA}$ into the load.",
        },
        {
          type: "callout",
          title: "Before you start",
          text: OP_AMPS_FOOTER,
        },
      ],
      problems: [bufferDividerSagProblem(), bufferLoadIsolationProblem()],
    },
    {
      id: "inverting-amp",
      title: "The inverting amplifier",
      minutes: 16,
      summary: "Pin + to ground to create a virtual ground at -, apply KCL for gain -Rf / Rin, and find input resistance Rin.",
      kind: "play",
      blocks: [
        { type: "art", art: "oa-inverting" },
        {
          type: "p",
          text: "Ground the non-inverting pin ($V_+ = 0\\text{ V}$), feed the input signal $V_{\\text{in}}$ through $R_{\\text{in}}$ into the inverting ($-$) node, and connect feedback resistor $R_f$ from $V_{\\text{out}}$ back to $-$. Negative feedback forces $V_- = V_+ = 0\\text{ V}$—a virtual ground. The node sits at $0\\text{ V}$ potential even though no ground wire touches it.",
        },
        {
          type: "p",
          text: "By golden rule one ($I_- = 0$), zero current enters the op-amp pin itself, so KCL at the virtual-ground node says every amp entering from $V_{\\text{in}}$ through $R_{\\text{in}}$ must keep going through $R_f$ to $V_{\\text{out}}$. Writing both branch currents leaving the $0\\text{ V}$ node yields the inverting gain formula immediately:",
        },
        {
          type: "math",
          tex: "\\frac{V_{\\text{in}} - 0}{R_{\\text{in}}} + \\frac{V_{\\text{out}} - 0}{R_f} = 0 \\quad\\Longrightarrow\\quad A_v = \\frac{V_{\\text{out}}}{V_{\\text{in}}} = -\\frac{R_f}{R_{\\text{in}}}",
        },
        {
          type: "p",
          text: "Notice two key consequences. First, the minus sign means the amplifier flips polarity: a positive input produces a negative output, and a negative input produces a positive output. Second, because $V_-$ stays pinned at $0\\text{ V}$, the input source drives $I_{\\text{in}} = V_{\\text{in}} / R_{\\text{in}}$ as if $R_{\\text{in}}$ went straight to ground—so the stage's input resistance is simply $R_{\\text{in, stage}} = R_{\\text{in}}$.",
        },
        {
          type: "callout",
          title: "Virtual ground is not a physical short",
          text: "If you actually wired the inverting pin to ground, Vout could no longer push current through Rf to adjust V-. Feedback holds V- at 0 V dynamically by swinging Vout to match the incoming current.",
        },
      ],
      problems: [invKclGainProblem(), invNegativeAndRinProblem()],
    },
    {
      id: "non-inverting-amp",
      title: "The non-inverting amplifier",
      minutes: 15,
      summary: "Send Vin straight to + and feed Vout back through an Rg-Rf divider to get positive gain 1 + Rf / Rg.",
      kind: "play",
      blocks: [
        { type: "art", art: "oa-noninverting" },
        {
          type: "p",
          text: "To amplify a signal without flipping its sign—and without loading a delicate sensor—feed $V_{\\text{in}}$ directly into the $+$ pin ($V_+ = V_{\\text{in}}$). Wire $R_f$ from $V_{\\text{out}}$ to $-$, and $R_g$ from $-$ to ground. Because golden rule one guarantees $I_- = 0$, zero current branches into the op-amp pin, leaving $R_f$ and $R_g$ as a plain unloaded voltage divider.",
        },
        {
          type: "p",
          text: "Golden rule two sets that divider tap equal to $V_+ = V_{\\text{in}}$. Solving the divider equation for $V_{\\text{out}}$ gives a strictly positive gain of one plus the resistor ratio:",
        },
        {
          type: "math",
          tex: "V_- = V_{\\text{out}}\\,\\frac{R_g}{R_g + R_f} = V_{\\text{in}} \\quad\\Longrightarrow\\quad A_v = \\frac{V_{\\text{out}}}{V_{\\text{in}}} = 1 + \\frac{R_f}{R_g}",
        },
        {
          type: "p",
          text: "Look how everything connects: if you replace $R_f$ with a $0\\ \\Omega$ wire and omit $R_g$, $A_v = 1 + 0 = 1$, returning straight to Lesson 1's voltage follower. Because $V_{\\text{in}}$ sees only the $+$ input pin where $I_+ = 0$, the non-inverting amplifier presents ideal infinite input resistance—even a high-resistance sensor suffers zero voltage drop.",
        },
        {
          type: "callout",
          title: "Watch the + 1 and which resistor sits at ground",
          text: "Forgetting the + 1 confuses non-inverting gain with inverting gain. Always place feedback Rf (from Vout to -) in the numerator and ground leg Rg (from - to ground) in the denominator.",
        },
      ],
      problems: [nonInvDividerGainProblem(), nonInvFeedbackCurrentProblem()],
    },
    {
      id: "summing-and-diff",
      title: "Summing, difference, and rail limits",
      minutes: 17,
      summary: "Mix weighted inputs at virtual ground, subtract two channels with a balanced difference amp, and clamp outputs at the supply rails.",
      kind: "play",
      blocks: [
        { type: "art", art: "oa-summing" },
        {
          type: "p",
          text: "An inverting summing amplifier ties two (or more) input voltages $V_1, V_2$ through resistors $R_1, R_2$ into the same virtual-ground ($0\\text{ V}$) node. Because $V_-$ stays pinned at $0\\text{ V}$, each input current $I_k = V_k / R_k$ flows without affecting the other channels, and all of them sum together through $R_f$.",
        },
        {
          type: "p",
          text: "When you want to subtract two signals—for example cancelling shared hum or a bridge offset—use a balanced difference amplifier with matched resistor ratios ($R_2 = R_1$ on the $+$ branch and $R_g = R_f$ to ground). Setting $V_- = V_+ = V_2 R_f / (R_1 + R_f)$ makes the output depend strictly on $(V_2 - V_1)$.",
        },
        {
          type: "math",
          tex: "V_{\\text{sum}} = -R_f\\left(\\frac{V_1}{R_1} + \\frac{V_2}{R_2}\\right), \\qquad V_{\\text{diff}} = \\frac{R_f}{R_1}(V_2 - V_1)",
        },
        {
          type: "p",
          text: "Real op-amps have one hard ceiling: the output cannot swing outside the power supply rails $\\pm V_{\\text{rail}}$. If the ideal linear formula predicts an output beyond $+V_{\\text{rail}}$ or below $-V_{\\text{rail}}$, the output clips (saturates) at that rail and the golden rule $V_- = V_+$ stops holding until the inputs return to the linear range.",
        },
        {
          type: "math",
          tex: "V_{\\text{out}} = \\operatorname{clamp}(V_{\\text{ideal}},\\, -V_{\\text{rail}},\\, +V_{\\text{rail}})",
        },
        {
          type: "callout",
          title: "Linear equations stop at the rails",
          text: "Always compute the ideal output first, then compare its magnitude against Vrail. Once clipped, V- no longer tracks V+.",
        },
      ],
      problems: [summingMixerRailsProblem(), diffAmpBalancedProblem()],
    },
    {
      id: "boss-sensor-front-end",
      title: "Boss: the bridge sensor front-end",
      minutes: 18,
      summary: "Chain a balanced difference stage into a non-inverting stage, verify feedback current, and check supply-rail clipping.",
      kind: "play",
      boss: true,
      blocks: [
        { type: "art", art: "oa-boss" },
        {
          type: "p",
          text: "A bridge strain sensor outputs two voltages $V_1$ and $V_2$ sitting near half-supply, with only a small millivolt difference $(V_2 - V_1)$ carrying the signal. Stage 1 is a balanced difference amplifier ($R_1$, $R_{f1}$) that subtracts out the shared bias and produces $V_{\\text{mid}}$. Stage 2 is a non-inverting amplifier ($R_g$, $R_{f2}$) that boosts $V_{\\text{mid}}$ without loading Stage 1, running on $\\pm V_{\\text{rail}}$ rails.",
        },
        {
          type: "math",
          tex: "V_{\\text{mid}} = \\frac{R_{f1}}{R_1}(V_2 - V_1), \\qquad A_{\\text{total}} = A_{v1}\\,A_{v2}, \\qquad V_{\\text{out}} = \\operatorname{clamp}(A_{v2}\\,V_{\\text{mid}},\\, -V_{\\text{rail}},\\, +V_{\\text{rail}})",
        },
        {
          type: "callout",
          title: "Badge",
          text: "Clearing both front-end checks completes Chapter 19, pays the boss bonus on top of step XP (when at least one boss step is earned without opening the worked solution), and unlocks the Feedback Crafter badge.",
        },
      ],
      problems: [bossBridgeDiffCascadeProblem(), bossStage2RailLimitProblem()],
    },
  ],
};

// --- Lesson 1 problems ---

function bufferDividerSagProblem(): Problem {
  return {
    id: "buffer-divider-sag",
    title: "Guided: unbuffered sag vs. a voltage follower",
    intro: "Compare wiring a load $R_L$ directly onto a voltage divider against inserting an ideal unity-gain buffer.",
    generate: (rng) => ({ ...pick(rng, BUFFER_SAG_SETS) }),
    schematic: (v) => ({
      kind: "opamp",
      volts: 0,
      resistors: [],
      opAmp: {
        topology: "buffer",
        vinLabel: "Divider tap",
        r1: v.R1!,
        r2: v.R2!,
        rIn: v.RL!,
      },
      note: `Unity-gain voltage follower isolating a ${v.Vs} V divider (R1 = ${v.R1} Ω, R2 = ${v.R2} Ω) from load RL = ${v.RL} Ω`,
    }),
    steps: [
      choice(
        "golden-input-current",
        "With the output wired straight back to the inverting ($-$) pin, the divider ($V_s = {Vs}$ V, $R_1 = {R1}$ Ω, $R_2 = {R2}$ Ω) connects to the $+$ input. Under the ideal op-amp golden rules, how much current enters the $+$ input pin?",
        [
          { id: "zero", label: "Zero amps — the ideal input draws no current" },
          { id: "div", label: "Vs / (R1 + R2) — the entire divider current" },
          { id: "load", label: "V+ / RL — whatever current the load requires" },
          { id: "top", label: "Vs / R1 — set solely by the top resistor" },
        ],
        "zero",
        [
          "Think about the input impedance of an ideal operational amplifier.",
          "Golden rule one sets both input pin currents I+ and I- equal regardless of feedback.",
          "Ideal op-amp inputs behave like open circuits, letting zero charge enter the input terminals.",
        ],
        "Ideal golden rule one states $I_+ = I_- = 0$: the $+$ input senses the divider voltage without drawing any current from it.",
        {
          div: "The divider current Vs / (R1 + R2) flows straight down through R1 and R2 to ground rather than entering the + pin.",
          load: "The op-amp output stage drives the load current into RL from its power rails; the + input pin takes none of it.",
          top: "R1 carries the divider current down into R2, not into the op-amp input pin.",
        },
      ),
      num(
        "unbuffered-v",
        "First skip the buffer and wire the load $R_L = {RL}$ Ω directly across $R_2 = {R2}$ Ω (with $V_s = {Vs}$ V and $R_1 = {R1}$ Ω). What sagged voltage appears across $R_L$?",
        "V",
        [
          "Without a buffer, RL shares both nodes with R2, pulling the bottom leg resistance down.",
          "Combine R2 || RL first, then apply the voltage divider formula with R1 on top.",
          "Start by computing the parallel equivalent of {R2} Ω and {RL} Ω, then divide Vs × R_par by ({R1} + R_par).",
        ],
        "With $R_L$ attached directly, $R_{\\text{par}} = ({R2} \\parallel {RL})\\ \\Omega$ sits in the bottom leg, giving $V_{\\text{unbuf}} = {Vs} \\cdot R_{\\text{par}} / ({R1} + R_{\\text{par}})$.",
        "Vs * ((R2 * RL) / (R2 + RL)) / (R1 + (R2 * RL) / (R2 + RL))",
        [
          {
            value: "Vs * R2 / (R1 + R2)",
            message: "That is the unloaded divider voltage. Without the buffer, RL sits in parallel with R2 and pulls the output down.",
          },
          {
            value: "Vs * R2 / (R1 + R2 + RL)",
            message: "R2 and RL are wired in parallel, not in series. Combine R2 || RL instead of adding all three resistors.",
          },
          {
            value: "Vs * R1 / (R1 + (R2 * RL) / (R2 + RL))",
            message: "That is the voltage dropped across R1. The load sees the bottom parallel combination (R2 || RL).",
          },
        ],
      ),
      num(
        "buffered-v",
        "Now insert the unity-gain voltage follower between the divider tap and $R_L = {RL}$ Ω. What buffered output voltage reaches $R_L$?",
        "V",
        [
          "Because I+ = 0, RL no longer loads the R1-R2 divider at all, and the buffer forces Vout = V+.",
          "Compute the unloaded divider voltage V+ = Vs · R2 / (R1 + R2).",
          "Multiply {Vs} V by {R2} Ω and divide by ({R1} + {R2}) Ω.",
        ],
        "With $I_+ = 0$, the divider sits unloaded at $V_+ = {Vs} \\cdot {R2} / ({R1} + {R2})$, and negative feedback forces $V_{\\text{out}} = V_- = V_+$.",
        "Vs * R2 / (R1 + R2)",
        [
          {
            value: "Vs * ((R2 * RL) / (R2 + RL)) / (R1 + (R2 * RL) / (R2 + RL))",
            message: "That is the sagged unbuffered voltage. The voltage follower draws I+ = 0 so RL cannot pull the divider down.",
          },
          {
            value: "Vs",
            message: "A buffer copies V+ at unity gain rather than outputting the full supply Vs.",
          },
          {
            value: "Vs * R1 / (R1 + R2)",
            message: "The + input taps the node above R2, so put R2 in the numerator rather than R1.",
          },
        ],
      ),
    ],
  };
}

function bufferLoadIsolationProblem(): Problem {
  return {
    id: "buffer-load-isolation",
    title: "Your turn: buffer output current vs. divider current",
    intro: "Find the buffered output voltage, the load current delivered by the op-amp output, and the separate current flowing inside the divider.",
    generate: (rng) => ({ ...pick(rng, BUFFER_LOAD_SETS) }),
    schematic: (v) => ({
      kind: "opamp",
      volts: 0,
      resistors: [],
      opAmp: {
        topology: "buffer",
        vinLabel: "Divider tap",
        r1: v.R1!,
        r2: v.R2!,
        rIn: v.RL!,
      },
      note: `Buffered divider (${v.Vs} V, R1 = ${v.R1} Ω, R2 = ${v.R2} Ω) feeding RL = ${v.RL} Ω`,
    }),
    steps: [
      num(
        "vout",
        "A {Vs} V supply feeds a divider ($R_1 = {R1}$ Ω on top, $R_2 = {R2}$ Ω to ground) wired into an ideal voltage follower driving $R_L = {RL}$ Ω. What is the buffered output voltage $V_{\\text{out}}$?",
        "V",
        [
          "I+ = 0 keeps the divider completely unloaded, while Vout copies V+.",
          "Vout = Vs · R2 / (R1 + R2).",
          "Multiply {Vs} V by {R2} Ω and divide by the sum ({R1} + {R2}) Ω.",
        ],
        "Unloaded divider voltage is $V_+ = {Vs} \\cdot {R2} / ({R1} + {R2})$, and the voltage follower copies $V_{\\text{out}} = V_+$.",
        "Vs * R2 / (R1 + R2)",
        [
          {
            value: "Vs * ((R2 * RL) / (R2 + RL)) / (R1 + (R2 * RL) / (R2 + RL))",
            message: "The voltage follower isolates RL from the divider, so do not put RL in parallel with R2.",
          },
          {
            value: "Vs * R1 / (R1 + R2)",
            message: "Put the bottom resistor R2 in the numerator to get the node voltage V+.",
          },
          {
            value: "Vs",
            message: "The buffer has unity gain on V+, not on the raw supply Vs.",
          },
        ],
      ),
      num(
        "iload",
        "What current $I_L$ does the op-amp output pin supply into $R_L = {RL}$ Ω?",
        "A",
        [
          "The op-amp output holds Vout across RL directly to ground.",
          "Apply Ohm's law on the load branch: IL = Vout / RL.",
          "Divide the buffered output voltage you found earlier by {RL} Ω.",
        ],
        "$I_L = V_{\\text{out}} / {RL}$. The op-amp draws this current from its supply rails while taking zero current from the divider.",
        "(Vs * R2 / (R1 + R2)) / RL",
        [
          {
            value: "0",
            message: "Zero current enters the + input pin, but the op-amp output actively supplies Vout / RL to the load.",
          },
          {
            value: "Vs / (R1 + R2)",
            message: "That is the inner current flowing through R1 and R2. Divide Vout by RL for the load current.",
          },
          {
            value: "(Vs * R2 / (R1 + R2)) / (R1 + RL)",
            message: "The buffer separates RL from R1, so divide Vout by RL alone.",
          },
        ],
      ),
      num(
        "idiv",
        "Meanwhile, what current $I_{\\text{div}}$ circulates down through $R_1$ and $R_2$ inside the divider?",
        "A",
        [
          "Because I+ = 0, all current passing through R1 continues straight through R2.",
          "Apply Ohm's law to the series divider chain: divide Vs by the series sum R1 + R2.",
          "Divide {Vs} V by the series sum ({R1} + {R2}) Ω.",
        ],
        "With $I_+ = 0$, $R_1$ and $R_2$ carry the same series current $I_{\\text{div}} = {Vs} / ({R1} + {R2})$.",
        "Vs / (R1 + R2)",
        [
          {
            value: "(Vs * R2 / (R1 + R2)) / RL",
            message: "That is the load current driven by the op-amp output. The divider itself only sees R1 + R2 across Vs.",
          },
          {
            value: "Vs / R1",
            message: "Current must pass through both R1 and R2 to reach ground, so divide by R1 + R2.",
          },
          {
            value: "Vs / (R1 + (R2 * RL) / (R2 + RL))",
            message: "RL is isolated behind the buffer and does not load the divider branch.",
          },
        ],
      ),
    ],
  };
}

// --- Lesson 2 problems ---

function invKclGainProblem(): Problem {
  return {
    id: "inv-kcl-gain",
    title: "Guided: virtual ground, KCL current, and inverting gain",
    intro: "Walk through KCL at the virtual-ground node to compute input current, closed-loop gain, and $V_{\\text{out}}$.",
    generate: (rng) => ({ ...pick(rng, INVERTING_SETS) }),
    schematic: (v) => ({
      kind: "opamp",
      volts: 0,
      resistors: [],
      opAmp: {
        topology: "inverting",
        vinLabel: `${v.vIn} V`,
        rIn: v.rIn!,
        rF: v.rF!,
      },
      note: `Inverting amplifier with Vin = ${v.vIn} V, Rin = ${v.rInK} kΩ, and Rf = ${v.rFk} kΩ`,
    }),
    steps: [
      choice(
        "virtual-gnd",
        "The $+$ pin is tied to ground ($0$ V), while $R_f$ feeds $V_{\\text{out}}$ back to the $-$ pin. What is $V_-$ and why?",
        [
          { id: "vg", label: "0 V (virtual ground) because negative feedback drives V- to match V+" },
          { id: "vin", label: "Equal to Vin because zero current passes through Rin" },
          { id: "vout", label: "Equal to Vout because Rf acts like a short wire" },
          { id: "half", label: "Half of Vin by voltage division between Rin and Rf" },
        ],
        "vg",
        [
          "Check what the non-inverting input voltage V+ equals when tied to ground, then apply golden rule two.",
          "With negative feedback via Rf, golden rule two pins V- equal to V+.",
          "Because the non-inverting terminal sits at ground potential, feedback keeps the inverting terminal at that same potential without a direct ground wire.",
        ],
        "Because $V_+ = 0\\text{ V}$ and negative feedback enforces $V_- = V_+$, the inverting node rests at $0\\text{ V}$ (virtual ground).",
        {
          vin: "Current does flow through Rin because Vin sits on the left and V- is held at 0 V.",
          vout: "Feedback current flows through Rf, creating a voltage drop from 0 V down to Vout.",
          half: "The inverting node is not floating at the midpoint; feedback pins V- to V+.",
        },
      ),
      num(
        "iin",
        "With $V_{\\text{in}} = {vIn}$ V and $R_{\\text{in}} = {rInK}$ kΩ, what current $I_{\\text{in}}$ flows from the input source into the virtual-ground node?",
        "A",
        [
          "You know the voltage on both ends of Rin: Vin on the left and virtual ground on the right.",
          "Apply Ohm's law across Rin: Iin = (Vin − 0) / Rin.",
          "Convert {rInK} kΩ to ohms and divide {vIn} V by that resistance.",
        ],
        "Since $V_- = 0\\text{ V}$, $I_{\\text{in}} = ({vIn} - 0) / ({rInK}\\times 10^3\\ \\Omega)$.",
        "vIn / rIn",
        [
          {
            value: "vIn / (rIn + rF)",
            message: "The inverting node is pinned at 0 V virtual ground rather than floating in series with Rf. Divide Vin by Rin alone.",
          },
          {
            value: "vIn / rF",
            message: "Rf sits between virtual ground and Vout. The input current is set by Rin.",
          },
          {
            value: "vIn / rInK",
            message: "Watch the prefix: {rInK} is in kilohms, so multiply by 1000 before dividing (or enter mA).",
          },
        ],
      ),
      num(
        "gain",
        "Given $R_{\\text{in}} = {rInK}$ kΩ and $R_f = {rFk}$ kΩ, what is the closed-loop voltage gain $A_v = V_{\\text{out}} / V_{\\text{in}}$?",
        "",
        [
          "All of Iin leaves through Rf toward Vout, pulling Vout below 0 V when Vin is positive.",
          "For an inverting amplifier, Av = -Rf / Rin.",
          "Divide {rFk} kΩ by {rInK} kΩ and keep the negative inverting sign.",
        ],
        "KCL gives $V_{\\text{in}}/R_{\\text{in}} + V_{\\text{out}}/R_f = 0$, so $A_v = -{rFk}/{rInK}$.",
        "-rF / rIn",
        [
          {
            value: "rF / rIn",
            message: "The magnitude is right, but an inverting stage flips polarity—keep the minus sign (-Rf / Rin).",
          },
          {
            value: "-(1 + rF / rIn)",
            message: "The 1 + Rf/Rg rule belongs to the non-inverting stage. Here the gain is -Rf / Rin.",
          },
          {
            value: "-rIn / rF",
            message: "The resistor ratio is upside down: feedback resistor Rf goes in the numerator and Rin in the denominator.",
          },
        ],
      ),
      num(
        "vout",
        "Using $V_{\\text{in}} = {vIn}$ V and the closed-loop gain you just found, what is the output voltage $V_{\\text{out}}$?",
        "V",
        [
          "Output voltage equals the input voltage scaled by the signed closed-loop gain.",
          "Vout = Av · Vin = -(Rf / Rin) · Vin.",
          "Multiply {vIn} V by your negative closed-loop gain from the previous step.",
        ],
        "$V_{\\text{out}} = -({rFk}/{rInK})({vIn})$ V.",
        "-(rF / rIn) * vIn",
        [
          {
            value: "(rF / rIn) * vIn",
            message: "An inverting amplifier flips sign, so positive Vin drives Vout negative.",
          },
          {
            value: "-(1 + rF / rIn) * vIn",
            message: "Use the inverting gain -Rf / Rin rather than -(1 + Rf / Rin).",
          },
          {
            value: "-(rIn / rF) * vIn",
            message: "Flip the ratio so Rf sits in the numerator: Vout = -(Rf / Rin) · Vin.",
          },
        ],
      ),
    ],
  };
}

function invNegativeAndRinProblem(): Problem {
  return {
    id: "inv-negative-and-rin",
    title: "Your turn: negative input polarity and input resistance",
    intro: "Test what happens when $V_{\\text{in}}$ is negative, then compute the stage input resistance seen by the source.",
    generate: (rng) => ({ ...pick(rng, INVERTING_NEG_SETS) }),
    schematic: (v) => ({
      kind: "opamp",
      volts: 0,
      resistors: [],
      opAmp: {
        topology: "inverting",
        vinLabel: `${v.vIn} V`,
        rIn: v.rIn!,
        rF: v.rF!,
      },
      note: `Inverting amplifier with negative input Vin = ${v.vIn} V, Rin = ${v.rInK} kΩ, and Rf = ${v.rFk} kΩ`,
    }),
    steps: [
      num(
        "vout",
        "Now apply a negative input $V_{\\text{in}} = {vIn}$ V to the inverting stage with $R_{\\text{in}} = {rInK}$ kΩ and $R_f = {rFk}$ kΩ. What is $V_{\\text{out}}$?",
        "V",
        [
          "Inverting means flipping the sign of Vin, not forcing Vout negative regardless of input.",
          "Vout = -(Rf / Rin) · Vin.",
          "Scale {vIn} V by -{rFk} / {rInK} so the two minus signs cancel.",
        ],
        "$V_{\\text{out}} = -({rFk}/{rInK})({vIn})$ V—a negative input flips to a positive output.",
        "-(rF / rIn) * vIn",
        [
          {
            value: "(rF / rIn) * vIn",
            message: "Since Vin is already negative, multiplying by -Rf / Rin flips the output positive.",
          },
          {
            value: "-(1 + rF / rIn) * vIn",
            message: "Use the inverting gain -Rf / Rin instead of adding unity.",
          },
          {
            value: "-(rIn / rF) * vIn",
            message: "Rf belongs in the numerator and Rin in the denominator.",
          },
        ],
      ),
      num(
        "rstage",
        "Because $V_-$ sits at virtual ground ($0$ V), what input resistance $R_{\\text{stage}} = V_{\\text{in}} / I_{\\text{in}}$ does the input source see?",
        "Ω",
        [
          "Input resistance is the ratio of source voltage Vin to the source current Iin entering the stage.",
          "Since V- sits at zero volts virtual ground, Iin equals Vin divided by R_in, so Vin / Iin simplifies cleanly.",
          "Enter the resistance of the input resistor connected between the input source and the inverting node (in ohms or kΩ).",
        ],
        "With $V_- = 0\\text{ V}$, $I_{\\text{in}} = V_{\\text{in}} / R_{\\text{in}}$, so $R_{\\text{stage}} = V_{\\text{in}} / I_{\\text{in}} = {rInK}\\text{ k}\\Omega$.",
        "rIn",
        [
          {
            value: "rIn + rF",
            message: "Virtual ground isolates the input side from Rf, so the source sees only Rin rather than Rin + Rf.",
          },
          {
            value: "rF",
            message: "Feedback resistor Rf sits between V- and Vout; the source drives current directly across Rin to virtual ground.",
          },
          {
            value: "(rIn * rF) / (rIn + rF)",
            message: "Rin and Rf do not sit in parallel at the input terminal—the source sees Rin straight to virtual ground.",
          },
        ],
      ),
      num(
        "ifb",
        "What current flows from $V_{\\text{out}}$ leftward into the virtual-ground ($-$) node through $R_f = {rFk}$ kΩ?",
        "A",
        [
          "You know Vout on the right side of Rf and virtual ground on the left side.",
          "Apply Ohm's law across Rf: If = (Vout − 0) / Rf (which also equals -Vin / R_in).",
          "Divide your positive output voltage from the first step by {rFk} kΩ (converted to ohms).",
        ],
        "Since $V_- = 0\\text{ V}$, $I_f = V_{\\text{out}} / ({rFk}\\times 10^3) = -({vIn}) / ({rInK}\\times 10^3)$.",
        "-vIn / rIn",
        [
          {
            value: "vIn / rIn",
            message: "Because Vout is positive and V- = 0 V, current flows from Vout toward virtual ground with a positive sign.",
          },
          {
            value: "-vIn / (rIn + rF)",
            message: "Virtual ground fixes V- at 0 V, so use Vout / Rf (or -Vin / Rin) instead of adding Rin + Rf.",
          },
          {
            value: "-vIn / rInK",
            message: "Remember the kilo prefix on the resistors: convert kilohms to ohms before computing amps (or type mA).",
          },
        ],
      ),
    ],
  };
}

// --- Lesson 3 problems ---

function nonInvDividerGainProblem(): Problem {
  return {
    id: "noninv-divider-gain",
    title: "Guided: feedback divider and non-inverting gain",
    intro: "Trace how $R_g$ and $R_f$ form an unloaded voltage divider that sets $V_- = V_+ = V_{\\text{in}}$.",
    generate: (rng) => ({ ...pick(rng, NONINV_SETS) }),
    schematic: (v) => ({
      kind: "opamp",
      volts: 0,
      resistors: [],
      opAmp: {
        topology: "noninverting",
        vinLabel: `${v.vIn} V`,
        rG: v.rG!,
        rF: v.rF!,
      },
      note: `Non-inverting amplifier with Vin = ${v.vIn} V, Rg = ${v.rGk} kΩ, and Rf = ${v.rFk} kΩ`,
    }),
    steps: [
      choice(
        "fb-divider",
        "Because $I_- = 0$ into the inverting pin, how do feedback resistor $R_f$ (from $V_{\\text{out}}$ to $-$) and ground resistor $R_g$ (from $-$ to ground) set $V_-$?",
        [
          { id: "div", label: "As an unloaded voltage divider: V- = Vout · Rg / (Rg + Rf)" },
          { id: "vg", label: "V- is pinned to 0 V virtual ground" },
          { id: "rf-num", label: "As an unloaded divider with Rf on top: V- = Vout · Rf / (Rg + Rf)" },
          { id: "avg", label: "V- sits at the midpoint (Vout + Vin) / 2 regardless of resistors" },
        ],
        "div",
        [
          "With zero current branching into the - pin, Rf and Rg carry the exact same current in series from Vout to ground.",
          "In a series divider from Vout to ground, the tap voltage across the bottom ground leg Rg equals Vout times Rg over (Rg + Rf).",
          "Choose the standard unloaded divider expression that puts the bottom ground-leg resistor in the numerator.",
        ],
        "Because $I_- = 0$, $R_f$ and $R_g$ form a pure series divider from $V_{\\text{out}}$ to ground, giving $V_- = V_{\\text{out}}\\,R_g/(R_g + R_f)$.",
        {
          vg: "Here Vin drives the + input directly rather than ground, so feedback pulls V- up to Vin, not 0 V.",
          "rf-num": "Rg sits between the - node and ground, so Rg belongs in the numerator of the divider.",
          avg: "The resistor ratio Rg / (Rg + Rf) sets the feedback fraction; it equals 1/2 only when Rf = Rg.",
        },
      ),
      num(
        "gain",
        "Given $R_g = {rGk}$ kΩ and $R_f = {rFk}$ kΩ, what is the closed-loop voltage gain $A_v = V_{\\text{out}} / V_{\\text{in}}$?",
        "",
        [
          "Solve Vout · Rg / (Rg + Rf) = Vin for the ratio Vout / Vin.",
          "Non-inverting gain equals unity plus Rf / Rg.",
          "Divide {rFk} kΩ by {rGk} kΩ and add one.",
        ],
        "Setting $V_{\\text{out}}\\,R_g / (R_g + R_f) = V_{\\text{in}}$ gives $A_v = 1 + {rFk}/{rGk}$.",
        "1 + rF / rG",
        [
          {
            value: "rF / rG",
            message: "Do not drop the + 1 in the non-inverting gain formula: Av = 1 + Rf / Rg.",
          },
          {
            value: "-rF / rG",
            message: "That is the inverting amplifier gain. Driving the + terminal keeps the gain positive and equal to 1 + Rf / Rg.",
          },
          {
            value: "1 + rG / rF",
            message: "Feedback resistor Rf goes in the numerator and ground resistor Rg in the denominator: 1 + Rf / Rg.",
          },
        ],
      ),
      num(
        "vout",
        "With $V_{\\text{in}} = {vIn}$ V, what is the output voltage $V_{\\text{out}}$?",
        "V",
        [
          "Multiply the input voltage by the closed-loop non-inverting gain.",
          "Vout = (1 + Rf / Rg) · Vin.",
          "Multiply {vIn} V by your closed-loop gain from the previous step.",
        ],
        "$V_{\\text{out}} = (1 + {rFk}/{rGk})({vIn})$ V.",
        "(1 + rF / rG) * vIn",
        [
          {
            value: "(rF / rG) * vIn",
            message: "Include the + 1 term in Av = 1 + Rf / Rg before multiplying by Vin.",
          },
          {
            value: "-(1 + rF / rG) * vIn",
            message: "A non-inverting stage keeps the input polarity, so Vout has the same sign as Vin.",
          },
          {
            value: "(rG / (rG + rF)) * vIn",
            message: "That multiplies by the feedback attenuation factor instead of dividing by it; Vout is larger than Vin.",
          },
        ],
      ),
    ],
  };
}

function nonInvFeedbackCurrentProblem(): Problem {
  return {
    id: "noninv-feedback-current",
    title: "Your turn: output voltage, feedback current, and sensor loading",
    intro: "Find $V_{\\text{out}}$, compute the current flowing through the $R_f$–$R_g$ feedback branch, and check high-impedance sensor isolation.",
    generate: (rng) => ({ ...pick(rng, NONINV_CURRENT_SETS) }),
    schematic: (v) => ({
      kind: "opamp",
      volts: 0,
      resistors: [],
      opAmp: {
        topology: "noninverting",
        vinLabel: `${v.vIn} V`,
        rG: v.rG!,
        rF: v.rF!,
      },
      note: `Non-inverting stage with Vin = ${v.vIn} V, Rg = ${v.rGk} kΩ, and Rf = ${v.rFk} kΩ`,
    }),
    steps: [
      num(
        "vout",
        "For $V_{\\text{in}} = {vIn}$ V, $R_g = {rGk}$ kΩ, and $R_f = {rFk}$ kΩ, what is the output voltage $V_{\\text{out}}$?",
        "V",
        [
          "Compute the non-inverting gain first, then scale Vin.",
          "Vout = (1 + Rf / Rg) · Vin.",
          "Add unity to ({rFk} / {rGk}) and multiply by {vIn} V.",
        ],
        "$V_{\\text{out}} = (1 + {rFk}/{rGk})({vIn})$ V.",
        "(1 + rF / rG) * vIn",
        [
          {
            value: "(rF / rG) * vIn",
            message: "Remember the + 1 in non-inverting gain: Av = 1 + Rf / Rg.",
          },
          {
            value: "(1 + rG / rF) * vIn",
            message: "Rf goes on top and Rg goes on bottom: 1 + Rf / Rg.",
          },
          {
            value: "-(1 + rF / rG) * vIn",
            message: "Non-inverting stages preserve sign, so Vout is positive here.",
          },
        ],
      ),
      num(
        "ifb",
        "What feedback current $I_{\\text{fb}}$ flows down from $V_{\\text{out}}$ through $R_f$ and $R_g$ to ground?",
        "A",
        [
          "Because I- = 0, the same current travels through Rf and then Rg all the way to ground.",
          "Use Ohm's law on the full series feedback branch: Ifb = Vout / (Rf + Rg) = Vin / Rg.",
          "Divide {vIn} V by {rGk} kΩ in ohms (or divide your Vout by the sum of {rFk} kΩ and {rGk} kΩ).",
        ],
        "With $I_- = 0$, $I_{\\text{fb}} = V_{\\text{out}} / (R_f + R_g) = {vIn} / ({rGk}\\times 10^3)$ A.",
        "vIn / rG",
        [
          {
            value: "((1 + rF / rG) * vIn) / rF",
            message: "Rf does not go straight to ground—V- sits at Vin above ground, so divide Vout by (Rf + Rg) or divide Vin by Rg.",
          },
          {
            value: "((1 + rF / rG) * vIn) / rG",
            message: "The voltage across Rg alone is V- = Vin, not the full Vout.",
          },
          {
            value: "vIn / rGk",
            message: "Convert kilohms to ohms (multiply by 1000) before dividing, or enter milliamps.",
          },
        ],
      ),
      choice(
        "source-res",
        "Suppose the sensor feeding the $+$ input actually has a $50$ kΩ series output resistance. Does adding that $50$ kΩ series resistance lower $V_{\\text{out}}$?",
        [
          { id: "no-drop", label: "No — I+ = 0 means zero drop across the sensor resistance" },
          { id: "adds-rg", label: "Yes — it adds in series with Rg and reduces the gain" },
          { id: "adds-rf", label: "Yes — it adds onto Rf and increases the gain" },
          { id: "divides", label: "Yes — it forms a voltage divider with Rin at the + pin" },
        ],
        "no-drop",
        [
          "Apply Ohm's law across the 50 kΩ series resistor using golden rule one.",
          "Since I+ = 0 into the non-inverting input, the voltage drop I+ · Rs equals zero.",
          "Check whether the voltage at the + terminal still matches the open-circuit sensor voltage.",
        ],
        "Because $I_+ = 0$, zero current flows through the $50\\text{ k}\\Omega$ sensor resistance, so $V_+$ stays equal to the full sensor voltage and $V_{\\text{out}}$ is unchanged.",
        {
          "adds-rg": "Rg sits on the inverting (-) feedback branch to ground, completely separate from the + input pin.",
          "adds-rf": "Rf connects between Vout and the - pin; source resistance at the + pin never enters the feedback divider.",
          divides: "An ideal op-amp has infinite input resistance at the + pin, so there is no shunt path to ground to form a divider.",
        },
      ),
    ],
  };
}

// --- Lesson 4 problems ---

function summingMixerRailsProblem(): Problem {
  return {
    id: "summing-mixer-rails",
    title: "Guided: inverting summing mixer and negative rail clipping",
    intro: "Sum two weighted input currents at a virtual-ground node, predict the ideal output, and clamp it against the supply rails.",
    generate: (rng) => ({ ...pick(rng, SUMMING_RAIL_SETS) }),
    schematic: (v) => ({
      kind: "opamp",
      volts: 0,
      resistors: [],
      opAmp: {
        topology: "summing",
        vinLabel: `${v.v1} V`,
        vin2Label: `${v.v2} V`,
        r1: v.r1!,
        r2: v.r2!,
        rF: v.rF!,
        railV: v.railV!,
      },
      note: `Inverting summer: V1 = ${v.v1} V via ${v.r1k} kΩ, V2 = ${v.v2} V via ${v.r2k} kΩ, Rf = ${v.rFk} kΩ, rails ±${v.railV} V`,
    }),
    steps: [
      num(
        "isum",
        "Channel 1 applies $V_1 = {v1}$ V through $R_1 = {r1k}$ kΩ and Channel 2 applies $V_2 = {v2}$ V through $R_2 = {r2k}$ kΩ into the virtual-ground ($-$) node. What total current $I_{\\text{sum}}$ enters that node from both inputs?",
        "A",
        [
          "Virtual ground holds V- at zero volts, so each input channel drives its own independent branch current.",
          "Sum both branch currents: Isum = V1 / R1 + V2 / R2.",
          "Convert {r1k} kΩ and {r2k} kΩ to ohms, compute {v1}/R1 and {v2}/R2, and add them.",
        ],
        "With $V_- = 0\\text{ V}$, $I_{\\text{sum}} = {v1}/({r1k}\\times 10^3) + {v2}/({r2k}\\times 10^3)$ A.",
        "v1 / r1 + v2 / r2",
        [
          {
            value: "(v1 + v2) / (r1 + r2)",
            message: "Compute each branch current V1/R1 and V2/R2 separately before adding; the inputs sit in parallel at virtual ground.",
          },
          {
            value: "v1 / r1 - v2 / r2",
            message: "Both inputs are positive and push current into the virtual-ground node, so their currents add.",
          },
          {
            value: "v1 / r1",
            message: "Include Channel 2's branch current V2 / R2 alongside Channel 1.",
          },
        ],
      ),
      num(
        "v-ideal",
        "Feedback resistor $R_f = {rFk}$ kΩ carries that entire sum toward $V_{\\text{out}}$. Ignoring supply limits for a moment, what ideal voltage $V_{\\text{ideal}}$ does the linear formula predict?",
        "V",
        [
          "All of Isum flows out of the virtual-ground node through Rf to Vout, pulling Vout negative.",
          "Videal = -Rf · Isum = -Rf · (V1 / R1 + V2 / R2).",
          "Multiply your Isum from the first step by {rFk} kΩ (in ohms) and apply the negative sign.",
        ],
        "$V_{\\text{ideal}} = -({rFk}\\times 10^3)\\,I_{\\text{sum}} = -{rFk}\\left(\\frac{{v1}}{{r1k}} + \\frac{{v2}}{{r2k}}\\right)$ V.",
        "-rF * (v1 / r1 + v2 / r2)",
        [
          {
            value: "rF * (v1 / r1 + v2 / r2)",
            message: "This is an inverting summing amplifier, so positive input voltages drive Videal negative.",
          },
          {
            value: "-rF * (v1 / r1)",
            message: "Do not drop the second channel—both inputs contribute to the feedback current through Rf.",
          },
          {
            value: "-(v1 + v2)",
            message: "Weight each input by its own resistor ratio Rf / Rk rather than simply adding -V1 - V2.",
          },
        ],
      ),
      num(
        "v-clamped",
        "The op-amp is powered by $\\pm {railV}$ V supply rails. What actual output voltage $V_{\\text{out}}$ appears at the output pin?",
        "V",
        [
          "Compare the ideal prediction you just computed against the available power supply limits.",
          "An op-amp output cannot swing beyond its supply rails, so any ideal value past a rail saturates right at that rail.",
          "Keep the negative sign of your ideal prediction and enter the matching negative supply ceiling from the prompt.",
        ],
        "Because $V_{\\text{ideal}}$ is below $-{railV}\\text{ V}$, the op-amp saturates at $V_{\\text{out}} = -{railV}\\text{ V}$ and $V_-$ rises above $0\\text{ V}$.",
        "-railV",
        [
          {
            value: "-rF * (v1 / r1 + v2 / r2)",
            message: "That ideal value lies outside the supply rails. Real outputs clip at -Vrail.",
          },
          {
            value: "railV",
            message: "Check polarity: the inverting summer tries to swing negative, so it clips at the negative supply rail.",
          },
          {
            value: "0",
            message: "Clipping holds the output stuck at the negative supply rail rather than dropping it to zero volts.",
          },
        ],
      ),
    ],
  };
}

function diffAmpBalancedProblem(): Problem {
  return {
    id: "diff-amp-balanced",
    title: "Your turn: balanced difference amplifier and rail check",
    intro: "Find the non-inverting divider node $V_+$, compute the difference output, and verify whether the stage stays linear inside its supply rails.",
    generate: (rng) => ({ ...pick(rng, DIFF_AMP_SETS) }),
    schematic: (v) => ({
      kind: "opamp",
      volts: 0,
      resistors: [],
      opAmp: {
        topology: "difference",
        vinLabel: `${v.v1} V`,
        vin2Label: `${v.v2} V`,
        r1: v.r1!,
        rF: v.rF!,
        railV: v.railV!,
      },
      note: `Balanced difference amp: V1 = ${v.v1} V, V2 = ${v.v2} V, R1 = ${v.r1k} kΩ, Rf = ${v.rFk} kΩ, rails ±${v.railV} V`,
    }),
    steps: [
      num(
        "vplus",
        "With $V_2 = {v2}$ V driving the non-inverting divider ($R_1 = {r1k}$ kΩ in series with $R_f = {rFk}$ kΩ to ground), what voltage $V_+$ sits at the $+$ pin?",
        "V",
        [
          "Golden rule one ensures zero current enters the + pin, leaving a plain two-resistor divider.",
          "V+ = V2 · Rf / (R1 + Rf).",
          "Multiply {v2} V by {rFk} kΩ and divide by ({r1k} + {rFk}) kΩ.",
        ],
        "With $I_+ = 0$, the divider on the $+$ input gives $V_+ = {v2} \\cdot {rFk} / ({r1k} + {rFk})$ V.",
        "v2 * rF / (r1 + rF)",
        [
          {
            value: "v2 * r1 / (r1 + rF)",
            message: "Rf is the bottom resistor connected to ground on the + divider, so Rf belongs in the numerator.",
          },
          {
            value: "v2",
            message: "V2 passes through the R1-Rf divider before reaching the + pin, pulling V+ below V2.",
          },
          {
            value: "0",
            message: "V2 drives the + pin through a divider rather than tying it to ground.",
          },
        ],
      ),
      num(
        "vout",
        "Now include $V_1 = {v1}$ V on the inverting branch ($R_1 = {r1k}$ kΩ, feedback $R_f = {rFk}$ kΩ). What output voltage $V_{\\text{out}}$ does the balanced difference amplifier produce (rails $\\pm {railV}$ V)?",
        "V",
        [
          "A matched difference stage amplifies the signed difference (V2 - V1) by Rf / R1.",
          "Vout = (Rf / R1) · (V2 - V1).",
          "Divide {rFk} kΩ by {r1k} kΩ and multiply by ({v2} - {v1}) V.",
        ],
        "$V_{\\text{out}} = ({rFk}/{r1k})({v2} - {v1})$ V, which stays comfortably inside $\\pm {railV}\\text{ V}$.",
        "(rF / r1) * (v2 - v1)",
        [
          {
            value: "(rF / r1) * (v1 - v2)",
            message: "Sign flipped: V1 feeds the inverting (-) branch and V2 feeds the non-inverting (+) branch, so subtract V1 from V2.",
          },
          {
            value: "(rF / r1) * (v2 + v1)",
            message: "A difference stage subtracts V1 from V2 rather than adding the two inputs.",
          },
          {
            value: "(1 + rF / r1) * (v2 - v1)",
            message: "Matched difference gain equals Rf / R1 without the + 1 term.",
          },
        ],
      ),
      choice(
        "rail-check",
        "Comparing your computed output voltage against the $\\pm {railV}$ V supply rails, what is true about the op-amp's operating region and golden rule $V_- = V_+$?",
        [
          { id: "linear", label: "Linear region: |Vout| stays below the rail, so feedback keeps V- = V+" },
          { id: "saturated", label: "Saturated: Vout clips at the rail and V- breaks away from V+" },
          { id: "vg", label: "Virtual ground: V- stays fixed at 0 V regardless of V2" },
          { id: "rail-jump", label: "Open-loop: Vout snaps straight to a rail whenever V1 and V2 differ" },
        ],
        "linear",
        [
          "Check whether the magnitude of Vout you just calculated exceeds the power supply ceiling.",
          "Whenever Vout stays strictly between -Vrail and +Vrail, negative feedback holds the op-amp in linear operation.",
          "Because the output voltage remains inside the rails, golden rule two remains intact.",
        ],
        "Since $|V_{\\text{out}}| < {railV}\\text{ V}$, the output does not clip, leaving negative feedback active so $V_- = V_+$.",
        {
          saturated: "Saturation occurs only if the ideal linear prediction reaches or exceeds ±Vrail.",
          vg: "Here V+ is nonzero (set by V2 through the divider), so feedback locks V- to V+, not to 0 V.",
          "rail-jump": "Negative feedback through Rf tames the open-loop gain so Vout varies smoothly with (V2 - V1).",
        },
      ),
    ],
  };
}

// --- Lesson 5 (Boss) problems ---

function bossBridgeDiffCascadeProblem(): Problem {
  return {
    id: "boss-bridge-diff-cascade",
    title: "Boss part 1: bridge difference stage and cascaded front-end",
    intro: "A bridge sensor drives Stage 1 (balanced difference amp), whose output feeds Stage 2 (non-inverting amp) powered by $\\pm {railV}$ V rails.",
    generate: (rng) => ({ ...pick(rng, BOSS_CASCADE_SETS) }),
    schematic: (v) => ({
      kind: "opamp",
      volts: 0,
      resistors: [],
      opAmp: {
        topology: "difference",
        vinLabel: `${v.v1} V`,
        vin2Label: `${v.v2} V`,
        r1: v.r1!,
        rF: v.rF1!,
        railV: v.railV!,
      },
      note: `Bridge front-end Stage 1 difference amp: V1 = ${v.v1} V, V2 = ${v.v2} V, R1 = ${v.r1k} kΩ, Rf1 = ${v.rF1k} kΩ`,
    }),
    steps: [
      num(
        "av1",
        "Stage 1 is a balanced difference amplifier with $R_1 = {r1k}$ kΩ and $R_{f1} = {rF1k}$ kΩ. What is Stage 1's differential voltage gain $A_{v{1}} = V_{\\text{mid}} / (V_2 - V_1)$?",
        "",
        [
          "A balanced difference stage scales (V2 - V1) purely by its feedback-to-input resistor ratio.",
          "Av1 = Rf1 / R1.",
          "Divide {rF1k} kΩ by {r1k} kΩ.",
        ],
        "Differential gain of Stage 1 is $A_{v{1}} = {rF1k}/{r1k}$.",
        "rF1 / r1",
        [
          {
            value: "1 + rF1 / r1",
            message: "A matched difference amplifier has differential gain Rf1 / R1 without the + 1 term.",
          },
          {
            value: "-rF1 / r1",
            message: "V2 enters the non-inverting path, so differential gain Vmid / (V2 - V1) is positive.",
          },
          {
            value: "r1 / rF1",
            message: "Put the feedback resistor Rf1 in the numerator and R1 in the denominator.",
          },
        ],
      ),
      num(
        "vmid",
        "The bridge nodes sit at $V_1 = {v1}$ V and $V_2 = {v2}$ V. What intermediate voltage $V_{\\text{mid}}$ appears at Stage 1's output?",
        "V",
        [
          "Multiply the small bridge difference (V2 - V1) by the Stage 1 gain you just found.",
          "Vmid = Av1 · (V2 - V1).",
          "Subtract {v1} V from {v2} V, then scale by your differential gain from the first step.",
        ],
        "$V_{\\text{mid}} = ({rF1k}/{r1k})({v2} - {v1})$ V. Notice the large shared common voltage cancels out completely.",
        "(rF1 / r1) * (v2 - v1)",
        [
          {
            value: "(rF1 / r1) * (v1 - v2)",
            message: "Subtract V1 from V2 (not V2 from V1); V2 is on the non-inverting input.",
          },
          {
            value: "(rF1 / r1) * (v2 + v1)",
            message: "The balanced difference stage rejects the common voltage and amplifies only the difference V2 - V1.",
          },
          {
            value: "v2 - v1",
            message: "Remember to multiply the raw bridge difference (V2 - V1) by Stage 1's gain Av1.",
          },
        ],
      ),
      num(
        "atotal",
        "Stage 1 drives Stage 2, a non-inverting amplifier with $R_g = {rGk}$ kΩ and $R_{f2} = {rF2k}$ kΩ. Because Stage 2 draws $I_+ = 0$, what is the cascaded differential gain $A_{\\text{total}} = A_{v{1}} \\cdot A_{v{2}}$?",
        "",
        [
          "Because Stage 2 does not load Stage 1, cascaded voltage gains multiply directly.",
          "Find Stage 2's non-inverting gain Av2 = 1 + Rf2 / Rg, then multiply Av1 · Av2.",
          "Compute (1 + {rF2k} / {rGk}) and multiply by your Stage 1 differential gain.",
        ],
        "With $I_+ = 0$, no loading occurs between stages: $A_{v{2}} = 1 + {rF2k}/{rGk}$ and $A_{\\text{total}} = A_{v{1}}\\,A_{v{2}}$.",
        "(rF1 / r1) * (1 + rF2 / rG)",
        [
          {
            value: "(rF1 / r1) + (1 + rF2 / rG)",
            message: "Cascaded stage gains multiply together (Av1 · Av2), rather than adding.",
          },
          {
            value: "(rF1 / r1) * (rF2 / rG)",
            message: "Stage 2 is non-inverting, so include the + 1 in Av2 = 1 + Rf2 / Rg.",
          },
          {
            value: "1 + rF2 / rG",
            message: "That is Stage 2's gain alone; multiply by Stage 1's gain Av1 for the full cascade.",
          },
        ],
      ),
      num(
        "if2",
        "Inside Stage 2 (linear region), what feedback current $I_{f2}$ flows down from Stage 2's output through $R_{f2} = {rF2k}$ kΩ and $R_g = {rGk}$ kΩ to ground?",
        "A",
        [
          "Stage 2 forces V- equal to its input Vmid, fixing the voltage directly across Rg to ground.",
          "If2 = Vmid / Rg (which equals Vout / (Rf2 + Rg)).",
          "Divide your intermediate voltage Vmid from the earlier step by {rGk} kΩ converted to ohms.",
        ],
        "With $V_- = V_{\\text{mid}}$ and $I_- = 0$, $I_{f2} = V_{\\text{mid}} / ({rGk}\\times 10^3)$ A.",
        "((rF1 / r1) * (v2 - v1)) / rG",
        [
          {
            value: "((rF1 / r1) * (v2 - v1)) / rF2",
            message: "Vmid sits across Rg to ground, not across Rf2 alone. Divide Vmid by Rg (or Vout by Rf2 + Rg).",
          },
          {
            value: "((rF1 / r1) * (v2 - v1)) / (rG + rF2)",
            message: "Rg + Rf2 spans from Vout to ground, not from Vmid to ground. Divide Vmid by Rg alone.",
          },
          {
            value: "(v2 - v1) / rG",
            message: "Use Stage 1's amplified output Vmid rather than the raw bridge difference (V2 - V1).",
          },
        ],
      ),
      num(
        "vout",
        "Stage 2 runs on $\\pm {railV}$ V supply rails. Verify the rail limit and find the actual final output voltage $V_{\\text{out}}$ of the cascade.",
        "V",
        [
          "Multiply the bridge difference (V2 - V1) by Atotal (or Vmid by Av2), then check whether it exceeds the rail limit.",
          "Videal = Atotal · (V2 - V1), and check |Videal| against Vrail.",
          "Scale Vmid by (1 + {rF2k} / {rGk}) and confirm the result lies inside ±{railV} V.",
        ],
        "Ideal output $V_{\\text{ideal}} = A_{\\text{total}}({v2} - {v1})$ stays below ${railV}\\text{ V}$, so no clipping occurs and $V_{\\text{out}} = V_{\\text{ideal}}$.",
        "(rF1 / r1) * (1 + rF2 / rG) * (v2 - v1)",
        [
          {
            value: "railV",
            message: "Check the ideal value again—it stays strictly below {railV} V, so Stage 2 remains linear and does not clip.",
          },
          {
            value: "(rF1 / r1) * (rF2 / rG) * (v2 - v1)",
            message: "Remember the + 1 in Stage 2's non-inverting gain (1 + Rf2 / Rg).",
          },
          {
            value: "(1 + rF2 / rG) * (v2 - v1)",
            message: "Include Stage 1's differential gain Av1 alongside Stage 2's gain Av2.",
          },
        ],
      ),
    ],
  };
}

function bossStage2RailLimitProblem(): Problem {
  return {
    id: "boss-stage2-rail-limit",
    title: "Boss part 2: overload excursion and rail saturation",
    intro: "A pressure spike drives a larger $V_{\\text{mid}}$ into Stage 2 (non-inverting, $\\pm {railV}$ V rails). Verify linear prediction, clipping, and golden-rule behavior.",
    generate: (rng) => ({ ...pick(rng, BOSS_CLIP_SETS) }),
    schematic: (v) => ({
      kind: "opamp",
      volts: 0,
      resistors: [],
      opAmp: {
        topology: "noninverting",
        vinLabel: `${v.vMid} V`,
        rG: v.rG!,
        rF: v.rF2!,
        railV: v.railV!,
      },
      note: `Non-inverting Stage 2 under overload: Vmid = ${v.vMid} V, Rg = ${v.rGk} kΩ, Rf2 = ${v.rF2k} kΩ, rails ±${v.railV} V`,
    }),
    steps: [
      num(
        "av2",
        "Stage 2 is a non-inverting amplifier with $R_g = {rGk}$ kΩ and $R_{f2} = {rF2k}$ kΩ. What is its linear voltage gain $A_{v{2}}$?",
        "",
        [
          "Use the non-inverting feedback-divider gain formula.",
          "Av2 = 1 + Rf2 / Rg.",
          "Divide {rF2k} kΩ by {rGk} kΩ and add one.",
        ],
        "Linear non-inverting gain is $A_{v{2}} = 1 + {rF2k}/{rGk}$.",
        "1 + rF2 / rG",
        [
          {
            value: "rF2 / rG",
            message: "Include the + 1 for a non-inverting stage: Av2 = 1 + Rf2 / Rg.",
          },
          {
            value: "-rF2 / rG",
            message: "A non-inverting stage keeps positive gain.",
          },
          {
            value: "1 + rG / rF2",
            message: "Feedback resistor Rf2 goes in the numerator and Rg in the denominator.",
          },
        ],
      ),
      num(
        "v-ideal",
        "An abnormal bridge spike sends $V_{\\text{mid}} = {vMid}$ V into Stage 2. What output voltage would the ideal linear formula predict if there were no rail limits?",
        "V",
        [
          "Multiply the Stage 2 input voltage by the linear gain Av2.",
          "Videal = Av2 · Vmid.",
          "Multiply {vMid} V by your gain Av2 from the first step.",
        ],
        "Ignoring supply limits gives $V_{\\text{ideal}} = (1 + {rF2k}/{rGk})({vMid})$ V.",
        "(1 + rF2 / rG) * vMid",
        [
          {
            value: "(rF2 / rG) * vMid",
            message: "Include the + 1 in Av2 = 1 + Rf2 / Rg.",
          },
          {
            value: "vMid",
            message: "Stage 2 amplifies Vmid by Av2; it is not a unity buffer.",
          },
          {
            value: "-(1 + rF2 / rG) * vMid",
            message: "Non-inverting amplification keeps the positive sign of Vmid.",
          },
        ],
      ),
      num(
        "v-clamped",
        "Stage 2 is powered by $\\pm {railV}$ V supply rails. What actual voltage $V_{\\text{out}}$ appears at the Stage 2 output pin?",
        "V",
        [
          "Compare your ideal linear prediction against the positive power rail ceiling.",
          "When an ideal prediction exceeds the positive supply rail, the output clamps right at that positive rail.",
          "Enter the positive supply limit stated in the problem.",
        ],
        "Because $V_{\\text{ideal}} > {railV}\\text{ V}$, Stage 2 clips at the positive rail: $V_{\\text{out}} = {railV}\\text{ V}$.",
        "railV",
        [
          {
            value: "(1 + rF2 / rG) * vMid",
            message: "The output cannot climb past the power supply; it saturates at +Vrail.",
          },
          {
            value: "-railV",
            message: "Videal is positive, so Stage 2 clips at the positive supply rail rather than the negative rail.",
          },
          {
            value: "0",
            message: "Saturation pins Vout at the positive supply rail rather than turning the output off to 0 V.",
          },
        ],
      ),
      choice(
        "golden-status",
        "While Stage 2 is pinned at the positive supply rail, what happens to the feedback rule $V_- = V_+$?",
        [
          { id: "breaks", label: "It breaks: Vout hits the ceiling too early, leaving V- below V+" },
          { id: "holds", label: "It still holds: V- stays equal to Vmid regardless of rail clipping" },
          { id: "flips", label: "It flips polarity: Vout jumps negative to restore V- = V+" },
          { id: "shorts", label: "Rg shorts to ground so Vout drops to zero" },
        ],
        "breaks",
        [
          "Compute what voltage the Rg-Rf2 divider can actually produce at V- when Vout is capped at the rail.",
          "Because Vout cannot reach Videal, Vout · Rg / (Rg + Rf2) stays smaller than Vmid.",
          "Compare V- against V+ while the output is stuck at the positive ceiling.",
        ],
        "With $V_{\\text{out}}$ capped at $+V_{\\text{rail}} < V_{\\text{ideal}}$, the divider gives $V_- = V_{\\text{rail}}\\,R_g/(R_g+R_{f2}) < V_+$, so $V_- = V_+$ breaks down until the spike clears.",
        {
          holds: "V- only matches V+ when Vout is free to climb high enough to balance the divider. Clipping breaks that balance.",
          flips: "With V+ > V-, open-loop gain drives Vout harder toward the positive rail, never negative.",
          shorts: "Resistors remain intact during saturation; the op-amp output simply cannot exceed its supply rail.",
        },
      ),
    ],
  };
}
