import { describe, expect, it } from "vitest";
import { evalMath, evalWithVars } from "./expr";

describe("evalMath", () => {
  it("respects precedence, roots, pi, and implicit multiplication", () => {
    expect(evalMath("2 + 3 * 4")).toBeCloseTo(14);
    expect(evalMath("√4 + 3")).toBeCloseTo(5);
    expect(evalMath("√2/2")).toBeCloseTo(Math.SQRT1_2);
    expect(evalMath("π / 6")).toBeCloseTo(Math.PI / 6);
    expect(evalMath("2π")).toBeCloseTo(2 * Math.PI);
    expect(evalMath("3√3")).toBeCloseTo(3 * Math.sqrt(3));
    expect(evalMath("sin(π/2)")).toBeCloseTo(1);
    expect(evalMath("1/2")).toBeCloseTo(0.5);
    expect(evalMath("5e-1")).toBeCloseTo(0.5);
  });

  it("evaluates polar expressions and lesson formulas", () => {
    expect(evalMath("2 * cos(3θ)", { name: "theta", value: Math.PI / 6 })).toBeCloseTo(0);
    expect(evalMath("1 + sin(t)", { name: "t", value: Math.PI / 2 })).toBeCloseTo(2);
    expect(evalWithVars("V / R", { V: 9, R: 1500 })).toBeCloseTo(0.006);
    expect(evalWithVars("kohm * 1000", { kohm: 4.7 })).toBeCloseTo(4700);
  });
});
