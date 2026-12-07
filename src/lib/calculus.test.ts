import { describe, expect, it } from "vitest";
import {
  capacitorCurrent,
  expDecayDerivativeAt,
  inductorPeakSineVoltage,
  inductorVoltage,
  numericalDerivative,
  powerDerivative,
  quadraticVertexTime,
  secantSlope,
  sineDerivativeAt,
} from "./calculus";
import { rcChargeCurrent, rcChargeVoltage } from "./solver";

function expectRelClose(got: number, expected: number, relTol = 1e-7, absFloor = 1e-10): void {
  const tol = Math.max(absFloor, relTol * Math.abs(expected));
  expect(Math.abs(got - expected)).toBeLessThanOrEqual(tol);
}

describe("secantSlope", () => {
  it("computes positive, negative, zero, and reversed-order slopes", () => {
    expect(secantSlope(2, 10, 1, 5)).toBeCloseTo(2, 12);
    expect(secantSlope(10, 2, 1, 5)).toBeCloseTo(-2, 12);
    expect(secantSlope(10, 2, 5, 1)).toBeCloseTo(2, 12);
    expect(secantSlope(5, 5, 3, 1)).toBe(0);
    expect(Object.is(secantSlope(5, 5, 3, 1), -0)).toBe(false);
  });

  it("converges to the instantaneous derivative as the interval shrinks", () => {
    const f = (t: number) => 3 * t * t - 2 * t + 5;
    const t0 = 2;
    const exact = powerDerivative(3, 2, t0) + powerDerivative(-2, 1, t0);
    const coarse = secantSlope(f(t0), f(t0 + 0.1), t0, t0 + 0.1);
    const fine = secantSlope(f(t0), f(t0 + 1e-5), t0, t0 + 1e-5);
    expect(Math.abs(fine - exact)).toBeLessThan(Math.abs(coarse - exact));
    expect(fine).toBeCloseTo(exact, 4);
  });

  it("throws when t2 === t1 or inputs/outputs are non-finite", () => {
    expect(() => secantSlope(1, 5, 2, 2)).toThrow();
    expect(() => secantSlope(Number.NaN, 5, 1, 2)).toThrow();
    expect(() => secantSlope(1, Number.POSITIVE_INFINITY, 1, 2)).toThrow();
    expect(() => secantSlope(1, 5, Number.NEGATIVE_INFINITY, 2)).toThrow();
    expect(() => secantSlope(1, 5, 1, Number.NaN)).toThrow();
    expect(() => secantSlope(-1e308, 1e308, 0, 1)).toThrow();
  });
});

describe("powerDerivative", () => {
  it("handles constant, linear, higher-order, negative, and fractional powers", () => {
    expect(powerDerivative(7, 0, 0)).toBe(0);
    expect(powerDerivative(7, 0, -3)).toBe(0);
    expect(powerDerivative(5, 1, 0)).toBe(5);
    expect(powerDerivative(-4, 1, -10)).toBe(-4);
    expect(powerDerivative(0, 1, 5)).toBe(0);
    expect(Object.is(powerDerivative(-0, 1, 5), -0)).toBe(false);

    expect(powerDerivative(3, 2, 4)).toBeCloseTo(24, 12);
    expect(powerDerivative(3, 2, 0)).toBe(0);
    expect(powerDerivative(5, 3, -2)).toBeCloseTo(60, 12);
    expect(powerDerivative(2, -1, 2)).toBeCloseTo(-0.5, 12);
    expect(powerDerivative(3, -2, 2)).toBeCloseTo(-0.75, 12);
    expect(powerDerivative(6, 0.5, 4)).toBeCloseTo(1.5, 12);
    expect(powerDerivative(4, 1.5, 0)).toBe(0);
  });

  it("matches numericalDerivative for multi-term polynomials and non-polynomial powers", () => {
    // p(t) = 4t^3 - 3t^2 + 5t - 7
    const poly = (t: number) => 4 * t ** 3 - 3 * t ** 2 + 5 * t - 7;
    const polyDeriv = (t: number) =>
      powerDerivative(4, 3, t) +
      powerDerivative(-3, 2, t) +
      powerDerivative(5, 1, t) +
      powerDerivative(-7, 0, t);

    for (const t of [-2, -0.5, 0, 1.25, 3]) {
      const exact = 12 * t ** 2 - 6 * t + 5;
      expect(polyDeriv(t)).toBeCloseTo(exact, 12);
      expectRelClose(polyDeriv(t), numericalDerivative(poly, t), 1e-7);
    }

    // Negative and fractional power checks away from t = 0
    const invSq = (t: number) => 2 * t ** -2;
    expectRelClose(powerDerivative(2, -2, 1.5), numericalDerivative(invSq, 1.5), 1e-7);

    const root = (t: number) => 6 * t ** 0.5;
    expectRelClose(powerDerivative(6, 0.5, 4), numericalDerivative(root, 4), 1e-7);
  });

  it("throws on non-finite inputs or singular evaluation points", () => {
    expect(() => powerDerivative(Number.NaN, 2, 1)).toThrow();
    expect(() => powerDerivative(2, Number.POSITIVE_INFINITY, 1)).toThrow();
    expect(() => powerDerivative(2, 2, Number.NEGATIVE_INFINITY)).toThrow();
    expect(() => powerDerivative(1, -1, 0)).toThrow();
    expect(() => powerDerivative(0, -1, 0)).toThrow();
    expect(() => powerDerivative(1, 0.5, 0)).toThrow();
    expect(() => powerDerivative(1, 0.5, -4)).toThrow();
  });
});

