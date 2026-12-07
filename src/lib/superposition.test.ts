import { describe, expect, it } from "vitest";
import { solveDC, type Element } from "./solver";
import {
  dualSourceWithLoad,
  mixedSourceNode,
  sourceTransformItoV,
  sourceTransformVtoI,
  twoVoltageContribution,
} from "./superposition";

function solveOrThrow(elements: Element[]) {
  const solved = solveDC({ ground: "gnd", elements });
  expect(solved.ok).toBe(true);
  if (!solved.ok) throw new Error(solved.error);
  return solved;
}

describe("twoVoltageContribution", () => {
  it("computes individual contributions, total node voltage, and branch currents", () => {
    const res = twoVoltageContribution(12, 9, 6, 6, 3);
    expect(res.vNodeFromV1).toBeCloseTo(3, 12);
    expect(res.vNodeFromV2).toBeCloseTo(4.5, 12);
    expect(res.vNodeTotal).toBeCloseTo(7.5, 12);
    expect(res.i1).toBeCloseTo(0.75, 12);
    expect(res.i2).toBeCloseTo(0.5, 12);
    expect(res.iMid).toBeCloseTo(1.25, 12);
    expect(res.i1 + res.i2).toBeCloseTo(res.iMid, 12);
  });

  it("satisfies superposition and scaling linearity, including source cancellation", () => {
    const full = twoVoltageContribution(15, -6, 1000, 2000, 3000);
    const onlyV1 = twoVoltageContribution(15, 0, 1000, 2000, 3000);
    const onlyV2 = twoVoltageContribution(0, -6, 1000, 2000, 3000);

    expect(full.vNodeFromV1).toBeCloseTo(onlyV1.vNodeTotal, 12);
    expect(full.vNodeFromV2).toBeCloseTo(onlyV2.vNodeTotal, 12);
    expect(full.vNodeTotal).toBeCloseTo(onlyV1.vNodeTotal + onlyV2.vNodeTotal, 12);
    expect(full.i1).toBeCloseTo(onlyV1.i1 + onlyV2.i1, 12);
    expect(full.i2).toBeCloseTo(onlyV1.i2 + onlyV2.i2, 12);
    expect(full.iMid).toBeCloseTo(onlyV1.iMid + onlyV2.iMid, 12);

    const doubled = twoVoltageContribution(30, -12, 1000, 2000, 3000);
    expect(doubled.vNodeTotal).toBeCloseTo(2 * full.vNodeTotal, 12);
    expect(doubled.i1).toBeCloseTo(2 * full.i1, 12);
    expect(doubled.i2).toBeCloseTo(2 * full.i2, 12);
    expect(doubled.iMid).toBeCloseTo(2 * full.iMid, 12);

    const balancedZero = twoVoltageContribution(12, -24, 100, 300, 200);
    expect(balancedZero.vNodeTotal).toBeCloseTo(0, 12);
    expect(balancedZero.iMid).toBeCloseTo(0, 12);
    expect(balancedZero.i1).toBeCloseTo(0.12, 12);
    expect(balancedZero.i2).toBeCloseTo(-0.12, 12);
  });

  it("agrees with solveDC across full and single-source-active circuits", () => {
    const cases = [
      { vs1: 12, vs2: 5, r1: 2000, rMid: 1000, r2: 4000 },
      { vs1: -9, vs2: 18, r1: 150, rMid: 300, r2: 450 },
      { vs1: 0, vs2: 7.5, r1: 470, rMid: 1000, r2: 220 },
      { vs1: 24, vs2: -24, r1: 120, rMid: 60, r2: 120 },
    ];

    for (const c of cases) {
      const got = twoVoltageContribution(c.vs1, c.vs2, c.r1, c.rMid, c.r2);

      const makeCircuit = (v1: number, v2: number): Element[] => [
        { id: "v1", kind: "V", plus: "s1", minus: "gnd", volts: v1 },
        { id: "r1", kind: "R", a: "s1", b: "vn", ohms: c.r1 },
        { id: "rMid", kind: "R", a: "vn", b: "gnd", ohms: c.rMid },
        { id: "v2", kind: "V", plus: "s2", minus: "gnd", volts: v2 },
        { id: "r2", kind: "R", a: "s2", b: "vn", ohms: c.r2 },
      ];

      const total = solveOrThrow(makeCircuit(c.vs1, c.vs2));
      const fromV1 = solveOrThrow(makeCircuit(c.vs1, 0));
      const fromV2 = solveOrThrow(makeCircuit(0, c.vs2));

      expect(got.vNodeFromV1).toBeCloseTo(fromV1.nodes.vn!, 9);
      expect(got.vNodeFromV2).toBeCloseTo(fromV2.nodes.vn!, 9);
      expect(got.vNodeTotal).toBeCloseTo(total.nodes.vn!, 9);
      expect(got.i1).toBeCloseTo(total.currents.r1!, 9);
      expect(got.i2).toBeCloseTo(total.currents.r2!, 9);
      expect(got.iMid).toBeCloseTo(total.currents.rMid!, 9);
    }
  });

  it("rejects non-positive resistors and non-finite inputs", () => {
    expect(() => twoVoltageContribution(10, 5, 0, 100, 100)).toThrow();
    expect(() => twoVoltageContribution(10, 5, 100, -10, 100)).toThrow();
    expect(() => twoVoltageContribution(10, 5, 100, 100, 0)).toThrow();
    expect(() => twoVoltageContribution(Number.NaN, 5, 100, 100, 100)).toThrow();
    expect(() => twoVoltageContribution(10, Number.POSITIVE_INFINITY, 100, 100, 100)).toThrow();
    expect(() => twoVoltageContribution(10, 5, Number.POSITIVE_INFINITY, 100, 100)).toThrow();
  });
});

