import type { Rng } from "../../lib/rng";
import type { Chapter, NumStep, Problem } from "../types";

export const EQUIVALENTS_FOOTER =
  "Voltage Academy is a practice companion to your college coursework, not a replacement for it.";

/** Extra XP when the boss lesson is cleared. Paid once, through the existing award key. */
export const EQUIVALENTS_BOSS_BONUS = 48;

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

/**
 * Chapter 7: Thévenin and Norton.
 * Open-circuit voltage Voc, sources-off resistance Rth, Norton current twin &
 * source transformation, and a two-measurement black-box boss.
 */
export const equivalentsChapter: Chapter = {
  id: "equivalents",
  number: 7,
  title: "Thévenin and Norton",
  blurb: "Replace everything the load sees with one source and one resistor.",
  college: "Intro DC circuits, equivalent circuits",
  topics: ["Thévenin voltage", "Thévenin resistance", "Norton current", "Source transformation"],
  art: "thevenin",
  lessons: [
    {
      id: "voc-open-circuit",
      title: "Voltage with the load removed",
      minutes: 16,
      summary: "Voc is the Thévenin voltage. Lift the load off, then use the divider and KVL tools you already have.",
      kind: "play",
      blocks: [
        { type: "art", art: "eq-original" },
        {
          type: "p",
          text: "Suppose you want to try five different loads on the same power supply board. Re-solving the entire network from scratch five times is wasted work. Thévenin's theorem says that from the load's two terminals $a$ and $b$, any linear circuit of sources and resistors behaves identically to one voltage source $V_{\\text{th}}$ in series with one resistor $R_{\\text{th}}$.",
        },
        { type: "art", art: "eq-voc" },
        {
          type: "p",
          text: "Step one is finding $V_{\\text{th}}$, and it has one iron rule: lift the load $R_L$ completely off terminals $a$ and $b$ first. The open-circuit voltage $V_{\\text{oc}}$ that sits across those bare terminals is $V_{\\text{th}}$.",
        },
        {
          type: "p",
          text: "Look at the example above: a $15\\text{ V}$ supply drives a $300\\ \\Omega$ and $600\\ \\Omega$ divider, followed by a $50\\ \\Omega$ series resistor to terminal $a$. Once the load is removed, zero current can leave terminal $a$, so the $50\\ \\Omega$ resistor carries $0\\text{ A}$ and drops $0\\text{ V}$. Terminal $a$ sits at the exact unloaded divider voltage: $V_{\\text{oc}} = 15 \\cdot 600 / (300 + 600) = 10\\text{ V}$.",
        },
        {
          type: "math",
          tex: "V_{\\text{th}} = V_{\\text{oc}} \\quad\\text{(measured across } a\\text{–}b \\text{ with } R_L \\text{ removed)}",
        },
        {
          type: "callout",
          title: "Classic trap: leaving the load attached",
          text: "If you leave a $250\\ \\Omega$ load plugged into that same circuit, current flows through the $50\\ \\Omega$ resistor and pulls terminal $a$ down from $10\\text{ V}$ to $5\\text{ V}$. That $5\\text{ V}$ belongs to one particular load, not to the network behind the terminals. Always disconnect $R_L$ before computing $V_{\\text{oc}}$.",
        },
        {
          type: "callout",
          title: "Before you start",
          text: EQUIVALENTS_FOOTER,
        },
      ],
      problems: [vocDividerProblem(), vocTwoSourceProblem()],
    },
    {
      id: "rth-sources-off",
      title: "Resistance with sources off",
      minutes: 16,
      summary: "Voltage sources become shorts, current sources become opens. Find Rth from the load's point of view.",
      kind: "play",
      blocks: [
        { type: "art", art: "eq-rth" },
        {
          type: "p",
          text: "Now keep the load removed and find the resistance $R_{\\text{th}}$ looking backward into terminals $a$ and $b$. To measure only the circuit's internal resistance, turn every independent source to zero.",
        },
        {
          type: "p",
          text: "Setting a voltage source to $0\\text{ V}$ forces zero voltage across its leads no matter what current passes through it—that is an ideal wire (a short circuit). Setting a current source to $0\\text{ A}$ allows zero current through its branch no matter what voltage appears across it—that is a cut wire (an open circuit).",
        },
        {
          type: "math",
          tex: "V_s = 0\\text{ V} \\;\\longrightarrow\\; \\text{short wire}, \\qquad I_s = 0\\text{ A} \\;\\longrightarrow\\; \\text{open gap}",
        },
        {
          type: "p",
          text: "In our $15\\text{ V}$ example, shorting $V_s$ ties the left end of the $300\\ \\Omega$ resistor straight to ground, right beside the $600\\ \\Omega$ resistor. Looking in from terminal $a$, you cross the $50\\ \\Omega$ resistor first and then see $300\\ \\Omega$ in parallel with $600\\ \\Omega$ ($200\\ \\Omega$), giving $R_{\\text{th}} = 200 + 50 = 250\\ \\Omega$. Plug in a $250\\ \\Omega$ load and you get $I_L = 10/(250 + 250) = 20\\text{ mA}$ and $V_L = 5\\text{ V}$ in one line.",
        },
        {
          type: "callout",
          title: "Watch the two most common mix-ups",
          text: "Never turn a voltage source into an open gap (that erases its resistor from the parallel combination), and never fold the load $R_L$ into $R_{\\text{th}}$. Find $V_{\\text{th}}$ and $R_{\\text{th}}$ with the load off, then reconnect $R_L$ at the end.",
        },
      ],
      problems: [rthVoltageSourceProblem(), rthCurrentSourceProblem()],
    },
    {
      id: "norton-source-transform",
      title: "Norton, the current twin",
      minutes: 16,
      summary: "IN = Vth/Rth with the same resistance. Flip between Thévenin and Norton whenever the circuit gets simpler.",
      kind: "play",
      blocks: [
        { type: "art", art: "thevenin" },
        {
          type: "p",
          text: "Every Thévenin equivalent has an exact current-source twin called the Norton equivalent: a current source $I_N$ in parallel with the exact same resistance $R_N = R_{\\text{th}}$. The Norton current is the short-circuit current $I_{\\text{sc}}$ that flows when terminals $a$ and $b$ are wired directly together.",
        },
        {
          type: "math",
          tex: "I_N = I_{\\text{sc}} = \\dfrac{V_{\\text{th}}}{R_{\\text{th}}}, \\qquad V_{\\text{th}} = I_N R_{\\text{th}}, \\qquad R_N = R_{\\text{th}}",
        },
        {
          type: "p",
          text: "For our $10\\text{ V}$, $250\\ \\Omega$ Thévenin circuit, the Norton twin is $I_N = 10/250 = 40\\text{ mA}$ in parallel with $250\\ \\Omega$. Hang a $250\\ \\Omega$ load across it and the current divider splits $40\\text{ mA}$ evenly into $20\\text{ mA}$—identical to the Thévenin loop.",
        },
        {
          type: "p",
          text: "Swapping a voltage source in series with $R$ for a current source $I = V/R$ in parallel with $R$ (or back again) is called source transformation. When two voltage sources sit in parallel branches feeding one node—like Chapter 6's two-battery circuit—turning each branch into its Norton twin lets you simply add the parallel currents and combine the parallel resistors without solving a 2×2 system.",
        },
        {
          type: "callout",
          title: "Pick whichever twin fits the wiring",
          text: "Thévenin shines when parts are in series (one loop, voltages add). Norton shines when branches are in parallel (one node, currents add). Switching between them never changes what the load sees.",
        },
      ],
      problems: [theveninToNortonProblem(), sourceTransformParallelProblem()],
    },
    {
      id: "boss-black-box",
      title: "Boss: a black box",
      minutes: 18,
      summary: "Measure two load points, rebuild the equivalent, then predict a third load without opening the box.",
      kind: "play",
      boss: true,
      blocks: [
        { type: "art", art: "eq-blackbox" },
        {
          type: "p",
          text: "On a real bench, you rarely get to pry open a sealed power module or sensor board. You only have its two output terminals, $a$ and $b$. Because any linear network behind those terminals acts like $V_{\\text{th}}$ in series with $R_{\\text{th}}$, every load obeys one straight-line rule:",
        },
        {
          type: "math",
          tex: "V_L = V_{\\text{th}} - I_L R_{\\text{th}} \\quad\\Longleftrightarrow\\quad V_{\\text{th}} = V_L + I_L R_{\\text{th}}",
        },
        {
          type: "p",
          text: "Measure two different loads—say $(V_1, I_1)$ and $(V_2, I_2)$—and you have two equations for the two unknowns $V_{\\text{th}}$ and $R_{\\text{th}}$. Subtracting them cancels $V_{\\text{th}}$ immediately: $R_{\\text{th}} = (V_2 - V_1)/(I_1 - I_2)$, the drop in voltage per amp drawn.",
        },
        {
          type: "p",
          text: "Test that on our $10\\text{ V}$, $250\\ \\Omega$ box: a $250\\ \\Omega$ load reads $20\\text{ mA}$ at $5\\text{ V}$, and a $750\\ \\Omega$ load reads $10\\text{ mA}$ at $7.5\\text{ V}$. From those two points alone, $R_{\\text{th}} = (7.5 - 5)/(0.02 - 0.01) = 250\\ \\Omega$ and $V_{\\text{th}} = 5 + 0.02(250) = 10\\text{ V}$. Now you can predict a third $150\\ \\Omega$ load without opening the box: $I_3 = 10/(250 + 150) = 25\\text{ mA}$.",
        },
        {
          type: "callout",
          title: "Badge",
          text: "Clearing both black-box challenges completes Chapter 7 (and all of Unit B), pays the boss bonus on top of the step XP, and unlocks the Black-Box Solver badge.",
        },
      ],
      problems: [bossBlackBoxTwoLoads(), bossBlackBoxVocLoad()],
    },
  ],
};

