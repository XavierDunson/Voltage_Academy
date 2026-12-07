import { decoder, miniAluSlice4, priorityEncoder, rippleCarryAdder4, type Bit } from "../../lib/hdl";
import type { Rng } from "../../lib/rng";
import type { Chapter, ChoiceStep, Lesson, NumStep } from "../types";

export const DIGITAL_BLOCKS_FOOTER =
  "Voltage Academy is a practice companion to your college coursework, not a replacement for it.";

/** Extra XP awarded once when the boss lesson is cleared with at least one non-revealed step. */
export const DIGITAL_BLOCKS_BOSS_BONUS = 48;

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

const MUX_CHANNEL_SETS = [
  [4, 7, 12, 15],
  [5, 8, 13, 6],
  [9, 4, 14, 7],
  [6, 15, 8, 12],
  [13, 5, 9, 14],
] as const;

const MUX_SELECT_PAIRS = [
  [0, 0],
  [0, 1],
  [1, 0],
  [1, 1],
] as const;

const DECODER_3BIT_ADDRS = [
  [0, 1, 1],
  [1, 0, 1],
  [1, 1, 0],
  [1, 1, 1],
] as const;

const PRIORITY_REQ_PAIRS = [
  [1, 4],
  [2, 5],
  [1, 6],
  [3, 7],
  [2, 6],
  [3, 5],
] as const;

const RIPPLE_ADD_PAIRS = [
  [11, 8],
  [12, 9],
  [13, 10],
  [13, 11],
  [14, 11],
  [15, 11],
] as const;

const HDL_BUS_PAIRS = [
  [6, 11],
  [5, 12],
  [7, 14],
  [9, 13],
  [4, 15],
] as const;

const BOSS_ADD_PAIRS = [
  [11, 8],
  [12, 9],
  [13, 8],
  [14, 10],
  [14, 12],
  [13, 12],
] as const;

const BOSS_AND_PAIRS = [
  [12, 10],
  [14, 7],
  [13, 11],
  [11, 14],
  [13, 7],
] as const;