describe("quadraticVertexTime", () => {
  it("computes the exact vertex time where derivative equals zero", () => {
    expect(quadraticVertexTime(2, -12)).toBeCloseTo(3, 12);
    expect(quadraticVertexTime(-5, 20)).toBeCloseTo(2, 12);
    expect(quadraticVertexTime(3, 0)).toBe(0);
    expect(Object.is(quadraticVertexTime(3, 0), -0)).toBe(false);
    expect(quadraticVertexTime(1e308, 1e308)).toBeCloseTo(-0.5, 12);
  });

  it("agrees with both powerDerivative and numericalDerivative at the vertex", () => {
    const cases: [number, number, number][] = [
      [2.5, -15, 7],
      [-0.8, 4.8, -1.2],
      [4, 0, 9],
    ];
    for (const [a, b, c] of cases) {
      const tStar = quadraticVertexTime(a, b);
      const quad = (t: number) => a * t * t + b * t + c;
      const analyticSlope = powerDerivative(a, 2, tStar) + powerDerivative(b, 1, tStar);
      expect(analyticSlope).toBeCloseTo(0, 12);
      expect(numericalDerivative(quad, tStar)).toBeCloseTo(0, 7);
      if (a > 0) {
        expect(quad(tStar)).toBeLessThan(quad(tStar + 0.1));
        expect(quad(tStar)).toBeLessThan(quad(tStar - 0.1));
      } else {
        expect(quad(tStar)).toBeGreaterThan(quad(tStar + 0.1));
        expect(quad(tStar)).toBeGreaterThan(quad(tStar - 0.1));
      }
    }
  });

  it("throws when a === 0 or inputs are non-finite", () => {
    expect(() => quadraticVertexTime(0, 5)).toThrow();
    expect(() => quadraticVertexTime(Number.NaN, 5)).toThrow();
    expect(() => quadraticVertexTime(2, Number.POSITIVE_INFINITY)).toThrow();
  });
});

describe("sineDerivativeAt", () => {
  it("matches exact analytical values amp * omega * cos(omega * t)", () => {
    expect(sineDerivativeAt(5, 3, 0)).toBeCloseTo(15, 12);
    expect(sineDerivativeAt(5, 2, Math.PI / 4)).toBeCloseTo(0, 12);
    expect(sineDerivativeAt(5, 2, Math.PI / 2)).toBeCloseTo(-10, 12);
    expect(sineDerivativeAt(4, 1, Math.PI / 3)).toBeCloseTo(2, 12);
    expect(sineDerivativeAt(0, 100, 0.25)).toBe(0);
    expect(Object.is(sineDerivativeAt(-0, 100, 0.25), -0)).toBe(false);
  });

  it("matches numericalDerivative for sin(omega * t) across frequencies", () => {
    const cases = [
      { amp: 3.5, omega: 4, t: 0.7 },
      { amp: -2, omega: 1.5, t: 1.9 },
      { amp: 12, omega: 2 * Math.PI * 60, t: 0.0025 },
      { amp: 0.5, omega: 2 * Math.PI * 1000, t: 0.0001 },
    ];
    for (const { amp, omega, t } of cases) {
      const fn = (x: number) => amp * Math.sin(omega * x);
      const analytic = sineDerivativeAt(amp, omega, t);
      expectRelClose(analytic, numericalDerivative(fn, t), 1e-5);
      const fineH = Math.min(1e-6, 1e-4 / omega);
      expectRelClose(analytic, numericalDerivative(fn, t, fineH), 1e-8);
    }
  });

  it("throws on non-finite inputs", () => {
    expect(() => sineDerivativeAt(Number.NaN, 1, 0)).toThrow();
    expect(() => sineDerivativeAt(1, Number.POSITIVE_INFINITY, 0)).toThrow();
    expect(() => sineDerivativeAt(1, 1, Number.NEGATIVE_INFINITY)).toThrow();
  });
});

