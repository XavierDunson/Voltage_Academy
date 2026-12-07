import type { Rng } from "../../lib/rng";
import type { Chapter, ChoiceStep, NumStep, Problem } from "../types";

export const BITS_FOOTER =
  "Voltage Academy is a practice companion to your college coursework, not a replacement for it.";

/** Extra XP when the boss lesson is cleared without opening the solution on every step. */
export const BITS_BOSS_BONUS = 48;

type Bit = 0 | 1;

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

function toUnsignedBits(value: number, width: number): Bit[] {
  const out: Bit[] = [];
  for (let shift = width - 1; shift >= 0; shift -= 1) {
    out.push(((value >> shift) & 1) as Bit);
  }
  return out;
}

function toTwosBits(value: number, width: number): Bit[] {
  const mask = (1 << width) - 1;
  return toUnsignedBits(value & mask, width);
}

function namedBits(prefix: string, bits: readonly Bit[]): Record<string, number> {
  const out: Record<string, number> = {};
  const last = bits.length - 1;
  for (let i = 0; i < bits.length; i += 1) {
    out[`${prefix}${last - i}`] = bits[i]!;
  }
  return out;
}

function readBits(vars: Record<string, number>, prefix: string, width: number): Bit[] {
  const out: Bit[] = [];
  for (let pos = width - 1; pos >= 0; pos -= 1) {
    out.push((vars[`${prefix}${pos}`] ?? 0) as Bit);
  }
  return out;
}

// --- Curated parameter sets (verified over all seeds for clean math and zero mistake collisions) ---

export const UNSIGNED_BYTE_SETS = [
  { hiNibble: 10, loNibble: 5 },
  { hiNibble: 11, loNibble: 6 },
  { hiNibble: 12, loNibble: 9 },
  { hiNibble: 13, loNibble: 3 },
  { hiNibble: 14, loNibble: 7 },
  { hiNibble: 9, loNibble: 11 },
] as const;

export const UNSIGNED_WIDTH_SETS = [
  { nBits: 5 },
  { nBits: 6 },
  { nBits: 7 },
  { nBits: 9 },
  { nBits: 10 },
  { nBits: 12 },
] as const;

export const BIN_TO_HEX_SETS = [
  { loNibble: 3 },
  { loNibble: 5 },
  { loNibble: 6 },
  { loNibble: 7 },
  { loNibble: 9 },
] as const;

export const HEX_TO_BIN_SETS = [
  { hiNibble: 2 },
  { hiNibble: 3 },
  { hiNibble: 5 },
  { hiNibble: 6 },
  { hiNibble: 7 },
  { hiNibble: 9 },
] as const;

export const TWOS_DECODE_SETS = [
  { signedVal: -97, low7: 31 },
  { signedVal: -83, low7: 45 },
  { signedVal: -75, low7: 53 },
  { signedVal: -53, low7: 75 },
  { signedVal: -39, low7: 89 },
  { signedVal: -23, low7: 105 },
] as const;

export const TWOS_MSB_SETS = [
  { nBits: 5 },
  { nBits: 6 },
  { nBits: 7 },
  { nBits: 9 },
  { nBits: 10 },
  { nBits: 11 },
] as const;

export const TWOS_ENCODE_SETS = [
  { magVal: 11 },
  { magVal: 21 },
  { magVal: 27 },
  { magVal: 37 },
  { magVal: 45 },
  { magVal: 53 },
] as const;

export const ADD_WRAP_SETS = [
  { aVal: 200, bVal: 90 },
  { aVal: 185, bVal: 110 },
  { aVal: 212, bVal: 75 },
  { aVal: 170, bVal: 130 },
  { aVal: 240, bVal: 53 },
  { aVal: 195, bVal: 84 },
] as const;

export const SIGNED_OVERFLOW_SETS = [
  { aVal: 85, bVal: 60 },
  { aVal: 96, bVal: 55 },
  { aVal: 110, bVal: 48 },
  { aVal: 78, bVal: 87 },
  { aVal: 115, bVal: 65 },
  { aVal: 104, bVal: 79 },
] as const;

export const SUB_CANCEL_SETS = [
  { posB: 45, negMag: 18 },
  { posB: 58, negMag: 23 },
  { posB: 64, negMag: 19 },
  { posB: 77, negMag: 29 },
  { posB: 82, negMag: 31 },
  { posB: 91, negMag: 37 },
] as const;

export const BOSS_NEG_SETS = [
  { loNibble: 2, offsetMag: 58 },
  { loNibble: 3, offsetMag: 60 },
  { loNibble: 5, offsetMag: 65 },
  { loNibble: 6, offsetMag: 64 },
  { loNibble: 7, offsetMag: 68 },
  { loNibble: 9, offsetMag: 72 },
] as const;

export const BOSS_POS_SETS = [
  { hiNibble: 4, offsetPos: 61 },
  { hiNibble: 5, offsetPos: 50 },
  { hiNibble: 6, offsetPos: 45 },
  { hiNibble: 7, offsetPos: 33 },
  { hiNibble: 5, offsetPos: 71 },
  { hiNibble: 6, offsetPos: 63 },
] as const;

/**
 * Chapter 22: Bits and number systems.
 * Binary place values and n-bit limits, hexadecimal nibbles,
 * signed two's complement representation, fixed-width addition and overflow,
 * and an 8-bit telemetry register boss.
 */
