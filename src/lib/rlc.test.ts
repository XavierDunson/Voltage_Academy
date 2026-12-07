import { describe, expect, it } from "vitest";
import {
  classifyDamping,
  dampedFreqRad,
  dampingRatio,
  naturalFreqRad,
  parallelAlpha,
  parallelCriticalR,
  seriesAlpha,
  seriesCriticalR,
  seriesQualityFactor,
  seriesStepCapVoltage,
  simulateSeriesRlcRk4,
} from "./rlc";

function expectRelClose(got: number, expected: number, relTol = 1e-6, absFloor = 1e-9): void {
  const tol = Math.max(absFloor, relTol * Math.abs(expected));
  expect(Math.abs(got - expected)).toBeLessThanOrEqual(tol);
}

describe("RLC analytical parameter formulas", () => {
  it("computes naturalFreqRad across component scales", () => {
    // 10 mH and 100 uF => LC = 1e-6 => omega0 = 1000 rad/s
    expect(naturalFreqRad(10e-3, 100e-6)).toBeCloseTo(1000, 12);
    // 1 H and 1 F => 1 rad/s
    expect(naturalFreqRad(1, 1)).toBeCloseTo(1, 12);
    // 25 uH and 10 nF => LC = 2.5e-13 => omega0 = 2e6 rad/s
    expect(naturalFreqRad(25e-6, 10e-9)).toBeCloseTo(2e6, 6);
    // Extreme small scale where L * C underflows IEEE-754 float
    expectRelClose(naturalFreqRad(1e-170, 1e-170), 1e170, 1e-12, 0);
  });

  it("computes seriesAlpha and parallelAlpha accurately", () => {
    expect(seriesAlpha(20, 10e-3)).toBeCloseTo(1000, 12);
    expect(seriesAlpha(0, 10e-3)).toBe(0);
    expect(Object.is(seriesAlpha(-0, 10e-3), -0)).toBe(false);
    expect(seriesAlpha(4.7, 2.5e-3)).toBeCloseTo(940, 12);

    // Parallel: 1 / (2 * R * C)
    expect(parallelAlpha(500, 100e-6)).toBeCloseTo(10, 12);
    expect(parallelAlpha(5, 100e-6)).toBeCloseTo(1000, 12);
    expect(parallelAlpha(10_000, 22e-9)).toBeCloseTo(1 / (2 * 10_000 * 22e-9), 12);
  });

  it("computes dampingRatio, critical resistances, and seriesQualityFactor consistently", () => {
    const cases = [
      { l: 10e-3, c: 100e-6, r: 4 },
      { l: 4.7e-3, c: 22e-6, r: 33 },
      { l: 250e-6, c: 470e-9, r: 12 },
    ];

    for (const { l, c, r } of cases) {
      const omega0 = naturalFreqRad(l, c);
      const z0 = Math.sqrt(l / c);

      const rCritSeries = seriesCriticalR(l, c);
      const rCritParallel = parallelCriticalR(l, c);
      expect(rCritSeries).toBeCloseTo(2 * z0, 12);
      expect(rCritParallel).toBeCloseTo(0.5 * z0, 12);
      expect(rCritSeries).toBeCloseTo(4 * rCritParallel, 12);
      expect(Math.sqrt(rCritSeries * rCritParallel)).toBeCloseTo(z0, 12);

      // At critical resistance, alpha === omega0 and zeta === 1
      const alphaCritSeries = seriesAlpha(rCritSeries, l);
      const alphaCritParallel = parallelAlpha(rCritParallel, c);
      expectRelClose(alphaCritSeries, omega0, 1e-12);
      expectRelClose(alphaCritParallel, omega0, 1e-12);
      expect(classifyDamping(alphaCritSeries, omega0)).toBe("critical");
      expect(classifyDamping(alphaCritParallel, omega0)).toBe("critical");
      expect(seriesQualityFactor(rCritSeries, l, c)).toBeCloseTo(0.5, 12);

      // General R identities: Q = (1/R) * sqrt(L/C) = omega0 / (2*alpha) = 1 / (2*zeta)
      const alpha = seriesAlpha(r, l);
      const zeta = dampingRatio(alpha, omega0);
      const q = seriesQualityFactor(r, l, c);
      expect(zeta).toBeCloseTo(alpha / omega0, 12);
      expect(q).toBeCloseTo(z0 / r, 12);
      expect(q).toBeCloseTo(omega0 / (2 * alpha), 12);
      expect(q).toBeCloseTo(1 / (2 * zeta), 12);
    }

    expect(dampingRatio(0, 1000)).toBe(0);
    expect(Object.is(dampingRatio(-0, 1000), -0)).toBe(false);
  });

  it("classifies underdamped, critical, and overdamped regimes with tolerance", () => {
    expect(classifyDamping(0, 1000)).toBe("underdamped");
    expect(classifyDamping(500, 1000)).toBe("underdamped");
    expect(classifyDamping(1000, 1000)).toBe("critical");
    expect(classifyDamping(1000 * (1 + 5e-10), 1000)).toBe("critical");
    expect(classifyDamping(1000 * (1 - 5e-10), 1000)).toBe("critical");
    expect(classifyDamping(1000 * (1 - 2e-9), 1000)).toBe("underdamped");
    expect(classifyDamping(1000 * (1 + 2e-9), 1000)).toBe("overdamped");
    expect(classifyDamping(2500, 1000)).toBe("overdamped");

    // Custom tolerance
    expect(classifyDamping(1005, 1000, 0.01)).toBe("critical");
    expect(classifyDamping(1005, 1000, 0.001)).toBe("overdamped");
    expect(classifyDamping(1000 * (1 + 1e-12), 1000, 0)).toBe("overdamped");
    expect(classifyDamping(1000, 1000, 0)).toBe("critical");
  });

  it("computes dampedFreqRad accurately including undamped and near-critical cases", () => {
    expect(dampedFreqRad(5, 3)).toBeCloseTo(4, 12);
    expect(dampedFreqRad(1000, 0)).toBeCloseTo(1000, 12);
    expect(dampedFreqRad(1000, 600)).toBeCloseTo(800, 12);

    // Near-critical and extreme magnitudes avoid catastrophic cancellation / overflow
    const nearCrit = dampedFreqRad(1, 1 - 1e-12);
    expectRelClose(nearCrit, Math.sqrt(2e-12), 1e-10);
    expectRelClose(dampedFreqRad(5e200, 3e200), 4e200, 1e-12, 0);
    expectRelClose(dampedFreqRad(5e-200, 3e-200), 4e-200, 1e-12, 0);
  });
});

