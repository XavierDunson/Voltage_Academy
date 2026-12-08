import { describe, expect, it } from "vitest";
import { solveDC, type Element } from "./solver";
import {
  VT_SS_300K,
  bjtHybridPiParams,
  ceAmplifierStage,
  csAmplifierStage,
  mosfetSmallSignalParams,
  parallelOhms,
  twoStageCascadeGain,
} from "./small-signal";

function solveOrThrow(elements: Element[]) {
  const solved = solveDC({ ground: "gnd", elements });
  expect(solved.ok).toBe(true);
  if (!solved.ok) throw new Error(solved.error);
  return solved;
}

function measurePortResistance(parallelBranches: number[]): number {
  const finiteBranches = parallelBranches.filter((r) => Number.isFinite(r));
  if (finiteBranches.length === 0) return Number.POSITIVE_INFINITY;
  const elements: Element[] = [
    { id: "vTest", kind: "V", plus: "port", minus: "gnd", volts: 1 },
    ...finiteBranches.map(
      (ohms, idx): Element => ({ id: `r${idx}`, kind: "R", a: "port", b: "gnd", ohms }),
    ),
  ];
  const solved = solveOrThrow(elements);
  return 1 / solved.currents.vTest!;
}

describe("VT_SS_300K and parallelOhms", () => {
  it("exports the 300 K thermal voltage constant", () => {
    expect(VT_SS_300K).toBe(0.02585);
  });

  it("computes parallel resistance across finite and Infinity branches", () => {
    expect(parallelOhms(4700)).toBe(4700);
    expect(parallelOhms(100, 100)).toBeCloseTo(50, 12);
    expect(parallelOhms(6000, 3000, 2000)).toBeCloseTo(1000, 12);

    expect(parallelOhms(Number.POSITIVE_INFINITY)).toBe(Number.POSITIVE_INFINITY);
    expect(parallelOhms(Number.POSITIVE_INFINITY, Number.POSITIVE_INFINITY)).toBe(
      Number.POSITIVE_INFINITY,
    );
    expect(parallelOhms(2200, Number.POSITIVE_INFINITY)).toBeCloseTo(2200, 12);
    expect(
      parallelOhms(Number.POSITIVE_INFINITY, 600, 300, Number.POSITIVE_INFINITY),
    ).toBeCloseTo(200, 12);
  });

  it("matches solveDC parallel equivalent resistance", () => {
    const sets = [
      [1000, 4000],
      [1200, 2400, 4800],
      [10_000, Number.POSITIVE_INFINITY, 15_000],
    ];
    for (const resistors of sets) {
      expect(parallelOhms(...resistors)).toBeCloseTo(measurePortResistance(resistors), 9);
    }
  });

  it("rejects empty arguments, non-positive resistances, NaN, -Infinity, and underflow", () => {
    expect(() => parallelOhms()).toThrow();
    expect(() => parallelOhms(0)).toThrow();
    expect(() => parallelOhms(-0)).toThrow();
    expect(() => parallelOhms(-100)).toThrow();
    expect(() => parallelOhms(Number.NaN)).toThrow();
    expect(() => parallelOhms(Number.NEGATIVE_INFINITY)).toThrow();
    expect(() => parallelOhms(1000, 0)).toThrow();
    expect(() => parallelOhms(1000, -50)).toThrow();
    expect(() => parallelOhms(1000, Number.NaN)).toThrow();
    expect(() => parallelOhms(Number.POSITIVE_INFINITY, -1)).toThrow();
    expect(() => parallelOhms(1e-308, 1e-308)).toThrow();
  });
});