export const bitsNumbersChapter: Chapter = {
  id: "bits-numbers",
  number: 22,
  title: "Bits and number systems",
  blurb: "How computers pack numbers into voltages: binary place values, hexadecimal nibbles, two's complement negatives, and fixed-width overflow.",
  college: "Digital logic and computer organization: number systems, signed representation, and binary arithmetic.",
  topics: ["Binary place values", "Hexadecimal & nibbles", "Two's complement", "Addition & overflow"],
  art: "bits-binary",
  badge: "Bit Wrangler",
  lessons: [
    {
      id: "binary-place-values",
      title: "Binary and unsigned place values",
      minutes: 14,
      summary: "Read each 1 or 0 by its power-of-two weight, convert unsigned binary to decimal, and find the n-bit capacity limit.",
      kind: "play",
      blocks: [
        { type: "art", art: "bits-binary" },
        {
          type: "p",
          text: "Inside a digital circuit, each wire sits either LOW ($0$) or HIGH ($1$). With only two reliable voltage levels per wire, hardware cannot count in tens like humans do—it counts in powers of $2$. Every bit position doubles the weight of the column to its right, climbing from $2^0 = 1$ at the least significant bit (LSB) on the right up to $2^{n-1}$ at the most significant bit (MSB) on the left.",
        },
        {
          type: "math",
          tex: "N_{\\text{unsigned}} = \\sum_{k=0}^{n-1} b_k\\,2^k = b_{n-1}2^{n-1} + \\dots + b_1 2^1 + b_0 2^0",
        },
        {
          type: "callout",
          title: "Math pit stop: powers of two and the n-bit ceiling",
          text: "An $n$-bit register holds $2^n$ distinct bit patterns (from all zeros up to all ones). Because unsigned counting starts at $0$ instead of $1$, the largest unsigned value is always one below the pattern count: $N_{\\max} = 2^n - 1$. A $4$-bit nibble holds $2^4 = 16$ patterns covering $0$ through $15$, and an $8$-bit byte holds $2^8 = 256$ patterns covering $0$ through $255$.",
        },
        {
          type: "p",
          text: "Worked check: decode the $8$-bit pattern $1011\\,0101_2$. Add the weights where a $1$ sits from left to right: $128 + 32 + 16 + 4 + 1 = 181$. Check parity in one glance: the rightmost $2^0 = 1$ bit is HIGH, so the decimal value must be odd—and $181$ is odd.",
        },
        {
          type: "callout",
          title: "Before you start",
          text: BITS_FOOTER,
        },
      ],
      problems: [unsignedByteDecodeProblem(), bitWidthCapacityProblem()],
    },
    {
      id: "hexadecimal-nibbles",
      title: "Hexadecimal: four bits per digit",
      minutes: 14,
      summary: "Group binary into 4-bit nibbles for base-16 shorthand, convert between binary and hex, and decode hex to decimal.",
      kind: "play",
      blocks: [
        { type: "art", art: "bits-hex" },
        {
          type: "p",
          text: "Scanning long bit strings like $1101\\,0110_2$ invites dropped bits. Because $16 = 2^4$, every group of four bits—one nibble—collapses into a single base-$16$ (hexadecimal) symbol. Digits $0$ through $9$ keep their decimal names, while values $10$ through $15$ use the letters $\\text{A}$ through $\\text{F}$ ($\\text{A}=10$, $\\text{B}=11$, $\\text{C}=12$, $\\text{D}=13$, $\\text{E}=14$, $\\text{F}=15$).",
        },
        {
          type: "math",
          tex: "\\text{0x}H_1 H_0 = H_1 \\cdot 16^1 + H_0 \\cdot 16^0, \\qquad \\text{A}=10,\\ \\text{B}=11,\\ \\text{C}=12,\\ \\text{D}=13,\\ \\text{E}=14,\\ \\text{F}=15",
        },
        {
          type: "callout",
          title: "Math pit stop: why grouping by four never shifts",
          text: "Decimal digits do not align with binary columns because $10$ is not a power of $2$. Hexadecimal aligns cleanly: moving left by one hex digit multiplies by $16 = 2^4$, an exact jump of four bits. That lets you convert each $4$-bit nibble independently without visiting decimal first.",
        },
        {
          type: "p",
          text: "Worked check: take $\\text{0xB7}$. The upper hex digit $\\text{B} = 11 = 8 + 2 + 1 \\to 1011_2$, and the lower digit $7 = 4 + 2 + 1 \\to 0111_2$, giving $1011\\,0111_2$. To read $\\text{0xB7}$ in decimal, multiply the sixteens place and add the ones place: $11 \\times 16 + 7 = 176 + 7 = 183$.",
        },
      ],
      problems: [binaryToHexAndDecProblem(), hexToBinaryAndDecProblem()],
    },
    {
      id: "signed-twos-complement",
      title: "Signed numbers and two's complement",
      minutes: 16,
      summary: "Flip only the MSB weight to negative, decode 8-bit two's complement bytes, and encode negative integers.",
      kind: "play",
      blocks: [
        { type: "art", art: "bits-twos" },
        {
          type: "p",
          text: "Hardware registers carry only $0$s and $1$s—there is no extra wire for a minus sign. Early designs reserved the leftmost bit as a plain sign flag (sign-magnitude), which wasted a code on negative zero ($-0$) and broke standard binary addition. Two's complement solves both problems with one rule: keep every positive place weight identical except the leftmost bit, and make the MSB weight negative ($-2^{n-1}$).",
        },
        {
          type: "math",
          tex: "N_{\\text{signed}} = -b_{n-1}\\,2^{n-1} + \\sum_{k=0}^{n-2} b_k\\,2^k, \\qquad \\text{Range: } \\left[-2^{n-1},\\; 2^{n-1} - 1\\right]",
        },
        {
          type: "callout",
          title: "Math pit stop: two ways to encode a negative integer",
          text: "In $8$-bit two's complement, the MSB contributes $-128$ while the lower seven bits add $+64, +32, +16, +8, +4, +2, +1$ (up to $+127$). To encode $-x$ in $n$ bits, either write $+x$ in binary, invert every bit ($0 \\leftrightarrow 1$), and add $1$, or set the MSB to $-128$ and load the lower seven bits with the positive remainder $128 - x$. Both paths yield the exact same pattern.",
        },
        {
          type: "p",
          text: "Worked check: decode the $8$-bit two's-complement byte $1110\\,1101_2$. Because the MSB is $1$, it contributes $-128$; the lower seven bits $110\\,1101_2$ add $64 + 32 + 8 + 4 + 1 = 109$. Summing gives $-128 + 109 = -19$. Check from $+19 = 0001\\,0011_2$: invert all bits to $1110\\,1100_2$ and add $1$ to get $1110\\,1101_2$.",
        },
        {
          type: "callout",
          title: "One register, two interpretations",
          text: "The pattern $1111\\,1111_2$ equals $255$ as an unsigned counter, yet equals $-128 + 127 = -1$ as signed two's complement. Software decides whether the MSB means $+128$ or $-128$; the bits themselves stay identical.",
        },
      ],
      problems: [twosDecodeByteProblem(), twosMsbAndRangeProblem(), twosEncodeNegativeProblem()],
    },
    {
      id: "binary-arithmetic-overflow",
      title: "Binary addition, subtraction, and overflow",
      minutes: 16,
      summary: "Add binary values modulo 2^n with carry propagation, and separate unsigned carry-out from signed overflow.",
      kind: "play",
      blocks: [
        { type: "art", art: "bits-overflow" },
        {
          type: "p",
          text: "Binary addition works just like paper addition in base $10$, except a column carries whenever its sum reaches $2$: $0+0=0$, $0+1=1$, $1+1=0$ carry $1$, and $1+1+1=1$ carry $1$. Inside a fixed $n$-bit adder, any carry pushed out past bit $n-1$ drops off the top, wrapping the stored bit pattern modulo $2^n$. Subtraction reuses the exact same adder hardware by turning $A - B$ into $A + (-B)$ via two's complement.",
        },
        {
          type: "math",
          tex: "\\text{Stored } n\\text{-bit result} = (A + B) \\bmod 2^n, \\qquad A - B \\equiv A + (\\overline{B} + 1) \\pmod{2^n}",
        },
        {
          type: "callout",
          title: "Math pit stop: carry-out vs signed overflow",
          text: "A carry out of the MSB ($C_{\\text{out}} = 1$) does not automatically signal signed overflow, and $C_{\\text{out}} = 0$ does not guarantee signed safety! Unsigned arithmetic overflows whenever $C_{\\text{out}} = 1$ (true sum $\\ge 2^n$). Signed two's-complement arithmetic overflows ($V = 1$) only when two numbers of the same sign produce a result of the opposite sign—such as two positives wrapping past $+127$ into a negative pattern, or two negatives wrapping below $-128$ into a positive pattern. Adding numbers with opposite signs can never overflow signed bounds.",
        },
        {
          type: "p",
          text: "Worked check in $8$ bits: adding $95 + 50$ ($0101\\,1111_2 + 0011\\,0010_2$) gives $1001\\,0001_2$. Because $145 \\le 255$, there is no carry out ($C_{\\text{out}} = 0$), yet the MSB flipped to $1$ so signed interpretation reads $145 - 256 = -111$ ($V = 1$). Conversely, $-20 + 35$ ($1110\\,1100_2 + 0010\\,0011_2$) creates a 9th carry bit ($C_{\\text{out}} = 1$) that discards cleanly, leaving $0000\\,1111_2 = +15$ with zero signed error ($V = 0$).",
        },
      ],
      problems: [unsignedWrapCarryProblem(), signedOverflowTrapProblem(), subWithCarryProblem()],
    },
    {
      id: "boss-register-decoder",
      title: "Boss: the 8-bit telemetry register",
      minutes: 18,
      summary: "Decode an 8-bit telemetry byte as unsigned, signed two's complement, and hex, then apply an offset and test for signed overflow.",
      kind: "play",
      boss: true,
      blocks: [
        { type: "art", art: "bits-boss" },
        {
          type: "p",
          text: "A microcontroller telemetry frame captures two $8$-bit sensor registers on your logic analyzer. Depending on the channel specification, firmware reads each register as an unsigned counter ($0\\dots 255$), a signed two's-complement value ($-128\\dots +127$), or a two-digit hex status code ($\\text{0x00}\\dots\\text{0xFF}$), before adding a fixed-width calibration offset.",
        },
        {
          type: "math",
          tex: "U = \\sum_{k=0}^{7} b_k 2^k, \\qquad S = U - 256\\,b_7, \\qquad (A + B)_{\\text{reg}} = (A + B) \\bmod 256",
        },
        {
          type: "callout",
          title: "Badge",
          text: "Decoding both telemetry registers with at least one boss step solved without opening the worked solution completes Chapter 22, pays the boss bonus on top of the step XP, and unlocks the Bit Wrangler badge.",
        },
      ],
      problems: [bossNegativeFrameProblem(), bossPositiveFrameProblem()],
    },
  ],
};

// --- Lesson 1 problems (Binary and unsigned place values) ---

