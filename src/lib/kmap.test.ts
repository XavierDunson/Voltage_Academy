import { describe, expect, it } from "vitest";
import {
  allPrimeImplicants,
  buildKMapGrid,
  cellToMinterm,
  countSopMetrics,
  essentialPrimeImplicants,
  evalPos,
  evalSop,
  formatMaxterm,
  formatMinterm,
  formatSop,
  implicantCells,
  implicantSize,
  isValidImplicant,
  kmapDimensions,
  largestGroupSize,
  minimalSopCovers,
  mintermsToMaxterms,
  mintermToCell,
  mintermToImplicant,
  parseSopExpression,
  posEquivalent,
  sopEquivalent,
  validateGroupCells,
  type KMapSpec,
  type KMapVars,
} from "./kmap";

function popcount(n: number): number {
  let c = 0;
  let x = n;
  while (x > 0) {
    c += x & 1;
    x >>= 1;
  }
  return c;
}

describe("Gray-code K-map cell indexing", () => {
  it("maps every cell bijectively and keeps Hamming distance 1 across all borders including wrap-around", () => {
    for (const vars of [2, 3, 4] as KMapVars[]) {
      const dim = kmapDimensions(vars);
      const seen = new Set<number>();
      for (let r = 0; r < dim.rows; r++) {
        for (let c = 0; c < dim.cols; c++) {
          const m = cellToMinterm(vars, r, c);
          expect(seen.has(m)).toBe(false);
          seen.add(m);
          expect(mintermToCell(vars, m)).toEqual({ row: r, col: c });

          // Horizontal neighbor (with wrap)
          const right = cellToMinterm(vars, r, (c + 1) % dim.cols);
          expect(popcount(m ^ right)).toBe(1);

          // Vertical neighbor (with wrap)
          const down = cellToMinterm(vars, (r + 1) % dim.rows, c);
          expect(popcount(m ^ down)).toBe(1);
        }
      }
      expect(seen.size).toBe(1 << vars);
    }
  });

  it("matches textbook 3-variable and 4-variable cell placements", () => {
    // 3-var: row 0 (A=0) has columns 00, 01, 11, 10 -> m0, m1, m3, m2
    expect([0, 1, 2, 3].map((c) => cellToMinterm(3, 0, c))).toEqual([0, 1, 3, 2]);
    expect([0, 1, 2, 3].map((c) => cellToMinterm(3, 1, c))).toEqual([4, 5, 7, 6]);

    // 4-var corners: (0,0)=m0, (0,3)=m2, (3,0)=m8, (3,3)=m10
    expect(cellToMinterm(4, 0, 0)).toBe(0);
    expect(cellToMinterm(4, 0, 3)).toBe(2);
    expect(cellToMinterm(4, 3, 0)).toBe(8);
    expect(cellToMinterm(4, 3, 3)).toBe(10);
  });
});

describe("minterms, maxterms, canonical SOP and POS", () => {
  it("converts minterms to maxterms and verifies canonical SOP/POS truth-table agreement", () => {
    const spec: KMapSpec = { vars: 3, minterms: [0, 2, 5, 7] };
    const maxterms = mintermsToMaxterms(3, spec.minterms);
    expect(maxterms).toEqual([1, 3, 4, 6]);
    expect(spec.minterms.length + maxterms.length).toBe(8);

    const sopCanonical = spec.minterms.map((m) => mintermToImplicant(3, m));
    const posCanonical = maxterms.map((m) => mintermToImplicant(3, m));

    expect(sopEquivalent(spec, sopCanonical)).toBe(true);
    expect(posEquivalent(spec, posCanonical)).toBe(true);

    for (let row = 0; row < 8; row++) {
      expect(evalSop(sopCanonical, row)).toBe(evalPos(posCanonical, row));
    }

    expect(formatMinterm(3, 5)).toBe("A·B'·C");
    expect(formatMaxterm(3, 4)).toBe("(A' + B + C)");
    expect(formatMaxterm(3, 5)).toBe("(A' + B + C')");
  });
});