describe("bjtHybridPiParams", () => {
  it("computes gm, r_pi, and r_o with default and explicit Early/thermal voltages", () => {
    const ideal = bjtHybridPiParams(1e-3, 100);
    const expectedGm = 1e-3 / VT_SS_300K;
    expect(ideal.gmS).toBeCloseTo(expectedGm, 12);
    expect(ideal.rPiOhm).toBeCloseTo(100 / expectedGm, 12);
    expect(ideal.roOhm).toBe(Number.POSITIVE_INFINITY);

    const withEarly = bjtHybridPiParams(2e-3, 120, 80, 0.025);
    expect(withEarly.gmS).toBeCloseTo(0.08, 12);
    expect(withEarly.rPiOhm).toBeCloseTo(1500, 12);
    expect(withEarly.roOhm).toBeCloseTo(40_000, 12);

    // Doubling I_C doubles gm and halves both r_pi and r_o
    const doubledIc = bjtHybridPiParams(4e-3, 120, 80, 0.025);
    expect(doubledIc.gmS).toBeCloseTo(2 * withEarly.gmS, 12);
    expect(doubledIc.rPiOhm).toBeCloseTo(withEarly.rPiOhm / 2, 12);
    expect(doubledIc.roOhm).toBeCloseTo(withEarly.roOhm / 2, 12);
  });

  it("rejects invalid collector current, beta, Early voltage, or thermal voltage", () => {
    expect(() => bjtHybridPiParams(0, 100)).toThrow();
    expect(() => bjtHybridPiParams(-1e-3, 100)).toThrow();
    expect(() => bjtHybridPiParams(Number.POSITIVE_INFINITY, 100)).toThrow();
    expect(() => bjtHybridPiParams(Number.NaN, 100)).toThrow();

    expect(() => bjtHybridPiParams(1e-3, 0)).toThrow();
    expect(() => bjtHybridPiParams(1e-3, -50)).toThrow();
    expect(() => bjtHybridPiParams(1e-3, Number.POSITIVE_INFINITY)).toThrow();
    expect(() => bjtHybridPiParams(1e-3, Number.NaN)).toThrow();

    expect(() => bjtHybridPiParams(1e-3, 100, 0)).toThrow();
    expect(() => bjtHybridPiParams(1e-3, 100, -100)).toThrow();
    expect(() => bjtHybridPiParams(1e-3, 100, Number.NEGATIVE_INFINITY)).toThrow();
    expect(() => bjtHybridPiParams(1e-3, 100, Number.NaN)).toThrow();

    expect(() => bjtHybridPiParams(1e-3, 100, 100, 0)).toThrow();
    expect(() => bjtHybridPiParams(1e-3, 100, 100, -0.025)).toThrow();
    expect(() => bjtHybridPiParams(1e-3, 100, 100, Number.POSITIVE_INFINITY)).toThrow();
    expect(() => bjtHybridPiParams(1e-3, 100, 100, Number.NaN)).toThrow();
  });
});

describe("mosfetSmallSignalParams", () => {
  it("computes gm and r_o with lambda = 0 (ideal) and lambda > 0", () => {
    const ideal = mosfetSmallSignalParams(1e-3, 0.25);
    expect(ideal.gmS).toBeCloseTo(0.008, 12);
    expect(ideal.roOhm).toBe(Number.POSITIVE_INFINITY);

    const zeroNeg = mosfetSmallSignalParams(1e-3, 0.25, -0);
    expect(zeroNeg.roOhm).toBe(Number.POSITIVE_INFINITY);

    const finiteRo = mosfetSmallSignalParams(1e-3, 0.2, 0.02);
    expect(finiteRo.gmS).toBeCloseTo(0.01, 12);
    expect(finiteRo.roOhm).toBeCloseTo(50_000, 9);

    const doubledId = mosfetSmallSignalParams(2e-3, 0.2, 0.02);
    expect(doubledId.gmS).toBeCloseTo(2 * finiteRo.gmS, 12);
    expect(doubledId.roOhm).toBeCloseTo(finiteRo.roOhm / 2, 9);
  });

  it("rejects invalid drain current, overdrive voltage, or channel-length modulation", () => {
    expect(() => mosfetSmallSignalParams(0, 0.2)).toThrow();
    expect(() => mosfetSmallSignalParams(-1e-3, 0.2)).toThrow();
    expect(() => mosfetSmallSignalParams(Number.POSITIVE_INFINITY, 0.2)).toThrow();
    expect(() => mosfetSmallSignalParams(Number.NaN, 0.2)).toThrow();

    expect(() => mosfetSmallSignalParams(1e-3, 0)).toThrow();
    expect(() => mosfetSmallSignalParams(1e-3, -0.2)).toThrow();
    expect(() => mosfetSmallSignalParams(1e-3, Number.POSITIVE_INFINITY)).toThrow();
    expect(() => mosfetSmallSignalParams(1e-3, Number.NaN)).toThrow();

    expect(() => mosfetSmallSignalParams(1e-3, 0.2, -0.01)).toThrow();
    expect(() => mosfetSmallSignalParams(1e-3, 0.2, Number.POSITIVE_INFINITY)).toThrow();
    expect(() => mosfetSmallSignalParams(1e-3, 0.2, Number.NaN)).toThrow();
  });
});

