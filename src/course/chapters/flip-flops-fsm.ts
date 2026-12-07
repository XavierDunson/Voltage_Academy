import type { Rng } from "../../lib/rng";
import type { Chapter, ChoiceStep, NumStep, Problem } from "../types";

export const FLIP_FLOPS_FOOTER =
  "Voltage Academy is a practice companion to your college coursework, not a replacement for it.";

/** Extra XP when the boss lesson is cleared without opening the solution on every step. */
export const FLIP_FLOPS_BOSS_BONUS = 48;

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

// --- Curated parameter sets (every set verified for clean numbers and zero mistake collisions) ---

export const SR_LATCH_SETS = [
  { tNor: 4 },
  { tNor: 5 },
  { tNor: 6 },
  { tNor: 8 },
  { tNor: 10 },
  { tNor: 12 },
] as const;

export const D_LATCH_SETS = [
  { tAnd: 2, tNor: 3 },
  { tAnd: 3, tNor: 4 },
  { tAnd: 4, tNor: 5 },
  { tAnd: 2, tNor: 5 },
  { tAnd: 3, tNor: 6 },
  { tAnd: 5, tNor: 4 },
] as const;

export const DFF_TIMING_SETS = [
  { tcq: 2, tcomb: 14, tsu: 4, thold: 1 },
  { tcq: 3, tcomb: 12, tsu: 5, thold: 2 },
  { tcq: 2, tcomb: 18, tsu: 5, thold: 1 },
  { tcq: 4, tcomb: 20, tsu: 6, thold: 2 },
  { tcq: 3, tcomb: 9, tsu: 4, thold: 1 },
  { tcq: 5, tcomb: 29, tsu: 6, thold: 2 },
] as const;

export const SLACK_TIMING_SETS = [
  { tcq: 2, tcomb: 10, tsu: 3, thold: 1, fClkMHz: 40, tclkNs: 25 },
  { tcq: 3, tcomb: 13, tsu: 4, thold: 2, fClkMHz: 20, tclkNs: 50 },
  { tcq: 2, tcomb: 15, tsu: 3, thold: 1, fClkMHz: 40, tclkNs: 25 },
  { tcq: 4, tcomb: 21, tsu: 5, thold: 2, fClkMHz: 20, tclkNs: 50 },
  { tcq: 3, tcomb: 17, tsu: 5, thold: 1, fClkMHz: 25, tclkNs: 40 },
] as const;

export const DIVIDER_SETS = [
  { fClkMHz: 16, nFF: 3 },
  { fClkMHz: 32, nFF: 5 },
  { fClkMHz: 48, nFF: 5 },
  { fClkMHz: 64, nFF: 6 },
  { fClkMHz: 24, nFF: 3 },
  { fClkMHz: 8, nFF: 3 },
] as const;

export const MOD_COUNTER_SETS = [
  { modN: 5, needFF: 3, fClkKHz: 100 },
  { modN: 6, needFF: 3, fClkKHz: 120 },
  { modN: 10, needFF: 4, fClkKHz: 100 },
  { modN: 12, needFF: 4, fClkKHz: 120 },
  { modN: 12, needFF: 4, fClkKHz: 240 },
  { modN: 6, needFF: 3, fClkKHz: 300 },
] as const;

export const FSM_STATE_COUNT_SETS = [
  { totalStates: 5, needFF: 3 },
  { totalStates: 6, needFF: 3 },
  { totalStates: 7, needFF: 3 },
  { totalStates: 9, needFF: 4 },
  { totalStates: 10, needFF: 4 },
  { totalStates: 12, needFF: 4 },
] as const;

export const UNUSED_STATE_SETS = [
  { usedStates: 6, minBits: 3, cycleLen: 6, tickHz: 0.5 },
  { usedStates: 7, minBits: 3, cycleLen: 4, tickHz: 0.5 },
  { usedStates: 9, minBits: 4, cycleLen: 4, tickHz: 0.25 },
  { usedStates: 10, minBits: 4, cycleLen: 8, tickHz: 0.5 },
  { usedStates: 11, minBits: 4, cycleLen: 6, tickHz: 0.25 },
  { usedStates: 13, minBits: 4, cycleLen: 10, tickHz: 0.5 },
] as const;

export const BOSS_CROSSWALK_SETS = [
  { numStates: 6, needFF: 3, tcq: 2, tcomb: 14, tsu: 4, thold: 1 },
  { numStates: 5, needFF: 3, tcq: 3, tcomb: 17, tsu: 5, thold: 2 },
  { numStates: 10, needFF: 4, tcq: 2, tcomb: 10, tsu: 4, thold: 1 },
  { numStates: 12, needFF: 4, tcq: 4, tcomb: 20, tsu: 6, thold: 2 },
  { numStates: 7, needFF: 3, tcq: 3, tcomb: 13, tsu: 4, thold: 1 },
  { numStates: 9, needFF: 4, tcq: 5, tcomb: 28, tsu: 7, thold: 2 },
] as const;

/**
 * Chapter 15: Flip-flops and state machines.
 * Cross-coupled SR/D latches, rising-edge D flip-flops and timing limits,
 * T/JK flip-flops and synchronous mod-N counters, Moore/Mealy FSMs with FsmLab,
 * and a campus crosswalk controller boss.
 */
