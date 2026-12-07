import { describe, expect, it } from "vitest";
import {
  VT_DIODE_300K,
  constDropSeries,
  rectifierRipple,
  shockleyCurrentA,
  shockleyLoadLine,
  zenerRegulator,
} from "./diodes";
import { solveDC } from "./solver";

describe("constDropSeries", () => {
  it("returns cutoff (zero current, voltage, and power) when vsV <= vdV", () => {
    expect(constDropSeries(-5, 0.7, 1000)).toEqual({
      conducting: false,
      iA: 0,
      vR: 0,
      pDiodeW: 0,
      pResW: 0,
    });
    expect(constDropSeries(0, 0.7, 1000)).toEqual({
      conducting: false,
      iA: 0,
      vR: 0,
      pDiodeW: 0,
      pResW: 0,
    });
    expect(constDropSeries(0.5, 0.7, 1000)).toEqual({
      conducting: false,
      iA: 0,
      vR: 0,
      pDiodeW: 0,
      pResW: 0,
    });
    expect(constDropSeries(0.7, 0.7, 1000)).toEqual({
      conducting: false,
      iA: 0,
      vR: 0,
      pDiodeW: 0,
      pResW: 0,
    });

    const zeroSupplyIdeal = constDropSeries(-0, 0, 100);
    expect(zeroSupplyIdeal.conducting).toBe(false);
    expect(Object.is(zeroSupplyIdeal.iA, 0)).toBe(true);
  });

  it("solves conducting series diode loop, conserves power, and agrees with solveDC", () => {
    // 9 V source, 2.0 V LED drop, 350 ohm resistor -> vR = 7 V, iA = 20 mA
    const led = constDropSeries(9, 2.0, 350);
    expect(led.conducting).toBe(true);
    expect(led.vR).toBeCloseTo(7.0, 12);
    expect(led.iA).toBeCloseTo(0.02, 12);
    expect(led.pDiodeW).toBeCloseTo(0.04, 12);
    expect(led.pResW).toBeCloseTo(0.14, 12);
    expect(led.pDiodeW + led.pResW).toBeCloseTo(9 * led.iA, 12);

    // Ideal diode (vdV = 0)
    const ideal = constDropSeries(5, 0, 1000);
    expect(ideal.conducting).toBe(true);
    expect(ideal.vR).toBeCloseTo(5, 12);
    expect(ideal.iA).toBeCloseTo(0.005, 12);
    expect(Object.is(ideal.pDiodeW, 0)).toBe(true);
    expect(ideal.pResW).toBeCloseTo(0.025, 12);

    // Cross-check conducting silicon diode against MNA solveDC
    const si = constDropSeries(12, 0.7, 1000);
    const solved = solveDC({
      ground: "gnd",
      elements: [
        { id: "vs", kind: "V", plus: "src", minus: "gnd", volts: 12 },
        { id: "vd", kind: "V", plus: "src", minus: "mid", volts: 0.7 },
        { id: "r", kind: "R", a: "mid", b: "gnd", ohms: 1000 },
      ],
    });
    expect(solved.ok).toBe(true);
    if (!solved.ok) return;
    expect(si.vR).toBeCloseTo(solved.nodes.mid!, 10);
    expect(si.iA).toBeCloseTo(solved.currents.r!, 10);
  });

  it("rejects invalid domain inputs", () => {
    expect(() => constDropSeries(Number.NaN, 0.7, 1000)).toThrow();
    expect(() => constDropSeries(Number.POSITIVE_INFINITY, 0.7, 1000)).toThrow();
    expect(() => constDropSeries(5, -0.1, 1000)).toThrow();
    expect(() => constDropSeries(5, Number.NaN, 1000)).toThrow();
    expect(() => constDropSeries(5, 0.7, 0)).toThrow();
    expect(() => constDropSeries(5, 0.7, -100)).toThrow();
    expect(() => constDropSeries(5, 0.7, Number.POSITIVE_INFINITY)).toThrow();
  });
});

