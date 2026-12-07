import type { Rng } from "../../lib/rng";
import type { Chapter, NumStep, Problem } from "../types";

export const LINEAR_SYSTEMS_FOOTER =
  "Voltage Academy is a practice companion to your college coursework, not a replacement for it.";

/** Extra XP when the boss lesson is cleared. Paid once, through the existing award key. */
export const LINEAR_SYSTEMS_BOSS_BONUS = 48;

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
 * Chapter 6: Linear systems.
 * Two-node KCL, two-loop KVL with a shared resistor, substitution and elimination,
 * augmented matrices as row bookkeeping, and a two-source boss.
 */
export const linearSystemsChapter: Chapter = {
  id: "linear-systems",
  number: 6,
  title: "Linear systems",
  blurb: "Two or three unknowns, written as a system, solved without guessing.",
  college: "DC circuits, after one-unknown junctions and loops. Algebra of two equations at a time.",
  topics: ["Substitution", "Elimination", "A first matrix"],
  art: "two-nodes",
  lessons: [
    {
      id: "two-node-kcl",
      title: "KCL with more than one unknown",
      minutes: 16,
      summary: "One node and one unknown is already done. Here two node voltages show up together.",
      kind: "play",
      blocks: [
        { type: "art", art: "two-nodes" },
        {
          type: "p",
          text: "In Chapter 5, one KCL equation at one junction gave you the single missing node voltage. Add a second resistor leading to a second load—like two stages of a sensor ladder over a shared ground rail—and two node voltages, $V_1$ and $V_2$, show up together.",
        },
        {
          type: "p",
          text: "The law hasn't changed: a node still cannot hoard charge. What changes is the resistor sitting between the two unknown nodes. By Ohm's law, the current leaving node 1 toward node 2 through $R_2$ depends on the voltage difference across its ends.",
        },
        { type: "math", tex: "I_{1 \\to 2} = \\dfrac{V_1 - V_2}{R_2}" },
        {
          type: "p",
          text: "Write KCL with every branch leaving node 1, then do the same at node 2. Two unknowns require two independent equations, and each node supplies one.",
        },
        {
          type: "math",
          tex: "\\text{Node 1: } \\dfrac{V_1 - V_s}{R_1} + \\dfrac{V_1}{R_a} + \\dfrac{V_1 - V_2}{R_2} = 0, \\qquad \\text{Node 2: } \\dfrac{V_2 - V_1}{R_2} + \\dfrac{V_2}{R_b} = 0",
        },
        {
          type: "callout",
          title: "Math pit stop: put the current node first",
          text: "At node 1, start every branch numerator with $V_1$ minus the neighbor voltage. At node 2, start every numerator with $V_2$ minus the neighbor voltage. That keeps every sign consistent without needing to guess which node sits higher.",
        },
        {
          type: "callout",
          title: "Before you start",
          text: LINEAR_SYSTEMS_FOOTER,
        },
      ],
      problems: [branchDifference(), twoNodeLadder()],
    },
    {
      id: "shared-resistor-loops",
      title: "Two loops that share a resistor",
      minutes: 16,
      summary: "KVL on each loop. The shared resistor sees both loop currents.",
      kind: "play",
      blocks: [
        { type: "art", art: "two-loops" },
        {
          type: "p",
          text: "Chapter 5 walked a single closed loop: cross a battery from $-$ to $+$ for a rise, cross a resistor with the current for a drop, and the signed sum comes back to zero. Now place a second loop beside the first so they share one vertical resistor $R_m$ in the middle.",
        },
        {
          type: "p",
          text: "Assign a clockwise current to each loop: $I_1$ on the left and $I_2$ on the right. Outer resistors only carry their own loop current, but the shared resistor $R_m$ sits in both walks. Walking clockwise around loop 1 moves downward with $I_1$ and against $I_2$, so the downward current in $R_m$ is $I_1 - I_2$ and its drop is $R_m(I_1 - I_2)$.",
        },
        {
          type: "p",
          text: "Walking clockwise around loop 2 moves upward through $R_m$, with $I_2$ and against $I_1$. By the same Chapter 5 sign rule, loop 2 records a drop of $R_m(I_2 - I_1)$ across the shared wall.",
        },
        {
          type: "math",
          tex: "\\text{Loop 1: } V_s - R_1 I_1 - R_m(I_1 - I_2) = 0 \\quad\\Rightarrow\\quad (R_1 + R_m)I_1 - R_m I_2 = V_s",
        },
        {
          type: "math",
          tex: "\\text{Loop 2: } -R_m(I_2 - I_1) - R_2 I_2 = 0 \\quad\\Rightarrow\\quad -R_m I_1 + (R_m + R_2)I_2 = 0",
        },
        {
          type: "callout",
          title: "Math pit stop: keep both loops clockwise",
          text: "Walking every loop clockwise gives the same tidy pattern every time: each loop's own total resistance multiplies its own current with a plus sign, and any shared resistance multiplies the neighbor's current with a minus sign.",
        },
      ],
      problems: [twoLoopBasic(), twoLoopExtra()],
    },
    {
      id: "substitution-elimination",
      title: "Substitution, then elimination",
      minutes: 15,
      summary: "Solve one equation for a letter and put it into the other, then check both lines.",
      kind: "play",
      blocks: [
        { type: "art", art: "solve-pair" },
        {
          type: "p",
          text: "Two nodes or two loops always hand you two linear equations in two unknowns. You don't need to guess values or hunt for a circuit shortcut. Two algebraic moves handle every pair.",
        },
        {
          type: "p",
          text: "Use substitution when one unknown is easy to isolate—say a KCL line like $I_1 - I_2 = d$ or a passive second loop. Solve that equation for one letter, plug the expression into the other equation, and solve the single-variable line that remains.",
        },
        {
          type: "p",
          text: "Use elimination when both equations have nonzero coefficients on both unknowns. Scale one or both equations so one unknown has equal-and-opposite coefficients, then add the two equations together so that letter cancels cleanly.",
        },
        {
          type: "math",
          tex: "\\begin{aligned} a_1 I_1 - b I_2 &= c_1 \\\\ -b I_1 + a_2 I_2 &= c_2 \\end{aligned}",
        },
        {
          type: "callout",
          title: "Always check both original equations",
          text: "Once you find a pair of values, substitute the pair back into both starting equations—not just the one you used on the last step. A wrong pair can easily balance one line while failing the other.",
        },
      ],
      problems: [guidedSubstitution(), guidedElimination(), checkAndFixPair()],
    },
    {
      id: "rows-as-a-matrix",
      title: "The same work, written as rows",
      minutes: 15,
      summary: "What a matrix is doing, without turning this into a linear-algebra course.",
      kind: "play",
      blocks: [
        { type: "art", art: "row-matrix" },
        {
          type: "p",
          text: "In elimination, the unknowns never swap columns—only their coefficients change. An augmented matrix strips away the repeated letters and keeps the numbers in fixed slots: column 1 for the first unknown, column 2 for the second, and the column after the bar for the right-hand side.",
        },
        {
          type: "math",
          tex: "\\begin{aligned} a V_1 - b V_2 &= e \\\\ -c V_1 + d V_2 &= f \\end{aligned} \\quad\\Longleftrightarrow\\quad \\left[\\begin{array}{cc|c} a & -b & e \\\\ -c & d & f \\end{array}\\right]",
        },
        {
          type: "p",
          text: "Adding a multiple of row 1 to row 2 is the exact same elimination step you already practiced—just written on the numbers alone. Pick the multiplier $m$ so the bottom-left entry turns into $0$, and apply that same rule across the whole second row, including the right-hand side.",
        },
        {
          type: "math",
          tex: "\\left[\\begin{array}{cc|c} a & -b & e \\\\ 0 & d' & f' \\end{array}\\right] \\quad\\Rightarrow\\quad V_2 = \\dfrac{f'}{d'}",
        },
        {
          type: "callout",
          title: "Why a later pass writes rows instead of letters",
          text: "Two equations are easy on paper. A ten-node board or the Workbench solver in this app writes the circuit's numbers straight into a matrix and runs this exact row elimination automatically, without caring what the variables are named.",
        },
      ],
      problems: [guidedRowOp(), matrixSolveFinish()],
    },
    {
      id: "boss-two-sources",
      title: "Boss: two sources",
      minutes: 18,
      summary: "A circuit with two batteries, which one loop can't swallow. Report both currents and one node voltage.",
      kind: "play",
      boss: true,
      blocks: [
        { type: "art", art: "two-sources" },
        {
          type: "p",
          text: "Two batteries meet at a shared center resistor $R_m$: left supply $V_1$ through $R_1$, right supply $V_2$ through $R_2$, and $R_m$ from the center node $V_n$ down to ground. Series-parallel reduction cannot collapse this network because both sources stay active.",
        },
        {
          type: "p",
          text: "Either tool from this chapter solves it completely. Write two clockwise KVL loops—remembering that walking clockwise crosses $V_2$ from $+$ to $-$, a drop of $-V_2$—or write KCL at the center node $V_n$ and read each branch current from Ohm's law. Both routes solve the same linear system and must agree.",
        },
        {
          type: "math",
          tex: "(R_1 + R_m)I_1 - R_m I_2 = V_1, \\qquad -R_m I_1 + (R_m + R_2)I_2 = -V_2",
        },
        {
          type: "math",
          tex: "\\dfrac{V_n - V_1}{R_1} + \\dfrac{V_n}{R_m} + \\dfrac{V_n - V_2}{R_2} = 0",
        },
        {
          type: "callout",
          title: "Badge",
          text: "Clearing both two-source networks completes Chapter 6, pays the boss bonus on top of the step XP, and awards the Systems Solver badge.",
        },
      ],
      problems: [bossTwoSourceCharge(), bossTwoSourceSharedLoad()],
    },
  ],
};