function unsignedByteDecodeProblem(): Problem {
  return {
    id: "unsigned-byte-decode",
    title: "Guided: decode an 8-bit unsigned pattern",
    intro: "Break the $8$-bit register ${b7}{b6}{b5}{b4}\\,{b3}{b2}{b1}{b0}_2$ into its upper and lower halves to decode its unsigned decimal value.",
    generate: (rng) => {
      const s = pick(rng, UNSIGNED_BYTE_SETS);
      const byteVal = s.hiNibble * 16 + s.loNibble;
      const bits = toUnsignedBits(byteVal, 8);
      return { ...s, byteVal, ...namedBits("b", bits) };
    },
    schematic: (v) => ({
      kind: "bit-grid",
      volts: 0,
      resistors: [],
      bitGrid: {
        title: "8-bit unsigned register",
        bits: readBits(v, "b", 8),
        signed: false,
        highlightMask: [true, true, true, true, false, false, false, false],
        caption: "Upper nibble highlighted (weights 128, 64, 32, 16)",
      },
      note: `8-bit unsigned register showing ${readBits(v, "b", 8).join("")}`,
    }),
    steps: [
      num(
        "upper-contrib",
        "First look only at the highlighted upper four bits ${b7}{b6}{b5}{b4}$ (with 8-bit place weights $128, 64, 32, 16$). How much do those upper four bits contribute to the byte's decimal total?",
        "",
        [
          "Only add the weights (128, 64, 32, 16) where the bit in the upper nibble is 1.",
          "Equivalently, decode the 4-bit nibble using weights 8, 4, 2, 1 and multiply by sixteen.",
          "Multiply the upper 4-bit nibble value {hiNibble} by sixteen.",
        ],
        "The upper nibble ${b7}{b6}{b5}{b4}_2 = {hiNibble}$ sits four places left, contributing ${hiNibble} \\times 16$.",
        "hiNibble * 16",
        [
          {
            value: "hiNibble",
            message: "{hiNibble} is the four-bit value of the upper nibble alone. In an eight-bit byte, bits 7 down to 4 carry sixteen times more weight.",
          },
          {
            value: "hiNibble * 8",
            message: "You scaled by eight (three bit shifts) instead of sixteen (four bit shifts). Bit 4 has weight 16.",
          },
          {
            value: "loNibble",
            message: "You decoded the lower four bits instead of the highlighted upper four bits.",
          },
        ],
      ),
      num(
        "byte-decimal",
        "Now add the lower four bits ${b3}{b2}{b1}{b0}$ (weights $8, 4, 2, 1$). What is the complete unsigned decimal value of this 8-bit register?",
        "",
        [
          "Decode the lower four bits with weights 8, 4, 2, 1 and combine with step 1.",
          "Total unsigned value equals your upper-half contribution plus the lower nibble.",
          "Add your step 1 total to the lower nibble value {loNibble}.",
        ],
        "Combining upper and lower halves gives ${hiNibble} \\times 16 + {loNibble} = {byteVal}$.",
        "hiNibble * 16 + loNibble",
        [
          {
            value: "loNibble",
            message: "{loNibble} is only the lower four bits—add it to your upper-half total from step 1.",
          },
          {
            value: "hiNibble * 16 - loNibble",
            message: "All bits in an unsigned register add positively; add the lower nibble rather than subtracting it.",
          },
          {
            value: "hiNibble + loNibble",
            message: "Remember the upper four bits carry a factor of 16; add your step 1 value to the lower nibble.",
          },
        ],
      ),
    ],
  };
}

function bitWidthCapacityProblem(): Problem {
  return {
    id: "bit-width-capacity",
    title: "Your turn: n-bit capacity and maximum unsigned value",
    intro: "A hardware counter uses ${nBits}$ unsigned bits, shown below with every bit set HIGH.",
    generate: (rng) => ({ ...pick(rng, UNSIGNED_WIDTH_SETS) }),
    schematic: (v) => {
      const width = v.nBits!;
      return {
        kind: "bit-grid",
        volts: 0,
        resistors: [],
        bitGrid: {
          title: `${width}-bit unsigned ceiling`,
          bits: Array.from({ length: width }, () => 1 as Bit),
          signed: false,
          highlightMask: Array.from({ length: width }, () => true),
          caption: `All ${width} bits set HIGH (1)`,
        },
        note: `${width}-bit unsigned register with every bit set to 1`,
      };
    },
    steps: [
      num(
        "pattern-count",
        "How many distinct bit patterns (including $0$) can a ${nBits}$-bit register distinguish?",
        "",
        [
          "Each added bit doubles how many patterns the register can hold.",
          "Raise two to the register's bit width.",
          "Compute two raised to the power {nBits}.",
        ],
        "Each of the ${nBits}$ bits has $2$ choices, yielding $2^{{nBits}}$ distinct patterns.",
        "2^nBits",
        [
          {
            value: "2 * nBits",
            message: "Combinations double with every bit (exponential in 2), rather than growing linearly as 2 times {nBits}.",
          },
          {
            value: "nBits^2",
            message: "Put the bit width {nBits} in the exponent of 2, not as the base.",
          },
          {
            value: "2^(nBits - 1)",
            message: "That is the weight of the leftmost bit alone, which accounts for only half of the patterns.",
          },
        ],
      ),
      num(
        "max-unsigned",
        "Because unsigned counting starts at $0$, what is the largest decimal integer this ${nBits}$-bit register can represent?",
        "",
        [
          "Count all patterns from step 1, then account for zero taking the first slot.",
          "Maximum unsigned n-bit value equals total patterns minus one.",
          "Subtract one from your step 1 total.",
        ],
        "Counting $0$ through the top leaves $N_{\\max} = 2^{{nBits}} - 1$.",
        "2^nBits - 1",
        [
          {
            value: "2^nBits",
            message: "That is the total count of patterns including zero. Since counting starts at 0, the maximum integer is 1 smaller.",
          },
          {
            value: "2^(nBits - 1)",
            message: "That is only the single leftmost bit's weight; when all bits are 1, sum every column down to bit 0.",
          },
          {
            value: "2^(nBits - 1) - 1",
            message: "That is the ceiling for a signed two's-complement number, not an unsigned register.",
          },
        ],
      ),
    ],
  };
}

// --- Lesson 2 problems (Hexadecimal: four bits per digit) ---

function binaryToHexAndDecProblem(): Problem {
  return {
    id: "binary-to-hex-and-dec",
    title: "Guided: from 8-bit binary to hex and decimal",
    intro: "Group the $8$-bit register ${b7}{b6}{b5}{b4}\\,{b3}{b2}{b1}{b0}_2$ into two $4$-bit nibbles to translate it cleanly into hexadecimal and decimal.",
    generate: (rng) => {
      const s = pick(rng, BIN_TO_HEX_SETS);
      const hiNibble = 12;
      const byteVal = hiNibble * 16 + s.loNibble;
      const bits = toUnsignedBits(byteVal, 8);
      return { ...s, hiNibble, byteVal, ...namedBits("b", bits) };
    },
    schematic: (v) => ({
      kind: "bit-grid",
      volts: 0,
      resistors: [],
      bitGrid: {
        title: "Byte grouped into two 4-bit nibbles",
        bits: readBits(v, "b", 8),
        signed: false,
        highlightMask: [true, true, true, true, false, false, false, false],
        caption: "Left nibble highlighted, right nibble unhighlighted",
      },
      note: `8-bit register ${readBits(v, "b", 8).join("")} split into upper and lower 4-bit nibbles`,
    }),
    steps: [
      choice(
        "bin-to-hex",
        "Convert each $4$-bit nibble independently using weights $8, 4, 2, 1$ (with $10=\\text{A}, 11=\\text{B}, 12=\\text{C}, 13=\\text{D}, 14=\\text{E}, 15=\\text{F}$). Which hexadecimal byte matches this register?",
        [
          { id: "exact", label: "0xC{loNibble}" },
          { id: "misread-a", label: "0xA{loNibble}" },
          { id: "misread-d", label: "0xD{loNibble}" },
          { id: "swap", label: "0x{loNibble}C" },
        ],
        "exact",
        [
          "Decode the left four bits and right four bits separately, each with weights 8, 4, 2, 1.",
          "The upper nibble 1100 equals 8 + 4 = 12; match 12 to its hex letter A=10, B=11, C=12.",
          "Pair the third hex letter (for twelve) on the left with {loNibble} on the right.",
        ],
        "Upper nibble $1100_2 = 12 = \\text{C}$ and lower nibble equals ${loNibble}$, giving $\\text{0xC}{loNibble}$.",
        {
          "misread-a": "Hex letter A stands for 10 (1010 in binary). Here bits 3 and 2 are HIGH (8 + 4 = 12), which maps to C.",
          "misread-d": "Hex letter D stands for 13 (1101 in binary). Here bit 0 of the upper nibble is LOW, giving 12 (C).",
          swap: "You reversed the nibble order—the highlighted upper four bits go first on the left, and the lower four bits go second.",
        },
      ),
      num(
        "hex-to-dec",
        "Now convert that hexadecimal byte $\\text{0xC}{loNibble}$ into an unsigned decimal integer.",
        "",
        [
          "Each position in base 16 scales by a power of sixteen.",
          "Multiply the upper hex digit's numeric value (twelve) by sixteen, then add the lower digit.",
          "Compute twelve times sixteen plus {loNibble}.",
        ],
        "$\\text{0xC}{loNibble} = 12 \\times 16 + {loNibble} = {byteVal}$.",
        "hiNibble * 16 + loNibble",
        [
          {
            value: "hiNibble * 10 + loNibble",
            message: "Hexadecimal places scale by 16, not 10. Multiply 12 by 16 instead of 10.",
          },
          {
            value: "10 * 16 + loNibble",
            message: "Letter C equals 12 in hex (A is 10, B is 11, C is 12), not 10.",
          },
          {
            value: "hiNibble + loNibble",
            message: "Do not add the two hex digits straight together—the left digit sits in the sixteens place.",
          },
        ],
      ),
    ],
  };
}

