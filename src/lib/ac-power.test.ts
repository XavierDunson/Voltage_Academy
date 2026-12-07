import { describe, expect, it } from "vitest";
import { simpsonIntegral } from "./accumulation";
import {
  apparentFromPQ,
  apparentPowerVa,
  maxAcPowerLoadOhms,
  pfCorrectionCap,
  powerFactorFromAngle,
  reactiveFromPAndPf,
  reactivePowerVar,
  realPowerWatts,
} from "./ac-power";
import { magnitude } from "./complex";

describe("AC power triangle and Pythagorean identity", () => {
  it("satisfies P^2 + Q^2 = |S|^2 and matches power factor relations across quadrants", () => {
    const cases = [
      { vRms: 120, iRms: 10, angleDeg: 0 }, // unity (resistive)
      { vRms: 120, iRms: 5, angleDeg: 36.86989764584402 }, // 3-4-5 lagging triangle (pf = 0.8)
      { vRms: 240, iRms: 8.5, angleDeg: 60 }, // lagging inductive
      { vRms: 240, iRms: 8.5, angleDeg: -30 }, // leading capacitive
      { vRms: 100, iRms: 4, angleDeg: 90 }, // purely inductive
      { vRms: 100, iRms: 4, angleDeg: -90 }, // purely capacitive
      { vRms: 120, iRms: 6, angleDeg: 120 }, // active source / reverse real power
    ];

    for (const { vRms, iRms, angleDeg } of cases) {
      const s = apparentPowerVa(vRms, iRms);
      const p = realPowerWatts(vRms, iRms, angleDeg);
      const q = reactivePowerVar(vRms, iRms, angleDeg);
      const pf = powerFactorFromAngle(angleDeg);

      expect(s).toBeCloseTo(vRms * iRms, 12);
      expect(p).toBeCloseTo(s * pf, 12);
      expect(p * p + q * q).toBeCloseTo(s * s, 8);
      expect(apparentFromPQ(p, q)).toBeCloseTo(s, 11);

      if (Math.abs(angleDeg) < 90) {
        const lagging = angleDeg >= 0;
        expect(reactiveFromPAndPf(p, pf, lagging)).toBeCloseTo(q, 10);
      }
    }
  });

  it("handles 3-4-5 triangle exact values and normalizes -0", () => {
    // cos(theta) = 0.8 -> P = 800 W, Q = 600 var, |S| = 1000 VA
    expect(reactiveFromPAndPf(800, 0.8, true)).toBeCloseTo(600, 12);
    expect(reactiveFromPAndPf(800, 0.8, false)).toBeCloseTo(-600, 12);
    expect(apparentFromPQ(800, 600)).toBeCloseTo(1000, 12);
    expect(apparentFromPQ(-800, -600)).toBeCloseTo(1000, 12);

    expect(Object.is(apparentPowerVa(0, 10), 0)).toBe(true);
    expect(Object.is(realPowerWatts(0, 10, 180), 0)).toBe(true);
    expect(Object.is(reactivePowerVar(0, 10, -30), 0)).toBe(true);
    expect(Object.is(reactiveFromPAndPf(500, 1, false), 0)).toBe(true);
    expect(Object.is(reactiveFromPAndPf(0, 0.8, false), 0)).toBe(true);
    expect(Object.is(apparentFromPQ(0, 0), 0)).toBe(true);
  });
});

