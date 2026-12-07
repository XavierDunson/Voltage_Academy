import { describe, expect, it } from "vitest";
import { gradeAnswer, parseQuantity, within } from "./answers";

describe("parseQuantity", () => {
  it("accepts equivalent current forms", () => {
    for (const sample of ["0.5 A", "0.5A", ".5 A", "500 mA", "500ma", "500 mA", "1/2 A", "5e-1 A", "5E-1A"]) {
      const parsed = parseQuantity(sample);
      expect("error" in parsed, sample).toBe(false);
      if (!("error" in parsed)) expect(parsed.si, sample).toBeCloseTo(0.5);
    }
  });

  it("accepts ohms, scientific notation, and words", () => {
    const cases: [string, number][] = [
      ["4.7 kΩ", 4700],
      ["4.7k", 4700],
      ["4700 ohm", 4700],
      ["4.7e3", 4700],
      ["1 MΩ", 1e6],
      ["2.2 megohm", 2.2e6],
      ["10 mV", 0.01],
      ["220 Ω", 220],
      ["100 uF", 100e-6],
      ["100µF", 100e-6],
    ];
    for (const [sample, si] of cases) {
      const parsed = parseQuantity(sample);
      expect("error" in parsed, sample).toBe(false);
      if (!("error" in parsed)) expect(parsed.si, sample).toBeCloseTo(si, 6);
    }
  });
});

describe("gradeAnswer", () => {
  it("accepts a bare number in the expected unit and rejects a different unit", () => {
    expect(gradeAnswer("0.5", 0.5, { unit: "A" }).status).toBe("correct");
    expect(gradeAnswer("500 mA", 0.5, { unit: "A" }).status).toBe("correct");
    expect(gradeAnswer("500", 0.5, { unit: "A" }).status).toBe("wrong");
    const volts = gradeAnswer("0.5 V", 0.5, { unit: "A" });
    expect(volts.status).toBe("unit");
  });

  it("uses tolerance and names a likely prefix mistake", () => {
    expect(gradeAnswer("0.502 A", 0.5, { unit: "A" }).status).toBe("correct");
    expect(gradeAnswer("0.6 A", 0.5, { unit: "A" }).status).toBe("wrong");
    const off = gradeAnswer("500 A", 0.5, { unit: "A" });
    expect(off.status).toBe("wrong");
    if (off.status === "wrong") expect(off.message).toMatch(/1000/);
  });

  it("prefers a specific mistake explanation", () => {
    const graded = gradeAnswer("0.02", 0.04, { unit: "A" }, [
      { value: 0.02, message: "That looks like you used only one of the two series resistors." },
    ]);
    expect(graded.status).toBe("wrong");
    if (graded.status === "wrong") expect(graded.message).toMatch(/series/);
  });

  it("grades exact trig-style expressions and degrees", () => {
    expect(gradeAnswer("√2/2", Math.SQRT1_2, { unit: "" }).status).toBe("correct");
    expect(gradeAnswer("30 deg", 30, { unit: "deg" }).status).toBe("correct");
    expect(gradeAnswer("30.4°", 30, { unit: "deg" }).status).toBe("correct");
    expect(gradeAnswer("33°", 30, { unit: "deg" }).status).toBe("wrong");
  });

  it("within handles zeros", () => {
    expect(within(0, 0)).toBe(true);
    expect(within(1e-6, 0)).toBe(false);
  });
});