// --- Curated parameter sets (every set yields clean, unique solutions with distinct mistake values) ---

export const BRANCH_SETS = [
  { Va: 12, R12: 200, Rb: 400, Ra: 300 },
  { Va: 15, R12: 100, Rb: 200, Ra: 300 },
  { Va: 16, R12: 100, Rb: 300, Ra: 200 },
  { Va: 18, R12: 200, Rb: 100, Ra: 300 },
  { Va: 20, R12: 250, Rb: 750, Ra: 400 },
  { Va: 9, R12: 300, Rb: 600, Ra: 150 },
] as const;

export const LADDER_SETS = [
  { Vs: 18, R1: 100, Ra: 300, R2: 200, Rb: 400 },
  { Vs: 16, R1: 200, Ra: 400, R2: 100, Rb: 300 },
  { Vs: 15, R1: 1000, Ra: 3000, R2: 1000, Rb: 2000 },
  { Vs: 24, R1: 200, Ra: 600, R2: 200, Rb: 100 },
  { Vs: 20, R1: 500, Ra: 1000, R2: 250, Rb: 750 },
  { Vs: 24, R1: 300, Ra: 600, R2: 400, Rb: 200 },
] as const;

export const TWO_LOOP_SETS = [
  { Vs: 9, R1: 10, Rm: 30, R2: 60 },
  { Vs: 18, R1: 20, Rm: 30, R2: 60 },
  { Vs: 12, R1: 15, Rm: 20, R2: 60 },
  { Vs: 18, R1: 10, Rm: 60, R2: 30 },
  { Vs: 12, R1: 100, Rm: 300, R2: 150 },
  { Vs: 9, R1: 50, Rm: 150, R2: 300 },
] as const;

export const TWO_LOOP_EXTRA_SETS = [
  { Vs: 9, R1: 10, Rm: 30, R2: 20, R3: 40 },
  { Vs: 18, R1: 20, Rm: 30, R2: 25, R3: 35 },
  { Vs: 12, R1: 15, Rm: 20, R2: 20, R3: 40 },
  { Vs: 18, R1: 10, Rm: 60, R2: 10, R3: 20 },
  { Vs: 12, R1: 100, Rm: 300, R2: 50, R3: 100 },
  { Vs: 20, R1: 25, Rm: 100, R2: 200, R3: 100 },
] as const;

export const SUB_SETS = [
  { R1: 20, R2: 30, d: 0.2, V: 19 },
  { R1: 10, R2: 40, d: 0.3, V: 13 },
  { R1: 30, R2: 20, d: 0.2, V: 26 },
  { R1: 40, R2: 60, d: 0.1, V: 19 },
  { R1: 15, R2: 35, d: 0.4, V: 21 },
  { R1: 50, R2: 30, d: 0.1, V: 25 },
] as const;

export const ELIM_SETS = [
  { a1: 30, b: 10, a2: 20, c1: 12, c2: 1 },
  { a1: 40, b: 10, a2: 30, c1: 14, c2: 2 },
  { a1: 20, b: 5, a2: 15, c1: 10, c2: 3 },
  { a1: 50, b: 10, a2: 20, c1: 10, c2: 7 },
  { a1: 25, b: 10, a2: 40, c1: 15, c2: 12 },
  { a1: 15, b: 5, a2: 30, c1: 7, c2: 9 },
] as const;

export const CHECK_PAIR_SETS = [
  { a1: 3, b: 1, a2: 2, c1: 19, c2: 2, V1g: 6, V2g: 4 },
  { a1: 2, b: 1, a2: 3, c1: 14, c2: 8, V1g: 7, V2g: 5 },
  { a1: 3, b: 2, a2: 5, c1: 19, c2: 2, V1g: 14, V2g: 6 },
  { a1: 2, b: 1, a2: 4, c1: 19, c2: 8, V1g: 8, V2g: 4 },
  { a1: 4, b: 1, a2: 3, c1: 24, c2: 5, V1g: 10, V2g: 5 },
  { a1: 5, b: 2, a2: 4, c1: 22, c2: 4, V1g: 8, V2g: 5 },
] as const;

export const ROW_OP_SETS = [
  { a: 2, b: 1, c: 6, d: 7, e: 4, f: 12 },
  { a: 2, b: 1, c: 6, d: 8, e: 10, f: 10 },
  { a: 1, b: 1, c: 4, d: 7, e: 2, f: 10 },
  { a: 3, b: 2, c: 9, d: 10, e: 4, f: 16 },
  { a: 2, b: 1, c: 8, d: 9, e: 6, f: 16 },
  { a: 4, b: 1, c: 12, d: 8, e: 9, f: 8 },
] as const;

export const MATRIX_SOLVE_SETS = [
  { a: 3, b: 1, c: 6, d: 7, e: 17, f: 1 },
  { a: 2, b: 1, c: 4, d: 5, e: 10, f: 4 },
  { a: 3, b: 2, c: 6, d: 9, e: 16, f: 3 },
  { a: 4, b: 1, c: 8, d: 5, e: 12, f: 12 },
  { a: 5, b: 2, c: 10, d: 9, e: 20, f: 10 },
  { a: 2, b: 3, c: 6, d: 13, e: 4, f: 12 },
] as const;

