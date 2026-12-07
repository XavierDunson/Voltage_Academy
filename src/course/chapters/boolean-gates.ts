import { evalCircuit, evalGate, type Bit, type GateCircuit } from "../../lib/boolean-logic";
import type { Rng } from "../../lib/rng";
import type { Chapter, ChoiceStep, NumStep, Problem } from "../types";

export const BOOLEAN_GATES_FOOTER =
  "Voltage Academy is a practice companion to your college coursework, not a replacement for it.";

/** Extra XP when the boss lesson is cleared with at least one problem earned without opening the solution. */
export const BOOLEAN_GATES_BOSS_BONUS = 48;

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

const BIT_PAIRS: readonly { A: Bit; B: Bit }[] = [
  { A: 0, B: 0 },
  { A: 0, B: 1 },
  { A: 1, B: 0 },
  { A: 1, B: 1 },
];

const BIT_TRIPLES: readonly { A: Bit; B: Bit; C: Bit }[] = [
  { A: 0, B: 0, C: 0 },
  { A: 0, B: 0, C: 1 },
  { A: 0, B: 1, C: 0 },
  { A: 0, B: 1, C: 1 },
  { A: 1, B: 0, C: 0 },
  { A: 1, B: 0, C: 1 },
  { A: 1, B: 1, C: 0 },
  { A: 1, B: 1, C: 1 },
];

const SENSOR_TRIPLES: readonly { D: Bit; E: Bit; K: Bit }[] = [
  { D: 0, E: 0, K: 0 },
  { D: 0, E: 0, K: 1 },
  { D: 0, E: 1, K: 0 },
  { D: 0, E: 1, K: 1 },
  { D: 1, E: 0, K: 0 },
  { D: 1, E: 0, K: 1 },
  { D: 1, E: 1, K: 0 },
  { D: 1, E: 1, K: 1 },
];

// --- Circuit models (shared between problem generators and unit tests) ---

export const AB_PLUS_C_CIRCUIT: GateCircuit = {
  inputs: ["A", "B", "C"],
  gates: [
    { id: "X", gate: "AND", inputs: ["A", "B"] },
    { id: "Y", gate: "OR", inputs: ["X", "C"] },
  ],
  output: "Y",
};

export const NAND_NAND_CIRCUIT: GateCircuit = {
  inputs: ["A", "B", "C"],
  gates: [
    { id: "P", gate: "NAND", inputs: ["A", "B"] },
    { id: "Q", gate: "NAND", inputs: ["B", "C"] },
    { id: "Y", gate: "NAND", inputs: ["P", "Q"] },
  ],
  output: "Y",
};

export const XOR_OR_AND_CIRCUIT: GateCircuit = {
  inputs: ["A", "B", "C"],
  gates: [
    { id: "P", gate: "XOR", inputs: ["A", "B"] },
    { id: "Q", gate: "OR", inputs: ["B", "C"] },
    { id: "Y", gate: "AND", inputs: ["P", "Q"] },
  ],
  output: "Y",
};

export const NAND_ONLY_OR_CIRCUIT: GateCircuit = {
  inputs: ["A", "B"],
  gates: [
    { id: "P", gate: "NAND", inputs: ["A", "A"] },
    { id: "Q", gate: "NAND", inputs: ["B", "B"] },
    { id: "Y", gate: "NAND", inputs: ["P", "Q"] },
  ],
  output: "Y",
};

export const BOSS_INTERLOCK_CIRCUIT: GateCircuit = {
  inputs: ["D", "E", "K"],
  gates: [
    { id: "P", gate: "NOR", inputs: ["D", "E"], invertInputs: [true, false] },
    { id: "Q", gate: "NAND", inputs: ["D", "K"], invertInputs: [true, true] },
    { id: "Y", gate: "AND", inputs: ["P", "Q"] },
  ],
  output: "Y",
};

export const BOSS_ALARM_CIRCUIT: GateCircuit = {
  inputs: ["D", "E", "K"],
  gates: [
    { id: "P", gate: "NAND", inputs: ["D", "E"], invertInputs: [false, true] },
    { id: "Y", gate: "AND", inputs: ["P", "K"] },
  ],
  output: "Y",
};

/**
 * Chapter 12: Boolean algebra and gates (Unit C — Digital logic).
 * Truth tables and basic gates, Boolean laws and simplification, De Morgan's laws
 * and bubble pushing, tracing and building multi-stage gate circuits, and a
 * 3-sensor lab safety interlock boss.
 */