describe("shockleyCurrentA", () => {
  it("exports VT_DIODE_300K and evaluates forward, zero, and reverse currents accurately", () => {
    expect(VT_DIODE_300K).toBe(0.02585);

    const zero = shockleyCurrentA(-0, 1e-12);
    expect(Object.is(zero, 0)).toBe(true);

    // Forward bias matches Shockley formula
    const vd = 0.65;
    const isA = 2.5e-12;
    const expected = isA * (Math.exp(vd / VT_DIODE_300K) - 1);
    expect(shockleyCurrentA(vd, isA)).toBeCloseTo(expected, 12);

    // Custom ideality factor n and thermal voltage vtV
    const n2 = shockleyCurrentA(1.2, 1e-12, 2, 0.026);
    expect(n2).toBeCloseTo(1e-12 * (Math.exp(1.2 / (2 * 0.026)) - 1), 12);

    // Small forward voltage avoids exp(x)-1 cancellation
    const tiny = shockleyCurrentA(1e-12, 1e-9, 1, VT_DIODE_300K);
    expect(tiny).toBeCloseTo((1e-9 * 1e-12) / VT_DIODE_300K, 24);

    // Deep reverse bias saturates at -isA
    expect(shockleyCurrentA(-5, 1e-12)).toBeCloseTo(-1e-12, 20);
  });

  it("throws clean Errors for exponent > 700 and invalid domain inputs", () => {
    // 20 / 0.02585 ≈ 773.69 > 700
    expect(() => shockleyCurrentA(20, 1e-12)).toThrow();
    expect(() => shockleyCurrentA(18.1, 1e-12, 1, VT_DIODE_300K)).toThrow();

    expect(() => shockleyCurrentA(Number.NaN, 1e-12)).toThrow();
    expect(() => shockleyCurrentA(0.7, 0)).toThrow();
    expect(() => shockleyCurrentA(0.7, -1e-12)).toThrow();
    expect(() => shockleyCurrentA(0.7, 1e-12, 0)).toThrow();
    expect(() => shockleyCurrentA(0.7, 1e-12, -1)).toThrow();
    expect(() => shockleyCurrentA(0.7, 1e-12, 1, 0)).toThrow();
    expect(() => shockleyCurrentA(0.7, 1e-12, 1, -0.025)).toThrow();
    expect(() => shockleyCurrentA(0.7, 1e-12, Number.POSITIVE_INFINITY)).toThrow();
  });
});