function hexToBinaryAndDecProblem(): Problem {
  return {
    id: "hex-to-binary-and-dec",
    title: "Your turn: expand hexadecimal to binary and decimal",
    intro: "A logic probe displays the hexadecimal byte $\\text{0x}{hiNibble}\\text{E}$. Expand both nibbles to bits, then find the decimal equivalent.",
    generate: (rng) => {
      const s = pick(rng, HEX_TO_BIN_SETS);
      const loNibble = 14;
      const byteVal = s.hiNibble * 16 + loNibble;
      const bits = toUnsignedBits(byteVal, 8);
      return { ...s, loNibble, byteVal, ...namedBits("b", bits) };
    },
    steps: [
      choice(
        "hex-to-bin",
        "Which $8$-bit binary string equals $\\text{0x}{hiNibble}\\text{E}$?",
        [
          { id: "exact", label: "{b7}{b6}{b5}{b4} {b3}{b2}{b1}{b0}" },
          { id: "e-as-15", label: "{b7}{b6}{b5}{b4} 1111" },
          { id: "e-as-12", label: "{b7}{b6}{b5}{b4} 1100" },
          { id: "swap", label: "1110 {b7}{b6}{b5}{b4}" },
        ],
        "exact",
        [
          "Write each hex digit as its own 4-bit binary nibble using weights 8, 4, 2, 1.",
          "Convert {hiNibble} into the upper nibble and E (fourteen = 8 + 4 + 2) into the lower nibble.",
          "Place the 4-bit pattern for {hiNibble} on the left and the 4-bit pattern for fourteen (ending in zero) on the right.",
        ],
        "Upper digit ${hiNibble} \\to {b7}{b6}{b5}{b4}_2$ and $\\text{E} = 14 \\to 1110_2$, yielding ${b7}{b6}{b5}{b4}\\,{b3}{b2}{b1}{b0}_2$.",
        {
          "e-as-15": "1111 equals 15, which is hex F. Letter E equals 14, leaving bit 0 at 0.",
          "e-as-12": "1100 equals 12, which is hex C. Letter E equals 14 (8 + 4 + 2).",
          swap: "Do not swap the nibbles—the left hex digit {hiNibble} belongs in the upper four bits, and E belongs in the lower four bits.",
        },
      ),
      num(
        "hex-dec-value",
        "What is the unsigned decimal value of $\\text{0x}{hiNibble}\\text{E}$?",
        "",
        [
          "Multiply the sixteens digit by sixteen and add the ones digit.",
          "Remember that hex letter E stands for fourteen (one below F).",
          "Compute {hiNibble} times sixteen plus fourteen.",
        ],
        "$\\text{0x}{hiNibble}\\text{E} = {hiNibble} \\times 16 + 14 = {byteVal}$.",
        "hiNibble * 16 + loNibble",
        [
          {
            value: "hiNibble * 10 + loNibble",
            message: "Hexadecimal is base 16, not base 10—multiply {hiNibble} by 16 instead of 10.",
          },
          {
            value: "hiNibble * 16 + 10",
            message: "Letter E equals 14, not 10 (A is 10, B is 11, C is 12, D is 13, E is 14).",
          },
          {
            value: "hiNibble + loNibble",
            message: "Account for place value: multiply the left hex digit {hiNibble} by 16 before adding 14.",
          },
        ],
      ),
    ],
  };
}

// --- Lesson 3 problems (Signed numbers and two's complement) ---

function twosDecodeByteProblem(): Problem {
  return {
    id: "twos-decode-byte",
    title: "Guided: decode an 8-bit two's-complement byte",
    intro: "Read the $8$-bit signed register ${b7}{b6}{b5}{b4}\\,{b3}{b2}{b1}{b0}_2$ by separating the negative MSB from the positive lower seven bits.",
    generate: (rng) => {
      const s = pick(rng, TWOS_DECODE_SETS);
      const bits = toTwosBits(s.signedVal, 8);
      return { ...s, ...namedBits("b", bits) };
    },
    schematic: (v) => ({
      kind: "bit-grid",
      volts: 0,
      resistors: [],
      bitGrid: {
        title: "8-bit two's-complement register",
        bits: readBits(v, "b", 8),
        signed: true,
        highlightMask: [true, false, false, false, false, false, false, false],
        caption: "Highlighted MSB carries weight -128",
      },
      note: `8-bit signed two's-complement register showing ${readBits(v, "b", 8).join("")}`,
    }),
    steps: [
      num(
        "low7-sum",
        "Ignoring the highlighted MSB for a moment, sum only the lower seven positive bits ${b6}{b5}{b4}\\,{b3}{b2}{b1}{b0}$ (weights $64, 32, 16, 8, 4, 2, 1$). What positive number do those lower seven bits add up to?",
        "",
        [
          "Only add the weights (64, 32, 16, 8, 4, 2, 1) where the lower seven bits are HIGH.",
          "Leave out the -128 MSB weight in this first step.",
          "Sum the active positive weights across bits 6 down to 0.",
        ],
        "The lower seven bits ${b6}{b5}{b4}{b3}{b2}{b1}{b0}_2$ add up to $+{low7}$.",
        "low7",
        [
          {
            value: "128 + low7",
            message: "Do not include +128 here—ignore the MSB in step 1 and sum only bits 6 down to 0.",
          },
          {
            value: "128 - low7",
            message: "Read the lower seven bits directly as positive weights rather than subtracting from 128.",
          },
          {
            value: "low7 - 128",
            message: "Save the -128 MSB weight for step 2; step 1 asks only for the positive sum of bits 6 down to 0.",
          },
        ],
      ),
      num(
        "signed-value",
        "Now include the highlighted MSB ($1$, carrying weight $-128$). Combining $-128$ with your positive sum from step 1, what signed decimal integer is stored in this register?",
        "",
        [
          "In two's complement, the leftmost bit subtracts 128 while all remaining bits still add positively.",
          "Add -128 to your positive lower-seven-bit sum from step 1.",
          "Compute negative one hundred twenty-eight plus {low7}.",
        ],
        "$N_{\\text{signed}} = -128 + {low7} = {signedVal}$.",
        "low7 - 128",
        [
          {
            value: "128 + low7",
            message: "That reads the MSB as +128 (unsigned). In two's complement, an MSB of 1 contributes -128.",
          },
          {
            value: "-low7",
            message: "Two's complement is not sign-magnitude—the lower seven bits are not the magnitude after a minus sign. Add -128 to {low7}.",
          },
          {
            value: "128 - low7",
            message: "Check the sign: because the -128 MSB outweighs +{low7}, the signed result must be negative.",
          },
        ],
      ),
    ],
  };
}

