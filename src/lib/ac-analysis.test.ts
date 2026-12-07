import { describe, expect, it } from "vitest";
import {
  acVoltageDivider,
  cAdd,
  capacitorImpedance,
  cDiv,
  cMul,
  cParallel,
  cSub,
  inductorImpedance,
  parallelRlcAdmittance,
  seriesRlcImpedance,
  signedAngleDeg,
  solveAcSeries,
} from "./ac-analysis";
import { complex, magnitude, type Complex } from "./complex";

function expectComplexClose(got: Complex, expected: Complex, digits = 11): void {
  expect(got.re).toBeCloseTo(expected.re, digits);
  expect(got.im).toBeCloseTo(expected.im, digits);
}

function fromDeg(mag: number, deg: number): Complex {
  const rad = (deg * Math.PI) / 180;
  return complex(mag * Math.cos(rad), mag * Math.sin(rad));
}

describe("complex arithmetic and signedAngleDeg", () => {
  it("performs addition, subtraction, multiplication, and division accurately", () => {
    const a = complex(3, 4);
    const b = complex(1, -2);

    expectComplexClose(cAdd(a, b), complex(4, 2));
    expectComplexClose(cSub(a, b), complex(2, 6));
    expectComplexClose(cMul(a, b), complex(11, -2));
    expectComplexClose(cDiv(a, b), complex(-1, 2));

    // Algebraic identities: (a + b) - b = a, (a / b) * b = a, (a * b) / b = a
    expectComplexClose(cSub(cAdd(a, b), b), a);
    expectComplexClose(cMul(cDiv(a, b), b), a);
    expectComplexClose(cDiv(cMul(a, b), b), a);

    // Reciprocal of pure imaginary: 1 / (j4) = -j0.25
    expectComplexClose(cDiv(complex(1, 0), complex(0, 4)), complex(0, -0.25));
  });

  it("handles extreme scales in cDiv without spurious overflow or underflow", () => {
    expectComplexClose(cDiv(complex(3e200, 4e200), complex(1e200, 2e200)), complex(2.2, -0.4));
    expectComplexClose(cDiv(complex(3e-200, 4e-200), complex(1e-200, 2e-200)), complex(2.2, -0.4));
  });

  it("normalizes -0 to +0 across arithmetic and angle helpers", () => {
    const zZero = cSub(complex(5, 0), complex(5, 0));
    expect(Object.is(zZero.re, 0)).toBe(true);
    expect(Object.is(zZero.im, 0)).toBe(true);

    const zNegZeroMul = cMul(complex(-0, 0), complex(3, -4));
    expect(Object.is(zNegZeroMul.re, 0)).toBe(true);
    expect(Object.is(zNegZeroMul.im, 0)).toBe(true);

    const zNegZeroDiv = cDiv(complex(-0, 0), complex(2, 0));
    expect(Object.is(zNegZeroDiv.re, 0)).toBe(true);
    expect(Object.is(zNegZeroDiv.im, 0)).toBe(true);

    const angleAtPosReal = signedAngleDeg(complex(5, -0));
    expect(Object.is(angleAtPosReal, 0)).toBe(true);
  });

  it("computes signedAngleDeg in (-180, 180] and returns 0 when |z| < 1e-15", () => {
    expect(signedAngleDeg(complex(5, 0))).toBe(0);
    expect(signedAngleDeg(complex(0, 5))).toBeCloseTo(90, 12);
    expect(signedAngleDeg(complex(0, -5))).toBeCloseTo(-90, 12);
    expect(signedAngleDeg(complex(-5, 0))).toBeCloseTo(180, 12);
    expect(signedAngleDeg(complex(1, 1))).toBeCloseTo(45, 12);
    expect(signedAngleDeg(complex(1, -1))).toBeCloseTo(-45, 12);
    expect(signedAngleDeg(complex(-1, -1))).toBeCloseTo(-135, 12);

    expect(signedAngleDeg(complex(0, 0))).toBe(0);
    expect(signedAngleDeg(complex(-5e-16, 5e-16))).toBe(0);
    expect(signedAngleDeg(complex(-2e-16, -2e-16))).toBe(0);
  });
});

