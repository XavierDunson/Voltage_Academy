import { describe, expect, it } from "vitest";
import {
  E12_OHMS,
  ledResistorDesign,
  powerBudgetCheck,
  rcSizingForTimeConstant,
  sensorInterfaceDesign,
  worstCaseDividerBounds,
} from "./design-project";
import { solveDC, type Element } from "./solver";

function solveOrThrow(elements: Element[]) {
  const solved = solveDC({ ground: "gnd", elements });
  expect(solved.ok).toBe(true);
  if (!solved.ok) throw new Error(solved.error);
  return solved;
}

describe("E12_OHMS", () => {
  it("contains the strictly increasing standard E12 series from 10 ohm to 10 kohm", () => {
    expect(E12_OHMS).toHaveLength(37);
    expect(E12_OHMS[0]).toBe(10);
    expect(E12_OHMS[E12_OHMS.length - 1]).toBe(10000);
    for (let i = 1; i < E12_OHMS.length; i++) {
      expect(E12_OHMS[i]!).toBeGreaterThan(E12_OHMS[i - 1]!);
    }
  });
});

describe("powerBudgetCheck", () => {
  it("computes total current, power, allowable power, margin, and budget status", () => {
    const ok = powerBudgetCheck(5, [120, 250, 30], 3.0, 20);
    expect(ok.totalCurrentA).toBeCloseTo(0.4, 12);
    expect(ok.totalPowerW).toBeCloseTo(2.0, 12);
    expect(ok.allowableW).toBeCloseTo(2.4, 12);
    expect(ok.marginW).toBeCloseTo(0.4, 12);
    expect(ok.withinBudget).toBe(true);

    // Same loads with tighter derating fail budget
    const over = powerBudgetCheck(5, [120, 250, 30], 3.0, 40);
    expect(over.allowableW).toBeCloseTo(1.8, 12);
    expect(over.marginW).toBeCloseTo(-0.2, 12);
    expect(over.withinBudget).toBe(false);
  });

  it("handles default deratePct = 0, empty/zero loads, and floating-point boundary tolerance", () => {
    const empty = powerBudgetCheck(3.3, [], 1.5);
    expect(empty).toEqual({
      totalCurrentA: 0,
      totalPowerW: 0,
      allowableW: 1.5,
      marginW: 1.5,
      withinBudget: true,
    });

    const withZero = powerBudgetCheck(12, [0, 250, 0], 3);
    expect(withZero.totalCurrentA).toBeCloseTo(0.25, 12);
    expect(withZero.totalPowerW).toBeCloseTo(3, 12);
    expect(withZero.marginW).toBeCloseTo(0, 12);
    expect(withZero.withinBudget).toBe(true);

    // Margin of -5e-13 is within -1e-12 epsilon; -2e-12 is out of budget
    const tinyFloatOvershoot = powerBudgetCheck(1, [1000], 1 - 5e-13);
    expect(tinyFloatOvershoot.marginW).toBeCloseTo(-5e-13, 15);
    expect(tinyFloatOvershoot.withinBudget).toBe(true);

    const realOvershoot = powerBudgetCheck(1, [1000], 1 - 2e-12);
    expect(realOvershoot.withinBudget).toBe(false);
  });

  it("throws clean Errors for invalid rails, loads, railMaxW, or derating", () => {
    expect(() => powerBudgetCheck(0, [100], 5)).toThrow();
    expect(() => powerBudgetCheck(-5, [100], 5)).toThrow();
    expect(() => powerBudgetCheck(5, [-10], 5)).toThrow();
    expect(() => powerBudgetCheck(5, [100, Number.NaN], 5)).toThrow();
    expect(() => powerBudgetCheck(5, [100], 0)).toThrow();
    expect(() => powerBudgetCheck(5, [100], -2)).toThrow();
    expect(() => powerBudgetCheck(5, [100], 5, -1)).toThrow();
    expect(() => powerBudgetCheck(5, [100], 5, 100)).toThrow();
    expect(() => powerBudgetCheck(5, [100], 5, 120)).toThrow();
    expect(() => powerBudgetCheck(Number.POSITIVE_INFINITY, [100], 5)).toThrow();
  });
});

