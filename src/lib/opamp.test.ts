import { describe, expect, it } from "vitest";
import {
  cascadedGain,
  clampToRails,
  differenceOutput,
  invertingGain,
  invertingOutput,
  nonInvertingGain,
  nonInvertingOutput,
  summingOutput,
} from "./opamp";

describe("inverting amplifier", () => {
  it("computes gain -rF / rIn and output voltage across polarities", () => {
    expect(invertingGain(1_000, 10_000)).toBeCloseTo(-10, 12);
    expect(invertingGain(10_000, 47_000)).toBeCloseTo(-4.7, 12);
    expect(invertingGain(2_200, 2_200)).toBeCloseTo(-1, 12);

    expect(invertingOutput(0.5, 1_000, 10_000)).toBeCloseTo(-5, 12);
    expect(invertingOutput(-1.2, 2_000, 5_000)).toBeCloseTo(3, 12);
    expect(Object.is(invertingOutput(0, 1_000, 10_000), 0)).toBe(true);
    expect(Object.is(invertingGain(1_000, 0), 0)).toBe(true);
    expect(Object.is(invertingOutput(3.3, 1_000, 0), 0)).toBe(true);
  });

  it("satisfies KCL at the inverting virtual-ground node (vIn / rIn + vOut / rF = 0)", () => {
    const cases: [number, number, number][] = [
      [2.5, 1_000, 4_700],
      [-1.8, 3_300, 10_000],
      [0.25, 470, 22_000],
    ];
    for (const [vIn, rIn, rF] of cases) {
      const vOut = invertingOutput(vIn, rIn, rF);
      const kclResidual = vIn / rIn + vOut / rF;
      expect(kclResidual).toBeCloseTo(0, 12);
    }
  });
});

describe("non-inverting amplifier", () => {
  it("computes gain 1 + rF / rG including unity-gain buffer (rF = 0)", () => {
    expect(nonInvertingGain(10_000, 0)).toBe(1);
    expect(nonInvertingGain(10_000, 30_000)).toBeCloseTo(4, 12);
    expect(nonInvertingGain(2_200, 4_400)).toBeCloseTo(3, 12);

    expect(nonInvertingOutput(2.5, 10_000, 0)).toBeCloseTo(2.5, 12);
    expect(nonInvertingOutput(1.5, 10_000, 30_000)).toBeCloseTo(6, 12);
    expect(nonInvertingOutput(-0.8, 2_000, 8_000)).toBeCloseTo(-4, 12);
    expect(Object.is(nonInvertingOutput(-0, 1_000, 2_000), 0)).toBe(true);
  });

  it("satisfies the non-inverting feedback divider KCL (vOut * rG / (rG + rF) === vIn)", () => {
    const cases: [number, number, number][] = [
      [1.2, 1_000, 0],
      [2.4, 1_000, 4_700],
      [-3.1, 4_700, 10_000],
      [0.75, 2_200, 33_000],
    ];
    for (const [vIn, rG, rF] of cases) {
      const vOut = nonInvertingOutput(vIn, rG, rF);
      const vMinus = (vOut * rG) / (rG + rF);
      expect(vMinus).toBeCloseTo(vIn, 12);
      if (rF > 0) {
        const kclAtMinus = (0 - vIn) / rG + (vOut - vIn) / rF;
        expect(kclAtMinus).toBeCloseTo(0, 12);
      }
    }
  });
});

describe("inverting summing amplifier", () => {
  it("computes weighted sum -rF * sum(v_k / r_k)", () => {
    const vOut = summingOutput(
      [
        { v: 1.5, r: 1_000 },
        { v: -0.5, r: 2_000 },
        { v: 2.0, r: 4_000 },
      ],
      10_000,
    );
    // -(10k) * (1.5/1k - 0.5/2k + 2.0/4k) = -10 * (1.5 - 0.25 + 0.5) = -17.5 V
    expect(vOut).toBeCloseTo(-17.5, 12);

    // 1-branch summing amplifier matches invertingOutput
    expect(summingOutput([{ v: 1.2, r: 2_200 }], 6_600)).toBeCloseTo(
      invertingOutput(1.2, 2_200, 6_600),
      12,
    );

    // Canceling branches and rF = 0 avoid -0
    const canceled = summingOutput(
      [
        { v: 2, r: 1_000 },
        { v: -4, r: 2_000 },
      ],
      10_000,
    );
    expect(Object.is(canceled, 0)).toBe(true);
    expect(Object.is(summingOutput([{ v: 3, r: 1_000 }], 0), 0)).toBe(true);
  });

  it("satisfies KCL at the inverting virtual-ground node (sum(v_k / r_k) + vOut / rF = 0)", () => {
    const branches = [
      { v: 3.3, r: 1_000 },
      { v: 1.8, r: 2_200 },
      { v: -2.4, r: 4_700 },
      { v: 0.9, r: 10_000 },
    ] as const;
    const rF = 15_000;
    const vOut = summingOutput(branches, rF);
    const inputCurrentSum = branches.reduce((acc, b) => acc + b.v / b.r, 0);
    expect(inputCurrentSum + vOut / rF).toBeCloseTo(0, 12);
  });
});