export const BOSS_CHARGE_SETS = [
  { V1: 12, V2: 6, R1: 20, Rm: 40, R2: 20 },
  { V1: 14, V2: 6, R1: 10, Rm: 30, R2: 15 },
  { V1: 20, V2: 6, R1: 20, Rm: 60, R2: 30 },
  { V1: 16, V2: 4, R1: 25, Rm: 50, R2: 25 },
  { V1: 24, V2: 6, R1: 100, Rm: 200, R2: 100 },
  { V1: 18, V2: 4, R1: 10, Rm: 60, R2: 20 },
] as const;

export const BOSS_SHARED_LOAD_SETS = [
  { V1: 12, V2: 8, R1: 20, Rm: 10, R2: 20 },
  { V1: 18, V2: 9, R1: 30, Rm: 10, R2: 15 },
  { V1: 16, V2: 12, R1: 20, Rm: 20, R2: 10 },
  { V1: 20, V2: 10, R1: 40, Rm: 20, R2: 20 },
  { V1: 14, V2: 10, R1: 100, Rm: 50, R2: 100 },
  { V1: 25, V2: 10, R1: 50, Rm: 25, R2: 25 },
] as const;

// --- Lesson 1 problems ---

function branchDifference(): Problem {
  return {
    id: "guided-branch",
    title: "Guided: branch current between two nodes",
    intro: "Before solving for two unknown node voltages, practice reading a branch current from a voltage difference and adding branches at a junction.",
    generate: (rng) => {
      const s = pick(rng, BRANCH_SETS);
      const Vb = (s.Va * s.Rb) / (s.R12 + s.Rb);
      return { Va: s.Va, Vb, R12: s.R12, Ra: s.Ra, Rb: s.Rb };
    },
    steps: [
      num(
        "branch-current",
        "Node A sits at {Va} V and node B sits at {Vb} V, joined by a {R12} Ω resistor. What current flows from node A to node B?",
        "A",
        [
          "A resistor only cares about the difference in voltage between its two ends, not either node voltage alone.",
          "By Ohm's law, the current from A to B is (Va − Vb) / R12.",
          "First find the voltage across the resistor: {Va} V − {Vb} V.",
        ],
        "$I_{A \\to B} = (V_A - V_B)/R_{12} = ({Va} - {Vb})/{R12}\\text{ A}$. Only the difference across the resistor drives current.",
        "(Va - Vb) / R12",
        [
          { value: "Va / R12", message: "Using Va alone treats node B as 0 V ground. Subtract Vb so you use the voltage actually across the resistor." },
          { value: "(Va + Vb) / R12", message: "Adding the two node voltages double-counts the potential. Current depends on the difference, Va − Vb." },
          { value: "(Vb - Va) / R12", message: "That subtraction is backwards—it gives the current from B to A. Node A is higher, so current from A to B is positive." },
        ],
      ),
      num(
        "node-a-inflow",
        "Node A also has a {Ra} Ω resistor straight to ground. By KCL at node A, what total supply current must enter node A to feed both the ground resistor and the {R12} Ω link to node B?",
        "A",
        [
          "KCL says the supply current arriving at node A equals the sum of every branch current leaving node A.",
          "Add the ground-branch current Va / Ra to the link current (Va − Vb) / R12.",
          "Start by finding the current leaving node A to ground: {Va} / {Ra} amps, then add your link current.",
        ],
        "Total inflow $= V_A / R_a + (V_A - V_B) / R_{12} = {Va}/{Ra} + ({Va} - {Vb})/{R12}\\text{ A}$. Both leaving branches come out of the same junction.",
        "Va / Ra + (Va - Vb) / R12",
        [
          { value: "Va / Ra", message: "That is only the branch to ground. Node A also sends current through the link resistor to node B." },
          { value: "(Va - Vb) / R12", message: "That is only the link current to node B. Include the {Ra} Ω branch to ground as well." },
          { value: "Va / Ra + Va / R12", message: "Using Va / R12 treats node B as grounded instead of sitting at {Vb} V." },
        ],
      ),
    ],
  };
}

function twoNodeLadder(): Problem {
  return {
    id: "two-node-ladder",
    title: "Two-node ladder from KCL",
    intro: "Write KCL at both nodes to form a 2×2 system, solve for $V_1$ and $V_2$, then compute the current between them.",
    generate: (rng) => ({ ...pick(rng, LADDER_SETS) }),
    schematic: (v) => ({
      kind: "two-nodes",
      volts: v.Vs!,
      resistors: [
        { label: "R1", ohms: v.R1! },
        { label: "Ra", ohms: v.Ra! },
        { label: "R2", ohms: v.R2! },
        { label: "Rb", ohms: v.Rb! },
      ],
      note: "Two-node resistor ladder with nodes V1 and V2 over ground",
    }),
    steps: [
      num(
        "v1",
        "Source $V_s = {Vs}$ V feeds node 1 through $R_1 = {R1}$ Ω. Node 1 drops to ground through $R_a = {Ra}$ Ω and connects via $R_2 = {R2}$ Ω to node 2, which drops to ground through $R_b = {Rb}$ Ω. Solve the two KCL equations for $V_1$.",
        "V",
        [
          "The second node only meets node 1 and ground, so its KCL equation links V2 directly to V1 as a simple ratio.",
          "Use KCL at the second node, (V2 − V1)/R2 + V2/Rb = 0, to write V2 in terms of V1, then substitute into KCL at the first node.",
          "Start at the second node: (V2 − V1)/{R2} + V2/{Rb} = 0, and solve for V2 as a fraction of V1.",
        ],
        "From node 2, $V_2 = V_1 \\cdot R_b/(R_2 + R_b)$. Substituting into $(V_1 - {Vs})/{R1} + V_1/{Ra} + (V_1 - V_2)/{R2} = 0$ leaves a single linear equation for $V_1$.",
        "(Vs / R1) * (1/R2 + 1/Rb) / ((1/R1 + 1/Ra + 1/R2) * (1/R2 + 1/Rb) - (1/R2)^2)",
        [
          {
            value: "Vs * Ra / (R1 + Ra)",
            message: "That ignores the second stage (R2 and Rb) completely, as if node 1 didn't feed node 2.",
          },
          {
            value: "Vs * (1 / (1/Ra + 1/R2)) / (R1 + 1 / (1/Ra + 1/R2))",
            message: "That treats node 2 as if it were shorted to ground (V2 = 0), forgetting that Rb holds node 2 above 0 V.",
          },
          {
            value: "Vs",
            message: "Vs is on the battery side of R1. Current through R1 drops voltage before reaching node 1.",
          },
        ],
      ),
      num(
        "v2",
        "Now find the second node voltage $V_2$.",
        "V",
        [
          "Once V1 is known, the second node sits between V1 and ground with no other source attached.",
          "From KCL at the second node, V2 = V1 · Rb / (R2 + Rb).",
          "Write KCL at the second node using your V1: (V2 − V1)/{R2} + V2/{Rb} = 0.",
        ],
        "Node 2's KCL rearranges to $V_2 = V_1 \\cdot {Rb}/({R2} + {Rb})$. Check that $(V_1 - V_2)/{R2}$ equals $V_2/{Rb}$.",
        "(Vs / R1) * (1/R2) / ((1/R1 + 1/Ra + 1/R2) * (1/R2 + 1/Rb) - (1/R2)^2)",
        [
          {
            value: "Vs * Rb / (R2 + Rb)",
            message: "That splits the full source Vs instead of V1. The second stage is fed by node 1, not directly by the battery.",
          },
          {
            value: "(Vs / R1) * (1/R2 + 1/Rb) / ((1/R1 + 1/Ra + 1/R2) * (1/R2 + 1/Rb) - (1/R2)^2)",
            message: "That is V1 again. V2 sits after another drop across R2, so it must be lower than V1.",
          },
          {
            value: "(Vs / R1) * (1/R2 + 1/Rb) / ((1/R1 + 1/Ra + 1/R2) * (1/R2 + 1/Rb) - (1/R2)^2) * R2 / (R2 + Rb)",
            message: "That puts R2 on top of the fraction, giving the drop across R2 rather than the node voltage V2 across Rb.",
          },
        ],
      ),
      num(
        "i12",
        "What current flows from node 1 to node 2 through $R_2 = {R2}$ Ω?",
        "A",
        [
          "With both node voltages in hand, the connecting resistor is a one-step Ohm's law check.",
          "Current from the first node to the second is I = (V1 − V2) / R2, which must also equal V2 / Rb.",
          "Begin by subtracting your V2 from your V1 to get the voltage across the {R2} Ω resistor.",
        ],
        "$I_{1 \\to 2} = (V_1 - V_2)/{R2} = V_2/{Rb}$. Both expressions agree because KCL at node 2 holds.",
        "((Vs / R1) * (1/R2 + 1/Rb) - (Vs / R1) * (1/R2)) / ((1/R1 + 1/Ra + 1/R2) * (1/R2 + 1/Rb) - (1/R2)^2) / R2",
        [
          {
            value: "(Vs / R1) * (1/R2 + 1/Rb) / ((1/R1 + 1/Ra + 1/R2) * (1/R2 + 1/Rb) - (1/R2)^2) / R2",
            message: "Dividing V1 by R2 ignores V2 on the far side of R2. Subtract V2 first.",
          },
          {
            value: "Vs / R2",
            message: "R2 does not see the full battery Vs across it; its two ends sit at V1 and V2.",
          },
          {
            value: "((Vs / R1) * (1/R2) - (Vs / R1) * (1/R2 + 1/Rb)) / ((1/R1 + 1/Ra + 1/R2) * (1/R2 + 1/Rb) - (1/R2)^2) / R2",
            message: "The sign is flipped. Since V1 is higher than V2, current from node 1 to node 2 is positive.",
          },
        ],
      ),
    ],
  };
}