describe("ceAmplifierStage", () => {
  it("computes port resistances and unloaded, loaded, and overall gains", () => {
    const bjt = bjtHybridPiParams(2e-3, 100, 100, 0.025);
    // gm = 0.08 S, r_pi = 1250 Ω, r_o = 50 kΩ
    const stage = ceAmplifierStage(bjt.gmS, bjt.rPiOhm, bjt.roOhm, 5000, 5000, 10_000, 500);

    // rIn = 5000 || 1250 = 1000 Ω
    expect(stage.rInOhm).toBeCloseTo(1000, 12);
    // rOut = 5000 || 50000 = 50000 / 11 Ω
    const expectedROut = (5000 * 50_000) / 55_000;
    expect(stage.rOutOhm).toBeCloseTo(expectedROut, 12);
    expect(stage.avUnloaded).toBeCloseTo(-0.08 * expectedROut, 12);
    const expectedRLoadTotal = (expectedROut * 10_000) / (expectedROut + 10_000);
    expect(stage.avLoaded).toBeCloseTo(-0.08 * expectedRLoadTotal, 12);
    expect(stage.avOverall).toBeCloseTo((1000 / 1500) * stage.avLoaded, 12);

    // Loading reduces gain magnitude at each interface
    expect(Math.abs(stage.avLoaded)).toBeLessThan(Math.abs(stage.avUnloaded));
    expect(Math.abs(stage.avOverall)).toBeLessThan(Math.abs(stage.avLoaded));
  });

  it("handles Infinity Early resistance, Infinity bias resistance, Infinity load, and zero rSig", () => {
    const ideal = ceAmplifierStage(
      0.04,
      2500,
      Number.POSITIVE_INFINITY,
      Number.POSITIVE_INFINITY,
      4000,
      Number.POSITIVE_INFINITY,
    );
    expect(ideal.rInOhm).toBe(2500);
    expect(ideal.rOutOhm).toBe(4000);
    expect(ideal.avUnloaded).toBeCloseTo(-160, 12);
    expect(ideal.avLoaded).toBeCloseTo(ideal.avUnloaded, 12);
    expect(ideal.avOverall).toBeCloseTo(ideal.avLoaded, 12);
  });

  it("cross-checks port resistances, v_pi divider, and gm*v_pi output against solveDC", () => {
    const cases = [
      {
        gmS: 0.08,
        rPiOhm: 1250,
        roOhm: 50_000,
        rBiasOhm: 5000,
        rcOhm: 5000,
        rLoadOhm: 10_000,
        rSigOhm: 500,
      },
      {
        gmS: 0.038684719535783365,
        rPiOhm: 2585,
        roOhm: 100_000,
        rBiasOhm: 12_000,
        rcOhm: 4700,
        rLoadOhm: 4700,
        rSigOhm: 600,
      },
      {
        gmS: 0.05,
        rPiOhm: 2000,
        roOhm: Number.POSITIVE_INFINITY,
        rBiasOhm: Number.POSITIVE_INFINITY,
        rcOhm: 3000,
        rLoadOhm: Number.POSITIVE_INFINITY,
        rSigOhm: 0,
      },
      {
        gmS: 0.025,
        rPiOhm: 4000,
        roOhm: 40_000,
        rBiasOhm: 20_000,
        rcOhm: 8000,
        rLoadOhm: 12_000,
        rSigOhm: 0,
      },
    ];

    const vSig = 0.01; // 10 mV small-signal test excitation

    for (const c of cases) {
      const stage = ceAmplifierStage(
        c.gmS,
        c.rPiOhm,
        c.roOhm,
        c.rBiasOhm,
        c.rcOhm,
        c.rLoadOhm,
        c.rSigOhm,
      );

      // 1. Verify R_in and R_out using 1 V test sources in solveDC
      expect(stage.rInOhm).toBeCloseTo(measurePortResistance([c.rBiasOhm, c.rPiOhm]), 9);
      expect(stage.rOutOhm).toBeCloseTo(measurePortResistance([c.rcOhm, c.roOhm]), 9);

      // 2. Solve input voltage divider to obtain v_pi
      const inputElements: Element[] =
        c.rSigOhm > 0
          ? [
              { id: "vSig", kind: "V", plus: "sig", minus: "gnd", volts: vSig },
              { id: "rSig", kind: "R", a: "sig", b: "base", ohms: c.rSigOhm },
              { id: "rPi", kind: "R", a: "base", b: "gnd", ohms: c.rPiOhm },
            ]
          : [
              { id: "vSig", kind: "V", plus: "base", minus: "gnd", volts: vSig },
              { id: "rPi", kind: "R", a: "base", b: "gnd", ohms: c.rPiOhm },
            ];
      if (Number.isFinite(c.rBiasOhm)) {
        inputElements.push({ id: "rBias", kind: "R", a: "base", b: "gnd", ohms: c.rBiasOhm });
      }
      const inputSolved = solveOrThrow(inputElements);
      const vPi = inputSolved.nodes.base!;

      // 3. Solve dependent current source gm * v_pi driving R_C || r_o || R_L
      const buildOutput = (includeLoad: boolean): Element[] => {
        const elems: Element[] = [
          { id: "gmSrc", kind: "I", from: "col", to: "gnd", amps: c.gmS * vPi },
          { id: "rC", kind: "R", a: "col", b: "gnd", ohms: c.rcOhm },
        ];
        if (Number.isFinite(c.roOhm)) {
          elems.push({ id: "rO", kind: "R", a: "col", b: "gnd", ohms: c.roOhm });
        }
        if (includeLoad && Number.isFinite(c.rLoadOhm)) {
          elems.push({ id: "rLoad", kind: "R", a: "col", b: "gnd", ohms: c.rLoadOhm });
        }
        return elems;
      };

      const unloadedSolved = solveOrThrow(buildOutput(false));
      const loadedSolved = solveOrThrow(buildOutput(true));

      expect(stage.avUnloaded).toBeCloseTo(unloadedSolved.nodes.col! / vPi, 9);
      expect(stage.avLoaded).toBeCloseTo(loadedSolved.nodes.col! / vPi, 9);
      expect(stage.avOverall).toBeCloseTo(loadedSolved.nodes.col! / vSig, 9);
    }
  });

  it("rejects invalid CE stage parameters", () => {
    expect(() => ceAmplifierStage(0, 1000, 50_000, 10_000, 2000, 5000)).toThrow();
    expect(() => ceAmplifierStage(-0.05, 1000, 50_000, 10_000, 2000, 5000)).toThrow();
    expect(() =>
      ceAmplifierStage(Number.POSITIVE_INFINITY, 1000, 50_000, 10_000, 2000, 5000),
    ).toThrow();
    expect(() => ceAmplifierStage(0.05, 0, 50_000, 10_000, 2000, 5000)).toThrow();
    expect(() =>
      ceAmplifierStage(0.05, Number.POSITIVE_INFINITY, 50_000, 10_000, 2000, 5000),
    ).toThrow();
    expect(() => ceAmplifierStage(0.05, 1000, 0, 10_000, 2000, 5000)).toThrow();
    expect(() => ceAmplifierStage(0.05, 1000, 50_000, 0, 2000, 5000)).toThrow();
    expect(() => ceAmplifierStage(0.05, 1000, 50_000, 10_000, 0, 5000)).toThrow();
    expect(() =>
      ceAmplifierStage(0.05, 1000, 50_000, 10_000, Number.POSITIVE_INFINITY, 5000),
    ).toThrow();
    expect(() => ceAmplifierStage(0.05, 1000, 50_000, 10_000, 2000, 0)).toThrow();
    expect(() => ceAmplifierStage(0.05, 1000, 50_000, 10_000, 2000, 5000, -10)).toThrow();
    expect(() =>
      ceAmplifierStage(0.05, 1000, 50_000, 10_000, 2000, 5000, Number.POSITIVE_INFINITY),
    ).toThrow();
    expect(() => ceAmplifierStage(0.05, 1000, Number.NaN, 10_000, 2000, 5000)).toThrow();
  });
});

