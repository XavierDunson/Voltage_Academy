import { describe, expect, it } from "vitest";
import {
  EPS_SI_F_PER_CM,
  MU_N_SI,
  MU_P_SI,
  NI_SI_300K,
  Q_E,
  VT_300K,
  builtInPotentialV,
  dopedBarResistance,
  junctionDepletionAndShare,
  massActionMinority,
  siliconConductivity,
} from "./semiconductors";

describe("semiconductor physical constants", () => {
  it("exports exact room-temperature silicon and fundamental constants", () => {
    expect(Q_E).toBe(1.602176634e-19);
    expect(VT_300K).toBe(0.02585);
    expect(NI_SI_300K).toBe(1.5e10);
    expect(MU_N_SI).toBe(1350);
    expect(MU_P_SI).toBe(480);
    expect(EPS_SI_F_PER_CM).toBeCloseTo(11.7 * 8.854187817e-14, 24);
  });
});

describe("massActionMinority", () => {
  it("satisfies n * p = n_i^2 and computes majority/minority ratio for n-type and p-type doping", () => {
    const dopings = [1e14, 2.5e15, 1e17, 5e18];
    for (const dopant of dopings) {
      const res = massActionMinority(dopant);
      const expectedMinority = (NI_SI_300K * NI_SI_300K) / dopant;
      expect(res.majorityCm3).toBe(dopant);
      expect(res.minorityCm3 / expectedMinority).toBeCloseTo(1, 12);
      expect((res.majorityCm3 * res.minorityCm3) / (NI_SI_300K * NI_SI_300K)).toBeCloseTo(1, 12);
      expect(res.ratio / ((dopant / NI_SI_300K) ** 2)).toBeCloseTo(1, 12);
    }

    // Specific numerical check: N_D = 1e16 cm^-3 in silicon at 300 K
    const nType = massActionMinority(1e16);
    expect(nType.majorityCm3).toBe(1e16);
    expect(nType.minorityCm3).toBeCloseTo(2.25e4, 12);
    expect(nType.ratio / (1e16 / 2.25e4)).toBeCloseTo(1, 12);

    // Custom intrinsic concentration (e.g. elevated temperature)
    const custom = massActionMinority(1e16, 1e12);
    expect(custom.majorityCm3).toBe(1e16);
    expect(custom.minorityCm3).toBeCloseTo(1e8, 12);
    expect(custom.ratio).toBeCloseTo(1e8, 12);
  });
});

describe("siliconConductivity", () => {
  it("computes intrinsic silicon conductivity, resistivity, and mobility-weighted carrier shares", () => {
    const intrinsic = siliconConductivity(NI_SI_300K, NI_SI_300K);
    const expectedSigma = Q_E * NI_SI_300K * (MU_N_SI + MU_P_SI);

    expect(intrinsic.conductivitySPerCm).toBeCloseTo(expectedSigma, 16);
    expect(intrinsic.resistivityOhmCm).toBeCloseTo(1 / expectedSigma, 6);
    expect(intrinsic.nSharePct).toBeCloseTo((MU_N_SI / (MU_N_SI + MU_P_SI)) * 100, 12);
    expect(intrinsic.pSharePct).toBeCloseTo((MU_P_SI / (MU_N_SI + MU_P_SI)) * 100, 12);
    expect(intrinsic.nSharePct + intrinsic.pSharePct).toBeCloseTo(100, 12);
  });

  it("computes n-type and p-type conductivity from mass-action carrier densities", () => {
    const nCarriers = massActionMinority(1e16);
    const nType = siliconConductivity(nCarriers.majorityCm3, nCarriers.minorityCm3);
    const expectedNSigma = Q_E * (MU_N_SI * 1e16 + MU_P_SI * 2.25e4);

    expect(nType.conductivitySPerCm).toBeCloseTo(expectedNSigma, 10);
    expect(nType.resistivityOhmCm).toBeCloseTo(1 / expectedNSigma, 10);
    expect(nType.nSharePct).toBeGreaterThan(99.999);
    expect(nType.pSharePct).toBeGreaterThan(0);
    expect(nType.nSharePct + nType.pSharePct).toBeCloseTo(100, 12);

    const pCarriers = massActionMinority(5e16);
    const pType = siliconConductivity(pCarriers.minorityCm3, pCarriers.majorityCm3);
    const expectedPSigma = Q_E * (MU_N_SI * pCarriers.minorityCm3 + MU_P_SI * 5e16);

    expect(pType.conductivitySPerCm).toBeCloseTo(expectedPSigma, 10);
    expect(pType.resistivityOhmCm).toBeCloseTo(1 / expectedPSigma, 10);
    expect(pType.pSharePct).toBeGreaterThan(99.999);
    expect(pType.nSharePct).toBeGreaterThan(0);
    expect(pType.nSharePct + pType.pSharePct).toBeCloseTo(100, 12);

    // Custom mobilities
    const customMu = siliconConductivity(1e15, 1e15, 1000, 500);
    expect(customMu.nSharePct).toBeCloseTo((2 / 3) * 100, 12);
    expect(customMu.pSharePct).toBeCloseTo((1 / 3) * 100, 12);
  });
});