describe("reactive element impedances, series impedance, and parallel admittance", () => {
  it("computes inductor and capacitor impedances and verifies j*omega*L vs -j/(omega*C)", () => {
    const omega = 2 * Math.PI * 1000;
    const l = 15e-3;
    const c = 4.7e-6;

    const zL = inductorImpedance(omega, l);
    expect(zL.re).toBe(0);
    expect(zL.im).toBeCloseTo(omega * l, 11);

    const zC = capacitorImpedance(omega, c);
    expect(zC.re).toBe(0);
    expect(zC.im).toBeCloseTo(-1 / (omega * c), 11);

    // 1 / (j * omega * C) === -j / (omega * C)
    expectComplexClose(cDiv(complex(1, 0), complex(0, omega * c)), zC);

    // DC limit for inductor (short circuit) and zero inductance
    expectComplexClose(inductorImpedance(0, l), complex(0, 0));
    expectComplexClose(inductorImpedance(omega, 0), complex(0, 0));
  });

  it("computes seriesRlcImpedance for R, RL, RC, and RLC combinations", () => {
    const omega = 1000;
    const r = 120;
    const l = 0.08; // +j80 Ω
    const c = 25e-6; // -j40 Ω

    expectComplexClose(seriesRlcImpedance(r, omega), complex(120, 0));
    expectComplexClose(seriesRlcImpedance(r, omega, l, undefined), complex(120, 80));
    expectComplexClose(seriesRlcImpedance(r, omega, undefined, c), complex(120, -40));
    expectComplexClose(seriesRlcImpedance(r, omega, l, c), complex(120, 40));

    // DC R and RL are allowed
    expectComplexClose(seriesRlcImpedance(50, 0, l), complex(50, 0));
  });

  it("computes parallelRlcAdmittance and agrees with 1 / Z_parallel", () => {
    const omega = 2500;
    const r = 200;
    const l = 0.04; // Z_L = j100 -> Y_L = -j0.01 S
    const c = 6e-6; // Z_C = -j66.6667 -> Y_C = j0.015 S

    expectComplexClose(parallelRlcAdmittance(r, omega), complex(0.005, 0));
    expectComplexClose(parallelRlcAdmittance(r, omega, l, undefined), complex(0.005, -0.01));
    expectComplexClose(parallelRlcAdmittance(r, omega, undefined, c), complex(0.005, 0.015));

    const y = parallelRlcAdmittance(r, omega, l, c);
    expectComplexClose(y, complex(0.005, 0.005));

    const zPar = cParallel(cParallel(complex(r, 0), inductorImpedance(omega, l)), capacitorImpedance(omega, c));
    expectComplexClose(cDiv(complex(1, 0), y), zPar);

    // DC parallel RC is valid (capacitor is open, Y = 1/R)
    expectComplexClose(parallelRlcAdmittance(r, 0, undefined, c), complex(0.005, 0));
  });
});