export const flipFlopsFsmChapter: Chapter = {
  id: "flip-flops-fsm",
  number: 15,
  title: "Flip-flops and state machines",
  blurb: "Gates wired into feedback loops remember bits. Clock edges tame the feedback into registers, counters, and state machines.",
  college: "Digital logic, sequential circuits: latches, flip-flops, counters, and finite-state machines.",
  topics: ["SR and D latches", "Edge-triggered DFF timing", "T/JK counters", "Moore and Mealy FSMs"],
  art: "ff-fsm",
  badge: "State Keeper",
  lessons: [
    {
      id: "latches-memory",
      title: "From gates to memory: SR and D latches",
      minutes: 14,
      summary: "Cross-coupled NOR gates hold one bit after inputs drop, and a gated D latch eliminates the forbidden state.",
      kind: "play",
      blocks: [
        { type: "art", art: "ff-latches" },
        {
          type: "p",
          text: "A combinational gate forgets the past the instant its inputs move. To store even one bit, wire two NOR gates in a feedback loop so each gate's output feeds the other's input. That gives an active-high SR latch with complementary outputs $Q$ and $\\overline{Q}$.",
        },
        {
          type: "p",
          text: "When $S = 1, R = 0$, the bottom NOR gate is forced to $0$, releasing the top gate so $Q = 1$ (Set). When $S = 0, R = 1$, the top gate goes to $0$ (Reset). Dropping both inputs back to $S = 0, R = 0$ leaves the loop holding whichever bit was already stored. Driving $S = 1, R = 1$ at once is forbidden: both NOR outputs collapse to $0$, breaking $Q \\neq \\overline{Q}$ and creating a race if both drop together.",
        },
        {
          type: "math",
          tex: "Q^+ = S + \\overline{R}\\,Q \\quad (S\\cdot R = 0), \\qquad \\text{Gated D latch: } Q^+ = EN\\cdot D + \\overline{EN}\\cdot Q",
        },
        {
          type: "p",
          text: "A gated D latch solves the forbidden input by placing two enable AND gates in front of the SR core, feeding $D$ to $S$ and $\\overline{D}$ to $R$. Now $S$ and $R$ can never both equal $1$. When $EN = 1$, the latch is transparent ($Q^+ = D$). When $EN = 0$, both AND gates output $0$ and the latch freezes its stored bit.",
        },
        {
          type: "callout",
          title: "Why latches aren't enough on their own",
          text: "While EN = 1, any bounce or glitch on D flows straight through to Q. Multi-stage clocked hardware needs a stricter boundary that samples D only at one instant.",
        },
        {
          type: "callout",
          title: "Before you start",
          text: FLIP_FLOPS_FOOTER,
        },
      ],
      problems: [srLatchProblem(), dLatchProblem()],
    },
    {
      id: "edge-triggered-dff",
      title: "Edge-triggered D flip-flops and timing",
      minutes: 16,
      summary: "Sample D only at the rising clock edge, then verify setup margin, hold margin, and maximum clock frequency.",
      kind: "play",
      blocks: [
        { type: "art", art: "ff-edge" },
        {
          type: "p",
          text: "Put two D latches in series driven by opposite phases of the clock—the leader open when $CLK = 0$ and the follower open when $CLK = 1$—and you build a rising-edge D flip-flop. Between clock edges, $Q$ stays locked no matter how wildly $D$ bounces.",
        },
        {
          type: "callout",
          title: "Math pit stop: setup time, hold time, and clock speed",
          text: "Real silicon gates take time to switch. Data at $D$ must sit steady for a setup time $t_{su}$ before the rising edge and stay steady for a hold time $t_h$ after it. After the clock ticks, the launch flip-flop takes $t_{CQ}$ to update $Q$, and combinational logic between registers takes $t_{\\text{comb}}$. For the next rising edge to capture clean data, the clock period $T$ must cover the full forward path plus setup:",
        },
        {
          type: "math",
          tex: "T_{\\min} = t_{CQ} + t_{\\text{comb}} + t_{su}, \\qquad f_{\\max} = \\frac{1}{T_{\\min}}",
        },
        {
          type: "p",
          text: "Worked check: if $t_{CQ} = 2\\text{ ns}$, $t_{\\text{comb}} = 14\\text{ ns}$, $t_{su} = 4\\text{ ns}$, and $t_h = 1\\text{ ns}$, then $T_{\\min} = 2 + 14 + 4 = 20\\text{ ns} = 20 \\times 10^{-9}\\text{ s}$, so $f_{\\max} = 1 / (20 \\times 10^{-9}\\text{ s}) = 50\\text{ MHz}$. Notice $t_h$ does not enter $T_{\\min}$: hold time checks the same clock edge ($t_{CQ,\\min} + t_{\\text{comb},\\min} \\ge t_h$), whereas setup limits the next edge.",
        },
      ],
      problems: [dffCaptureProblem(), slackTimingProblem()],
    },
    {
      id: "t-jk-counters",
      title: "T, JK flip-flops, and synchronous counters",
      minutes: 15,
      summary: "Toggle on command, divide frequencies by 2^n, and size a mod-N counter with ceil(log2(N)).",
      kind: "play",
      blocks: [
        { type: "art", art: "ff-counters" },
        {
          type: "p",
          text: "Feed a D flip-flop's inverted output $\\overline{Q}$ back to $D$ through an XOR gate and you get a T (toggle) flip-flop: when $T = 0$ it holds $Q$, and when $T = 1$ every rising edge flips $Q \\to \\overline{Q}$. Because $Q$ takes two clock ticks to finish one full cycle ($0 \\to 1 \\to 0$), a toggle stage divides the clock frequency exactly by $2$.",
        },
        {
          type: "p",
          text: "The JK flip-flop combines SR and toggle behavior in one part: $(J,K) = (0,0)$ holds, $(0,1)$ resets to $0$, $(1,0)$ sets to $1$, and $(1,1)$ toggles $Q \\to \\overline{Q}$—eliminating the forbidden input entirely.",
        },
        {
          type: "callout",
          title: "Math pit stop: binary logs for mod-N counters",
          text: "Chain $n$ flip-flops into a synchronous counter and you get $2^n$ binary states ($0$ through $2^n - 1$), dividing the input clock by $2^n$ at the most significant bit. To count through $N$ states (say $0\\dots N-1$ in a mod-$N$ counter), pick the smallest integer $n$ with $2^n \\ge N$:",
        },
        {
          type: "math",
          tex: "n = \\lceil \\log_2(N) \\rceil, \\qquad f_{\\text{out, binary}} = \\frac{f_{\\text{clk}}}{2^n}, \\qquad f_{\\text{out, mod-}N} = \\frac{f_{\\text{clk}}}{N}",
        },
        {
          type: "p",
          text: "For example, a mod-$6$ counter needs $\\lceil \\log_2(6) \\rceil = 3$ flip-flops ($2^2 = 4$ is too small, while $2^3 = 8$ covers $0\\dots 5$ with two unused patterns left over).",
        },
      ],
      problems: [jkDividerProblem(), modCounterProblem()],
    },
    {
      id: "fsm-design",
      title: "Finite-state machines: Moore and Mealy",
      minutes: 16,
      summary: "Build state diagrams, compare Moore vs Mealy outputs, and step a live crosswalk controller.",
      kind: "play",
      tool: "fsm",
      blocks: [
        { type: "art", art: "ff-fsm" },
        {
          type: "p",
          text: "Counters walk a fixed sequence. A finite-state machine (FSM) lets external inputs steer what happens next. Every synchronous FSM has three pieces: a state register of flip-flops holding the current binary code $(Q_1, Q_0)$, next-state logic computing $(Q_1^+, Q_0^+)$ from $(Q_1, Q_0)$ and inputs $X$, and output logic.",
        },
        {
          type: "p",
          text: "In a Moore machine, outputs depend only on the stored state—so outputs never glitch when an input changes mid-cycle. In a Mealy machine, outputs depend on both the current state and live input $X$, reacting immediately within the cycle.",
        },
        {
          type: "math",
          tex: "Q_1^+ = Q_1 \\oplus Q_0, \\qquad Q_0^+ = \\overline{Q_0}\\,(\\overline{Q_1} + \\overline{X})",
        },
        {
          type: "p",
          text: "Explore the four-state Campus Crosswalk Moore FSM below: 00 (NS_GREEN), 01 (NS_YELLOW), 10 (EW_GREEN, where Walk = 1), and 11 (EW_YELLOW). In Auto Cycle ($X = 0$), each rising clock edge steps cleanly $00 \\to 01 \\to 10 \\to 11 \\to 00$. Switching to Walk Request ($X = 1$) holds 10 (EW_GREEN) active until the request clears.",
        },
      ],
      problems: [mooreMealyProblem(), nextStateProblem()],
    },
    {
      id: "boss-traffic-fsm",
      title: "Boss: the campus crosswalk controller",
      minutes: 18,
      summary: "Size the state register, encode the next state, decode Moore outputs, and verify the max safe clock frequency.",
      kind: "play",
      boss: true,
      blocks: [
        { type: "art", art: "ff-boss" },
        {
          type: "p",
          text: "Hardware sign-off before the crosswalk controller hits the board: size the state register for an expanded intersection schedule, trace one rising clock edge through the next-state equations and Moore output decoder, and prove the combinational path meets the clock speed limit.",
        },
        {
          type: "math",
          tex: "n = \\lceil \\log_2(N_{\\text{states}}) \\rceil, \\qquad Q_1^+ = Q_1 \\oplus Q_0, \\qquad Q_0^+ = \\overline{Q_0}(\\overline{Q_1} + \\overline{X}), \\qquad f_{\\max} = \\frac{1}{t_{CQ} + t_{\\text{comb}} + t_{su}}",
        },
        {
          type: "callout",
          title: "Badge",
          text: "Clearing this sign-off completes Chapter 15, pays the boss bonus on top of step XP (when at least one boss step is earned without revealing the solution), and unlocks the State Keeper badge.",
        },
      ],
      problems: [bossCrosswalkProblem()],
    },
  ],
};