describe("mixedSourceNode", () => {
  it("computes superposition contributions with and without an optional load resistor", () => {
    const unloaded = mixedSourceNode(10, 10, 10, 2);
    expect(unloaded.vNodeFromVs).toBeCloseTo(5, 12);
    expect(unloaded.vNodeFromIs).toBeCloseTo(10, 12);
    expect(unloaded.vNodeTotal).toBeCloseTo(15, 12);
    expect(unloaded.iMid).toBeCloseTo(1.5, 12);

    const loaded = mixedSourceNode(10, 10, 10, 2, 5);
    expect(loaded.vNodeFromVs).toBeCloseTo(2.5, 12);
    expect(loaded.vNodeFromIs).toBeCloseTo(5, 12);
    expect(loaded.vNodeTotal).toBeCloseTo(7.5, 12);
    expect(loaded.iMid).toBeCloseTo(0.75, 12);
    expect(Math.abs(loaded.vNodeTotal)).toBeLessThan(Math.abs(unloaded.vNodeTotal));
  });

  it("handles zero and negative sources and agrees with solveDC", () => {
    const cases: Array<{ vs: number; r1: number; rMid: number; is: number; rLoad?: number }> = [
      { vs: 12, r1: 400, rMid: 600, is: 0.015 },
      { vs: 12, r1: 400, rMid: 600, is: 0.015, rLoad: 1200 },
      { vs: -8, r1: 250, rMid: 500, is: 0.04, rLoad: 1000 },
      { vs: 15, r1: 300, rMid: 600, is: -0.02 },
      { vs: 0, r1: 100, rMid: 100, is: 0, rLoad: 50 },
    ];

    for (const c of cases) {
      const got = mixedSourceNode(c.vs, c.r1, c.rMid, c.is, c.rLoad);

      const makeCircuit = (vs: number, is: number): Element[] => {
        const elems: Element[] = [
          { id: "vs", kind: "V", plus: "s", minus: "gnd", volts: vs },
          { id: "r1", kind: "R", a: "s", b: "vn", ohms: c.r1 },
          { id: "rMid", kind: "R", a: "vn", b: "gnd", ohms: c.rMid },
          { id: "is", kind: "I", from: "gnd", to: "vn", amps: is },
        ];
        if (c.rLoad !== undefined) {
          elems.push({ id: "rLoad", kind: "R", a: "vn", b: "gnd", ohms: c.rLoad });
        }
        return elems;
      };

      const total = solveOrThrow(makeCircuit(c.vs, c.is));
      const onlyVs = solveOrThrow(makeCircuit(c.vs, 0));
      const onlyIs = solveOrThrow(makeCircuit(0, c.is));

      expect(got.vNodeFromVs).toBeCloseTo(onlyVs.nodes.vn!, 9);
      expect(got.vNodeFromIs).toBeCloseTo(onlyIs.nodes.vn!, 9);
      expect(got.vNodeTotal).toBeCloseTo(total.nodes.vn!, 9);
      expect(got.iMid).toBeCloseTo(total.currents.rMid!, 9);
    }
  });

  it("rejects invalid resistors and non-finite inputs", () => {
    expect(() => mixedSourceNode(10, 0, 100, 1)).toThrow();
    expect(() => mixedSourceNode(10, 100, -5, 1)).toThrow();
    expect(() => mixedSourceNode(10, 100, 100, 1, 0)).toThrow();
    expect(() => mixedSourceNode(10, 100, 100, 1, -10)).toThrow();
    expect(() => mixedSourceNode(10, 100, 100, 1, Number.NaN)).toThrow();
    expect(() => mixedSourceNode(10, 100, 100, Number.NEGATIVE_INFINITY)).toThrow();
    expect(() => mixedSourceNode(Number.NaN, 100, 100, 1)).toThrow();
  });
});

