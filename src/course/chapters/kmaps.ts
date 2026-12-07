import type { Chapter, Lesson, SchematicSpec } from "../types";

export const KMAPS_FOOTER =
  "Voltage Academy is a practice companion to your college coursework, not a replacement for it.";

/** Extra XP when the boss lesson is cleared with at least one step earned without "Show me". */
export const KMAPS_BOSS_BONUS = 48;

export const BCD_DONT_CARES = [10, 11, 12, 13, 14, 15] as const;

export const MINTERM_INDEX_SETS = [
  { setIdx: 0, tA: 0, tB: 1, tC: 1, minterms: [0, 2, 3, 5, 7] },
  { setIdx: 1, tA: 1, tB: 0, tC: 0, minterms: [1, 4, 6] },
  { setIdx: 2, tA: 1, tB: 0, tC: 1, minterms: [0, 1, 3, 4, 5, 7] },
  { setIdx: 3, tA: 1, tB: 1, tC: 0, minterms: [0, 2, 6] },
  { setIdx: 4, tA: 1, tB: 1, tC: 1, minterms: [1, 2, 4, 5, 7] },
  { setIdx: 5, tA: 0, tB: 1, tC: 0, minterms: [0, 1, 2, 3, 6, 7] },
] as const;

export const SOP_POS_MAP_MINTERMS = [0, 2, 5, 7] as const;
export const SOP_POS_TEST_ROWS = [2, 3, 4, 5, 6, 7] as const;

export const THREE_VAR_GROUP_SETS = [
  { setIdx: 0, minterms: [0, 1, 2, 3, 5], maxGroup: 4, varsDropped: 2, minTerms: 2, minLiterals: 3 },
  { setIdx: 1, minterms: [0, 2, 4, 6, 7], maxGroup: 4, varsDropped: 2, minTerms: 2, minLiterals: 3 },
  { setIdx: 2, minterms: [1, 3, 5, 6, 7], maxGroup: 4, varsDropped: 2, minTerms: 2, minLiterals: 3 },
  { setIdx: 3, minterms: [0, 2, 5], maxGroup: 2, varsDropped: 1, minTerms: 2, minLiterals: 5 },
  { setIdx: 4, minterms: [1, 5, 6], maxGroup: 2, varsDropped: 1, minTerms: 2, minLiterals: 5 },
  { setIdx: 5, minterms: [2, 3, 4, 6], maxGroup: 2, varsDropped: 1, minTerms: 2, minLiterals: 4 },
] as const;

export const THREE_VAR_WRAP_MINTERMS = [0, 2, 3, 4, 6] as const;
export const THREE_VAR_WRAP_TEST_ROWS = [2, 3, 4, 5, 6, 7] as const;

export const FOUR_VAR_GROUP_SETS = [
  { setIdx: 0, minterms: [0, 2, 5, 7, 8, 10, 13, 15], maxGroup: 4, minTerms: 2, minLiterals: 4 },
  { setIdx: 1, minterms: [0, 1, 2, 3, 5, 7, 8, 9, 10, 11], maxGroup: 8, minTerms: 2, minLiterals: 3 },
  { setIdx: 2, minterms: [0, 2, 4, 6, 8, 10, 12, 14, 15], maxGroup: 8, minTerms: 2, minLiterals: 4 },
  { setIdx: 3, minterms: [0, 2, 4, 5, 8, 10, 12, 13], maxGroup: 4, minTerms: 2, minLiterals: 4 },
  { setIdx: 4, minterms: [0, 1, 2, 4, 5, 6, 10, 11, 14, 15], maxGroup: 4, minTerms: 3, minLiterals: 6 },
] as const;

export const FOUR_VAR_CORNER_MINTERMS = [0, 1, 2, 7, 8, 9, 10, 15] as const;
export const FOUR_VAR_CORNER_TEST_ROWS = [2, 3, 5, 7, 9, 10, 11, 14, 15] as const;

export const BCD_DETECTOR_SETS = [
  {
    setIdx: 0,
    title: "BCD detector: digits 8 or 9",
    minterms: [8, 9],
    maxNoX: 2,
    maxWithX: 8,
    litNoX: 3,
    litWithX: 1,
  },
  {
    setIdx: 1,
    title: "BCD detector: digits 4, 5, 6, or 7",
    minterms: [4, 5, 6, 7],
    maxNoX: 4,
    maxWithX: 8,
    litNoX: 2,
    litWithX: 1,
  },
  {
    setIdx: 2,
    title: "BCD detector: digits 5 through 9",
    minterms: [5, 6, 7, 8, 9],
    maxNoX: 2,
    maxWithX: 8,
    litNoX: 9,
    litWithX: 5,
  },
  {
    setIdx: 3,
    title: "BCD detector: odd digits 5, 7, or 9",
    minterms: [5, 7, 9],
    maxNoX: 2,
    maxWithX: 4,
    litNoX: 7,
    litWithX: 4,
  },
  {
    setIdx: 4,
    title: "BCD detector: multiples of 3 (3, 6, 9)",
    minterms: [3, 6, 9],
    maxNoX: 1,
    maxWithX: 4,
    litNoX: 12,
    litWithX: 8,
  },
] as const;

export const BCD_GE6_MINTERMS = [6, 7, 8, 9] as const;
export const BCD_TEST_DIGITS = [2, 3, 4, 5, 6, 7, 8, 9] as const;

export const SEG_E_MINTERMS = [0, 2, 6, 8] as const;
export const SEG_A_MINTERMS = [0, 2, 3, 5, 6, 7, 8, 9] as const;
export const SEG_B_MINTERMS = [0, 1, 2, 3, 4, 7, 8, 9] as const;
export const SEG_A_TEST_DIGITS = [2, 3, 4, 4, 5, 6, 7, 8, 9] as const;

function kmapSpec(
  vars: 2 | 3 | 4,
  minterms: readonly number[],
  title: string,
  note: string,
  dontCares?: readonly number[],
  subtitle?: string,
): SchematicSpec {
  const varNames = vars === 2 ? ["A", "B"] : vars === 3 ? ["A", "B", "C"] : ["A", "B", "C", "D"];
  return {
    kind: "kmap",
    volts: 0,
    resistors: [],
    kmap: {
      vars,
      varNames,
      minterms: [...minterms],
      dontCares: dontCares ? [...dontCares] : undefined,
      title,
      subtitle,
      showIndices: true,
    },
    note,
  };
}

function bits3(idx: number) {
  return { eA: (idx >> 2) & 1, eB: (idx >> 1) & 1, eC: idx & 1 };
}

function bits4(idx: number) {
  return { bA: (idx >> 3) & 1, bB: (idx >> 2) & 1, bC: (idx >> 1) & 1, bD: idx & 1 };
}