// --- Curated parameter sets (every set verified against solveDC and distinct from mistakes) ---

export const DIVIDER_THEVENIN_SETS = [
  { Vs: 18, R1: 300, R2: 600, R3: 50, RL: 150 },
  { Vs: 12, R1: 200, R2: 600, R3: 100, RL: 150 },
  { Vs: 20, R1: 600, R2: 200, R3: 100, RL: 150 },
  { Vs: 24, R1: 400, R2: 1200, R3: 150, RL: 150 },
  { Vs: 15, R1: 100, R2: 400, R3: 70, RL: 250 },
  { Vs: 25, R1: 150, R2: 100, R3: 65, RL: 75 },
] as const;

export const TWO_SOURCE_THEVENIN_SETS = [
  { V1: 18, V2: 6, R1: 100, R2: 300, RL: 150 },
  { V1: 16, V2: 6, R1: 200, R2: 300, RL: 180 },
  { V1: 18, V2: 8, R1: 300, R2: 200, RL: 125 },
  { V1: 24, V2: 6, R1: 600, R2: 300, RL: 200 },
  { V1: 14, V2: 4, R1: 50, R2: 200, RL: 100 },
  { V1: 24, V2: 9, R1: 200, R2: 300, RL: 180 },
] as const;

export const CURRENT_SOURCE_SETS = [
  { Is: 0.06, R1: 200, R2: 100, R3: 300 },
  { Is: 0.05, R1: 300, R2: 100, R3: 600 },
  { Is: 0.08, R1: 150, R2: 50, R3: 200 },
  { Is: 0.09, R1: 400, R2: 200, R3: 300 },
  { Is: 0.1, R1: 100, R2: 200, R3: 200 },
  { Is: 0.06, R1: 250, R2: 150, R3: 100 },
] as const;