// --- Lesson 1 problems ---

function srLatchProblem(): Problem {
  return {
    id: "sr-latch-trace",
    title: "Guided: tracing an SR NOR latch",
    intro: "Track stored outputs and gate delays through a cross-coupled NOR SR latch.",
    generate: (rng) => ({ ...pick(rng, SR_LATCH_SETS) }),
    steps: [
      choice(
        "hold-after-set",
        "An active-high NOR SR latch starts at $Q = 0, \\overline{Q} = 1$. You pulse $S = 1, R = 0$, and then drop both inputs back to $S = 0, R = 0$. What are $(Q, \\overline{Q})$ afterward?",
        [
          { id: "set-hold", label: "Q = 1, Q-bar = 0 (Set latched, then held)" },
          { id: "return-zero", label: "Q = 0, Q-bar = 1 (snaps back when S drops)" },
          { id: "both-zero", label: "Q = 0, Q-bar = 0 (both outputs drop to idle)" },
          { id: "both-one", label: "Q = 1, Q-bar = 1 (both NOR gates stay HIGH)" },
        ],
        "set-hold",
        [
          "Feedback keeps the stored bit alive even after S returns to LOW.",
          "S = 1, R = 0 drives the latch into Set; S = 0, R = 0 enters Hold.",
          "Hold keeps the value that was just latched rather than clearing back to zero.",
        ],
        "Pulsing $S = 1, R = 0$ sets $Q = 1, \\overline{Q} = 0$. Returning to $S = 0, R = 0$ puts the latch in Hold, preserving $(1, 0)$.",
        {
          "return-zero": "That would be combinational logic without feedback. Cross-coupled NOR gates remember Q = 1 after S returns to 0.",
          "both-zero": "Both outputs collapse to 0 only during the forbidden S = 1, R = 1 input, not during Hold.",
          "both-one": "In cross-coupled NOR gates, Q = 1 forces the bottom NOR gate output Q-bar to 0, so both cannot stay HIGH.",
        },
      ),
      choice(
        "forbidden-state",
        "Now both inputs are asserted at the exact same time ($S = 1, R = 1$). What happens to the NOR latch outputs?",
        [
          { id: "forbid", label: "Forbidden: both Q and Q-bar are forced LOW (0)" },
          { id: "toggle", label: "Toggle: Q flips on every pulse" },
          { id: "hold", label: "Hold: Q stays unchanged" },
          { id: "set", label: "Set: Q = 1 and Q-bar = 0 because S overrides R" },
        ],
        "forbid",
        [
          "In a NOR gate, any HIGH input forces that gate's output LOW regardless of the feedback wire.",
          "With both S = 1 and R = 1, neither output can be HIGH, breaking Q-bar = NOT Q.",
          "Look at what happens when each NOR gate has a HIGH external input at the same time.",
        ],
        "With $S = 1$ and $R = 1$, both NOR gates see a $1$ input and output $0$, forcing $Q = \\overline{Q} = 0$—breaking complementarity and causing a race if both drop together.",
        {
          toggle: "NOR SR latches have no clock edge or toggle rule—that takes a JK or T flip-flop.",
          hold: "Hold occurs only when S = 0 and R = 0.",
          set: "Neither input has built-in priority in a symmetric NOR latch; both outputs collapse LOW together.",
        },
      ),
      num(
        "set-delay",
        "Each NOR gate in the latch has propagation delay ${tNor}$ ns. Starting from $Q = 0, \\overline{Q} = 1$, input $S$ rises to $1$ (with $R = 0$). How many seconds does it take for $Q$ to rise to $1$?",
        "s",
        [
          "Trace the signal from S through the bottom NOR gate to Q-bar, and then onward to Q.",
          "S first switches the bottom NOR gate, then the top NOR gate updates Q, adding two gate delays.",
          "Multiply {tNor} ns by two and express the result in seconds (each nanosecond is a billionth of a second).",
        ],
        "First $\\overline{Q} = \\mathrm{NOR}(S, Q)$ drops after ${tNor}\\text{ ns}$; then $Q = \\mathrm{NOR}(R, \\overline{Q})$ rises ${tNor}\\text{ ns}$ later, taking $2\\,{tNor}\\text{ ns}$.",
        "2 * tNor * 1e-9",
        [
          {
            value: "tNor * 1e-9",
            message: "One gate delay only flips Q-bar. Because S enters the bottom NOR gate first, Q does not respond until the second NOR gate also switches.",
          },
          {
            value: "3 * tNor * 1e-9",
            message: "Only two NOR gates lie on the path from S to Q (bottom gate to Q-bar, then top gate to Q).",
          },
          {
            value: "2 * tNor",
            message: "Watch the unit: {tNor} is in nanoseconds (10^-9 s). Convert nanoseconds to seconds (or type ns).",
          },
        ],
      ),
    ],
  };
}