describe("instantaneous power time-average via numerical integration", () => {
  it("verifies (1/T) ∫_0^T v(t) i(t) dt = V_rms I_rms cos(θ) over 1 cycle", () => {
    const scenarios = [
      { vRms: 120, iRms: 10, thetaDeg: 0, freqHz: 60 },
      { vRms: 120, iRms: 10, thetaDeg: 36.87, freqHz: 60 },
      { vRms: 230, iRms: 6.5, thetaDeg: -45, freqHz: 50 },
      { vRms: 115, iRms: 4.2, thetaDeg: 60, freqHz: 400 },
      { vRms: 24, iRms: 3, thetaDeg: 90, freqHz: 1000 },
      { vRms: 24, iRms: 3, thetaDeg: -90, freqHz: 1000 },
      { vRms: 100, iRms: 5, thetaDeg: 120, freqHz: 60 },
    ];

    for (const { vRms, iRms, thetaDeg, freqHz } of scenarios) {
      const period = 1 / freqHz;
      const omega = 2 * Math.PI * freqHz;
      const thetaRad = (thetaDeg * Math.PI) / 180;
      const vPeak = Math.SQRT2 * vRms;
      const iPeak = Math.SQRT2 * iRms;

      const pInst = (t: number) =>
        vPeak * Math.sin(omega * t) * (iPeak * Math.sin(omega * t - thetaRad));

      const pAvgNumerical = simpsonIntegral(pInst, 0, period, 400) / period;
      const pExpected = realPowerWatts(vRms, iRms, thetaDeg);
      expect(pAvgNumerical).toBeCloseTo(pExpected, 8);

      // Also check the double-frequency reactive projection:
      // p(t) = P(1 - cos 2ωt) - Q sin 2ωt  =>  -(2/T) ∫_0^T p(t) sin(2ωt) dt = Q
      const qNumerical =
        (-2 / period) *
        simpsonIntegral((t) => pInst(t) * Math.sin(2 * omega * t), 0, period, 400);
      const qExpected = reactivePowerVar(vRms, iRms, thetaDeg);
      expect(qNumerical).toBeCloseTo(qExpected, 7);

      // And p(t) = P - |S| cos(2ωt - θ) stays bounded by P ± |S| and hits exact extrema
      const sExpected = apparentPowerVa(vRms, iRms);
      const tMax = (thetaRad + Math.PI) / (2 * omega);
      const tMin = thetaRad / (2 * omega);
      expect(pInst(tMax)).toBeCloseTo(pExpected + sExpected, 10);
      expect(pInst(tMin)).toBeCloseTo(pExpected - sExpected, 10);
      for (let k = 0; k < 200; k++) {
        const val = pInst((k / 200) * period);
        expect(val).toBeGreaterThanOrEqual(pExpected - sExpected - 1e-10);
        expect(val).toBeLessThanOrEqual(pExpected + sExpected + 1e-10);
      }
    }
  });
});

describe("pfCorrectionCap", () => {
  it("sizes C and reduces line current while preserving real power P", () => {
    const pWatts = 12_000;
    const pfOld = 0.6;
    const pfNew = 0.95;
    const vRms = 240;
    const freqHz = 60;

    const res = pfCorrectionCap(pWatts, pfOld, pfNew, vRms, freqHz);

    // 12 kW at 0.6 lagging -> Q_old = 16 kvar, |S_old| = 20 kVA, I_old = 20000 / 240
    expect(res.qOldVar).toBeCloseTo(16_000, 10);
    expect(res.qNewVar).toBeCloseTo(pWatts * Math.tan(Math.acos(pfNew)), 10);
    expect(res.qCapVar).toBeCloseTo(res.qOldVar - res.qNewVar, 10);
    expect(res.qCapVar).toBeGreaterThan(0);

    // Capacitor reactive power Q_C = ω * C * V_rms^2
    const omega = 2 * Math.PI * freqHz;
    expect(omega * res.cFarads * vRms * vRms).toBeCloseTo(res.qCapVar, 9);
    expect(res.cFarads).toBeGreaterThan(0);

    // Line current drops strictly when pfNew > pfOld
    expect(res.iOldA).toBeCloseTo(20_000 / 240, 12);
    expect(res.iNewA).toBeLessThan(res.iOldA);
    expect(res.iNewA).toBeCloseTo(apparentFromPQ(pWatts, res.qNewVar) / vRms, 12);
    expect(apparentFromPQ(pWatts, res.qOldVar) / vRms).toBeCloseTo(res.iOldA, 12);

    // Phasor KCL at supply bus: I_load + I_cap = I_new
    const iLoadRe = pWatts / vRms;
    const iLoadIm = -res.qOldVar / vRms; // lagging load current lags V_rms (0 deg)
    const iCapIm = omega * res.cFarads * vRms; // capacitor current leads V_rms by +90 deg
    const iTotalRe = iLoadRe;
    const iTotalIm = iLoadIm + iCapIm;
    expect(Math.hypot(iTotalRe, iTotalIm)).toBeCloseTo(res.iNewA, 11);
    expect(iTotalRe / Math.hypot(iTotalRe, iTotalIm)).toBeCloseTo(pfNew, 12);
  });

  it("handles unity PF correction, unchanged PF, and zero real power", () => {
    const unity = pfCorrectionCap(4_800, 0.8, 1, 120, 60);
    expect(unity.qOldVar).toBeCloseTo(3_600, 10);
    expect(unity.qNewVar).toBe(0);
    expect(unity.qCapVar).toBeCloseTo(3_600, 10);
    expect(unity.iOldA).toBeCloseTo(50, 12);
    expect(unity.iNewA).toBeCloseTo(40, 12);
    expect(unity.cFarads).toBeCloseTo(3_600 / (2 * Math.PI * 60 * 120 * 120), 14);

    const noop = pfCorrectionCap(2_400, 0.85, 0.85, 120, 60);
    expect(noop.qCapVar).toBe(0);
    expect(noop.cFarads).toBe(0);
    expect(noop.iNewA).toBeCloseTo(noop.iOldA, 12);

    const zeroP = pfCorrectionCap(0, 0.7, 0.95, 120, 60);
    expect(zeroP).toEqual({
      qOldVar: 0,
      qNewVar: 0,
      qCapVar: 0,
      cFarads: 0,
      iOldA: 0,
      iNewA: 0,
    });
  });
});