describe("csAmplifierStage", () => {
  it("computes finite-gate and infinite-gate CS stage resistances and gains", () => {
    const fet = mosfetSmallSignalParams(2e-3, 0.4, 0.01);
    // gm = 0.01 S, ro = 50 kΩ
    const finiteGate = csAmplifierStage(
      fet.gmS,
      fet.roOhm,
      1_000_000,
      10_000,
      20_000,
      250_000,
    );
    expect(finiteGate.rInOhm).toBe(1_000_000);
    const expectedROut = (10_000 * 50_000) / 60_000;
    expect(finiteGate.rOutOhm).toBeCloseTo(expectedROut, 12);
    expect(finiteGate.avUnloaded).toBeCloseTo(-0.01 * expectedROut, 12);
    expect(finiteGate.avLoaded).toBeCloseTo(
      -0.01 * parallelOhms(expectedROut, 20_000),
      12,
    );
    expect(finiteGate.avOverall).toBeCloseTo((1_000_000 / 1_250_000) * finiteGate.avLoaded, 12);

    // Ideal isolated gate: rGateOhm = Infinity gives no source attenuation even with large rSigOhm
    const isolatedGate = csAmplifierStage(
      0.008,
      Number.POSITIVE_INFINITY,
      Number.POSITIVE_INFINITY,
      5000,
      Number.POSITIVE_INFINITY,
      100_000,
    );
    expect(isolatedGate.rInOhm).toBe(Number.POSITIVE_INFINITY);
    expect(isolatedGate.rOutOhm).toBe(5000);
    expect(isolatedGate.avUnloaded).toBeCloseTo(-40, 12);
    expect(isolatedGate.avLoaded).toBeCloseTo(-40, 12);
    expect(isolatedGate.avOverall).toBeCloseTo(-40, 12);
  });

  it("cross-checks CS small-signal model against solveDC", () => {
    const vSig = 0.02;
    const gmS = 0.01;
    const roOhm = 50_000;
    const rGateOhm = 1_000_000;
    const rdOhm = 10_000;
    const rLoadOhm = 20_000;
    const rSigOhm = 250_000;

    const cs = csAmplifierStage(gmS, roOhm, rGateOhm, rdOhm, rLoadOhm, rSigOhm);

    const gateSolved = solveOrThrow([
      { id: "vSig", kind: "V", plus: "sig", minus: "gnd", volts: vSig },
      { id: "rSig", kind: "R", a: "sig", b: "gate", ohms: rSigOhm },
      { id: "rGate", kind: "R", a: "gate", b: "gnd", ohms: rGateOhm },
    ]);
    const vGs = gateSolved.nodes.gate!;

    const drainSolved = solveOrThrow([
      { id: "gmSrc", kind: "I", from: "drain", to: "gnd", amps: gmS * vGs },
      { id: "rD", kind: "R", a: "drain", b: "gnd", ohms: rdOhm },
      { id: "rO", kind: "R", a: "drain", b: "gnd", ohms: roOhm },
      { id: "rLoad", kind: "R", a: "drain", b: "gnd", ohms: rLoadOhm },
    ]);

    expect(cs.avLoaded).toBeCloseTo(drainSolved.nodes.drain! / vGs, 9);
    expect(cs.avOverall).toBeCloseTo(drainSolved.nodes.drain! / vSig, 9);
  });

  it("rejects invalid CS stage parameters", () => {
    expect(() => csAmplifierStage(0, 50_000, 1_000_000, 5000, 10_000)).toThrow();
    expect(() =>
      csAmplifierStage(Number.POSITIVE_INFINITY, 50_000, 1_000_000, 5000, 10_000),
    ).toThrow();
    expect(() => csAmplifierStage(0.01, -100, 1_000_000, 5000, 10_000)).toThrow();
    expect(() => csAmplifierStage(0.01, 50_000, 0, 5000, 10_000)).toThrow();
    expect(() => csAmplifierStage(0.01, 50_000, 1_000_000, 0, 10_000)).toThrow();
    expect(() =>
      csAmplifierStage(0.01, 50_000, 1_000_000, Number.POSITIVE_INFINITY, 10_000),
    ).toThrow();
    expect(() => csAmplifierStage(0.01, 50_000, 1_000_000, 5000, -500)).toThrow();
    expect(() => csAmplifierStage(0.01, 50_000, 1_000_000, 5000, 10_000, -1)).toThrow();
    expect(() =>
      csAmplifierStage(0.01, 50_000, 1_000_000, 5000, 10_000, Number.NaN),
    ).toThrow();
  });
});

