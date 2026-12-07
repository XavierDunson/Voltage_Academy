import { describe, expect, it } from "vitest";
import { buildAndSolve, part, type Wire } from "./bench";

describe("workbench circuits", () => {
  it("reads Ohm's law on a single loop", () => {
    const parts = [part({ id: "b", kind: "battery", value: 12 }), part({ id: "r", kind: "resistor", value: 470 })];
    const wires: Wire[] = [
      { id: "w1", a: "b:a", b: "r:a" },
      { id: "w2", a: "r:b", b: "b:b" },
    ];
    const solved = buildAndSolve(parts, wires);
    expect(solved.ok).toBe(true);
    if (!solved.ok) return;
    const resistor = solved.parts.find((p) => p.id === "r")!;
    expect(resistor.current).toBeCloseTo(12 / 470, 4);
    expect(resistor.voltage).toBeCloseTo(12, 3);
    expect(resistor.power).toBeCloseTo((12 / 470) ** 2 * 470, 3);
  });

  it("series-parallel voltages match the hand solution", () => {
    const parts = [
      part({ id: "bat", kind: "battery", value: 12 }),
      part({ id: "r1", kind: "resistor", value: 100 }),
      part({ id: "r2", kind: "resistor", value: 200 }),
      part({ id: "r3", kind: "resistor", value: 200 }),
    ];
    const wires: Wire[] = [
      { id: "1", a: "bat:a", b: "r1:a" },
      { id: "2", a: "r1:b", b: "r2:a" },
      { id: "3", a: "r1:b", b: "r3:a" },
      { id: "4", a: "r2:b", b: "bat:b" },
      { id: "5", a: "r3:b", b: "bat:b" },
    ];
    const solved = buildAndSolve(parts, wires);
    expect(solved.ok).toBe(true);
    if (!solved.ok) return;
    expect(solved.parts.find((p) => p.id === "r1")!.current).toBeCloseTo(0.06, 4);
    expect(solved.parts.find((p) => p.id === "r2")!.voltage).toBeCloseTo(6, 3);
    expect(solved.parts.find((p) => p.id === "r3")!.current).toBeCloseTo(0.03, 4);
  });

  it("drops about 2 V across a forward LED and blocks a reversed one", () => {
    const forward = buildAndSolve(
      [
        part({ id: "b", kind: "battery", value: 9 }),
        part({ id: "r", kind: "resistor", value: 220 }),
        part({ id: "d", kind: "led", value: 0, vf: 2 }),
      ],
      [
        { id: "1", a: "b:a", b: "r:a" },
        { id: "2", a: "r:b", b: "d:a" },
        { id: "3", a: "d:b", b: "b:b" },
      ],
    );
    expect(forward.ok).toBe(true);
    if (!forward.ok) return;
    const led = forward.parts.find((p) => p.id === "d")!;
    expect(led.current).toBeCloseTo((9 - 2) / (220 + 15), 3);
    expect(led.voltage).toBeGreaterThan(2);

    const reversed = buildAndSolve(
      [
        part({ id: "b", kind: "battery", value: 9 }),
        part({ id: "r", kind: "resistor", value: 220 }),
        part({ id: "d", kind: "led", value: 0, vf: 2 }),
      ],
      [
        { id: "1", a: "b:a", b: "d:b" },
        { id: "2", a: "d:a", b: "r:a" },
        { id: "3", a: "r:b", b: "b:b" },
      ],
    );
    expect(reversed.ok).toBe(true);
    if (!reversed.ok) return;
    expect(Math.abs(reversed.parts.find((p) => p.id === "d")!.current)).toBeLessThan(1e-4);
  });

  it("an open switch stops the current and a closed one doesn't", () => {
    const wires: Wire[] = [
      { id: "1", a: "b:a", b: "s:a" },
      { id: "2", a: "s:b", b: "r:a" },
      { id: "3", a: "r:b", b: "b:b" },
    ];
    const open = buildAndSolve(
      [
        part({ id: "b", kind: "battery", value: 9 }),
        part({ id: "s", kind: "switch", value: 0, closed: false }),
        part({ id: "r", kind: "resistor", value: 100 }),
      ],
      wires,
    );
    expect(open.ok).toBe(true);
    if (!open.ok) return;
    expect(Math.abs(open.parts.find((p) => p.id === "r")!.current)).toBeLessThan(1e-6);

    const closed = buildAndSolve(
      [
        part({ id: "b", kind: "battery", value: 9 }),
        part({ id: "s", kind: "switch", value: 0, closed: true }),
        part({ id: "r", kind: "resistor", value: 100 }),
      ],
      wires,
    );
    expect(closed.ok).toBe(true);
    if (!closed.ok) return;
    expect(closed.parts.find((p) => p.id === "r")!.current).toBeCloseTo(0.09, 3);
  });

  it("keeps a plain loop unchanged when dependent sources exist in the solver", () => {
    const solved = buildAndSolve(
      [part({ id: "b", kind: "battery", value: 9 }), part({ id: "r", kind: "resistor", value: 1500 })],
      [
        { id: "1", a: "b:a", b: "r:a" },
        { id: "2", a: "r:b", b: "b:b" },
      ],
    );
    expect(solved.ok).toBe(true);
    if (!solved.ok) return;
    expect(solved.parts.find((row) => row.id === "r")!.current).toBeCloseTo(9 / 1500, 5);
  });

  it("models a VCVS and a CCCS with the same numbers as the hand solution", () => {
    const vcvs = buildAndSolve(
      [
        part({ id: "bat", kind: "battery", value: 12 }),
        part({ id: "r", kind: "resistor", value: 100 }),
        part({ id: "d", kind: "vcvs", value: 0, gain: 2, control: "r" }),
      ],
      [
        { id: "1", a: "bat:a", b: "r:a" },
        { id: "2", a: "r:b", b: "d:a" },
        { id: "3", a: "d:b", b: "bat:b" },
      ],
    );
    expect(vcvs.ok).toBe(true);
    if (!vcvs.ok) return;
    expect(vcvs.parts.find((row) => row.id === "r")!.voltage).toBeCloseTo(4, 4);
    expect(vcvs.parts.find((row) => row.id === "d")!.voltage).toBeCloseTo(8, 4);
    expect(vcvs.parts.find((row) => row.id === "d")!.power).toBeCloseTo(0.32, 4);

    const cccs = buildAndSolve(
      [
        part({ id: "bat", kind: "battery", value: 12 }),
        part({ id: "rs", kind: "resistor", value: 1000 }),
        part({ id: "d", kind: "cccs", value: 0, gain: 5, control: "rs" }),
        part({ id: "rl", kind: "resistor", value: 200 }),
      ],
      [
        { id: "1", a: "bat:a", b: "rs:a" },
        { id: "2", a: "rs:b", b: "bat:b" },
        { id: "3", a: "d:b", b: "rl:a" },
        { id: "4", a: "rl:b", b: "d:a" },
        { id: "5", a: "d:a", b: "bat:b" },
      ],
    );
    expect(cccs.ok).toBe(true);
    if (!cccs.ok) return;
    expect(cccs.parts.find((row) => row.id === "d")!.current).toBeCloseTo(0.06, 4);
    expect(cccs.parts.find((row) => row.id === "rl")!.voltage).toBeCloseTo(12, 3);
  });
});