/** Hidden physical divider circuits behind Boss part 1 black boxes. */
export const BOSS_TWO_LOAD_SETS = [
  { Vs: 15, R1: 300, R2: 600, R3: 50, RL1: 150, RL2: 750, RL3: 250 },
  { Vs: 12, R1: 200, R2: 600, R3: 50, RL1: 100, RL2: 700, RL3: 400 },
  { Vs: 24, R1: 400, R2: 1200, R3: 100, RL1: 200, RL2: 500, RL3: 800 },
  { Vs: 15, R1: 100, R2: 400, R3: 20, RL1: 50, RL2: 300, RL3: 200 },
  { Vs: 18, R1: 300, R2: 600, R3: 100, RL1: 100, RL2: 900, RL3: 300 },
  { Vs: 25, R1: 150, R2: 100, R3: 90, RL1: 50, RL2: 350, RL3: 250 },
] as const;

/** Hidden physical divider circuits behind Boss part 2 black boxes. */
export const BOSS_VOC_LOAD_SETS = [
  { Vs: 15, R1: 300, R2: 600, R3: 50, RL1: 750, RL2: 150 },
  { Vs: 12, R1: 200, R2: 600, R3: 50, RL1: 100, RL2: 400 },
  { Vs: 24, R1: 400, R2: 1200, R3: 100, RL1: 200, RL2: 800 },
  { Vs: 15, R1: 100, R2: 400, R3: 20, RL1: 300, RL2: 200 },
  { Vs: 18, R1: 300, R2: 600, R3: 100, RL1: 100, RL2: 900 },
  { Vs: 25, R1: 150, R2: 100, R3: 140, RL1: 300, RL2: 800 },
] as const;

// --- Lesson 1 problems ---

function vocDividerProblem(): Problem {
  return {
    id: "voc-divider",
    title: "Guided: open-circuit voltage of a loaded divider",
    intro: "A voltage divider feeds an output resistor $R_3$ and a load $R_L$ across terminals $a$–$b$. Disconnect $R_L$ first so you find the true $V_{\\text{th}}$.",
    generate: (rng) => ({ ...pick(rng, DIVIDER_THEVENIN_SETS) }),
    schematic: (v) => ({
      kind: "thevenin-div",
      volts: v.Vs!,
      resistors: [
        { label: "R1", ohms: v.R1! },
        { label: "R2", ohms: v.R2! },
        { label: "R3", ohms: v.R3! },
        { label: "RL", ohms: v.RL! },
      ],
      note: "Voltage divider feeding output resistor R3 and removable load RL across terminals a and b",
    }),
    steps: [
      num(
        "vth",
        "Source $V_s = {Vs}$ V, $R_1 = {R1}$ Ω, $R_2 = {R2}$ Ω, output resistor $R_3 = {R3}$ Ω, and removable load $R_L = {RL}$ Ω across $a$–$b$. Remove $R_L$ and find the open-circuit Thévenin voltage $V_{\\text{th}} = V_{\\text{oc}}$.",
        "V",
        [
          "With RL disconnected, terminal a is an open end—zero current passes through R3, so R3 drops zero volts.",
          "With no load current, R1 and R2 form a plain unloaded voltage divider: Voc = Vs · R2 / (R1 + R2).",
          "Start by finding the total series resistance of the unloaded divider: {R1} Ω + {R2} Ω.",
        ],
        "Lifting $R_L$ sets $I(R_3) = 0$, so $V_{\\text{oc}} = V_s \\cdot R_2/(R_1 + R_2) = {Vs} \\cdot {R2}/({R1} + {R2})$.",
        "Vs * R2 / (R1 + R2)",
        [
          {
            value: "Vs * (1 / (1/R2 + 1/(R3 + RL))) / (R1 + 1 / (1/R2 + 1/(R3 + RL))) * RL / (R3 + RL)",
            message: "That is the loaded voltage with RL still attached. Always lift RL off terminals a and b before finding Voc.",
          },
          {
            value: "Vs * R2 / (R1 + R2 + R3)",
            message: "With the load removed, zero current flows through R3, so R3 drops 0 V and does not enter the divider denominator.",
          },
          {
            value: "Vs * R1 / (R1 + R2)",
            message: "That is the voltage across R1. Terminals a and b measure the voltage across R2, so R2 belongs in the numerator.",
          },
          {
            value: "Vs * (R2 + RL) / (R1 + R2 + RL)",
            message: "Do not add RL into the open-circuit voltage calculation—RL has to be removed completely first.",
          },
        ],
      ),
      num(
        "idiv",
        "With $R_L$ still removed, what current circulates through $R_1$ (and $R_2$) inside the open-circuited network?",
        "A",
        [
          "Even though zero current leaves terminal a, the battery still drives current around the inner R1–R2 loop.",
          "By Ohm's law on the single closed loop, I = Vs / (R1 + R2).",
          "Use the unloaded divider sum ({R1} + {R2}) Ω with the {Vs} V supply.",
        ],
        "Opening terminals $a$–$b$ stops current in $R_3$, while the inner loop still carries $I = {Vs}/({R1} + {R2})$.",
        "Vs / (R1 + R2)",
        [
          {
            value: "0",
            message: "Terminal a is open, so R3 carries 0 A, but R1 and R2 still form a closed loop across Vs.",
          },
          {
            value: "Vs / (R1 + R2 + R3)",
            message: "R3 is hanging on an open terminal and carries no current; only R1 and R2 are in the active loop.",
          },
          {
            value: "Vs / R1",
            message: "R2 is in series with R1 around the inner loop, so divide by R1 + R2, not R1 alone.",
          },
        ],
      ),
    ],
  };
}