export const booleanGatesChapter: Chapter = {
  id: "boolean-gates",
  number: 12,
  title: "Boolean algebra and gates",
  blurb: "Turn voltage levels into 0s and 1s, read truth tables, simplify Boolean rules with De Morgan's laws, and trace multi-gate logic circuits.",
  college: "Intro digital logic: Boolean algebra, logic gates, and combinational circuits.",
  topics: ["Truth tables", "AND, OR, NOT, XOR, NAND, NOR", "Boolean laws", "De Morgan's laws", "Gate circuits"],
  art: "logic-gates",
  badge: "Gate Keeper",
  lessons: [
    {
      id: "truth-tables-gates",
      title: "Truth tables and basic gates",
      minutes: 14,
      summary: "NOT, AND, OR, NAND, NOR, and XOR turn voltage levels into crisp 0s and 1s, and a truth table lists every possible outcome.",
      kind: "play",
      blocks: [
        { type: "art", art: "logic-gates" },
        {
          type: "p",
          text: "Digital circuits trade continuous voltages for two clean states: LOW ($0$, near $0\\text{ V}$) and HIGH ($1$, near the supply rail). Because every wire only has to decide between two levels, tiny noise ripples disappear and millions of decisions can run reliably every second.",
        },
        {
          type: "p",
          text: "A logic gate takes one or more input bits and drives one output bit using a fixed rule. NOT ($A'$) flips the bit. AND ($A \\cdot B$) outputs $1$ only when every input is $1$. OR ($A + B$) outputs $1$ when at least one input is $1$ — watch out for the classic trap: in Boolean math, $1 + 1 = 1$, never $2$.",
        },
        {
          type: "p",
          text: "Three more gates show up on almost every schematic. Add a small inversion bubble to the tip of AND or OR and you get NAND ($(A \\cdot B)'$) and NOR ($(A + B)'$): evaluate AND or OR first, then flip the bit. Finally, XOR ($A \\oplus B$, exclusive OR) outputs $1$ when its two inputs are different and $0$ when they match.",
        },
        {
          type: "math",
          tex: "\\text{Rows} = 2^n, \\qquad \\text{AND: } A \\cdot B, \\qquad \\text{OR: } A + B, \\qquad \\text{NOT: } A', \\qquad \\text{XOR: } A \\oplus B",
        },
        {
          type: "callout",
          title: "Math pit stop: counting truth-table rows",
          text: "Each independent input wire has $2$ possible states ($0$ or $1$). Each time you add one more input, the number of combinations doubles, so $n$ inputs produce $2^n$ rows: $2$ inputs give $4$ rows, $3$ inputs give $8$ rows, and $4$ inputs give $16$ rows.",
        },
        {
          type: "callout",
          title: "Before you start",
          text: BOOLEAN_GATES_FOOTER,
        },
      ],
      problems: [truthTableAndGatesProblem(), threeInputTruthTableProblem()],
    },
    {
      id: "boolean-laws",
      title: "Boolean laws and simplification",
      minutes: 14,
      summary: "Identity, null, idempotent, complement, distributive, and absorption laws trim bulky gate expressions down to fewer parts.",
      kind: "play",
      blocks: [
        { type: "art", art: "boolean-laws" },
        {
          type: "p",
          text: "Every operator in a Boolean expression becomes real transistors on a chip. Simplifying an expression removes redundant gates — saving silicon area, heat, and delay — without changing a single row of its truth table.",
        },
        {
          type: "p",
          text: "Start with the single-variable laws. Identity leaves $A$ untouched ($A + 0 = A$, $A \\cdot 1 = A$). Null (dominance) locks the output regardless of $A$ ($A + 1 = 1$, $A \\cdot 0 = 0$). Idempotent says repeating a signal does nothing ($A + A = A$, $A \\cdot A = A$). Complement pairs a wire with its inverse ($A + A' = 1$, $A \\cdot A' = 0$), and double negation cancels two flips: $(A')' = A$.",
        },
        {
          type: "math",
          tex: "A + 0 = A, \\quad A \\cdot 1 = A, \\quad A + 1 = 1, \\quad A \\cdot 0 = 0, \\quad A + A' = 1, \\quad A \\cdot A' = 0",
        },
        {
          type: "p",
          text: "Two multi-variable laws feel surprising at first if you are used to ordinary algebra. First, the distributive law works both ways: $A(B + C) = AB + AC$ and also $A + BC = (A + B)(A + C)$. Second, the absorption law swallows redundant product or sum terms: $A + AB = A$ and $A(A + B) = A$. Proof in one line: $A + AB = A(1 + B) = A \\cdot 1 = A$. Using distribution the other way gives a sibling shortcut: $A + A'B = (A + A')(A + B) = 1 \\cdot (A + B) = A + B$.",
        },
        {
          type: "math",
          tex: "A + AB = A, \\qquad A(A + B) = A, \\qquad A + A'B = A + B",
        },
        {
          type: "callout",
          title: "Fast sanity check",
          text: "Whenever an algebraic step looks suspicious, test $A = 0$ and $A = 1$. If both sides produce the same bit on every combination, the step is legal.",
        },
      ],
      problems: [absorptionProofProblem(), simplifyWorkoutProblem()],
    },
    {
      id: "demorgan-laws",
      title: "De Morgan's laws and bubble pushing",
      minutes: 16,
      summary: "Break the bar, change the sign: turn NANDs into inverted-input ORs and NORs into inverted-input ANDs.",
      kind: "play",
      blocks: [
        { type: "art", art: "demorgan" },
        {
          type: "p",
          text: "When a complement covers a whole group like $(A \\cdot B)'$ or $(A + B)'$, you cannot simply drop the complement onto each letter and keep the same operator. Augustus De Morgan proved the exact rule: break the bar, change the sign — AND flips into OR, and OR flips into AND.",
        },
        {
          type: "math",
          tex: "(A \\cdot B)' = A' + B', \\qquad (A + B)' = A' \\cdot B'",
        },
        {
          type: "p",
          text: "Read both rules in plain English and they make instant sense. Saying \"not (both $A$ and $B$ are ON)\" is the exact same thing as saying \"at least one of $A$ or $B$ is OFF\" ($A' + B'$). Saying \"not (either $A$ or $B$ is ON)\" means \"both $A$ and $B$ are OFF\" ($A' \\cdot B'$).",
        },
        {
          type: "p",
          text: "On a circuit diagram, De Morgan's laws become a visual move called bubble pushing. Push the output bubble of a NAND gate backward through its body: the AND shape turns into an OR shape, and the single bubble splits onto every input pin. Push a NOR output bubble backward and it becomes an AND gate with bubbles on its inputs. Whenever two bubbles meet face-to-face on the same wire, $(X')' = X$, so they cancel right out!",
        },
        {
          type: "math",
          tex: "\\text{NAND} \\;\\equiv\\; \\text{inverted-input OR}, \\qquad \\text{NOR} \\;\\equiv\\; \\text{inverted-input AND}",
        },
        {
          type: "callout",
          title: "The classic trap",
          text: "Breaking the bar without flipping the operator is the single most common Boolean mistake. Test $A = 1, B = 0$: $(A \\cdot B)' = 0' = 1$, whereas $A' \\cdot B' = 0 \\cdot 1 = 0$ — completely different!",
        },
      ],
      problems: [demorganBreakBarProblem(), bubblePushCircuitProblem()],
    },
    {
      id: "gate-circuits",
      title: "Tracing and building gate circuits",
      minutes: 16,
      summary: "Trace intermediate wires stage by stage, count active minterm rows, and build any basic gate out of NANDs alone.",
      kind: "play",
      blocks: [
        { type: "art", art: "gate-circuit" },
        {
          type: "p",
          text: "Real digital hardware chains gates in stages from inputs on the left to outputs on the right. To trace any combinational circuit without losing track, label every intermediate wire ($P, Q, \\dots$) and evaluate one stage at a time before moving right.",
        },
        {
          type: "p",
          text: "Each truth-table row where the final output is $1$ is called an active row, or minterm. Counting how many rows output $1$ (and checking which ones) is a fast check that two circuits behave identically: two gate networks are equivalent if and only if they turn on for the exact same rows.",
        },
        {
          type: "p",
          text: "You do not even need a whole drawer of different gate types to build any circuit. NAND is a universal gate — using only 2-input NAND chips you can synthesize every basic gate. Tie both inputs together for NOT ($(A \\cdot A)' = A'$), invert a NAND output for AND (2 NANDs), or invert both inputs before a third NAND for OR ($(A' \\cdot B')' = A + B$, 3 NANDs by De Morgan).",
        },
        {
          type: "math",
          tex: "\\text{NOT: } (A \\cdot A)' = A', \\qquad \\text{AND: } ((A \\cdot B)')' = A \\cdot B, \\qquad \\text{OR: } (A' \\cdot B')' = A + B",
        },
        {
          type: "callout",
          title: "Why chips love NAND gates",
          text: "In CMOS silicon, a 2-input NAND gate uses fewer transistors and switches faster than a plain AND gate. NOR is universal too, by the exact same dual trick.",
        },
      ],
      problems: [traceTwoStageProblem(), nandOnlyBuildProblem()],
    },
    {
      id: "boss-alarm-panel",
      title: "Boss: the lab safety interlock",
      minutes: 18,
      summary: "Decode a 3-sensor safety interlock circuit, simplify its Boolean rule with De Morgan and absorption, and verify its active states to earn the Gate Keeper badge.",
      kind: "play",
      boss: true,
      blocks: [
        { type: "art", art: "boss-interlock" },
        {
          type: "p",
          text: "High-voltage test benches rely on hard-wired logic interlocks — never software alone — so power drops instantly if a safety guard opens. Three digital sensors feed the bench panel: $D = 1$ when the safety Door is closed and latched, $E = 1$ when the Emergency stop button is pressed, and $K = 1$ when the supervisor Key switch is turned on.",
        },
        {
          type: "p",
          text: "A technician wired the enable board with three gates: a NOR gate with an inverted $D$ input ($P = (D' + E)'$), a NAND gate with inverted $D$ and $K$ inputs ($Q = (D' \\cdot K')'$), and a final AND gate ($Y = P \\cdot Q$). Before you energize the bench, decode the schematic, simplify it with De Morgan's laws and absorption, check live sensor snapshots, and verify the alarm upgrade.",
        },
        {
          type: "math",
          tex: "Y_{\\text{raw}} = (D' + E)' \\cdot (D' \\cdot K')'",
        },
        {
          type: "callout",
          title: "Badge",
          text: "Clearing both interlock stages completes Chapter 12, pays the boss bonus on top of the step XP (when you solve at least one boss problem without opening the solution), and unlocks the Gate Keeper badge.",
        },
      ],
      problems: [bossInterlockEnableProblem(), bossAlarmFixProblem()],
    },
  ],
};