// --- Lesson 2 problems ---

function twoLoopBasic(): Problem {
  return {
    id: "guided-two-loops",
    title: "Guided: two loops sharing a middle resistor",
    intro: "Walk both loops clockwise. Keep Chapter 5's signs: rise across $V_s$, drop across every resistor along the walk.",
    generate: (rng) => ({ ...pick(rng, TWO_LOOP_SETS) }),
    schematic: (v) => ({
      kind: "two-loops",
      volts: v.Vs!,
      resistors: [
        { label: "R1", ohms: v.R1! },
        { label: "Rm", ohms: v.Rm! },
        { label: "R2", ohms: v.R2! },
      ],
      note: "Two clockwise loops sharing middle resistor Rm",
    }),
    steps: [
      num(
        "i1",
        "Left loop: $V_s = {Vs}$ V, $R_1 = {R1}$ Ω, shared $R_m = {Rm}$ Ω. Right loop: shared $R_m = {Rm}$ Ω and $R_2 = {R2}$ Ω. Solve the two clockwise KVL equations for the left loop current $I_1$.",
        "A",
        [
          "Write KVL on both loops first. The right loop has no battery, so it relates I2 directly to I1.",
          "Left loop: (R1 + Rm) I1 − Rm I2 = Vs. Right loop: −Rm I1 + (Rm + R2) I2 = 0.",
          "From the right loop, write {Rm}·I1 = ({Rm} + {R2})·I2 so you can express I2 in terms of I1.",
        ],
        "From loop 2, $I_2 = I_1 \\cdot {Rm}/({Rm} + {R2})$. Substituting into $({R1} + {Rm})I_1 - {Rm} I_2 = {Vs}$ gives $I_1$.",
        "Vs * (Rm + R2) / (R1 * Rm + R1 * R2 + Rm * R2)",
        [
          {
            value: "Vs / (R1 + Rm)",
            message: "That drops the −Rm·I2 term from the left loop, as if the right loop were disconnected.",
          },
          {
            value: "Vs / (R1 + Rm + R2)",
            message: "Adding all three resistors treats them as one series loop. Here Rm and R2 sit in separate branches.",
          },
          {
            value: "Vs * Rm / (R1 * Rm + R1 * R2 + Rm * R2)",
            message: "That is I2, the right loop's current. I1 is larger because it feeds both Rm and R2.",
          },
        ],
      ),
      num(
        "i2",
        "Now find the clockwise current $I_2$ in the right loop.",
        "A",
        [
          "The right loop equation has zero on the right-hand side, so I2 is a clean fraction of I1.",
          "From −Rm·I1 + (Rm + R2)·I2 = 0, isolate I2 = I1 · Rm / (Rm + R2).",
          "Substitute your I1 into −{Rm}·I1 + ({Rm} + {R2})·I2 = 0 and solve for I2.",
        ],
        "$I_2 = I_1 \\cdot {Rm}/({Rm} + {R2})$. Check that loop 1 still balances with your pair $(I_1, I_2)$.",
        "Vs * Rm / (R1 * Rm + R1 * R2 + Rm * R2)",
        [
          {
            value: "Vs / (Rm + R2)",
            message: "The battery Vs is only in the left loop, not in the right loop.",
          },
          {
            value: "Vs * (Rm + R2) / (R1 * Rm + R1 * R2 + Rm * R2)",
            message: "That is I1 again. I2 is the smaller current circulating in the right loop.",
          },
          {
            value: "Vs * R2 / (R1 * Rm + R1 * R2 + Rm * R2)",
            message: "That is the net current through the shared resistor Rm, not the right-loop current I2.",
          },
        ],
      ),
      num(
        "im",
        "What net current flows downward through the shared resistor $R_m$?",
        "A",
        [
          "Look at the two clockwise arrows along the middle branch: one goes down and the other goes up.",
          "Net downward current through Rm is the difference of the two loop currents: Im = I1 − I2.",
          "Take the I1 and I2 you just found and subtract the upward right-loop current from the downward left-loop current.",
        ],
        "Because $I_1$ goes down through $R_m$ and $I_2$ goes up through $R_m$, the net downward current is $I_m = I_1 - I_2$.",
        "Vs * R2 / (R1 * Rm + R1 * R2 + Rm * R2)",
        [
          {
            value: "Vs * (2 * Rm + R2) / (R1 * Rm + R1 * R2 + Rm * R2)",
            message: "Adding I1 + I2 assumes both arrows point down through Rm. Two clockwise loops run opposite ways in the shared branch, so subtract.",
          },
          {
            value: "Vs * (Rm + R2) / (R1 * Rm + R1 * R2 + Rm * R2)",
            message: "That is I1 alone, forgetting that I2 pushes back upward in Rm.",
          },
          {
            value: "Vs * Rm / (R1 * Rm + R1 * R2 + Rm * R2)",
            message: "That is I2 alone, which flows through R2 on the outer right wall, not through Rm.",
          },
        ],
      ),
    ],
  };
}