describe("shockleyLoadLine", () => {
  it("converges with < 1e-10 error and independently satisfies KVL and Shockley across varied R, Is, n, vtV", () => {
    const cases: Array<{ vsV: number; rOhm: number; isA: number; n?: number; vtV?: number }> = [
      { vsV: 5, rOhm: 1000, isA: 1e-12 },
      { vsV: 0.5, rOhm: 100, isA: 1e-12 },
      { vsV: 0.01, rOhm: 1000, isA: 1e-12 },
      { vsV: 1e-6, rOhm: 1000, isA: 1e-12 },
      { vsV: 1e-9, rOhm: 1e6, isA: 1e-12 },
      // Large supply where vsV / (n * vtV) > 700 — requires tight upper bracket
      { vsV: 30, rOhm: 1000, isA: 1e-12 },
      { vsV: 120, rOhm: 2200, isA: 1e-14 },
      // High-resistance / microamp and low-resistance / high-current regimes
      { vsV: 0.1, rOhm: 1e6, isA: 1e-12 },
      { vsV: 5, rOhm: 1, isA: 1e-12 },
      { vsV: 10, rOhm: 0.5, isA: 1e-9 },
      // Varied Is, n, and vtV
      { vsV: 12, rOhm: 470, isA: 1e-15, n: 1 },
      { vsV: 3.3, rOhm: 330, isA: 1e-6, n: 1.2 },
      { vsV: 9, rOhm: 680, isA: 1e-12, n: 1.8 },
      { vsV: 5, rOhm: 220, isA: 1e-11, n: 2.5, vtV: 0.026 },
      { vsV: 5, rOhm: 1000, isA: 1e-3, n: 1, vtV: 0.02 },
    ];

    for (const c of cases) {
      const n = c.n ?? 1;
      const vtV = c.vtV ?? VT_DIODE_300K;
      const res = shockleyLoadLine(c.vsV, c.rOhm, c.isA, n, vtV);

      expect(res.vdV).toBeGreaterThan(0);
      expect(res.vdV).toBeLessThan(c.vsV);
      expect(res.iA).toBeGreaterThan(0);
      expect(Number.isInteger(res.iterations)).toBe(true);
      expect(res.iterations).toBeGreaterThan(0);
      expect(res.iterations).toBeLessThanOrEqual(200);

      // Independent KVL check: vsV - iA * rOhm === vdV
      expect(c.vsV - res.iA * c.rOhm).toBeCloseTo(res.vdV, 12);
      expect(Math.abs(c.vsV - res.iA * c.rOhm - res.vdV)).toBeLessThan(1e-10);

      // Independent Shockley equation check: shockleyCurrentA(vdV, ...) === iA
      const iShockley = shockleyCurrentA(res.vdV, c.isA, n, vtV);
      expect(Math.abs(iShockley - res.iA)).toBeLessThan(1e-10);

      // Independent bracketing proof that |vdV - vd_exact| < 1e-10
      const evalResidual = (vd: number) =>
        shockleyCurrentA(vd, c.isA, n, vtV) - (c.vsV - vd) / c.rOhm;
      const vdLow = Math.max(0, res.vdV - 1e-10);
      const vdHigh = Math.min(c.vsV, res.vdV + 1e-10);
      expect(evalResidual(vdLow)).toBeLessThan(0);
      expect(evalResidual(vdHigh)).toBeGreaterThan(0);
    }
  });

  it("shows realistic diode drop (~0.57–0.75 V) and monotonic response to vsV and R", () => {
    const base = shockleyLoadLine(5, 1000, 1e-12);
    expect(base.vdV).toBeGreaterThan(0.5);
    expect(base.vdV).toBeLessThan(0.8);

    const higherSupply = shockleyLoadLine(10, 1000, 1e-12);
    expect(higherSupply.vdV).toBeGreaterThan(base.vdV);
    expect(higherSupply.iA).toBeGreaterThan(base.iA);

    const smallerResistor = shockleyLoadLine(5, 100, 1e-12);
    expect(smallerResistor.vdV).toBeGreaterThan(base.vdV);
    expect(smallerResistor.iA).toBeGreaterThan(base.iA);
  });

  it("rejects non-positive and non-finite inputs and unreachable roots", () => {
    expect(() => shockleyLoadLine(0, 1000, 1e-12)).toThrow();
    expect(() => shockleyLoadLine(-5, 1000, 1e-12)).toThrow();
    expect(() => shockleyLoadLine(5, 0, 1e-12)).toThrow();
    expect(() => shockleyLoadLine(5, -100, 1e-12)).toThrow();
    expect(() => shockleyLoadLine(5, 1000, 0)).toThrow();
    expect(() => shockleyLoadLine(5, 1000, -1e-12)).toThrow();
    expect(() => shockleyLoadLine(5, 1000, 1e-12, 0)).toThrow();
    expect(() => shockleyLoadLine(5, 1000, 1e-12, 1, 0)).toThrow();
    expect(() => shockleyLoadLine(Number.NaN, 1000, 1e-12)).toThrow();
    expect(() => shockleyLoadLine(5, Number.POSITIVE_INFINITY, 1e-12)).toThrow();
    // Root requires exponent > 700 (vsV / (rOhm * isA) >> exp(700))
    expect(() => shockleyLoadLine(1000, 1e-200, 1e-200)).toThrow();
  });
});