describe("series RLC solver and KVL in complex form", () => {
  it("satisfies complex KVL V_R + V_L + V_C === V_s across inductive, capacitive, and shifted-phase cases", () => {
    const cases = [
      { vsPeak: 24, vsPhaseDeg: 0, rOhms: 100, freqHz: 1000, l: 0.03, c: 2e-6 }, // inductive
      { vsPeak: 15, vsPhaseDeg: 35, rOhms: 75, freqHz: 400, l: 0.01, c: 10e-6 }, // capacitive
      { vsPeak: 120, vsPhaseDeg: -125, rOhms: 60, freqHz: 60, l: 0.25, c: 30e-6 }, // power line
    ];

    for (const tc of cases) {
      const sol = solveAcSeries(tc.vsPeak, tc.vsPhaseDeg, tc.rOhms, tc.freqHz, tc.l, tc.c);
      const omega = 2 * Math.PI * tc.freqHz;
      const vs = fromDeg(tc.vsPeak, tc.vsPhaseDeg);

      const vR = cMul(sol.current, complex(tc.rOhms, 0));
      const vL = cMul(sol.current, inductorImpedance(omega, tc.l));
      const vC = cMul(sol.current, capacitorImpedance(omega, tc.c));

      // KVL: V_R + V_L + V_C === V_s
      const kvlSum = cAdd(cAdd(vR, vL), vC);
      expectComplexClose(kvlSum, vs, 10);

      // Magnitudes and phase relationships
      expect(sol.zMag).toBeCloseTo(magnitude(sol.z), 11);
      expect(sol.iMag).toBeCloseTo(magnitude(sol.current), 11);
      expect(sol.vResMag).toBeCloseTo(magnitude(vR), 11);
      expect(sol.vIndMag).toBeCloseTo(magnitude(vL), 11);
      expect(sol.vCapMag).toBeCloseTo(magnitude(vC), 11);
      expect(Math.hypot(sol.vResMag, sol.vIndMag - sol.vCapMag)).toBeCloseTo(tc.vsPeak, 10);

      // Verify current lag/lead relative to source
      const netReactance = omega * tc.l - 1 / (omega * tc.c);
      if (netReactance > 0) {
        expect(sol.zAngleDeg).toBeGreaterThan(0);
      } else {
        expect(sol.zAngleDeg).toBeLessThan(0);
      }
    }
  });

  it("handles R-only, RL, RC, and zero-source-voltage series circuits", () => {
    const rl = solveAcSeries(10, 0, 30, 1000 / (2 * Math.PI), 0.04, undefined);
    // omega = 1000 => Z = 30 + j40, |Z| = 50, angle = atan2(40, 30) = 53.1301°
    expectComplexClose(rl.z, complex(30, 40));
    expect(rl.zMag).toBeCloseTo(50, 11);
    expect(rl.zAngleDeg).toBeCloseTo((Math.atan2(40, 30) * 180) / Math.PI, 11);
    expect(rl.iMag).toBeCloseTo(0.2, 11);
    expect(rl.iPhaseDeg).toBeCloseTo(-rl.zAngleDeg, 11);
    expect(rl.vResMag).toBeCloseTo(6, 11);
    expect(rl.vIndMag).toBeCloseTo(8, 11);
    expect(rl.vCapMag).toBe(0);

    const rc = solveAcSeries(10, 0, 40, 1000 / (2 * Math.PI), undefined, 1 / 30000);
    // omega = 1000 => Z = 40 - j30, |Z| = 50
    expectComplexClose(rc.z, complex(40, -30));
    expect(rc.zMag).toBeCloseTo(50, 11);
    expect(rc.iMag).toBeCloseTo(0.2, 11);
    expect(rc.vResMag).toBeCloseTo(8, 11);
    expect(rc.vCapMag).toBeCloseTo(6, 11);
    expect(rc.vIndMag).toBe(0);

    const dead = solveAcSeries(0, 45, 50, 60, 0.1, 10e-6);
    expect(dead.iMag).toBe(0);
    expect(dead.iPhaseDeg).toBe(0);
    expect(dead.vResMag).toBe(0);
    expect(dead.vIndMag).toBe(0);
    expect(dead.vCapMag).toBe(0);
  });
});