describe("dopedBarResistance", () => {
  it("computes R = L / (sigma * A), G = 1 / R, Ohm's law current, and uniform electric field", () => {
    const nCarriers = massActionMinority(1e16);
    const { conductivitySPerCm } = siliconConductivity(
      nCarriers.majorityCm3,
      nCarriers.minorityCm3,
    );

    const lengthCm = 0.25;
    const areaCm2 = 0.01;
    const appliedV = 2.5;
    const bar = dopedBarResistance(conductivitySPerCm, lengthCm, areaCm2, appliedV);

    const expectedR = lengthCm / (conductivitySPerCm * areaCm2);
    expect(bar.resistanceOhm).toBeCloseTo(expectedR, 12);
    expect(bar.conductanceS).toBeCloseTo(1 / bar.resistanceOhm, 12);
    expect(bar.resistanceOhm * bar.conductanceS).toBeCloseTo(1, 12);
    expect(bar.currentA).toBeCloseTo(appliedV / bar.resistanceOhm, 12);
    expect(bar.eFieldVPerCm).toBeCloseTo(appliedV / lengthCm, 12);

    // Default appliedV = 1 V and geometric scaling R ~ L / A
    const unitV = dopedBarResistance(2.0, 0.5, 0.02);
    expect(unitV.resistanceOhm).toBeCloseTo(12.5, 12);
    expect(unitV.conductanceS).toBeCloseTo(0.08, 12);
    expect(unitV.currentA).toBeCloseTo(0.08, 12);
    expect(unitV.eFieldVPerCm).toBeCloseTo(2.0, 12);

    const doubledLength = dopedBarResistance(2.0, 1.0, 0.02);
    expect(doubledLength.resistanceOhm).toBeCloseTo(2 * unitV.resistanceOhm, 12);

    const doubledArea = dopedBarResistance(2.0, 0.5, 0.04);
    expect(doubledArea.resistanceOhm).toBeCloseTo(0.5 * unitV.resistanceOhm, 12);
  });

  it("handles zero and negative applied voltages without returning -0", () => {
    const zeroV = dopedBarResistance(1.5, 0.2, 0.05, -0);
    expect(Object.is(zeroV.currentA, 0)).toBe(true);
    expect(Object.is(zeroV.eFieldVPerCm, 0)).toBe(true);

    const negV = dopedBarResistance(2.0, 0.5, 0.02, -5);
    expect(negV.resistanceOhm).toBeCloseTo(12.5, 12);
    expect(negV.currentA).toBeCloseTo(-0.4, 12);
    expect(negV.eFieldVPerCm).toBeCloseTo(-10, 12);
  });
});

describe("builtInPotentialV", () => {
  it("exhibits logarithmic dependence on (N_A * N_D) / n_i^2 and linearity in V_T", () => {
    const na = 1e17;
    const nd = 1e16;
    const vbi = builtInPotentialV(na, nd);
    const expected = VT_300K * Math.log((na * nd) / (NI_SI_300K * NI_SI_300K));

    expect(vbi).toBeCloseTo(expected, 12);
    expect(builtInPotentialV(nd, na)).toBeCloseTo(vbi, 12);

    // Multiplying N_A * N_D by 10 adds V_T * ln(10) (~59.5 mV at 300 K)
    const vbi10x = builtInPotentialV(na * 10, nd);
    expect(vbi10x - vbi).toBeCloseTo(VT_300K * Math.LN10, 12);

    // Multiplying N_A * N_D by 100 adds 2 * V_T * ln(10)
    const vbi100x = builtInPotentialV(na * 10, nd * 10);
    expect(vbi100x - vbi).toBeCloseTo(2 * VT_300K * Math.LN10, 12);

    // Doubling n_i decreases V_bi by 2 * V_T * ln(2)
    const vbiDoubleNi = builtInPotentialV(na, nd, 2 * NI_SI_300K);
    expect(vbi - vbiDoubleNi).toBeCloseTo(2 * VT_300K * Math.LN2, 12);

    // Scaling V_T scales V_bi proportionally
    expect(builtInPotentialV(na, nd, NI_SI_300K, 2 * VT_300K)).toBeCloseTo(2 * vbi, 12);

    // N_A * N_D === n_i^2 gives exact 0 without -0
    expect(Object.is(builtInPotentialV(NI_SI_300K, NI_SI_300K), 0)).toBe(true);
  });
});

