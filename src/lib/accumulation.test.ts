import { describe, expect, it } from "vitest";
import {
  capacitorStoredEnergy,
  capacitorVoltageChange,
  expPulseIntegral,
  halfLifeFromTau,
  piecewiseIntegral,
  powerIntegral,
  simpsonIntegral,
  timeToFraction,
  trapezoidArea,
} from "./accumulation";

describe("trapezoidArea and piecewiseIntegral", () => {
  it("computes exact signed area of a trapezoid and normalizes -0", () => {
    expect(trapezoidArea(2, 6, 3)).toBeCloseTo(12, 12);
    expect(trapezoidArea(-4, -2, 3)).toBeCloseTo(-9, 12);
    expect(trapezoidArea(-2, 2, 5)).toBe(0);
    expect(Object.is(trapezoidArea(-2, 2, -5), 0)).toBe(true);
    expect(Object.is(trapezoidArea(3, 5, 0), 0)).toBe(true);
  });

  it("integrates piecewise-linear waveforms exactly and matches segment-wise Simpson integration", () => {
    // Trapezoidal current pulse: ramp 0 -> 4 A in 2 s, hold 4 A for 3 s, ramp 4 -> 0 A in 1 s
    const pulse: [number, number][] = [
      [0, 0],
      [2, 4],
      [5, 4],
      [6, 0],
    ];
    // Areas: 0.5*4*2 + 4*3 + 0.5*4*1 = 4 + 12 + 2 = 18 C
    expect(piecewiseIntegral(pulse)).toBeCloseTo(18, 12);

    // Cross-check each linear segment with simpsonIntegral
    let simpsonTotal = 0;
    for (let i = 1; i < pulse.length; i++) {
      const [t1, y1] = pulse[i - 1]!;
      const [t2, y2] = pulse[i]!;
      const slope = (y2 - y1) / (t2 - t1);
      simpsonTotal += simpsonIntegral((t) => y1 + slope * (t - t1), t1, t2);
    }
    expect(piecewiseIntegral(pulse)).toBeCloseTo(simpsonTotal, 10);

    // Bipolar waveform with zero net integral
    const bipolar: [number, number][] = [
      [0, 0],
      [1, 3],
      [2, 0],
      [3, -3],
      [4, 0],
    ];
    expect(piecewiseIntegral(bipolar)).toBe(0);
    expect(Object.is(piecewiseIntegral([[0, -2], [2, 2]]), 0)).toBe(true);
  });

  it("rejects invalid point lists, non-increasing time, and non-finite inputs", () => {
    expect(() => trapezoidArea(Number.NaN, 1, 1)).toThrow();
    expect(() => trapezoidArea(1, Number.POSITIVE_INFINITY, 1)).toThrow();
    expect(() => trapezoidArea(1, 2, Number.NEGATIVE_INFINITY)).toThrow();

    expect(() => piecewiseIntegral([])).toThrow();
    expect(() => piecewiseIntegral([[0, 5]])).toThrow();
    expect(() => piecewiseIntegral([[0, 1], [0, 2]])).toThrow();
    expect(() => piecewiseIntegral([[0, 1], [2, 3], [1.5, 4]])).toThrow();
    expect(() => piecewiseIntegral([[0, 1], [1, Number.NaN]])).toThrow();
    expect(() => piecewiseIntegral([[0, 1], [Number.POSITIVE_INFINITY, 2]])).toThrow();
  });
});

