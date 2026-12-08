import { describe, expect, it } from "vitest";
import {
  bjtCurrentRelations,
  bjtDividerBias,
  bjtFixedBias,
  bjtSwitchDesign,
} from "./bjt";
import { solveDC, type Element } from "./solver";

function solveOrThrow(elements: Element[]) {
  const solved = solveDC({ ground: "gnd", elements });
  expect(solved.ok).toBe(true);
  if (!solved.ok) throw new Error(solved.error);
  return solved;
}

describe("bjtCurrentRelations", () => {
  it("computes collector current, emitter current, and alpha from ibA and beta", () => {
    const res = bjtCurrentRelations(25e-6, 100);
    expect(res.icA).toBeCloseTo(2.5e-3, 12);
    expect(res.ieA).toBeCloseTo(2.525e-3, 12);
    expect(res.alpha).toBeCloseTo(100 / 101, 12);
    expect(Math.abs(res.icA + 25e-6 - res.ieA)).toBeLessThan(1e-12);
    expect(res.icA / res.ieA).toBeCloseTo(res.alpha, 12);
    expect(res.alpha / (1 - res.alpha)).toBeCloseTo(100, 12);
  });

  it("handles zero base current without -0 and covers low and high beta", () => {
    const zero = bjtCurrentRelations(-0, 80);
    expect(Object.is(zero.icA, 0)).toBe(true);
    expect(Object.is(zero.ieA, 0)).toBe(true);
    expect(zero.alpha).toBeCloseTo(80 / 81, 12);

    const lowBeta = bjtCurrentRelations(1e-3, 0.5);
    expect(lowBeta.icA).toBeCloseTo(0.5e-3, 12);
    expect(lowBeta.ieA).toBeCloseTo(1.5e-3, 12);
    expect(lowBeta.alpha).toBeCloseTo(1 / 3, 12);

    const highBeta = bjtCurrentRelations(10e-6, 500);
    expect(highBeta.icA).toBeCloseTo(5e-3, 12);
    expect(highBeta.ieA).toBeCloseTo(5.01e-3, 12);
    expect(highBeta.alpha).toBeCloseTo(500 / 501, 12);
  });

  it("rejects invalid domain and non-finite inputs", () => {
    expect(() => bjtCurrentRelations(-1e-6, 100)).toThrow();
    expect(() => bjtCurrentRelations(1e-3, 0)).toThrow();
    expect(() => bjtCurrentRelations(1e-3, -50)).toThrow();
    expect(() => bjtCurrentRelations(Number.NaN, 100)).toThrow();
    expect(() => bjtCurrentRelations(Number.POSITIVE_INFINITY, 100)).toThrow();
    expect(() => bjtCurrentRelations(1e-3, Number.NaN)).toThrow();
    expect(() => bjtCurrentRelations(1e-3, Number.POSITIVE_INFINITY)).toThrow();
    expect(() => bjtCurrentRelations(1e308, 10)).toThrow();
  });
});