describe("seriesStepCapVoltage vs simulateSeriesRlcRk4 across all 3 regimes", () => {
  it("matches RK4 tightly in the underdamped regime", () => {
    // omega0 = 1000 rad/s, alpha = 200 Np/s, zeta = 0.2
    const vStep = 12;
    const r = 4;
    const l = 10e-3;
    const c = 100e-6;
    const dt = 2e-5;
    const steps = 1500; // 30 ms (about 4.7 damped cycles)

    const trace = simulateSeriesRlcRk4(vStep, r, l, c, dt, steps);
    expect(trace).toHaveLength(steps + 1);
    expect(trace[0]).toEqual({ t: 0, vC: 0, iL: 0 });

    let maxErr = 0;
    for (const sample of trace) {
      const exact = seriesStepCapVoltage(vStep, r, l, c, sample.t);
      const err = Math.abs(sample.vC - exact);
      if (err > maxErr) maxErr = err;
    }
    expect(maxErr).toBeLessThan(1e-7);
  });

  it("matches RK4 tightly in the undamped limit (R = 0) and conserves LC energy", () => {
    const vStep = 10;
    const r = 0;
    const l = 10e-3;
    const c = 100e-6;
    const omega0 = naturalFreqRad(l, c);
    const dt = 1e-5;
    const steps = 1000; // 10 ms (~1.59 cycles)

    const trace = simulateSeriesRlcRk4(vStep, r, l, c, dt, steps);
    const initialEnergy = 0.5 * c * vStep * vStep;

    for (const sample of trace) {
      const exact = seriesStepCapVoltage(vStep, r, l, c, sample.t);
      expect(exact).toBeCloseTo(vStep * (1 - Math.cos(omega0 * sample.t)), 11);
      expect(Math.abs(sample.vC - exact)).toBeLessThan(1e-7);

      const totalEnergy = 0.5 * c * (sample.vC - vStep) ** 2 + 0.5 * l * sample.iL ** 2;
      expectRelClose(totalEnergy, initialEnergy, 1e-7);
    }
  });

  it("matches RK4 tightly in the critically damped regime", () => {
    const cases = [
      { vStep: 10, l: 10e-3, c: 100e-6, dt: 1e-5, steps: 1000 },
      { vStep: -7.5, l: 4.7e-3, c: 22e-6, dt: 5e-6, steps: 800 },
    ];

    for (const { vStep, l, c, dt, steps } of cases) {
      const r = seriesCriticalR(l, c);
      expect(classifyDamping(seriesAlpha(r, l), naturalFreqRad(l, c))).toBe("critical");

      const trace = simulateSeriesRlcRk4(vStep, r, l, c, dt, steps);
      expect(trace).toHaveLength(steps + 1);
      expect(trace[0]).toEqual({ t: 0, vC: 0, iL: 0 });

      let maxErr = 0;
      for (const sample of trace) {
        const exact = seriesStepCapVoltage(vStep, r, l, c, sample.t);
        const err = Math.abs(sample.vC - exact);
        if (err > maxErr) maxErr = err;
      }
      expect(maxErr).toBeLessThan(1e-7);
    }
  });

  it("matches RK4 tightly in the overdamped regime (moderate and strongly overdamped)", () => {
    // 1) Moderate overdamped: omega0 = 1000, alpha = 2500 (zeta = 2.5)
    //    Fast pole |s2| ~ 4791 s^-1 -> dt = 5e-6 s keeps |s2|*dt = 0.024
    const modCases = [
      { vStep: 15, r: 50, l: 10e-3, c: 100e-6, dt: 5e-6, steps: 2400 },
      // 2) Strongly overdamped: omega0 = 1000, alpha = 10000 (zeta = 10), |s2| ~ 19950 s^-1
      { vStep: 9, r: 200, l: 10e-3, c: 100e-6, dt: 2e-6, steps: 5000 },
    ];

    for (const { vStep, r, l, c, dt, steps } of modCases) {
      expect(classifyDamping(seriesAlpha(r, l), naturalFreqRad(l, c))).toBe("overdamped");
      const trace = simulateSeriesRlcRk4(vStep, r, l, c, dt, steps);
      expect(trace).toHaveLength(steps + 1);

      let maxErr = 0;
      for (const sample of trace) {
        const exact = seriesStepCapVoltage(vStep, r, l, c, sample.t);
        const err = Math.abs(sample.vC - exact);
        if (err > maxErr) maxErr = err;
      }
      expect(maxErr).toBeLessThan(1e-7);
    }
  });

  it("exhibits O(h^4) RK4 global convergence order", () => {
    const vStep = 10;
    const r = 8;
    const l = 10e-3;
    const c = 100e-6;
    const tEnd = 0.003;
    const exact = seriesStepCapVoltage(vStep, r, l, c, tEnd);

    const n1 = 60;
    const errCoarse = Math.abs(
      simulateSeriesRlcRk4(vStep, r, l, c, tEnd / n1, n1).at(-1)!.vC - exact,
    );
    const n2 = 120;
    const errFine = Math.abs(
      simulateSeriesRlcRk4(vStep, r, l, c, tEnd / n2, n2).at(-1)!.vC - exact,
    );

    const ratio = errCoarse / errFine;
    expect(ratio).toBeGreaterThan(15);
    expect(ratio).toBeLessThan(17);
  });

  it("handles zero step, small-t quadratic startup, negative steps, and branch continuity", () => {
    const l = 10e-3;
    const c = 100e-6;
    const omega0 = naturalFreqRad(l, c);

    for (const r of [4, 20, 100]) {
      expect(seriesStepCapVoltage(0, r, l, c, 0.01)).toBe(0);
      expect(Object.is(seriesStepCapVoltage(-0, r, l, c, 0.01), -0)).toBe(false);
      expect(seriesStepCapVoltage(12, r, l, c, 0)).toBe(0);

      // For tiny t, v_C(t) ~ 0.5 * vStep * omega0^2 * t^2
      const tinyT = 1e-10;
      const expectedTiny = 0.5 * 12 * omega0 * omega0 * tinyT * tinyT;
      expectRelClose(seriesStepCapVoltage(12, r, l, c, tinyT), expectedTiny, 1e-5, 0);

      // Linearity in vStep (negative step)
      expect(seriesStepCapVoltage(-12, r, l, c, 0.002)).toBeCloseTo(
        -seriesStepCapVoltage(12, r, l, c, 0.002),
        12,
      );
    }

    // Continuity near critical resistance from both sides
    const rCrit = seriesCriticalR(l, c);
    const tProbe = 0.0015;
    const vCrit = seriesStepCapVoltage(10, rCrit, l, c, tProbe);
    const vJustUnder = seriesStepCapVoltage(10, rCrit * (1 - 1e-7), l, c, tProbe);
    const vJustOver = seriesStepCapVoltage(10, rCrit * (1 + 1e-7), l, c, tProbe);
    expectRelClose(vJustUnder, vCrit, 1e-6);
    expectRelClose(vJustOver, vCrit, 1e-6);
  });
});