// --- Lesson 1 problems ---

function truthTableAndGatesProblem(): Problem {
  return {
    id: "truth-table-size-and-gates",
    title: "Guided: count rows and trace two gates",
    intro: "First count how big a truth table gets, then read the XOR and NAND outputs on the schematic for $A = {A}$ and $B = {B}$.",
    generate: (rng) => {
      const n = pick(rng, [3, 5, 6, 7]);
      const pair = pick(rng, BIT_PAIRS);
      const xorOut = evalGate("XOR", [pair.A, pair.B]);
      const nandOut = evalGate("NAND", [pair.A, pair.B]);
      return { n, A: pair.A, B: pair.B, xorOut, nandOut };
    },
    schematic: (v) => ({
      kind: "logic-gates",
      volts: 0,
      resistors: [],
      logic: {
        inputs: [
          { name: "A", value: v.A as Bit },
          { name: "B", value: v.B as Bit },
        ],
        stage1: [
          { id: "X", gate: "XOR", inputs: ["A", "B"], outLabel: "X (XOR)" },
          { id: "Y", gate: "NAND", inputs: ["A", "B"], outLabel: "Y (NAND)" },
        ],
        caption: "Both gates share the same inputs A and B",
      },
      note: `Two parallel logic gates (XOR and NAND) driven by A = ${v.A} and B = ${v.B}`,
    }),
    steps: [
      num(
        "rows",
        "A digital module has ${n}$ independent binary inputs. How many rows are in its complete truth table?",
        "",
        [
          "Each input wire independently chooses between two states: LOW or HIGH.",
          "Every new input doubles the table size, so Rows = 2^n.",
          "Raise 2 to the power {n}.",
        ],
        "Each of the ${n}$ inputs has $2$ states, so the truth table has $2^{{n}}$ rows.",
        "2^n",
        [
          {
            value: "2 * n",
            message: "Each new input doubles the row count instead of adding 2. Use 2^n rather than 2 × n.",
          },
          {
            value: "n^2",
            message: "Watch the base and exponent: there are 2 states per input across n inputs, so it is 2^n instead of n^2.",
          },
        ],
      ),
      num(
        "xor-bit",
        "Look at the top XOR gate with $A = {A}$ and $B = {B}$. What is its output bit $X = A \\oplus B$ (enter $0$ or $1$)?",
        "",
        [
          "Ask whether the two input bits A and B match or differ.",
          "XOR (exclusive OR) outputs HIGH when its two inputs are different, and LOW when they match.",
          "Compare A and B: matching bits give LOW, different bits give HIGH.",
        ],
        "XOR outputs $1$ when $A \\neq B$ and $0$ when $A = B$. For $A = {A}, B = {B}$, $X = {xorOut}$.",
        "xorOut",
        [
          {
            value: "1 - xorOut",
            message: "Flip check: XOR outputs 1 only when the two inputs are different, and 0 when both inputs match.",
          },
          {
            value: "2",
            message: "A digital gate output is always a single bit (0 or 1), never 2.",
          },
        ],
      ),
      num(
        "nand-bit",
        "Now read the bottom NAND gate with the same inputs $A = {A}$ and $B = {B}$. What is its output bit $Y = (A \\cdot B)'$?",
        "",
        [
          "A NAND gate is an AND gate followed by an inverting bubble.",
          "Compute A · B first (HIGH only when both inputs are HIGH), then flip that bit.",
          "Evaluate the AND of A and B, then invert the result through the output bubble.",
        ],
        "First compute $A \\cdot B$, then invert it. For $A = {A}, B = {B}$, $Y = (A \\cdot B)' = {nandOut}$.",
        "nandOut",
        [
          {
            value: "1 - nandOut",
            message: "Don't drop the bubble on the NAND tip: compute A AND B first, then invert it.",
          },
          {
            value: "2",
            message: "Logic outputs are always a single binary bit: 0 or 1.",
          },
        ],
      ),
    ],
  };
}

function threeInputTruthTableProblem(): Problem {
  return {
    id: "three-input-truth-table",
    title: "Your turn: a 3-input gate table",
    intro: "Trace the 3-input circuit $Y = (A \\cdot B) + C$ on the schematic, count its active rows, and spot a gate from its truth-table count.",
    generate: (rng) => {
      const triple = pick(rng, BIT_TRIPLES);
      const res = evalCircuit(AB_PLUS_C_CIRCUIT, triple);
      return { A: triple.A, B: triple.B, C: triple.C, xOut: res.wires.X!, yOut: res.output };
    },
    schematic: (v) => ({
      kind: "logic-gates",
      volts: 0,
      resistors: [],
      logic: {
        inputs: [
          { name: "A", value: v.A as Bit },
          { name: "B", value: v.B as Bit },
          { name: "C", value: v.C as Bit },
        ],
        stage1: [{ id: "X", gate: "AND", inputs: ["A", "B"], outLabel: "X" }],
        stage2: { id: "Y", gate: "OR", inputs: ["X", "C"], outLabel: "Y" },
        outputLabel: "Y",
        caption: "Stage 1 computes X = A·B, then Stage 2 computes Y = X + C",
      },
      note: `Two-stage gate circuit computing Y = (A AND B) OR C for A = ${v.A}, B = ${v.B}, C = ${v.C}`,
    }),
    steps: [
      num(
        "eval-y",
        "With $A = {A}$, $B = {B}$, and $C = {C}$, what is the output bit $Y = (A \\cdot B) + C$?",
        "",
        [
          "Work left to right: find the intermediate wire X = A · B first.",
          "An AND gate outputs HIGH only when both A and B are HIGH; the final OR gate outputs HIGH if either X or C is HIGH.",
          "Evaluate X = A · B from the first gate, then OR that bit with C.",
        ],
        "Stage 1 gives $X = A \\cdot B = {xOut}$. Stage 2 gives $Y = X + C = {yOut}$.",
        "yOut",
        [
          {
            value: "1 - yOut",
            message: "Check both stages: X = A · B is 1 only when both A and B are 1, and Y = X + C is 1 if either X or C is 1.",
          },
          {
            value: "2",
            message: "In Boolean algebra, 1 + 1 is still 1 (HIGH), never 2.",
          },
        ],
      ),
      num(
        "count-ones",
        "Across all $8$ rows of the 3-input truth table for $Y = A \\cdot B + C$, how many rows produce $Y = 1$?",
        "",
        [
          "Split the 8 rows into two halves: the rows where C is HIGH, and the rows where C is LOW.",
          "Whenever C is HIGH, the OR gate immediately outputs HIGH. When C is LOW, only the row with both A and B HIGH makes Y HIGH.",
          "Add the four rows where C is HIGH to the single extra row where C is LOW and A · B is HIGH.",
        ],
        "All $4$ rows with $C = 1$ give $Y = 1$, plus the single row $(A=1, B=1, C=0)$ where $A \\cdot B = 1$. That is $4 + 1 = 5$ rows.",
        "5",
        [
          {
            value: "3",
            message: "3 is the number of rows where Y = 0. Count the rows where Y = 1 instead.",
          },
          {
            value: "4",
            message: "You counted the 4 rows with C = 1, but don't forget the extra row (A = 1, B = 1, C = 0) where A · B = 1.",
          },
          {
            value: "6",
            message: "Be careful not to double-count (1, 1, 1): it makes both A · B and C equal 1, so it is still just one row.",
          },
        ],
      ),
      choice(
        "identify-gate",
        "Which single 2-input gate outputs $1$ on three of its four truth-table rows and $0$ only when both inputs are $1$?",
        [
          { id: "nand", label: "NAND" },
          { id: "nor", label: "NOR" },
          { id: "or", label: "OR" },
          { id: "xor", label: "XOR" },
        ],
        "nand",
        [
          "Think about which basic gate outputs 1 on only one row, then flip all four rows.",
          "AND outputs 1 only when both inputs are 1, so inverting AND produces 0 only when both inputs are 1.",
          "Pick the inverted version of the AND gate.",
        ],
        "AND is $1$ only on $(1, 1)$, so its complement NAND is $0$ only on $(1, 1)$ and $1$ on the other three rows.",
        {
          nor: "NOR outputs 1 on only one row (0, 0) and 0 on the other three rows.",
          or: "OR outputs 0 only when both inputs are 0, not when both inputs are 1.",
          xor: "XOR outputs 1 on two rows (0, 1) and (1, 0), and 0 on the other two rows.",
        },
      ),
    ],
  };
}