function vocTwoSourceProblem(): Problem {
  return {
    id: "voc-kvl-two-source",
    title: "Your turn: open-circuit voltage between two batteries",
    intro: "Two batteries feed a shared terminal $a$ through $R_1$ and $R_2$, with a load $R_L$ from $a$ to ground $b$. Lift $R_L$ off and use KVL on the single remaining loop.",
    generate: (rng) => ({ ...pick(rng, TWO_SOURCE_THEVENIN_SETS) }),
    schematic: (v) => ({
      kind: "two-sources",
      volts: v.V1!,
      volts2: v.V2!,
      resistors: [
        { label: "R1", ohms: v.R1! },
        { label: "RL", ohms: v.RL! },
        { label: "R2", ohms: v.R2! },
      ],
      branches: [
        { label: "I", into: true },
        { label: "I", into: false },
      ],
      note: "Two-battery network feeding shared terminal a with removable load RL to ground",
    }),
    steps: [
      num(
        "loop-i",
        "Left battery $V_1 = {V1}$ V through $R_1 = {R1}$ Ω, right battery $V_2 = {V2}$ V through $R_2 = {R2}$ Ω, and removable load $R_L = {RL}$ Ω from the center node to ground. Disconnect $R_L$ and find the clockwise current $I$ flowing from $V_1$ toward $V_2$.",
        "A",
        [
          "Once RL is lifted off, the center branch disappears and only one closed loop remains.",
          "Walk KVL clockwise around that loop: V1 − R1·I − R2·I − V2 = 0, so I = (V1 − V2) / (R1 + R2).",
          "Start by finding the net voltage pushing clockwise around the open-circuited loop: {V1} V − {V2} V.",
        ],
        "With $R_L$ gone, KVL gives $I = ({V1} - {V2})/({R1} + {R2})$.",
        "(V1 - V2) / (R1 + R2)",
        [
          {
            value: "(V1 + V2) / (R1 + R2)",
            message: "Both batteries have their positive terminal on top, so they oppose around the loop. Subtract V2 from V1.",
          },
          {
            value: "V1 / (R1 + R2)",
            message: "Don't drop V2 from the KVL walk—walking clockwise crosses V2 from + to −, subtracting {V2} V.",
          },
          {
            value: "(V1 - (V1/R1 + V2/R2)/(1/R1 + 1/R2 + 1/RL)) / R1",
            message: "That is the left-branch current with RL still connected. Disconnect RL before solving for Voc.",
          },
        ],
      ),
      num(
        "vth",
        "Using that open-circuit loop current, find the open-circuit Thévenin voltage $V_{\\text{th}} = V_{\\text{oc}}$ at the center node.",
        "V",
        [
          "Walk from ground up to the center node along either side: up through V1 and down across R1, or up through V2 and up across R2.",
          "Voc = V1 − R1·I (and as a check, it must also equal V2 + R2·I).",
          "Start by multiplying your loop current I by {R1} Ω to get the drop across R1.",
        ],
        "$V_{\\text{oc}} = V_1 - R_1 I = ({V1}\\cdot{R2} + {V2}\\cdot{R1})/({R1} + {R2})$. Checking $V_2 + R_2 I$ lands on the same voltage.",
        "(V1 * R2 + V2 * R1) / (R1 + R2)",
        [
          {
            value: "(V1/R1 + V2/R2) / (1/R1 + 1/R2 + 1/RL)",
            message: "That is the loaded node voltage with RL still attached. Lift RL off first to get Voc.",
          },
          {
            value: "(V1 + V2) / 2",
            message: "The midpoint only holds when R1 = R2. Here the two resistors are unequal, so weight the drop with V1 − R1·I.",
          },
          {
            value: "V1 + R1 * (V1 - V2) / (R1 + R2)",
            message: "Current leaves V1 rightward through R1, so the voltage drops across R1 (subtract R1·I from V1, don't add it).",
          },
        ],
      ),
    ],
  };
}

// --- Lesson 2 problems ---

function rthVoltageSourceProblem(): Problem {
  return {
    id: "rth-voltage-source",
    title: "Guided: Rth with a voltage source shorted, then reconnect the load",
    intro: "Take the divider-and-series network, zero the battery, find $R_{\\text{th}}$, and use the Thévenin equivalent to compute the load current.",
    generate: (rng) => ({ ...pick(rng, DIVIDER_THEVENIN_SETS) }),
    schematic: (v) => ({
      kind: "thevenin-div",
      volts: v.Vs!,
      resistors: [
        { label: "R1", ohms: v.R1! },
        { label: "R2", ohms: v.R2! },
        { label: "R3", ohms: v.R3! },
        { label: "RL", ohms: v.RL! },
      ],
      note: "Divider network with voltage source to be shorted to find Rth looking into terminals a and b",
    }),
    steps: [
      num(
        "rth",
        "Network: $V_s = {Vs}$ V, $R_1 = {R1}$ Ω, $R_2 = {R2}$ Ω, $R_3 = {R3}$ Ω, with load $R_L = {RL}$ Ω disconnected. Zero the voltage source and find $R_{\\text{th}}$ looking into terminals $a$–$b$.",
        "Ω",
        [
          "Setting a voltage source to 0 V replaces it with a wire (a short), tying the far end of R1 straight to ground.",
          "With Vs shorted, R1 is in parallel with R2, and that parallel pair is in series with R3: Rth = (R1 || R2) + R3.",
          "Start by combining the parallel pair R1 and R2: ({R1} × {R2}) / ({R1} + {R2}).",
        ],
        "Shorting $V_s$ puts ${R1}\\ \\Omega \\parallel {R2}\\ \\Omega$, then adds ${R3}\\ \\Omega$ in series to give $R_{\\text{th}}$.",
        "(R1 * R2) / (R1 + R2) + R3",
        [
          {
            value: "R2 + R3",
            message: "That turns the voltage source into an open gap instead of a short wire, dropping R1 out of the circuit.",
          },
          {
            value: "R1 + R2 + R3",
            message: "Once Vs is shorted to ground, R1 and R2 share both nodes—they are in parallel, not in series.",
          },
          {
            value: "(R1 * R2) / (R1 + R2)",
            message: "That is R1 || R2 alone. Looking in from terminal a, you still pass through R3 in series.",
          },
          {
            value: "1 / (1 / ((R1 * R2) / (R1 + R2) + R3) + 1 / RL)",
            message: "Keep RL disconnected while finding Rth; Rth describes only the circuit behind terminals a and b.",
          },
        ],
      ),
      num(
        "iload",
        "Now reconnect the load $R_L = {RL}$ Ω across your Thévenin equivalent ($V_{\\text{th}}$ in series with $R_{\\text{th}}$). What current flows through $R_L$?",
        "A",
        [
          "With the equivalent in place, the whole circuit is a single series loop: Vth driving Rth and RL.",
          "First find Vth = Vs · R2 / (R1 + R2) with RL removed, then compute IL = Vth / (Rth + RL).",
          "Start by finding the open-circuit voltage Vth from {Vs} V across {R1} Ω and {R2} Ω, then add {RL} Ω to your Rth.",
        ],
        "With $V_{\\text{th}} = {Vs}\\cdot{R2}/({R1} + {R2})$ and $R_{\\text{th}}$ from step 1, $I_L = V_{\\text{th}}/(R_{\\text{th}} + {RL})$.",
        "(Vs * R2 / (R1 + R2)) / ((R1 * R2) / (R1 + R2) + R3 + RL)",
        [
          {
            value: "Vs / ((R1 * R2) / (R1 + R2) + R3 + RL)",
            message: "Use the Thévenin voltage Vth in the numerator, not the raw supply Vs.",
          },
          {
            value: "(Vs * R2 / (R1 + R2)) / RL",
            message: "Rth sits in series with the load. Dividing Vth by RL alone ignores the internal resistance Rth.",
          },
          {
            value: "(Vs * (R2 + RL) / (R1 + R2 + RL)) / ((R1 * R2) / (R1 + R2) + R3 + RL)",
            message: "Do not add RL into the divider before finding Voc—always compute Voc with the load removed first.",
          },
        ],
      ),
    ],
  };
}