describe("powerIntegral", () => {
  it("matches analytical power-rule integrals and simpsonIntegral for polynomials and fractional powers", () => {
    // Constant: ∫_2^5 4 dt = 12
    expect(powerIntegral(4, 0, 2, 5)).toBeCloseTo(12, 12);
    expect(powerIntegral(4, 0, 2, 5)).toBeCloseTo(simpsonIntegral(() => 4, 2, 5), 10);

    // Linear: ∫_0^4 3t dt = 24
    expect(powerIntegral(3, 1, 0, 4)).toBeCloseTo(24, 12);
    expect(powerIntegral(3, 1, 0, 4)).toBeCloseTo(simpsonIntegral((t) => 3 * t, 0, 4), 10);

    // Cubic & quartic across negative and positive bounds
    expect(powerIntegral(2.5, 3, -2, 3)).toBeCloseTo((2.5 / 4) * (81 - 16), 12);
    expect(powerIntegral(2.5, 3, -2, 3)).toBeCloseTo(simpsonIntegral((t) => 2.5 * t ** 3, -2, 3), 10);

    expect(powerIntegral(1.2, 4, -1, 2)).toBeCloseTo((1.2 / 5) * (32 - -1), 12);
    expect(powerIntegral(1.2, 4, -1, 2)).toBeCloseTo(simpsonIntegral((t) => 1.2 * t ** 4, -1, 2, 400), 8);

    // Fractional powers
    expect(powerIntegral(3, 0.5, 1, 9)).toBeCloseTo(2 * (27 - 1), 12);
    expect(powerIntegral(3, 0.5, 1, 9)).toBeCloseTo(simpsonIntegral((t) => 3 * Math.sqrt(t), 1, 9, 400), 8);
    expect(powerIntegral(1, -0.5, 0, 4)).toBeCloseTo(4, 12);
    expect(powerIntegral(1, -0.5, 0.25, 4)).toBeCloseTo(simpsonIntegral((t) => t ** -0.5, 0.25, 4, 800), 8);

    // Negative power away from 0
    expect(powerIntegral(6, -2, 1, 3)).toBeCloseTo(6 * (1 - 1 / 3), 12);
    expect(powerIntegral(6, -2, 1, 3)).toBeCloseTo(simpsonIntegral((t) => 6 / (t * t), 1, 3, 600), 8);
    expect(powerIntegral(6, -2, -3, -1)).toBeCloseTo(6 * (1 - 1 / 3), 12);
    expect(powerIntegral(6, -2, -3, -1)).toBeCloseTo(simpsonIntegral((t) => 6 / (t * t), -3, -1, 600), 8);
  });

  it("supports power === -1 away from 0 and handles reversed or equal bounds", () => {
    expect(powerIntegral(1, -1, 1, Math.E)).toBeCloseTo(1, 12);
    expect(powerIntegral(5, -1, 2, 10)).toBeCloseTo(5 * Math.log(5), 12);
    expect(powerIntegral(5, -1, 2, 10)).toBeCloseTo(simpsonIntegral((t) => 5 / t, 2, 10, 400), 8);

    // Reversed bounds negate the result
    expect(powerIntegral(5, -1, 10, 2)).toBeCloseTo(-5 * Math.log(5), 12);
    expect(powerIntegral(2, 2, 5, 2)).toBeCloseTo(-powerIntegral(2, 2, 2, 5), 12);

    // Strictly negative interval for 1/t
    expect(powerIntegral(3, -1, -8, -2)).toBeCloseTo(3 * Math.log(0.25), 12);
    expect(powerIntegral(3, -1, -8, -2)).toBeCloseTo(simpsonIntegral((t) => 3 / t, -8, -2, 400), 8);

    // Zero-width interval
    expect(powerIntegral(4, -1, 3, 3)).toBe(0);
    expect(powerIntegral(4, 2, 0, 0)).toBe(0);
  });

  it("throws when power <= -1 crosses or touches 0, or on invalid inputs", () => {
    expect(() => powerIntegral(1, -1, -1, 1)).toThrow();
    expect(() => powerIntegral(1, -1, 1, -1)).toThrow();
    expect(() => powerIntegral(1, -1, 0, 2)).toThrow();
    expect(() => powerIntegral(1, -1, -2, 0)).toThrow();
    expect(() => powerIntegral(1, -1, 0, 0)).toThrow();
    expect(() => powerIntegral(0, -1, -1, 1)).toThrow();

    // Non-integrable inverse power >= 1 order pole at 0
    expect(() => powerIntegral(1, -2, -1, 1)).toThrow();
    expect(() => powerIntegral(1, -2, 0, 2)).toThrow();

    // Non-real fractional root and non-finite inputs
    expect(() => powerIntegral(1, 0.5, -1, 4)).toThrow();
    expect(() => powerIntegral(Number.NaN, 2, 0, 1)).toThrow();
    expect(() => powerIntegral(1, Number.POSITIVE_INFINITY, 0, 1)).toThrow();
    expect(() => powerIntegral(1, 2, Number.NaN, 1)).toThrow();
    expect(() => powerIntegral(1, 2, 0, Number.POSITIVE_INFINITY)).toThrow();
  });
});