describe("balanced difference amplifier", () => {
  it("computes (rF / r1) * (v2 - v1) and satisfies KCL at both inputs", () => {
    const v1 = 1.2;
    const v2 = 2.0;
    const r1 = 10_000;
    const rF = 50_000;
    const vOut = differenceOutput(v1, v2, r1, rF);
    expect(vOut).toBeCloseTo(4.0, 12);

    // Verify KCL when R3 = r1 and R4 = rF
    const vPlus = (v2 * rF) / (r1 + rF);
    const vMinus = vPlus;
    const kclMinus = (v1 - vMinus) / r1 + (vOut - vMinus) / rF;
    expect(kclMinus).toBeCloseTo(0, 12);

    expect(differenceOutput(3.5, 1.5, 10_000, 20_000)).toBeCloseTo(-4.0, 12);
    expect(Object.is(differenceOutput(2.5, 1.0, 10_000, 0), 0)).toBe(true);
  });

  it("exhibits common-mode rejection (v1 === v2 => vOut === 0)", () => {
    for (const vCommon of [-12, -1.5, 0, 2.5, 100]) {
      const vOut = differenceOutput(vCommon, vCommon, 10_000, 47_000);
      expect(Object.is(vOut, 0)).toBe(true);
    }
  });
});

describe("clampToRails", () => {
  it("passes linear outputs unchanged and clips outputs outside [vNegRail, vPosRail]", () => {
    expect(clampToRails(6.5, -15, 15)).toEqual({ vOut: 6.5, saturated: false });
    expect(clampToRails(-15, -15, 15)).toEqual({ vOut: -15, saturated: false });
    expect(clampToRails(15, -15, 15)).toEqual({ vOut: 15, saturated: false });

    expect(clampToRails(18.2, -15, 15)).toEqual({ vOut: 15, saturated: true });
    expect(clampToRails(-22.4, -15, 15)).toEqual({ vOut: -15, saturated: true });

    // Single-supply rails [0, 5]
    expect(clampToRails(-1.2, 0, 5)).toEqual({ vOut: 0, saturated: true });
    expect(clampToRails(5.8, 0, 5)).toEqual({ vOut: 5, saturated: true });
    expect(clampToRails(3.3, 0, 5)).toEqual({ vOut: 3.3, saturated: false });
    expect(Object.is(clampToRails(-0, 0, 5).vOut, 0)).toBe(true);
  });

  it("integrates with stage outputs to detect saturation", () => {
    const linearIdeal = invertingOutput(1.0, 1_000, 10_000);
    expect(clampToRails(linearIdeal, -12, 12)).toEqual({ vOut: -10, saturated: false });

    const saturatedIdeal = invertingOutput(2.0, 1_000, 10_000);
    expect(clampToRails(saturatedIdeal, -12, 12)).toEqual({ vOut: -12, saturated: true });
  });
});

describe("cascadedGain", () => {
  it("multiplies stage gains across inverting, non-inverting, zero, and empty lists", () => {
    expect(cascadedGain([])).toBe(1);
    expect(cascadedGain([-4])).toBe(-4);
    expect(cascadedGain([-4, -2.5])).toBeCloseTo(10, 12);
    expect(
      cascadedGain([
        invertingGain(1_000, 3_000),
        nonInvertingGain(2_000, 6_000),
        nonInvertingGain(10_000, 0),
      ]),
    ).toBeCloseTo(-12, 12);
    expect(Object.is(cascadedGain([-5, 0, 4]), 0)).toBe(true);
  });
});