function dLatchProblem(): Problem {
  return {
    id: "d-latch-enable",
    title: "Your turn: gated D latch transparency and path delay",
    intro: "A gated D latch uses two input AND gates ($S = D \\cdot EN$, $R = \\overline{D} \\cdot EN$) feeding a cross-coupled NOR core.",
    generate: (rng) => ({ ...pick(rng, D_LATCH_SETS) }),
    steps: [
      choice(
        "en-low",
        "The latch holds $Q = 1$ while $EN = 0$. If $D$ drops from $1$ to $0$ and stays there while $EN$ remains $0$, what is $Q$?",
        [
          { id: "latched", label: "Q stays 1 because EN = 0 blocks both input AND gates" },
          { id: "follows", label: "Q drops to 0 immediately when D changes" },
          { id: "invalid", label: "Both Q and Q-bar drop to 0" },
          { id: "osc", label: "Q oscillates between 0 and 1" },
        ],
        "latched",
        [
          "Check what EN = 0 forces the two input AND gates to send into S and R.",
          "When EN = 0, S = 0 and R = 0 regardless of D, so the SR core holds.",
          "Because the enable gate is shut, changes on D cannot reach the cross-coupled NOR pair.",
        ],
        "With $EN = 0$, both enable AND gates output $0$, keeping $S = R = 0$ so the core holds $Q = 1$.",
        {
          follows: "A D latch is transparent only when EN = 1. When EN = 0, it ignores D and keeps its stored bit.",
          invalid: "The D latch's complementary input wires prevent S = R = 1, and when EN = 0 both S and R are 0.",
          osc: "With S = R = 0, cross-coupled NOR feedback is completely stable.",
        },
      ),
      num(
        "d-to-q",
        "Now $EN = 1$ (transparent) while $Q = 0$, and $D$ rises $0 \\to 1$. Each input AND gate has delay ${tAnd}$ ns and each NOR gate has delay ${tNor}$ ns. What is the propagation delay from $D$ rising to $Q$ rising?",
        "s",
        [
          "Follow D through the top enable AND gate into the cross-coupled NOR pair.",
          "The rising transition passes through one AND gate to S, then two NOR gates to finish updating Q.",
          "Add {tAnd} ns plus twice {tNor} ns, and convert nanoseconds to seconds.",
        ],
        "Total delay along $D \\to S \\to \\overline{Q} \\to Q$ is $t_{\\mathrm{AND}} + 2\\,t_{\\mathrm{NOR}} = ({tAnd} + 2\\cdot {tNor})\\text{ ns}$.",
        "(tAnd + 2 * tNor) * 1e-9",
        [
          {
            value: "(tAnd + tNor) * 1e-9",
            message: "That stops at Q-bar. Q only updates after Q-bar propagates through the second NOR gate too.",
          },
          {
            value: "(2 * tNor) * 1e-9",
            message: "Include the input enable AND gate delay ({tAnd} ns) ahead of the NOR latch.",
          },
          {
            value: "(tAnd + 3 * tNor) * 1e-9",
            message: "Only two NOR gates sit in the cross-coupled path from S to Q, not three.",
          },
        ],
      ),
    ],
  };
}

// --- Lesson 2 problems ---

function dffCaptureProblem(): Problem {
  return {
    id: "dff-capture",
    title: "Guided: edge capture, minimum period, and max frequency",
    intro: "Two rising-edge D flip-flops pass data through a combinational logic block between clock ticks.",
    generate: (rng) => ({ ...pick(rng, DFF_TIMING_SETS) }),
    steps: [
      choice(
        "edge-sample",
        "A rising-edge D flip-flop initially stores $Q = 0$. Between clock ticks, $D$ spikes to $1$ and settles back down to $0$ before the rising clock edge arrives. What is $Q$ right after the rising clock edge?",
        [
          { id: "stays-zero", label: "Q stays 0 (only D at the rising edge is sampled)" },
          { id: "catches-one", label: "Q becomes 1 (it remembered the earlier pulse)" },
          { id: "toggles", label: "Q toggles to 1 on every rising clock edge" },
          { id: "metastable", label: "Q becomes undefined whenever D moves mid-cycle" },
        ],
        "stays-zero",
        [
          "An edge-triggered flip-flop is not transparent between clock edges.",
          "Only the value of D around the rising clock edge (0 -> 1) gets latched into Q.",
          "Since D settled back to LOW well before the rising edge arrived, that earlier spike is ignored.",
        ],
        "A rising-edge D flip-flop samples $D$ strictly at the rising clock edge. Because $D = 0$ at that instant, $Q$ remains $0$.",
        {
          "catches-one": "That describes a level-sensitive latch while EN = 1, or a peak detector—not a rising-edge flip-flop.",
          toggles: "A D flip-flop copies D at the clock edge rather than toggling unconditionally.",
          metastable: "Moving between clock edges is normal; metastability happens only if D changes inside the setup/hold window around the edge.",
        },
      ),
      num(
        "tmin",
        "Between two D flip-flops, clock-to-Q delay is $t_{CQ} = {tcq}$ ns, combinational delay is $t_{\\text{comb}} = {tcomb}$ ns, setup time is $t_{su} = {tsu}$ ns, and hold time is $t_h = {thold}$ ns. What is the minimum safe clock period $T_{\\min}$?",
        "s",
        [
          "Sum the delays from one rising clock edge until the next rising edge can safely sample the result.",
          "T_min = t_CQ + t_comb + t_su. Hold time checks the same edge and stays out of T_min.",
          "Add {tcq} ns + {tcomb} ns + {tsu} ns and express the sum in seconds.",
        ],
        "$T_{\\min} = t_{CQ} + t_{\\text{comb}} + t_{su} = ({tcq} + {tcomb} + {tsu})\\text{ ns}$.",
        "(tcq + tcomb + tsu) * 1e-9",
        [
          {
            value: "(tcq + tcomb) * 1e-9",
            message: "You left out the capture flip-flop's setup time t_su before the next clock edge.",
          },
          {
            value: "(tcq + tcomb + tsu + thold) * 1e-9",
            message: "Hold time t_h checks the same clock edge, not the next cycle. Leave t_h out of T_min.",
          },
          {
            value: "(tcomb + tsu) * 1e-9",
            message: "Include the launching flip-flop's clock-to-Q delay t_CQ at the start of the path.",
          },
        ],
      ),
      num(
        "fmax",
        "Using your minimum safe period $T_{\\min}$, what is the maximum safe clock frequency $f_{\\max}$?",
        "Hz",
        [
          "Frequency is the reciprocal of the shortest safe clock period.",
          "f_max = 1 / T_min, with T_min in seconds.",
          "Take the reciprocal of your T_min in seconds from the previous step.",
        ],
        "$f_{\\max} = 1 / T_{\\min} = 1 / (({tcq} + {tcomb} + {tsu}) \\times 10^{-9})\\text{ Hz}$.",
        "1e9 / (tcq + tcomb + tsu)",
        [
          {
            value: "1e9 / (tcq + tcomb)",
            message: "Include setup time t_su inside T_min before inverting to find f_max.",
          },
          {
            value: "1e9 / (tcq + tcomb + tsu + thold)",
            message: "Hold time t_h does not limit maximum clock frequency—only t_CQ + t_comb + t_su sets T_min.",
          },
          {
            value: "(tcq + tcomb + tsu) * 1e-9",
            message: "That is the minimum clock period in seconds. Invert it (1 / T_min) to get hertz.",
          },
        ],
      ),
    ],
  };
}