function twoLoopExtra(): Problem {
  return {
    id: "two-loop-extra",
    title: "Your turn: a second resistor in the right loop",
    intro: "The right loop now carries two outer resistors, $R_2$ and $R_3$, in addition to the shared middle resistor $R_m$.",
    generate: (rng) => ({ ...pick(rng, TWO_LOOP_EXTRA_SETS) }),
    schematic: (v) => ({
      kind: "two-loops",
      volts: v.Vs!,
      resistors: [
        { label: "R1", ohms: v.R1! },
        { label: "Rm", ohms: v.Rm! },
        { label: "R2", ohms: v.R2! },
        { label: "R3", ohms: v.R3! },
      ],
      note: "Two loops sharing Rm, with R2 and R3 both in the right loop",
    }),
    steps: [
      num(
        "i2",
        "Left loop: $V_s = {Vs}$ V, $R_1 = {R1}$ Ω, shared $R_m = {Rm}$ Ω. Right loop: shared $R_m = {Rm}$ Ω, top $R_2 = {R2}$ Ω, and right $R_3 = {R3}$ Ω. Find the clockwise current $I_2$ in the right loop.",
        "A",
        [
          "Walk the entire right loop and count every resistor that I2 passes through.",
          "Right loop KVL is −Rm·I1 + (Rm + R2 + R3)·I2 = 0, paired with (R1 + Rm)·I1 − Rm·I2 = Vs.",
          "Start by summing all three resistances around the right loop: {Rm} + {R2} + {R3}.",
        ],
        "With $R_{\\text{right}} = {Rm} + {R2} + {R3}$, loop 2 gives $I_1 = I_2 \\cdot R_{\\text{right}}/{Rm}$. Substitute into loop 1 to solve for $I_2$.",
        "Vs * Rm / (R1 * Rm + R1 * (R2 + R3) + Rm * (R2 + R3))",
        [
          {
            value: "Vs * Rm / (R1 * Rm + R1 * R2 + Rm * R2)",
            message: "That leaves R3 out of the right loop. Both R2 and R3 drop voltage along loop 2.",
          },
          {
            value: "Vs * (Rm + R2 + R3) / (R1 * Rm + R1 * (R2 + R3) + Rm * (R2 + R3))",
            message: "That is the left-loop current I1. The prompt asks for I2 in the right loop.",
          },
          {
            value: "Vs * (R2 + R3) / (R1 * Rm + R1 * (R2 + R3) + Rm * (R2 + R3))",
            message: "That is the shared-branch current I1 − I2, not the right-loop current I2.",
          },
        ],
      ),
      num(
        "vm",
        "What voltage drops from top to bottom across the shared resistor $R_m$?",
        "V",
        [
          "The voltage across the shared resistor is Rm times its net current, which also equals the total drop across R2 and R3.",
          "Vm = Rm · (I1 − I2), or equivalently Vm = (R2 + R3) · I2.",
          "Begin with the right loop's outer resistance: ({R2} + {R3}) Ω carries I2.",
        ],
        "Across $R_m$, $V_m = R_m(I_1 - I_2) = ({R2} + {R3})I_2$. Both expressions give the same voltage because KVL around loop 2 closes to zero.",
        "Rm * Vs * (R2 + R3) / (R1 * Rm + R1 * (R2 + R3) + Rm * (R2 + R3))",
        [
          {
            value: "Rm * Vs * (Rm + R2 + R3) / (R1 * Rm + R1 * (R2 + R3) + Rm * (R2 + R3))",
            message: "That multiplies Rm by I1 alone. The shared resistor carries I1 − I2, not I1.",
          },
          {
            value: "Vs * Rm / (R1 + Rm)",
            message: "That is the unloaded voltage divider across R1 and Rm, ignoring the right loop completely.",
          },
          {
            value: "R2 * Vs * Rm / (R1 * Rm + R1 * (R2 + R3) + Rm * (R2 + R3))",
            message: "That is only the voltage across R2. The shared resistor spans both R2 and R3 together.",
          },
        ],
      ),
    ],
  };
}

// --- Lesson 3 problems ---

function guidedSubstitution(): Problem {
  return {
    id: "guided-substitution",
    title: "Guided: substitution",
    intro: "A junction equation and a loop equation link two branch currents $I_1$ and $I_2$. Isolate $I_1$ from the first line and substitute into the second.",
    generate: (rng) => ({ ...pick(rng, SUB_SETS) }),
    steps: [
      num(
        "i2",
        "Given $I_1 - I_2 = {d}\\text{ A}$ and ${R1} I_1 + {R2} I_2 = {V}\\text{ V}$, substitute for $I_1$ to solve for $I_2$.",
        "A",
        [
          "The first equation has a coefficient of 1 on I1, so isolating I1 avoids fractions.",
          "Write I1 = I2 + d and replace I1 inside R1·I1 + R2·I2 = V.",
          "Substitute into the second equation: {R1}·(I2 + {d}) + {R2}·I2 = {V}, then distribute {R1}.",
        ],
        "Substituting $I_1 = I_2 + {d}$ gives $({R1} + {R2}) I_2 + {R1}({d}) = {V}$, so $I_2 = ({V} - {R1} \\cdot {d})/({R1} + {R2})$.",
        "(V - R1 * d) / (R1 + R2)",
        [
          {
            value: "(V + R1 * d) / (R1 + R2)",
            message: "Check the sign when isolating I1: I1 − I2 = d means I1 = I2 + d, so R1·d subtracts from V when moved to the right side.",
          },
          {
            value: "V / (R1 + R2)",
            message: "That sets d = 0, as if I1 and I2 were equal. Don't drop the {R1}·{d} term.",
          },
          {
            value: "(V - d) / (R1 + R2)",
            message: "When distributing {R1}·(I2 + {d}), the {R1} multiplies both I2 and {d}, not just I2.",
          },
        ],
      ),
      num(
        "i1",
        "Now find $I_1$, and check that your pair $(I_1, I_2)$ balances both starting equations.",
        "A",
        [
          "Once I2 is a number, the first equation gives I1 directly—then test both numbers in the second equation.",
          "Use I1 = I2 + d, and verify R1·I1 + R2·I2 = V.",
          "Add {d} A to the I2 you just found.",
        ],
        "$I_1 = I_2 + {d}$. Plugging $(I_1, I_2)$ back into ${R1} I_1 + {R2} I_2$ recovers ${V}\\text{ V}$.",
        "(V + R2 * d) / (R1 + R2)",
        [
          {
            value: "(V - R1 * d) / (R1 + R2)",
            message: "That is I2 again. I1 is larger than I2 by {d} A.",
          },
          {
            value: "(V - R1 * d) / (R1 + R2) - d",
            message: "Subtracting {d} flips the relation I1 − I2 = {d}. Add {d} to I2.",
          },
          {
            value: "V / R1",
            message: "Dividing V by R1 ignores the {R2}·I2 drop in the second equation.",
          },
        ],
      ),
    ],
  };
}