const muxLesson: Lesson = {
  id: "mux-and-select",
  title: "Multiplexers: wiring a switchboard",
  minutes: 14,
  summary: "Use n select lines to steer 2ⁿ inputs to one output, build MUX trees, and turn a MUX into a programmable truth table.",
  kind: "play",
  blocks: [
    { type: "art", art: "digital-mux" },
    {
      type: "p",
      text: "Once your circuit grows past a handful of gates, wiring every AND and OR by hand turns into spaghetti. Digital engineers group common patterns into medium-scale building blocks. The most versatile one is the multiplexer (MUX) — an electronic selector switch that routes one of many data inputs onto a single output wire $Y$.",
    },
    {
      type: "p",
      text: "A 2:1 MUX has two data inputs ($D_0, D_1$) and one select bit $S$. When $S = 0$, $Y$ copies $D_0$; when $S = 1$, $Y$ copies $D_1$. Scale up to two select bits $(S_1, S_0)$ and you can address four inputs ($D_0$ through $D_3$) by reading $(S_1 S_0)_2$ as a binary channel index: $00_2 = 0$, $01_2 = 1$, $10_2 = 2$, $11_2 = 3$.",
    },
    {
      type: "math",
      tex: "Y_{2:1} = \\overline{S}\\,D_0 + S\\,D_1, \\qquad N_{\\text{inputs}} = 2^{n} \\iff n = \\log_2(N_{\\text{inputs}})",
    },
    {
      type: "callout",
      title: "Math pit stop: powers of two",
      text: "Every extra select wire doubles the number of channels you can pick: $2^1 = 2$, $2^2 = 4$, $2^3 = 8$, $2^4 = 16$, $2^5 = 32$, $2^6 = 64$. To find how many select lines $n$ a $N$:1 MUX needs, ask: two to what power equals $N$?",
    },
    {
      type: "p",
      text: "Here is the trick that makes multiplexers famous: a $2^n$:1 MUX can implement any $n$-variable Boolean function without a single extra gate. Wire your logic variables to the select pins, and tie each data input $D_i$ to the constant 0 or 1 from row $i$ of the truth table. When you need a wider MUX than the parts drawer holds, you can also snap $N - 1$ smaller 2:1 MUXes into a binary tree ($N/2 + N/4 + \\dots + 1 = N - 1$).",
    },
  ],
  problems: [
    {
      id: "mux-sizing-and-route",
      title: "Guided: select lines and active channel",
      intro: "First size a wide switchboard, then trace which value exits a 4:1 bus MUX.",
      generate: (rng) => {
        const nSel = pick(rng, [3, 4, 5, 6]);
        const nInputs = 1 << nSel;
        const ch = pick(rng, MUX_CHANNEL_SETS);
        const [s1, s0] = pick(rng, MUX_SELECT_PAIRS);
        const selIdx = (s1 << 1) | s0;
        const yOut = ch[selIdx]!;
        const invOut = ch[3 - selIdx]!;
        const altOut = ch[(selIdx + 1) % 4]!;
        return {
          nSel,
          nInputs,
          d0: ch[0],
          d1: ch[1],
          d2: ch[2],
          d3: ch[3],
          s1,
          s0,
          selIdx,
          yOut,
          invOut,
          altOut,
        };
      },
      steps: [
        num(
          "select-lines",
          "A multiplexer must choose between {nInputs} separate data channels. How many select lines $n$ does it need?",
          "",
          [
            "Each select line is a binary bit, so adding one select line doubles the channels you can address.",
            "Solve 2^n = {nInputs} for n (that is, n = log₂({nInputs})).",
            "Count how many times you multiply two by itself to reach {nInputs}.",
          ],
          "Since $2^{{nSel}} = {nInputs}$, you need $n = {nSel}$ select lines.",
          "nSel",
          [
            {
              value: "nInputs",
              message: "That's the number of data channels, not the binary select lines. Binary select wires pack 2^n channels into n wires.",
            },
            {
              value: "nInputs / 2",
              message: "Dividing by 2 isn't log base 2. Each select wire doubles the channel count, so solve 2^n = {nInputs}.",
            },
            {
              value: "nSel - 1",
              message: "One wire short — that only addresses half of the {nInputs} channels.",
            },
          ],
        ),
        num(
          "mux-output",
          "A 4-bit-wide 4:1 bus MUX receives decimal values $D_0 = {d0}$, $D_1 = {d1}$, $D_2 = {d2}$, and $D_3 = {d3}$. When $(S_1, S_0) = ({s1}, {s0})$, what decimal value appears at output $Y$?",
          "",
          [
            "Treat S1 as the twos bit and S0 as the ones bit to find which input channel connects to Y.",
            "Channel index = 2·S1 + S0, then read D at that index.",
            "Convert the pair (S1, S0) into a base-two index and copy the matching D channel's value.",
          ],
          "$(S_1 S_0)_2 = ({s1}{s0})_2 = {selIdx}$, so the MUX routes $D_{{{selIdx}}} = {yOut}$ straight to $Y$.",
          "yOut",
          [
            {
              value: "invOut",
              message: "That's the inverted channel (counting backward from D3 instead of forward from D0). S1 S0 = 00 selects D0 and 11 selects D3.",
            },
            {
              value: "altOut",
              message: "Close, wrong channel index. Remember S1 has weight 2 and S0 has weight 1, starting at D0 = 00.",
            },
            {
              value: "d0 + d1 + d2 + d3",
              message: "A multiplexer doesn't add its inputs together — it passes only the single selected channel to Y.",
            },
          ],
        ),
      ],
    },
    {
      id: "mux-logic-and-tree",
      title: "Your turn: MUX as logic and MUX trees",
      intro: "Wire a 4:1 MUX to act as a logic gate, then count how many 2:1 blocks build a larger MUX.",
      generate: (rng) => {
        const nInputs = pick(rng, [4, 8, 16, 32]);
        const stages = Math.round(Math.log2(nInputs));
        return { nInputs, stages };
      },
      steps: [
        choice(
          "mux-xor-wiring",
          "You want a 4:1 MUX with $S_1 = A$ and $S_0 = B$ to implement $F(A, B) = A \\oplus B$ (XOR). What constant bits should you tie to $(D_0, D_1, D_2, D_3)$?",
          [
            { id: "xor", label: "(0, 1, 1, 0)" },
            { id: "xnor", label: "(1, 0, 0, 1)" },
            { id: "or", label: "(0, 1, 1, 1)" },
            { id: "and", label: "(0, 0, 0, 1)" },
          ],
          "xor",
          [
            "Write out the 4-row truth table for XOR in order (A, B) = 00, 01, 10, 11.",
            "XOR outputs 1 only when the two input bits are different.",
            "Match rows 00 and 11 to LOW, and the two mixed-input rows to HIGH.",
          ],
          "For $(A, B) = 00, 01, 10, 11$, $A \\oplus B$ equals $0, 1, 1, 0$, so tie $(D_0, D_1, D_2, D_3) = (0, 1, 1, 0)$.",
          {
            xnor: "That outputs 1 when A and B match — that's XNOR, the exact opposite of XOR.",
            or: "That's OR, which stays 1 on row 11. Exclusive-OR drops back to 0 when both inputs are 1.",
            and: "That's AND, which is only 1 when both inputs are 1. XOR wants exactly one input to be 1.",
          },
        ),
        num(
          "mux-tree-count",
          "You only have 2:1 MUX chips in the drawer and need to wire a {nInputs}:1 MUX tree. How many 2:1 MUX blocks does the tree take in total?",
          "",
          [
            "Every 2:1 MUX merges two wires down into one wire — eliminating one candidate at a time.",
            "Sum the stages: {nInputs}/2 in layer 1, then half as many in layer 2, all the way down to 1 final MUX.",
            "Start with {nInputs} inputs, halve the block count at each layer down to the single output MUX, and sum all layers.",
          ],
          "A binary tournament that starts with ${nInputs}$ wires and leaves $1$ winner always needs ${nInputs} - 1$ two-input MUXes.",
          "nInputs - 1",
          [
            {
              value: "nInputs / 2",
              message: "That's only the first layer of the tree! Those outputs still need more 2:1 MUXes to merge down to a single wire Y.",
            },
            {
              value: "nInputs",
              message: "Almost — one too many. Merging N wires down to 1 output always takes N − 1 two-to-one choices, just like a knockout bracket.",
            },
            {
              value: "stages",
              message: "That's the number of tree layers (select lines), not the total number of 2:1 MUX chips.",
            },
          ],
        ),
      ],
    },
  ],
};

