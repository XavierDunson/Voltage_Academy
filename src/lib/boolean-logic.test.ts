import { describe, expect, it } from "vitest";
import {
  areEquivalent,
  circuitTruthTable,
  countOnes,
  evalBoolExpr,
  evalCircuit,
  evalGate,
  exprTruthTable,
  minterms,
  type Bit,
  type GateCircuit,
} from "./boolean-logic";

describe("evalGate primitives", () => {
  it("evaluates NOT, BUF, AND, OR, NAND, NOR, XOR, and XNOR on all standard inputs", () => {
    expect(evalGate("NOT", [0])).toBe(1);
    expect(evalGate("NOT", [1])).toBe(0);
    expect(evalGate("BUF", [0])).toBe(0);
    expect(evalGate("BUF", [1])).toBe(1);

    const pairs: [Bit, Bit][] = [
      [0, 0],
      [0, 1],
      [1, 0],
      [1, 1],
    ];
    expect(pairs.map((p) => evalGate("AND", p))).toEqual([0, 0, 0, 1]);
    expect(pairs.map((p) => evalGate("OR", p))).toEqual([0, 1, 1, 1]);
    expect(pairs.map((p) => evalGate("NAND", p))).toEqual([1, 1, 1, 0]);
    expect(pairs.map((p) => evalGate("NOR", p))).toEqual([1, 0, 0, 0]);
    expect(pairs.map((p) => evalGate("XOR", p))).toEqual([0, 1, 1, 0]);
    expect(pairs.map((p) => evalGate("XNOR", p))).toEqual([1, 0, 0, 1]);

    // 3-input checks
    expect(evalGate("AND", [1, 1, 1])).toBe(1);
    expect(evalGate("AND", [1, 0, 1])).toBe(0);
    expect(evalGate("OR", [0, 0, 0])).toBe(0);
    expect(evalGate("OR", [0, 1, 0])).toBe(1);
    expect(evalGate("XOR", [1, 1, 1])).toBe(1);
    expect(evalGate("XOR", [1, 1, 0])).toBe(0);
  });
});

describe("Boolean expressions, truth tables, and laws", () => {
  it("respects operator precedence and implicit multiplication", () => {
    // A + B·C should bind B·C tighter than +
    expect(evalBoolExpr("A + BC", { A: 1, B: 0, C: 0 })).toBe(1);
    expect(evalBoolExpr("A + B·C", { A: 0, B: 1, C: 1 })).toBe(1);
    expect(evalBoolExpr("A'B + C", { A: 0, B: 1, C: 0 })).toBe(1);
    expect(evalBoolExpr("A'B + C", { A: 1, B: 1, C: 0 })).toBe(0);
    expect(evalBoolExpr("A ⊕ B", { A: 1, B: 1 })).toBe(0);
    expect(evalBoolExpr("A ⊕ B", { A: 1, B: 0 })).toBe(1);
  });

  it("generates full truth tables, counts 1-rows, and extracts minterms", () => {
    const table = exprTruthTable(["A", "B", "C"], "A·B + C");
    expect(table).toHaveLength(8);
    expect(countOnes(table)).toBe(5);
    expect(minterms(table)).toEqual([1, 3, 5, 6, 7]);
  });

  it("verifies fundamental Boolean algebra laws exhaustively", () => {
    // Identity and null
    expect(areEquivalent(["A"], "A + 0", "A")).toBe(true);
    expect(areEquivalent(["A"], "A · 1", "A")).toBe(true);
    expect(areEquivalent(["A"], "A + 1", "1")).toBe(true);
    expect(areEquivalent(["A"], "A · 0", "0")).toBe(true);

    // Idempotent, complement, double negation
    expect(areEquivalent(["A"], "A + A", "A")).toBe(true);
    expect(areEquivalent(["A"], "A · A", "A")).toBe(true);
    expect(areEquivalent(["A"], "A + A'", "1")).toBe(true);
    expect(areEquivalent(["A"], "A · A'", "0")).toBe(true);
    expect(areEquivalent(["A"], "(A')'", "A")).toBe(true);

    // Distributive (both forms) and Absorption
    expect(areEquivalent(["A", "B", "C"], "A·(B + C)", "A·B + A·C")).toBe(true);
    expect(areEquivalent(["A", "B", "C"], "A + B·C", "(A + B)·(A + C)")).toBe(true);
    expect(areEquivalent(["A", "B"], "A + A·B", "A")).toBe(true);
    expect(areEquivalent(["A", "B"], "A·(A + B)", "A")).toBe(true);
    expect(areEquivalent(["A", "B"], "A + A'·B", "A + B")).toBe(true);
  });

  it("verifies De Morgan's laws and rejects the classic non-equivalent trap", () => {
    expect(areEquivalent(["A", "B"], "(A · B)'", "A' + B'")).toBe(true);
    expect(areEquivalent(["A", "B"], "(A + B)'", "A' · B'")).toBe(true);
    expect(areEquivalent(["A", "B", "C"], "(A · B · C)'", "A' + B' + C'")).toBe(true);
    expect(areEquivalent(["A", "B", "C"], "(A + B + C)'", "A' · B' · C'")).toBe(true);
    expect(areEquivalent(["A", "B", "C"], "((A' · B) + C)'", "(A + B') · C'")).toBe(true);

    // Classic trap: breaking the bar without flipping the sign is NOT equivalent
    expect(areEquivalent(["A", "B"], "(A · B)'", "A' · B'")).toBe(false);
    expect(areEquivalent(["A", "B"], "(A + B)'", "A' + B'")).toBe(false);
  });
});