function rthCurrentSourceProblem(): Problem {
  return {
    id: "rth-current-source",
    title: "Your turn: Rth and Vth with a current source",
    intro: "A current source $I_s$ feeds a parallel resistor $R_1$, then $R_2$ leads to terminal $a$ with $R_3$ to ground. Remember how a current source turns off.",
    generate: (rng) => ({ ...pick(rng, CURRENT_SOURCE_SETS) }),
    schematic: (v) => ({
      kind: "current-src",
      volts: 0,
      amps: v.Is!,
      resistors: [
        { label: "R1", ohms: v.R1! },
        { label: "R2", ohms: v.R2! },
        { label: "R3", ohms: v.R3! },
      ],
      note: "Current source Is feeding R1, series R2, and shunt R3 across open terminals a and b",
    }),
    steps: [
      num(
        "rth",
        "Current source $I_s = {Is}$ A, shunt $R_1 = {R1}$ Ω, series $R_2 = {R2}$ Ω, and output shunt $R_3 = {R3}$ Ω across terminals $a$–$b$. Turn off $I_s$ and find $R_{\\text{th}}$ looking into $a$–$b$.",
        "Ω",
        [
          "Turning off a current source means setting it to 0 A—replace it with an open gap, not a short wire.",
          "With Is opened, R1 and R2 sit in series (R1 + R2), and that chain sits in parallel with R3: Rth = (R1 + R2) || R3.",
          "Start by adding the two series resistors left behind when Is opens: {R1} Ω + {R2} Ω.",
        ],
        "Opening $I_s$ leaves $({R1} + {R2})\\ \\Omega$ in parallel with ${R3}\\ \\Omega$, so $R_{\\text{th}} = ({R1} + {R2}){R3}/({R1} + {R2} + {R3})$.",
        "((R1 + R2) * R3) / (R1 + R2 + R3)",
        [
          {
            value: "(R2 * R3) / (R2 + R3)",
            message: "That shorted the current source instead of opening it, which wrongly bypassed R1.",
          },
          {
            value: "R1 + R2 + R3",
            message: "With Is opened, R1 + R2 is in parallel with R3 across terminals a and b, not in series with it.",
          },
          {
            value: "R1 + R2",
            message: "R3 is still wired directly across terminals a and b, so combine R1 + R2 in parallel with R3.",
          },
        ],
      ),
      num(
        "vth",
        "Now turn $I_s = {Is}$ A back on (terminals $a$–$b$ open) and find $V_{\\text{th}} = V_{\\text{oc}}$ across $R_3$.",
        "V",
        [
          "With a–b open, Is splits at the left node between two parallel paths: R1 on the left and (R2 + R3) on the right.",
          "Use the current divider to find the current into the right branch: I_right = Is · R1 / (R1 + R2 + R3), then Voc = I_right · R3.",
          "Start by summing all three resistances for the current-divider denominator: {R1} + {R2} + {R3}.",
        ],
        "Current into the $R_2 + R_3$ branch is $I_s \\cdot {R1}/({R1} + {R2} + {R3})$. Multiplying by ${R3}\\ \\Omega$ gives $V_{\\text{oc}}$.",
        "Is * R1 * R3 / (R1 + R2 + R3)",
        [
          {
            value: "Is * R3",
            message: "Not all of Is reaches R3—part of it flows down through R1. Split Is with the current divider first.",
          },
          {
            value: "Is * ((R1 + R2) * R3) / (R1 + R2 + R3)",
            message: "Multiplying Is by Rth assumes Is enters terminal a directly, ignoring that R2 separates Is from terminal a.",
          },
          {
            value: "Is * R2 * R3 / (R1 + R2 + R3)",
            message: "In a current divider, the other branch (R1) goes in the numerator, not R2.",
          },
        ],
      ),
    ],
  };
}

// --- Lesson 3 problems ---