describe("steady-state limits and underdamped peak overshoot timing", () => {
  it("converges to steady state vC -> vStep and iL -> 0 across all 3 damped regimes", () => {
    const l = 10e-3;
    const c = 100e-6;
    const vStep = 10;

    const configs = [
      { regime: "underdamped", r: 6, dt: 2e-5, steps: 3000 }, // alpha = 300, T = 60 ms => 18 time constants
      { regime: "critical", r: seriesCriticalR(l, c), dt: 2e-5, steps: 1500 }, // alpha = 1000, T = 30 ms
      { regime: "overdamped", r: 60, dt: 2e-5, steps: 4500 }, // alpha = 3000, |s1| ~ 172 s^-1, T = 90 ms (~15.4 slow tau)
    ];

    for (const { r, dt, steps } of configs) {
      const trace = simulateSeriesRlcRk4(vStep, r, l, c, dt, steps);
      const last = trace.at(-1)!;
      expect(last.vC).toBeCloseTo(vStep, 4);
      expect(last.iL).toBeCloseTo(0, 5);

      // Analytical steady state including very large t without NaN or overflow
      expect(seriesStepCapVoltage(vStep, r, l, c, 1)).toBeCloseTo(vStep, 12);
      expect(seriesStepCapVoltage(vStep, r, l, c, 1e6)).toBeCloseTo(vStep, 12);
      expect(seriesStepCapVoltage(vStep, r, l, c, 1e12)).toBe(vStep);
    }
  });

  it("verifies dampedFreqRad and peak overshoot timing t_peak = pi / omega_d", () => {
    const cases = [
      { vStep: 10, r: 4, l: 10e-3, c: 100e-6 }, // zeta = 0.2
      { vStep: 5, r: 10, l: 10e-3, c: 100e-6 }, // zeta = 0.5
    ];

    for (const { vStep, r, l, c } of cases) {
      const omega0 = naturalFreqRad(l, c);
      const alpha = seriesAlpha(r, l);
      const omegaD = dampedFreqRad(omega0, alpha);
      const tPeak = Math.PI / omegaD;
      const expectedPeak = vStep * (1 + Math.exp((-alpha * Math.PI) / omegaD));

      const vPeak = seriesStepCapVoltage(vStep, r, l, c, tPeak);
      expectRelClose(vPeak, expectedPeak, 1e-12);

      // Verify t_peak is a true strict maximum of v_C(t)
      expect(seriesStepCapVoltage(vStep, r, l, c, tPeak - 1e-5)).toBeLessThan(vPeak);
      expect(seriesStepCapVoltage(vStep, r, l, c, tPeak + 1e-5)).toBeLessThan(vPeak);

      // First undershoot / trough occurs at 2 * pi / omega_d
      const tTrough = (2 * Math.PI) / omegaD;
      const expectedTrough = vStep * (1 - Math.exp((-2 * alpha * Math.PI) / omegaD));
      expectRelClose(seriesStepCapVoltage(vStep, r, l, c, tTrough), expectedTrough, 1e-12);

      // Cross-check peak overshoot and iL zero-crossing in RK4 simulation
      const stepsToBeyondPeak = 1200;
      const dt = (1.5 * tPeak) / stepsToBeyondPeak;
      const trace = simulateSeriesRlcRk4(vStep, r, l, c, dt, stepsToBeyondPeak);

      let maxSample = trace[0]!;
      for (const s of trace) {
        if (s.vC > maxSample.vC) maxSample = s;
      }
      expect(Math.abs(maxSample.t - tPeak)).toBeLessThanOrEqual(dt + 1e-12);
      expectRelClose(maxSample.vC, expectedPeak, 1e-6);

      // Inductor current iL crosses from positive to negative across t_peak
      const idxNearest = Math.round(tPeak / dt);
      expect(trace[idxNearest - 1]!.iL).toBeGreaterThan(0);
      expect(trace[idxNearest + 1]!.iL).toBeLessThan(0);
    }
  });
});