// --- Lesson 2 problems ---

function absorptionProofProblem(): Problem {
  return {
    id: "absorption-step-by-step",
    title: "Guided: prove and apply absorption",
    intro: "Walk through the two-line proof of $A + A \\cdot B = A$, then verify a larger expression at $A = {A}, B = {B}, C = {C}$.",
    generate: (rng) => {
      const triple = pick(rng, BIT_TRIPLES);
      return { A: triple.A, B: triple.B, C: triple.C };
    },
    steps: [
      choice(
        "factor",
        "You want to simplify $F = A + A \\cdot B$. What is the first algebraic move?",
        [
          { id: "factor", label: "Factor out A: A · (1 + B)" },
          { id: "cancel", label: "Cancel A from both terms to leave B" },
          { id: "double", label: "Combine A + A into 2A" },
          { id: "zero", label: "Replace A · B with 0" },
        ],
        "factor",
        [
          "Both terms share the same variable A (remember identity: A = A · 1).",
          "Use the distributive law in reverse to pull the shared factor out front.",
          "Rewrite the first term as A · 1 and pull A outside a pair of parentheses.",
        ],
        "By identity $A = A \\cdot 1$, so factoring $A$ out gives $A + A \\cdot B = A \\cdot (1 + B)$.",
        {
          cancel: "You cannot subtract or cancel A out of a Boolean sum; test A = 1, B = 0 to see A + AB = 1 while B = 0.",
          double: "In Boolean algebra there is no coefficient 2 — adding A to A gives A, not 2A.",
          zero: "A · B is 1 whenever both A and B are 1, so you cannot replace it with 0.",
        },
      ),
      choice(
        "collapse",
        "Now simplify $A \\cdot (1 + B)$ using the null (dominance) and identity laws.",
        [
          { id: "a", label: "A" },
          { id: "ab", label: "A + B" },
          { id: "one", label: "1" },
          { id: "b", label: "B" },
        ],
        "a",
        [
          "Simplify inside the parentheses first: what is 1 OR anything?",
          "Dominance says 1 + B = 1, and multiplicative identity says A · 1 = A.",
          "Collapse the parenthesis to HIGH, then multiply by the remaining variable.",
        ],
        "Since $1 + B = 1$ (dominance), $A \\cdot (1 + B) = A \\cdot 1 = A$ (identity). That proves $A + AB = A$.",
        {
          ab: "Once 1 + B collapses to 1, B disappears completely — it is not added back onto A.",
          one: "If A = 0, then 0 · (1 + B) = 0, not 1. The result still depends on A.",
          b: "Try A = 1, B = 0: 1 · (1 + 0) = 1, not B.",
        },
      ),
      num(
        "eval-absorbed",
        "Now evaluate $F = (A + A \\cdot B) \\cdot (C + C')$ when $A = {A}$, $B = {B}$, and $C = {C}$.",
        "",
        [
          "Simplify both pairs of parentheses with Boolean laws before substituting bits.",
          "Apply absorption to (A + A·B) and the complement law (C + C' = 1) to the second factor.",
          "Because the second parenthesis is always HIGH, F reduces to the first variable alone.",
        ],
        "Absorption gives $A + AB = A$ and complement gives $C + C' = 1$, so $F = A \\cdot 1 = A = {A}$.",
        "A",
        [
          {
            value: "1 - A",
            message: "Remember C + C' is always 1 (not 0), and A + AB simplifies to A — so F equals A, not A'.",
          },
          {
            value: "2",
            message: "Every Boolean expression evaluates to a single bit, 0 or 1.",
          },
        ],
      ),
    ],
  };
}

function simplifyWorkoutProblem(): Problem {
  return {
    id: "simplify-expression-workout",
    title: "Your turn: simplify and count active rows",
    intro: "Apply the Boolean distributive, complement, and absorption laws to shrink two expressions, then check $G$ at $A = {A}, B = {B}$.",
    generate: (rng) => {
      const pair = pick(rng, BIT_PAIRS);
      const gOut = evalGate("OR", [pair.A, pair.B]);
      return { A: pair.A, B: pair.B, gOut };
    },
    steps: [
      choice(
        "simplify-g",
        "Simplify $G = A + A' \\cdot B$ as far as possible.",
        [
          { id: "a-or-b", label: "A + B" },
          { id: "a-only", label: "A" },
          { id: "b-only", label: "B" },
          { id: "a-and-b", label: "A · B" },
        ],
        "a-or-b",
        [
          "Use the second Boolean distributive law: X + Y·Z = (X + Y)·(X + Z).",
          "Rewrite A + A'·B as (A + A') · (A + B), then simplify the first parenthesis.",
          "The complement law turns (A + A') into HIGH, leaving only the second parenthesis.",
        ],
        "$A + A'B = (A + A')(A + B) = 1 \\cdot (A + B) = A + B$. Whenever $A = 0$, $A' = 1$ lets $B$ pass through.",
        {
          "a-only": "Test A = 0, B = 1: A + A'·B gives 0 + 1·1 = 1, which disagrees with A = 0.",
          "b-only": "Test A = 1, B = 0: A + A'·B gives 1 + 0·0 = 1, which disagrees with B = 0.",
          "a-and-b": "Test A = 1, B = 0: A + A'·B gives 1, whereas A · B gives 0.",
        },
      ),
      num(
        "eval-g",
        "Evaluate $G = A + A' \\cdot B$ when $A = {A}$ and $B = {B}$.",
        "",
        [
          "Use the simplified form you just proved instead of the longer formula.",
          "An OR expression outputs HIGH whenever at least one of its two inputs is HIGH.",
          "Check whether either A or B is HIGH; if both are LOW, G is LOW.",
        ],
        "Using $G = A + B$ at $A = {A}, B = {B}$ gives $G = {gOut}$.",
        "gOut",
        [
          {
            value: "1 - gOut",
            message: "G simplifies to A + B (OR), which is 0 only when both A and B are 0.",
          },
          {
            value: "2",
            message: "In Boolean algebra 1 + 1 = 1, never 2.",
          },
        ],
      ),
      num(
        "h-ones",
        "In the 3-variable truth table for $H = A \\cdot (B + B') + A \\cdot C$, how many of the $8$ rows give $H = 1$?",
        "",
        [
          "Simplify H with Boolean laws before listing any truth-table rows.",
          "First collapse (B + B') = 1 by complement, then apply absorption A + A·C = A.",
          "H simplifies all the way down to A alone, which is HIGH on exactly half of all 8 rows.",
        ],
        "$H = A \\cdot 1 + AC = A + AC = A$. In an $8$-row table, $A = 1$ on exactly half the rows: $4$ rows.",
        "4",
        [
          {
            value: "2",
            message: "2 rows would be A · C alone. Collapse B + B' = 1 first, which turns H into A + AC = A.",
          },
          {
            value: "6",
            message: "Absorption drops A · C completely (A + AC = A), so H is 1 on half of the 8 rows, not three-quarters.",
          },
          {
            value: "1",
            message: "1 row would require all three variables to be 1. Here both B and C drop out after simplification.",
          },
        ],
      ),
    ],
  };
}