describe("bjtFixedBias", () => {
  it("handles cutoff for negative, zero, and boundary vbbV <= vbeOn", () => {
    for (const vbbV of [-5, 0, 0.4, 0.7]) {
      const res = bjtFixedBias(12, vbbV, 100_000, 1_000, 100);
      expect(res.region).toBe("cutoff");
      expect(Object.is(res.ibA, 0)).toBe(true);
      expect(Object.is(res.icA, 0)).toBe(true);
      expect(Object.is(res.ieA, 0)).toBe(true);
      expect(res.vceV).toBeCloseTo(12, 12);
      expect(Object.is(res.pTransistorW, 0)).toBe(true);
    }

    const customCutoff = bjtFixedBias(9, 0.65, 47_000, 1_000, 120, 0.65, 0.15);
    expect(customCutoff.region).toBe("cutoff");
    expect(customCutoff.vceV).toBeCloseTo(9, 12);

    const zeroThresholdCutoff = bjtFixedBias(5, 0, 10_000, 1_000, 50, 0, 0);
    expect(zeroThresholdCutoff.region).toBe("cutoff");
    expect(zeroThresholdCutoff.vceV).toBeCloseTo(5, 12);
  });

  it("solves active mode, enforces KCL/KVL/power balance, and agrees with solveDC", () => {
    const vcc = 12;
    const vbb = 5;
    const rb = 100_000;
    const rc = 1_000;
    const beta = 100;

    const res = bjtFixedBias(vcc, vbb, rb, rc, beta);
    expect(res.region).toBe("active");
    expect(res.ibA).toBeCloseTo(43e-6, 12);
    expect(res.icA).toBeCloseTo(4.3e-3, 12);
    expect(res.ieA).toBeCloseTo(4.343e-3, 12);
    expect(res.vceV).toBeCloseTo(7.7, 12);
    expect(res.pTransistorW).toBeCloseTo(7.7 * 4.3e-3 + 0.7 * 43e-6, 12);

    expect(Math.abs(res.icA + res.ibA - res.ieA)).toBeLessThan(1e-12);
    expect(Math.abs(vbb - res.ibA * rb - 0.7)).toBeLessThan(1e-12);
    expect(Math.abs(vcc - res.icA * rc - res.vceV)).toBeLessThan(1e-12);
    expect(
      Math.abs(
        vbb * res.ibA +
          vcc * res.icA -
          (res.ibA * res.ibA * rb + res.icA * res.icA * rc + res.pTransistorW),
      ),
    ).toBeLessThan(1e-12);

    const baseLoop = solveOrThrow([
      { id: "vbb", kind: "V", plus: "sbb", minus: "gnd", volts: vbb },
      { id: "rb", kind: "R", a: "sbb", b: "vb", ohms: rb },
      { id: "vbe", kind: "V", plus: "vb", minus: "gnd", volts: 0.7 },
    ]);
    const ibSolved = -baseLoop.currents.vbe!;
    expect(res.ibA).toBeCloseTo(ibSolved, 12);

    const collectorLoop = solveOrThrow([
      { id: "vcc", kind: "V", plus: "scc", minus: "gnd", volts: vcc },
      { id: "rc", kind: "R", a: "scc", b: "vc", ohms: rc },
      { id: "ic", kind: "I", from: "vc", to: "gnd", amps: beta * ibSolved },
    ]);
    expect(res.vceV).toBeCloseTo(collectorLoop.nodes.vc!, 12);
  });

  it("handles active-to-saturation boundary continuously and solves deep saturation", () => {
    // Exact boundary: ib = (1.75 - 0.75) / 12500 = 8e-5 A, ic = 8 mA, vce = 8.25 - 8 = 0.25 V === vceSat
    const atBoundary = bjtFixedBias(8.25, 1.75, 12_500, 1_000, 100, 0.75, 0.25);
    expect(atBoundary.region).toBe("active");
    expect(atBoundary.ibA).toBeCloseTo(8e-5, 12);
    expect(atBoundary.icA).toBeCloseTo(8e-3, 12);
    expect(atBoundary.vceV).toBeCloseTo(0.25, 12);

    const justPastBoundary = bjtFixedBias(8.25, 1.750001, 12_500, 1_000, 100, 0.75, 0.25);
    expect(justPastBoundary.region).toBe("saturation");
    expect(justPastBoundary.vceV).toBeCloseTo(0.25, 12);
    expect(justPastBoundary.icA).toBeCloseTo(8e-3, 12);
    expect(justPastBoundary.ibA).toBeCloseTo(atBoundary.ibA, 8);
    expect(justPastBoundary.pTransistorW).toBeCloseTo(atBoundary.pTransistorW, 8);

    // Deep saturation
    const sat = bjtFixedBias(12, 5, 10_000, 1_000, 100);
    expect(sat.region).toBe("saturation");
    expect(sat.vceV).toBeCloseTo(0.2, 12);
    expect(sat.ibA).toBeCloseTo(0.43e-3, 12);
    expect(sat.icA).toBeCloseTo(11.8e-3, 12);
    expect(sat.ieA).toBeCloseTo(12.23e-3, 12);
    expect(sat.icA / sat.ibA).toBeLessThan(100);
    expect(sat.pTransistorW).toBeCloseTo(0.2 * 11.8e-3 + 0.7 * 0.43e-3, 12);
    expect(Math.abs(sat.icA + sat.ibA - sat.ieA)).toBeLessThan(1e-12);
    expect(Math.abs(12 - sat.icA * 1_000 - sat.vceV)).toBeLessThan(1e-12);

    const satSolved = solveOrThrow([
      { id: "vbb", kind: "V", plus: "sbb", minus: "gnd", volts: 5 },
      { id: "rb", kind: "R", a: "sbb", b: "vb", ohms: 10_000 },
      { id: "vbe", kind: "V", plus: "vb", minus: "gnd", volts: 0.7 },
      { id: "vcc", kind: "V", plus: "scc", minus: "gnd", volts: 12 },
      { id: "rc", kind: "R", a: "scc", b: "vc", ohms: 1_000 },
      { id: "vce", kind: "V", plus: "vc", minus: "gnd", volts: 0.2 },
    ]);
    expect(sat.ibA).toBeCloseTo(-satSolved.currents.vbe!, 12);
    expect(sat.icA).toBeCloseTo(-satSolved.currents.vce!, 12);

    // Boundary vccV === vceSat with active base drive enters saturation with icA = 0
    const zeroHeadroom = bjtFixedBias(0.2, 3.3, 1_000, 100, 100, 0.7, 0.2);
    expect(zeroHeadroom.region).toBe("saturation");
    expect(zeroHeadroom.vceV).toBeCloseTo(0.2, 12);
    expect(Object.is(zeroHeadroom.icA, 0)).toBe(true);
    expect(zeroHeadroom.ibA).toBeCloseTo(2.6e-3, 12);
    expect(zeroHeadroom.ieA).toBeCloseTo(2.6e-3, 12);
    expect(zeroHeadroom.pTransistorW).toBeCloseTo(0.7 * 2.6e-3, 12);
  });

  it("rejects invalid domain and non-finite inputs", () => {
    expect(() => bjtFixedBias(0, 5, 10_000, 1_000, 100)).toThrow();
    expect(() => bjtFixedBias(-12, 5, 10_000, 1_000, 100)).toThrow();
    expect(() => bjtFixedBias(12, 5, 0, 1_000, 100)).toThrow();
    expect(() => bjtFixedBias(12, 5, 10_000, -100, 100)).toThrow();
    expect(() => bjtFixedBias(12, 5, 10_000, 1_000, 0)).toThrow();
    expect(() => bjtFixedBias(12, 5, 10_000, 1_000, 100, -0.1, 0.2)).toThrow();
    expect(() => bjtFixedBias(12, 5, 10_000, 1_000, 100, 0.7, -0.1)).toThrow();
    expect(() => bjtFixedBias(0.15, 5, 10_000, 1_000, 100, 0.7, 0.2)).toThrow();
    expect(() => bjtFixedBias(Number.NaN, 5, 10_000, 1_000, 100)).toThrow();
    expect(() => bjtFixedBias(12, Number.POSITIVE_INFINITY, 10_000, 1_000, 100)).toThrow();
  });
});