function slackTimingProblem(): Problem {
  return {
    id: "slack-and-fmax",
    title: "Your turn: frequency limit and setup slack",
    intro: "Check whether a clocked pipeline has positive timing margin on the target board clock.",
    generate: (rng) => ({ ...pick(rng, SLACK_TIMING_SETS) }),
    steps: [
      num(
        "fmax",
        "A path has $t_{CQ} = {tcq}$ ns, $t_{\\text{comb}} = {tcomb}$ ns, $t_{su} = {tsu}$ ns, and $t_h = {thold}$ ns. What is the maximum safe clock frequency $f_{\\max}$?",
        "Hz",
        [
          "First find the minimum clock period T_min = t_CQ + t_comb + t_su.",
          "Invert T_min in seconds (f_max = 1 / T_min); leave hold time t_h out of T_min.",
          "Add {tcq} ns + {tcomb} ns + {tsu} ns, convert to seconds, and take the reciprocal.",
        ],
        "$T_{\\min} = ({tcq} + {tcomb} + {tsu})\\text{ ns}$, so $f_{\\max} = 1 / T_{\\min}$.",
        "1e9 / (tcq + tcomb + tsu)",
        [
          {
            value: "1e9 / (tcq + tcomb + tsu + thold)",
            message: "Leave hold time t_h out of T_min before inverting.",
          },
          {
            value: "1e9 / (tcq + tcomb)",
            message: "Do not drop setup time t_su from T_min.",
          },
          {
            value: "(tcq + tcomb + tsu) * 1e-9",
            message: "That is T_min in seconds; invert it to report f_max in hertz.",
          },
        ],
      ),
      num(
        "slack",
        "The board actually runs at $f_{\\text{clk}} = {fClkMHz}$ MHz ($T_{\\text{clk}} = {tclkNs}$ ns). How much setup slack ($T_{\\text{clk}} - T_{\\min}$) does the path have?",
        "s",
        [
          "Setup slack is the extra spare time left in the clock period after data settles.",
          "Compute T_clk − T_min, where T_min = t_CQ + t_comb + t_su.",
          "Subtract ({tcq} + {tcomb} + {tsu}) ns from {tclkNs} ns and express the result in seconds.",
        ],
        "Slack $= T_{\\text{clk}} - T_{\\min} = ({tclkNs} - ({tcq} + {tcomb} + {tsu}))\\text{ ns}$.",
        "(tclkNs - (tcq + tcomb + tsu)) * 1e-9",
        [
          {
            value: "(tcq + tcomb + tsu) * 1e-9",
            message: "That is the required path delay T_min, not the spare timing margin T_clk − T_min.",
          },
          {
            value: "(tclkNs - tcq - tcomb) * 1e-9",
            message: "Subtract setup time t_su too—data must arrive t_su before the next rising clock edge.",
          },
          {
            value: "(tclkNs + tcq + tcomb + tsu) * 1e-9",
            message: "Slack is the margin left over: subtract T_min from T_clk rather than adding them.",
          },
        ],
      ),
    ],
  };
}

// --- Lesson 3 problems ---