const mintermsSopPosLesson: Lesson = {
  id: "minterms-sop-pos",
  title: "Minterms, maxterms, SOP and POS",
  minutes: 14,
  summary: "Read canonical Sum-of-Products from the 1-rows and Product-of-Sums from the 0-rows of any truth table.",
  kind: "play",
  blocks: [
    { type: "art", art: "sop-pos" },
    {
      type: "p",
      text: "Every row in a truth table has a binary address. With three inputs $(A, B, C)$, row $5$ is $(1, 0, 1)$ because $1\\cdot 4 + 0\\cdot 2 + 1\\cdot 1 = 5$. A minterm $m_k$ is the single AND-product that outputs $1$ on row $k$ and $0$ on every other row. To make every literal equal $1$ on that row, leave $1$-bits plain and complement $0$-bits: $m_5 = A B' C$.",
    },
    {
      type: "math",
      tex: "m_5 = A B' C, \\qquad F = \\sum m(0, 2, 5, 7)",
    },
    {
      type: "p",
      text: "OR-ing together all the minterms where $F = 1$ gives the canonical Sum of Products (SOP). Now flip the lens to the rows where $F = 0$. A maxterm $M_k$ is an OR-clause that outputs $0$ only on row $k$, so the rule reverses: $0$-bits stay plain and $1$-bits get complemented. For row $4$ $(1, 0, 0)$, $M_4 = (A' + B + C)$, which equals $0 + 0 + 0 = 0$ at $(1, 0, 0)$ and $1$ everywhere else. AND-ing every $0$-row maxterm produces the canonical Product of Sums (POS).",
    },
    {
      type: "math",
      tex: "M_4 = (A' + B + C), \\qquad |\\text{minterms}| + |\\text{maxterms}| = 2^n",
    },
    {
      type: "callout",
      title: "Why minterms and maxterms always split the table",
      text: "In a completely specified $n$-variable truth table, every one of the $2^n$ rows is either a $1$ (SOP minterm) or a $0$ (POS maxterm). Knowing the minterm list automatically tells you the maxterm list—and before simplification, every canonical minterm carries all $n$ variables as literals.",
    },
    {
      type: "callout",
      title: "Before you start",
      text: KMAPS_FOOTER,
    },
  ],
  problems: [
    {
      id: "minterm-index-and-count",
      title: "Guided: decode a row and count canonical terms",
      intro: "The 3-variable map below displays a completely specified function $F(A, B, C)$ with {numOnes} cells equal to $1$.",
      generate: (rng) => {
        const s = rng.pick(MINTERM_INDEX_SETS);
        return {
          setIdx: s.setIdx,
          tA: s.tA,
          tB: s.tB,
          tC: s.tC,
          numOnes: s.minterms.length,
        };
      },
      schematic: (v) => {
        const s = MINTERM_INDEX_SETS[v.setIdx!]!;
        return kmapSpec(
          3,
          s.minterms,
          `F(A, B, C) = Σm(${s.minterms.join(", ")})`,
          `3-variable K-map for F(A, B, C) with minterms ${s.minterms.join(", ")}`,
        );
      },
      steps: [
        {
          kind: "number",
          id: "minterm-idx",
          prompt: "What is the minterm index $k$ (the subscript in $m_k$) for the input row $(A, B, C) = ({tA}, {tB}, {tC})$?",
          unit: "",
          hints: [
            "Read the three bits A, B, C as a 3-bit unsigned binary number, with A as the most significant bit.",
            "In binary place value, A has weight 4, B has weight 2, and C has weight 1.",
            "Multiply A by four, B by two, and C by one, then add those weighted values together.",
          ],
          solution: "Using binary weights $(4, 2, 1)$ on $({tA}, {tB}, {tC})$ gives $k = 4({tA}) + 2({tB}) + {tC}$.",
          expect: "4 * tA + 2 * tB + tC",
          mistakes: [
            {
              value: "tA + tB + tC",
              message: "Adding the raw bits ignores place value. Weight A by 4, B by 2, and C by 1.",
            },
            {
              value: "7 - (4 * tA + 2 * tB + tC)",
              message: "That is the index for the flipped bits (A', B', C'). Keep A, B, and C as given.",
            },
            {
              value: "4 * tA + 2 * tB + tC + 1",
              message: "Minterm numbering starts at m0 for (0, 0, 0), not m1—subtract 1 for zero-based binary indexing.",
            },
          ],
        },
        {
          kind: "number",
          id: "maxterm-count",
          prompt: "This 3-variable function has {numOnes} minterms ($1$-cells). How many maxterms appear in its canonical POS expression $\\prod M(\\dots)$?",
          unit: "",
          hints: [
            "Canonical POS has one maxterm clause for every row where F = 0.",
            "A 3-variable truth table has 2^3 = 8 total rows, split between 1s and 0s.",
            "Subtract the count of highlighted 1-cells from the total number of cells in a three-variable table.",
          ],
          solution: "There are $2^3 = 8$ rows total and {numOnes} of them are $1$, leaving $8 - {numOnes}$ rows with $F = 0$ (maxterms).",
          expect: "8 - numOnes",
          mistakes: [
            {
              value: "numOnes",
              message: "That counts the 1-rows (minterms for SOP). POS multiplies one maxterm for each 0-row.",
            },
            {
              value: "8",
              message: "8 is the total number of rows in the table. Subtract the 1-rows to count only the 0-rows.",
            },
            {
              value: "3 * numOnes",
              message: "That counts the total literals in canonical SOP, not the number of maxterm clauses.",
            },
          ],
        },
        {
          kind: "number",
          id: "canonical-literals",
          prompt: "Before any K-map grouping, how many total literals appear across all {numOnes} minterms in the canonical SOP?",
          unit: "",
          hints: [
            "Every canonical minterm must name every input variable (plain or complemented).",
            "In a 3-variable function, each minterm has 3 literals.",
            "Multiply the number of minterms by the number of variables per minterm.",
          ],
          solution: "Each of the {numOnes} minterms uses all $3$ variables, so canonical SOP needs $3 \\times {numOnes}$ literals.",
          expect: "3 * numOnes",
          mistakes: [
            {
              value: "numOnes",
              message: "That is the number of AND terms. Each 3-variable minterm contains all three literals.",
            },
            {
              value: "3 + numOnes",
              message: "Multiply the number of minterms by the number of variables in each minterm rather than adding them.",
            },
            {
              value: "8 - numOnes",
              message: "That is the number of 0-rows (maxterms), not the canonical SOP literal count.",
            },
          ],
        },
      ],
    },
    {
      id: "sop-pos-form",
      title: "Your turn: match minterms, maxterms, and evaluate",
      intro: "Inspect the map for $F(A, B, C) = \\sum m(0, 2, 5, 7)$ below, write a minterm and a maxterm, and test one input row.",
      generate: (rng) => {
        const idx = rng.pick(SOP_POS_TEST_ROWS);
        const { eA, eB, eC } = bits3(idx);
        const outVal = (SOP_POS_MAP_MINTERMS as readonly number[]).includes(idx) ? 1 : 0;
        return { eIdx: idx, eA, eB, eC, outVal };
      },
      schematic: () =>
        kmapSpec(
          3,
          SOP_POS_MAP_MINTERMS,
          "F(A, B, C) = Σm(0, 2, 5, 7)",
          "3-variable K-map for F(A, B, C) = sum of minterms 0, 2, 5, 7",
        ),
      steps: [
        {
          kind: "choice",
          id: "minterm-expr",
          prompt: "Which product term is the minterm $m_5$ (row $A = 1, B = 0, C = 1$)?",
          choices: [
            { id: "abnc", label: "A·B'·C" },
            { id: "anbcn", label: "A'·B·C'" },
            { id: "or-form", label: "(A' + B + C')" },
            { id: "abc", label: "A·B·C" },
          ],
          correct: "abnc",
          hints: [
            "A minterm is an AND product that must equal 1 when A = 1, B = 0, and C = 1.",
            "Keep 1-bits uncomplemented and put a prime on 0-bits.",
            "In 101, only the middle variable is low, so only that middle letter gets complemented in the product.",
          ],
          solution: "Row $5$ is $101$: $A=1$ stays $A$, $B=0$ becomes $B'$, and $C=1$ stays $C$, giving $m_5 = A\\cdot B'\\cdot C$.",
          wrong: {
            anbcn: "That puts primes on the 1-bits instead of the 0-bits—that is m2 (010), not m5 (101).",
            "or-form": "That is an OR clause (maxterm M5), which evaluates to 0 at (1, 0, 1) instead of 1.",
            abc: "All three letters uncomplemented is m7 (111). Here B = 0, so B must be primed.",
          },
        },
        {
          kind: "choice",
          id: "maxterm-expr",
          prompt: "Row $4$ ($A = 1, B = 0, C = 0$) has output $F = 0$. Which maxterm $M_4$ equals $0$ on that exact row?",
          choices: [
            { id: "m4", label: "(A' + B + C)" },
            { id: "flipped", label: "(A + B' + C')" },
            { id: "prod", label: "A·B'·C'" },
            { id: "all-not", label: "(A' + B' + C')" },
          ],
          correct: "m4",
          hints: [
            "A maxterm is an OR sum where every literal must evaluate to 0 on row (1, 0, 0).",
            "Because it is an OR clause, the rule flips: complement the 1-bits and leave the 0-bits plain.",
            "In 100, only the leading variable is high, so only that first letter gets primed inside the OR clause.",
          ],
          solution: "At $(1, 0, 0)$, $A' = 0$, $B = 0$, and $C = 0$, so $(A' + B + C) = 0 + 0 + 0 = 0$.",
          wrong: {
            flipped: "Plug in (1, 0, 0): (1 + 1 + 1) = 1, not 0. For maxterms, complement the 1-bits so every term becomes 0.",
            prod: "That is the minterm m4 (an AND product), not a maxterm (an OR sum).",
            "all-not": "That evaluates to 0 only at (1, 1, 1), which is M7, not M4.",
          },
        },
        {
          kind: "number",
          id: "eval-row",
          prompt: "Look up input $(A, B, C) = ({eA}, {eB}, {eC})$ on the map for $F = \\sum m(0, 2, 5, 7)$. What is the output $F$ ($0$ or $1$)?",
          unit: "",
          hints: [
            "Convert the three input bits into their minterm index, then find that square on the K-map.",
            "Every cell inside Σm(0, 2, 5, 7) outputs high; every other cell outputs low.",
            "Locate cell m{eIdx} in the map above and read the digit printed inside that square.",
          ],
          solution: "Input $({eA}, {eB}, {eC})$ is minterm $m_{{eIdx}}$, whose cell on the map holds ${outVal}$.",
          expect: "outVal",
          mistakes: [
            {
              value: "1 - outVal",
              message: "Check cell m{eIdx} on the map again—you flipped 0 and 1.",
            },
            {
              value: "eIdx",
              message: "Enter the logic output in that cell (0 or 1), not the minterm index.",
            },
          ],
        },
      ],
    },
  ],
};