describe("parallel RLC KCL and resonance cancellation", () => {
  it("satisfies KCL at a parallel RLC node: I_R + I_L + I_C === V * Y", () => {
    const r = 100;
    const l = 20e-3;
    const c = 5e-6;
    const vNode = fromDeg(24, -25);

    for (const omega of [1500, 1 / Math.sqrt(l * c), 5000]) {
      const iR = cDiv(vNode, complex(r, 0));
      const iL = cDiv(vNode, inductorImpedance(omega, l));
      const iC = cDiv(vNode, capacitorImpedance(omega, c));
      const totalBranchCurrent = cAdd(cAdd(iR, iL), iC);

      const y = parallelRlcAdmittance(r, omega, l, c);
      const vTimesY = cMul(vNode, y);

      expectComplexClose(totalBranchCurrent, vTimesY, 11);

      const zEq = cParallel(cParallel(complex(r, 0), inductorImpedance(omega, l)), capacitorImpedance(omega, c));
      expectComplexClose(cDiv(vNode, zEq), totalBranchCurrent, 10);
    }
  });

  it("exhibits exact reactive cancellation at series and parallel resonance omega = 1 / sqrt(LC)", () => {
    const r = 10;
    const l = 25e-3; // 25 mH
    const c = 10e-6; // 10 µF
    const omega0 = 1 / Math.sqrt(l * c); // 2000 rad/s => X_L = X_C = 50 Ω => Q = 5
    const freq0 = omega0 / (2 * Math.PI);

    // Series resonance: imaginary impedance cancels, current is purely in phase with source
    const zSeries = seriesRlcImpedance(r, omega0, l, c);
    expectComplexClose(zSeries, complex(r, 0), 12);

    const sol = solveAcSeries(10, 30, r, freq0, l, c);
    expect(sol.zMag).toBeCloseTo(r, 11);
    expect(sol.zAngleDeg).toBeCloseTo(0, 11);
    expect(sol.iMag).toBeCloseTo(1, 11); // 10 V / 10 Ω = 1 A
    expect(sol.iPhaseDeg).toBeCloseTo(30, 11);
    // High-Q voltage magnification: |V_L| = |V_C| = 50 V > |V_s| = 10 V, yet KVL cancels them
    expect(sol.vIndMag).toBeCloseTo(50, 10);
    expect(sol.vCapMag).toBeCloseTo(50, 10);

    const vR = cMul(sol.current, complex(r, 0));
    const vL = cMul(sol.current, inductorImpedance(omega0, l));
    const vC = cMul(sol.current, capacitorImpedance(omega0, c));
    expectComplexClose(cAdd(vL, vC), complex(0, 0), 10);
    expectComplexClose(cAdd(cAdd(vR, vL), vC), fromDeg(10, 30), 10);

    // Parallel resonance: inductive and capacitive susceptances/currents cancel
    const rPar = 250;
    const yPar = parallelRlcAdmittance(rPar, omega0, l, c);
    expectComplexClose(yPar, complex(1 / rPar, 0), 12);

    const vNode = fromDeg(20, -15);
    const iL = cDiv(vNode, inductorImpedance(omega0, l));
    const iC = cDiv(vNode, capacitorImpedance(omega0, c));
    const iR = cDiv(vNode, complex(rPar, 0));
    expectComplexClose(cAdd(iL, iC), complex(0, 0), 11);
    expectComplexClose(cAdd(cAdd(iR, iL), iC), iR, 11);
  });
});

describe("AC voltage divider and Thevenin reduction with parallel impedance", () => {
  it("computes complex voltage division and satisfies KVL across top and bottom branches", () => {
    const omega = 1000;
    const vs = fromDeg(12, 15);
    const zTop = complex(1000, 0);
    const zBottom = capacitorImpedance(omega, 1e-6); // -j1000 Ω

    const vBottom = acVoltageDivider(vs, zTop, zBottom);
    const vTop = acVoltageDivider(vs, zBottom, zTop);

    expectComplexClose(cAdd(vTop, vBottom), vs, 11);
    expect(magnitude(vBottom)).toBeCloseTo(12 / Math.SQRT2, 11);
    expect(signedAngleDeg(vBottom)).toBeCloseTo(15 - 45, 11);
  });

  it("matches full loaded-divider circuit via AC Thevenin V_th and Z_th = Z1 || Z2", () => {
    const omega = 2 * Math.PI * 1200;
    const vs = fromDeg(20, 40);
    const z1 = cAdd(complex(120, 0), inductorImpedance(omega, 15e-3));
    const z2 = cAdd(complex(180, 0), capacitorImpedance(omega, 0.68e-6));
    const zLoad = complex(330, 90);

    // Direct method: load in parallel with bottom branch Z2
    const z2Loaded = cParallel(z2, zLoad);
    const vLoadDirect = acVoltageDivider(vs, z1, z2Loaded);

    // Thevenin method: open-circuit V_th and equivalent Z_th = Z1 || Z2
    const vTh = acVoltageDivider(vs, z1, z2);
    const zTh = cParallel(z1, z2);
    const vLoadThevenin = acVoltageDivider(vTh, zTh, zLoad);

    expectComplexClose(vLoadThevenin, vLoadDirect, 11);
    expectComplexClose(cParallel(z1, complex(0, 0)), complex(0, 0));
    expectComplexClose(cParallel(z1, z1), cDiv(z1, complex(2, 0)));
  });
});