describe("twoStageCascadeGain", () => {
  it("computes input, interstage, and output loading attenuation and total gain", () => {
    const s1 = ceAmplifierStage(0.04, 2500, 50_000, 10_000, 5000, Number.POSITIVE_INFINITY, 500);
    const s2 = ceAmplifierStage(0.08, 1250, 40_000, 5000, 4000, 2000, 0);

    const cascade = twoStageCascadeGain(
      500,
      { rInOhm: s1.rInOhm, rOutOhm: s1.rOutOhm, avOpen: s1.avUnloaded },
      { rInOhm: s2.rInOhm, rOutOhm: s2.rOutOhm, avOpen: s2.avUnloaded },
      2000,
    );

    const expectedInputDiv = s1.rInOhm / (500 + s1.rInOhm);
    const expectedInterstage = s2.rInOhm / (s1.rOutOhm + s2.rInOhm);
    const expectedOutput = 2000 / (s2.rOutOhm + 2000);
    const expectedTotal =
      expectedInputDiv * s1.avUnloaded * expectedInterstage * s2.avUnloaded * expectedOutput;

    expect(cascade.inputDivider).toBeCloseTo(expectedInputDiv, 12);
    expect(cascade.interstageLoading).toBeCloseTo(expectedInterstage, 12);
    expect(cascade.outputLoading).toBeCloseTo(expectedOutput, 12);
    expect(cascade.totalGain).toBeCloseTo(expectedTotal, 12);

    // Every finite interface causes strict attenuation (< 1)
    expect(cascade.inputDivider).toBeGreaterThan(0);
    expect(cascade.inputDivider).toBeLessThan(1);
    expect(cascade.interstageLoading).toBeGreaterThan(0);
    expect(cascade.interstageLoading).toBeLessThan(1);
    expect(cascade.outputLoading).toBeGreaterThan(0);
    expect(cascade.outputLoading).toBeLessThan(1);
    expect(Math.abs(cascade.totalGain)).toBeLessThan(Math.abs(s1.avUnloaded * s2.avUnloaded));
    // Two inverting stages produce a net positive (non-inverting) cascade gain
    expect(cascade.totalGain).toBeGreaterThan(0);
  });

  it("handles Infinity input/load ideals, zero output resistance, and zero stage gain without -0", () => {
    const ideal = twoStageCascadeGain(
      1000,
      { rInOhm: Number.POSITIVE_INFINITY, rOutOhm: 0, avOpen: -20 },
      { rInOhm: Number.POSITIVE_INFINITY, rOutOhm: 0, avOpen: 5 },
      Number.POSITIVE_INFINITY,
    );
    expect(ideal).toEqual({
      inputDivider: 1,
      interstageLoading: 1,
      outputLoading: 1,
      totalGain: -100,
    });

    const zeroGain = twoStageCascadeGain(
      100,
      { rInOhm: 1000, rOutOhm: 500, avOpen: 0 },
      { rInOhm: 2000, rOutOhm: 300, avOpen: -10 },
      1000,
    );
    expect(Object.is(zeroGain.totalGain, 0)).toBe(true);

    // Ideal unity buffer isolates stage 1 from rLoad, recovering unloaded overall gain;
    // direct load port matches loaded CE overall gain
    const ceLoaded = ceAmplifierStage(0.06, 2000, 60_000, 8000, 4000, 3000, 400);
    const ceUnloaded = ceAmplifierStage(
      0.06,
      2000,
      60_000,
      8000,
      4000,
      Number.POSITIVE_INFINITY,
      400,
    );
    const buffered = twoStageCascadeGain(
      400,
      { rInOhm: ceLoaded.rInOhm, rOutOhm: ceLoaded.rOutOhm, avOpen: ceLoaded.avUnloaded },
      { rInOhm: Number.POSITIVE_INFINITY, rOutOhm: 0, avOpen: 1 },
      3000,
    );
    expect(buffered.totalGain).toBeCloseTo(ceUnloaded.avOverall, 12);

    const directLoad = twoStageCascadeGain(
      400,
      { rInOhm: ceLoaded.rInOhm, rOutOhm: ceLoaded.rOutOhm, avOpen: ceLoaded.avUnloaded },
      { rInOhm: 3000, rOutOhm: 0, avOpen: 1 },
      Number.POSITIVE_INFINITY,
    );
    expect(directLoad.totalGain).toBeCloseTo(ceLoaded.avOverall, 12);
  });

  it("cross-checks two-port dividers and full physical CE-CE cascade against solveDC", () => {
    // 1. Two-port Thévenin cascade solved in solveDC
    const twoPortCases = [
      {
        rSig: 600,
        s1: { rInOhm: 2000, rOutOhm: 4000, avOpen: -80 },
        s2: { rInOhm: 4000, rOutOhm: 1000, avOpen: -30 },
        rLoad: 2000,
      },
      {
        rSig: 10_000,
        s1: { rInOhm: Number.POSITIVE_INFINITY, rOutOhm: 5000, avOpen: -25 },
        s2: { rInOhm: 2500, rOutOhm: 0, avOpen: 1 },
        rLoad: Number.POSITIVE_INFINITY,
      },
      {
        rSig: 0,
        s1: { rInOhm: 1500, rOutOhm: 3000, avOpen: -50 },
        s2: { rInOhm: Number.POSITIVE_INFINITY, rOutOhm: 500, avOpen: -10 },
        rLoad: 1500,
      },
    ];

    const vSig = 0.005;
    for (const tc of twoPortCases) {
      const got = twoStageCascadeGain(tc.rSig, tc.s1, tc.s2, tc.rLoad);

      const solvePortDivider = (
        vDrive: number,
        rSeries: number,
        rShunt: number,
      ): number => {
        const elems: Element[] = [];
        if (rSeries > 0) {
          elems.push(
            { id: "v", kind: "V", plus: "drv", minus: "gnd", volts: vDrive },
            { id: "rs", kind: "R", a: "drv", b: "node", ohms: rSeries },
          );
        } else {
          elems.push({ id: "v", kind: "V", plus: "node", minus: "gnd", volts: vDrive });
        }
        if (Number.isFinite(rShunt)) {
          elems.push({ id: "rp", kind: "R", a: "node", b: "gnd", ohms: rShunt });
        }
        return solveOrThrow(elems).nodes.node!;
      };

      const vIn1 = solvePortDivider(vSig, tc.rSig, tc.s1.rInOhm);
      const vOc1 = tc.s1.avOpen * vIn1;
      const vIn2 = solvePortDivider(vOc1, tc.s1.rOutOhm, tc.s2.rInOhm);
      const vOc2 = tc.s2.avOpen * vIn2;
      const vOut = solvePortDivider(vOc2, tc.s2.rOutOhm, tc.rLoad);

      expect(got.inputDivider).toBeCloseTo(vIn1 / vSig, 9);
      expect(got.interstageLoading).toBeCloseTo(vIn2 / vOc1, 9);
      expect(got.outputLoading).toBeCloseTo(vOut / vOc2, 9);
      expect(got.totalGain).toBeCloseTo(vOut / vSig, 9);
    }

    // 2. Physical two-stage CE-CE hybrid-pi circuit solved end-to-end with gm*v_pi sources in solveDC
    const rSig = 300;
    const st1 = { gm: 0.04, rPi: 2500, ro: 50_000, rBias: 10_000, rc: 4000 };
    const st2 = { gm: 0.08, rPi: 1250, ro: 40_000, rBias: 5000, rc: 3000 };
    const rLoad = 6000;

    const ce1 = ceAmplifierStage(
      st1.gm,
      st1.rPi,
      st1.ro,
      st1.rBias,
      st1.rc,
      Number.POSITIVE_INFINITY,
      rSig,
    );
    const ce2 = ceAmplifierStage(
      st2.gm,
      st2.rPi,
      st2.ro,
      st2.rBias,
      st2.rc,
      rLoad,
      0,
    );
    const cascade = twoStageCascadeGain(
      rSig,
      { rInOhm: ce1.rInOhm, rOutOhm: ce1.rOutOhm, avOpen: ce1.avUnloaded },
      { rInOhm: ce2.rInOhm, rOutOhm: ce2.rOutOhm, avOpen: ce2.avUnloaded },
      rLoad,
    );

    const s1In = solveOrThrow([
      { id: "vSig", kind: "V", plus: "sig", minus: "gnd", volts: vSig },
      { id: "rSig", kind: "R", a: "sig", b: "b1", ohms: rSig },
      { id: "rB1", kind: "R", a: "b1", b: "gnd", ohms: st1.rBias },
      { id: "rPi1", kind: "R", a: "b1", b: "gnd", ohms: st1.rPi },
    ]);
    const vPi1 = s1In.nodes.b1!;

    const interstageSolved = solveOrThrow([
      { id: "gm1", kind: "I", from: "c1", to: "gnd", amps: st1.gm * vPi1 },
      { id: "rC1", kind: "R", a: "c1", b: "gnd", ohms: st1.rc },
      { id: "rO1", kind: "R", a: "c1", b: "gnd", ohms: st1.ro },
      { id: "rB2", kind: "R", a: "c1", b: "gnd", ohms: st2.rBias },
      { id: "rPi2", kind: "R", a: "c1", b: "gnd", ohms: st2.rPi },
    ]);
    const vPi2 = interstageSolved.nodes.c1!;

    const s2OutSolved = solveOrThrow([
      { id: "gm2", kind: "I", from: "c2", to: "gnd", amps: st2.gm * vPi2 },
      { id: "rC2", kind: "R", a: "c2", b: "gnd", ohms: st2.rc },
      { id: "rO2", kind: "R", a: "c2", b: "gnd", ohms: st2.ro },
      { id: "rLoad", kind: "R", a: "c2", b: "gnd", ohms: rLoad },
    ]);
    const vOut = s2OutSolved.nodes.c2!;

    expect(cascade.inputDivider).toBeCloseTo(vPi1 / vSig, 9);
    expect(cascade.totalGain).toBeCloseTo(vOut / vSig, 9);
  });

  it("rejects invalid stage resistances, gains, and overflow", () => {
    const valid = { rInOhm: 1000, rOutOhm: 500, avOpen: -10 };
    expect(() => twoStageCascadeGain(-1, valid, valid, 1000)).toThrow();
    expect(() => twoStageCascadeGain(Number.POSITIVE_INFINITY, valid, valid, 1000)).toThrow();
    expect(() => twoStageCascadeGain(Number.NaN, valid, valid, 1000)).toThrow();

    expect(() =>
      twoStageCascadeGain(100, { rInOhm: 0, rOutOhm: 500, avOpen: -10 }, valid, 1000),
    ).toThrow();
    expect(() =>
      twoStageCascadeGain(100, { rInOhm: 1000, rOutOhm: -5, avOpen: -10 }, valid, 1000),
    ).toThrow();
    expect(() =>
      twoStageCascadeGain(
        100,
        { rInOhm: 1000, rOutOhm: Number.POSITIVE_INFINITY, avOpen: -10 },
        valid,
        1000,
      ),
    ).toThrow();
    expect(() =>
      twoStageCascadeGain(
        100,
        { rInOhm: 1000, rOutOhm: 500, avOpen: Number.POSITIVE_INFINITY },
        valid,
        1000,
      ),
    ).toThrow();

    expect(() =>
      twoStageCascadeGain(100, valid, { rInOhm: -100, rOutOhm: 500, avOpen: -10 }, 1000),
    ).toThrow();
    expect(() =>
      twoStageCascadeGain(100, valid, { rInOhm: 1000, rOutOhm: Number.NaN, avOpen: -10 }, 1000),
    ).toThrow();
    expect(() =>
      twoStageCascadeGain(100, valid, { rInOhm: 1000, rOutOhm: 500, avOpen: Number.NaN }, 1000),
    ).toThrow();

    expect(() => twoStageCascadeGain(100, valid, valid, 0)).toThrow();
    expect(() => twoStageCascadeGain(100, valid, valid, -500)).toThrow();
    expect(() => twoStageCascadeGain(100, valid, valid, Number.NaN)).toThrow();

    expect(() =>
      twoStageCascadeGain(
        0,
        { rInOhm: 1000, rOutOhm: 0, avOpen: 1e200 },
        { rInOhm: 1000, rOutOhm: 0, avOpen: 1e200 },
        1000,
      ),
    ).toThrow();
  });
});