const kmapThreeVarLesson: Lesson = {
  id: "kmap-three-var",
  title: "Three-variable K-maps and Gray code",
  minutes: 15,
  summary: "Why columns run 00, 01, 11, 10, how opposite edges wrap around, and why each power-of-2 group drops variables.",
  kind: "play",
  blocks: [
    { type: "art", art: "kmap-3var" },
    {
      type: "p",
      text: "Two minterms merge by the Boolean rule $XY + XY' = X$ only when they differ in exactly one bit. If you listed the four $BC$ columns in plain binary $00, 01, 10, 11$, stepping from $01$ to $10$ flips two bits at once, breaking visual adjacency. Gray code ($00, 01, 11, 10$) fixes that: every touching pair of squares—and the left edge wrapping to the right edge—differs by just one bit.",
    },
    {
      type: "math",
      tex: "A B' C' + A B' C = A B'(C' + C) = A B'",
    },
    {
      type: "p",
      text: "A valid K-map loop must be a rectangle of $1$s (never any $0$s) whose cell count is a power of two: $1, 2, 4,$ or $8$. Overlapping loops is encouraged whenever it grows a group to a larger power of two, because every doubling eliminates one more variable:",
    },
    {
      type: "math",
      tex: "\\text{Group size } 2^k \\;\\Longrightarrow\\; k \\text{ variables dropped}, \\quad (n - k) \\text{ literals kept}",
    },
    {
      type: "callout",
      title: "Roll the map into a cylinder",
      text: "Column $00$ and column $10$ both have $C = 0$ and differ only in $B$. They are true neighbors! Always check the left and right borders together before settling for smaller groups.",
    },
  ],
  problems: [
    {
      id: "three-var-group-sizing",
      title: "Guided: size the largest group and count literals",
      intro: "Study the 3-variable Gray-code K-map below. Remember that columns $00$ and $10$ wrap around.",
      generate: (rng) => {
        const s = rng.pick(THREE_VAR_GROUP_SETS);
        return {
          setIdx: s.setIdx,
          numOnes: s.minterms.length,
          maxGroup: s.maxGroup,
          varsDropped: s.varsDropped,
          minTerms: s.minTerms,
          minLiterals: s.minLiterals,
        };
      },
      schematic: (v) => {
        const s = THREE_VAR_GROUP_SETS[v.setIdx!]!;
        return kmapSpec(
          3,
          s.minterms,
          `F(A, B, C) = Σm(${s.minterms.join(", ")})`,
          `3-variable K-map for F(A, B, C) = sum of minterms ${s.minterms.join(", ")}`,
        );
      },
      steps: [
        {
          kind: "number",
          id: "max-group",
          prompt: "What is the size (number of cells) of the largest valid power-of-2 group of $1$s on this map?",
          unit: "",
          hints: [
            "Valid groups are rectangles of 1s only, sized 1, 2, 4, or 8—and column 00 touches column 10.",
            "Check whether an entire row, two adjacent columns, or the two outer columns (00 and 10) are full of 1s.",
            "Find the biggest power-of-two rectangle containing no zeros, remembering the left-to-right wrap.",
          ],
          solution: "The largest valid power-of-2 rectangle of $1$s on this map covers ${maxGroup}$ cells.",
          expect: "maxGroup",
          mistakes: [
            {
              value: "numOnes",
              message: "All {numOnes} ones together do not form a valid power-of-2 rectangle. Pick a power of 2 (1, 2, 4, or 8) with no 0s.",
            },
            {
              value: "maxGroup / 2",
              message: "You can double that group! Check adjacent Gray-code columns, including the wrap from 00 to 10.",
            },
            {
              value: "maxGroup * 2",
              message: "A group that large would have to cover at least one 0-cell, which is not allowed.",
            },
          ],
        },
        {
          kind: "number",
          id: "vars-dropped",
          prompt: "How many variables does that {maxGroup}-cell group eliminate from its product term?",
          unit: "",
          hints: [
            "Every time a group doubles in size, one variable flips between 0 and 1 inside the group and drops out.",
            "Write the group size as 2^k: the exponent k is the number of variables eliminated.",
            "Find the exponent k such that two raised to the k equals {maxGroup}.",
          ],
          solution: "Since ${maxGroup} = 2^{{{varsDropped}}}$, the group eliminates ${varsDropped}$ variable(s) and leaves $3 - {varsDropped}$ literal(s).",
          expect: "varsDropped",
          mistakes: [
            {
              value: "3 - varsDropped",
              message: "That is the number of literals remaining in the term, not the number of variables eliminated.",
            },
            {
              value: "maxGroup",
              message: "A group of size 2^k eliminates k variables, not 2^k variables.",
            },
          ],
        },
        {
          kind: "number",
          id: "total-literals",
          prompt: "Cover every $1$ using the fewest, largest groups (overlapping is allowed). How many total literals appear in the minimal SOP?",
          unit: "",
          hints: [
            "After circling the largest group, cover any leftover 1 with the biggest possible valid group (even if it overlaps an already-covered 1).",
            "A 4-cell group contributes 1 literal, a 2-cell group contributes 2 literals, and an isolated 1 contributes 3 literals.",
            "Count the literals kept by each group in the minimal cover and add them together.",
          ],
          solution: "Covering all $1$s with the largest valid groups yields ${minTerms}$ product terms with ${minLiterals}$ total literals.",
          expect: "minLiterals",
          mistakes: [
            {
              value: "3 * numOnes",
              message: "That is the unsimplified canonical literal count (3 per minterm). Group adjacent 1s first.",
            },
            {
              value: "minTerms",
              message: "That counts the number of product terms, not the total literals summed across those terms.",
            },
          ],
        },
      ],
    },
    {
      id: "three-var-wrap-sop",
      title: "Your turn: simplify a wrap-around 3-variable map",
      intro: "Read off the minimal SOP for $F(A, B, C) = \\sum m(0, 2, 3, 4, 6)$ below, then check how many literals it saves and verify a test input.",
      generate: (rng) => {
        const idx = rng.pick(THREE_VAR_WRAP_TEST_ROWS);
        const { eA, eB, eC } = bits3(idx);
        const outVal = (THREE_VAR_WRAP_MINTERMS as readonly number[]).includes(idx) ? 1 : 0;
        return { eIdx: idx, eA, eB, eC, outVal };
      },
      schematic: () =>
        kmapSpec(
          3,
          THREE_VAR_WRAP_MINTERMS,
          "F(A, B, C) = Σm(0, 2, 3, 4, 6)",
          "3-variable K-map for F(A, B, C) = sum of minterms 0, 2, 3, 4, 6 with left-right edge wrap",
        ),
      steps: [
        {
          kind: "choice",
          id: "wrap-quad",
          prompt: "Columns $BC = 00$ and $BC = 10$ are completely filled with $1$s ($m_0, m_2, m_4, m_6$). Which single literal represents that wrap-around quad?",
          choices: [
            { id: "c-bar", label: "C'" },
            { id: "b-bar", label: "B'" },
            { id: "c", label: "C" },
            { id: "a-bar-c-bar", label: "A'·C'" },
          ],
          correct: "c-bar",
          hints: [
            "Look at all four cells in columns 00 and 10 and ask which variable never changes.",
            "Row A takes both 0 and 1, and B takes both 0 (in 00) and 1 (in 10), so only C stays fixed.",
            "Check the constant value held by C across both outer columns and write the matching single literal.",
          ],
          solution: "Across $m_0, m_2, m_4, m_6$, both $A$ and $B$ change while $C$ stays $0$, giving $C'$.",
          wrong: {
            "b-bar": "Between columns 00 and 10, B changes from 0 to 1, so B drops out. Look for the variable that stays 0.",
            c: "Both columns 00 and 10 have C = 0, not C = 1. A variable locked at 0 writes as complemented.",
            "a-bar-c-bar": "This 4-cell quad covers both rows A = 0 and A = 1, so A drops out too.",
          },
        },
        {
          kind: "choice",
          id: "minimal-sop",
          prompt: "Cell $m_3$ ($011$) is the only remaining $1$. Overlap it with its neighbor $m_2$ ($010$) to form the largest valid group. What is the minimal SOP for $F(A, B, C)$?",
          choices: [
            { id: "min", label: "C' + A'·B" },
            { id: "unshared", label: "C' + A'·B·C" },
            { id: "wrong-var", label: "C' + A·B" },
            { id: "too-big", label: "C' + B" },
          ],
          correct: "min",
          hints: [
            "Pair m3 (011) with m2 (010) in the top row—overlapping an already-covered 1 is always legal.",
            "Between 011 and 010, C flips from 1 to 0 and drops out, while A = 0 and B = 1 stay constant.",
            "Combine your wrap-around quad literal with the two-literal term from the top-row pair {m3, m2}.",
          ],
          solution: "Pairing $m_3$ with $m_2$ drops $C$ and yields $A'B$, so the minimal SOP is $F = C' + A'B$.",
          wrong: {
            unshared: "Leaving m3 by itself works logically, but overlapping m3 with m2 is legal and eliminates C.",
            "wrong-var": "Cells m3 and m2 sit in row A = 0 (not A = 1), so A must be complemented.",
            "too-big": "B alone covers cell m7 (111), which is a 0 on this map. Groups can never include 0s.",
          },
        },
        {
          kind: "number",
          id: "literals-saved",
          prompt: "Canonical SOP for these 5 minterms uses $5 \\times 3 = 15$ literals. How many literals did K-map minimization save?",
          unit: "",
          hints: [
            "Count the total literals in your minimal SOP first.",
            "Literals saved = canonical literals − minimal SOP literals.",
            "Subtract the literal count of C' + A'·B from fifteen.",
          ],
          solution: "Canonical SOP uses $15$ literals and $C' + A'B$ uses $3$, saving $15 - 3 = 12$ literals.",
          expect: "12",
          mistakes: [
            {
              value: "3",
              message: "3 is the number of literals remaining in C' + A'·B, not the number saved. Subtract from 15.",
            },
            {
              value: "15",
              message: "15 is the full canonical literal count before simplification. Subtract the 3 remaining literals.",
            },
            {
              value: "11",
              message: "Check the pair {m3, m2} again—overlapping drops C, leaving only 3 literals total instead of 4.",
            },
          ],
        },
        {
          kind: "number",
          id: "verify-row",
          prompt: "Quick verification: evaluate your minimal SOP $C' + A'B$ at $(A, B, C) = ({eA}, {eB}, {eC})$ ($m_{{eIdx}}$). What output ($0$ or $1$) does it give?",
          unit: "",
          hints: [
            "Substitute A, B, and C into each product term of C' + A'·B.",
            "An OR expression outputs high if at least one term is high, and low only if every term is low.",
            "Evaluate both terms on row m{eIdx} and cross-check against that square in the K-map.",
          ],
          solution: "At $({eA}, {eB}, {eC})$ ($m_{{eIdx}}$), $C' + A'B = {outVal}$, matching the K-map cell.",
          expect: "outVal",
          mistakes: [
            {
              value: "1 - outVal",
              message: "Check C' and A'·B on ({eA}, {eB}, {eC}) again and compare with cell m{eIdx} on the map.",
            },
            {
              value: "eIdx",
              message: "Enter the logic output (0 or 1), not the minterm index.",
            },
          ],
        },
      ],
    },
  ],
};