const decoderEncoderLesson: Lesson = {
  id: "decoders-encoders",
  title: "Decoders and priority encoders",
  minutes: 14,
  summary: "Expand binary addresses into one-hot minterm lines with a decoder, and compress competing requests with a priority encoder.",
  kind: "play",
  blocks: [
    { type: "art", art: "digital-decoder" },
    {
      type: "p",
      text: "A decoder does the opposite fan-out job from a MUX: it takes an $n$-bit binary code $(A_{n-1} \\dots A_0)$ plus an Enable pin EN, and drives $2^n$ separate output wires $(Y_0 \\dots Y_{2^n - 1})$. When EN = 0, every output stays 0. When EN = 1, exactly one output line $Y_k$ goes HIGH — the one whose index $k$ equals the binary input. Engineers call that pattern one-hot.",
    },
    {
      type: "math",
      tex: "Y_k = \\text{EN} \\cdot m_k(A_{n-1}, \\dots, A_0), \\qquad k = \\sum_{i=0}^{n-1} A_i 2^i",
    },
    {
      type: "callout",
      title: "Why decoders are minterm generators",
      text: "Each output $Y_k$ of an $n$-to-$2^n$ decoder is literally minterm $m_k$! Want to build $F(A,B,C) = \\Sigma m(1, 4, 7)$? Wire $Y_1$, $Y_4$, and $Y_7$ of a 3-to-8 decoder into a single OR gate. No extra inverters or AND gates needed.",
    },
    {
      type: "p",
      text: "Now flip the arrows around: an encoder takes $2^n$ request lines and outputs an $n$-bit binary index. Real hardware almost always uses a priority encoder because two buttons or sensors can fire at the same instant. If both $D_1$ and $D_3$ are HIGH, the priority rule picks the highest-numbered active line ($D_3 \\to 11_2$). It also adds a Valid ($V$) output bit so downstream circuits can tell the difference between \"$D_0$ is pressed\" ($Y = 000, V = 1$) and \"nothing is pressed\" ($Y = 000, V = 0$).",
    },
  ],
  problems: [
    {
      id: "decoder-addressing",
      title: "Guided: decoder width and active minterm",
      intro: "Check how fast decoder outputs grow, then trace which one-hot wire lights up.",
      generate: (rng) => {
        const nIn = pick(rng, [3, 5, 6]);
        const [a2, a1, a0] = pick(rng, DECODER_3BIT_ADDRS);
        const idx = 4 * a2 + 2 * a1 + a0;
        const activeLines = decoder(idx, 3, 1);
        return { nIn, a2, a1, a0, idx, hotCheck: activeLines[idx]! };
      },
      steps: [
        num(
          "decoder-outputs",
          "An address decoder has {nIn} binary input lines (plus an active-high Enable pin). How many one-hot output lines does it drive?",
          "",
          [
            "Every distinct combination of {nIn} input bits gets its own dedicated output wire.",
            "An n-to-2^n decoder has 2^n output lines.",
            "Raise two to the power of the input count ({nIn}).",
          ],
          "With ${nIn}$ binary inputs there are $2^{{{nIn}}}$ distinct binary codes, so the decoder drives $2^{{{nIn}}}$ output lines.",
          "2^nIn",
          [
            {
              value: "2 * nIn",
              message: "That's 2 × n instead of 2^n. Each added address bit doubles the number of outputs.",
            },
            {
              value: "nIn^2",
              message: "Careful: you computed n² instead of 2^n. The base is 2 because each wire carries a binary bit.",
            },
            {
              value: "2^(nIn - 1)",
              message: "Off by a factor of two — check the exponent again.",
            },
          ],
        ),
        num(
          "decoder-hot-line",
          "A 3-to-8 decoder has EN = 1 and address inputs $(A_2, A_1, A_0) = ({a2}, {a1}, {a0})$. Which single output line $Y_k$ goes HIGH? Enter the index $k$ (0–7).",
          "",
          [
            "Because EN = 1, the decoder lights up the output whose subscript matches the binary address.",
            "Convert (A2 A1 A0)₂ to decimal using place weights 4, 2, and 1.",
            "Weight A2 by four, A1 by two, and A0 by one, then add those three terms.",
          ],
          "$({a2}{a1}{a0})_2 = 4({a2}) + 2({a1}) + 1({a0}) = {idx}$, so $Y_{{{idx}}} = 1$ and all other outputs stay $0$.",
          "idx",
          [
            {
              value: "a2 + a1 + a0",
              message: "That counts how many input bits are 1 instead of weighting them by powers of 2 (4, 2, 1).",
            },
            {
              value: "7 - idx",
              message: "That reads the inverted (complemented) address. With active-high inputs, read (A2 A1 A0)₂ directly.",
            },
            {
              value: "idx + 1",
              message: "Close — decoder outputs are zero-indexed (Y0 through Y7), so 000 selects Y0, not Y1.",
            },
          ],
        ),
      ],
    },
    {
      id: "priority-encoder-check",
      title: "Your turn: resolving competing requests",
      intro: "Two interrupt lines fire together on an 8-to-3 priority encoder (higher subscript = higher priority).",
      generate: (rng) => {
        const [lowReq, highReq] = pick(rng, PRIORITY_REQ_PAIRS);
        const inputs: Bit[] = [0, 0, 0, 0, 0, 0, 0, 0];
        inputs[lowReq] = 1;
        inputs[highReq] = 1;
        const enc = priorityEncoder(inputs);
        return { lowReq, highReq, code: enc.code, valid: enc.valid };
      },
      steps: [
        num(
          "enc-code",
          "Inputs $D_{{{lowReq}}}$ and $D_{{{highReq}}}$ are both HIGH at the same instant (all other $D$ inputs are $0$). What decimal code appears on the 3-bit output $(Y_2 Y_1 Y_0)_2$?",
          "",
          [
            "A priority encoder never tries to blend two active lines — one winner takes the output bus.",
            "Higher subscript has higher priority, so compare the two active subscripts and keep the larger one.",
            "Ignore the lower-numbered request wire and report only the index of the highest active D input.",
          ],
          "Because $D_{{{highReq}}}$ outranks $D_{{{lowReq}}}$, the encoder ignores $D_{{{lowReq}}}$ and outputs binary for ${highReq}$.",
          "code",
          [
            {
              value: "lowReq",
              message: "That's the lower-priority line. Here the higher subscript wins, so check which active D wire has the larger index.",
            },
            {
              value: "lowReq + highReq",
              message: "An encoder doesn't sum the active wire numbers — it outputs the single winning input's index.",
            },
            {
              value: "2",
              message: "That's the number of active requests, not the index of the winning request wire.",
            },
          ],
        ),
        choice(
          "valid-pin",
          "Now suppose every input $D_0$ through $D_7$ drops to 0. Why does a real priority encoder include an extra Valid ($V$) output pin alongside $(Y_2, Y_1, Y_0)$?",
          [
            {
              id: "distinguish",
              label: "To distinguish 'no input is active' from 'D0 is active', since both can show 000 on Y",
            },
            {
              id: "parity",
              label: "To report whether an even or odd number of input wires are HIGH",
            },
            {
              id: "clock",
              label: "To generate a clock pulse whenever any input changes state",
            },
            {
              id: "overflow",
              label: "To warn that two requests fired at the same time",
            },
          ],
          "distinguish",
          [
            "Compare the 3-bit output (Y2 Y1 Y0) when only D0 = 1 versus when all D inputs are 0.",
            "Binary 000 is already the valid code for input D0, so three output bits alone are ambiguous.",
            "Think about what extra 1-bit flag tells downstream logic whether 000 means a real D0 request or silence.",
          ],
          "When $D_0 = 1$, $(Y_2 Y_1 Y_0) = 000$ with $V = 1$. When no inputs are active, $V = 0$ tells downstream logic to ignore $Y$.",
          {
            parity: "Priority encoders don't compute parity — V is simply the OR of all request inputs (1 if any input is active).",
            clock: "A priority encoder is purely combinational with no clock; V just indicates whether at least one input is HIGH.",
            overflow: "Simultaneous requests are normal for a priority encoder — it resolves them cleanly by picking the highest index.",
          },
        ),
      ],
    },
  ],
};