describe("ledResistorDesign", () => {
  it("selects smallest E12 resistor >= exactOhm - 1e-12 and falls back to largest", () => {
    // 5 V supply, 2 V LED, 15 mA => 200 ohm exact => 220 ohm E12
    const roundedUp = ledResistorDesign(5, 2, 0.015);
    expect(roundedUp.exactOhm).toBeCloseTo(200, 12);
    expect(roundedUp.chosenOhm).toBe(220);
    expect(roundedUp.actualCurrentA).toBeCloseTo(3 / 220, 12);
    expect(roundedUp.resistorPowerW).toBeCloseTo((3 / 220) ** 2 * 220, 12);
    expect(roundedUp.minWattageRatingW).toBe(0.125);

    // IEEE-754 floating-point exact hit: (5.3 - 2.0) / 0.01 = 330.00000000000006
    const fpExact = ledResistorDesign(5.3, 2.0, 0.01);
    expect(fpExact.chosenOhm).toBe(330);

    // Exceeding max E12 value falls back to 10000 ohm
    const fallbackMax = ledResistorDesign(12, 2, 0.0005);
    expect(fallbackMax.exactOhm).toBeCloseTo(20000, 12);
    expect(fallbackMax.chosenOhm).toBe(10000);
    expect(fallbackMax.actualCurrentA).toBeCloseTo(10 / 10000, 12);
    expect(fallbackMax.minWattageRatingW).toBe(0.125);
  });

  it("sorts custom seriesOhm arrays and enforces 2x thermal derating wattage tiers", () => {
    const unsorted = [470, 100, 220, 330];
    const custom = ledResistorDesign(5, 2, 0.012, unsorted);
    expect(custom.exactOhm).toBeCloseTo(250, 12);
    expect(custom.chosenOhm).toBe(330);

    // Exercise every standard wattage tier [0.125, 0.25, 0.5, 1, 2, 5] via custom series
    // P = V^2 / R => 2*P compared against ratings
    // Vdrop = 3 V:
    // R = 72 => P = 0.125 W => 2*P = 0.25 W => 0.25 W rating
    expect(ledResistorDesign(5, 2, 3 / 72, [72]).minWattageRatingW).toBe(0.25);
    // R = 36 => P = 0.25 W => 2*P = 0.5 W => 0.5 W rating
    expect(ledResistorDesign(5, 2, 3 / 36, [36]).minWattageRatingW).toBe(0.5);
    // R = 18 => P = 0.5 W => 2*P = 1 W => 1 W rating
    expect(ledResistorDesign(5, 2, 3 / 18, [18]).minWattageRatingW).toBe(1);
    // R = 10 => P = 0.9 W => 2*P = 1.8 W => 2 W rating
    expect(ledResistorDesign(5, 2, 0.3).minWattageRatingW).toBe(2);
    // Vdrop = 4.5 V, R = 10 => P = 2.025 W => 2*P = 4.05 W => 5 W rating
    expect(ledResistorDesign(6.5, 2, 0.45).minWattageRatingW).toBe(5);
  });

  it("cross-checks chosen resistor current and power independently with solveDC", () => {
    const cases = [
      { vsV: 5, vfV: 2.0, targetCurrentA: 0.02 },
      { vsV: 3.3, vfV: 1.8, targetCurrentA: 0.01 },
      { vsV: 12, vfV: 3.2, targetCurrentA: 0.025 },
      { vsV: 9, vfV: 2.1, targetCurrentA: 0.005 },
    ];

    for (const c of cases) {
      const res = ledResistorDesign(c.vsV, c.vfV, c.targetCurrentA);

      // Single-source Vdrop = vsV - vfV across chosenOhm
      const dropSolved = solveOrThrow([
        { id: "vdrop", kind: "V", plus: "top", minus: "gnd", volts: c.vsV - c.vfV },
        { id: "rled", kind: "R", a: "top", b: "gnd", ohms: res.chosenOhm },
      ]);
      expect(dropSolved.currents.rled).toBeCloseTo(res.actualCurrentA, 9);
      const dropPower = dropSolved.nodes.top! * dropSolved.currents.rled!;
      expect(dropPower).toBeCloseTo(res.resistorPowerW, 9);

      // Two-source physical loop: vsV -> chosenOhm -> anode (vfV to gnd)
      const fullSolved = solveOrThrow([
        { id: "vs", kind: "V", plus: "vcc", minus: "gnd", volts: c.vsV },
        { id: "rled", kind: "R", a: "vcc", b: "anode", ohms: res.chosenOhm },
        { id: "vled", kind: "V", plus: "anode", minus: "gnd", volts: c.vfV },
      ]);
      expect(fullSolved.currents.rled).toBeCloseTo(res.actualCurrentA, 9);
      const resVoltage = fullSolved.nodes.vcc! - fullSolved.nodes.anode!;
      expect(resVoltage * fullSolved.currents.rled!).toBeCloseTo(res.resistorPowerW, 9);
    }
  });

  it("throws clean Errors for invalid voltages, currents, series, or excessive dissipation", () => {
    expect(() => ledResistorDesign(0, 0, 0.01)).toThrow();
    expect(() => ledResistorDesign(3.3, 3.3, 0.01)).toThrow();
    expect(() => ledResistorDesign(3.3, 3.6, 0.01)).toThrow();
    expect(() => ledResistorDesign(5, -1, 0.01)).toThrow();
    expect(() => ledResistorDesign(5, 2, 0)).toThrow();
    expect(() => ledResistorDesign(5, 2, -0.02)).toThrow();
    expect(() => ledResistorDesign(5, 2, 0.02, [])).toThrow();
    expect(() => ledResistorDesign(5, 2, 0.02, [100, 0])).toThrow();
    expect(() => ledResistorDesign(5, 2, 0.02, [100, -50])).toThrow();
    expect(() => ledResistorDesign(Number.NaN, 2, 0.02)).toThrow();
    // 2 * P = 2 * 100/10 = 20 W > 5 W max rating
    expect(() => ledResistorDesign(12, 2, 1.0)).toThrow();
  });
});