describe("group validation, prime implicants, and minimization", () => {
  it("accepts power-of-2 subcubes including edge/corner wraps and rejects invalid groups", () => {
    const spec: KMapSpec = { vars: 4, minterms: [0, 2, 8, 10, 5, 7, 13, 15] };
    // 4-corner wrap {0, 2, 8, 10} -> B'D'
    const corners = validateGroupCells(spec, [0, 2, 8, 10]);
    expect(corners.valid).toBe(true);
    expect(corners.implicant?.bits).toEqual(["-", "0", "-", "0"]);
    expect(implicantCells(corners.implicant!)).toEqual([0, 2, 8, 10]);

    // Non-power-of-2 size (3 cells) -> invalid
    expect(validateGroupCells(spec, [0, 2, 8]).valid).toBe(false);
    // Diagonal pair {0, 5} -> not a subcube (2 bits differ)
    expect(validateGroupCells(spec, [0, 5]).valid).toBe(false);
    // Covers a 0-cell {0, 1} -> invalid
    expect(validateGroupCells(spec, [0, 1]).valid).toBe(false);
    expect(isValidImplicant(spec, { bits: ["0", "0", "0", "-"] })).toBe(false);
  });

  it("finds exact minimal SOPs for 3-variable and 4-variable maps", () => {
    const spec3: KMapSpec = { vars: 3, minterms: [0, 2, 3, 4, 6] };
    const covers3 = minimalSopCovers(spec3);
    expect(covers3).toHaveLength(1);
    const parsed3 = parseSopExpression("C' + A'·B", ["A", "B", "C"]);
    expect(sopEquivalent(spec3, parsed3)).toBe(true);
    expect(countSopMetrics(covers3[0]!)).toEqual({ terms: 2, literals: 3, andGates: 1, orGates: 1 });
    expect(largestGroupSize(spec3)).toBe(4);

    const spec4: KMapSpec = { vars: 4, minterms: [0, 1, 2, 7, 8, 9, 10, 15] };
    const covers4 = minimalSopCovers(spec4);
    expect(covers4).toHaveLength(1);
    const epis4 = essentialPrimeImplicants(spec4);
    expect(epis4).toHaveLength(3);
    const parsed4 = parseSopExpression("B'·D' + B'·C' + B·C·D", ["A", "B", "C", "D"]);
    expect(sopEquivalent(spec4, parsed4)).toBe(true);
    expect(countSopMetrics(covers4[0]!)).toEqual({ terms: 3, literals: 7, andGates: 3, orGates: 1 });
  });

  it("handles don't-cares properly and verifies BCD 7-segment display drivers", () => {
    const bcdX = [10, 11, 12, 13, 14, 15];

    // Segment e: lights on 0, 2, 6, 8
    const segE: KMapSpec = { vars: 4, minterms: [0, 2, 6, 8], dontCares: bcdX };
    const gridE = buildKMapGrid(segE);
    expect(gridE[0]![0]).toBe(1); // m0
    expect(gridE[2]![0]).toBe("X"); // m12
    const coversE = minimalSopCovers(segE);
    expect(coversE).toHaveLength(1);
    expect(largestGroupSize(segE)).toBe(4);
    expect(countSopMetrics(coversE[0]!)).toEqual({ terms: 2, literals: 4, andGates: 2, orGates: 1 });
    const parsedE = parseSopExpression("B'·D' + C·D'", ["A", "B", "C", "D"]);
    expect(sopEquivalent(segE, parsedE)).toBe(true);
    expect(formatSop(parsedE)).toBe("B'·D' + C·D'");

    // Segment a: lights on 0, 2, 3, 5, 6, 7, 8, 9
    const segA: KMapSpec = { vars: 4, minterms: [0, 2, 3, 5, 6, 7, 8, 9], dontCares: bcdX };
    const coversA = minimalSopCovers(segA);
    expect(largestGroupSize(segA)).toBe(8);
    expect(countSopMetrics(coversA[0]!)).toEqual({ terms: 4, literals: 6, andGates: 2, orGates: 1 });
    const parsedA = parseSopExpression("A + C + B·D + B'·D'", ["A", "B", "C", "D"]);
    expect(sopEquivalent(segA, parsedA)).toBe(true);

    // Segment b: lights on 0, 1, 2, 3, 4, 7, 8, 9
    const segB: KMapSpec = { vars: 4, minterms: [0, 1, 2, 3, 4, 7, 8, 9], dontCares: bcdX };
    const coversB = minimalSopCovers(segB);
    expect(countSopMetrics(coversB[0]!)).toEqual({ terms: 3, literals: 5, andGates: 2, orGates: 1 });
    const parsedB = parseSopExpression("B' + C'·D' + C·D", ["A", "B", "C", "D"]);
    expect(sopEquivalent(segB, parsedB)).toBe(true);

    // Never returns X-only prime implicants
    const onlyX: KMapSpec = { vars: 4, minterms: [0], dontCares: bcdX };
    const primesOnlyX = allPrimeImplicants(onlyX);
    expect(primesOnlyX.every((p) => implicantCells(p).includes(0))).toBe(true);
    expect(implicantSize(primesOnlyX[0]!)).toBe(1);
  });
});