describe("multi-gate combinational circuits", () => {
  it("evaluates NAND-only realizations of NOT, AND, and OR", () => {
    const nandNot: GateCircuit = {
      inputs: ["A"],
      gates: [{ id: "Y", gate: "NAND", inputs: ["A", "A"] }],
      output: "Y",
    };
    expect(circuitTruthTable(nandNot).map((r) => r.output)).toEqual([1, 0]);

    const nandAnd: GateCircuit = {
      inputs: ["A", "B"],
      gates: [
        { id: "P", gate: "NAND", inputs: ["A", "B"] },
        { id: "Y", gate: "NAND", inputs: ["P", "P"] },
      ],
      output: "Y",
    };
    expect(circuitTruthTable(nandAnd).map((r) => r.output)).toEqual([0, 0, 0, 1]);

    const nandOr: GateCircuit = {
      inputs: ["A", "B"],
      gates: [
        { id: "P", gate: "NAND", inputs: ["A", "A"] },
        { id: "Q", gate: "NAND", inputs: ["B", "B"] },
        { id: "Y", gate: "NAND", inputs: ["P", "Q"] },
      ],
      output: "Y",
    };
    expect(circuitTruthTable(nandOr).map((r) => r.output)).toEqual([0, 1, 1, 1]);
  });

  it("evaluates multi-stage circuits with input inversion bubbles (De Morgan interlock)", () => {
    // Y = (D' + E)' · (D' · K')' = D · E'
    const interlock: GateCircuit = {
      inputs: ["D", "E", "K"],
      gates: [
        { id: "P", gate: "NOR", inputs: ["D", "E"], invertInputs: [true, false] },
        { id: "Q", gate: "NAND", inputs: ["D", "K"], invertInputs: [true, true] },
        { id: "Y", gate: "AND", inputs: ["P", "Q"] },
      ],
      output: "Y",
    };
    const table = circuitTruthTable(interlock);
    const simplified = exprTruthTable(["D", "E", "K"], "D · E'");
    expect(table.map((r) => r.output)).toEqual(simplified.map((r) => r.output));
    expect(countOnes(table)).toBe(2);

    // Check intermediate wires on (D=1, E=0, K=0)
    const snap = evalCircuit(interlock, { D: 1, E: 0, K: 0 });
    expect(snap.wires.P).toBe(1);
    expect(snap.wires.Q).toBe(1);
    expect(snap.output).toBe(1);
  });
});