const kmapFourVarLesson: Lesson = {
  id: "kmap-four-var",
  title: "Four-variable K-maps and corner wraps",
  minutes: 16,
  summary: "Master 16-cell maps, 4-corner wrap-around quads, essential prime implicants, and literal savings.",
  kind: "play",
  blocks: [
    { type: "art", art: "kmap-4var" },
    {
      type: "p",
      text: "A 4-variable K-map puts $AB$ down the four rows in Gray order ($00, 01, 11, 10$) and $CD$ across the four columns in Gray order ($00, 01, 11, 10$). Now both pairs of opposite edges wrap around: top row $00$ touches bottom row $10$, and left column $00$ touches right column $10$.",
    },
    {
      type: "p",
      text: "Because top meets bottom and left meets right, the four outer corners ($m_0 = 0000$, $m_2 = 0010$, $m_8 = 1000$, $m_{10} = 1010$) touch each other in a single 4-cell quad! Across all four corners, $A$ and $C$ take every combination while $B = 0$ and $D = 0$ stay fixed, collapsing four minterms into two literals:",
    },
    {
      type: "math",
      tex: "m_0 + m_2 + m_8 + m_{10} = B' D'",
    },
    {
      type: "p",
      text: "To avoid redundant groups on larger maps, follow the prime implicant workflow. A prime implicant (PI) is a valid group that cannot expand into any larger power-of-2 group. An essential prime implicant (EPI) is a PI that covers at least one $1$-cell no other PI can reach. Always select every EPI first, then add the fewest extra PIs needed to cover any remaining $1$s.",
    },
    {
      type: "callout",
      title: "Four-variable group size cheat sheet",
      text: "Size $1 \\to 4$ literals · Size $2$ (pair) $\\to 3$ literals · Size $4$ (quad) $\\to 2$ literals · Size $8$ (octet: two adjacent rows or columns) $\\to 1$ literal.",
    },
  ],
  problems: [
    {
      id: "four-var-groups-and-savings",
      title: "Guided: minimize a 4-variable map and count literals saved",
      intro: "The 16-cell map below has {numOnes} cells marked $1$. Remember both top-bottom and left-right wraps.",
      generate: (rng) => {
        const s = rng.pick(FOUR_VAR_GROUP_SETS);
        return {
          setIdx: s.setIdx,
          numOnes: s.minterms.length,
          maxGroup: s.maxGroup,
          minTerms: s.minTerms,
          minLiterals: s.minLiterals,
        };
      },
      schematic: (v) => {
        const s = FOUR_VAR_GROUP_SETS[v.setIdx!]!;
        return kmapSpec(
          4,
          s.minterms,
          `F(A, B, C, D) = Σm(${s.minterms.join(", ")})`,
          `4-variable K-map for F(A, B, C, D) with minterms ${s.minterms.join(", ")}`,
        );
      },
      steps: [
        {
          kind: "number",
          id: "max-group",
          prompt: "What is the size of the largest valid power-of-2 group on this 4-variable K-map?",
          unit: "",
          hints: [
            "Check for 8-cell octets first (any two adjacent rows or two adjacent columns—including top+bottom or left+right wraps).",
            "If no 8-cell octet fits without hitting a 0, check for 4-cell quads (2×2 blocks, full rows/columns, or the 4 corners).",
            "Pick the largest power-of-two rectangle containing no zeros, checking edge wraps in both directions.",
          ],
          solution: "The largest valid power-of-2 group on this map covers ${maxGroup}$ cells.",
          expect: "maxGroup",
          mistakes: [
            {
              value: "numOnes",
              message: "The {numOnes} ones do not form a single valid power-of-2 rectangle. Look for an octet (8) or quad (4).",
            },
            {
              value: "maxGroup / 2",
              message: "A group twice that size exists! Check opposite edges wrapping top-to-bottom and left-to-right.",
            },
            {
              value: "16",
              message: "A 16-cell group only works when every single square on the map is 1.",
            },
          ],
        },
        {
          kind: "number",
          id: "min-literals",
          prompt: "After selecting the essential prime implicants to cover every $1$ with the fewest, largest groups, how many total literals appear in the minimal SOP?",
          unit: "",
          hints: [
            "In a 4-variable map, an octet (8) uses 1 literal, a quad (4) uses 2 literals, and a pair (2) uses 3 literals.",
            "Remember that overlapping already-covered 1s is legal if it turns a smaller group into a quad or octet.",
            "Sum the literal counts of each essential group in the minimal cover.",
          ],
          solution: "The minimal cover uses ${minTerms}$ prime implicants totaling ${minLiterals}$ literals.",
          expect: "minLiterals",
          mistakes: [
            {
              value: "4 * numOnes",
              message: "That is the canonical literal count before grouping (4 literals per minterm).",
            },
            {
              value: "minTerms",
              message: "That counts the number of product terms, not the total literals across those terms.",
            },
            {
              value: "minLiterals + 2",
              message: "One of your groups can expand further across a wrap or overlap an existing 1 to drop extra literals.",
            },
          ],
        },
        {
          kind: "number",
          id: "literals-saved",
          prompt: "Canonical SOP uses $4 \\times {numOnes}$ literals. How many literals did K-map minimization save?",
          unit: "",
          hints: [
            "First compute the unsimplified canonical count: 4 literals for each 1-cell.",
            "Literals saved = (4 × number of 1s) − minimal SOP literals.",
            "Subtract your minimal literal count from four times {numOnes}.",
          ],
          solution: "Canonical SOP needs $4 \\times {numOnes}$ literals and the minimal SOP needs ${minLiterals}$, saving $4({numOnes}) - {minLiterals}$ literals.",
          expect: "4 * numOnes - minLiterals",
          mistakes: [
            {
              value: "4 * numOnes",
              message: "That is the full canonical count. Subtract the literals remaining in the minimal SOP.",
            },
            {
              value: "minLiterals",
              message: "That is how many literals remain, not how many were saved.",
            },
            {
              value: "3 * numOnes - minLiterals",
              message: "Each minterm in a 4-variable map starts with 4 literals, not 3.",
            },
          ],
        },
      ],
    },
    {
      id: "four-var-corner-and-epi",
      title: "Your turn: corner wrap and essential prime implicants",
      intro: "Minimize $F(A, B, C, D) = \\sum m(0, 1, 2, 7, 8, 9, 10, 15)$ on the 4-variable map below, then verify your result on a test input.",
      generate: (rng) => {
        const idx = rng.pick(FOUR_VAR_CORNER_TEST_ROWS);
        const { bA, bB, bC, bD } = bits4(idx);
        const outVal = (FOUR_VAR_CORNER_MINTERMS as readonly number[]).includes(idx) ? 1 : 0;
        return { eIdx: idx, bA, bB, bC, bD, outVal };
      },
      schematic: () =>
        kmapSpec(
          4,
          FOUR_VAR_CORNER_MINTERMS,
          "F(A, B, C, D) = Σm(0, 1, 2, 7, 8, 9, 10, 15)",
          "4-variable K-map for F(A, B, C, D) = sum of minterms 0, 1, 2, 7, 8, 9, 10, 15",
        ),
      steps: [
        {
          kind: "choice",
          id: "corner-term",
          prompt: "All four outer corners ($m_0, m_2, m_8, m_{10}$) hold $1$. Which simplified product term represents that 4-corner wrap-around quad?",
          choices: [
            { id: "bn-dn", label: "B'·D'" },
            { id: "an-cn", label: "A'·C'" },
            { id: "b-d", label: "B·D" },
            { id: "bn-cn-dn", label: "B'·C'·D'" },
          ],
          correct: "bn-dn",
          hints: [
            "Compare the row labels 00 and 10, then compare the column labels 00 and 10.",
            "A flips between rows 00 and 10; C flips between columns 00 and 10. Keep the two variables that stay 0.",
            "In every corner cell, the second row variable and second column variable both remain low.",
          ],
          solution: "Across $0000, 0010, 1000, 1010$, both $B = 0$ and $D = 0$ stay fixed while $A$ and $C$ vary, giving $B'\\cdot D'$.",
          wrong: {
            "an-cn": "A flips between top row (00) and bottom row (10), and C flips between left column (00) and right column (10), so A and C drop out.",
            "b-d": "In the four corners, B and D are both 0 (not 1), so both letters must be complemented.",
            "bn-cn-dn": "A 4-cell quad in a 4-variable map drops two variables, leaving 2 literals. Here C changes between 00 and 10.",
          },
        },
        {
          kind: "choice",
          id: "minimal-sop",
          prompt: "Now cover the remaining $1$s: overlap $m_1, m_9$ with $m_0, m_8$ (top-bottom wrap quad) and pair $m_7$ with $m_{15}$. What is the complete minimal SOP?",
          choices: [
            { id: "min", label: "B'·D' + B'·C' + B·C·D" },
            { id: "no-overlap", label: "B'·D' + B'·C'·D + B·C·D" },
            { id: "bad-quad", label: "B'·D' + B'·C' + C·D" },
            { id: "unwrapped", label: "A'·B'·D' + A·B'·D' + B'·C' + B·C·D" },
          ],
          correct: "min",
          hints: [
            "There are three essential prime implicants: the 4-corner quad, the left two columns of rows 00 and 10, and the vertical pair {m7, m15}.",
            "Check each group's constant bits: {0, 1, 8, 9} keeps B = 0 and C = 0; {7, 15} keeps B = 1, C = 1, and D = 1.",
            "Combine the corner quad with the top-bottom left quad and the three-literal pair covering m7 and m15.",
          ],
          solution: "The three essential prime implicants are $B'D'$ (corners), $B'C'$ (cells $0,1,8,9$), and $BCD$ (cells $7,15$), giving $F = B'D' + B'C' + BCD$.",
          wrong: {
            "no-overlap": "Overlapping {m1, m9} with {m0, m8} expands that pair into a 4-cell quad, eliminating D.",
            "bad-quad": "C·D covers cells m3 and m11, which are both 0 on this map.",
            unwrapped: "A'·B'·D' and A·B'·D' wrap across the top and bottom rows and combine into a single term B'·D'.",
          },
        },
        {
          kind: "number",
          id: "eval-check",
          prompt: "Verify your minimal SOP on input $(A, B, C, D) = ({bA}, {bB}, {bC}, {bD})$ (minterm $m_{{eIdx}}$). What output ($0$ or $1$) does it produce?",
          unit: "",
          hints: [
            "Plug the four bits into B'·D', B'·C', and B·C·D.",
            "If any one of the three terms evaluates to true, the OR output is high; otherwise it is low.",
            "Evaluate the three terms for row m{eIdx} and confirm your result against that cell on the map.",
          ],
          solution: "At $({bA}, {bB}, {bC}, {bD})$ ($m_{{eIdx}}$), $B'D' + B'C' + BCD = {outVal}$, agreeing with the K-map.",
          expect: "outVal",
          mistakes: [
            {
              value: "1 - outVal",
              message: "Re-check B'·D', B'·C', and B·C·D on ({bA}, {bB}, {bC}, {bD}) and compare with cell m{eIdx}.",
            },
            {
              value: "eIdx",
              message: "Enter the logic output (0 or 1), not the minterm index.",
            },
          ],
        },
      ],
    },
  ],
};