function theveninToNortonProblem(): Problem {
  return {
    id: "thevenin-to-norton",
    title: "Guided: Norton twin and current-divider check",
    intro: "Convert the divider-and-series circuit into its Norton current $I_N$ in parallel with $R_{\\text{th}}$, then find the load current with a current divider.",
    generate: (rng) => ({ ...pick(rng, DIVIDER_THEVENIN_SETS) }),
    schematic: (v) => ({
      kind: "thevenin-div",
      volts: v.Vs!,
      resistors: [
        { label: "R1", ohms: v.R1! },
        { label: "R2", ohms: v.R2! },
        { label: "R3", ohms: v.R3! },
        { label: "RL", ohms: v.RL! },
      ],
      note: "Divider network to convert into Norton equivalent IN in parallel with Rth",
    }),
    steps: [
      num(
        "inorton",
        "For $V_s = {Vs}$ V, $R_1 = {R1}$ Ω, $R_2 = {R2}$ Ω, and $R_3 = {R3}$ Ω, find the Norton short-circuit current $I_N$ at terminals $a$–$b$.",
        "A",
        [
          "You already know how to get Vth and Rth for this network; the Norton current is their ratio.",
          "IN = Vth / Rth, where Vth = Vs · R2 / (R1 + R2) and Rth = (R1 || R2) + R3.",
          "Start by computing the open-circuit voltage Vth from {Vs} V across {R1} Ω and {R2} Ω.",
        ],
        "$I_N = V_{\\text{th}}/R_{\\text{th}}$, which also equals the direct short-circuit current if you wire $a$ to $b$.",
        "(Vs * R2 / (R1 + R2)) / ((R1 * R2) / (R1 + R2) + R3)",
        [
          {
            value: "Vs / ((R1 * R2) / (R1 + R2) + R3)",
            message: "Use Vth in the numerator of IN = Vth / Rth, not the raw battery Vs.",
          },
          {
            value: "(Vs * R2 / (R1 + R2)) / R3",
            message: "Shorting terminals a and b pulls the divider node down, so divide Vth by the full Rth = (R1 || R2) + R3, not R3 alone.",
          },
          {
            value: "Vs / (R1 + R3)",
            message: "Shorting a to b puts R2 in parallel with R3 rather than removing R2 from the circuit.",
          },
        ],
      ),
      num(
        "load-i",
        "Now connect $R_L = {RL}$ Ω across the Norton equivalent ($I_N$ in parallel with $R_{\\text{th}}$). Use the current divider to find the current through $R_L$.",
        "A",
        [
          "In the Norton picture, IN splits between two parallel paths: Rth and RL.",
          "By the current divider rule, IL = IN · Rth / (Rth + RL).",
          "Start by adding your Rth and the load {RL} Ω for the current-divider denominator.",
        ],
        "$I_L = I_N \\cdot R_{\\text{th}}/(R_{\\text{th}} + {RL})$, which matches $V_{\\text{th}}/(R_{\\text{th}} + {RL})$ identically.",
        "((Vs * R2 / (R1 + R2)) / ((R1 * R2) / (R1 + R2) + R3)) * ((R1 * R2) / (R1 + R2) + R3) / (((R1 * R2) / (R1 + R2) + R3) + RL)",
        [
          {
            value: "((Vs * R2 / (R1 + R2)) / ((R1 * R2) / (R1 + R2) + R3)) * RL / (((R1 * R2) / (R1 + R2) + R3) + RL)",
            message: "In a current divider, the other branch (Rth) goes in the numerator, not RL.",
          },
          {
            value: "(Vs * R2 / (R1 + R2)) / ((R1 * R2) / (R1 + R2) + R3)",
            message: "That is the entire Norton current IN. Some of it bypasses the load through Rth.",
          },
          {
            value: "((Vs * R2 / (R1 + R2)) / ((R1 * R2) / (R1 + R2) + R3)) * ((R1 * R2) / (R1 + R2) + R3) / RL",
            message: "Divide by the sum Rth + RL, not by RL alone.",
          },
        ],
      ),
    ],
  };
}

function sourceTransformParallelProblem(): Problem {
  return {
    id: "source-transform-parallel",
    title: "Your turn: source transformation on two parallel supplies",
    intro: "Turn two voltage-source branches into parallel Norton twins so their currents add in one line—no 2×2 system needed.",
    generate: (rng) => ({ ...pick(rng, TWO_SOURCE_THEVENIN_SETS) }),
    schematic: (v) => ({
      kind: "two-sources",
      volts: v.V1!,
      volts2: v.V2!,
      resistors: [
        { label: "R1", ohms: v.R1! },
        { label: "RL", ohms: v.RL! },
        { label: "R2", ohms: v.R2! },
      ],
      branches: [
        { label: "I1", into: true },
        { label: "I2", into: true },
      ],
      note: "Two parallel voltage-source branches feeding a shared load terminal, ready for source transformation",
    }),
    steps: [
      num(
        "in-total",
        "Left branch: $V_1 = {V1}$ V in series with $R_1 = {R1}$ Ω. Right branch: $V_2 = {V2}$ V in series with $R_2 = {R2}$ Ω. Transform both branches into upward Norton current sources (load removed). What is their combined Norton current $I_N$?",
        "A",
        [
          "Convert each voltage-source branch into its own Norton current source first; parallel current sources simply add.",
          "IN = V1 / R1 + V2 / R2.",
          "Start by computing the left branch's Norton current: {V1} V / {R1} Ω.",
        ],
        "Each branch transforms to $I_k = V_k/R_k$ in parallel with $R_k$, so the parallel sources add: $I_N = {V1}/{R1} + {V2}/{R2}$.",
        "V1 / R1 + V2 / R2",
        [
          {
            value: "(V1 + V2) / (R1 + R2)",
            message: "Transform each branch separately (V1/R1 and V2/R2) before adding; you cannot add the voltages and resistances first.",
          },
          {
            value: "V1 / R1 - V2 / R2",
            message: "Both batteries have their positive terminal on top, so both Norton current arrows point upward and add.",
          },
          {
            value: "V1 / R1",
            message: "That is only the left branch's Norton current. Add the right branch V2/R2 too.",
          },
        ],
      ),
      num(
        "rth-par",
        "What is the combined equivalent resistance $R_{\\text{th}}$ of the two transformed branches (load removed)?",
        "Ω",
        [
          "After source transformation, both resistors hang from the shared output node straight to ground.",
          "Parallel combination: Rth = (R1 × R2) / (R1 + R2).",
          "Start by multiplying {R1} Ω and {R2} Ω, then divide by their sum.",
        ],
        "Both $R_1$ and $R_2$ sit in parallel across terminals $a$–$b$: $R_{\\text{th}} = ({R1}\\cdot{R2})/({R1} + {R2})$.",
        "(R1 * R2) / (R1 + R2)",
        [
          {
            value: "R1 + R2",
            message: "R1 and R2 share the output node and ground—they sit in parallel, not in series.",
          },
          {
            value: "R1",
            message: "Both branches contribute to Rth; combine R1 in parallel with R2.",
          },
        ],
      ),
      num(
        "vth-comb",
        "Transform that combined Norton pair ($I_N$ and $R_{\\text{th}}$) back into a single Thévenin voltage $V_{\\text{th}}$.",
        "V",
        [
          "Converting a Norton equivalent back to Thévenin is one multiplication by Ohm's law.",
          "Vth = IN · Rth.",
          "Multiply the combined Norton current IN from step 1 by the parallel Rth from step 2.",
        ],
        "$V_{\\text{th}} = I_N R_{\\text{th}} = ({V1}/{R1} + {V2}/{R2})({R1}\\parallel{R2})$. Notice this gives the exact same $V_{\\text{oc}}$ as KVL in Lesson 1.",
        "(V1 / R1 + V2 / R2) * (R1 * R2) / (R1 + R2)",
        [
          {
            value: "(V1 + V2) / 2",
            message: "The plain average only matches when R1 = R2. Use Vth = IN · Rth to weight the two branches properly.",
          },
          {
            value: "V1 + V2",
            message: "Parallel branches do not add their voltages in series. Convert back with Vth = IN · Rth.",
          },
          {
            value: "(V1 / R1 + V2 / R2) * (R1 + R2)",
            message: "Multiply IN by the parallel Rth, not by the series sum R1 + R2.",
          },
        ],
      ),
    ],
  };
}