describe("bjtSwitchDesign", () => {
  it("sizes saturation base current and max base resistor with overdrive factor", () => {
    const design = bjtSwitchDesign(5, 3.3, 240, 50);
    expect(design.icSatA).toBeCloseTo(0.02, 12);
    expect(design.ibMinA).toBeCloseTo(0.0004, 12);
    expect(design.ibDriveA).toBeCloseTo(0.0008, 12);
    expect(design.rbMaxOhm).toBeCloseTo(3_250, 12);

    const edgeOverdrive = bjtSwitchDesign(12, 5, 590, 80, 1, 0.7, 0.2);
    expect(edgeOverdrive.icSatA).toBeCloseTo(0.02, 12);
    expect(edgeOverdrive.ibMinA).toBeCloseTo(0.00025, 12);
    expect(edgeOverdrive.ibDriveA).toBeCloseTo(0.00025, 12);
    expect(edgeOverdrive.rbMaxOhm).toBeCloseTo(17_200, 12);
  });

  it("guarantees saturation in bjtFixedBias at and below rbMaxOhm across beta >= betaMin", () => {
    const vcc = 12;
    const vDrive = 3.3;
    const rLoad = 100;
    const betaMin = 40;
    const design = bjtSwitchDesign(vcc, vDrive, rLoad, betaMin, 2.5, 0.7, 0.2);

    for (const rb of [design.rbMaxOhm, design.rbMaxOhm * 0.8]) {
      for (const beta of [betaMin, betaMin * 2, betaMin * 6]) {
        const solved = bjtFixedBias(vcc, vDrive, rb, rLoad, beta, 0.7, 0.2);
        expect(solved.region).toBe("saturation");
        expect(solved.icA).toBeCloseTo(design.icSatA, 12);
        expect(solved.vceV).toBeCloseTo(0.2, 12);
      }
    }

    // At overdriveFactor = 1 and rb = rbMaxOhm, beta = betaMin sits at the edge of saturation
    const edgeDesign = bjtSwitchDesign(10, 5, 1_000, 100, 1, 0.7, 0.2);
    const atEdge = bjtFixedBias(10, 5, edgeDesign.rbMaxOhm, 1_000, 100, 0.7, 0.2);
    expect(atEdge.vceV).toBeCloseTo(0.2, 12);
    expect(atEdge.icA).toBeCloseTo(edgeDesign.icSatA, 12);
  });

  it("rejects invalid constraints and non-finite inputs", () => {
    expect(() => bjtSwitchDesign(0.2, 5, 100, 50)).toThrow();
    expect(() => bjtSwitchDesign(0.1, 5, 100, 50)).toThrow();
    expect(() => bjtSwitchDesign(5, 0.7, 100, 50)).toThrow();
    expect(() => bjtSwitchDesign(5, 0.5, 100, 50)).toThrow();
    expect(() => bjtSwitchDesign(5, 3.3, 0, 50)).toThrow();
    expect(() => bjtSwitchDesign(5, 3.3, 100, 0)).toThrow();
    expect(() => bjtSwitchDesign(5, 3.3, 100, 50, 0.99)).toThrow();
    expect(() => bjtSwitchDesign(5, 3.3, 100, 50, 2, -0.1, 0.2)).toThrow();
    expect(() => bjtSwitchDesign(5, 3.3, 100, 50, 2, 0.7, -0.1)).toThrow();
    expect(() => bjtSwitchDesign(Number.NaN, 3.3, 100, 50)).toThrow();
    expect(() => bjtSwitchDesign(5, 3.3, Number.POSITIVE_INFINITY, 50)).toThrow();
    expect(() => bjtSwitchDesign(5, 3.3, 100, 50, Number.POSITIVE_INFINITY)).toThrow();
  });
});