function jkDividerProblem(): Problem {
  return {
    id: "jk-and-div",
    title: "Guided: JK toggle and binary frequency division",
    intro: "Turn toggle flip-flops into a multi-bit binary divider.",
    generate: (rng) => ({ ...pick(rng, DIVIDER_SETS) }),
    steps: [
      choice(
        "jk-toggle",
        "A rising-edge JK flip-flop currently holds $Q = 1$, and both inputs are tied HIGH ($J = 1, K = 1$). What happens on the next rising clock edge?",
        [
          { id: "toggle", label: "Toggle: Q+ flips to 0" },
          { id: "forbid", label: "Forbidden: both Q and Q-bar drop to 0" },
          { id: "hold", label: "Hold: Q+ stays 1" },
          { id: "set", label: "Set: Q+ is forced to 1" },
        ],
        "toggle",
        [
          "Unlike an SR latch, a JK flip-flop uses J = 1, K = 1 for a valid fourth operation.",
          "In a JK flip-flop, J = K = 1 inverts the stored bit Q.",
          "Start from the current stored value HIGH and invert it on the rising edge.",
        ],
        "In a JK flip-flop, $J = 1, K = 1$ toggles $Q^+ = \\overline{Q}$, flipping $1 \\to 0$.",
        {
          forbid: "Forbidden (Q = Q-bar = 0) happens in an unclocked SR latch when S = R = 1. A JK flip-flop replaces that invalid state with Toggle.",
          hold: "Hold occurs when J = 0 and K = 0, not when both inputs are HIGH.",
          set: "Set happens when J = 1 and K = 0. With both J and K HIGH, the flip-flop toggles.",
        },
      ),
      num(
        "states",
        "How many distinct binary states can an ${nFF}$-bit synchronous counter represent?",
        "",
        [
          "Each additional flip-flop doubles the number of binary combinations.",
          "An n-bit binary counter has two raised to the n distinct states.",
          "Raise two to the {nFF}-th power.",
        ],
        "With ${nFF}$ bits there are $2^{{nFF}}$ distinct states.",
        "2^nFF",
        [
          {
            value: "2 * nFF",
            message: "Binary states grow exponentially as 2^{nFF}, not linearly as 2 × {nFF}.",
          },
          {
            value: "nFF^2",
            message: "Put the bit count {nFF} in the exponent of 2 (2^{nFF}), not as the base.",
          },
          {
            value: "2^nFF - 1",
            message: "That is the largest count value (starting from 0), not the total number of distinct states.",
          },
        ],
      ),
      num(
        "fout",
        "A ${fClkMHz}$ MHz clock drives an ${nFF}$-stage binary divider ($T = 1$ on each stage). What is the output frequency at the final stage?",
        "Hz",
        [
          "Each toggle stage cuts the incoming frequency in half.",
          "Divide the clock frequency by 2^n, converting megahertz to hertz.",
          "Divide {fClkMHz} MHz (in hertz) by the state count from the previous step.",
        ],
        "$f_{\\text{out}} = f_{\\text{clk}} / 2^{{nFF}} = ({fClkMHz}\\times 10^6) / 2^{{nFF}}\\text{ Hz}$.",
        "(fClkMHz * 1e6) / 2^nFF",
        [
          {
            value: "(fClkMHz * 1e6) / (2 * nFF)",
            message: "Each flip-flop halves the previous stage's frequency, so {nFF} stages divide by 2^{nFF}, not 2 × {nFF}.",
          },
          {
            value: "(fClkMHz * 1e6) / nFF",
            message: "Dividing by {nFF} misses the exponential halving per stage—use 2^{nFF} in the denominator.",
          },
          {
            value: "(fClkMHz * 1e6) * 2^nFF",
            message: "Toggle dividers slow the clock down—divide by 2^{nFF} instead of multiplying.",
          },
        ],
      ),
    ],
  };
}

function modCounterProblem(): Problem {
  return {
    id: "mod-n-counter",
    title: "Your turn: sizing a synchronous mod-N counter",
    intro: "Choose the flip-flop register width and compute the wrap frequency for a non-power-of-two modulus.",
    generate: (rng) => ({ ...pick(rng, MOD_COUNTER_SETS) }),
    steps: [
      num(
        "need-ff",
        "You need a synchronous mod-${modN}$ counter (cycling $0$ through ${modN} - 1$). What is the minimum number of flip-flops required?",
        "",
        [
          "Each flip-flop doubles how many states the register can distinguish.",
          "Pick the smallest integer exponent n where two to the n is at least {modN}.",
          "Step up powers of two until you reach or pass {modN}, and report how many flip-flops that takes.",
        ],
        "$n = \\lceil \\log_2({modN}) \\rceil = {needFF}$ flip-flops ($2^{{needFF}} \\ge {modN}$, whereas one fewer flip-flop is too small).",
        "needFF",
        [
          {
            value: "needFF - 1",
            message: "With one fewer flip-flop, 2^(n−1) states is smaller than {modN}—not enough codes for every count.",
          },
          {
            value: "needFF + 1",
            message: "One fewer flip-flop already covers {modN} states, so you don't need the extra bit.",
          },
          {
            value: "modN",
            message: "{modN} flip-flops is one-hot encoding, not minimal binary sizing ceil(log2({modN})).",
          },
        ],
      ),
      num(
        "wrap-freq",
        "The mod-${modN}$ counter is clocked at ${fClkKHz}$ kHz and emits one wrap pulse per complete cycle. What is the output pulse frequency?",
        "Hz",
        [
          "One wrap pulse occurs after every {modN} input clock ticks.",
          "Divide the input frequency by the modulus {modN}, converting kHz to Hz.",
          "Convert {fClkKHz} kHz to hertz and divide by {modN}.",
        ],
        "$f_{\\text{wrap}} = f_{\\text{clk}} / {modN} = ({fClkKHz} \\times 10^3) / {modN}\\text{ Hz}$.",
        "(fClkKHz * 1000) / modN",
        [
          {
            value: "(fClkKHz * 1000) / 2^needFF",
            message: "A mod-{modN} counter resets early after {modN} ticks, not after the full 2^{needFF} binary count.",
          },
          {
            value: "fClkKHz / modN",
            message: "Watch the prefix: {fClkKHz} is in kilohertz, so multiply by 1000 to enter hertz (or include kHz).",
          },
          {
            value: "(fClkKHz * 1000) * modN",
            message: "One wrap happens every {modN} input ticks, so the output is slower—divide by {modN}.",
          },
        ],
      ),
    ],
  };
}

// --- Lesson 4 problems ---