describe("halfLifeFromTau, timeToFraction, and expPulseIntegral", () => {
  it("computes RC decay half-life and fraction timing consistently", () => {
    const r = 10_000;
    const c = 220e-6;
    const tau = r * c; // 2.2 s
    const v0 = 12;

    const tHalf = halfLifeFromTau(tau);
    expect(tHalf).toBeCloseTo(tau * Math.LN2, 12);
    expect(tHalf).toBeCloseTo(timeToFraction(tau, 0.5), 12);
    expect(v0 * Math.exp(-tHalf / tau)).toBeCloseTo(0.5 * v0, 12);

    expect(timeToFraction(tau, 1 / Math.E)).toBeCloseTo(tau, 12);
    expect(Object.is(timeToFraction(tau, 1), 0)).toBe(true);

    for (const frac of [0.8, 0.37, 0.1, 0.01]) {
      const t = timeToFraction(tau, frac);
      expect(Math.exp(-t / tau)).toBeCloseTo(frac, 12);
    }

    // Integral of discharge current (V0/R)*e^(-t/tau) from 0 to tHalf equals half the initial charge C*V0
    const qDischargedAtHalf = expPulseIntegral(v0 / r, tau, tHalf);
    expect(qDischargedAtHalf).toBeCloseTo(0.5 * c * v0, 12);
    expect(qDischargedAtHalf).toBeCloseTo(
      simpsonIntegral((t) => (v0 / r) * Math.exp(-t / tau), 0, tHalf),
      10,
    );
  });

  it("computes exponential pulse integrals accurately across scales and matches simpsonIntegral", () => {
    const cases = [
      { peak: 0.05, tau: 0.02, tEnd: 0.02 },
      { peak: 1.5, tau: 0.4, tEnd: 1.2 },
      { peak: -0.2, tau: 0.5, tEnd: 0.75 },
      { peak: 10, tau: 1, tEnd: 5 },
    ];
    for (const { peak, tau, tEnd } of cases) {
      const exact = peak * tau * (1 - Math.exp(-tEnd / tau));
      const got = expPulseIntegral(peak, tau, tEnd);
      const num = simpsonIntegral((t) => peak * Math.exp(-t / tau), 0, tEnd, 400);
      expect(got).toBeCloseTo(exact, 12);
      expect(got).toBeCloseTo(num, 8);
    }

    // Zero duration and small-t/tau precision (no cancellation)
    expect(Object.is(expPulseIntegral(5, 2, 0), 0)).toBe(true);
    expect(expPulseIntegral(5, 1, 1e-12)).toBeCloseTo(5e-12, 22);
    expect(expPulseIntegral(5, 1, 1e-12)).toBeCloseTo(
      simpsonIntegral((t) => 5 * Math.exp(-t), 0, 1e-12),
      20,
    );
  });

  it("throws on invalid tau, fractionRemaining, tEnd, or non-finite inputs", () => {
    expect(() => halfLifeFromTau(0)).toThrow();
    expect(() => halfLifeFromTau(-1)).toThrow();
    expect(() => halfLifeFromTau(Number.NaN)).toThrow();
    expect(() => halfLifeFromTau(Number.POSITIVE_INFINITY)).toThrow();

    expect(() => timeToFraction(0, 0.5)).toThrow();
    expect(() => timeToFraction(-2, 0.5)).toThrow();
    expect(() => timeToFraction(1, 0)).toThrow();
    expect(() => timeToFraction(1, -0.1)).toThrow();
    expect(() => timeToFraction(1, 1.01)).toThrow();
    expect(() => timeToFraction(1, Number.NaN)).toThrow();

    expect(() => expPulseIntegral(1, 0, 1)).toThrow();
    expect(() => expPulseIntegral(1, -0.5, 1)).toThrow();
    expect(() => expPulseIntegral(1, 1, -0.01)).toThrow();
    expect(() => expPulseIntegral(Number.NaN, 1, 1)).toThrow();
    expect(() => expPulseIntegral(1, Number.POSITIVE_INFINITY, 1)).toThrow();
  });
});