const addersLesson: Lesson = {
  id: "adders-ripple",
  title: "Half adders, full adders, and ripple carry",
  minutes: 15,
  summary: "Build 1-bit addition from XOR and majority carry, then chain four full adders and measure worst-case carry delay.",
  kind: "play",
  blocks: [
    { type: "art", art: "digital-adder" },
    {
      type: "p",
      text: "Every CPU adds binary numbers the same way you add on paper: column by column from right (LSB) to left (MSB), carrying a 1 whenever a column hits 2. Adding just two 1-bit inputs $A$ and $B$ takes a half adder: the sum bit is $S = A \\oplus B$ and the carry out is $C = A \\cdot B$.",
    },
    {
      type: "p",
      text: "Past column 0, every column must accept three bits: $A$, $B$, and the carry-in $C_{\\text{in}}$ arriving from the column to its right. That 3-input block is a full adder:",
    },
    {
      type: "math",
      tex: "S = A \\oplus B \\oplus C_{\\text{in}}, \\qquad C_{\\text{out}} = A B + C_{\\text{in}}(A \\oplus B)",
    },
    {
      type: "p",
      text: "Read $C_{\\text{out}}$ in plain English: a carry leaves the column whenever at least two of $(A, B, C_{\\text{in}})$ are 1. Chain four full adders by wiring $C_{\\text{out}}$ of stage $i$ into $C_{\\text{in}}$ of stage $i+1$, and you have a 4-bit ripple-carry adder. Because four sum bits only hold $0$ through $15$, any total of $16$ or more sets $C_{\\text{out}} = 1$ (worth $2^4 = 16$) and wraps the 4-bit sum bus to $(A + B + C_{\\text{in}}) \\bmod 16$.",
    },
    {
      type: "callout",
      title: "The speed bottleneck: ripple delay",
      text: "Stage 3 cannot finalize its carry until stage 2 finishes, which waits for stage 1, which waits for stage 0. If each full adder takes $t_{\\text{FA}}$ to pass a carry from $C_{\\text{in}}$ to $C_{\\text{out}}$, an $N$-bit ripple-carry adder has worst-case delay $t_{\\text{total}} = N \\cdot t_{\\text{FA}}$.",
    },
  ],
  problems: [
    {
      id: "ripple-sum-and-carry",
      title: "Guided: 4-bit sum and carry-out",
      intro: "Predict the 4-bit sum bus of a ripple-carry adder when the total overflows 15.",
      generate: (rng) => {
        const [A, B] = pick(rng, RIPPLE_ADD_PAIRS);
        const Cin: Bit = 1;
        const res = rippleCarryAdder4(A, B, Cin);
        return { A, B, Cin, sum4: res.sum, cout: res.cout };
      },
      steps: [
        num(
          "sum4",
          "A 4-bit ripple-carry adder computes $A + B + C_{\\text{in}}$ with $A = {A}$, $B = {B}$, and $C_{\\text{in}} = {Cin}$. What unsigned decimal value appears on the 4-bit sum bus $S_3 S_2 S_1 S_0$ (ignoring $C_{\\text{out}}$)?",
          "",
          [
            "Find the exact total A + B + Cin first, then see how much fits in 4 bits (0 through 15).",
            "When the total is 16 or larger, Cout takes 16 away and S = (A + B + Cin) − 16.",
            "Add A, B, and Cin in decimal, then subtract sixteen because the fifth bit exits on Cout.",
          ],
          "${A} + {B} + {Cin} = {A} + {B} + 1$, which sets $C_{\\text{out}} = 1$ (worth $16$) and leaves $S = {sum4}$ on the 4-bit sum bus.",
          "sum4",
          [
            {
              value: "A + B + Cin",
              message: "That's the full 5-bit sum including Cout. The 4-bit bus S3..S0 can only hold 0–15, so subtract 16 for Cout = 1.",
            },
            {
              value: "A + B - 16",
              message: "You wrapped modulo 16 nicely, but forgot to include Cin = 1 in column 0!",
            },
            {
              value: "A + B",
              message: "Two slips here: include Cin = 1, and subtract 16 because the overflow bit leaves on Cout.",
            },
          ],
        ),
        choice(
          "ha-vs-fa",
          "Why can't you build stages 1, 2, and 3 of a multi-bit ripple-carry adder using only half adders?",
          [
            {
              id: "needs-cin",
              label: "A half adder only has two inputs (A and B) and has no Cin pin to accept the carry from the previous bit",
            },
            {
              id: "no-carry",
              label: "A half adder doesn't produce a carry-out wire at all",
            },
            {
              id: "signed-only",
              label: "Half adders only work on negative two's-complement numbers",
            },
            {
              id: "too-slow",
              label: "Half adders are slower than full adders because they use more gates",
            },
          ],
          "needs-cin",
          [
            "Count how many bits enter column 1 when you add two binary numbers on paper.",
            "A half adder adds A + B, while column 1 must add A1 + B1 + C1.",
            "Focus on which input pin is missing from a 2-input half adder when chaining bit stages.",
          ],
          "A half adder only adds two bits ($A$ and $B$). Every stage past bit 0 must also add the incoming carry $C_{\\text{in}}$ from the stage before it, which requires a 3-input full adder.",
          {
            "no-carry": "A half adder does produce a carry-out (C = A·B) — what it lacks is a carry-in pin.",
            "signed-only": "Half and full adders work on the exact same binary bits whether you interpret them as unsigned or two's complement.",
            "too-slow": "A half adder is actually smaller and faster than a full adder (just one XOR and one AND), it simply can't accept Cin.",
          },
        ),
      ],
    },
    {
      id: "ripple-delay",
      title: "Your turn: worst-case ripple delay",
      intro: "Measure how long a carry takes to walk from LSB to MSB, and spot the input pair that triggers it.",
      generate: (rng) => {
        const bits = pick(rng, [4, 8, 16, 32]);
        const tFa = pick(rng, [3, 4, 5, 6, 8]);
        return { bits, tFa };
      },
      steps: [
        num(
          "carry-delay",
          "Each full adder in a {bits}-bit ripple-carry adder takes {tFa} ns to pass a carry from $C_{\\text{in}}$ to $C_{\\text{out}}$. What is the worst-case carry propagation delay across all {bits} stages, in nanoseconds?",
          "",
          [
            "In the worst case, a carry entering bit 0 must pass sequentially through every single full adder.",
            "Total worst-case ripple delay = (number of stages) × (delay per stage).",
            "Multiply the bit width ({bits}) by the single-stage delay ({tFa} ns).",
          ],
          "With ${bits}$ chained stages at ${tFa}\\text{ ns}$ each, worst-case delay is ${bits} \\times {tFa}$ ns.",
          "bits * tFa",
          [
            {
              value: "tFa",
              message: "That would be true if every carry settled in parallel — in a ripple-carry adder, carries wait in line through all {bits} stages.",
            },
            {
              value: "bits + tFa",
              message: "Don't add bit width and nanoseconds together; each of the {bits} stages contributes {tFa} ns, so multiply.",
            },
            {
              value: "(bits - 1) * tFa",
              message: "Close! Count stage 0 through stage {bits} − 1 inclusive: that's all {bits} full adders in the chain.",
            },
          ],
        ),
        choice(
          "worst-case-ripple",
          "With $C_{\\text{in}} = 1$, which pair of 4-bit inputs forces the carry to ripple through all four stages of a 4-bit adder?",
          [
            {
              id: "prop-all",
              label: "A = 1111, B = 0000 (every column has A ⊕ B = 1, so Cin must propagate across every stage)",
            },
            {
              id: "gen-all",
              label: "A = 1111, B = 1111 (every column generates a carry locally without waiting for Cin)",
            },
            {
              id: "zeros",
              label: "A = 0000, B = 0000 (no column propagates Cin past bit 0)",
            },
            {
              id: "match",
              label: "A = 1010, B = 1010 (alternating columns either kill or generate a carry independently)",
            },
          ],
          "prop-all",
          [
            "A stage only waits for its incoming carry if its own A and B bits are different (one is 1, one is 0).",
            "If A = B = 1, that stage already knows Cout = 1 immediately without waiting for Cin.",
            "Look for the pair where every single bit column has A ⊕ B = 1 (propagate mode).",
          ],
          "When $A = 1111_2$ and $B = 0000_2$, every bit has $A_i \\oplus B_i = 1$, so no stage knows its carry-out until $C_{\\text{in}} = 1$ ripples through all four stages.",
          {
            "gen-all": "When both bits are 1, A·B = 1 immediately generates Cout = 1 in every stage in parallel — it doesn't wait for Cin!",
            zeros: "With 0 + 0 + 1, bit 0 absorbs Cin = 1 into S0 = 1 and outputs C1 = 0, stopping the ripple right away.",
            match: "Whenever A_i = B_i (both 0 or both 1), Cout is decided locally without waiting for the incoming carry.",
          },
        ),
      ],
    },
  ],
};

