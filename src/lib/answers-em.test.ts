import { describe, expect, it } from "vitest";
import { gradeAnswer, parseQuantity } from "./answers";

describe("field-chapter units", () => {
  it("reads newtons, tesla, webers, and newtons per coulomb", () => {
    const cases: [string, number, string][] = [
      ["0.4 mN", 0.0004, "N"],
      ["900 mN", 0.9, "N"],
      ["2 N", 2, "N"],
      ["2 newton", 2, "N"],
      ["50 uT", 50e-6, "T"],
      ["50 µT", 50e-6, "T"],
      ["2.5 mT", 0.0025, "T"],
      ["2 T", 2, "T"],
      ["8 mWb", 0.008, "Wb"],
      ["0.01 Wb", 0.01, "Wb"],
      ["200 kN/C", 200000, "NC"],
      ["200 kV/m", 200000, "NC"],
      ["45000 N/C", 45000, "NC"],
    ];
    for (const [sample, si, unit] of cases) {
      const parsed = parseQuantity(sample);
      expect("error" in parsed, sample).toBe(false);
      if (!("error" in parsed)) {
        expect(parsed.si, sample).toBeCloseTo(si, 6);
        expect(parsed.unit, sample).toBe(unit);
      }
      expect(gradeAnswer(sample, si, { unit }).status, sample).toBe("correct");
    }
  });

  it("keeps a bare nano prefix from becoming newtons", () => {
    const parsed = parseQuantity("5n");
    expect("error" in parsed).toBe(false);
    if (!("error" in parsed)) {
      expect(parsed.si).toBeCloseTo(5e-9);
      expect(parsed.unit).toBeNull();
    }
    expect(gradeAnswer("8 milliweber", 0.008, { unit: "Wb" }).status).toBe("correct");
    expect(gradeAnswer("8 milliwebers", 0.008, { unit: "Wb" }).status).toBe("correct");
    expect(gradeAnswer("9 V", 9, { unit: "V" }).status).toBe("correct");
    expect(gradeAnswer("4.7 kΩ", 4700, { unit: "Ω" }).status).toBe("correct");
  });
});