describe("junctionDepletionAndShare", () => {
  it("satisfies charge neutrality (N_A * x_p = N_D * x_n), total width (x_p + x_n = W), and field integral (0.5 * |E_max| * W_cm = V_bi + V_R)", () => {
    const cases = [
      { na: 1e16, nd: 1e16, vr: 0 }, // symmetric
      { na: 1e18, nd: 1e15, vr: 0 }, // heavily p+ doped (depletion mostly in n)
      { na: 5e15, nd: 2e17, vr: 5 }, // n+p under reverse bias
      { na: 1e17, nd: 1e16, vr: 10 }, // asymmetric under 10 V reverse bias
      { na: 1e17, nd: 1e16, vr: -0.3 }, // moderate forward bias (barrier > 0)
    ];

    for (const c of cases) {
      const res = junctionDepletionAndShare(c.na, c.nd, c.vr);

      expect(res.totalBarrierV).toBeCloseTo(res.vbiV + c.vr, 12);
      expect(res.xpUm + res.xnUm).toBeCloseTo(res.wUm, 12);

      // Charge neutrality per unit area: q * N_A * x_p = q * N_D * x_n
      expect((c.na * res.xpUm) / (c.nd * res.xnUm)).toBeCloseTo(1, 12);

      // Triangular electric-field integral across depletion width in cm
      const wCm = res.wUm * 1e-4;
      expect(0.5 * res.peakFieldVPerCm * wCm).toBeCloseTo(res.totalBarrierV, 12);
    }
  });

  it("matches symmetric split, one-sided depletion limit, and sqrt(V_bi + V_R) bias scaling", () => {
    const symmetric = junctionDepletionAndShare(1e16, 1e16, 0);
    expect(symmetric.xpUm).toBeCloseTo(symmetric.xnUm, 12);
    expect(symmetric.xpUm).toBeCloseTo(0.5 * symmetric.wUm, 12);

    // One-sided p+n limit (N_A = 1e19 >> N_D = 1e15)
    const oneSided = junctionDepletionAndShare(1e19, 1e15, 4);
    expect(oneSided.xnUm / oneSided.wUm).toBeCloseTo(1e19 / (1e19 + 1e15), 12);
    expect(oneSided.xpUm).toBeCloseTo(oneSided.xnUm * 1e-4, 12);

    // Reverse bias scales W by sqrt((V_bi + V_R) / V_bi), forward bias narrows W
    const zeroBias = junctionDepletionAndShare(1e17, 1e16, 0);
    const reverseBias = junctionDepletionAndShare(1e17, 1e16, 5);
    const forwardBias = junctionDepletionAndShare(1e17, 1e16, -0.3);

    expect(reverseBias.wUm / zeroBias.wUm).toBeCloseTo(
      Math.sqrt(reverseBias.totalBarrierV / zeroBias.totalBarrierV),
      12,
    );
    expect(reverseBias.peakFieldVPerCm).toBeGreaterThan(zeroBias.peakFieldVPerCm);
    expect(forwardBias.wUm).toBeLessThan(zeroBias.wUm);
    expect(forwardBias.peakFieldVPerCm).toBeLessThan(zeroBias.peakFieldVPerCm);
  });
});