function twosMsbAndRangeProblem(): Problem {
  return {
    id: "twos-msb-and-range",
    title: "Guided: MSB weight and n-bit signed range",
    intro: "In an $n$-bit two's-complement register, the MSB carries weight $-2^{n-1}$ while the remaining $n-1$ bits carry positive weights.",
    generate: (rng) => ({ ...pick(rng, TWOS_MSB_SETS) }),
    schematic: (v) => {
      const width = v.nBits!;
      const bits: Bit[] = [1, ...Array.from({ length: width - 1 }, () => 0 as Bit)];
      const mask = [true, ...Array.from({ length: width - 1 }, () => false)];
      return {
        kind: "bit-grid",
        volts: 0,
        resistors: [],
        bitGrid: {
          title: `${width}-bit signed MSB-only pattern`,
          bits,
          signed: true,
          highlightMask: mask,
          caption: `Only bit ${width - 1} (MSB) is HIGH`,
        },
        note: `${width}-bit two's-complement register with only the MSB set to 1`,
      };
    },
    steps: [
      num(
        "msb-weight",
        "The ${nBits}$-bit signed register above has $1$ in its MSB and $0$ in every lower bit. What signed decimal value (the MSB weight $-2^{n-1}$) does this pattern represent?",
        "",
        [
          "Only the leftmost bit is 1, so the value equals the MSB weight alone.",
          "For an n-bit two's-complement register, the MSB weight is negative two to the power (n minus 1).",
          "Evaluate minus two raised to the power ({nBits} - 1).",
        ],
        "With ${nBits}$ bits, the MSB carries weight $-2^{{{nBits}-1}}$.",
        "-(2^(nBits - 1))",
        [
          {
            value: "2^(nBits - 1)",
            message: "The magnitude is right, but in signed two's complement the MSB weight is negative.",
          },
          {
            value: "-(2^nBits)",
            message: "The exponent on the leftmost bit is ({nBits} - 1), not {nBits}.",
          },
          {
            value: "-(2^(nBits - 1)) + 1",
            message: "The lowest signed value has all lower bits at 0, giving the full -2^(n-1) without adding 1.",
          },
        ],
      ),
      num(
        "signed-max",
        "What is the largest positive signed integer that this same ${nBits}$-bit two's-complement register can represent (with MSB $= 0$ and all remaining bits $= 1$)?",
        "",
        [
          "To maximize a signed two's-complement number, keep the negative MSB at 0 and set all other bits to 1.",
          "With the lower (n - 1) bits all HIGH, the sum equals two to the (n - 1) minus one.",
          "Subtract one from the magnitude of the MSB weight you just found.",
        ],
        "Setting MSB $= 0$ and the lower ${nBits}-1$ bits to $1$ reaches $2^{{{nBits}-1}} - 1$.",
        "2^(nBits - 1) - 1",
        [
          {
            value: "2^(nBits - 1)",
            message: "With the MSB held at 0, the lower (n-1) bits sum to one less than 2^(n-1), not 2^(n-1).",
          },
          {
            value: "2^nBits - 1",
            message: "That is the unsigned maximum where the MSB adds positively. In two's complement, MSB=1 makes the number negative.",
          },
          {
            value: "2^(nBits - 2)",
            message: "Sum all lower (n-1) bits, not only bit (n-2) alone.",
          },
        ],
      ),
    ],
  };
}

function twosEncodeNegativeProblem(): Problem {
  return {
    id: "twos-encode-negative",
    title: "Your turn: encode a negative integer in two's complement",
    intro: "Start from the positive $8$-bit magnitude $+{magVal}$ shown below, then encode $-{magVal}$ in $8$-bit two's complement.",
    generate: (rng) => {
      const s = pick(rng, TWOS_ENCODE_SETS);
      const mag = s.magVal;
      const posBits = toUnsignedBits(mag, 8);
      const twosBits = toTwosBits(-mag, 8);
      const onesBits = toUnsignedBits((~mag) & 0xff, 8);
      const signMagBits = toUnsignedBits(128 + mag, 8);
      return {
        ...s,
        ...namedBits("p", posBits),
        ...namedBits("t", twosBits),
        ...namedBits("o", onesBits),
        ...namedBits("s", signMagBits),
      };
    },
    schematic: (v) => ({
      kind: "bit-grid",
      volts: 0,
      resistors: [],
      bitGrid: {
        title: `Starting positive magnitude (+${v.magVal})`,
        bits: readBits(v, "p", 8),
        signed: false,
        highlightMask: Array.from({ length: 8 }, () => false),
        caption: `Invert all 8 bits of +${v.magVal} and add 1 to encode -${v.magVal}`,
      },
      note: `Positive 8-bit magnitude +${v.magVal} shown as ${readBits(v, "p", 8).join("")}`,
    }),
    steps: [
      choice(
        "encode-twos",
        "Which $8$-bit pattern correctly encodes $-{magVal}$ in two's complement?",
        [
          { id: "twos", label: "{t7}{t6}{t5}{t4} {t3}{t2}{t1}{t0}" },
          { id: "ones", label: "{o7}{o6}{o5}{o4} {o3}{o2}{o1}{o0}" },
          { id: "signmag", label: "{s7}{s6}{s5}{s4} {s3}{s2}{s1}{s0}" },
          { id: "unsigned", label: "{p7}{p6}{p5}{p4} {p3}{p2}{p1}{p0}" },
        ],
        "twos",
        [
          "Take the positive 8-bit pattern shown above and apply the two-step negation rule.",
          "Invert every bit (0 becomes 1, 1 becomes 0), then add 1 to the rightmost bit.",
          "Look for the pattern that equals inverted bits plus one, rather than stopping after flipping bits or flipping only the MSB.",
        ],
        "Start from $+{magVal} = {p7}{p6}{p5}{p4}\\,{p3}{p2}{p1}{p0}_2$, invert all bits to ${o7}{o6}{o5}{o4}\\,{o3}{o2}{o1}{o0}_2$, and add $1$ to get ${t7}{t6}{t5}{t4}\\,{t3}{t2}{t1}{t0}_2$.",
        {
          ones: "You stopped at one's complement (inverting all bits without adding 1). Always add 1 at the end for two's complement.",
          signmag: "Flipping only the leftmost bit produces sign-magnitude (-128 + {magVal}), not -{magVal} in two's complement.",
          unsigned: "That is still the positive magnitude +{magVal} with MSB = 0.",
        },
      ),
      num(
        "verify-low7",
        "Verify your encoding with place weights: since the MSB contributes $-128$, what positive number must the lower seven bits add up to so that $-128 + \\text{remainder} = -{magVal}$?",
        "",
        [
          "Set -128 plus the lower-seven-bit remainder equal to -{magVal}.",
          "Solve remainder = 128 - {magVal}.",
          "Subtract {magVal} from one hundred twenty-eight.",
        ],
        "The lower seven bits hold $128 - {magVal}$, so $-128 + (128 - {magVal}) = -{magVal}$.",
        "128 - magVal",
        [
          {
            value: "128 + magVal",
            message: "Adding {magVal} to 128 gives the unsigned sign-magnitude integer, not the lower seven bits needed for -128 + remainder = -{magVal}.",
          },
          {
            value: "256 - magVal",
            message: "256 - {magVal} includes the MSB (+128). Step 2 asks only for the positive remainder in the lower seven bits.",
          },
          {
            value: "magVal",
            message: "If the lower seven bits held {magVal}, the signed total would be -128 + {magVal} instead of -{magVal}.",
          },
        ],
      ),
    ],
  };
}

// --- Lesson 4 problems (Binary addition, subtraction, and overflow) ---