const dontCaresDesignLesson: Lesson = {
  id: "dont-cares-design",
  title: "Don't-care conditions and word problems",
  minutes: 16,
  summary: "Use X cells only when they grow a group to a larger power of 2, and turn plain-English specs into minimal circuits.",
  kind: "play",
  blocks: [
    { type: "art", art: "dont-cares" },
    {
      type: "p",
      text: "Real digital systems often have input combinations that can never occur. A classic example is Binary-Coded Decimal (BCD): four bits $(A, B, C, D)$ represent decimal digits $0$ through $9$ ($0000$ to $1001$), while bit patterns $10$ through $15$ ($1010$ to $1111$) are never sent. Because the output on those impossible inputs does not matter, we mark them $X$ (don't-care) on the K-map.",
    },
    {
      type: "math",
      tex: "F(A, B, C, D) = \\sum m(\\text{required } 1\\text{s}) + d(10, 11, 12, 13, 14, 15)",
    },
    {
      type: "p",
      text: "The golden rule of don't-cares is simple: treat an $X$ as $1$ only when it expands a group of $1$s to a larger power of two. Never draw a group made exclusively of $X$s (that adds extra hardware for states that never happen), and leave leftover $X$s uncovered as $0$. For example, detecting BCD digits $8$ or $9$ ($m_8, m_9$) takes $A B' C'$ ($3$ literals) without don't-cares, but expands across $10$–$15$ into the 8-cell octet $A$—one wire and zero gates.",
    },
    {
      type: "callout",
      title: "Four steps from a word problem to minimal hardware",
      text: "1) Name the input bits from MSB to LSB and identify impossible states ($X$). 2) Mark the required $1$ states from the plain-English spec. 3) Plot $1$s and $X$s on the K-map and circle the largest valid power-of-2 groups covering every $1$. 4) Read off the minimal SOP and verify boundary inputs.",
    },
  ],
  problems: [
    {
      id: "bcd-detector-word-problem",
      title: "Guided: shrink a BCD detector with don't-cares",
      intro: "A 4-bit BCD digit $(A, B, C, D)$ encodes $0$–$9$, so states $10$–$15$ are marked $X$ on the map below. Compare grouping with $X$ locked out versus unlocked.",
      generate: (rng) => {
        const s = rng.pick(BCD_DETECTOR_SETS);
        return {
          setIdx: s.setIdx,
          numOnes: s.minterms.length,
          maxNoX: s.maxNoX,
          maxWithX: s.maxWithX,
          litNoX: s.litNoX,
          litWithX: s.litWithX,
        };
      },
      schematic: (v) => {
        const s = BCD_DETECTOR_SETS[v.setIdx!]!;
        return kmapSpec(
          4,
          s.minterms,
          s.title,
          `4-variable BCD K-map for ${s.title} with minterms ${s.minterms.join(", ")} and don't-cares 10 through 15`,
          BCD_DONT_CARES,
          "X = invalid BCD (10–15)",
        );
      },
      steps: [
        {
          kind: "number",
          id: "max-no-x",
          prompt: "First pretend every $X$ cell is $0$. What is the largest valid power-of-2 group you can make from the $1$s alone?",
          unit: "",
          hints: [
            "Ignore the yellow X cells completely for this step—only pure 1-cells may enter your rectangle.",
            "Check if the 1-cells form a 4-cell quad, a 2-cell pair, or stand alone as size 1.",
            "Find the biggest power-of-two rectangle containing strictly required high squares and no X or low squares.",
          ],
          solution: "Without don't-cares, the largest valid group of $1$s alone has size ${maxNoX}$.",
          expect: "maxNoX",
          mistakes: [
            {
              value: "maxWithX",
              message: "That group uses X cells! For this first step, treat every X as 0.",
            },
            {
              value: "6",
              message: "6 is the count of X cells (and not a power of 2). Group only the 1-cells here.",
            },
            {
              value: "0",
              message: "Even an isolated 1 still forms a valid 1-cell group—the largest group is at least 1.",
            },
          ],
        },
        {
          kind: "number",
          id: "max-with-x",
          prompt: "Now unlock the $X$ cells as optional helpers. What is the largest valid power-of-2 group that covers at least one $1$?",
          unit: "",
          hints: [
            "Let adjacent X cells in rows 11 and 10 join your 1-cells to grow a pair into a quad or an octet.",
            "Remember: top-to-bottom and left-to-right wraps still work when X cells sit on the border.",
            "Check whether an entire half-map octet or a four-cell quad fits across the high cells and X cells without touching any zeros.",
          ],
          solution: "With $X$ cells unlocked, the largest group covering at least one $1$ expands to size ${maxWithX}$.",
          expect: "maxWithX",
          mistakes: [
            {
              value: "maxNoX",
              message: "That still leaves the X cells out—expand your group into the adjacent X region to hit the next power of 2.",
            },
            {
              value: "16",
              message: "A 16-cell group would cover the 0-cells as well, which is illegal.",
            },
            {
              value: "6",
              message: "K-map groups must always be powers of 2 (1, 2, 4, 8, or 16), never 6.",
            },
          ],
        },
        {
          kind: "number",
          id: "lit-with-x",
          prompt: "Using the $X$ cells to make every group as large as possible (while never adding an $X$-only group), how many total literals are in the minimal SOP?",
          unit: "",
          hints: [
            "Cover every 1-cell with the largest valid group (using X cells whenever they grow a group), and ignore leftover X cells.",
            "An 8-cell octet gives 1 literal, a 4-cell quad gives 2 literals, and a 2-cell pair gives 3 literals.",
            "Add up the literal counts of only the groups needed to cover every required high square.",
          ],
          solution: "Using don't-cares cuts the literal count from ${litNoX}$ down to ${litWithX}$.",
          expect: "litWithX",
          mistakes: [
            {
              value: "litNoX",
              message: "That is the literal count without using the X cells. Expand into the X region to eliminate more variables.",
            },
            {
              value: "4 * numOnes",
              message: "That is the unsimplified canonical count (4 literals per 1-cell) before any K-map grouping.",
            },
          ],
        },
      ],
    },
    {
      id: "bcd-greater-than-five",
      title: "Your turn: design a 'digit ≥ 6' BCD alarm",
      intro: "A keypad outputs a 4-bit BCD digit $(A, B, C, D)$ for $0$–$9$ (with $10$–$15$ as don't-cares $X$). Design the minimal alarm circuit that outputs $1$ whenever the digit is $6$ or higher ($m_6, m_7, m_8, m_9$).",
      generate: (rng) => {
        const d = rng.pick(BCD_TEST_DIGITS);
        const { bA, bB, bC, bD } = bits4(d);
        const outVal = d >= 6 ? 1 : 0;
        return { d, bA, bB, bC, bD, outVal };
      },
      schematic: () =>
        kmapSpec(
          4,
          BCD_GE6_MINTERMS,
          "BCD alarm: digit ≥ 6  (Σm(6,7,8,9) + d(10–15))",
          "4-variable BCD K-map for digit greater than or equal to 6 with minterms 6, 7, 8, 9 and don't-cares 10 through 15",
          BCD_DONT_CARES,
          "X = invalid BCD (10–15)",
        ),
      steps: [
        {
          kind: "choice",
          id: "x-rule",
          prompt: "Which strategy handles the six $X$ cells ($10$–$15$) properly during minimization?",
          choices: [
            { id: "grow", label: "Include X cells only when they grow a group of 1s to a larger power of 2; leave unused X cells uncovered." },
            { id: "all-x", label: "Add extra groups until every single X cell is covered." },
            { id: "never-x", label: "Treat every X cell as 0 so the output stays conservative." },
            { id: "six-block", label: "Circle all six X cells together as a 6-cell group." },
          ],
          correct: "grow",
          hints: [
            "Don't-care means the circuit is allowed to output either 0 or 1 on those impossible states—whichever yields fewer gates.",
            "Every extra group costs hardware, so you only include an X when it enlarges a group that already contains a 1.",
            "Pick the rule that uses X cells purely as optional size-doublers and never forces coverage of leftover X cells.",
          ],
          solution: "Use $X$ cells strictly to expand groups of $1$s to larger powers of two; leftover $X$ cells stay $0$ for free.",
          wrong: {
            "all-x": "Don't-cares never need to be covered! Adding a group solely to cover X cells wastes gates.",
            "never-x": "Treating every X as 0 is logically valid, but it gives up the hardware savings that don't-cares offer.",
            "six-block": "Group sizes must always be powers of 2 (1, 2, 4, 8, 16), and you never group X cells alone.",
          },
        },
        {
          kind: "choice",
          id: "alarm-sop",
          prompt: "Using the $X$ cells to grow the largest valid groups covering $m_6, m_7, m_8, m_9$, what is the minimal SOP for the alarm?",
          choices: [
            { id: "min", label: "A + B·C" },
            { id: "no-x", label: "A·B'·C' + A'·B·C" },
            { id: "too-broad", label: "A + B" },
            { id: "missing-8", label: "B·C + A·D" },
          ],
          correct: "min",
          hints: [
            "Look at the bottom two rows (A = 1): cells 8, 9 are 1 and 10 through 15 are X—not a single 0 anywhere!",
            "Then look at cells 6 and 7: combine them with X cells 14 and 15 right below them to form a 4-cell quad.",
            "Read the single-literal octet for the bottom half and OR it with the two-literal quad covering m6, m7, m14, and m15.",
          ],
          solution: "Rows $AB = 11$ and $10$ form the octet $A$, and cells $\{6, 7, 14, 15\}$ form the quad $B\\cdot C$, giving $F = A + B\\cdot C$.",
          wrong: {
            "no-x": "That ignores the don't-cares! Including X cells expands A·B'·C' into the octet A and A'·B·C into the quad B·C.",
            "too-broad": "B is 1 on digits 4 (0100) and 5 (0101), which would falsely sound the alarm below 6.",
            "missing-8": "Check digit 8 (1000): B·C = 0 and A·D = 0, so digit 8 would fail to trigger the alarm.",
          },
        },
        {
          kind: "number",
          id: "eval-bcd",
          prompt: "Test your alarm $F = A + B\\cdot C$ on BCD digit ${d}$ (binary ${bA}{bB}{bC}{bD}$). What output ($0$ or $1$) does it produce?",
          unit: "",
          hints: [
            "Check whether the digit {d} satisfies the spec (at least 6), and double-check with the formula A + B·C.",
            "Evaluate A and B·C from the four input bits, then OR them together.",
            "Substitute the binary bits of digit {d} into A + B·C and check cell m{d} on the map.",
          ],
          solution: "Digit ${d}$ (${bA}{bB}{bC}{bD}$) gives $F = A + B\\cdot C = {outVal}$, matching the specification.",
          expect: "outVal",
          mistakes: [
            {
              value: "1 - outVal",
              message: "Check whether {d} is 6 or higher and re-evaluate A + B·C on ({bA}, {bB}, {bC}, {bD}).",
            },
            {
              value: "d",
              message: "Enter the binary alarm output (0 or 1), not the BCD digit itself.",
            },
          ],
        },
      ],
    },
  ],
};