describe("rectifierRipple", () => {
  it("computes half-wave vs full-wave frequency doubling and ripple reduction", () => {
    // Same peak output (ideal diodes vdDropV = 0) demonstrates exact 2x frequency, 0.5x ripple
    const halfIdeal = rectifierRipple(12, 0, 60, 1000, 470e-6, "half");
    const fullIdeal = rectifierRipple(12, 0, 60, 1000, 470e-6, "full");

    expect(halfIdeal.vOutPeakV).toBeCloseTo(12, 12);
    expect(fullIdeal.vOutPeakV).toBeCloseTo(12, 12);
    expect(halfIdeal.fRippleHz).toBe(60);
    expect(fullIdeal.fRippleHz).toBe(120);
    expect(fullIdeal.fRippleHz).toBe(2 * halfIdeal.fRippleHz);
    expect(fullIdeal.vRipplePP).toBeCloseTo(0.5 * halfIdeal.vRipplePP, 12);
    expect(fullIdeal.vDcApproxV).toBeGreaterThan(halfIdeal.vDcApproxV);

    // Realistic silicon diode drops: 0.7 V half-wave vs 1.4 V full-wave bridge
    const halfSi = rectifierRipple(17, 0.7, 60, 500, 1000e-6, "half");
    expect(halfSi.vOutPeakV).toBeCloseTo(16.3, 12);
    expect(halfSi.fRippleHz).toBe(60);
    expect(halfSi.vRipplePP).toBeCloseTo(16.3 / (60 * 500 * 1000e-6), 12);
    expect(halfSi.vDcApproxV).toBeCloseTo(halfSi.vOutPeakV - halfSi.vRipplePP / 2, 12);

    const bridgeSi = rectifierRipple(17, 1.4, 60, 500, 1000e-6, "full");
    expect(bridgeSi.vOutPeakV).toBeCloseTo(15.6, 12);
    expect(bridgeSi.fRippleHz).toBe(120);
    expect(bridgeSi.vRipplePP).toBeCloseTo(15.6 / (120 * 500 * 1000e-6), 12);
    expect(bridgeSi.vRipplePP).toBeLessThan(halfSi.vRipplePP);
    expect(bridgeSi.vDcApproxV).toBeCloseTo(bridgeSi.vOutPeakV - bridgeSi.vRipplePP / 2, 12);

    // Increasing filter capacitance reduces ripple proportionally
    const largerCap = rectifierRipple(17, 1.4, 60, 500, 2000e-6, "full");
    expect(largerCap.vRipplePP).toBeCloseTo(0.5 * bridgeSi.vRipplePP, 12);
  });

  it("clamps vOutPeakV and vDcApproxV at 0 when diode drop or ripple exceeds peak", () => {
    const belowDrop = rectifierRipple(0.5, 0.7, 60, 1000, 100e-6, "half");
    expect(belowDrop.vOutPeakV).toBe(0);
    expect(belowDrop.vRipplePP).toBe(0);
    expect(belowDrop.vDcApproxV).toBe(0);

    const hugeRipple = rectifierRipple(5, 0.7, 50, 100, 10e-6, "half");
    expect(hugeRipple.vOutPeakV).toBeCloseTo(4.3, 12);
    expect(hugeRipple.vRipplePP).toBeGreaterThan(2 * hugeRipple.vOutPeakV);
    expect(hugeRipple.vDcApproxV).toBe(0);
  });

  it("rejects invalid domain inputs", () => {
    expect(() => rectifierRipple(-1, 0.7, 60, 1000, 100e-6, "half")).toThrow();
    expect(() => rectifierRipple(12, -0.7, 60, 1000, 100e-6, "half")).toThrow();
    expect(() => rectifierRipple(12, 0.7, 0, 1000, 100e-6, "half")).toThrow();
    expect(() => rectifierRipple(12, 0.7, -60, 1000, 100e-6, "full")).toThrow();
    expect(() => rectifierRipple(12, 0.7, 60, 0, 100e-6, "half")).toThrow();
    expect(() => rectifierRipple(12, 0.7, 60, 1000, 0, "half")).toThrow();
    expect(() => rectifierRipple(Number.NaN, 0.7, 60, 1000, 100e-6, "half")).toThrow();
    expect(() =>
      rectifierRipple(12, 0.7, 60, 1000, Number.POSITIVE_INFINITY, "full"),
    ).toThrow();
    expect(() =>
      rectifierRipple(12, 0.7, 60, 1000, 100e-6, "bridge" as "half"),
    ).toThrow();
  });
});