function unsignedWrapCarryProblem(): Problem {
  return {
    id: "unsigned-wrap-carry",
    title: "Guided: 8-bit unsigned addition and carry wrap-around",
    intro: "An $8$-bit unsigned ALU adds two bytes: $A = {aVal}$ and $B = {bVal}$. Watch what stays inside the $8$-bit result register shown below.",
    generate: (rng) => {
      const s = pick(rng, ADD_WRAP_SETS);
      const rawSum = s.aVal + s.bVal;
      const wrapped = rawSum & 0xff;
      const bits = toUnsignedBits(wrapped, 8);
      return { ...s, rawSum, wrapped, ...namedBits("s", bits) };
    },
    schematic: (v) => ({
      kind: "bit-grid",
      volts: 0,
      resistors: [],
      bitGrid: {
        title: "Wrapped 8-bit ALU sum register",
        bits: readBits(v, "s", 8),
        signed: false,
        highlightMask: Array.from({ length: 8 }, () => false),
        caption: `Result of ${v.aVal} + ${v.bVal} mod 256 (carry bit past bit 7 dropped)`,
      },
      note: `8-bit ALU sum register holding ${readBits(v, "s", 8).join("")} after adding ${v.aVal} and ${v.bVal}`,
    }),
    steps: [
      num(
        "raw-sum",
        "Before any fixed-width truncation, what is the full arithmetic sum ${aVal} + {bVal}$?",
        "",
        [
          "Add the two unsigned operands normally in decimal.",
          "Sum {aVal} and {bVal} without wrapping at 256 yet.",
          "Combine {aVal} plus {bVal}.",
        ],
        "The full mathematical sum is ${aVal} + {bVal} = {rawSum}$, which needs a $9$th bit ($256$) to fit.",
        "aVal + bVal",
        [
          {
            value: "aVal + bVal - 256",
            message: "That is the wrapped 8-bit register value. Step 1 asks for the full untruncated sum first.",
          },
          {
            value: "aVal - bVal",
            message: "This step adds the two operands together rather than subtracting.",
          },
          {
            value: "255",
            message: "An ordinary binary adder wraps modulo 256 rather than clamping at 255—enter the raw sum first.",
          },
        ],
      ),
      num(
        "wrapped-byte",
        "Because an $8$-bit register drops the $256$ carry bit out of bit $7$, what unsigned decimal value remains stored in the register (${s7}{s6}{s5}{s4}\\,{s3}{s2}{s1}{s0}_2$)?",
        "",
        [
          "Subtract one full 8-bit modulus (256) from the full sum, or decode the 8 bits shown above.",
          "Wrapped 8-bit sum = (raw sum) mod 256 = raw sum - 256.",
          "Subtract two hundred fifty-six from your step 1 sum.",
        ],
        "Dropping the $256$ carry-out leaves ${rawSum} - 256 = {wrapped}$ ($={s7}{s6}{s5}{s4}\\,{s3}{s2}{s1}{s0}_2$).",
        "aVal + bVal - 256",
        [
          {
            value: "aVal + bVal",
            message: "That full sum exceeds 255 and cannot fit in 8 bits—subtract 256 for the dropped carry bit.",
          },
          {
            value: "aVal + bVal - 255",
            message: "An 8-bit register wraps modulo 256 (two to the eighth), not 255.",
          },
          {
            value: "aVal + bVal - 128",
            message: "Carry out of bit 7 carries weight 256, not 128.",
          },
        ],
      ),
      choice(
        "carry-flag",
        "For unsigned addition on ${aVal} + {bVal}$, what does the ALU report for carry-out $C_{\\text{out}}$ and unsigned validity?",
        [
          { id: "cout1-ovf", label: "C_out = 1, and unsigned overflow occurred because the sum exceeded 255" },
          { id: "cout0-ok", label: "C_out = 0, and the 8-bit register holds the exact unsigned sum" },
          { id: "cout1-ok", label: "C_out = 1, which automatically doubles the 8-bit register ceiling to 511" },
          { id: "cout0-wrap", label: "C_out = 0 because wrapping below 256 clears the carry-out bit" },
        ],
        "cout1-ovf",
        [
          "Ask whether the true sum pushed a carry bit out past bit 7 (weight 256).",
          "In unsigned addition, a carry out of the MSB (C_out = 1) directly signals unsigned overflow.",
          "Choose the option noting that C_out is HIGH and unsigned arithmetic overflowed the 8-bit limit.",
        ],
        "Because ${aVal} + {bVal} \\ge 256$, bit $7$ pushes a carry out ($C_{\\text{out}} = 1$), flagging unsigned overflow.",
        {
          "cout0-ok": "The true sum exceeded 255, so a carry bit was pushed out past bit 7 (C_out = 1) and the 8-bit answer wrapped.",
          "cout1-ok": "C_out is 1, which warns firmware that the 8-bit register lost the 256 bit—it does not expand the register width.",
          "cout0-wrap": "Wrapping happens precisely because the carry-out bit (C_out = 1) left the 8-bit register.",
        },
      ),
    ],
  };
}

function signedOverflowTrapProblem(): Problem {
  return {
    id: "signed-overflow-trap",
    title: "Your turn: signed overflow with zero carry-out",
    intro: "An $8$-bit two's-complement adder computes $+{aVal} + (+{bVal})$. The resulting bits sit in the register below.",
    generate: (rng) => {
      const s = pick(rng, SIGNED_OVERFLOW_SETS);
      const rawSum = s.aVal + s.bVal;
      const signedRes = rawSum - 256;
      const bits = toUnsignedBits(rawSum, 8);
      return { ...s, rawSum, signedRes, ...namedBits("r", bits) };
    },
    schematic: (v) => ({
      kind: "bit-grid",
      volts: 0,
      resistors: [],
      bitGrid: {
        title: `8-bit sum register for +${v.aVal} + (+${v.bVal})`,
        bits: readBits(v, "r", 8),
        signed: true,
        highlightMask: [true, false, false, false, false, false, false, false],
        caption: "MSB flipped to 1 despite two positive inputs",
      },
      note: `8-bit two's-complement register showing ${readBits(v, "r", 8).join("")} with MSB highlighted`,
    }),
    steps: [
      num(
        "unsigned-sum",
        "First find the raw $8$-bit unsigned sum of ${aVal} + {bVal}$ (between $0$ and $255$).",
        "",
        [
          "Both numbers are below 128, so their sum stays below 256.",
          "Add {aVal} and {bVal} directly.",
          "Sum {aVal} plus {bVal}.",
        ],
        "The raw 8-bit pattern equals ${aVal} + {bVal} = {rawSum}$ (fitting within $0\\dots 255$ without a 9th carry bit).",
        "aVal + bVal",
        [
          {
            value: "aVal + bVal - 256",
            message: "That is the signed two's-complement reading. Step 1 asks for the raw unsigned byte value (0 to 255).",
          },
          {
            value: "aVal - bVal",
            message: "Add the two positive inputs together rather than subtracting.",
          },
          {
            value: "127",
            message: "Standard adders wrap past +127 instead of saturating—compute the actual sum {aVal} + {bVal}.",
          },
        ],
      ),
      num(
        "signed-interp",
        "Because the highlighted MSB flipped to $1$ in the register above, read that exact same bit pattern as $8$-bit two's complement. What signed decimal number does the register now represent?",
        "",
        [
          "Turning the MSB from +128 into -128 lowers an unsigned byte value by 256.",
          "Subtract 256 from your raw unsigned sum in step 1.",
          "Take the step 1 sum minus two hundred fifty-six.",
        ],
        "With MSB $= 1$, the signed value is ${rawSum} - 256 = {signedRes}$.",
        "aVal + bVal - 256",
        [
          {
            value: "aVal + bVal",
            message: "That is the unsigned value. Because the MSB is 1, subtract 256 to convert to two's complement.",
          },
          {
            value: "aVal + bVal - 128",
            message: "Flipping the MSB weight from +128 to -128 shifts the value by 256, not 128.",
          },
          {
            value: "256 - (aVal + bVal)",
            message: "Check the sign: because -128 outweighs the lower seven bits, the two's-complement reading must be negative.",
          },
        ],
      ),
      choice(
        "overflow-flags",
        "Compare the carry-out flag $C_{\\text{out}}$ and signed overflow flag $V$ for $+{aVal} + (+{bVal})$:",
        [
          { id: "c0-v1", label: "C_out = 0 (no carry past bit 7), signed overflow V = 1 (two positives gave a negative)" },
          { id: "c1-v1", label: "C_out = 1 (carry past bit 7), signed overflow V = 1" },
          { id: "c0-v0", label: "C_out = 0, so signed overflow V = 0 (no error)" },
          { id: "c1-v0", label: "C_out = 1, signed overflow V = 0 (only unsigned wrapped)" },
        ],
        "c0-v1",
        [
          "Check two separate questions: did the sum reach 256 or more (C_out), and did two same-sign inputs flip sign (V)?",
          "Since the raw sum stayed below 256, C_out is 0; yet adding two positives wrapped past +127 into a negative bit pattern.",
          "Pick the option with C_out cleared and signed overflow set because two positives produced a negative result.",
        ],
        "The raw sum stayed under $256$ so $C_{\\text{out}} = 0$, while crossing $+127$ turned two positives negative so $V = 1$.",
        {
          "c1-v1": "The raw sum stayed under 256, so no carry left bit 7 (C_out = 0).",
          "c0-v0": "C_out = 0 only proves unsigned bounds held—signed two's complement still overflowed past +127 (V = 1).",
          "c1-v0": "Both flags are flipped here: the sum stayed under 256 (C_out = 0), and signed bounds broke (V = 1).",
        },
      ),
    ],
  };
}