describe("bjtDividerBias", () => {
  it("handles cutoff below and at vThV <= vbeOn", () => {
    const below = bjtDividerBias(12, 100_000, 5_000, 2_200, 1_000, 100);
    expect(below.vThV).toBeCloseTo(12 * (5_000 / 105_000), 12);
    expect(below.rThOhm).toBeCloseTo((100_000 * 5_000) / 105_000, 12);
    expect(below.region).toBe("cutoff");
    expect(below.ibA).toBe(0);
    expect(below.icA).toBe(0);
    expect(below.ieA).toBe(0);
    expect(below.veV).toBe(0);
    expect(below.vcV).toBe(12);
    expect(below.vceV).toBe(12);

    const exactBoundary = bjtDividerBias(1.4, 1_000, 1_000, 500, 100, 100, 0.7, 0.2);
    expect(exactBoundary.vThV).toBeCloseTo(0.7, 12);
    expect(exactBoundary.region).toBe("cutoff");
    expect(exactBoundary.vcV).toBe(1.4);
    expect(exactBoundary.veV).toBe(0);
    expect(exactBoundary.vceV).toBe(1.4);
  });

  it("solves active mode across reOhm > 0 and reOhm = 0, satisfies KCL/KVL < 1e-12, and matches solveDC", () => {
    const activeCases = [
      { vcc: 12, r1: 39_000, r2: 10_000, rc: 2_200, re: 1_000, beta: 100, vbeOn: 0.7, vceSat: 0.2 },
      { vcc: 15, r1: 22_000, r2: 6_800, rc: 1_500, re: 470, beta: 150, vbeOn: 0.7, vceSat: 0.2 },
      { vcc: 10, r1: 47_000, r2: 4_700, rc: 1_000, re: 0, beta: 80, vbeOn: 0.7, vceSat: 0.2 },
      { vcc: 9, r1: 18_000, r2: 12_000, rc: 1_200, re: 1_500, beta: 60, vbeOn: 0.65, vceSat: 0.15 },
    ];

    for (const c of activeCases) {
      const res = bjtDividerBias(c.vcc, c.r1, c.r2, c.rc, c.re, c.beta, c.vbeOn, c.vceSat);
      expect(res.region).toBe("active");

      // KCL & KVL residuals < 1e-12
      expect(Math.abs(res.icA + res.ibA - res.ieA)).toBeLessThan(1e-12);
      expect(Math.abs(res.vThV - res.ibA * res.rThOhm - c.vbeOn - res.ieA * c.re)).toBeLessThan(
        1e-12,
      );
      expect(Math.abs(c.vcc - res.icA * c.rc - res.vceV - res.ieA * c.re)).toBeLessThan(1e-12);
      expect(Math.abs(res.vcV - res.veV - res.vceV)).toBeLessThan(1e-12);

      // 1) Independent solveDC cross-check of the active base/emitter loop via reflected (beta + 1) * re
      const baseLoopElements: Element[] = [
        { id: "vcc", kind: "V", plus: "vcc", minus: "gnd", volts: c.vcc },
        { id: "r1", kind: "R", a: "vcc", b: "vb", ohms: c.r1 },
        { id: "r2", kind: "R", a: "vb", b: "gnd", ohms: c.r2 },
      ];
      if (c.re > 0) {
        baseLoopElements.push(
          { id: "vbe", kind: "V", plus: "vb", minus: "ve_loop", volts: c.vbeOn },
          { id: "reReflected", kind: "R", a: "ve_loop", b: "gnd", ohms: (c.beta + 1) * c.re },
        );
      } else {
        baseLoopElements.push({ id: "vbe", kind: "V", plus: "vb", minus: "gnd", volts: c.vbeOn });
      }
      const baseLoopSolved = solveOrThrow(baseLoopElements);
      expect(res.ibA).toBeCloseTo(-baseLoopSolved.currents.vbe!, 12);
      expect(res.veV + c.vbeOn).toBeCloseTo(baseLoopSolved.nodes.vb!, 12);
      if (c.re > 0) {
        expect(res.veV).toBeCloseTo(baseLoopSolved.nodes.ve_loop!, 12);
      }

      // 2) Full 4-node circuit solveDC cross-check (emitter, base, and collector loops together)
      const fullElements: Element[] = [
        { id: "vcc", kind: "V", plus: "vcc", minus: "gnd", volts: c.vcc },
        { id: "r1", kind: "R", a: "vcc", b: "vb", ohms: c.r1 },
        { id: "r2", kind: "R", a: "vb", b: "gnd", ohms: c.r2 },
        { id: "rc", kind: "R", a: "vcc", b: "vc", ohms: c.rc },
      ];
      if (c.re > 0) {
        fullElements.push(
          { id: "vbe", kind: "V", plus: "vb", minus: "ve", volts: c.vbeOn },
          { id: "re", kind: "R", a: "ve", b: "gnd", ohms: c.re },
          { id: "ic", kind: "I", from: "vc", to: "ve", amps: res.icA },
        );
      } else {
        fullElements.push(
          { id: "vbe", kind: "V", plus: "vb", minus: "gnd", volts: c.vbeOn },
          { id: "ic", kind: "I", from: "vc", to: "gnd", amps: res.icA },
        );
      }
      const fullSolved = solveOrThrow(fullElements);
      expect(res.ibA).toBeCloseTo(-fullSolved.currents.vbe!, 12);
      expect(res.vcV).toBeCloseTo(fullSolved.nodes.vc!, 12);
      expect(res.icA).toBeCloseTo(fullSolved.currents.rc!, 12);
      if (c.re > 0) {
        expect(res.veV).toBeCloseTo(fullSolved.nodes.ve!, 12);
        expect(res.vceV).toBeCloseTo(fullSolved.nodes.vc! - fullSolved.nodes.ve!, 12);
        expect(res.ieA).toBeCloseTo(fullSolved.currents.re!, 12);
      }
    }
  });

  it("transitions continuously across active/saturation boundaries and satisfies KCL/KVL < 1e-12 in saturation", () => {
    // Exact boundary with reOhm > 0 (all intermediate values exact in IEEE-754):
    // vTh = 3.25 V, rTh = 4032 Ω, ibAct = 2.5 / 8192 A, icAct = 5 / 256 A,
    // ieAct = 325 / 16384 A, veAct = 325 / 256 V, vcAct = 6.5 - 1275 / 256 = 389 / 256 V,
    // vceAct = 64 / 256 = 0.25 V === vceSat
    const atBoundaryWithRe = bjtDividerBias(6.5, 8_064, 8_064, 255, 64, 64, 0.75, 0.25);
    expect(atBoundaryWithRe.region).toBe("active");
    expect(atBoundaryWithRe.vceV).toBeCloseTo(0.25, 12);
    expect(atBoundaryWithRe.veV).toBeCloseTo(325 / 256, 12);
    expect(atBoundaryWithRe.vcV).toBeCloseTo(389 / 256, 12);

    const justPastBoundaryWithRe = bjtDividerBias(
      6.5,
      8_064,
      8_064,
      255 + 1e-9,
      64,
      64,
      0.75,
      0.25,
    );
    expect(justPastBoundaryWithRe.region).toBe("saturation");
    expect(justPastBoundaryWithRe.vceV).toBeCloseTo(0.25, 12);
    expect(justPastBoundaryWithRe.ibA).toBeCloseTo(atBoundaryWithRe.ibA, 10);
    expect(justPastBoundaryWithRe.icA).toBeCloseTo(atBoundaryWithRe.icA, 10);
    expect(justPastBoundaryWithRe.veV).toBeCloseTo(atBoundaryWithRe.veV, 10);

    // Exact boundary with reOhm = 0 (all intermediate values exact in IEEE-754):
    // vTh = 3.25 V, rTh = 4096 Ω, ibAct = 5 / 8192 A, icAct = 5 / 128 A,
    // vcAct = 6.5 - (5 / 128) * 160 = 0.25 V === vceSat
    const atBoundaryNoRe = bjtDividerBias(6.5, 8_192, 8_192, 160, 0, 64, 0.75, 0.25);
    expect(atBoundaryNoRe.region).toBe("active");
    expect(atBoundaryNoRe.vceV).toBeCloseTo(0.25, 12);

    const justPastBoundaryNoRe = bjtDividerBias(6.5, 8_192, 8_192, 160 + 1e-9, 0, 64, 0.75, 0.25);
    expect(justPastBoundaryNoRe.region).toBe("saturation");
    expect(justPastBoundaryNoRe.vceV).toBeCloseTo(0.25, 12);
    expect(justPastBoundaryNoRe.icA).toBeCloseTo(atBoundaryNoRe.icA, 10);

    const satCases = [
      { vcc: 12, r1: 10_000, r2: 10_000, rc: 4_700, re: 1_000, beta: 100, vbeOn: 0.7, vceSat: 0.2 },
      { vcc: 5, r1: 4_700, r2: 4_700, rc: 2_200, re: 220, beta: 150, vbeOn: 0.7, vceSat: 0.2 },
      { vcc: 10, r1: 10_000, r2: 10_000, rc: 2_000, re: 0, beta: 100, vbeOn: 0.7, vceSat: 0.2 },
      { vcc: 9, r1: 12_000, r2: 6_000, rc: 3_300, re: 330, beta: 200, vbeOn: 0.65, vceSat: 0.15 },
    ];

    for (const c of satCases) {
      const res = bjtDividerBias(c.vcc, c.r1, c.r2, c.rc, c.re, c.beta, c.vbeOn, c.vceSat);
      expect(res.region).toBe("saturation");
      expect(res.vceV).toBeCloseTo(c.vceSat, 12);
      expect(res.ibA).toBeGreaterThanOrEqual(0);
      expect(res.icA).toBeGreaterThanOrEqual(0);
      expect(res.icA / res.ibA).toBeLessThan(c.beta);

      // KCL & KVL residuals < 1e-12 in saturation
      expect(Math.abs(res.icA + res.ibA - res.ieA)).toBeLessThan(1e-12);
      expect(Math.abs(res.vThV - res.ibA * res.rThOhm - c.vbeOn - res.ieA * c.re)).toBeLessThan(
        1e-12,
      );
      expect(Math.abs(c.vcc - res.icA * c.rc - res.vceV - res.ieA * c.re)).toBeLessThan(1e-12);
      expect(Math.abs(res.vcV - res.veV - res.vceV)).toBeLessThan(1e-12);

      // Independent solveDC cross-check in saturation (clamped Vbe and Vce)
      const satElements: Element[] = [
        { id: "vcc", kind: "V", plus: "vcc", minus: "gnd", volts: c.vcc },
        { id: "r1", kind: "R", a: "vcc", b: "vb", ohms: c.r1 },
        { id: "r2", kind: "R", a: "vb", b: "gnd", ohms: c.r2 },
        { id: "rc", kind: "R", a: "vcc", b: "vc", ohms: c.rc },
      ];
      if (c.re > 0) {
        satElements.push(
          { id: "vbe", kind: "V", plus: "vb", minus: "ve", volts: c.vbeOn },
          { id: "vce", kind: "V", plus: "vc", minus: "ve", volts: c.vceSat },
          { id: "re", kind: "R", a: "ve", b: "gnd", ohms: c.re },
        );
      } else {
        satElements.push(
          { id: "vbe", kind: "V", plus: "vb", minus: "gnd", volts: c.vbeOn },
          { id: "vce", kind: "V", plus: "vc", minus: "gnd", volts: c.vceSat },
        );
      }
      const satSolved = solveOrThrow(satElements);
      expect(res.ibA).toBeCloseTo(-satSolved.currents.vbe!, 12);
      expect(res.icA).toBeCloseTo(-satSolved.currents.vce!, 12);
      expect(res.vcV).toBeCloseTo(satSolved.nodes.vc!, 12);
      if (c.re > 0) {
        expect(res.veV).toBeCloseTo(satSolved.nodes.ve!, 12);
        expect(res.ieA).toBeCloseTo(satSolved.currents.re!, 12);
      }
    }
  });

  it("guards ibA >= 0 and icA >= 0 under extreme custom saturation thresholds", () => {
    const res = bjtDividerBias(0.6, 100, 10_000, 1_000, 10_000, 100, 0.1, 0.5);
    expect(res.region).toBe("saturation");
    expect(res.ibA).toBeGreaterThanOrEqual(0);
    expect(res.icA).toBeGreaterThanOrEqual(0);
    expect(res.ieA).toBeCloseTo(res.ibA + res.icA, 12);
    expect(res.vceV).toBeCloseTo(0.5, 12);
  });

  it("rejects invalid domain and non-finite inputs", () => {
    expect(() => bjtDividerBias(0, 10_000, 10_000, 1_000, 500, 100, 0, 0)).toThrow();
    expect(() => bjtDividerBias(-12, 10_000, 10_000, 1_000, 500, 100)).toThrow();
    expect(() => bjtDividerBias(0.15, 10_000, 10_000, 1_000, 500, 100, 0.7, 0.2)).toThrow();
    expect(() => bjtDividerBias(12, 0, 10_000, 1_000, 500, 100)).toThrow();
    expect(() => bjtDividerBias(12, 10_000, 0, 1_000, 500, 100)).toThrow();
    expect(() => bjtDividerBias(12, 10_000, 10_000, 0, 500, 100)).toThrow();
    expect(() => bjtDividerBias(12, 10_000, 10_000, 1_000, -1, 100)).toThrow();
    expect(() => bjtDividerBias(12, 10_000, 10_000, 1_000, 500, 0)).toThrow();
    expect(() => bjtDividerBias(12, 10_000, 10_000, 1_000, 500, 100, -0.1, 0.2)).toThrow();
    expect(() => bjtDividerBias(12, 10_000, 10_000, 1_000, 500, 100, 0.7, -0.1)).toThrow();
    expect(() => bjtDividerBias(Number.NaN, 10_000, 10_000, 1_000, 500, 100)).toThrow();
    expect(() => bjtDividerBias(12, Number.POSITIVE_INFINITY, 10_000, 1_000, 500, 100)).toThrow();
    expect(() => bjtDividerBias(12, 1e200, 1e200, 1_000, 500, 100)).toThrow();
  });
});