// --- Lesson 3 problems ---

function demorganBreakBarProblem(): Problem {
  return {
    id: "demorgan-break-bar",
    title: "Guided: break the bar, change the sign",
    intro: "Compare the NOR gate and the inverted-input AND gate on the schematic for $A = {A}$ and $B = {B}$, then peel a nested De Morgan expression.",
    generate: (rng) => {
      const pair = pick(rng, BIT_PAIRS);
      const norOut = evalGate("NOR", [pair.A, pair.B]);
      return { A: pair.A, B: pair.B, norOut };
    },
    schematic: (v) => ({
      kind: "logic-gates",
      volts: 0,
      resistors: [],
      logic: {
        inputs: [
          { name: "A", value: v.A as Bit },
          { name: "B", value: v.B as Bit },
        ],
        stage1: [
          { id: "Y", gate: "NOR", inputs: ["A", "B"], outLabel: "Y (NOR)" },
          { id: "Z", gate: "AND", inputs: ["A", "B"], invertInputs: [true, true], outLabel: "Z (inv-AND)" },
        ],
        caption: "De Morgan's law guarantees Y and Z match on every input pair",
      },
      note: `NOR gate and equivalent inverted-input AND gate driven by A = ${v.A} and B = ${v.B}`,
    }),
    steps: [
      choice(
        "demorgan-rule",
        "By De Morgan's law, which expression is equivalent to $(A + B)'$?",
        [
          { id: "and-nots", label: "A' · B'" },
          { id: "or-nots", label: "A' + B'" },
          { id: "and-plain", label: "A · B" },
          { id: "nand", label: "(A · B)'" },
        ],
        "and-nots",
        [
          "Remember the motto: break the bar, change the sign.",
          "Splitting the outer complement over A + B flips the OR (+) into an AND (·).",
          "Each variable gets its own complement, joined by AND rather than OR.",
        ],
        "Breaking the bar over $A + B$ flips $+$ to $\\cdot$, giving $(A + B)' = A' \\cdot B'$.",
        {
          "or-nots": "You broke the bar without flipping the operator! Test A = 1, B = 0: (1 + 0)' = 0, while 0 + 1 = 1.",
          "and-plain": "Removing the complement completely flips the gate's behavior — at A = 0, B = 0, (0 + 0)' = 1 while 0 · 0 = 0.",
          nand: "(A · B)' is NAND (equal to A' + B'), not NOR.",
        },
      ),
      num(
        "eval-nor",
        "With $A = {A}$ and $B = {B}$, what is the shared output $Y = Z = (A + B)' = A' \\cdot B'$?",
        "",
        [
          "Either compute A + B and invert it, or invert A and B first and AND them.",
          "NOR (and inverted-input AND) outputs HIGH only when both inputs are LOW.",
          "Check whether both A and B are LOW; if either input is HIGH, the output is LOW.",
        ],
        "For $A = {A}$ and $B = {B}$, $(A + B)' = A' \\cdot B' = {norOut}$.",
        "norOut",
        [
          {
            value: "1 - norOut",
            message: "Remember NOR outputs 1 only when BOTH A and B are 0 (making A' = 1 and B' = 1).",
          },
          {
            value: "2",
            message: "Logic outputs are always a single bit: 0 or 1.",
          },
        ],
      ),
      choice(
        "demorgan-nested",
        "Push the outer complement all the way inside $((A' \\cdot B) + C)'$ using De Morgan's laws and double negation $(A')' = A$.",
        [
          { id: "correct", label: "(A + B') · C'" },
          { id: "keep-bar", label: "(A' + B') · C'" },
          { id: "no-flip", label: "(A · B') + C'" },
          { id: "outer-or", label: "(A + B') + C'" },
        ],
        "correct",
        [
          "Peel one layer at a time from the outside in, starting with the outermost +.",
          "First break the outer bar: ((A' · B) + C)' = (A' · B)' · C'.",
          "Now break the remaining bar over (A' · B)' and cancel the double complement on A.",
        ],
        "First $((A' \\cdot B) + C)' = (A' \\cdot B)' \\cdot C'$. Next $(A' \\cdot B)' = (A')' + B' = A + B'$. Together: $(A + B') \\cdot C'$.",
        {
          "keep-bar": "Almost! Look closely at A: breaking the inner bar puts a second complement on A', and (A')' simplifies back to A.",
          "no-flip": "Watch both operators: the outer + must flip to ·, and the inner · must flip to +.",
          "outer-or": "You flipped the inner · to +, but forgot to flip the outer + into ·.",
        },
      ),
    ],
  };
}