function guidedElimination(): Problem {
  return {
    id: "guided-elimination",
    title: "Guided: elimination",
    intro: "Both equations carry nonzero terms for both loop currents. Scale to match one column, add to eliminate it, then back-substitute.",
    generate: (rng) => ({ ...pick(rng, ELIM_SETS) }),
    steps: [
      num(
        "elim-i1",
        "Solve by elimination for $I_1$: ${a1} I_1 - {b} I_2 = {c1}$ and $-{b} I_1 + {a2} I_2 = {c2}$.",
        "A",
        [
          "Eliminate I2 by scaling the two equations so the I2 coefficients are equal in size with opposite signs, then adding.",
          "Multiply the first equation by a2 and the second by b (or divide out any shared factor first), then add to cancel I2.",
          "Start by scaling: multiply the first line by {a2} and the second line by {b} so both I2 terms have size {b}×{a2}.",
        ],
        "Adding ${a2}$ times equation 1 and ${b}$ times equation 2 eliminates $I_2$: $({a1}\\cdot{a2} - {b}^2) I_1 = {a2}\\cdot{c1} + {b}\\cdot{c2}$.",
        "(a2 * c1 + b * c2) / (a1 * a2 - b * b)",
        [
          {
            value: "(a2 * c1 - b * c2) / (a1 * a2 - b * b)",
            message: "Because the I2 terms already have opposite signs (−{b} and +{a2}), you add the scaled equations rather than subtracting them.",
          },
          {
            value: "c1 / a1",
            message: "That solves the first equation as if I2 = 0. The coupling term −{b}·I2 shifts I1.",
          },
          {
            value: "(a2 * c1 + b * c2) / (a1 * a2 + b * b)",
            message: "Watch the sign on the second equation's I1 term: +{b} times (−{b}) is −{b}², so it subtracts from {a1}·{a2}.",
          },
        ],
      ),
      num(
        "elim-i2",
        "Back-substitute your $I_1$ to find $I_2$, then verify your pair in the other equation.",
        "A",
        [
          "Plug your I1 into either starting equation to get a one-variable equation for I2, then check the pair in the equation you didn't use.",
          "From −b·I1 + a2·I2 = c2, isolate I2 = (c2 + b·I1) / a2.",
          "Start from −{b}·I1 + {a2}·I2 = {c2} and add {b}·I1 to both sides.",
        ],
        "From equation 2, ${a2} I_2 = {c2} + {b} I_1$. Check that ${a1} I_1 - {b} I_2 = {c1}$ holds too.",
        "(b * c1 + a1 * c2) / (a1 * a2 - b * b)",
        [
          {
            value: "(a1 * c2 - b * c1) / (a1 * a2 - b * b)",
            message: "Check the sign when moving −{b}·I1 across the equals sign: moving a negative term adds it to {c2}.",
          },
          {
            value: "c2 / a2",
            message: "That ignores the −{b}·I1 term in the second equation.",
          },
          {
            value: "(a2 * c1 + b * c2) / (a1 * a2 - b * b)",
            message: "That is I1 again. Use it to solve for I2.",
          },
        ],
      ),
    ],
  };
}

function checkAndFixPair(): Problem {
  return {
    id: "check-pair",
    title: "Your turn: catch a bad pair with the two-line check",
    intro: "A lab partner hands you a candidate pair $(V_1, V_2)$ that satisfies the second equation. Check the first equation before trusting it, then find the real pair.",
    generate: (rng) => ({ ...pick(rng, CHECK_PAIR_SETS) }),
    steps: [
      num(
        "check-eq1",
        "System: ${a1} V_1 - {b} V_2 = {c1}\\text{ V}$ and $-{b} V_1 + {a2} V_2 = {c2}\\text{ V}$. Test the candidate pair $V_1 = {V1g}\\text{ V}$, $V_2 = {V2g}\\text{ V}$ in the left side of the first equation (${a1} V_1 - {b} V_2$). What value do you get?",
        "V",
        [
          "Evaluate the left side directly with the candidate numbers—don't copy the target on the right side.",
          "Compute a1·V1 − b·V2 using the candidate values.",
          "Start with the first term: multiply {a1} by {V1g}, then subtract {b} times {V2g}.",
        ],
        "Left side $= {a1}({V1g}) - {b}({V2g})$, which does not equal ${c1}\\text{ V}$. Passing the second equation alone wasn't enough.",
        "a1 * V1g - b * V2g",
        [
          {
            value: "c1",
            message: "{c1} V is what the right side demands, not what this candidate pair actually produces on the left side.",
          },
          {
            value: "a1 * V1g + b * V2g",
            message: "The first equation subtracts {b}·V2, rather than adding it.",
          },
          {
            value: "a1 * V2g - b * V1g",
            message: "That swaps V1 and V2. Put {V1g} with {a1} and {V2g} with {b}.",
          },
        ],
      ),
      num(
        "true-v1",
        "The candidate failed the first equation. Solve the system (${a1} V_1 - {b} V_2 = {c1}$, $-{b} V_1 + {a2} V_2 = {c2}$) for the true $V_1$.",
        "V",
        [
          "Eliminate V2 by matching the V2 column across both equations and adding.",
          "Multiply the first equation by a2 and the second by b, then add to leave only V1.",
          "Begin by scaling the first equation by {a2} and the second by {b} so the V2 terms cancel.",
        ],
        "Eliminating $V_2$ gives $({a1}\\cdot{a2} - {b}^2) V_1 = {a2}\\cdot{c1} + {b}\\cdot{c2}$.",
        "(a2 * c1 + b * c2) / (a1 * a2 - b * b)",
        [
          {
            value: "V1g",
            message: "{V1g} V was the faulty candidate that failed the first equation.",
          },
          {
            value: "(a2 * c1 - b * c2) / (a1 * a2 - b * b)",
            message: "The V2 terms already have opposite signs, so add the scaled right-hand sides instead of subtracting.",
          },
          {
            value: "c1 / a1",
            message: "Dividing {c1} by {a1} drops the −{b}·V2 term from the first equation.",
          },
        ],
      ),
      num(
        "true-v2",
        "Now find the true $V_2$ and confirm your pair satisfies both equations.",
        "V",
        [
          "Substitute your true V1 into the simpler equation and solve for V2.",
          "From −b·V1 + a2·V2 = c2, compute V2 = (c2 + b·V1) / a2.",
          "Plug your V1 into −{b}·V1 + {a2}·V2 = {c2} and move the first term to the right.",
        ],
        "From equation 2, $V_2 = ({c2} + {b} V_1)/{a2}$. Check that ${a1} V_1 - {b} V_2 = {c1}$ matches too.",
        "(b * c1 + a1 * c2) / (a1 * a2 - b * b)",
        [
          {
            value: "V2g",
            message: "{V2g} V was part of the candidate pair that failed equation 1.",
          },
          {
            value: "(a1 * c2 - b * c1) / (a1 * a2 - b * b)",
            message: "Watch the sign when moving −{b}·V1 to the right side: it adds to {c2}, rather than subtracting.",
          },
          {
            value: "(a2 * c1 + b * c2) / (a1 * a2 - b * b)",
            message: "That is V1 again. Substitute it back to solve for V2.",
          },
        ],
      ),
    ],
  };
}

// --- Lesson 4 problems ---