function mooreMealyProblem(): Problem {
  return {
    id: "moore-vs-mealy",
    title: "Guided: Moore vs Mealy and stepping the crosswalk FSM",
    intro: "Compare output dependencies and trace one rising edge on the Campus Crosswalk Moore machine above.",
    generate: (rng) => ({ ...pick(rng, FSM_STATE_COUNT_SETS) }),
    steps: [
      choice(
        "moore-mealy-type",
        "A machine's alarm buzzer turns on the instant sensor input $X$ goes HIGH—even between rising clock edges—without waiting for the flip-flops to latch. Which architecture is this?",
        [
          { id: "mealy", label: "Mealy — outputs depend on both state and live input X" },
          { id: "moore", label: "Moore — outputs depend only on the stored flip-flop state" },
          { id: "counter", label: "A pure binary counter — outputs never read inputs" },
          { id: "sr", label: "An unclocked SR latch — has no combinational output logic" },
        ],
        "mealy",
        [
          "Ask whether the output can react immediately when X moves between clock edges.",
          "A Moore output waits for the state flip-flops to change on a clock edge; a Mealy output reads X directly.",
          "Choose the architecture where combinational output logic takes X as an input alongside the state bits.",
        ],
        "Because the buzzer responds to $X$ before the clock edge updates the state register, it is a Mealy output ($Y = f(\\text{state}, X)$).",
        {
          moore: "Moore outputs depend solely on the state register, so they can only change right after a clock edge updates Q.",
          counter: "A plain binary counter ignores external inputs and marches through a fixed sequence.",
          sr: "The alarm here is part of a clocked FSM whose output responds directly to X—that defines a Mealy output.",
        },
      ),
      choice(
        "crosswalk-hold",
        "In the Campus Crosswalk Moore FSM (00 = NS_GREEN, 01 = NS_YELLOW, 10 = EW_GREEN, 11 = EW_YELLOW), the register currently holds 10 (EW_GREEN) and Walk Request is active ($X = 1$). What is the next state $(Q_1^+, Q_0^+)$ on the rising clock edge?",
        [
          { id: "hold10", label: "10 (EW_GREEN — extends Walk while X = 1)" },
          { id: "next11", label: "11 (EW_YELLOW — clears Walk immediately)" },
          { id: "jump00", label: "00 (NS_GREEN — skips clearance straight back)" },
          { id: "flip01", label: "01 (NS_YELLOW — changes North-South to yellow)" },
        ],
        "hold10",
        [
          "You can verify this directly on the FSM Explorer above by stepping to 10 and toggling Walk Request (X=1).",
          "Evaluate Q1+ = Q1 XOR Q0 and Q0+ = Q0'(Q1' + X') with Q1 = 1, Q0 = 0, and X = 1.",
          "With Q1 = 1 and Q0 = 0, Q1+ stays HIGH while X = 1 makes Q0+ equal LOW.",
        ],
        "With $(Q_1, Q_0) = (1, 0)$ and $X = 1$: $Q_1^+ = 1 \\oplus 0 = 1$ and $Q_0^+ = 1\\cdot(0 + 0) = 0$, keeping $(1, 0)$ (EW_GREEN) active.",
        {
          next11: "11 (EW_YELLOW) happens in Auto Cycle when X = 0. When X = 1 in state 10, the machine extends EW_GREEN.",
          jump00: "Traffic controllers never skip yellow clearance to go straight from EW_GREEN to NS_GREEN.",
          flip01: "State 01 is North-South yellow; after EW_GREEN the machine can only stay in 10 or enter 11.",
        },
      ),
      num(
        "extra-ff",
        "Suppose an expanded intersection controller requires ${totalStates}$ total states using minimal binary encoding. How many D flip-flops must the state register contain?",
        "",
        [
          "Each D flip-flop doubles the number of distinct binary state codes.",
          "Pick the smallest integer n with two to the n at least {totalStates}.",
          "Step up powers of two until you reach or pass {totalStates}, and enter that exponent.",
        ],
        "Minimal binary encoding requires $\\lceil \\log_2({totalStates}) \\rceil = {needFF}$ flip-flops.",
        "needFF",
        [
          {
            value: "needFF - 1",
            message: "With one fewer flip-flop, 2^(n−1) binary codes is less than {totalStates}.",
          },
          {
            value: "needFF + 1",
            message: "One fewer flip-flop already holds at least {totalStates} states.",
          },
          {
            value: "totalStates",
            message: "{totalStates} flip-flops is one-hot encoding, not minimal binary sizing ceil(log2({totalStates})).",
          },
        ],
      ),
    ],
  };
}

function nextStateProblem(): Problem {
  return {
    id: "next-state-logic",
    title: "Your turn: unused state codes and cycle duration",
    intro: "Account for leftover binary encodings and compute the wall-clock duration of a state cycle.",
    generate: (rng) => ({ ...pick(rng, UNUSED_STATE_SETS) }),
    steps: [
      num(
        "unused",
        "A Moore FSM uses minimal binary encoding ($n = \\lceil \\log_2({usedStates}) \\rceil$ flip-flops) for ${usedStates}$ valid states. How many unused binary codes exist that should safely reset back into the loop?",
        "",
        [
          "Compare total binary combinations available in the register against the number of valid states.",
          "Total codes equal two to the n (where n is the smallest power of two covering {usedStates}), minus {usedStates}.",
          "Find the smallest power of two at or above {usedStates}, then subtract {usedStates}.",
        ],
        "With $n = {minBits}$ flip-flops, there are $2^{{minBits}}$ codes total, leaving $2^{{minBits}} - {usedStates}$ unused codes.",
        "2^minBits - usedStates",
        [
          {
            value: "2^minBits",
            message: "That is the total number of binary codes available. Subtract the {usedStates} valid states.",
          },
          {
            value: "usedStates",
            message: "That is the count of used states, not the unused leftover codes.",
          },
          {
            value: "minBits",
            message: "{minBits} is the number of flip-flops in the register, not the number of unused binary states.",
          },
        ],
      ),
      num(
        "cycle-time",
        "A ${cycleLen}$-state auto-cycle FSM advances one state per clock tick at a tick rate of ${tickHz}$ Hz. How many seconds does one complete cycle take?",
        "s",
        [
          "First find how long a single clock tick lasts in seconds.",
          "Each state lasts T = 1 / f seconds, so the full cycle takes states times T.",
          "Divide {cycleLen} states by the tick rate {tickHz} Hz.",
        ],
        "Tick period is $1 / {tickHz}\\text{ s}$, so ${cycleLen}$ states take ${cycleLen} / {tickHz}$ seconds.",
        "cycleLen / tickHz",
        [
          {
            value: "cycleLen * tickHz",
            message: "At {tickHz} Hz, each tick lasts 1/{tickHz} seconds—divide {cycleLen} by {tickHz} instead of multiplying.",
          },
          {
            value: "1 / tickHz",
            message: "That is the duration of a single state. Multiply by all {cycleLen} states in the full loop.",
          },
          {
            value: "cycleLen",
            message: "{cycleLen} is the count of states; scale by the tick duration 1/{tickHz} s.",
          },
        ],
      ),
    ],
  };
}

// --- Lesson 5 (Boss: the campus crosswalk controller) ---