function subWithCarryProblem(): Problem {
  return {
    id: "sub-with-carry-no-overflow",
    title: "Your turn: subtraction via two's complement",
    intro: "To compute ${posB} - {negMag}$ inside an $8$-bit adder, hardware adds $+{posB}$ and the two's-complement encoding of $-{negMag}$.",
    generate: (rng) => {
      const s = pick(rng, SUB_CANCEL_SETS);
      const diff = s.posB - s.negMag;
      const negByte = 256 - s.negMag;
      const bits = toTwosBits(diff, 8);
      return { ...s, diff, negByte, ...namedBits("d", bits) };
    },
    schematic: (v) => ({
      kind: "bit-grid",
      volts: 0,
      resistors: [],
      bitGrid: {
        title: `8-bit result for ${v.posB} + (-${v.negMag})`,
        bits: readBits(v, "d", 8),
        signed: true,
        highlightMask: [true, false, false, false, false, false, false, false],
        caption: "Carry-out past bit 7 discarded; MSB stays 0",
      },
      note: `8-bit two's-complement result ${readBits(v, "d", 8).join("")} after subtracting ${v.negMag} from ${v.posB}`,
    }),
    steps: [
      num(
        "neg-operand-byte",
        "First encode $-{negMag}$ as an $8$-bit two's-complement byte. What unsigned integer ($0$ to $255$) corresponds to that $8$-bit pattern?",
        "",
        [
          "In 8-bit two's complement, -x has unsigned byte value 256 - x (or invert bits of +x and add 1).",
          "Subtract the magnitude {negMag} from two hundred fifty-six.",
          "Compute two hundred fifty-six minus {negMag}.",
        ],
        "$-{negMag}$ in $8$-bit two's complement has unsigned bit weight $256 - {negMag} = {negByte}$.",
        "256 - negMag",
        [
          {
            value: "128 + negMag",
            message: "128 + {negMag} is sign-magnitude, not two's complement. Subtract {negMag} from 256.",
          },
          {
            value: "128 - negMag",
            message: "Subtracting from 128 gives only the lower seven bits—include the 128 weight of the MSB (256 - {negMag}).",
          },
          {
            value: "negMag",
            message: "Passing +{negMag} directly would add instead of subtract. Encode -{negMag} as 256 - {negMag}.",
          },
        ],
      ),
      choice(
        "sub-flags",
        "Adding $+{posB}$ and that two's-complement byte yields a $9$-bit sum above $255$, leaving the exact difference in the $8$-bit register above. What are $C_{\\text{out}}$ and signed overflow $V$?",
        [
          { id: "c1-v0", label: "C_out = 1 (carry out past bit 7), signed overflow V = 0 (opposite-sign addition is exact)" },
          { id: "c1-v1", label: "C_out = 1, so signed overflow V = 1 (carry-out broke signed arithmetic)" },
          { id: "c0-v0", label: "C_out = 0 (no carry past bit 7), signed overflow V = 0" },
          { id: "c0-v1", label: "C_out = 0, signed overflow V = 1 (result wrapped below -128)" },
        ],
        "c1-v0",
        [
          "Check whether +{posB} plus (256 - {negMag}) exceeds 255 to determine C_out.",
          "Adding a positive and a negative number in two's complement can never overflow signed bounds (V = 0).",
          "Choose the option where carry-out occurred past bit 7 yet signed overflow stayed clear.",
        ],
        "Because ${posB} + (256 - {negMag}) \\ge 256$, $C_{\\text{out}} = 1$ drops cleanly and leaves $+{diff}$ with $V = 0$.",
        {
          "c1-v1": "Carry-out does NOT mean signed overflow! Adding opposite-sign numbers never overflows signed two's complement (V = 0).",
          "c0-v0": "Because {posB} > {negMag}, {posB} + (256 - {negMag}) is strictly over 256, so a carry bit did exit bit 7 (C_out = 1).",
          "c0-v1": "Neither flag matches: the 9-bit sum crossed 255 (C_out = 1), and the signed difference stayed cleanly in bounds (V = 0).",
        },
      ),
    ],
  };
}

// --- Lesson 5 (Boss: the 8-bit telemetry register) ---

function bossNegativeFrameProblem(): Problem {
  return {
    id: "boss-negative-frame",
    title: "Boss part 1: telemetry channel A (signed offset underflow)",
    intro: "Telemetry channel A captures the $8$-bit register ${b7}{b6}{b5}{b4}\\,{b3}{b2}{b1}{b0}_2$ shown below.",
    generate: (rng) => {
      const s = pick(rng, BOSS_NEG_SETS);
      const hiNibble = 11;
      const unsignedVal = hiNibble * 16 + s.loNibble;
      const signedVal = unsignedVal - 256;
      const wrappedAfterOffset = signedVal - s.offsetMag + 256;
      const bits = toUnsignedBits(unsignedVal, 8);
      const offBits = toTwosBits(-s.offsetMag, 8);
      return {
        ...s,
        hiNibble,
        unsignedVal,
        signedVal,
        wrappedAfterOffset,
        ...namedBits("b", bits),
        ...namedBits("off", offBits),
      };
    },
    schematic: (v) => ({
      kind: "bit-grid",
      volts: 0,
      resistors: [],
      bitGrid: {
        title: "Telemetry channel A (8-bit register)",
        bits: readBits(v, "b", 8),
        signed: true,
        highlightMask: [true, false, false, false, false, false, false, false],
        caption: "Decode unsigned, signed, and hex; then apply offset",
      },
      note: `Telemetry channel A 8-bit register holding ${readBits(v, "b", 8).join("")}`,
    }),
    steps: [
      num(
        "unsigned-byte",
        "Read the register ${b7}{b6}{b5}{b4}\\,{b3}{b2}{b1}{b0}_2$ as an unsigned $8$-bit integer ($0$ to $255$).",
        "",
        [
          "Sum the positive powers of two (128, 64, 32, 16, 8, 4, 2, 1) where the bit is HIGH.",
          "Group into upper nibble times sixteen plus lower nibble.",
          "Add eleven times sixteen to the lower four bits {loNibble}.",
        ],
        "Summing active weights gives $11 \\times 16 + {loNibble} = {unsignedVal}$.",
        "hiNibble * 16 + loNibble",
        [
          {
            value: "hiNibble * 16 + loNibble - 256",
            message: "That is the signed two's-complement reading. Step 1 asks for the unsigned integer from 0 to 255.",
          },
          {
            value: "hiNibble + loNibble",
            message: "Scale the upper nibble by 16 before adding the lower nibble {loNibble}.",
          },
          {
            value: "10 * 16 + loNibble",
            message: "Check bits 7 down to 4 (1011): 8 + 2 + 1 equals 11, not 10.",
          },
        ],
      ),
      num(
        "signed-byte",
        "Now interpret that exact same $8$-bit register as a signed two's-complement number.",
        "",
        [
          "The MSB is HIGH, so its weight flips from +128 to -128.",
          "Subtract 256 from your unsigned byte value in step 1.",
          "Take your step 1 unsigned value minus two hundred fifty-six.",
        ],
        "With MSB $= 1$, the signed value is ${unsignedVal} - 256 = {signedVal}$.",
        "hiNibble * 16 + loNibble - 256",
        [
          {
            value: "hiNibble * 16 + loNibble",
            message: "You entered the unsigned value again. Subtract 256 because the MSB carries weight -128.",
          },
          {
            value: "hiNibble * 16 + loNibble - 128",
            message: "Flipping +128 to -128 changes the value by 256, not 128.",
          },
          {
            value: "256 - (hiNibble * 16 + loNibble)",
            message: "Check the sign: because the -128 MSB outweighs the lower seven bits, the signed value is negative.",
          },
        ],
      ),
      choice(
        "hex-byte",
        "Select the compact hexadecimal representation of telemetry register ${b7}{b6}{b5}{b4}\\,{b3}{b2}{b1}{b0}_2$:",
        [
          { id: "exact", label: "0xB{loNibble}" },
          { id: "swap", label: "0x{loNibble}B" },
          { id: "off-c", label: "0xC{loNibble}" },
          { id: "off-a", label: "0xA{loNibble}" },
        ],
        "exact",
        [
          "Split the eight bits into upper and lower 4-bit nibbles.",
          "Upper nibble 1011 equals 8 + 2 + 1 = 11; match 11 to its hex letter.",
          "Place the second hex letter (after A=10) in the upper digit and the lower nibble on the right.",
        ],
        "Upper nibble $1011_2 = 11 = \\text{B}$ and lower nibble $= {loNibble}$, giving $\\text{0xB}{loNibble}$.",
        {
          swap: "Do not swap the two nibbles—the upper four bits come first on the left.",
          "off-c": "Hex C is 12 (1100 in binary), whereas 1011 equals 11 (B).",
          "off-a": "Hex A is 10 (1010 in binary), missing bit 0 of the upper nibble (1011 = 11 = B).",
        },
      ),
      num(
        "offset-result",
        "Firmware adds a negative calibration offset of $-{offsetMag}$ (${off7}{off6}{off5}{off4}\\,{off3}{off2}{off1}{off0}_2$) using an $8$-bit adder. What signed decimal value ends up stored in the $8$-bit result register?",
        "",
        [
          "First find the true sum of your step 2 signed value and the negative offset.",
          "Because that sum falls below -128, an 8-bit two's-complement adder wraps around by adding 256.",
          "Add your step 2 signed number and -{offsetMag}, then add two hundred fifty-six to wrap back into 8 bits.",
        ],
        "True sum is ${signedVal} - {offsetMag}$; wrapping modulo $256$ gives $+{wrappedAfterOffset}$ in the $8$-bit register.",
        "hiNibble * 16 + loNibble - 256 - offsetMag + 256",
        [
          {
            value: "hiNibble * 16 + loNibble - 256 - offsetMag",
            message: "That true sum falls below -128 and cannot fit in 8 bits. Wrap modulo 256 by adding 256.",
          },
          {
            value: "hiNibble * 16 + loNibble - 256 + offsetMag",
            message: "The calibration offset is negative (-{offsetMag}), not positive (+{offsetMag}).",
          },
          {
            value: "-128",
            message: "An ordinary two's-complement adder wraps modulo 256 rather than clamping at -128.",
          },
        ],
      ),
      choice(
        "offset-overflow",
        "Did signed overflow occur when adding $-{offsetMag}$ to channel A, and why?",
        [
          { id: "ovf-yes", label: "Yes, signed overflow V = 1: adding two negatives wrapped below -128 into a positive register value" },
          { id: "no-same", label: "No, signed overflow V = 0 because two negative inputs always stay negative" },
          { id: "no-cout", label: "No, signed overflow V = 0 because the adder produced C_out = 1" },
          { id: "no-unsigned", label: "No, signed overflow V = 0; only unsigned math overflows" },
        ],
        "ovf-yes",
        [
          "Compare the signs of both inputs against the sign of the 8-bit result you just computed.",
          "Two negative operands summed to a positive stored value—the classic signed overflow signature.",
          "Pick the option confirming signed overflow because two negatives crossed -128 into positive territory.",
        ],
        "Adding two negative numbers produced a positive $8$-bit pattern, so signed overflow occurred ($V = 1$).",
        {
          "no-same": "Look at step 4's result: it turned positive because the sum went below -128, which breaks signed bounds (V = 1).",
          "no-cout": "Carry-out C_out = 1 does NOT prevent signed overflow—watch the sign bit flip from two negative inputs to a positive output.",
          "no-unsigned": "Signed two's complement has strict bounds (-128 to +127) and overflows whenever same-sign inputs flip sign.",
        },
      ),
    ],
  };
}