function guidedRowOp(): Problem {
  return {
    id: "guided-row-op",
    title: "Guided: one row operation",
    intro: "An augmented matrix records the equations without rewriting $V_1$ and $V_2$. Zero out the bottom-left entry one column at a time.",
    generate: (rng) => ({ ...pick(rng, ROW_OP_SETS) }),
    steps: [
      num(
        "scale",
        "Augmented matrix: Row 1 is $[{a},\\ -{b} \\mid {e}]$ and Row 2 is $[-{c},\\ {d} \\mid {f}]$. To turn the bottom-left entry ($-{c}$) into $0$ using $\\text{Row 2} + m \\cdot \\text{Row 1}$, what multiplier $m$ do you need?",
        "",
        [
          "You want m copies of the top-left entry to cancel the bottom-left entry when you add the rows.",
          "Set the new bottom-left entry equal to zero: Row2_col1 + m · Row1_col1 = 0.",
          "Plug in the first column's numbers: −{c} + m · {a} = 0.",
        ],
        "Solving $-{c} + m({a}) = 0$ gives $m = {c}/{a}$. Adding $m$ times Row 1 puts $0$ in the bottom-left corner.",
        "c / a",
        [
          {
            value: "-c / a",
            message: "A negative multiplier would double the negative bottom-left entry instead of canceling it to zero.",
          },
          {
            value: "a / c",
            message: "That fraction is upside down. Ask how many copies of {a} it takes to cancel −{c}.",
          },
          {
            value: "c - a",
            message: "Row elimination scales by a ratio, not a difference. Solve −{c} + m·{a} = 0 by dividing.",
          },
        ],
      ),
      num(
        "new-d",
        "Apply $\\text{Row 2} + m \\cdot \\text{Row 1}$ to column 2 (top entry $-{b}$, bottom entry ${d}$). What is the updated entry $d'$ in the bottom row, second column?",
        "",
        [
          "A row operation acts on every column in the row, keeping every sign intact.",
          "Compute d' = Row2_col2 + m · Row1_col2.",
          "Start with {d} and add m times (−{b}).",
        ],
        "$d' = {d} + m(-{b})$. Keeping the minus sign on Row 1's second entry is essential.",
        "d - (c / a) * b",
        [
          {
            value: "d + (c / a) * b",
            message: "That dropped the minus sign on −{b} in Row 1. Adding m times (−{b}) subtracts from {d}.",
          },
          {
            value: "d - b",
            message: "Don't forget to multiply −{b} by the multiplier m before adding it to {d}.",
          },
          {
            value: "d",
            message: "Leaving {d} untouched skips column 2. The row operation has to update the whole row.",
          },
        ],
      ),
      num(
        "v2",
        "Now apply the same row operation to the right-hand side ($f' = {f} + m \\cdot {e}$) and solve the updated bottom row $d' V_2 = f'$ for $V_2$.",
        "V",
        [
          "Because the bottom-left entry is now zero, the updated bottom row contains only V2.",
          "First update the right side f' = f + m·e, then divide V2 = f' / d'.",
          "Begin by computing the updated right side: {f} + m · {e}.",
        ],
        "With $f' = {f} + m({e})$ and $d'$ from the previous step, $V_2 = f'/d'$.",
        "(f + (c / a) * e) / (d - (c / a) * b)",
        [
          {
            value: "f / (d - (c / a) * b)",
            message: "That divided the original {f} without updating the right-hand side. The row operation must touch the column after the bar too.",
          },
          {
            value: "(f - (c / a) * e) / (d - (c / a) * b)",
            message: "Check the sign on the right-hand side: the operation is Row 2 + m·Row 1, so add m·{e} to {f}.",
          },
          {
            value: "(f + (c / a) * e) / d",
            message: "That divided by the old {d} instead of the updated entry d' you just computed.",
          },
        ],
      ),
    ],
  };
}

function matrixSolveFinish(): Problem {
  return {
    id: "matrix-finish",
    title: "Your turn: solve a circuit from its matrix",
    intro: "A two-node circuit has already been written as an augmented matrix in $(V_1, V_2)$. Run one row step to get $V_2$, then back-substitute for $V_1$.",
    generate: (rng) => ({ ...pick(rng, MATRIX_SOLVE_SETS) }),
    steps: [
      num(
        "v2",
        "Matrix: Row 1 is $[{a},\\ -{b} \\mid {e}]$ and Row 2 is $[-{c},\\ {d} \\mid {f}]$. Eliminate the bottom-left entry to find $V_2$.",
        "V",
        [
          "Pick the multiplier m that zeros the first column of the bottom row, and apply Row 2 + m·Row 1 across all three columns.",
          "With m = c / a, the updated bottom row gives (d − m·b)·V2 = f + m·e.",
          "Start by finding m so that −{c} + m·{a} = 0, then update the second column and the right-hand side.",
        ],
        "Using $m = {c}/{a}$, the bottom row becomes $[0,\\ d' \\mid f']$ with $d' = {d} - m({b})$ and $f' = {f} + m({e})$, giving $V_2 = f'/d'$.",
        "(f + (c / a) * e) / (d - (c / a) * b)",
        [
          {
            value: "f / (d - (c / a) * b)",
            message: "The right-hand side needs the same + m·{e} update as the rest of the bottom row.",
          },
          {
            value: "(f + (c / a) * e) / (d + (c / a) * b)",
            message: "Row 1's second column is negative (−{b}), so multiplying by m subtracts from {d}.",
          },
          {
            value: "f / d",
            message: "You can only divide {f} by {d} after the bottom-left entry has been zeroed out.",
          },
        ],
      ),
      num(
        "v1",
        "Back-substitute your $V_2$ into Row 1 (${a} V_1 - {b} V_2 = {e}$) to find $V_1$.",
        "V",
        [
          "Row 1 still links V1 and V2, and now V2 is a known number.",
          "Move the −b·V2 term to the right side and divide by a: V1 = (e + b·V2) / a.",
          "Start from {a}·V1 − {b}·V2 = {e} and add {b}·V2 to {e}.",
        ],
        "From Row 1, $V_1 = ({e} + {b} V_2)/{a}$. Check that $-{c} V_1 + {d} V_2 = {f}$ holds as well.",
        "(e + b * ((f + (c / a) * e) / (d - (c / a) * b))) / a",
        [
          {
            value: "(e - b * ((f + (c / a) * e) / (d - (c / a) * b))) / a",
            message: "Row 1 has −{b}·V2 on the left, so moving it to the right adds it to {e} rather than subtracting.",
          },
          {
            value: "e / a",
            message: "Dividing {e} by {a} ignores the −{b}·V2 term in Row 1.",
          },
          {
            value: "(f + (c / a) * e) / (d - (c / a) * b)",
            message: "That is V2 again. Plug it into Row 1 to solve for V1.",
          },
        ],
      ),
    ],
  };
}

// --- Lesson 5 (Boss) problems ---