describe("capacitorVoltageChange, capacitorStoredEnergy, and energy-integral identity", () => {
  it("computes ΔV = Q/C and stored energy 0.5 * C * V^2", () => {
    expect(capacitorVoltageChange(0.012, 1000e-6)).toBeCloseTo(12, 12);
    expect(capacitorVoltageChange(-0.005, 500e-6)).toBeCloseTo(-10, 12);
    expect(Object.is(capacitorVoltageChange(0, 1e-3), 0)).toBe(true);

    expect(capacitorStoredEnergy(100e-6, 10)).toBeCloseTo(0.005, 12);
    expect(capacitorStoredEnergy(100e-6, -10)).toBeCloseTo(0.005, 12);
    expect(capacitorStoredEnergy(0, 10)).toBe(0);
    expect(Object.is(capacitorStoredEnergy(100e-6, 0), 0)).toBe(true);
  });

  it("verifies ∫ v(t) i(t) dt = 0.5 * C * V^2 across exponential, ramp, and piecewise charging", () => {
    // 1) Exponential RC charging from 0 V toward Vs
    const vs = 15;
    const r = 2000;
    const c = 250e-6;
    const tau = r * c; // 0.5 s
    const tEnd = 0.8;
    const iPeak = vs / r;

    const chargeExp = expPulseIntegral(iPeak, tau, tEnd);
    const vEndExp = capacitorVoltageChange(chargeExp, c);
    expect(vEndExp).toBeCloseTo(vs * (1 - Math.exp(-tEnd / tau)), 12);

    const energyFromIntegralExp = simpsonIntegral((t) => {
      const i = iPeak * Math.exp(-t / tau);
      const v = capacitorVoltageChange(expPulseIntegral(iPeak, tau, t), c);
      return v * i;
    }, 0, tEnd, 400);
    expect(energyFromIntegralExp).toBeCloseTo(capacitorStoredEnergy(c, vEndExp), 10);

    // 2) Linear current ramp i(t) = k * t from 0 to T
    const k = 0.04; // A/s
    const tRamp = 2.5;
    const chargeRamp = powerIntegral(k, 1, 0, tRamp);
    expect(chargeRamp).toBeCloseTo(piecewiseIntegral([[0, 0], [tRamp, k * tRamp]]), 12);
    const vEndRamp = capacitorVoltageChange(chargeRamp, c);

    // v(t) = (k * t^2) / (2 * C), so v(t)*i(t) = (k^2 / (2*C)) * t^3
    const energyAnalyticalRamp = powerIntegral((k * k) / (2 * c), 3, 0, tRamp);
    const energySimpsonRamp = simpsonIntegral((t) => {
      const v = capacitorVoltageChange(powerIntegral(k, 1, 0, t), c);
      const i = k * t;
      return v * i;
    }, 0, tRamp);
    expect(energyAnalyticalRamp).toBeCloseTo(capacitorStoredEnergy(c, vEndRamp), 10);
    expect(energySimpsonRamp).toBeCloseTo(capacitorStoredEnergy(c, vEndRamp), 10);

    // 3) Piecewise-linear charge then partial discharge from initial voltage v0 = 0
    const wave: [number, number][] = [
      [0, 0],
      [0.2, 0.05],
      [0.6, 0.05],
      [0.8, -0.02],
      [1.0, 0],
    ];
    const netQ = piecewiseIntegral(wave);
    const vFinal = capacitorVoltageChange(netQ, c);
    // Integrate v(t)*i(t) segment-by-segment using Simpson's rule (exact for cubic power on each linear segment)
    let qRunning = 0;
    let energyWave = 0;
    for (let idx = 1; idx < wave.length; idx++) {
      const [t1, i1] = wave[idx - 1]!;
      const [t2, i2] = wave[idx]!;
      const slope = (i2 - i1) / (t2 - t1);
      const qBefore = qRunning;
      energyWave += simpsonIntegral((t) => {
        const dt = t - t1;
        const iNow = i1 + slope * dt;
        const qNow = qBefore + trapezoidArea(i1, iNow, dt);
        return capacitorVoltageChange(qNow, c) * iNow;
      }, t1, t2, 20);
      qRunning += trapezoidArea(i1, i2, t2 - t1);
    }
    expect(energyWave).toBeCloseTo(capacitorStoredEnergy(c, vFinal), 11);
  });

  it("rejects invalid capacitance or non-finite values", () => {
    expect(() => capacitorVoltageChange(1, 0)).toThrow();
    expect(() => capacitorVoltageChange(1, -1e-6)).toThrow();
    expect(() => capacitorVoltageChange(Number.NaN, 1e-6)).toThrow();
    expect(() => capacitorVoltageChange(1, Number.POSITIVE_INFINITY)).toThrow();

    expect(() => capacitorStoredEnergy(-1e-6, 5)).toThrow();
    expect(() => capacitorStoredEnergy(Number.NaN, 5)).toThrow();
    expect(() => capacitorStoredEnergy(1e-6, Number.POSITIVE_INFINITY)).toThrow();
  });
});