describe("domain and finite validation", () => {
  it("rejects invalid resistances for inverting stages", () => {
    expect(() => invertingGain(0, 10_000)).toThrow();
    expect(() => invertingGain(-100, 10_000)).toThrow();
    expect(() => invertingGain(1_000, -1)).toThrow();
    expect(() => invertingOutput(1, 0, 10_000)).toThrow();
    expect(() => invertingOutput(1, 1_000, -5)).toThrow();
  });

  it("rejects invalid resistances for non-inverting stages", () => {
    expect(() => nonInvertingGain(0, 10_000)).toThrow();
    expect(() => nonInvertingGain(-50, 10_000)).toThrow();
    expect(() => nonInvertingGain(1_000, -0.5)).toThrow();
    expect(() => nonInvertingOutput(1, 0, 10_000)).toThrow();
    expect(() => nonInvertingOutput(1, 1_000, -10)).toThrow();
  });

  it("rejects empty branches or invalid resistances for summingOutput", () => {
    expect(() => summingOutput([], 10_000)).toThrow();
    expect(() => summingOutput([{ v: 1, r: 0 }], 10_000)).toThrow();
    expect(() =>
      summingOutput(
        [
          { v: 1, r: 1_000 },
          { v: 2, r: -500 },
        ],
        10_000,
      ),
    ).toThrow();
    expect(() => summingOutput([{ v: 1, r: 1_000 }], -1)).toThrow();
  });

  it("rejects invalid resistances for differenceOutput", () => {
    expect(() => differenceOutput(1, 2, 0, 10_000)).toThrow();
    expect(() => differenceOutput(1, 2, -1_000, 10_000)).toThrow();
    expect(() => differenceOutput(1, 2, 1_000, -1)).toThrow();
  });

  it("rejects inverted or equal supply rails in clampToRails", () => {
    expect(() => clampToRails(0, 5, 5)).toThrow();
    expect(() => clampToRails(0, 12, -12)).toThrow();
    expect(() => clampToRails(0, 0, -5)).toThrow();
  });

  it("rejects NaN, Infinity, and numeric overflow across all solvers", () => {
    expect(() => invertingGain(Number.NaN, 1_000)).toThrow();
    expect(() => invertingGain(1_000, Number.POSITIVE_INFINITY)).toThrow();
    expect(() => invertingGain(1e-308, 1e308)).toThrow();
    expect(() => invertingOutput(Number.NaN, 1_000, 2_000)).toThrow();
    expect(() => invertingOutput(Number.NEGATIVE_INFINITY, 1_000, 2_000)).toThrow();
    expect(() => invertingOutput(1e308, 1, 10)).toThrow();

    expect(() => nonInvertingGain(Number.POSITIVE_INFINITY, 1_000)).toThrow();
    expect(() => nonInvertingGain(1_000, Number.NaN)).toThrow();
    expect(() => nonInvertingGain(1e-308, 1e308)).toThrow();
    expect(() => nonInvertingOutput(Number.NaN, 1_000, 2_000)).toThrow();
    expect(() => nonInvertingOutput(1e308, 1, 10)).toThrow();

    expect(() => summingOutput([{ v: Number.NaN, r: 1_000 }], 1_000)).toThrow();
    expect(() => summingOutput([{ v: 1, r: Number.POSITIVE_INFINITY }], 1_000)).toThrow();
    expect(() => summingOutput([{ v: 1, r: 1_000 }], Number.NaN)).toThrow();
    expect(() => summingOutput([{ v: 1e308, r: 1e-10 }], 1_000)).toThrow();

    expect(() => differenceOutput(Number.NaN, 1, 1_000, 2_000)).toThrow();
    expect(() => differenceOutput(1, Number.POSITIVE_INFINITY, 1_000, 2_000)).toThrow();
    expect(() => differenceOutput(1, 2, Number.POSITIVE_INFINITY, 2_000)).toThrow();
    expect(() => differenceOutput(-1e308, 1e308, 1_000, 2_000)).toThrow();

    expect(() => clampToRails(Number.NaN, -15, 15)).toThrow();
    expect(() => clampToRails(0, Number.NEGATIVE_INFINITY, 15)).toThrow();
    expect(() => clampToRails(0, -15, Number.POSITIVE_INFINITY)).toThrow();

    expect(() => cascadedGain([Number.NaN])).toThrow();
    expect(() => cascadedGain([2, Number.POSITIVE_INFINITY])).toThrow();
    expect(() => cascadedGain([1e200, 1e200])).toThrow();
  });
});