describe("domain, non-positive, and non-finite error handling", () => {
  it("rejects non-positive and non-finite inputs in massActionMinority", () => {
    expect(() => massActionMinority(0)).toThrow();
    expect(() => massActionMinority(-1e15)).toThrow();
    expect(() => massActionMinority(Number.NaN)).toThrow();
    expect(() => massActionMinority(Number.POSITIVE_INFINITY)).toThrow();
    expect(() => massActionMinority(1e16, 0)).toThrow();
    expect(() => massActionMinority(1e16, -1e10)).toThrow();
    expect(() => massActionMinority(1e16, Number.NaN)).toThrow();
    expect(() => massActionMinority(1e16, Number.POSITIVE_INFINITY)).toThrow();
    // Underflow of minority concentration or overflow of ratio
    expect(() => massActionMinority(1e200, 1)).toThrow();
  });

  it("rejects non-positive, non-finite, and zero-conductivity cases in siliconConductivity", () => {
    expect(() => siliconConductivity(0, 1e10)).toThrow();
    expect(() => siliconConductivity(1e10, 0)).toThrow();
    expect(() => siliconConductivity(-1e10, 1e10)).toThrow();
    expect(() => siliconConductivity(1e10, -1e10)).toThrow();
    expect(() => siliconConductivity(Number.NaN, 1e10)).toThrow();
    expect(() => siliconConductivity(1e10, Number.POSITIVE_INFINITY)).toThrow();
    expect(() => siliconConductivity(1e10, 1e10, 0, MU_P_SI)).toThrow();
    expect(() => siliconConductivity(1e10, 1e10, MU_N_SI, -100)).toThrow();
    expect(() => siliconConductivity(1e10, 1e10, Number.NaN, MU_P_SI)).toThrow();
    expect(() => siliconConductivity(1e10, 1e10, MU_N_SI, Number.POSITIVE_INFINITY)).toThrow();
    // Positive inputs that underflow total conductivity to 0
    expect(() => siliconConductivity(1e-305, 1e-305)).toThrow();
  });

  it("rejects non-positive geometry/conductivity and non-finite values in dopedBarResistance", () => {
    expect(() => dopedBarResistance(0, 1, 1)).toThrow();
    expect(() => dopedBarResistance(-0.5, 1, 1)).toThrow();
    expect(() => dopedBarResistance(Number.NaN, 1, 1)).toThrow();
    expect(() => dopedBarResistance(1, 0, 1)).toThrow();
    expect(() => dopedBarResistance(1, -0.1, 1)).toThrow();
    expect(() => dopedBarResistance(1, Number.POSITIVE_INFINITY, 1)).toThrow();
    expect(() => dopedBarResistance(1, 1, 0)).toThrow();
    expect(() => dopedBarResistance(1, 1, -0.2)).toThrow();
    expect(() => dopedBarResistance(1, 1, Number.NaN)).toThrow();
    expect(() => dopedBarResistance(1, 1, 1, Number.NaN)).toThrow();
    expect(() => dopedBarResistance(1, 1, 1, Number.NEGATIVE_INFINITY)).toThrow();
    expect(() => dopedBarResistance(1e-308, 1e308, 1e-10)).toThrow();
  });

  it("rejects non-positive and non-finite inputs in builtInPotentialV", () => {
    expect(() => builtInPotentialV(0, 1e16)).toThrow();
    expect(() => builtInPotentialV(-1e16, 1e16)).toThrow();
    expect(() => builtInPotentialV(1e16, 0)).toThrow();
    expect(() => builtInPotentialV(1e16, -1e16)).toThrow();
    expect(() => builtInPotentialV(1e16, 1e16, 0)).toThrow();
    expect(() => builtInPotentialV(1e16, 1e16, -1e10)).toThrow();
    expect(() => builtInPotentialV(1e16, 1e16, NI_SI_300K, 0)).toThrow();
    expect(() => builtInPotentialV(1e16, 1e16, NI_SI_300K, -0.025)).toThrow();
    expect(() => builtInPotentialV(Number.NaN, 1e16)).toThrow();
    expect(() => builtInPotentialV(1e16, Number.POSITIVE_INFINITY)).toThrow();
    expect(() => builtInPotentialV(1e16, 1e16, Number.NaN)).toThrow();
    expect(() => builtInPotentialV(1e16, 1e16, NI_SI_300K, Number.POSITIVE_INFINITY)).toThrow();
  });

  it("rejects invalid inputs and non-positive total barrier in junctionDepletionAndShare", () => {
    expect(() => junctionDepletionAndShare(0, 1e16)).toThrow();
    expect(() => junctionDepletionAndShare(1e16, -1e16)).toThrow();
    expect(() => junctionDepletionAndShare(1e16, 1e16, Number.NaN)).toThrow();
    expect(() => junctionDepletionAndShare(1e16, 1e16, Number.POSITIVE_INFINITY)).toThrow();
    expect(() => junctionDepletionAndShare(1e16, 1e16, 0, 0)).toThrow();
    expect(() => junctionDepletionAndShare(1e16, 1e16, 0, NI_SI_300K, 0)).toThrow();

    const vbi = builtInPotentialV(1e17, 1e16);
    expect(() => junctionDepletionAndShare(1e17, 1e16, -vbi)).toThrow();
    expect(() => junctionDepletionAndShare(1e17, 1e16, -vbi - 0.1)).toThrow();
    // Neutral / inverted barrier at equilibrium when N_A * N_D <= n_i^2 and V_R = 0
    expect(() => junctionDepletionAndShare(NI_SI_300K, NI_SI_300K, 0)).toThrow();
  });
});