function bossTwoSourceCharge(): Problem {
  return {
    id: "two-battery-charge",
    title: "Boss part 1: supply, load, and backup cell",
    intro: "A stronger left supply $V_1$ powers the center load $R_m$ and pushes current into a smaller right battery $V_2$. Report both clockwise loop currents and the center node voltage.",
    generate: (rng) => ({ ...pick(rng, BOSS_CHARGE_SETS) }),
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
      note: "Two-battery circuit with left source V1, right source V2, and shared load Rm",
    }),
    steps: [
      num(
        "i1",
        "Left battery $V_1 = {V1}$ V through $R_1 = {R1}$ Ω, shared center load $R_m = {Rm}$ Ω to ground, right battery $V_2 = {V2}$ V through $R_2 = {R2}$ Ω. Find the clockwise left-loop current $I_1$ leaving $V_1$.",
        "A",
        [
          "Write both clockwise loop equations and keep careful track of the sign on the right battery when walking clockwise.",
          "Loop 1: (R1 + Rm)·I1 − Rm·I2 = V1. Loop 2: −Rm·I1 + (Rm + R2)·I2 = −V2.",
          "Plug the resistors into both equations: ({R1} + {Rm})·I1 − {Rm}·I2 = {V1} and −{Rm}·I1 + ({Rm} + {R2})·I2 = −{V2}.",
        ],
        "Solving the 2×2 system gives $I_1 = [V_1(R_m + R_2) - V_2 R_m] / [(R_1 + R_m)(R_m + R_2) - R_m^2]$.",
        "(V1 * (Rm + R2) - V2 * Rm) / ((R1 + Rm) * (Rm + R2) - Rm^2)",
        [
          {
            value: "V1 / (R1 + Rm)",
            message: "That solves the left loop alone, ignoring R2 and the right battery V2.",
          },
          {
            value: "(V1 - V2) / (R1 + R2)",
            message: "That ignores the center load Rm, which provides a path to ground from the shared node.",
          },
          {
            value: "(V1 * (Rm + R2) + V2 * Rm) / ((R1 + Rm) * (Rm + R2) - Rm^2)",
            message: "Check the sign on V2 in the right loop: walking clockwise crosses V2 from + to −, which is a drop (−{V2}), not a rise.",
          },
        ],
      ),
      num(
        "i2",
        "Find the clockwise right-loop current $I_2$ (flowing right through $R_2$ into the $+$ terminal of $V_2$).",
        "A",
        [
          "Substitute your I1 back into either loop equation—and check that your pair satisfies the other loop too.",
          "From Loop 2, (Rm + R2)·I2 = Rm·I1 − V2.",
          "Start from −{Rm}·I1 + ({Rm} + {R2})·I2 = −{V2} and move −{Rm}·I1 to the right side.",
        ],
        "From loop 2, $I_2 = ({Rm} I_1 - {V2})/({Rm} + {R2})$. Both $I_1$ and $I_2$ are positive clockwise here.",
        "(V1 * Rm - V2 * (R1 + Rm)) / ((R1 + Rm) * (Rm + R2) - Rm^2)",
        [
          {
            value: "V2 / (Rm + R2)",
            message: "That ignores the left source V1 pushing the center node above V2.",
          },
          {
            value: "(V1 * Rm + V2 * (R1 + Rm)) / ((R1 + Rm) * (Rm + R2) - Rm^2)",
            message: "That comes from writing +V2 instead of −V2 in clockwise Loop 2.",
          },
          {
            value: "(V1 * (Rm + R2) - V2 * Rm) / ((R1 + Rm) * (Rm + R2) - Rm^2)",
            message: "That is I1 again. Use Loop 2 to solve for the right-loop current I2.",
          },
        ],
      ),
      num(
        "vn",
        "What is the node voltage $V_n$ at the top of the shared resistor $R_m$?",
        "V",
        [
          "The shared resistor sits directly between node Vn and ground, carrying the difference of the two loop currents.",
          "Vn = Rm · (I1 − I2), which must also match V1 − R1·I1 and V2 + R2·I2.",
          "Begin by finding the net downward current through Rm: subtract I2 from I1.",
        ],
        "$V_n = R_m(I_1 - I_2) = V_1 - R_1 I_1$. Checking $V_n = V_2 + R_2 I_2$ confirms all three answers agree.",
        "(V1 / R1 + V2 / R2) / (1 / R1 + 1 / Rm + 1 / R2)",
        [
          {
            value: "(V1 + V2) / 2",
            message: "The midpoint of V1 and V2 ignores the center resistor Rm pulling the node toward ground.",
          },
          {
            value: "Rm * (V1 * (Rm + R2) - V2 * Rm) / ((R1 + Rm) * (Rm + R2) - Rm^2)",
            message: "Multiplying Rm by I1 alone forgets that I2 flows upward through Rm.",
          },
          {
            value: "V1 * Rm / (R1 + Rm)",
            message: "That is the divider voltage with the right source disconnected. Both batteries affect Vn.",
          },
        ],
      ),
    ],
  };
}

function bossTwoSourceSharedLoad(): Problem {
  return {
    id: "two-battery-shared-load",
    title: "Boss part 2: both batteries feeding one load",
    intro: "Now the center load $R_m$ is heavier, so *both* batteries supply current into the node. Find the node voltage first, then the current leaving each battery.",
    generate: (rng) => ({ ...pick(rng, BOSS_SHARED_LOAD_SETS) }),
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
      note: "Two batteries both supplying current into shared center load Rm",
    }),
    steps: [
      num(
        "vn",
        "Left battery $V_1 = {V1}$ V through $R_1 = {R1}$ Ω, right battery $V_2 = {V2}$ V through $R_2 = {R2}$ Ω, center load $R_m = {Rm}$ Ω to ground. Find the center node voltage $V_n$.",
        "V",
        [
          "Write KCL at the shared node: all three branches meet there and their leaving currents sum to zero.",
          "(Vn − V1)/R1 + Vn/Rm + (Vn − V2)/R2 = 0.",
          "Substitute the circuit values: (Vn − {V1})/{R1} + Vn/{Rm} + (Vn − {V2})/{R2} = 0, then group the Vn terms.",
        ],
        "Grouping $V_n$ gives $V_n(1/{R1} + 1/{Rm} + 1/{R2}) = {V1}/{R1} + {V2}/{R2}$, which solves directly for $V_n$.",
        "(V1 / R1 + V2 / R2) / (1 / R1 + 1 / Rm + 1 / R2)",
        [
          {
            value: "(V1 + V2) / 2",
            message: "Averaging the two batteries forgets the center load Rm draining current to ground.",
          },
          {
            value: "V1 * Rm / (R1 + Rm)",
            message: "That ignores the right battery V2 helping hold up the center node.",
          },
          {
            value: "(V1 / R1 - V2 / R2) / (1 / R1 + 1 / Rm + 1 / R2)",
            message: "Both batteries have their positive terminal on top, so V1/R1 and V2/R2 add rather than subtract.",
          },
        ],
      ),
      num(
        "i1",
        "Using $V_n$, what current $I_1$ leaves the left battery $V_1$ (moving right through $R_1 = {R1}$ Ω into the center node)?",
        "A",
        [
          "With Vn known, the left branch is a single resistor between V1 and Vn.",
          "I1 = (V1 − Vn) / R1.",
          "Start by subtracting Vn from {V1} V to get the voltage across {R1} Ω.",
        ],
        "$I_1 = ({V1} - V_n)/{R1}$. Because $V_1 > V_n$, current flows rightward out of the left battery.",
        "(V1 - (V1 / R1 + V2 / R2) / (1 / R1 + 1 / Rm + 1 / R2)) / R1",
        [
          {
            value: "V1 / R1",
            message: "Dividing V1 by R1 assumes the center node is at 0 V. Subtract Vn first.",
          },
          {
            value: "((V1 / R1 + V2 / R2) / (1 / R1 + 1 / Rm + 1 / R2)) / R1",
            message: "That is Vn / R1, using the node voltage instead of the drop V1 − Vn across R1.",
          },
          {
            value: "V1 / (R1 + Rm)",
            message: "That ignores the right battery raising Vn.",
          },
        ],
      ),
      num(
        "i2",
        "What current $I_2$ leaves the right battery $V_2$ (moving left through $R_2 = {R2}$ Ω into the center node)?",
        "A",
        [
          "Both batteries sit above Vn here, so the right battery also pushes current inward across R2.",
          "I2 = (V2 − Vn) / R2, and by KCL I1 + I2 must equal Vn / Rm.",
          "Start by subtracting Vn from {V2} V to find the voltage across {R2} Ω.",
        ],
        "$I_2 = ({V2} - V_n)/{R2}$. Check KCL at the node: $I_1 + I_2 = V_n/{Rm}$.",
        "(V2 - (V1 / R1 + V2 / R2) / (1 / R1 + 1 / Rm + 1 / R2)) / R2",
        [
          {
            value: "V2 / R2",
            message: "Dividing V2 by R2 treats the center node as 0 V. Subtract Vn from V2 first.",
          },
          {
            value: "(V1 - (V1 / R1 + V2 / R2) / (1 / R1 + 1 / Rm + 1 / R2)) / R1",
            message: "That is the left battery's current I1. Compute the right branch using V2 and R2.",
          },
          {
            value: "((V1 / R1 + V2 / R2) / (1 / R1 + 1 / Rm + 1 / R2)) / Rm",
            message: "That is the total load current through Rm (which equals I1 + I2), not the right battery's share alone.",
          },
        ],
      ),
    ],
  };
}