function bubblePushCircuitProblem(): Problem {
  return {
    id: "bubble-push-circuit",
    title: "Your turn: bubble pushing a NAND-NAND network",
    intro: "The schematic feeds two Stage-1 NAND gates into a Stage-2 NAND gate, with $A = {A}, B = {B}, C = {C}$. Push the bubbles to expose the hidden AND-OR rule.",
    generate: (rng) => {
      const triple = pick(rng, BIT_TRIPLES);
      const res = evalCircuit(NAND_NAND_CIRCUIT, triple);
      return { A: triple.A, B: triple.B, C: triple.C, pOut: res.wires.P!, qOut: res.wires.Q!, yOut: res.output };
    },
    schematic: (v) => ({
      kind: "logic-gates",
      volts: 0,
      resistors: [],
      logic: {
        inputs: [
          { name: "A", value: v.A as Bit },
          { name: "B", value: v.B as Bit },
          { name: "C", value: v.C as Bit },
        ],
        stage1: [
          { id: "P", gate: "NAND", inputs: ["A", "B"], outLabel: "P" },
          { id: "Q", gate: "NAND", inputs: ["B", "C"], outLabel: "Q" },
        ],
        stage2: { id: "Y", gate: "NAND", inputs: ["P", "Q"], outLabel: "Y" },
        outputLabel: "Y",
        caption: "Two-level NAND-NAND network: Y = ((A·B)' · (B·C)')'",
      },
      note: `Two-level NAND-NAND circuit with A = ${v.A}, B = ${v.B}, C = ${v.C}`,
    }),
    steps: [
      choice(
        "push-nand-nand",
        "Push the output bubble of the Stage-2 NAND gate backward to rewrite $Y = ((A \\cdot B)' \\cdot (B \\cdot C)')'$ without any negation bars.",
        [
          { id: "sop", label: "A · B + B · C" },
          { id: "pos", label: "(A + B) · (B + C)" },
          { id: "and-all", label: "A · B · C" },
          { id: "nor-all", label: "A' + B' + C'" },
        ],
        "sop",
        [
          "Replace the Stage-2 NAND gate with its De Morgan twin: an inverted-input OR gate.",
          "Each input bubble on that OR gate meets the output bubble of a Stage-1 NAND gate and cancels out.",
          "With both bubble pairs canceled, Stage 1 acts as plain AND gates feeding a plain Stage-2 OR gate.",
        ],
        "By De Morgan, $((A \\cdot B)' \\cdot (B \\cdot C)')' = ((A \\cdot B)')' + ((B \\cdot C)')' = A \\cdot B + B \\cdot C$.",
        {
          pos: "That would come from a two-level NOR-NOR network, not NAND-NAND. Pushing the final NAND bubble turns Stage 2 into OR.",
          "and-all": "When the Stage-2 NAND becomes an OR gate, the two terms are ORed together, not ANDed.",
          "nor-all": "The two bubbles on each wire cancel out by double negation, so no complements remain.",
        },
      ),
      num(
        "eval-nand-net",
        "With $A = {A}$, $B = {B}$, and $C = {C}$, what is the output bit $Y$?",
        "",
        [
          "Plug the input bits into the simplified form A·B + B·C (or trace P and Q through the NANDs).",
          "Factor out B: Y = B · (A + C), so B must be HIGH and at least one of A or C must be HIGH.",
          "Check whether B is HIGH and either A or C is HIGH.",
        ],
        "With $A = {A}, B = {B}, C = {C}$: $P = {pOut}$, $Q = {qOut}$, and $Y = (P \\cdot Q)' = B(A + C) = {yOut}$.",
        "yOut",
        [
          {
            value: "1 - yOut",
            message: "After bubble pushing, Y = A·B + B·C = B·(A + C). It is 1 only when B = 1 and at least one of A or C is 1.",
          },
          {
            value: "2",
            message: "A logic output is always a single bit: 0 or 1.",
          },
        ],
      ),
      num(
        "count-nand-rows",
        "Across all $8$ rows of the 3-input truth table for $Y = A \\cdot B + B \\cdot C$, how many rows give $Y = 1$?",
        "",
        [
          "Use the factored form Y = B · (A + C) to skip the four rows where B is LOW.",
          "Among the four rows where B is HIGH, count how many also have at least one of A or C HIGH.",
          "Start from the four B-HIGH rows and subtract the single row where both A and C are LOW.",
        ],
        "Only the $4$ rows with $B = 1$ can make $Y = B(A + C) = 1$, and $(0, 1, 0)$ gives $A + C = 0$. That leaves $4 - 1 = 3$ rows.",
        "3",
        [
          {
            value: "4",
            message: "4 rows have B = 1, but (A = 0, B = 1, C = 0) gives A + C = 0, so Y = 0 on that row.",
          },
          {
            value: "5",
            message: "5 is the number of rows where Y = 0. Count the rows where Y = 1 instead.",
          },
          {
            value: "2",
            message: "Check all active triples with B = 1: (0, 1, 1), (1, 1, 0), and (1, 1, 1) all output 1.",
          },
        ],
      ),
    ],
  };
}

// --- Lesson 4 problems ---

function traceTwoStageProblem(): Problem {
  return {
    id: "trace-two-stage",
    title: "Guided: trace a multi-stage circuit",
    intro: "Label and trace intermediate wires $P = A \\oplus B$ and $Q = B + C$ into $Y = P \\cdot Q$ for $A = {A}, B = {B}, C = {C}$.",
    generate: (rng) => {
      const triple = pick(rng, BIT_TRIPLES);
      const res = evalCircuit(XOR_OR_AND_CIRCUIT, triple);
      return { A: triple.A, B: triple.B, C: triple.C, pOut: res.wires.P!, qOut: res.wires.Q!, yOut: res.output };
    },
    schematic: (v) => ({
      kind: "logic-gates",
      volts: 0,
      resistors: [],
      logic: {
        inputs: [
          { name: "A", value: v.A as Bit },
          { name: "B", value: v.B as Bit },
          { name: "C", value: v.C as Bit },
        ],
        stage1: [
          { id: "P", gate: "XOR", inputs: ["A", "B"], outLabel: "P" },
          { id: "Q", gate: "OR", inputs: ["B", "C"], outLabel: "Q" },
        ],
        stage2: { id: "Y", gate: "AND", inputs: ["P", "Q"], outLabel: "Y" },
        outputLabel: "Y",
        caption: "Trace Stage 1 wires P and Q before evaluating the final AND gate",
      },
      note: `Two-stage circuit: P = A XOR B, Q = B OR C, Y = P AND Q with A = ${v.A}, B = ${v.B}, C = ${v.C}`,
    }),
    steps: [
      num(
        "wire-p",
        "Start with the top Stage-1 gate: for $A = {A}$ and $B = {B}$, what is the intermediate wire $P = A \\oplus B$?",
        "",
        [
          "Focus only on the top-left XOR gate and ignore C for now.",
          "XOR outputs HIGH when its two inputs are different and LOW when they match.",
          "Check whether A and B differ or match.",
        ],
        "For $A = {A}$ and $B = {B}$, $P = A \\oplus B = {pOut}$.",
        "pOut",
        [
          {
            value: "1 - pOut",
            message: "XOR outputs 1 only when A and B are different, and 0 when they match.",
          },
          {
            value: "2",
            message: "Every wire carries a single bit: 0 or 1.",
          },
        ],
      ),
      num(
        "wire-y",
        "Now find the bottom wire $Q = B + C$ (with $B = {B}, C = {C}$) and combine $P$ and $Q$ through the Stage-2 AND gate. What is $Y = P \\cdot Q$?",
        "",
        [
          "Evaluate Q = B + C from the bottom OR gate before looking at the final gate.",
          "The final AND gate outputs HIGH only when both intermediate wires P and Q are HIGH.",
          "AND your P bit from the previous step with Q = B + C.",
        ],
        "Here $P = {pOut}$ and $Q = B + C = {qOut}$, so $Y = P \\cdot Q = {yOut}$.",
        "yOut",
        [
          {
            value: "1 - yOut",
            message: "Compute Q = B + C first, then AND it with P. Both P and Q must be 1 for Y to be 1.",
          },
          {
            value: "2",
            message: "A logic output is always a single binary bit: 0 or 1.",
          },
        ],
      ),
      num(
        "minterm-count",
        "Across all $8$ rows of the 3-input truth table for $Y = (A \\oplus B) \\cdot (B + C)$, how many minterm rows give $Y = 1$?",
        "",
        [
          "First find the four rows where the XOR wire P = A ⊕ B is HIGH.",
          "Keep only those P-HIGH rows where the OR wire Q = B + C is also HIGH.",
          "Start from the four rows where A and B differ, and drop the single row where both B and C are LOW.",
        ],
        "$P = A \\oplus B = 1$ on $(0,1,0)$, $(0,1,1)$, $(1,0,0)$, and $(1,0,1)$. Only $(1,0,0)$ fails $B + C = 1$, leaving $3$ active minterm rows.",
        "3",
        [
          {
            value: "4",
            message: "4 rows make A ⊕ B = 1, but (A = 1, B = 0, C = 0) gives B + C = 0, so the final AND gate blocks it.",
          },
          {
            value: "5",
            message: "5 is the number of rows where Y = 0. Count only the active rows where Y = 1.",
          },
          {
            value: "2",
            message: "Don't miss (1, 0, 1): A and B differ (P = 1) and C = 1 makes B + C = 1, giving 3 active rows in total.",
          },
        ],
      ),
    ],
  };
}