describe("rcSizingForTimeConstant", () => {
  it("computes exact capacitance, worst-case capacitance bounds, and cutoff frequencies", () => {
    const nominalOnly = rcSizingForTimeConstant(0.001, 1000);
    expect(nominalOnly.cExactF).toBeCloseTo(1e-6, 15);
    expect(nominalOnly.cWorstMinF).toBeCloseTo(1e-6, 15);
    expect(nominalOnly.cWorstMaxF).toBeCloseTo(1e-6, 15);
    expect(nominalOnly.fCutoffHz).toBeCloseTo(1 / (2 * Math.PI * 0.001), 9);
    expect(nominalOnly.worstCaseFcHz).toBeCloseTo(nominalOnly.fCutoffHz, 9);

    const withTol = rcSizingForTimeConstant(0.0047, 4700, 0.1);
    expect(withTol.cExactF).toBeCloseTo(1e-6, 15);
    expect(withTol.cWorstMinF).toBeCloseTo(0.9e-6, 15);
    expect(withTol.cWorstMaxF).toBeCloseTo(1.1e-6, 15);
    expect(withTol.fCutoffHz).toBeCloseTo(1 / (2 * Math.PI * 0.0047), 9);
    expect(withTol.worstCaseFcHz).toBeCloseTo(
      1 / (2 * Math.PI * (4700 * 1.1) * 1.1e-6),
      9,
    );
    expect(withTol.worstCaseFcHz).toBeLessThan(withTol.fCutoffHz);
  });

  it("throws clean Errors for non-positive tau/R or out-of-range tolerance", () => {
    expect(() => rcSizingForTimeConstant(0, 1000)).toThrow();
    expect(() => rcSizingForTimeConstant(-0.01, 1000)).toThrow();
    expect(() => rcSizingForTimeConstant(0.01, 0)).toThrow();
    expect(() => rcSizingForTimeConstant(0.01, -100)).toThrow();
    expect(() => rcSizingForTimeConstant(0.01, 1000, -0.05)).toThrow();
    expect(() => rcSizingForTimeConstant(0.01, 1000, 1)).toThrow();
    expect(() => rcSizingForTimeConstant(0.01, 1000, 1.2)).toThrow();
    expect(() => rcSizingForTimeConstant(Number.NaN, 1000)).toThrow();
  });
});

