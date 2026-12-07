import { describe, expect, it } from "vitest";
import {
  currentDivider,
  kclRemainder,
  kvlUnknownDrop,
  loadedDivider,
  nodeVoltage,
  parallelResistance,
  voltageDivider,
} from "./kirchhoff";

describe("Kirchhoff helpers", () => {
  it("balances a junction and rejects a hoarded milliamp", () => {
    expect(kclRemainder([0.02, 0.015], [0.01])).toBeCloseTo(0.025, 9);
    expect(kclRemainder([0.02, 0.015], [0.01, 0.025])).toBeCloseTo(0, 9);
  });

  it("walks a loop: rises minus known drops", () => {
    expect(kvlUnknownDrop([12], [5])).toBeCloseTo(7, 9);
    expect(kvlUnknownDrop([12], [3, 4])).toBeCloseTo(5, 9);
    expect(kvlUnknownDrop([9], [9])).toBeCloseTo(0, 9);
  });

  it("derives the voltage divider, including a load on the tap", () => {
    expect(voltageDivider(12, 2000, 1000)).toBeCloseTo(4, 9);
    expect(voltageDivider(9, 2000, 2000)).toBeCloseTo(4.5, 9);
    expect(loadedDivider(9, 2000, 2000, 2000)).toBeCloseTo(3, 9);
    expect(loadedDivider(9, 2000, 2000, 2000)).toBeLessThan(voltageDivider(9, 2000, 2000));
  });

  it("splits current by the other resistor, and keeps the equivalent smaller than either branch", () => {
    expect(currentDivider(0.018, 1000, 2000)).toBeCloseTo(0.012, 9);
    expect(currentDivider(0.018, 2000, 1000)).toBeCloseTo(0.006, 9);
    const eq = parallelResistance([1000, 2000]);
    expect(eq).toBeCloseTo(2000 / 3, 6);
    expect(eq).toBeLessThan(1000);
  });

  it("solves one node from KCL", () => {
    expect(nodeVoltage(12, 10, [30, 60, 60])).toBeCloseTo(7.2, 9);
    expect(nodeVoltage(12, 10, [30, 60])).toBeCloseTo(8, 9);
    const strip = nodeVoltage(12, 10, [30, 60, 60]);
    const cord = (12 - strip) / 10;
    expect(cord).toBeCloseTo(0.48, 9);
    expect(strip / 30 + strip / 60 + strip / 60).toBeCloseTo(cord, 9);
  });
});