const hdlLesson: Lesson = {
  id: "taste-of-hdl",
  title: "A taste of HDL and programmable logic",
  minutes: 15,
  summary: "Describe combinational blocks in one Verilog-style assign line, test them live in the sandbox, and see how FPGA lookup tables replace discrete chips.",
  kind: "play",
  blocks: [
    { type: "art", art: "digital-hdl" },
    {
      type: "p",
      text: "Early digital boards were built from SSI (small-scale integration: a few gates per plastic chip) and MSI (medium-scale integration: one 4:1 MUX, decoder, or 4-bit adder per chip). Modern chips contain millions of gates — nobody draws schematics by hand at that scale. Instead, engineers write a Hardware Description Language (HDL) such as Verilog.",
    },
    {
      type: "p",
      text: "For combinational logic, Verilog uses continuous assign statements with bitwise operators & (AND), | (OR), ^ (XOR), ~ (NOT), and the conditional ternary sel ? d1 : d0 (which turns directly into a 2:1 MUX). Crucially, assign is not a Python or C line that runs once top-to-bottom — it declares a permanent hardware wire that updates continuously whenever any right-hand input changes.",
    },
    {
      type: "math",
      tex: "\\texttt{assign y = sel ? d1 : d0;} \\qquad \\texttt{assign cout = (a \\& b) | (cin \\& (a \\textasciicircum{} b));}",
    },
    {
      type: "callout",
      title: "Discrete SSI/MSI chips vs programmable logic (PLAs & FPGAs)",
      text: "Instead of soldering fixed gate chips, a Field-Programmable Gate Array (FPGA) fills a chip with thousands of tiny Lookup Tables (LUTs). A $k$-input LUT is literally $2^k$ bits of tiny SRAM wired to a $2^k$:1 MUX — just like Lesson 1! Load any truth table into those $2^k$ SRAM cells, and one LUT becomes any $k$-input combinational block in milliseconds.",
    },
  ],
  tool: "hdl",
  problems: [
    {
      id: "hdl-assign-meaning",
      title: "Guided: reading Verilog assign statements",
      intro: "Try the live HDL sandbox above if you want to verify a truth table, then answer three quick checks.",
      generate: (rng) => {
        const [a, b] = pick(rng, HDL_BUS_PAIRS);
        const sel: Bit = pick(rng, [0, 1] as const);
        const yOut = sel === 1 ? b : a;
        const otherOut = sel === 1 ? a : b;
        return { a, b, sel, yOut, otherOut };
      },
      steps: [
        choice(
          "mux-verilog",
          "Which Verilog continuous assignment describes a 2:1 multiplexer that outputs d1 when sel = 1 and d0 when sel = 0?",
          [
            { id: "ok", label: "assign y = sel ? d1 : d0;" },
            { id: "swap", label: "assign y = sel ? d0 : d1;" },
            { id: "inv", label: "assign y = (sel & d0) | (~sel & d1);" },
            { id: "xor", label: "assign y = sel ^ d1 ^ d0;" },
          ],
          "ok",
          [
            "In condition ? when_true : when_false, the wire before the colon is chosen when condition is 1.",
            "We want d1 when sel = 1 and d0 when sel = 0.",
            "Put d1 right after the question mark and d0 right after the colon.",
          ],
          "assign y = sel ? d1 : d0; routes d1 when sel = 1 and d0 when sel = 0 — equivalent to (~sel & d0) | (sel & d1).",
          {
            swap: "That's backwards: when sel = 1 it picks the branch before the colon (d0), not d1.",
            inv: "Check the polarity: (sel & d0) passes d0 when sel = 1, which swaps the two channels.",
            xor: "Three-way XOR computes parity (like a full-adder sum), not a multiplexer.",
          },
        ),
        choice(
          "continuous-assign",
          "Why is Verilog's assign y = a & b; fundamentally different from y = a & b; in a C or Python program?",
          [
            {
              id: "wire",
              label: "It describes a permanent hardware gate whose output y updates continuously whenever a or b changes",
            },
            {
              id: "faster-loop",
              label: "It automatically loops over arrays in software without writing a for-loop",
            },
            {
              id: "once",
              label: "It only executes once at power-on and freezes y forever afterward",
            },
            {
              id: "signed",
              label: "It performs floating-point arithmetic instead of bitwise logic",
            },
          ],
          "wire",
          [
            "Software executes one instruction after another on a CPU; HDL describes physical hardware.",
            "Think about a real AND gate soldered onto a board: does it wait for a 'next line' to update?",
            "Pick the description that treats assign as live, continuously driven wiring.",
          ],
          "A continuous assign models real combinational hardware wired directly from a and b to y — change either input at any moment and y follows automatically.",
          {
            "faster-loop": "HDL isn't a software array shortcut; it specifies concurrent physical circuitry.",
            once: "Quite the opposite — combinational hardware responds continuously every time an input changes.",
            signed: "Bitwise & operates on digital logic bits (0 and 1), not floating-point numbers.",
          },
        ),
        num(
          "eval-ternary",
          "A 4-bit Verilog statement reads assign y = sel ? bus1 : bus0;. Given bus0 = {a}, bus1 = {b}, and sel = {sel}, what decimal value appears on y?",
          "",
          [
            "Read sel ? bus1 : bus0 as: if sel is 1, pick bus1; if sel is 0, pick bus0.",
            "Look at the value of sel = {sel} and select the matching bus.",
            "Check whether sel is true or false, then copy the bus before the colon when true or after the colon when false.",
          ],
          "With sel = {sel}, the ternary selects {yOut}.",
          "yOut",
          [
            {
              value: "otherOut",
              message: "You picked the opposite branch of the ternary! Remember: cond ? when_1 : when_0.",
            },
            {
              value: "a + b",
              message: "The ternary operator selects one bus — it doesn't add bus0 and bus1 together.",
            },
          ],
        ),
      ],
    },
    {
      id: "fpga-lut-sizing",
      title: "Your turn: sizing FPGA lookup tables",
      intro: "Calculate how much tiny SRAM memory sits inside an FPGA lookup-table (LUT) block.",
      generate: (rng) => {
        const k = pick(rng, [3, 5, 6]);
        const nOut = pick(rng, [3, 4, 5, 6]);
        return { k, nOut };
      },
      steps: [
        num(
          "lut-sram-bits",
          "A single {k}-input FPGA lookup table (LUT) stores one bit for every row of its truth table. How many 1-bit SRAM cells are inside one {k}-input LUT?",
          "",
          [
            "How many rows does a truth table with {k} binary inputs have?",
            "A k-input truth table has 2^k rows, and a k-LUT stores 1 SRAM bit per row.",
            "Raise two to the input count ({k}).",
          ],
          "A ${k}$-input truth table has $2^{{{k}}}$ rows, so one ${k}$-LUT needs $2^{{{k}}}$ SRAM bits feeding a $2^{{{k}}}$:1 MUX.",
          "2^k",
          [
            {
              value: "2 * k",
              message: "That's 2 × k rather than 2^k. Every extra input doubles the number of truth-table rows.",
            },
            {
              value: "k^2",
              message: "You computed k² instead of 2^k. Each input has 2 states (0 or 1), so the base is 2.",
            },
            {
              value: "2^(k - 1)",
              message: "Half as many rows as needed — check the power of 2 again.",
            },
          ],
        ),
        num(
          "total-lut-bits",
          "Your combinational block drives {nOut} independent output wires, and each output fits inside one {k}-input LUT. How many total LUT SRAM bits store all {nOut} truth tables?",
          "",
          [
            "Each of the {nOut} outputs needs its own full {k}-input lookup table.",
            "Total SRAM bits = (number of outputs) × (bits per LUT).",
            "Multiply the output count ({nOut}) by the single-LUT SRAM size you just computed.",
          ],
          "Each output needs $2^{{{k}}}$ bits, so ${nOut}$ outputs take ${nOut} \\times 2^{{{k}}}$ total SRAM bits.",
          "nOut * 2^k",
          [
            {
              value: "nOut + 2^k",
              message: "Add doesn't scale per output — each output gets its own copy of the LUT, so multiply.",
            },
            {
              value: "nOut * k",
              message: "That multiplies by the number of inputs instead of the 2^k SRAM bits inside each LUT.",
            },
            {
              value: "2^k",
              message: "That's only a single LUT. Multiply by {nOut} because there are {nOut} separate outputs.",
            },
          ],
        ),
      ],
    },
  ],
};