// --- Lesson 4 (Boss) problems ---

function bossBlackBoxTwoLoads(): Problem {
  return {
    id: "black-box-two-loads",
    title: "Boss part 1: two load measurements, one sealed box",
    intro: "You cannot see inside the box. Two bench loads give you two terminal voltage/current pairs—rebuild $R_{\\text{th}}$ and $V_{\\text{th}}$, then predict a third load.",
    generate: (rng) => {
      const s = pick(rng, BOSS_TWO_LOAD_SETS);
      const Vth = (s.Vs * s.R2) / (s.R1 + s.R2);
      const Rth = (s.R1 * s.R2) / (s.R1 + s.R2) + s.R3;
      const I1 = Vth / (Rth + s.RL1);
      const VL1 = I1 * s.RL1;
      const I2 = Vth / (Rth + s.RL2);
      const VL2 = I2 * s.RL2;
      return { RL1: s.RL1, I1, VL1, RL2: s.RL2, I2, VL2, RL3: s.RL3 };
    },
    steps: [
      num(
        "rth",
        "Load 1 ($R_{L1} = {RL1}$ Ω) draws $I_1 = {I1}$ A at $V_1 = {VL1}$ V. Load 2 ($R_{L2} = {RL2}$ Ω) draws $I_2 = {I2}$ A at $V_2 = {VL2}$ V. What is the box's internal resistance $R_{\\text{th}}$?",
        "Ω",
        [
          "Every load point lies on the line V_L = Vth − I_L · Rth, so Rth is how many volts the terminal drops per amp drawn.",
          "Subtract the two equations to cancel Vth: Rth = (V2 − V1) / (I1 − I2).",
          "Start by finding the change in terminal voltage between the two tests: {VL2} V − {VL1} V.",
        ],
        "Subtracting $V_1 + I_1 R_{\\text{th}} = V_{\\text{th}}$ and $V_2 + I_2 R_{\\text{th}} = V_{\\text{th}}$ gives $R_{\\text{th}} = ({VL2} - {VL1})/({I1} - {I2})$.",
        "(VL2 - VL1) / (I1 - I2)",
        [
          {
            value: "VL1 / I1",
            message: "V1 / I1 just hands back your first test load RL1, not the internal resistance hidden inside the box.",
          },
          {
            value: "(VL2 - VL1) / (I2 - I1)",
            message: "The sign flipped: terminal voltage rises as current falls, so divide (V2 − V1) by (I1 − I2) to get a positive Rth.",
          },
          {
            value: "(RL1 + RL2) / 2",
            message: "The internal resistance isn't the average of the two test loads; use the slope (V2 − V1) / (I1 − I2).",
          },
        ],
      ),
      num(
        "vth",
        "Using your $R_{\\text{th}}$, rebuild the box's open-circuit Thévenin voltage $V_{\\text{th}}$.",
        "V",
        [
          "The terminal voltage is what remains of Vth after the internal resistance Rth drops I·Rth.",
          "Vth = V1 + I1 · Rth (and V2 + I2 · Rth is your built-in check).",
          "Start by computing the internal voltage drop during test 1: multiply {I1} A by your Rth.",
        ],
        "$V_{\\text{th}} = {VL1} + {I1}\\cdot R_{\\text{th}}$. Checking ${VL2} + {I2}\\cdot R_{\\text{th}}$ gives the exact same voltage.",
        "VL1 + I1 * ((VL2 - VL1) / (I1 - I2))",
        [
          {
            value: "VL2",
            message: "{VL2} V is still a loaded reading—the box drops I2·Rth internally even at the lighter load.",
          },
          {
            value: "VL1 - I1 * ((VL2 - VL1) / (I1 - I2))",
            message: "Add the internal drop I1·Rth onto VL1 to recover the higher open-circuit voltage Vth.",
          },
          {
            value: "(VL1 + VL2) / 2",
            message: "Open-circuit voltage Vth must sit higher than both loaded voltages when the box supplies current.",
          },
        ],
      ),
      num(
        "i3",
        "Without opening the box, predict the current through a third load $R_{L3} = {RL3}$ Ω.",
        "A",
        [
          "Now treat the sealed box as your single-source Thévenin equivalent driving RL3.",
          "I3 = Vth / (Rth + RL3).",
          "Start by adding your Rth to the third load {RL3} Ω for the total loop resistance.",
        ],
        "$I_3 = V_{\\text{th}}/(R_{\\text{th}} + {RL3})$. Because the box is linear, this matches the hidden circuit exactly.",
        "(VL1 + I1 * ((VL2 - VL1) / (I1 - I2))) / (((VL2 - VL1) / (I1 - I2)) + RL3)",
        [
          {
            value: "(VL1 + I1 * ((VL2 - VL1) / (I1 - I2))) / RL3",
            message: "Don't leave out the box's internal resistance Rth—divide Vth by Rth + RL3.",
          },
          {
            value: "VL2 / RL3",
            message: "Changing the load changes the terminal voltage. Use Vth / (Rth + RL3), not the old loaded voltage VL2.",
          },
          {
            value: "(VL1 + I1 * ((VL2 - VL1) / (I1 - I2))) / ((VL2 - VL1) / (I1 - I2))",
            message: "That is the short-circuit Norton current (RL3 = 0). Include {RL3} Ω in the denominator.",
          },
        ],
      ),
    ],
  };
}