describe("maxAcPowerLoadOhms", () => {
  it("returns the complex conjugate Z_L = Z_th^* and normalizes -0 for resistive sources", () => {
    const inductive = maxAcPowerLoadOhms(50, 30);
    expect(inductive).toEqual({
      rLoadOhms: 50,
      xLoadOhms: -30,
      zLoadOhms: { re: 50, im: -30 },
    });
    expect(magnitude(inductive.zLoadOhms)).toBeCloseTo(Math.hypot(50, 30), 12);

    const capacitive = maxAcPowerLoadOhms(75, -40);
    expect(capacitive).toEqual({
      rLoadOhms: 75,
      xLoadOhms: 40,
      zLoadOhms: { re: 75, im: 40 },
    });

    const resistive = maxAcPowerLoadOhms(50, 0);
    expect(resistive).toEqual({
      rLoadOhms: 50,
      xLoadOhms: 0,
      zLoadOhms: { re: 50, im: 0 },
    });
    expect(Object.is(resistive.xLoadOhms, 0)).toBe(true);
    expect(Object.is(resistive.zLoadOhms.im, 0)).toBe(true);
  });

  it("achieves P_load = |V_th|^2 / (8 R_th) and strictly beats neighboring loads", () => {
    const zThRe = 24;
    const zThIm = 18;
    const vThPeak = 40; // sinusoidal peak amplitude |V_th| -> V_th,rms = |V_th| / sqrt(2)
    const vThRms = vThPeak / Math.SQRT2;

    const loadPower = (rL: number, xL: number): number => {
      const zTotMag = Math.hypot(zThRe + rL, zThIm + xL);
      const iRms = vThRms / zTotMag;
      const zLoadMag = Math.hypot(rL, xL);
      const vLoadRms = iRms * zLoadMag;
      const thetaLoadDeg = (Math.atan2(xL, rL) * 180) / Math.PI;
      return realPowerWatts(vLoadRms, iRms, thetaLoadDeg);
    };

    const opt = maxAcPowerLoadOhms(zThRe, zThIm);
    const pOpt = loadPower(opt.rLoadOhms, opt.xLoadOhms);
    const pExpectedMax = (vThPeak * vThPeak) / (8 * zThRe);

    expect(pOpt).toBeCloseTo(pExpectedMax, 12);
    expect(pOpt).toBeCloseTo((vThRms * vThRms) / (4 * zThRe), 12);

    // Every perturbed neighbor (R_L, X_L) delivers strictly less real power,
    // including the purely resistive magnitude match R_L = |Z_th|, X_L = 0.
    const neighbors: [number, number][] = [
      [opt.rLoadOhms - 5, opt.xLoadOhms],
      [opt.rLoadOhms + 5, opt.xLoadOhms],
      [opt.rLoadOhms - 0.1, opt.xLoadOhms],
      [opt.rLoadOhms + 0.1, opt.xLoadOhms],
      [opt.rLoadOhms, opt.xLoadOhms - 5],
      [opt.rLoadOhms, opt.xLoadOhms + 5],
      [opt.rLoadOhms, opt.xLoadOhms - 0.1],
      [opt.rLoadOhms, opt.xLoadOhms + 0.1],
      [opt.rLoadOhms + 3, opt.xLoadOhms - 4],
      [Math.hypot(zThRe, zThIm), 0],
    ];

    for (const [rNeighbor, xNeighbor] of neighbors) {
      expect(loadPower(rNeighbor, xNeighbor)).toBeLessThan(pOpt);
    }
  });
});