describe("zenerRegulator", () => {
  it("acts as an unloaded voltage divider below breakdown and agrees with solveDC", () => {
    // vTh = 10 * 200 / (300 + 200) = 4 V < vz = 5.1 V -> NOT regulating
    const z = zenerRegulator(10, 5.1, 300, 200);
    expect(z.vTheveninV).toBeCloseTo(4, 12);
    expect(z.regulating).toBe(false);
    expect(z.vOutV).toBeCloseTo(4, 12);
    expect(z.iSeriesA).toBeCloseTo(0.02, 12);
    expect(z.iLoadA).toBeCloseTo(0.02, 12);
    expect(z.iZenerA).toBe(0);
    expect(z.pZenerW).toBe(0);

    // Cross-check voltage divider against MNA solveDC (open Zener)
    const solved = solveDC({
      ground: "gnd",
      elements: [
        { id: "vs", kind: "V", plus: "src", minus: "gnd", volts: 10 },
        { id: "rs", kind: "R", a: "src", b: "vout", ohms: 300 },
        { id: "rl", kind: "R", a: "vout", b: "gnd", ohms: 200 },
      ],
    });
    expect(solved.ok).toBe(true);
    if (!solved.ok) return;
    expect(z.vOutV).toBeCloseTo(solved.nodes.vout!, 10);
    expect(z.iSeriesA).toBeCloseTo(solved.currents.rs!, 10);
    expect(z.iLoadA).toBeCloseTo(solved.currents.rl!, 10);
  });

  it("clamps output at vzV in regulation, satisfies KCL, and agrees with solveDC", () => {
    // vTh = 12 * 1000 / (220 + 1000) ≈ 9.836 V >= vz = 5.1 V -> regulating
    const z = zenerRegulator(12, 5.1, 220, 1000);
    expect(z.vTheveninV).toBeCloseTo((12 * 1000) / 1220, 12);
    expect(z.regulating).toBe(true);
    expect(z.vOutV).toBe(5.1);
    expect(z.iSeriesA).toBeCloseTo((12 - 5.1) / 220, 12);
    expect(z.iLoadA).toBeCloseTo(5.1 / 1000, 12);
    expect(z.iZenerA).toBeCloseTo(z.iSeriesA - z.iLoadA, 12);
    expect(z.iSeriesA).toBeCloseTo(z.iLoadA + z.iZenerA, 12);
    expect(z.pZenerW).toBeCloseTo(5.1 * z.iZenerA, 12);

    // Cross-check regulated circuit against solveDC with ideal Zener clamp V = vzV
    const solved = solveDC({
      ground: "gnd",
      elements: [
        { id: "vs", kind: "V", plus: "src", minus: "gnd", volts: 12 },
        { id: "rs", kind: "R", a: "src", b: "vout", ohms: 220 },
        { id: "rl", kind: "R", a: "vout", b: "gnd", ohms: 1000 },
        { id: "vz", kind: "V", plus: "vout", minus: "gnd", volts: 5.1 },
      ],
    });
    expect(solved.ok).toBe(true);
    if (!solved.ok) return;
    expect(z.vOutV).toBeCloseTo(solved.nodes.vout!, 10);
    expect(z.iSeriesA).toBeCloseTo(solved.currents.rs!, 10);
    expect(z.iLoadA).toBeCloseTo(solved.currents.rl!, 10);
    // Voltage-source current is out of + terminal, so reverse Zener shunt current is -currents.vz
    expect(z.iZenerA).toBeCloseTo(-solved.currents.vz!, 10);
  });

  it("handles exact breakdown boundary vTheveninV === vzV continuously without negative iZener", () => {
    const knee = zenerRegulator(12, 6, 100, 100);
    expect(knee.vTheveninV).toBe(6);
    expect(knee.regulating).toBe(true);
    expect(knee.vOutV).toBe(6);
    expect(knee.iSeriesA).toBeCloseTo(0.06, 12);
    expect(knee.iLoadA).toBeCloseTo(0.06, 12);
    expect(knee.iZenerA).toBe(0);
    expect(knee.pZenerW).toBe(0);
  });

  it("rejects non-positive and non-finite domain inputs", () => {
    expect(() => zenerRegulator(0, 5.1, 220, 1000)).toThrow();
    expect(() => zenerRegulator(-12, 5.1, 220, 1000)).toThrow();
    expect(() => zenerRegulator(12, 0, 220, 1000)).toThrow();
    expect(() => zenerRegulator(12, -5.1, 220, 1000)).toThrow();
    expect(() => zenerRegulator(12, 5.1, 0, 1000)).toThrow();
    expect(() => zenerRegulator(12, 5.1, -220, 1000)).toThrow();
    expect(() => zenerRegulator(12, 5.1, 220, 0)).toThrow();
    expect(() => zenerRegulator(12, 5.1, 220, -1000)).toThrow();
    expect(() => zenerRegulator(Number.NaN, 5.1, 220, 1000)).toThrow();
    expect(() => zenerRegulator(12, Number.POSITIVE_INFINITY, 220, 1000)).toThrow();
  });
});