function nandOnlyBuildProblem(): Problem {
  return {
    id: "nand-only-build",
    title: "Your turn: build with NANDs alone",
    intro: "Every gate in the schematic is a 2-input NAND. The two Stage-1 NANDs have tied inputs ($P = A'$, $Q = B'$), driving a Stage-2 NAND ($Y = (P \\cdot Q)'$) at $A = {A}, B = {B}$.",
    generate: (rng) => {
      const pair = pick(rng, BIT_PAIRS);
      const res = evalCircuit(NAND_ONLY_OR_CIRCUIT, pair);
      const k = pick(rng, [2, 3, 4, 5]);
      return { A: pair.A, B: pair.B, pOut: res.wires.P!, qOut: res.wires.Q!, yOut: res.output, k };
    },
    schematic: (v) => ({
      kind: "logic-gates",
      volts: 0,
      resistors: [],
      logic: {
        inputs: [
          { name: "A", value: v.A as Bit },
          { name: "B", value: v.B as Bit },
        ],
        stage1: [
          { id: "P", gate: "NAND", inputs: ["A", "A"], outLabel: "P = A'" },
          { id: "Q", gate: "NAND", inputs: ["B", "B"], outLabel: "Q = B'" },
        ],
        stage2: { id: "Y", gate: "NAND", inputs: ["P", "Q"], outLabel: "Y" },
        outputLabel: "Y",
        caption: "Three 2-input NAND gates wired as one standard 2-input gate",
      },
      note: `Three-NAND universal gate network with tied-input NAND inverters driving a third NAND at A = ${v.A}, B = ${v.B}`,
    }),
    steps: [
      choice(
        "identify-nand-or",
        "What single standard 2-input gate does this three-NAND circuit ($Y = (A' \\cdot B')'$) replace?",
        [
          { id: "or", label: "OR (A + B)" },
          { id: "and", label: "AND (A · B)" },
          { id: "nor", label: "NOR ((A + B)')" },
          { id: "xor", label: "XOR (A ⊕ B)" },
        ],
        "or",
        [
          "A NAND gate with both inputs tied together acts as a NOT inverter.",
          "So the whole circuit computes (A' · B')' — apply De Morgan's law to the outer bar.",
          "Break the bar over (A' · B')', flip AND to OR, and cancel both double complements.",
        ],
        "By De Morgan's law, $Y = (A' \\cdot B')' = (A')' + (B')' = A + B$, which is an OR gate.",
        {
          and: "Building AND from NANDs only takes 2 NAND gates (one NAND followed by one tied-input inverter).",
          nor: "NOR is A' · B' without the outer inversion bubble. Here the final NAND adds that outer inversion, flipping NOR back into OR.",
          xor: "At A = 1, B = 1, P = 0 and Q = 0, so the final NAND outputs (0 · 0)' = 1 — whereas XOR would output 0.",
        },
      ),
      num(
        "eval-nand-or",
        "Evaluate the output bit $Y$ of this three-NAND circuit when $A = {A}$ and $B = {B}$.",
        "",
        [
          "Use the equivalent gate you just identified, or trace P = A' and Q = B' into the final NAND.",
          "An OR gate outputs LOW only when both inputs are LOW.",
          "Check whether at least one of A or B is HIGH.",
        ],
        "Since $P = {pOut}$ and $Q = {qOut}$, the final NAND outputs $Y = (P \\cdot Q)' = A + B = {yOut}$.",
        "yOut",
        [
          {
            value: "1 - yOut",
            message: "This 3-NAND network behaves identically to A + B (OR): it is 1 whenever at least one input is 1.",
          },
          {
            value: "2",
            message: "In Boolean algebra 1 + 1 is 1, never 2.",
          },
        ],
      ),
      num(
        "count-nand-gates",
        "A board needs ${k}$ independent 2-input OR gates, and your parts bin only has 2-input NAND chips. Using this 3-NAND recipe for each OR gate, how many 2-input NAND gates do you need in total?",
        "",
        [
          "Count how many NAND gates appear in the single-OR schematic above.",
          "Each 2-input OR gate takes 3 NAND gates, and you need {k} independent copies.",
          "Multiply the {k} OR gates by 3 NANDs each.",
        ],
        "Each 2-input OR gate takes $3$ NAND gates, so ${k}$ independent OR gates require $3 \\times {k}$ NAND gates.",
        "3 * k",
        [
          {
            value: "2 * k",
            message: "2 NAND gates build an AND gate, not an OR gate. Each 2-input OR gate needs 3 NAND gates.",
          },
          {
            value: "k",
            message: "A single NAND gate is not an OR gate — each OR gate requires 3 NAND gates.",
          },
          {
            value: "4 * k",
            message: "4 NAND gates build a NOR or XOR gate (one extra inverter beyond OR). Each OR needs 3 NAND gates.",
          },
        ],
      ),
    ],
  };
}

// --- Lesson 5 (Boss) problems ---

function bossInterlockEnableProblem(): Problem {
  return {
    id: "boss-interlock-enable",
    title: "Stage 1: decode the power-enable interlock",
    intro: "Inspect the 3-sensor panel ($D = {D}$ door closed, $E = {E}$ E-stop pressed, $K = {K}$ key on) wired as $Y = (D' + E)' \\cdot (D' \\cdot K')'$.",
    generate: (rng) => {
      const s = pick(rng, SENSOR_TRIPLES);
      const res = evalCircuit(BOSS_INTERLOCK_CIRCUIT, s);
      return { D: s.D, E: s.E, K: s.K, pOut: res.wires.P!, qOut: res.wires.Q!, yOut: res.output };
    },
    schematic: (v) => ({
      kind: "logic-gates",
      volts: 0,
      resistors: [],
      logic: {
        inputs: [
          { name: "D", value: v.D as Bit },
          { name: "E", value: v.E as Bit },
          { name: "K", value: v.K as Bit },
        ],
        stage1: [
          { id: "P", gate: "NOR", inputs: ["D", "E"], invertInputs: [true, false], outLabel: "P" },
          { id: "Q", gate: "NAND", inputs: ["D", "K"], invertInputs: [true, true], outLabel: "Q" },
        ],
        stage2: { id: "Y", gate: "AND", inputs: ["P", "Q"], outLabel: "Y" },
        outputLabel: "Y",
        caption: "Interlock board: P = (D' + E)', Q = (D' · K')', Y = P · Q",
      },
      note: `Lab safety interlock with sensors D = ${v.D}, E = ${v.E}, K = ${v.K} feeding NOR, NAND, and AND gates`,
    }),
    steps: [
      choice(
        "simplify-interlock",
        "Apply De Morgan's laws to both Stage-1 gates of $Y = (D' + E)' \\cdot (D' \\cdot K')'$, then simplify with absorption. What is the minimal expression for $Y$?",
        [
          { id: "d-e-bar", label: "D · E'" },
          { id: "d-e-bar-k", label: "D · E' · K" },
          { id: "d-or-e-bar", label: "D + E'" },
          { id: "e-bar-k", label: "E' · K" },
        ],
        "d-e-bar",
        [
          "Push the output bubbles backward through both Stage-1 gates using De Morgan's laws.",
          "The top NOR turns into an inverted-input AND on D and E', while the bottom NAND turns into D + K.",
          "Multiply the two simplified Stage-1 expressions together, group D with (D + K), and apply absorption X · (X + Z) = X.",
        ],
        "By De Morgan, $P = (D' + E)' = D \\cdot E'$ and $Q = (D' \\cdot K')' = D + K$. Then $Y = (D \\cdot E')(D + K) = D(D + K)E' = D \\cdot E'$ by absorption — the key switch $K$ was accidentally absorbed out!",
        {
          "d-e-bar-k": "Look closely at the bottom NAND gate: (D' · K')' becomes D + K, not D · K. Then D · (D + K) absorbs K away completely!",
          "d-or-e-bar": "The top NOR flips + into ·, giving D · E', not D + E'. If the door is open (D = 0), P is forced to 0.",
          "e-bar-k": "When D = 0, P = (1 + E)' = 0, so D must be part of the final product.",
        },
      ),
      num(
        "live-output",
        "For the live sensor snapshot $D = {D}$, $E = {E}$, $K = {K}$, what is the interlock output $Y$?",
        "",
        [
          "Use the simplified rule you just derived (or trace P and Q left to right).",
          "The bench enables only when the door sensor D is HIGH and the E-stop sensor E is LOW; K drops out.",
          "Check whether D is HIGH while E is LOW.",
        ],
        "With $D = {D}, E = {E}, K = {K}$: $P = {pOut}$, $Q = {qOut}$, and $Y = D \\cdot E' = {yOut}$.",
        "yOut",
        [
          {
            value: "1 - yOut",
            message: "Remember Y = D · E': it outputs 1 only when D = 1 (door closed) and E = 0 (E-stop not pressed), regardless of K.",
          },
          {
            value: "2",
            message: "The interlock output is a single digital bit: 0 (off) or 1 (enabled).",
          },
        ],
      ),
      num(
        "active-rows",
        "Out of all $8$ possible sensor states $(D, E, K)$, how many rows enable the bench ($Y = 1$)?",
        "",
        [
          "Because Y simplifies to D · E', two of the three sensors are locked to fixed states.",
          "D must be HIGH and E must be LOW, while the unused sensor K is free to be either LOW or HIGH.",
          "Count how many binary values the unconstrained sensor K can take when D and E are fixed.",
        ],
        "With $D = 1$ and $E = 0$, $K$ can be $0$ or $1$, giving $2$ rows: $(1, 0, 0)$ and $(1, 0, 1)$.",
        "2",
        [
          {
            value: "1",
            message: "Because K dropped out by absorption, BOTH (1, 0, 0) and (1, 0, 1) enable the bench!",
          },
          {
            value: "4",
            message: "4 rows have D = 1, but half of them have E = 1 (E-stop pressed), which blocks the output.",
          },
          {
            value: "6",
            message: "6 is the number of rows where Y = 0 (disabled). Count only the rows where Y = 1.",
          },
        ],
      ),
    ],
  };
}