describe("domain errors and non-finite input checks", () => {
  it("rejects zero denominators in cDiv, cParallel, and acVoltageDivider", () => {
    expect(() => cDiv(complex(1, 2), complex(0, 0))).toThrow();
    expect(() => cDiv(complex(1, 2), complex(-0, -0))).toThrow();

    expect(() => cParallel(complex(0, 0), complex(0, 0))).toThrow();
    expect(() => cParallel(complex(0, 50), complex(0, -50))).toThrow();

    expect(() => acVoltageDivider(complex(10, 0), complex(25, 40), complex(-25, -40))).toThrow();
  });

  it("rejects invalid physical domain parameters for impedances, admittances, and series solver", () => {
    expect(() => inductorImpedance(-1, 1e-3)).toThrow();
    expect(() => inductorImpedance(100, -1e-3)).toThrow();

    expect(() => capacitorImpedance(0, 1e-6)).toThrow();
    expect(() => capacitorImpedance(-100, 1e-6)).toThrow();
    expect(() => capacitorImpedance(100, 0)).toThrow();
    expect(() => capacitorImpedance(100, -1e-6)).toThrow();
    expect(() => capacitorImpedance(1e-200, 1e-200)).toThrow();

    expect(() => seriesRlcImpedance(-10, 1000)).toThrow();
    expect(() => seriesRlcImpedance(10, -1000)).toThrow();
    expect(() => seriesRlcImpedance(10, 1000, -1e-3)).toThrow();
    expect(() => seriesRlcImpedance(10, 1000, 1e-3, 0)).toThrow();
    expect(() => seriesRlcImpedance(10, 0, 1e-3, 1e-6)).toThrow();

    expect(() => parallelRlcAdmittance(0, 1000)).toThrow();
    expect(() => parallelRlcAdmittance(-50, 1000)).toThrow();
    expect(() => parallelRlcAdmittance(50, -100)).toThrow();
    expect(() => parallelRlcAdmittance(50, 0, 1e-3)).toThrow();
    expect(() => parallelRlcAdmittance(50, 1000, 0)).toThrow();
    expect(() => parallelRlcAdmittance(50, 1000, -1e-3)).toThrow();
    expect(() => parallelRlcAdmittance(50, 1000, 1e-3, -1e-6)).toThrow();

    expect(() => solveAcSeries(10, 0, -5, 60)).toThrow();
    expect(() => solveAcSeries(10, 0, 50, -60)).toThrow();
    expect(() => solveAcSeries(10, 0, 50, 0, 1e-3, 1e-6)).toThrow();
    expect(() => solveAcSeries(10, 0, 0, 60)).toThrow();
    expect(() => solveAcSeries(10, 0, 50, 60, -1e-3)).toThrow();
    expect(() => solveAcSeries(10, 0, 50, 60, 1e-3, 0)).toThrow();
  });

  it("rejects NaN and Infinity across all exported functions", () => {
    const nanZ = complex(Number.NaN, 0);
    const infZ = complex(0, Number.POSITIVE_INFINITY);

    expect(() => cAdd(nanZ, complex(1, 0))).toThrow();
    expect(() => cSub(complex(1, 0), infZ)).toThrow();
    expect(() => cMul(complex(1e308, 0), complex(10, 0))).toThrow();
    expect(() => cDiv(infZ, complex(1, 0))).toThrow();
    expect(() => cParallel(nanZ, complex(10, 0))).toThrow();
    expect(() => signedAngleDeg(nanZ)).toThrow();
    expect(() => signedAngleDeg(infZ)).toThrow();
    expect(() => acVoltageDivider(nanZ, complex(1, 0), complex(1, 0))).toThrow();

    expect(() => inductorImpedance(Number.NaN, 1)).toThrow();
    expect(() => inductorImpedance(100, Number.POSITIVE_INFINITY)).toThrow();
    expect(() => capacitorImpedance(Number.NaN, 1e-6)).toThrow();
    expect(() => capacitorImpedance(100, Number.POSITIVE_INFINITY)).toThrow();
    expect(() => seriesRlcImpedance(Number.NaN, 100)).toThrow();
    expect(() => parallelRlcAdmittance(100, Number.POSITIVE_INFINITY)).toThrow();
    expect(() => solveAcSeries(Number.NaN, 0, 100, 60)).toThrow();
    expect(() => solveAcSeries(10, Number.POSITIVE_INFINITY, 100, 60)).toThrow();
    expect(() => solveAcSeries(10, 0, 100, Number.NaN)).toThrow();
  });
});