describe("simpsonIntegral", () => {
  it("integrates trig and polynomials accurately and exhibits O(h^4) convergence", () => {
    expect(simpsonIntegral((t) => Math.sin(t), 0, Math.PI)).toBeCloseTo(2, 8);
    expect(simpsonIntegral((t) => Math.cos(t), 0, Math.PI / 2)).toBeCloseTo(1, 8);
    expect(simpsonIntegral((t) => 3 * t ** 3 - 2 * t ** 2 + t - 5, -1, 2, 2)).toBeCloseTo(
      3 * ((16 - 1) / 4) - 2 * ((8 - -1) / 3) + (4 - 1) / 2 - 5 * 3,
      12,
    );
    expect(simpsonIntegral((t) => t * t, 3, 3)).toBe(0);
    expect(simpsonIntegral((t) => Math.sin(t), Math.PI, 0)).toBeCloseTo(-2, 8);

    const err20 = Math.abs(simpsonIntegral((t) => Math.sin(t), 0, Math.PI, 20) - 2);
    const err40 = Math.abs(simpsonIntegral((t) => Math.sin(t), 0, Math.PI, 40) - 2);
    expect(err20 / err40).toBeGreaterThan(15.5);
    expect(err20 / err40).toBeLessThan(16.5);
  });

  it("throws on invalid step counts, non-finite bounds, or non-finite integrand values", () => {
    expect(() => simpsonIntegral((t) => t, 0, 1, 0)).toThrow();
    expect(() => simpsonIntegral((t) => t, 0, 1, -4)).toThrow();
    expect(() => simpsonIntegral((t) => t, 0, 1, 3)).toThrow();
    expect(() => simpsonIntegral((t) => t, 0, 1, 2.5)).toThrow();
    expect(() => simpsonIntegral((t) => t, 0, 1, Number.NaN)).toThrow();
    expect(() => simpsonIntegral((t) => t, Number.NaN, 1)).toThrow();
    expect(() => simpsonIntegral((t) => t, 0, Number.POSITIVE_INFINITY)).toThrow();
    expect(() => simpsonIntegral((t) => 1 / t, -1, 1, 200)).toThrow();
  });
});