describe("source transformations", () => {
  it("converts between Thévenin voltage and Norton current forms as exact inverses", () => {
    const norton = sourceTransformVtoI(18, 600);
    expect(norton).toEqual({ isAmps: 0.03, rOhms: 600 });

    const backToThev = sourceTransformItoV(norton.isAmps, norton.rOhms);
    expect(backToThev).toEqual({ vsVolts: 18, rOhms: 600 });

    const negThev = sourceTransformItoV(-0.025, 400);
    expect(negThev).toEqual({ vsVolts: -10, rOhms: 400 });
    expect(sourceTransformVtoI(negThev.vsVolts, negThev.rOhms)).toEqual({ isAmps: -0.025, rOhms: 400 });

    expect(sourceTransformVtoI(-0, 100)).toEqual({ isAmps: 0, rOhms: 100 });
    expect(sourceTransformItoV(-0, 100)).toEqual({ vsVolts: 0, rOhms: 100 });
  });

  it("preserves terminal voltage and current under arbitrary loads in solveDC", () => {
    const sources = [
      { vs: 12, r: 150 },
      { vs: -9, r: 300 },
      { vs: 0, r: 500 },
    ];
    const loads = [50, 150, 600, 2400];

    for (const s of sources) {
      const norton = sourceTransformVtoI(s.vs, s.r);
      const roundTrip = sourceTransformItoV(norton.isAmps, norton.rOhms);
      expect(roundTrip.vsVolts).toBeCloseTo(s.vs, 12);

      for (const rLoad of loads) {
        const thevSolved = solveOrThrow([
          { id: "v", kind: "V", plus: "src", minus: "gnd", volts: s.vs },
          { id: "rs", kind: "R", a: "src", b: "term", ohms: s.r },
          { id: "rl", kind: "R", a: "term", b: "gnd", ohms: rLoad },
        ]);
        const nortonSolved = solveOrThrow([
          { id: "i", kind: "I", from: "gnd", to: "term", amps: norton.isAmps },
          { id: "rp", kind: "R", a: "term", b: "gnd", ohms: norton.rOhms },
          { id: "rl", kind: "R", a: "term", b: "gnd", ohms: rLoad },
        ]);

        expect(nortonSolved.nodes.term).toBeCloseTo(thevSolved.nodes.term!, 9);
        expect(nortonSolved.currents.rl).toBeCloseTo(thevSolved.currents.rl!, 9);
      }

      // Also verify equivalence when attached to an active external network
      const thevActive = solveOrThrow([
        { id: "v1", kind: "V", plus: "src", minus: "gnd", volts: s.vs },
        { id: "rs", kind: "R", a: "src", b: "term", ohms: s.r },
        { id: "vExt", kind: "V", plus: "ext", minus: "gnd", volts: 5 },
        { id: "rExt", kind: "R", a: "term", b: "ext", ohms: 200 },
        { id: "rGnd", kind: "R", a: "term", b: "gnd", ohms: 400 },
      ]);
      const nortonActive = solveOrThrow([
        { id: "i1", kind: "I", from: "gnd", to: "term", amps: norton.isAmps },
        { id: "rp", kind: "R", a: "term", b: "gnd", ohms: norton.rOhms },
        { id: "vExt", kind: "V", plus: "ext", minus: "gnd", volts: 5 },
        { id: "rExt", kind: "R", a: "term", b: "ext", ohms: 200 },
        { id: "rGnd", kind: "R", a: "term", b: "gnd", ohms: 400 },
      ]);
      expect(nortonActive.nodes.term).toBeCloseTo(thevActive.nodes.term!, 9);
      expect(nortonActive.currents.rExt).toBeCloseTo(thevActive.currents.rExt!, 9);
      expect(nortonActive.currents.rGnd).toBeCloseTo(thevActive.currents.rGnd!, 9);
    }
  });

  it("rejects non-positive resistance, non-finite inputs, and numeric overflow", () => {
    expect(() => sourceTransformVtoI(12, 0)).toThrow();
    expect(() => sourceTransformVtoI(12, -10)).toThrow();
    expect(() => sourceTransformVtoI(Number.NaN, 10)).toThrow();
    expect(() => sourceTransformVtoI(12, Number.POSITIVE_INFINITY)).toThrow();
    expect(() => sourceTransformVtoI(1e308, 1e-10)).toThrow();

    expect(() => sourceTransformItoV(1, 0)).toThrow();
    expect(() => sourceTransformItoV(1, -5)).toThrow();
    expect(() => sourceTransformItoV(Number.POSITIVE_INFINITY, 10)).toThrow();
    expect(() => sourceTransformItoV(1, Number.NaN)).toThrow();
    expect(() => sourceTransformItoV(1e308, 10)).toThrow();
  });
});