describe("expDecayDerivativeAt", () => {
  it("matches exact analytical values -(v0 / tau) * exp(-t / tau)", () => {
    expect(expDecayDerivativeAt(10, 2, 0)).toBeCloseTo(-5, 12);
    expect(expDecayDerivativeAt(10, 2, 2)).toBeCloseTo(-5 * Math.exp(-1), 12);
    expect(expDecayDerivativeAt(-12, 0.5, 0.5)).toBeCloseTo(24 * Math.exp(-1), 12);
    expect(expDecayDerivativeAt(10, 1, 1000)).toBe(0);
    expect(Object.is(expDecayDerivativeAt(10, 1, 1000), -0)).toBe(false);
  });

  it("matches numericalDerivative for v0 * exp(-t / tau)", () => {
    const cases = [
      { v0: 10, tau: 2, t: 0 },
      { v0: 10, tau: 2, t: 1.4 },
      { v0: -5, tau: 0.25, t: 0.3 },
      { v0: 12, tau: 0.004, t: 0.006 },
    ];
    for (const { v0, tau, t } of cases) {
      const fn = (x: number) => v0 * Math.exp(-x / tau);
      const analytic = expDecayDerivativeAt(v0, tau, t);
      expectRelClose(analytic, numericalDerivative(fn, t), 1e-6);
      const fineH = Math.min(1e-6, tau * 1e-4);
      expectRelClose(analytic, numericalDerivative(fn, t, fineH), 1e-8);
    }
  });

  it("throws when tau <= 0 or inputs/outputs are non-finite", () => {
    expect(() => expDecayDerivativeAt(10, 0, 1)).toThrow();
    expect(() => expDecayDerivativeAt(10, -2, 1)).toThrow();
    expect(() => expDecayDerivativeAt(Number.NaN, 1, 0)).toThrow();
    expect(() => expDecayDerivativeAt(10, Number.POSITIVE_INFINITY, 0)).toThrow();
    expect(() => expDecayDerivativeAt(10, 1, Number.NaN)).toThrow();
    expect(() => expDecayDerivativeAt(10, 1, -10000)).toThrow();
    expect(() => expDecayDerivativeAt(0, 1, -10000)).toThrow();
  });
});

describe("capacitorCurrent", () => {
  it("computes i = C * dv/dt for rising, steady, and falling capacitor voltages", () => {
    expect(capacitorCurrent(100e-6, 200)).toBeCloseTo(0.02, 12);
    expect(capacitorCurrent(47e-6, -500)).toBeCloseTo(-0.0235, 12);
    expect(capacitorCurrent(100e-6, 0)).toBe(0);
    expect(Object.is(capacitorCurrent(100e-6, -0), -0)).toBe(false);
    expect(capacitorCurrent(0, 120)).toBe(0);
  });

  it("matches RC charging current C * d/dt[V(1 - exp(-t/tau))], solver rcChargeCurrent, and numericalDerivative", () => {
    const cases = [
      { V: 12, R: 2000, C: 100e-6, t: 0 },
      { V: 12, R: 2000, C: 100e-6, t: 0.2 },
      { V: 5, R: 10_000, C: 100e-6, t: 1.0 },
      { V: 15, R: 500, C: 47e-6, t: 0.03 },
    ];
    for (const { V, R, C, t } of cases) {
      const tau = R * C;
      // v_C(t) = V * (1 - exp(-t / tau)) = V - V * exp(-t / tau)
      // => dv_C/dt = expDecayDerivativeAt(-V, tau, t) = (V / tau) * exp(-t / tau)
      const dvDtAnalytical = expDecayDerivativeAt(-V, tau, t);
      const iAnalytic = capacitorCurrent(C, dvDtAnalytical);
      const iExpected = (V / R) * Math.exp(-t / tau);

      expect(iAnalytic).toBeCloseTo(iExpected, 12);
      expect(iAnalytic).toBeCloseTo(rcChargeCurrent(V, R, C, t), 12);

      const dvDtNumerical = numericalDerivative((x) => rcChargeVoltage(V, R, C, x), t);
      const iNumerical = capacitorCurrent(C, dvDtNumerical);
      expectRelClose(iNumerical, iAnalytic, 1e-6);
    }
  });

  it("throws on negative capacitance or non-finite inputs", () => {
    expect(() => capacitorCurrent(-1e-6, 10)).toThrow();
    expect(() => capacitorCurrent(Number.NaN, 10)).toThrow();
    expect(() => capacitorCurrent(1e-6, Number.POSITIVE_INFINITY)).toThrow();
  });
});