function bossAlarmFixProblem(): Problem {
  return {
    id: "boss-alarm-fix",
    title: "Stage 2: verify the fault-alarm panel",
    intro: "After spotting the wiring bug, the lab adds a key-gated fault alarm $A_{\\text{out}} = (D \\cdot E')' \\cdot K$ shown below at $D = {D}, E = {E}, K = {K}$.",
    generate: (rng) => {
      const s = pick(rng, SENSOR_TRIPLES);
      const res = evalCircuit(BOSS_ALARM_CIRCUIT, s);
      return { D: s.D, E: s.E, K: s.K, pOut: res.wires.P!, alarmOut: res.output };
    },
    schematic: (v) => ({
      kind: "logic-gates",
      volts: 0,
      resistors: [],
      logic: {
        inputs: [
          { name: "D", value: v.D as Bit },
          { name: "E", value: v.E as Bit },
          { name: "K", value: v.K as Bit },
        ],
        stage1: [{ id: "P", gate: "NAND", inputs: ["D", "E"], invertInputs: [false, true], outLabel: "P" }],
        stage2: { id: "Y", gate: "AND", inputs: ["P", "K"], outLabel: "Alarm" },
        outputLabel: "Alarm",
        caption: "Fault alarm: P = (D · E')', Alarm = P · K",
      },
      note: `Key-gated fault alarm circuit: NAND(D, E') AND K with D = ${v.D}, E = ${v.E}, K = ${v.K}`,
    }),
    steps: [
      choice(
        "alarm-demorgan",
        "Push the bubble on the Stage-1 NAND gate $P = (D \\cdot E')'$ to write $A_{\\text{out}} = P \\cdot K$ in plain AND/OR form.",
        [
          { id: "correct", label: "(D' + E) · K" },
          { id: "and-inside", label: "(D' · E) · K" },
          { id: "swapped-bar", label: "(D + E') · K" },
          { id: "double-miss", label: "(D' + E') · K" },
        ],
        "correct",
        [
          "Apply De Morgan's law to the NAND gate (D · E')' while keeping · K outside.",
          "Break the bar over D · E', flip · to +, and cancel the double complement (E')' = E.",
          "Replace P with a sum of D' and plain E, then keep that parenthesis ANDed with K.",
        ],
        "By De Morgan, $(D \\cdot E')' = D' + (E')' = D' + E$ (door open OR E-stop pressed). ANDing with $K$ gives $A_{\\text{out}} = (D' + E) \\cdot K$.",
        {
          "and-inside": "Breaking the bar over a NAND flips AND (·) into OR (+), so the inner operator must be +.",
          "swapped-bar": "Check which input already had a bubble: E started complemented, so (E')' becomes plain E while plain D becomes D'.",
          "double-miss": "Remember double negation on E: the input bubble and the pushed output bubble cancel out, leaving plain E.",
        },
      ),
      num(
        "alarm-bit",
        "For $D = {D}$, $E = {E}$, $K = {K}$, does the alarm sound ($A_{\\text{out}} = 0$ or $1$)?",
        "",
        [
          "Check the key switch K first — if K is LOW, the final AND gate keeps the alarm silent.",
          "When K is HIGH, the alarm sounds if the door is open (D LOW) or E-stop is pressed (E HIGH).",
          "Check whether K is HIGH together with at least one fault condition (D LOW or E HIGH).",
        ],
        "Here $P = (D \\cdot E')' = {pOut}$ and $K = {K}$, so $A_{\\text{out}} = (D' + E) \\cdot K = {alarmOut}$.",
        "alarmOut",
        [
          {
            value: "1 - alarmOut",
            message: "Use (D' + E) · K: the alarm sounds only when K = 1 AND either D = 0 (door open) or E = 1 (E-stop pressed).",
          },
          {
            value: "2",
            message: "The alarm signal is a single binary bit: 0 (silent) or 1 (alarm).",
          },
        ],
      ),
      num(
        "alarm-rows",
        "Across all $8$ combinations of $(D, E, K)$, how many rows sound the alarm ($A_{\\text{out}} = 1$)?",
        "",
        [
          "Only the four rows where the key switch K is HIGH can pass through the final AND gate.",
          "Among those four K-HIGH rows, the alarm stays silent only on the single safe state (door closed and E-stop released).",
          "Subtract that single safe state from the four rows where the key switch is turned on.",
        ],
        "Of the $4$ rows with $K = 1$, only $(1, 0, 1)$ has $D' + E = 0$. The remaining $4 - 1 = 3$ rows sound the alarm: $(0,0,1)$, $(0,1,1)$, and $(1,1,1)$.",
        "3",
        [
          {
            value: "4",
            message: "4 rows have K = 1, but (D = 1, E = 0, K = 1) is the safe operating state where the alarm stays 0.",
          },
          {
            value: "5",
            message: "5 is the number of rows where the alarm stays silent (0). Count the rows where it sounds (1).",
          },
          {
            value: "6",
            message: "6 rows make D' + E = 1, but half of them have K = 0, which disables the alarm at the final AND gate.",
          },
        ],
      ),
    ],
  };
}