function bossBlackBoxVocLoad(): Problem {
  return {
    id: "black-box-voc-load",
    title: "Boss part 2: open-circuit test, Norton current, and new load",
    intro: "On a second sealed box, you measure the open-circuit voltage directly and one loaded voltage. Find $R_{\\text{th}}$, its Norton short-circuit current $I_N$, and the voltage across a new load.",
    generate: (rng) => {
      const s = pick(rng, BOSS_VOC_LOAD_SETS);
      const Voc = (s.Vs * s.R2) / (s.R1 + s.R2);
      const Rth = (s.R1 * s.R2) / (s.R1 + s.R2) + s.R3;
      const VL1 = (Voc * s.RL1) / (Rth + s.RL1);
      return { Voc, RL1: s.RL1, VL1, RL2: s.RL2 };
    },
    steps: [
      num(
        "rth",
        "Bare terminals read $V_{\\text{oc}} = {Voc}$ V. Connecting $R_{L1} = {RL1}$ Ω pulls the terminal voltage down to $V_{L1} = {VL1}$ V. What is $R_{\\text{th}}$?",
        "Ω",
        [
          "The voltage missing from Voc is dropped across Rth, and the same load current flows through both Rth and RL1.",
          "From the divider VL1 = Voc · RL1 / (Rth + RL1), rearrange to Rth = RL1 · (Voc − VL1) / VL1.",
          "Start by finding the internal voltage dropped across Rth: {Voc} V − {VL1} V.",
        ],
        "Load current is $I_1 = {VL1}/{RL1}$ and internal drop is ${Voc} - {VL1}$, so $R_{\\text{th}} = ({Voc} - {VL1})/I_1 = {RL1}({Voc} - {VL1})/{VL1}$.",
        "RL1 * (Voc - VL1) / VL1",
        [
          {
            value: "RL1 * VL1 / (Voc - VL1)",
            message: "That ratio is upside down: Rth carries the drop (Voc − VL1), while RL1 carries VL1.",
          },
          {
            value: "RL1 * Voc / VL1",
            message: "That is the total resistance Rth + RL1. Subtract RL1 to isolate Rth.",
          },
          {
            value: "RL1",
            message: "Rth equals RL1 only when the load pulls the terminal voltage down to exactly half of Voc.",
          },
        ],
      ),
      num(
        "inorton",
        "What Norton short-circuit current $I_N$ would flow if terminals $a$ and $b$ were shorted together?",
        "A",
        [
          "When the terminals are shorted (RL = 0), only Rth limits the current driven by Voc.",
          "IN = Voc / Rth.",
          "Use your open-circuit voltage {Voc} V and the Rth you just found.",
        ],
        "$I_N = V_{\\text{oc}}/R_{\\text{th}}$. That is the largest current this linear box can push into a short.",
        "Voc / (RL1 * (Voc - VL1) / VL1)",
        [
          {
            value: "VL1 / RL1",
            message: "That is the current with RL1 attached, not the short-circuit current with RL = 0.",
          },
          {
            value: "Voc / RL1",
            message: "Divide Voc by the internal resistance Rth, not by the test load RL1.",
          },
          {
            value: "Voc / (RL1 * (Voc - VL1) / VL1 + RL1)",
            message: "That still includes RL1 in series. Shorting the terminals sets the load resistance to zero.",
          },
        ],
      ),
      num(
        "v2",
        "Finally, predict the terminal voltage when a new load $R_{L2} = {RL2}$ Ω is connected across the box.",
        "V",
        [
          "The box and the new load form a simple voltage divider: Rth on top, RL2 on the bottom.",
          "VL2 = Voc · RL2 / (Rth + RL2).",
          "Start by adding your Rth and the new load {RL2} Ω for the divider denominator.",
        ],
        "$V_{L2} = {Voc} \\cdot {RL2}/(R_{\\text{th}} + {RL2})$.",
        "Voc * RL2 / (RL1 * (Voc - VL1) / VL1 + RL2)",
        [
          {
            value: "Voc * (RL1 * (Voc - VL1) / VL1) / (RL1 * (Voc - VL1) / VL1 + RL2)",
            message: "That is the internal voltage dropped across Rth. The terminal voltage across the load puts RL2 in the numerator.",
          },
          {
            value: "Voc",
            message: "The new load draws current through Rth, pulling the terminal voltage below Voc.",
          },
          {
            value: "VL1",
            message: "Changing the load from {RL1} Ω to {RL2} Ω changes the current and the terminal voltage.",
          },
        ],
      ),
    ],
  };
}