describe("domain and finiteness error checks", () => {
  it("rejects invalid domain values and non-finite inputs across all functions", () => {
    // naturalFreqRad
    expect(() => naturalFreqRad(0, 1e-6)).toThrow();
    expect(() => naturalFreqRad(-1e-3, 1e-6)).toThrow();
    expect(() => naturalFreqRad(1e-3, 0)).toThrow();
    expect(() => naturalFreqRad(1e-3, -1e-6)).toThrow();
    expect(() => naturalFreqRad(Number.NaN, 1e-6)).toThrow();
    expect(() => naturalFreqRad(1e-3, Number.POSITIVE_INFINITY)).toThrow();

    // seriesAlpha
    expect(() => seriesAlpha(-1, 1e-3)).toThrow();
    expect(() => seriesAlpha(10, 0)).toThrow();
    expect(() => seriesAlpha(10, -1e-3)).toThrow();
    expect(() => seriesAlpha(Number.NaN, 1e-3)).toThrow();
    expect(() => seriesAlpha(10, Number.POSITIVE_INFINITY)).toThrow();

    // parallelAlpha
    expect(() => parallelAlpha(0, 1e-6)).toThrow();
    expect(() => parallelAlpha(-10, 1e-6)).toThrow();
    expect(() => parallelAlpha(100, 0)).toThrow();
    expect(() => parallelAlpha(100, -1e-6)).toThrow();
    expect(() => parallelAlpha(Number.NEGATIVE_INFINITY, 1e-6)).toThrow();
    expect(() => parallelAlpha(100, Number.NaN)).toThrow();

    // dampingRatio
    expect(() => dampingRatio(-0.1, 100)).toThrow();
    expect(() => dampingRatio(50, 0)).toThrow();
    expect(() => dampingRatio(50, -100)).toThrow();
    expect(() => dampingRatio(Number.NaN, 100)).toThrow();
    expect(() => dampingRatio(50, Number.POSITIVE_INFINITY)).toThrow();

    // classifyDamping
    expect(() => classifyDamping(-1, 100)).toThrow();
    expect(() => classifyDamping(50, 0)).toThrow();
    expect(() => classifyDamping(50, -100)).toThrow();
    expect(() => classifyDamping(50, 100, -1e-9)).toThrow();
    expect(() => classifyDamping(Number.NaN, 100)).toThrow();
    expect(() => classifyDamping(50, Number.POSITIVE_INFINITY)).toThrow();
    expect(() => classifyDamping(50, 100, Number.NaN)).toThrow();

    // seriesCriticalR & parallelCriticalR
    expect(() => seriesCriticalR(0, 1e-6)).toThrow();
    expect(() => seriesCriticalR(-1e-3, 1e-6)).toThrow();
    expect(() => seriesCriticalR(1e-3, 0)).toThrow();
    expect(() => seriesCriticalR(1e-3, -1e-6)).toThrow();
    expect(() => seriesCriticalR(Number.NaN, 1e-6)).toThrow();

    expect(() => parallelCriticalR(0, 1e-6)).toThrow();
    expect(() => parallelCriticalR(-1e-3, 1e-6)).toThrow();
    expect(() => parallelCriticalR(1e-3, 0)).toThrow();
    expect(() => parallelCriticalR(1e-3, -1e-6)).toThrow();
    expect(() => parallelCriticalR(1e-3, Number.POSITIVE_INFINITY)).toThrow();

    // dampedFreqRad (must throw if alpha >= omega0)
    expect(() => dampedFreqRad(100, 100)).toThrow();
    expect(() => dampedFreqRad(100, 100.001)).toThrow();
    expect(() => dampedFreqRad(0, 0)).toThrow();
    expect(() => dampedFreqRad(-100, 10)).toThrow();
    expect(() => dampedFreqRad(100, -1)).toThrow();
    expect(() => dampedFreqRad(Number.NaN, 10)).toThrow();
    expect(() => dampedFreqRad(100, Number.POSITIVE_INFINITY)).toThrow();

    // seriesQualityFactor
    expect(() => seriesQualityFactor(0, 1e-3, 1e-6)).toThrow();
    expect(() => seriesQualityFactor(-5, 1e-3, 1e-6)).toThrow();
    expect(() => seriesQualityFactor(10, 0, 1e-6)).toThrow();
    expect(() => seriesQualityFactor(10, 1e-3, 0)).toThrow();
    expect(() => seriesQualityFactor(Number.NaN, 1e-3, 1e-6)).toThrow();
    expect(() => seriesQualityFactor(10, Number.POSITIVE_INFINITY, 1e-6)).toThrow();

    // seriesStepCapVoltage
    expect(() => seriesStepCapVoltage(0, 10, 1e-3, 1e-6, -1)).toThrow();
    expect(() => seriesStepCapVoltage(10, -1, 1e-3, 1e-6, 0.01)).toThrow();
    expect(() => seriesStepCapVoltage(10, 10, 0, 1e-6, 0.01)).toThrow();
    expect(() => seriesStepCapVoltage(10, 10, 1e-3, 0, 0.01)).toThrow();
    expect(() => seriesStepCapVoltage(Number.NaN, 10, 1e-3, 1e-6, 0.01)).toThrow();
    expect(() => seriesStepCapVoltage(10, 10, 1e-3, 1e-6, Number.POSITIVE_INFINITY)).toThrow();

    // simulateSeriesRlcRk4
    expect(() => simulateSeriesRlcRk4(10, -1, 1e-3, 1e-6, 1e-5, 10)).toThrow();
    expect(() => simulateSeriesRlcRk4(10, 10, 0, 1e-6, 1e-5, 10)).toThrow();
    expect(() => simulateSeriesRlcRk4(10, 10, 1e-3, 0, 1e-5, 10)).toThrow();
    expect(() => simulateSeriesRlcRk4(10, 10, 1e-3, 1e-6, 0, 10)).toThrow();
    expect(() => simulateSeriesRlcRk4(10, 10, 1e-3, 1e-6, -1e-5, 10)).toThrow();
    expect(() => simulateSeriesRlcRk4(10, 10, 1e-3, 1e-6, 1e-5, 0)).toThrow();
    expect(() => simulateSeriesRlcRk4(10, 10, 1e-3, 1e-6, 1e-5, -5)).toThrow();
    expect(() => simulateSeriesRlcRk4(10, 10, 1e-3, 1e-6, 1e-5, 2.5)).toThrow();
    expect(() => simulateSeriesRlcRk4(Number.NaN, 10, 1e-3, 1e-6, 1e-5, 10)).toThrow();
    expect(() => simulateSeriesRlcRk4(10, 10, 1e-3, 1e-6, 1e-5, Number.POSITIVE_INFINITY)).toThrow();
    // Unstable huge dt causes RK4 blow-up -> caught by finite check
    expect(() => simulateSeriesRlcRk4(10, 10, 1e-6, 1e-6, 1, 200)).toThrow();
  });
});