describe("inductorVoltage and inductorPeakSineVoltage", () => {
  it("computes v = L * di/dt and peak sine voltage 2 * pi * f * L * I_peak", () => {
    expect(inductorVoltage(10e-3, 500)).toBeCloseTo(5, 12);
    expect(inductorVoltage(25e-3, -400)).toBeCloseTo(-10, 12);
    expect(inductorVoltage(10e-3, 0)).toBe(0);
    expect(inductorVoltage(0, 100)).toBe(0);

    expect(inductorPeakSineVoltage(10e-3, 2, 60)).toBeCloseTo(2 * Math.PI * 60 * 0.01 * 2, 12);
    expect(inductorPeakSineVoltage(10e-3, 2, 0)).toBe(0);
    expect(inductorPeakSineVoltage(0, 2, 60)).toBe(0);
    expect(Object.is(inductorPeakSineVoltage(10e-3, -0, 60), -0)).toBe(false);
  });

  it("cross-checks inductor sine peak voltage against sineDerivativeAt and numericalDerivative", () => {
    const cases = [
      { L: 15e-3, iPeak: 1.5, freqHz: 60 },
      { L: 2.2e-3, iPeak: 0.4, freqHz: 1000 },
    ];
    for (const { L, iPeak, freqHz } of cases) {
      const omega = 2 * Math.PI * freqHz;
      const iWave = (t: number) => iPeak * Math.sin(omega * t);
      const expectedPeak = inductorPeakSineVoltage(L, iPeak, freqHz);

      // Peak occurs at zero crossings of sin(omega * t), such as t = 0 and t = 1 / freqHz
      const vAtZeroAnalytic = inductorVoltage(L, sineDerivativeAt(iPeak, omega, 0));
      const vAtZeroNumerical = inductorVoltage(L, numericalDerivative(iWave, 0));
      expect(vAtZeroAnalytic).toBeCloseTo(expectedPeak, 12);
      expectRelClose(vAtZeroNumerical, expectedPeak, 1e-5);

      // Sample across one period and verify the maximum magnitude equals V_peak
      const period = 1 / freqHz;
      let maxNumerical = 0;
      for (let k = 0; k < 64; k++) {
        const t = (k / 64) * period;
        const vInst = Math.abs(inductorVoltage(L, numericalDerivative(iWave, t)));
        if (vInst > maxNumerical) maxNumerical = vInst;
      }
      expectRelClose(maxNumerical, expectedPeak, 1e-5);
    }
  });

  it("throws on negative inductance, negative frequency, or non-finite inputs", () => {
    expect(() => inductorVoltage(-1e-3, 10)).toThrow();
    expect(() => inductorVoltage(Number.NaN, 10)).toThrow();
    expect(() => inductorVoltage(1e-3, Number.NEGATIVE_INFINITY)).toThrow();

    expect(() => inductorPeakSineVoltage(-1e-3, 1, 60)).toThrow();
    expect(() => inductorPeakSineVoltage(1e-3, 1, -60)).toThrow();
    expect(() => inductorPeakSineVoltage(Number.NaN, 1, 60)).toThrow();
    expect(() => inductorPeakSineVoltage(1e-3, Number.POSITIVE_INFINITY, 60)).toThrow();
    expect(() => inductorPeakSineVoltage(1e-3, 1, Number.NaN)).toThrow();
  });
});

describe("numericalDerivative", () => {
  it("supports custom step size h and validates arguments and function outputs", () => {
    expect(numericalDerivative((t) => 7 * t - 3, 4, 1e-3)).toBeCloseTo(7, 9);
    expect(numericalDerivative((t) => t * t, -3)).toBeCloseTo(-6, 7);

    expect(() => numericalDerivative((t) => t, Number.NaN)).toThrow();
    expect(() => numericalDerivative((t) => t, 1, 0)).toThrow();
    expect(() => numericalDerivative((t) => t, 1, -1e-6)).toThrow();
    expect(() => numericalDerivative((t) => t, 1, Number.POSITIVE_INFINITY)).toThrow();
    expect(() => numericalDerivative((t) => t, 1e308, 1e308)).toThrow();
    expect(() => numericalDerivative((t) => Math.log(t), 0)).toThrow();
    expect(() => numericalDerivative(() => Number.POSITIVE_INFINITY, 1)).toThrow();
  });
});