const bossDisplayDecoderLesson: Lesson = {
  id: "boss-display-decoder",
  title: "Boss: the 7-segment display driver",
  minutes: 18,
  summary: "Design minimal combinational drivers for a BCD 7-segment display with don't-cares, count literals, and verify live digits.",
  kind: "play",
  boss: true,
  blocks: [
    { type: "art", art: "boss-sevenseg" },
    {
      type: "p",
      text: "A 7-segment LED display draws decimal digits $0$ through $9$ using seven bars labeled $a$ (top), $b$ (top-right), $c$ (bottom-right), $d$ (bottom), $e$ (bottom-left), $f$ (top-left), and $g$ (middle). A 4-bit BCD digit $(A, B, C, D)$ drives the decoder, where $A$ is the $8$s bit and $D$ is the $1$s bit. Because digits $10$ through $15$ never appear in valid BCD, all six are don't-cares ($X$).",
    },
    {
      type: "p",
      text: "Here is a quick warmup using segment $b$ (top-right bar), which stays lit on every digit except $5$ and $6$ ($m_5 = 0, m_6 = 0$). Using $X$ cells $10$–$15$, rows $00$ and $10$ wrap into the octet $B'$, column $00$ forms the quad $C'D'$, and column $11$ forms the quad $CD$ (3 terms, 5 literals):",
    },
    {
      type: "math",
      tex: "b(A, B, C, D) = B' + C' D' + C D",
    },
    {
      type: "callout",
      title: "Clear both decoder rounds for the Map Minimizer badge",
      text: "Design the minimal drivers for segment $e$ (bottom-left bar) and segment $a$ (top bar), count their literals, and verify live BCD inputs. Remember: opening \"Show me\" voids that problem's XP, and earning the boss bonus requires solving at least one step yourself.",
    },
  ],
  problems: [
    {
      id: "boss-seg-e",
      title: "Round 1: segment e (bottom-left bar)",
      intro: "Segment $e$ lights up only for BCD digits $0, 2, 6,$ and $8$ ($\\sum m(0, 2, 6, 8) + d(10\\text{–}15)$). Minimize it from the K-map below.",
      generate: (rng) => {
        const d = rng.pick(BCD_TEST_DIGITS);
        const { bA, bB, bC, bD } = bits4(d);
        const outVal = (SEG_E_MINTERMS as readonly number[]).includes(d) ? 1 : 0;
        return { d, bA, bB, bC, bD, outVal };
      },
      schematic: () =>
        kmapSpec(
          4,
          SEG_E_MINTERMS,
          "Segment e (bottom-left): Σm(0, 2, 6, 8) + d(10–15)",
          "4-variable BCD K-map for 7-segment display bar e with minterms 0, 2, 6, 8 and don't-cares 10 through 15",
          BCD_DONT_CARES,
          "X = invalid BCD (10–15)",
        ),
      steps: [
        {
          kind: "number",
          id: "seg-e-group",
          prompt: "Using the $X$ cells ($10$–$15$) as helpers, what is the largest valid power-of-2 group you can form on the segment-$e$ K-map?",
          unit: "",
          hints: [
            "Notice that all 1-cells sit in the two outer columns (CD = 00 and CD = 10), where D = 0.",
            "Check the rightmost column CD = 10 (m2, m6, m14, m10) and the four outer corners (m0, m2, m8, m10).",
            "Both valid groups expand across the X cells into the power of two just above a pair, but zeros block any larger group.",
          ],
          solution: "Cells $\{0, 2, 8, 10\}$ (four corners) and $\{2, 6, 14, 10\}$ (rightmost column) are both $4$-cell quads; zeros prevent any $8$-cell octet.",
          expect: "4",
          mistakes: [
            {
              value: "8",
              message: "An 8-cell octet would have to swallow 0-cells (such as m4 or m1/m3/m5/m7), which is illegal.",
            },
            {
              value: "2",
              message: "Look across the corner wrap and into the X rows—both groups expand from pairs into quads.",
            },
            {
              value: "6",
              message: "K-map group sizes must always be powers of 2 (1, 2, 4, 8, or 16), never 6.",
            },
          ],
        },
        {
          kind: "choice",
          id: "seg-e-sop",
          prompt: "Read off the two quads (the four corners and column $CD = 10$). What is the minimal SOP for segment $e$?",
          choices: [
            { id: "min", label: "B'·D' + C·D'" },
            { id: "no-x", label: "B'·D' + A'·C·D'" },
            { id: "bad-d", label: "B' + C·D'" },
            { id: "flipped-d", label: "B'·D + C·D" },
          ],
          correct: "min",
          hints: [
            "Every 1-cell is an even digit, so D stays 0 across both quads.",
            "The four corners {0, 2, 8, 10} keep B = 0 and D = 0; column CD = 10 keeps C = 1 and D = 0.",
            "Write the OR of the two-literal corner quad and the two-literal rightmost-column quad.",
          ],
          solution: "The four-corner quad gives $B'\\cdot D'$ and column $CD = 10$ gives $C\\cdot D'$, so $e = B'D' + CD'$.",
          wrong: {
            "no-x": "Include X cells m10 and m14 with m2 and m6 to expand that pair into a full-column quad, dropping A'.",
            "bad-d": "B' alone covers odd digits 1, 3, and 9, where segment e must stay dark.",
            "flipped-d": "Segment e only lights on even digits (D = 0), so D must be complemented in both terms.",
          },
        },
        {
          kind: "number",
          id: "seg-e-literals",
          prompt: "Count the total literals in your minimal SOP for segment $e$.",
          unit: "",
          hints: [
            "Each 4-cell quad in a 4-variable map leaves 2 literals.",
            "Count every appearance of a variable (plain or primed) across both product terms.",
            "Add the literal count of the first quad term to the literal count of the second quad term.",
          ],
          solution: "Both terms in $B'D' + CD'$ have $2$ literals, giving $2 + 2 = 4$ total literals (down from $16$ canonical literals).",
          expect: "4",
          mistakes: [
            {
              value: "2",
              message: "2 is the number of product terms (AND gates). Count every variable literal across both terms.",
            },
            {
              value: "16",
              message: "16 is the unsimplified canonical literal count (4 minterms × 4 variables). Count literals in the minimal SOP.",
            },
            {
              value: "5",
              message: "With the X cells included, both groups are quads, so neither term needs 3 literals.",
            },
          ],
        },
        {
          kind: "number",
          id: "seg-e-verify",
          prompt: "Bench check: feed BCD digit ${d}$ (binary ${bA}{bB}{bC}{bD}$) into your segment-$e$ driver. Is bar $e$ OFF ($0$) or ON ($1$)?",
          unit: "",
          hints: [
            "Check whether digit {d} is in {0, 2, 6, 8} and confirm with your minimal formula B'·D' + C·D'.",
            "Notice that if the 1s bit D is high (an odd digit), both terms immediately evaluate low.",
            "Evaluate B'·D' and C·D' on the binary bits of digit {d}, then cross-check cell m{d} on the map.",
          ],
          solution: "On BCD digit ${d}$ (${bA}{bB}{bC}{bD}$), $e = B'D' + CD' = {outVal}$.",
          expect: "outVal",
          mistakes: [
            {
              value: "1 - outVal",
              message: "Plug the bits of digit {d} into B'·D' + C·D' and verify against cell m{d} on the map.",
            },
            {
              value: "d",
              message: "Enter the logic output (0 for OFF or 1 for ON), not the decimal digit.",
            },
          ],
        },
      ],
    },
    {
      id: "boss-seg-a",
      title: "Round 2: segment a (top bar)",
      intro: "Segment $a$ lights up for every BCD digit except $1$ and $4$ ($\\sum m(0, 2, 3, 5, 6, 7, 8, 9) + d(10\\text{–}15)$). Minimize it and verify a live digit.",
      generate: (rng) => {
        const d = rng.pick(SEG_A_TEST_DIGITS);
        const { bA, bB, bC, bD } = bits4(d);
        const outVal = (SEG_A_MINTERMS as readonly number[]).includes(d) ? 1 : 0;
        return { d, bA, bB, bC, bD, outVal };
      },
      schematic: () =>
        kmapSpec(
          4,
          SEG_A_MINTERMS,
          "Segment a (top bar): Σm(0,2,3,5,6,7,8,9) + d(10–15)",
          "4-variable BCD K-map for 7-segment display bar a with zeros only at 1 and 4 and don't-cares 10 through 15",
          BCD_DONT_CARES,
          "X = invalid BCD (10–15)",
        ),
      steps: [
        {
          kind: "number",
          id: "seg-a-octet",
          prompt: "What is the size of the largest valid power-of-2 group you can circle on the segment-$a$ K-map?",
          unit: "",
          hints: [
            "Look at where the only two zeros sit: m1 (row 00, col 01) and m4 (row 01, col 00).",
            "That leaves the entire bottom half (A = 1) and the entire right half (C = 1) completely free of zeros!",
            "Count how many cells sit in two full adjacent rows (or two full adjacent columns) of a four-variable K-map.",
          ],
          solution: "Both the bottom two rows ($A = 1$) and the right two columns ($C = 1$) form $8$-cell octets containing zero $0$s.",
          expect: "8",
          mistakes: [
            {
              value: "4",
              message: "Look bigger! Both the bottom half (A = 1) and the right half (C = 1) have no 0s at all.",
            },
            {
              value: "16",
              message: "Cells m1 and m4 are 0, so a 16-cell group is impossible.",
            },
            {
              value: "6",
              message: "K-map groups must be powers of 2—expand into a full half-map octet.",
            },
          ],
        },
        {
          kind: "choice",
          id: "seg-a-sop",
          prompt: "Combine the two octets ($A$ and $C$) with the quads needed to cover $m_0$ (four corners) and $m_5$ (center). What is the minimal SOP for segment $a$?",
          choices: [
            { id: "min", label: "A + C + B·D + B'·D'" },
            { id: "missing-m0", label: "A + C + B·D" },
            { id: "bad-b", label: "A + C + B + B'·D'" },
            { id: "unmin-m5", label: "A + C + A'·B·D + B'·D'" },
          ],
          correct: "min",
          hints: [
            "The two octets A and C cover every 1 except m0 (0000) and m5 (0101).",
            "Cover m0 with the 4-corner quad {0, 2, 8, 10} = B'·D', and cover m5 with the interior quad {5, 7, 13, 15} = B·D.",
            "OR together the two single-literal octets and the two two-literal quads covering m0 and m5.",
          ],
          solution: "Octets $A$ and $C$ plus quads $BD$ ($\\{5,7,13,15\\}$) and $B'D'$ ($\\{0,2,8,10\\}$) give $a = A + C + BD + B'D'$.",
          wrong: {
            "missing-m0": "Check digit 0 (0000): every term is 0, so the top bar would go dark on digit 0.",
            "bad-b": "B alone covers digit 4 (0100), where segment a must stay OFF.",
            "unmin-m5": "You can expand m5 into the 4-cell quad {5, 7, 13, 15} using don't-cares m13 and m15, eliminating A'.",
          },
        },
        {
          kind: "number",
          id: "seg-a-literals",
          prompt: "How many total literals appear across all four terms of your minimal SOP for segment $a$?",
          unit: "",
          hints: [
            "In a 4-variable map, an octet keeps 1 literal and a quad keeps 2 literals.",
            "Count the literals in A, in C, in B·D, and in B'·D'.",
            "Add one literal for each octet term plus two literals for each quad term.",
          ],
          solution: "$A$ ($1$) + $C$ ($1$) + $BD$ ($2$) + $B'D'$ ($2$) = $6$ total literals (saving $26$ literals over canonical SOP).",
          expect: "6",
          mistakes: [
            {
              value: "4",
              message: "4 is the number of product terms. Two terms have 1 literal each and two terms have 2 literals each.",
            },
            {
              value: "8",
              message: "The two 8-cell octets (A and C) only use 1 literal each, not 2.",
            },
            {
              value: "32",
              message: "32 is the unsimplified canonical literal count (8 minterms × 4 variables). Count literals in the minimal SOP.",
            },
          ],
        },
        {
          kind: "number",
          id: "seg-a-verify",
          prompt: "Final check: feed BCD digit ${d}$ (binary ${bA}{bB}{bC}{bD}$) into your segment-$a$ driver. Is the top bar OFF ($0$) or ON ($1$)?",
          unit: "",
          hints: [
            "Segment a is OFF only on digits 1 and 4, and ON for all other BCD digits.",
            "Verify by plugging the four bits into A + C + B·D + B'·D'.",
            "Evaluate the four terms for BCD digit {d} and confirm against cell m{d} on the K-map.",
          ],
          solution: "On BCD digit ${d}$ (${bA}{bB}{bC}{bD}$), $a = A + C + BD + B'D' = {outVal}$.",
          expect: "outVal",
          mistakes: [
            {
              value: "1 - outVal",
              message: "Re-evaluate A + C + B·D + B'·D' on the four bits for digit {d} and check cell m{d} on the map.",
            },
            {
              value: "d",
              message: "Enter 0 (OFF) or 1 (ON), not the decimal digit itself.",
            },
          ],
        },
      ],
    },
  ],
};

export const kmapsChapter: Chapter = {
  id: "kmaps",
  number: 13,
  title: "Karnaugh maps and combinational design",
  blurb: "Turn any truth table into the smallest gate network by grouping adjacent 1s on a Gray-code map—and use don't-cares to shrink it further.",
  college: "Digital logic, combinational minimization and design",
  topics: [
    "Minterms, SOP, and POS",
    "Gray code and K-map adjacency",
    "3- and 4-variable minimization",
    "Don't-care conditions",
    "Combinational design",
  ],
  art: "kmap-grid",
  badge: "Map Minimizer",
  lessons: [
    mintermsSopPosLesson,
    kmapThreeVarLesson,
    kmapFourVarLesson,
    dontCaresDesignLesson,
    bossDisplayDecoderLesson,
  ],
};