const bossLesson: Lesson = {
  id: "boss-mini-alu",
  title: "Boss: the 4-bit mini-ALU slice",
  minutes: 16,
  summary: "Trace a 4-bit ripple-carry adder, a 2:1 output MUX, a 2-to-4 status decoder, and the matching Verilog assign line to earn Block Architect.",
  kind: "play",
  boss: true,
  blocks: [
    { type: "art", art: "digital-boss" },
    {
      type: "p",
      text: "Every real processor ALU is just the blocks from this chapter snapped together. Our 4-bit mini-ALU slice runs two operations in parallel on 4-bit unsigned buses $A$ and $B$: a 4-bit ripple-carry adder ($S, C_{\\text{out}} = A + B + C_{\\text{in}}$) and a bitwise AND unit ($A \\& B$).",
    },
    {
      type: "p",
      text: "A 4-bit-wide 2:1 output MUX controlled by opcode bit op selects the final bus $Y$: op = 0 routes the adder sum $S$, and op = 1 routes $A \\& B$. At the same time, a 2-to-4 status decoder (EN = 1) watches $(S_1, S_0) = (C_{\\text{out}}, \\text{op})$ and lights up one status indicator $Z_0 \\dots Z_3$.",
    },
    {
      type: "callout",
      title: "Boss check rules",
      text: "Two test vectors — one in ADD mode (op = 0) and one in AND mode (op = 1). Hints cost XP, and “Show me” opens after one attempt and voids that problem's XP. Earn at least one boss step yourself to claim the boss bonus and the Block Architect badge.",
    },
  ],
  problems: [
    {
      id: "boss-alu-add",
      title: "Test vector 1: ADD mode (op = 0)",
      intro: "Run the mini-ALU in ADD mode (op = 0) with $A = {A}$, $B = {B}$, and $C_{\\text{in}} = {Cin}$.",
      generate: (rng) => {
        const [A, B] = pick(rng, BOSS_ADD_PAIRS);
        const Cin: Bit = 1;
        const op: Bit = 0;
        const tFa = pick(rng, [4, 5, 6]);
        const tMux = pick(rng, [2, 3]);
        const alu = miniAluSlice4(A, B, Cin, op);
        return {
          A,
          B,
          Cin,
          op,
          tFa,
          tMux,
          sum4: alu.addSum,
          andOut: alu.andOut,
          cout: alu.cout,
          y: alu.y,
          statusIdx: alu.statusIndex,
        };
      },
      steps: [
        num(
          "alu-sum",
          "With op = 0, what unsigned decimal value appears on the 4-bit output bus $Y$ (the wrapped 4-bit sum $S$ of $A + B + C_{\\text{in}}$)?",
          "",
          [
            "Since op = 0, the output MUX selects the 4-bit ripple-carry adder sum S.",
            "Compute A + B + Cin, then wrap modulo 16 if the total reaches 16 or more.",
            "Add A, B, and Cin in decimal, then subtract sixteen because the carry leaves on Cout.",
          ],
          "${A} + {B} + {Cin}$ overflows 4 bits ($C_{\\text{out}} = 1$), leaving $S = {sum4}$ on the 4-bit bus, which the MUX passes to $Y$.",
          "y",
          [
            {
              value: "A + B + Cin",
              message: "That's the full 5-bit total including Cout (worth 16). The 4-bit bus Y wraps modulo 16.",
            },
            {
              value: "sum4 - 1",
              message: "Close! Don't drop Cin = 1 at bit 0 of the ripple-carry adder.",
            },
            {
              value: "andOut",
              message: "That's the bitwise AND path (A & B), which the 2:1 MUX only selects when op = 1.",
            },
          ],
        ),
        num(
          "alu-delay",
          "Each of the four full adders takes {tFa} ns to pass a carry, and the 2:1 output MUX adds {tMux} ns after the adder finishes. What is the worst-case total path delay from $C_{\\text{in}}$ to $Y$, in nanoseconds?",
          "",
          [
            "Add the worst-case ripple-carry adder delay and the single output MUX delay in series.",
            "Worst-case delay = 4 · t_FA + t_MUX.",
            "Multiply the per-stage adder delay ({tFa} ns) by four stages, then add the single MUX delay ({tMux} ns).",
          ],
          "Four ripple stages take $4 \\times {tFa}\\text{ ns}$, plus ${tMux}\\text{ ns}$ through the output MUX.",
          "4 * tFa + tMux",
          [
            {
              value: "tFa + tMux",
              message: "That only counts one full adder instead of all four stages in the 4-bit ripple chain.",
            },
            {
              value: "4 * tFa",
              message: "That's the adder delay alone — the signal still has to pass through the final 2:1 MUX (+{tMux} ns).",
            },
            {
              value: "4 * (tFa + tMux)",
              message: "The four output MUX bits switch in parallel at the end, so add t_MUX once, not four times.",
            },
          ],
        ),
        num(
          "alu-status-add",
          "The 2-to-4 status decoder (EN = 1) takes $(S_1, S_0) = (C_{\\text{out}}, \\text{op})$. For this ADD run (op = 0), which single status output $Z_k$ goes HIGH? Enter the index $k$ (0–3).",
          "",
          [
            "First check whether A + B + Cin reached 16 or higher — that sets Cout.",
            "Then form the 2-bit binary number (S1 S0)₂ = (Cout, op)₂.",
            "Put Cout in the twos place and op in the ones place, then read that two-bit binary code in decimal.",
          ],
          "Here $C_{\\text{out}} = 1$ and $\\text{op} = 0$, so $(S_1, S_0) = (1, 0)_2 = 2$ and status line $Z_2$ goes HIGH.",
          "statusIdx",
          [
            {
              value: "1",
              message: "Watch the bit order! S1 = Cout and S0 = op, so (1, 0)₂ is not 1.",
            },
            {
              value: "0",
              message: "Check Cout again: {A} + {B} + {Cin} reaches 16 or more, so Cout is 1, not 0.",
            },
            {
              value: "3",
              message: "Index 3 requires both Cout = 1 and op = 1. In ADD mode, op = 0.",
            },
          ],
        ),
      ],
    },
    {
      id: "boss-alu-hdl",
      title: "Test vector 2: Verilog MUX and AND mode (op = 1)",
      intro: "Write the 1-bit Verilog slice for the output MUX, then verify the ALU in AND mode (op = 1) with $A = {A}$, $B = {B}$, and $C_{\\text{in}} = 0$.",
      generate: (rng) => {
        const [A, B] = pick(rng, BOSS_AND_PAIRS);
        const Cin: Bit = 0;
        const op: Bit = 1;
        const alu = miniAluSlice4(A, B, Cin, op);
        return {
          A,
          B,
          Cin,
          op,
          andOut: alu.andOut,
          orOut: A | B,
          xorOut: A ^ B,
          sum4: alu.addSum,
          cout: alu.cout,
          y: alu.y,
          statusIdx: alu.statusIndex,
        };
      },
      steps: [
        choice(
          "alu-verilog",
          "Which Verilog continuous assignment describes one bit slice of the output MUX (op = 0 picks adder sum bit s; op = 1 picks a & b)?",
          [
            { id: "ok", label: "assign y = op ? (a & b) : s;" },
            { id: "flip", label: "assign y = op ? s : (a & b);" },
            { id: "or", label: "assign y = op ? (a | b) : s;" },
            { id: "inv-sop", label: "assign y = (op & s) | (~op & a & b);" },
          ],
          "ok",
          [
            "In op ? when_1 : when_0, the expression before the colon is chosen when op = 1.",
            "When op = 1 we want bitwise AND (a & b); when op = 0 we want the adder bit s.",
            "Place (a & b) immediately after ? and s immediately after :.",
          ],
          "assign y = op ? (a & b) : s; selects a & b when op = 1 and s when op = 0.",
          {
            flip: "That swaps the two opcodes — when op = 1 it would pick the adder sum instead of AND.",
            or: "Close structure, wrong logic operator! | is bitwise OR, while this ALU computes bitwise AND (&).",
            "inv-sop": "Check (op & s): that routes s when op = 1, which inverts the opcode polarity.",
          },
        ),
        num(
          "alu-and-out",
          "Now switch the mini-ALU to AND mode (op = 1) with $A = {A}$ and $B = {B}$. What unsigned decimal value appears on the 4-bit output bus $Y$?",
          "",
          [
            "Convert both A and B into 4-bit binary (weights 8, 4, 2, 1).",
            "Compute bitwise A & B column by column: an output bit is 1 only where both A and B have a 1.",
            "Write both decimal inputs in four-bit binary, keep a bit high only where both inputs have a high bit, and convert back to decimal.",
          ],
          "Taking the bitwise AND of ${A}$ and ${B}$ in 4-bit binary gives $Y = {andOut}$.",
          "y",
          [
            {
              value: "orOut",
              message: "That's bitwise OR (A | B). Bitwise AND only outputs 1 where both bits are 1.",
            },
            {
              value: "xorOut",
              message: "That's bitwise XOR (A ^ B). For AND, 1 & 1 = 1 and 1 & 0 = 0.",
            },
            {
              value: "sum4",
              message: "That's the adder output S, which the MUX only routes when op = 0. Here op = 1 selects A & B.",
            },
          ],
        ),
        num(
          "alu-status-and",
          "Even in AND mode (op = 1), the parallel 4-bit adder still evaluates $A + B$ ($C_{\\text{in}} = 0$), so $C_{\\text{out}}$ is live. Which 2-to-4 status decoder index $k$ (0–3) goes HIGH for $(S_1, S_0) = (C_{\\text{out}}, \\text{op})$?",
          "",
          [
            "Check whether A + B is 16 or larger to determine Cout.",
            "Combine (S1, S0) = (Cout, op) as a 2-bit binary number.",
            "Check whether A + B reaches sixteen for Cout, then read the two-bit binary value of (Cout, op).",
          ],
          "Since ${A} + {B} \\ge 16$, $C_{\\text{out}} = 1$. Together with $\\text{op} = 1$, $(S_1, S_0) = (1, 1)_2 = 3$, lighting $Z_3$.",
          "statusIdx",
          [
            {
              value: "1",
              message: "That assumes Cout = 0, giving (0, 1)₂ = 1. Check {A} + {B} — it reaches 16 or more, so Cout = 1.",
            },
            {
              value: "2",
              message: "Index 2 corresponds to (1, 0)₂, which is ADD mode (op = 0). Here op = 1.",
            },
            {
              value: "0",
              message: "Neither Cout nor op is 0 in this run.",
            },
          ],
        ),
      ],
    },
  ],
};

export const digitalBlocksChapter: Chapter = {
  id: "digital-blocks",
  number: 14,
  title: "Building blocks and a taste of HDL",
  blurb: "Snap logic gates into real building blocks — multiplexers, decoders, priority encoders, and ripple-carry adders — then describe them in Verilog-style HDL.",
  college: "Introductory digital logic: MSI combinational building blocks, binary adders, HDL, and programmable logic.",
  topics: ["Multiplexers", "Decoders and encoders", "Half and full adders", "Verilog-style HDL", "SSI/MSI vs programmable logic"],
  art: "digital-mux",
  badge: "Block Architect",
  lessons: [muxLesson, decoderEncoderLesson, addersLesson, hdlLesson, bossLesson],
};
