import { describe, expect, it } from "vitest";
import { makeRng } from "./rng";
import { canUse, CASES, classifySSA, makeAmbiguousSSA, makePuzzle, type Piece } from "./triangle";

describe("oblique triangles", () => {
  it("builds every case so each missing piece has a legal tool", () => {
    const rng = makeRng(42);
    for (const kind of CASES) {
      for (let n = 0; n < 12; n++) {
        const puzzle = makePuzzle(kind, rng, n);
        expect(puzzle.truth.A + puzzle.truth.B + puzzle.truth.C).toBeCloseTo(180, 0);
        const known = new Set<Piece>(puzzle.givens);
        for (const target of puzzle.order) {
          const choices = (["sines", "cosines", "sum"] as const).filter((tool) => canUse(tool, target, known, puzzle.truth).ok);
          expect(choices.length, `${kind} step ${target}`).toBeGreaterThan(0);
          known.add(target);
        }
      }
    }
  });

  it("rejects the Law of Sines before a complete opposite pair exists", () => {
    const puzzle = makePuzzle("SSS", makeRng(3), 1);
    const known = new Set<Piece>(puzzle.givens);
    const first = puzzle.order[0]!;
    expect(canUse("sines", first, known, puzzle.truth).ok).toBe(false);
    expect(canUse("cosines", first, known, puzzle.truth).ok).toBe(true);
    expect(canUse("sum", first, known, puzzle.truth).ok).toBe(false);
  });

  it("classifies the ambiguous SSA cases", () => {
    const b = 10;
    const A = 40;
    const h = b * Math.sin((A * Math.PI) / 180);
    expect(classifySSA(A, h - 1, b).count).toBe(0);
    expect(classifySSA(A, h, b).count).toBe(1);
    const two = classifySSA(A, 8, b);
    expect(two.count).toBe(2);
    if (two.count === 2) {
      expect(two.B1 + two.B2).toBeCloseTo(180, 5);
      expect(two.C1).toBeGreaterThan(0);
      expect(two.C2).toBeGreaterThan(0);
      expect(two.B1 + A + two.C1).toBeCloseTo(180, 4);
      expect(two.B2 + A + two.C2).toBeCloseTo(180, 4);
    }
    expect(classifySSA(A, 12, b).count).toBe(1);
    expect(classifySSA(120, 8, b).count).toBe(0);
    expect(classifySSA(120, 12, b).count).toBe(1);
  });

  it("can generate an ambiguous puzzle on demand", () => {
    const made = makeAmbiguousSSA(makeRng(9));
    expect(made.result.count).toBe(2);
    expect(made.a).toBeLessThan(made.b);
    expect(made.a).toBeGreaterThan(made.result.h);
  });
});