describe("dualSourceWithLoad", () => {
  it("computes superposition contributions, load current, and load power, matching source transformation", () => {
    // vs1 = 12 V via r1 = 6 Ω; Norton branch is1 = 3 A || r2 = 3 Ω; rLoad = 6 Ω
    // gTotal = 1/6 + 1/3 + 1/6 = 2/3 S => Req = 1.5 Ω
    // vNodeFromVs = 12 * (1/6)/(2/3) = 3 V; vNodeFromIs = 3 * 1.5 = 4.5 V; vNodeTotal = 7.5 V
    const res = dualSourceWithLoad(12, 6, 3, 3, 6);
    expect(res.vNodeFromVs).toBeCloseTo(3, 12);
    expect(res.vNodeFromIs).toBeCloseTo(4.5, 12);
    expect(res.vNodeTotal).toBeCloseTo(7.5, 12);
    expect(res.iLoad).toBeCloseTo(1.25, 12);
    expect(res.pLoad).toBeCloseTo(1.25 * 1.25 * 6, 12);

    // Transforming Norton branch (3 A || 3 Ω) to Thévenin (9 V in series with 3 Ω)
    // must match twoVoltageContribution(12, 9, 6, 6, 3) term-for-term
    const thev = sourceTransformItoV(3, 3);
    const viaTwoV = twoVoltageContribution(12, thev.vsVolts, 6, 6, thev.rOhms);
    expect(res.vNodeFromVs).toBeCloseTo(viaTwoV.vNodeFromV1, 12);
    expect(res.vNodeFromIs).toBeCloseTo(viaTwoV.vNodeFromV2, 12);
    expect(res.vNodeTotal).toBeCloseTo(viaTwoV.vNodeTotal, 12);
    expect(res.iLoad).toBeCloseTo(viaTwoV.iMid, 12);
  });

  it("cross-checks against solveDC for total and single-source circuits", () => {
    const cases = [
      { vs1: 12, r1: 6, is1: 3, r2: 3, rLoad: 6 },
      { vs1: 24, r1: 1200, is1: 0.01, r2: 2400, rLoad: 800 },
      { vs1: 10, r1: 200, is1: -0.025, r2: 400, rLoad: 400 },
      { vs1: -15, r1: 500, is1: 0.02, r2: 1000, rLoad: 250 },
    ];

    for (const c of cases) {
      const got = dualSourceWithLoad(c.vs1, c.r1, c.is1, c.r2, c.rLoad);

      const makeCircuit = (vs1: number, is1: number): Element[] => [
        { id: "vs1", kind: "V", plus: "s1", minus: "gnd", volts: vs1 },
        { id: "r1", kind: "R", a: "s1", b: "vn", ohms: c.r1 },
        { id: "is1", kind: "I", from: "gnd", to: "vn", amps: is1 },
        { id: "r2", kind: "R", a: "vn", b: "gnd", ohms: c.r2 },
        { id: "rLoad", kind: "R", a: "vn", b: "gnd", ohms: c.rLoad },
      ];

      const total = solveOrThrow(makeCircuit(c.vs1, c.is1));
      const onlyVs = solveOrThrow(makeCircuit(c.vs1, 0));
      const onlyIs = solveOrThrow(makeCircuit(0, c.is1));

      expect(got.vNodeFromVs).toBeCloseTo(onlyVs.nodes.vn!, 9);
      expect(got.vNodeFromIs).toBeCloseTo(onlyIs.nodes.vn!, 9);
      expect(got.vNodeTotal).toBeCloseTo(total.nodes.vn!, 9);
      expect(got.iLoad).toBeCloseTo(total.currents.rLoad!, 9);
      expect(got.pLoad).toBeCloseTo(total.currents.rLoad! * total.nodes.vn!, 9);
    }
  });

  it("proves power is nonlinear and does NOT superpose directly: p(v1 + v2) !== p(v1) + p(v2)", () => {
    // Constructive interference: same polarity => total power exceeds sum of individual powers
    const vsOnly = dualSourceWithLoad(12, 6, 0, 3, 6);
    const isOnly = dualSourceWithLoad(0, 6, 3, 3, 6);
    const combined = dualSourceWithLoad(12, 6, 3, 3, 6);

    expect(combined.vNodeTotal).toBeCloseTo(vsOnly.vNodeTotal + isOnly.vNodeTotal, 12);
    expect(combined.iLoad).toBeCloseTo(vsOnly.iLoad + isOnly.iLoad, 12);
    expect(combined.pLoad).not.toBeCloseTo(vsOnly.pLoad + isOnly.pLoad, 6);
    expect(combined.pLoad).toBeGreaterThan(vsOnly.pLoad + isOnly.pLoad);
    const crossTerm = (2 * vsOnly.vNodeTotal * isOnly.vNodeTotal) / 6;
    expect(combined.pLoad).toBeCloseTo(vsOnly.pLoad + isOnly.pLoad + crossTerm, 12);

    // Exact destructive cancellation: v1 + v2 = 0 => p(v1 + v2) = 0, while p(v1) + p(v2) > 0
    // vs1 = 12 V, r1 = 6 Ω gives I_N = 2 A; is1 = -2 A exactly cancels node voltage
    const cancelVs = dualSourceWithLoad(12, 6, 0, 3, 6);
    const cancelIs = dualSourceWithLoad(0, 6, -2, 3, 6);
    const cancelTotal = dualSourceWithLoad(12, 6, -2, 3, 6);
    expect(cancelTotal.vNodeTotal).toBeCloseTo(0, 12);
    expect(cancelTotal.pLoad).toBeCloseTo(0, 12);
    expect(cancelVs.pLoad + cancelIs.pLoad).toBeGreaterThan(0);
    expect(cancelTotal.pLoad).not.toBeCloseTo(cancelVs.pLoad + cancelIs.pLoad, 6);
  });

  it("rejects non-positive resistors and non-finite inputs", () => {
    expect(() => dualSourceWithLoad(12, 0, 1, 3, 6)).toThrow();
    expect(() => dualSourceWithLoad(12, 6, 1, 0, 6)).toThrow();
    expect(() => dualSourceWithLoad(12, 6, 1, 3, -6)).toThrow();
    expect(() => dualSourceWithLoad(Number.NaN, 6, 1, 3, 6)).toThrow();
    expect(() => dualSourceWithLoad(12, 6, Number.POSITIVE_INFINITY, 3, 6)).toThrow();
  });
});