function bossCrosswalkProblem(): Problem {
  return {
    id: "crosswalk-signoff",
    title: "Boss: sign off the campus crosswalk controller",
    intro: "Walk through all four hardware checks: state register width, next-state encoding, Moore output decoding, and safe clock speed.",
    generate: (rng) => ({ ...pick(rng, BOSS_CROSSWALK_SETS) }),
    steps: [
      num(
        "state-count",
        "The upgraded campus controller adds dedicated phases so it needs ${numStates}$ total states under minimal binary encoding. How many D flip-flops must the state register hold?",
        "",
        [
          "Each flip-flop doubles the number of distinct state codes.",
          "Find the smallest whole number n satisfying two to the n >= {numStates}.",
          "Step through powers of two until the total reaches or exceeds {numStates}, and enter that exponent.",
        ],
        "Minimal binary encoding requires $\\lceil \\log_2({numStates}) \\rceil = {needFF}$ D flip-flops.",
        "needFF",
        [
          {
            value: "needFF - 1",
            message: "With one fewer flip-flop, 2^(n−1) cannot cover all {numStates} states.",
          },
          {
            value: "needFF + 1",
            message: "One fewer flip-flop already covers {numStates} states—you don't need the extra bit.",
          },
          {
            value: "numStates",
            message: "{numStates} flip-flops is one-hot encoding, not minimal binary encoding ceil(log2({numStates})).",
          },
        ],
      ),
      choice(
        "next-state",
        "In the core 4-state crosswalk FSM (00 = NS_GREEN, 01 = NS_YELLOW, 10 = EW_GREEN, 11 = EW_YELLOW) with $Q_1^+ = Q_1 \\oplus Q_0$ and $Q_0^+ = \\overline{Q_0}(\\overline{Q_1} + \\overline{X})$, the register currently holds 01 (NS_YELLOW) and Walk Request is $X = 1$. What is the encoded next state $(Q_1^+, Q_0^+)$?",
        [
          { id: "s10", label: "10 (EW_GREEN)" },
          { id: "s00", label: "00 (NS_GREEN)" },
          { id: "s11", label: "11 (EW_YELLOW)" },
          { id: "s01", label: "01 (NS_YELLOW)" },
        ],
        "s10",
        [
          "Plug Q1 = 0, Q0 = 1, and X = 1 into both next-state equations.",
          "From NS_YELLOW, the controller always advances into the crosswalk green phase regardless of X.",
          "Q1+ = 0 XOR 1 is HIGH, and because Q0 is HIGH, Q0' drives Q0+ to LOW.",
        ],
        "With $Q_1 = 0, Q_0 = 1$: $Q_1^+ = 0 \\oplus 1 = 1$ and $Q_0^+ = 0\\cdot(\\dots) = 0$, so the next state is 10 (EW_GREEN).",
        {
          s00: "Going backward from NS_YELLOW to NS_GREEN would starve the crosswalk and skip EW_GREEN.",
          s11: "EW_YELLOW comes after EW_GREEN, not straight from NS_YELLOW.",
          s01: "Yellow phases never loop onto themselves; they advance after one state period.",
        },
      ),
      choice(
        "moore-decode",
        "Now the state register holds 10 (EW_GREEN). Which Moore outputs must the combinational output decoder drive?",
        [
          { id: "ew-walk", label: "NS = RED, EW = GREEN, Walk = WALK (1)" },
          { id: "ns-go", label: "NS = GREEN, EW = RED, Walk = DON'T WALK (0)" },
          { id: "ew-clear", label: "NS = RED, EW = YELLOW, Walk = DON'T WALK (0)" },
          { id: "all-red", label: "NS = RED, EW = RED, Walk = WALK (1)" },
        ],
        "ew-walk",
        [
          "In a Moore machine, read the light table directly from state 10 (EW_GREEN).",
          "East-West traffic and the matching crosswalk have the right-of-way while North-South is held red.",
          "Hold North-South traffic at stop, give East-West traffic go, and turn the pedestrian sign on.",
        ],
        "In state 10 (EW_GREEN), North-South traffic sees RED, East-West traffic sees GREEN, and the pedestrian sign shows WALK (1).",
        {
          "ns-go": "NS = GREEN, EW = RED, Walk = 0 belongs to state 00 (NS_GREEN), not state 10.",
          "ew-clear": "EW = YELLOW with Walk = 0 belongs to clearance state 11 (EW_YELLOW).",
          "all-red": "In state 10 (EW_GREEN), the East-West road has GREEN alongside the Walk signal.",
        },
      ),
      num(
        "min-period",
        "PCB timing check: flip-flop clock-to-Q delay is $t_{CQ} = {tcq}$ ns, next-state combinational logic takes $t_{\\text{comb}} = {tcomb}$ ns, setup time is $t_{su} = {tsu}$ ns, and hold time is $t_h = {thold}$ ns. What is the minimum safe clock period $T_{\\min}$?",
        "s",
        [
          "Sum the delays along the data path from one rising clock edge to the setup window before the next rising edge.",
          "T_min = t_CQ + t_comb + t_su; hold time t_h checks the same edge and stays out of T_min.",
          "Add {tcq} ns + {tcomb} ns + {tsu} ns and express the result in seconds.",
        ],
        "$T_{\\min} = t_{CQ} + t_{\\text{comb}} + t_{su} = ({tcq} + {tcomb} + {tsu})\\text{ ns}$.",
        "(tcq + tcomb + tsu) * 1e-9",
        [
          {
            value: "(tcq + tcomb) * 1e-9",
            message: "Include the capture flip-flop's setup window t_su before the next clock edge.",
          },
          {
            value: "(tcq + tcomb + tsu + thold) * 1e-9",
            message: "Hold time t_h checks the same clock edge, not the next cycle—leave t_h out of T_min.",
          },
          {
            value: "(tcomb + tsu) * 1e-9",
            message: "Include the launching flip-flop's clock-to-Q delay t_CQ at the start of the path.",
          },
        ],
      ),
      num(
        "max-freq",
        "Using your minimum safe clock period $T_{\\min}$, what is the maximum safe clock frequency $f_{\\max}$?",
        "Hz",
        [
          "Frequency is the reciprocal of the shortest allowed clock period.",
          "f_max = 1 / T_min, with T_min in seconds.",
          "Divide unity by your minimum clock period in seconds from the previous step.",
        ],
        "$f_{\\max} = 1 / T_{\\min} = 1 / (({tcq} + {tcomb} + {tsu}) \\times 10^{-9})\\text{ Hz}$.",
        "1e9 / (tcq + tcomb + tsu)",
        [
          {
            value: "1e9 / (tcq + tcomb + tsu + thold)",
            message: "Leave hold time t_h out of T_min before taking the reciprocal.",
          },
          {
            value: "1e9 / (tcq + tcomb)",
            message: "Do not drop setup time t_su from T_min before inverting.",
          },
          {
            value: "(tcq + tcomb + tsu) * 1e-9",
            message: "That is the minimum period in seconds. Invert it to report frequency in hertz.",
          },
        ],
      ),
    ],
  };
}
