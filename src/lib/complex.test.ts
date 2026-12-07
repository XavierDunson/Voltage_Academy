import { describe, expect, it } from "vitest";
import { argument, complex, fromPolar, magnitude, nthRoots, power } from "./complex";
import { angularDistance, cartesianToPolar, matchSpecialAngle, normalizeAngle, polarToCartesian } from "./trig";

describe("unit circle and polar helpers", () => {
  it("normalizes angles and round-trips polar coordinates", () => {
    expect(normalizeAngle(-Math.PI / 2)).toBeCloseTo((3 * Math.PI) / 2);
    expect(angularDistance((359 * Math.PI) / 180, Math.PI / 180)).toBeLessThan((2.1 * Math.PI) / 180);
    const { x, y } = polarToCartesian(2.5, Math.PI / 3);
    const back = cartesianToPolar(x, y);
    expect(back.r).toBeCloseTo(2.5);
    expect(back.theta).toBeCloseTo(Math.PI / 3);
  });

  it("snaps to 30° inside a 3.5° window", () => {
    const matched = matchSpecialAngle((31.2 * Math.PI) / 180);
    expect(matched?.deg).toBe(30);
    expect(matched?.radLabel).toBe("π/6");
    expect(matched?.cos).toBe("√3/2");
  });
});

describe("De Moivre", () => {
  it("round-trips polar form", () => {
    const z = fromPolar(2, Math.PI / 4);
    expect(magnitude(z)).toBeCloseTo(2);
    expect(argument(z)).toBeCloseTo(Math.PI / 4);
  });

  it("computes (1 + i)^4 = −4", () => {
    const p = power(complex(1, 1), 4);
    expect(p.re).toBeCloseTo(-4);
    expect(p.im).toBeCloseTo(0);
  });

  it("finds the three cube roots of 8", () => {
    const roots = nthRoots(complex(8, 0), 3);
    expect(roots).toHaveLength(3);
    expect(roots[0]!.value.re).toBeCloseTo(2);
    expect(roots[1]!.theta).toBeCloseTo((2 * Math.PI) / 3);
    expect(roots[2]!.theta).toBeCloseTo((4 * Math.PI) / 3);
    expect(roots[1]!.value.im).toBeCloseTo(Math.sqrt(3));
  });
});