function bossPositiveFrameProblem(): Problem {
  return {
    id: "boss-positive-frame",
    title: "Boss part 2: telemetry channel B (positive offset wrap)",
    intro: "Telemetry channel B captures the $8$-bit register ${b7}{b6}{b5}{b4}\\,{b3}{b2}{b1}{b0}_2$ shown below.",
    generate: (rng) => {
      const s = pick(rng, BOSS_POS_SETS);
      const loNibble = 14;
      const unsignedVal = s.hiNibble * 16 + loNibble;
      const signedAfterOffset = unsignedVal + s.offsetPos - 256;
      const bits = toUnsignedBits(unsignedVal, 8);
      return { ...s, loNibble, unsignedVal, signedAfterOffset, ...namedBits("b", bits) };
    },
    schematic: (v) => ({
      kind: "bit-grid",
      volts: 0,
      resistors: [],
      bitGrid: {
        title: "Telemetry channel B (8-bit register)",
        bits: readBits(v, "b", 8),
        signed: true,
        highlightMask: [true, false, false, false, false, false, false, false],
        caption: "Decode unsigned and hex; then apply positive offset",
      },
      note: `Telemetry channel B 8-bit register holding ${readBits(v, "b", 8).join("")}`,
    }),
    steps: [
      num(
        "unsigned-byte",
        "Decode the register ${b7}{b6}{b5}{b4}\\,{b3}{b2}{b1}{b0}_2$ as an unsigned (and here equal signed) integer.",
        "",
        [
          "Multiply the upper nibble by sixteen and add the lower nibble.",
          "The lower nibble 1110 equals fourteen (8 + 4 + 2).",
          "Compute {hiNibble} times sixteen plus fourteen.",
        ],
        "With upper nibble ${hiNibble}$ and lower nibble $1110_2 = 14$, the byte equals ${hiNibble} \\times 16 + 14 = {unsignedVal}$.",
        "hiNibble * 16 + loNibble",
        [
          {
            value: "hiNibble * 16 + 10",
            message: "Lower nibble 1110 equals 14 (8 + 4 + 2), not 10.",
          },
          {
            value: "hiNibble * 10 + loNibble",
            message: "Upper nibble sits at bit weight 16, not 10.",
          },
          {
            value: "hiNibble + loNibble",
            message: "Scale the upper nibble {hiNibble} by 16 before adding 14.",
          },
        ],
      ),
      choice(
        "hex-byte",
        "Select the hexadecimal representation of channel B (${b7}{b6}{b5}{b4}\\,{b3}{b2}{b1}{b0}_2$):",
        [
          { id: "exact", label: "0x{hiNibble}E" },
          { id: "swap", label: "0xE{hiNibble}" },
          { id: "off-f", label: "0x{hiNibble}F" },
          { id: "off-c", label: "0x{hiNibble}C" },
        ],
        "exact",
        [
          "Convert the upper four bits to {hiNibble} and the lower four bits 1110 to a hex letter.",
          "1110 equals 14, which is one step below F (15).",
          "Keep {hiNibble} as the left digit and pair it with the hex letter for fourteen.",
        ],
        "Upper nibble equals ${hiNibble}$ and lower nibble $1110_2 = 14 = \\text{E}$, giving $\\text{0x}{hiNibble}\\text{E}$.",
        {
          swap: "Keep the upper nibble {hiNibble} on the left and the lower nibble on the right.",
          "off-f": "Hex F is 1111 (15). Here bit 0 is LOW (1110 = 14 = E).",
          "off-c": "Hex C is 1100 (12), whereas 1110 equals 14 (E).",
        },
      ),
      num(
        "offset-signed",
        "Next, firmware adds a positive calibration offset of $+{offsetPos}$ inside an $8$-bit two's-complement adder. What signed decimal value sits in the $8$-bit result register afterward?",
        "",
        [
          "First find the raw unsigned sum (which stays under 256), then note that its MSB turns HIGH.",
          "When a raw 8-bit sum exceeds 127, convert to signed two's complement by subtracting 256.",
          "Add your step 1 byte value and {offsetPos}, then subtract two hundred fifty-six.",
        ],
        "The raw sum ${unsignedVal} + {offsetPos}$ crosses $+127$, giving signed value $({unsignedVal} + {offsetPos}) - 256 = {signedAfterOffset}$.",
        "hiNibble * 16 + loNibble + offsetPos - 256",
        [
          {
            value: "hiNibble * 16 + loNibble + offsetPos",
            message: "That is the unsigned sum. Because bit 7 turned HIGH, subtract 256 to read the signed value.",
          },
          {
            value: "hiNibble * 16 + loNibble + offsetPos - 128",
            message: "Converting an MSB=1 byte from unsigned to signed subtracts 256, not 128.",
          },
          {
            value: "127",
            message: "Standard two's-complement adders wrap past +127 instead of saturating at 127.",
          },
        ],
      ),
      choice(
        "offset-flags",
        "Which flag summary describes that $+{offsetPos}$ addition on channel B?",
        [
          { id: "c0-v1", label: "C_out = 0 and signed overflow V = 1: two positives wrapped past +127 into a negative bit pattern" },
          { id: "c1-v1", label: "C_out = 1 and signed overflow V = 1" },
          { id: "c0-v0", label: "C_out = 0 and signed overflow V = 0 (both unsigned and signed stayed valid)" },
          { id: "c1-v0", label: "C_out = 1 and signed overflow V = 0" },
        ],
        "c0-v1",
        [
          "Check unsigned capacity (255) separately from signed capacity (+127).",
          "The raw sum stayed under 256 so C_out stayed 0, yet two positives produced a negative result.",
          "Pick the option with C_out equal to zero and signed overflow active.",
        ],
        "The raw sum stayed below $256$ ($C_{\\text{out}} = 0$), while exceeding $+127$ flipped the sign bit ($V = 1$).",
        {
          "c1-v1": "The raw sum did not reach 256, so no carry exited bit 7 (C_out = 0).",
          "c0-v0": "Although C_out = 0, two positive numbers summed to a negative two's-complement value, so signed overflow V = 1.",
          "c1-v0": "Both flags are inverted: the sum stayed under 256 (C_out = 0), while signed bounds failed (V = 1).",
        },
      ),
    ],
  };
}