describe("worstCaseDividerBounds", () => {
  it("computes nominal, tolerance corner voltages, and max supply current", () => {
    const res = worstCaseDividerBounds(10, 3000, 2000, 0.05);
    expect(res.vNominalV).toBeCloseTo(4.0, 12);
    expect(res.vMinV).toBeCloseTo((10 * (2000 * 0.95)) / (3000 * 1.05 + 2000 * 0.95), 12);
    expect(res.vMaxV).toBeCloseTo((10 * (2000 * 1.05)) / (3000 * 0.95 + 2000 * 1.05), 12);
    expect(res.vMinV).toBeLessThan(res.vNominalV);
    expect(res.vMaxV).toBeGreaterThan(res.vNominalV);
    expect(res.maxCurrentA).toBeCloseTo(10 / (5000 * 0.95), 12);

    const exact = worstCaseDividerBounds(5, 1000, 1000, 0);
    expect(exact).toEqual({
      vNominalV: 2.5,
      vMinV: 2.5,
      vMaxV: 2.5,
      maxCurrentA: 0.0025,
    });

    const zeroVin = worstCaseDividerBounds(0, 1000, 2000, 0.05);
    expect(zeroVin).toEqual({
      vNominalV: 0,
      vMinV: 0,
      vMaxV: 0,
      maxCurrentA: 0,
    });
  });

  it("cross-checks nominal, min corner, max corner, and max current with solveDC", () => {
    const cases = [
      { vsV: 12, rTopOhm: 10000, rBotOhm: 4700, tolFraction: 0.05 },
      { vsV: 24, rTopOhm: 6800, rBotOhm: 1200, tolFraction: 0.01 },
      { vsV: 5, rTopOhm: 2200, rBotOhm: 3300, tolFraction: 0.1 },
    ];

    for (const c of cases) {
      const got = worstCaseDividerBounds(c.vsV, c.rTopOhm, c.rBotOhm, c.tolFraction);

      const solveDivider = (rTop: number, rBot: number) =>
        solveOrThrow([
          { id: "vs", kind: "V", plus: "vin", minus: "gnd", volts: c.vsV },
          { id: "rTop", kind: "R", a: "vin", b: "vout", ohms: rTop },
          { id: "rBot", kind: "R", a: "vout", b: "gnd", ohms: rBot },
        ]);

      const nom = solveDivider(c.rTopOhm, c.rBotOhm);
      const minCorner = solveDivider(
        c.rTopOhm * (1 + c.tolFraction),
        c.rBotOhm * (1 - c.tolFraction),
      );
      const maxCorner = solveDivider(
        c.rTopOhm * (1 - c.tolFraction),
        c.rBotOhm * (1 + c.tolFraction),
      );
      const maxCurrentCorner = solveDivider(
        c.rTopOhm * (1 - c.tolFraction),
        c.rBotOhm * (1 - c.tolFraction),
      );

      expect(got.vNominalV).toBeCloseTo(nom.nodes.vout!, 9);
      expect(got.vMinV).toBeCloseTo(minCorner.nodes.vout!, 9);
      expect(got.vMaxV).toBeCloseTo(maxCorner.nodes.vout!, 9);
      expect(got.maxCurrentA).toBeCloseTo(maxCurrentCorner.currents.rTop!, 9);
    }
  });

  it("throws clean Errors for negative voltage, non-positive resistors, or bad tolerance", () => {
    expect(() => worstCaseDividerBounds(-5, 1000, 1000, 0.05)).toThrow();
    expect(() => worstCaseDividerBounds(5, 0, 1000, 0.05)).toThrow();
    expect(() => worstCaseDividerBounds(5, 1000, -100, 0.05)).toThrow();
    expect(() => worstCaseDividerBounds(5, 1000, 1000, -0.01)).toThrow();
    expect(() => worstCaseDividerBounds(5, 1000, 1000, 1)).toThrow();
    expect(() => worstCaseDividerBounds(Number.NaN, 1000, 1000, 0.05)).toThrow();
  });
});