describe("domain and non-finite input validation", () => {
  it("rejects negative RMS magnitudes, out-of-range PF, non-positive Z_th resistance, and non-finite inputs", () => {
    expect(() => apparentPowerVa(-1, 5)).toThrow();
    expect(() => apparentPowerVa(120, -0.1)).toThrow();
    expect(() => apparentPowerVa(Number.NaN, 5)).toThrow();
    expect(() => apparentPowerVa(120, Number.POSITIVE_INFINITY)).toThrow();
    expect(() => apparentPowerVa(1e200, 1e200)).toThrow();

    expect(() => realPowerWatts(-120, 5, 30)).toThrow();
    expect(() => realPowerWatts(120, -5, 30)).toThrow();
    expect(() => realPowerWatts(120, 5, Number.NaN)).toThrow();
    expect(() => realPowerWatts(120, 5, Number.NEGATIVE_INFINITY)).toThrow();

    expect(() => reactivePowerVar(-120, 5, 30)).toThrow();
    expect(() => reactivePowerVar(120, -5, 30)).toThrow();
    expect(() => reactivePowerVar(120, 5, Number.POSITIVE_INFINITY)).toThrow();

    expect(() => powerFactorFromAngle(Number.NaN)).toThrow();
    expect(() => powerFactorFromAngle(Number.POSITIVE_INFINITY)).toThrow();

    expect(() => reactiveFromPAndPf(-10, 0.8)).toThrow();
    expect(() => reactiveFromPAndPf(100, 0)).toThrow();
    expect(() => reactiveFromPAndPf(100, -0.5)).toThrow();
    expect(() => reactiveFromPAndPf(100, 1.01)).toThrow();
    expect(() => reactiveFromPAndPf(Number.NaN, 0.8)).toThrow();
    expect(() => reactiveFromPAndPf(100, Number.NaN)).toThrow();

    expect(() => apparentFromPQ(Number.NaN, 10)).toThrow();
    expect(() => apparentFromPQ(10, Number.NEGATIVE_INFINITY)).toThrow();
    expect(() => apparentFromPQ(1.5e308, 1.5e308)).toThrow();

    expect(() => pfCorrectionCap(-100, 0.7, 0.95, 120, 60)).toThrow();
    expect(() => pfCorrectionCap(1000, 0, 0.95, 120, 60)).toThrow();
    expect(() => pfCorrectionCap(1000, -0.5, 0.95, 120, 60)).toThrow();
    expect(() => pfCorrectionCap(1000, 1.05, 1.05, 120, 60)).toThrow();
    expect(() => pfCorrectionCap(1000, 0.9, 0.8, 120, 60)).toThrow();
    expect(() => pfCorrectionCap(1000, 0.8, 1.01, 120, 60)).toThrow();
    expect(() => pfCorrectionCap(1000, 0.8, 0.95, 0, 60)).toThrow();
    expect(() => pfCorrectionCap(1000, 0.8, 0.95, -120, 60)).toThrow();
    expect(() => pfCorrectionCap(1000, 0.8, 0.95, 120, 0)).toThrow();
    expect(() => pfCorrectionCap(1000, 0.8, 0.95, 120, -60)).toThrow();
    expect(() => pfCorrectionCap(1000, 0.8, 0.95, 1e-200, 60)).toThrow();
    expect(() => pfCorrectionCap(Number.NaN, 0.8, 0.95, 120, 60)).toThrow();
    expect(() => pfCorrectionCap(1000, 0.8, 0.95, Number.POSITIVE_INFINITY, 60)).toThrow();

    expect(() => maxAcPowerLoadOhms(0, 10)).toThrow();
    expect(() => maxAcPowerLoadOhms(-5, 10)).toThrow();
    expect(() => maxAcPowerLoadOhms(Number.NaN, 10)).toThrow();
    expect(() => maxAcPowerLoadOhms(10, Number.NEGATIVE_INFINITY)).toThrow();
  });
});