describe("sensorInterfaceDesign", () => {
  it("sizes rBotMaxOhm so worst-case high output hits vAdcMaxV and computes RC filter metrics", () => {
    const zeroTol = sensorInterfaceDesign(12, 3, 3000, 1e-6, 0);
    expect(zeroTol.rBotMaxOhm).toBeCloseTo(1000, 12);
    expect(zeroTol.vNominalOutV).toBeCloseTo(3, 12);
    expect(zeroTol.vWorstMaxV).toBeCloseTo(3, 12);
    // R_th = 3000 || 1000 = 750 ohm => tau = 0.75 ms
    expect(zeroTol.tauS).toBeCloseTo(0.00075, 12);
    expect(zeroTol.fcHz).toBeCloseTo(1 / (2 * Math.PI * 0.00075), 9);

    const tol5 = sensorInterfaceDesign(10, 3.3, 10000, 100e-9, 0.05);
    expect(tol5.vWorstMaxV).toBeCloseTo(3.3, 12);
    expect(tol5.vNominalOutV).toBeLessThan(3.3);
    expect(tol5.rBotMaxOhm).toBeLessThan((0.33 / 0.67) * 10000);
    const expectedRth = (10000 * tol5.rBotMaxOhm) / (10000 + tol5.rBotMaxOhm);
    expect(tol5.tauS).toBeCloseTo(expectedRth * 100e-9, 15);
    expect(tol5.fcHz).toBeCloseTo(1 / (2 * Math.PI * tol5.tauS), 9);
  });

  it("cross-checks nominal voltage, worst-case max voltage, and R_th independently with solveDC", () => {
    const cases = [
      { vSensorMaxV: 10, vAdcMaxV: 3.3, rTopOhm: 10000, cFilterF: 100e-9, tolFraction: 0.05 },
      { vSensorMaxV: 24, vAdcMaxV: 5.0, rTopOhm: 22000, cFilterF: 47e-9, tolFraction: 0.01 },
      { vSensorMaxV: 5, vAdcMaxV: 1.8, rTopOhm: 4700, cFilterF: 220e-9, tolFraction: 0.1 },
    ];

    for (const c of cases) {
      const got = sensorInterfaceDesign(
        c.vSensorMaxV,
        c.vAdcMaxV,
        c.rTopOhm,
        c.cFilterF,
        c.tolFraction,
      );

      const nom = solveOrThrow([
        { id: "vs", kind: "V", plus: "sensor", minus: "gnd", volts: c.vSensorMaxV },
        { id: "rTop", kind: "R", a: "sensor", b: "adc", ohms: c.rTopOhm },
        { id: "rBot", kind: "R", a: "adc", b: "gnd", ohms: got.rBotMaxOhm },
        { id: "cFilt", kind: "C", a: "adc", b: "gnd", farads: c.cFilterF },
      ]);
      expect(nom.nodes.adc).toBeCloseTo(got.vNominalOutV, 9);

      const worstMax = solveOrThrow([
        { id: "vs", kind: "V", plus: "sensor", minus: "gnd", volts: c.vSensorMaxV },
        { id: "rTop", kind: "R", a: "sensor", b: "adc", ohms: c.rTopOhm * (1 - c.tolFraction) },
        { id: "rBot", kind: "R", a: "adc", b: "gnd", ohms: got.rBotMaxOhm * (1 + c.tolFraction) },
      ]);
      expect(worstMax.nodes.adc).toBeCloseTo(got.vWorstMaxV, 9);
      expect(worstMax.nodes.adc!).toBeCloseTo(c.vAdcMaxV, 9);
      expect(worstMax.nodes.adc!).toBeLessThanOrEqual(c.vAdcMaxV + 1e-12);

      // Verify R_th driving C_filter by zeroing sensor voltage and injecting 1 A at adc
      const rThCheck = solveOrThrow([
        { id: "vs", kind: "V", plus: "sensor", minus: "gnd", volts: 0 },
        { id: "rTop", kind: "R", a: "sensor", b: "adc", ohms: c.rTopOhm },
        { id: "rBot", kind: "R", a: "adc", b: "gnd", ohms: got.rBotMaxOhm },
        { id: "itest", kind: "I", from: "gnd", to: "adc", amps: 1 },
      ]);
      expect(rThCheck.nodes.adc! * c.cFilterF).toBeCloseTo(got.tauS, 12);
    }
  });

  it("throws clean Errors for invalid sensor/ADC ranges, components, or tolerances", () => {
    expect(() => sensorInterfaceDesign(0, 3.3, 10000, 1e-7, 0.05)).toThrow();
    expect(() => sensorInterfaceDesign(10, 0, 10000, 1e-7, 0.05)).toThrow();
    expect(() => sensorInterfaceDesign(5, 5, 10000, 1e-7, 0.05)).toThrow();
    expect(() => sensorInterfaceDesign(5, 6, 10000, 1e-7, 0.05)).toThrow();
    expect(() => sensorInterfaceDesign(10, 3.3, 0, 1e-7, 0.05)).toThrow();
    expect(() => sensorInterfaceDesign(10, 3.3, 10000, 0, 0.05)).toThrow();
    expect(() => sensorInterfaceDesign(10, 3.3, 10000, -1e-7, 0.05)).toThrow();
    expect(() => sensorInterfaceDesign(10, 3.3, 10000, 1e-7, -0.05)).toThrow();
    expect(() => sensorInterfaceDesign(10, 3.3, 10000, 1e-7, 1)).toThrow();
    expect(() => sensorInterfaceDesign(Number.NaN, 3.3, 10000, 1e-7, 0.05)).toThrow();
  });
});
