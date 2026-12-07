import { describe, expect, it } from "vitest";
import {
  CROSSWALK_STATES,
  crosswalkFromBits,
  crosswalkOutputs,
  crosswalkStep,
  divideFrequencyHz,
  evalDff,
  evalDLatch,
  evalSrLatch,
  holdMarginNs,
  maxClockHz,
  minPeriodNs,
  minPeriodSec,
  modFrequencyHz,
  nextJk,
  nextT,
  requiredFlipFlops,
  setupMarginNs,
  stepCounter,
  type Bit,
} from "./fsm";

describe("SR latch, D latch, and D flip-flop", () => {
  it("evaluates all four active-high NOR SR latch input combinations", () => {
    expect(evalSrLatch(0, 0, 0)).toEqual({ q: 0, qBar: 1, mode: "hold" });
    expect(evalSrLatch(0, 0, 1)).toEqual({ q: 1, qBar: 0, mode: "hold" });
    expect(evalSrLatch(1, 0, 0)).toEqual({ q: 1, qBar: 0, mode: "set" });
    expect(evalSrLatch(1, 0, 1)).toEqual({ q: 1, qBar: 0, mode: "set" });
    expect(evalSrLatch(0, 1, 0)).toEqual({ q: 0, qBar: 1, mode: "reset" });
    expect(evalSrLatch(0, 1, 1)).toEqual({ q: 0, qBar: 1, mode: "reset" });
    expect(evalSrLatch(1, 1, 1)).toEqual({ q: 0, qBar: 0, mode: "forbidden" });
  });

  it("evaluates gated D latch transparency when EN=1 and latching when EN=0", () => {
    expect(evalDLatch(1, 0, 0)).toEqual({ q: 0, qBar: 1, transparent: false });
    expect(evalDLatch(0, 0, 1)).toEqual({ q: 1, qBar: 0, transparent: false });
    expect(evalDLatch(1, 1, 0)).toEqual({ q: 1, qBar: 0, transparent: true });
    expect(evalDLatch(0, 1, 1)).toEqual({ q: 0, qBar: 1, transparent: true });
  });

  it("updates D flip-flop only on a rising 0 -> 1 clock edge", () => {
    expect(evalDff(1, 0, 0, 0)).toEqual({ q: 0, qBar: 1, risingEdge: false });
    expect(evalDff(1, 1, 1, 0)).toEqual({ q: 0, qBar: 1, risingEdge: false });
    expect(evalDff(1, 1, 0, 0)).toEqual({ q: 0, qBar: 1, risingEdge: false });
    expect(evalDff(1, 0, 1, 0)).toEqual({ q: 1, qBar: 0, risingEdge: true });
    expect(evalDff(0, 0, 1, 1)).toEqual({ q: 0, qBar: 1, risingEdge: true });
  });
});

describe("timing limits, T/JK flip-flops, and counters", () => {
  it("computes minimum period, max clock frequency, setup slack, and hold margin", () => {
    expect(minPeriodNs(2, 14, 4)).toBe(20);
    expect(minPeriodSec(2, 14, 4)).toBeCloseTo(20e-9, 15);
    expect(maxClockHz(2, 14, 4)).toBeCloseTo(50e6, 2);
    expect(setupMarginNs(25, 2, 14, 4)).toBe(5);
    expect(setupMarginNs(18, 2, 14, 4)).toBe(-2);
    expect(holdMarginNs(2, 3, 1)).toBe(4);
    expect(holdMarginNs(1, 1, 3)).toBe(-1);
    expect(() => minPeriodNs(0, 0, 0)).toThrow();
  });

  it("evaluates T and JK next states across all input combinations", () => {
    expect(nextT(0, 0)).toBe(0);
    expect(nextT(1, 0)).toBe(1);
    expect(nextT(0, 1)).toBe(1);
    expect(nextT(1, 1)).toBe(0);

    expect(nextJk(0, 0, 0)).toBe(0);
    expect(nextJk(1, 0, 0)).toBe(1);
    expect(nextJk(1, 0, 1)).toBe(0);
    expect(nextJk(0, 1, 0)).toBe(1);
    expect(nextJk(0, 1, 1)).toBe(1);
    expect(nextJk(1, 1, 1)).toBe(0);
  });

  it("sizes binary flip-flops ceil(log2(N)) and steps synchronous mod-N counters", () => {
    expect(requiredFlipFlops(1)).toBe(0);
    expect(requiredFlipFlops(2)).toBe(1);
    expect(requiredFlipFlops(4)).toBe(2);
    expect(requiredFlipFlops(5)).toBe(3);
    expect(requiredFlipFlops(6)).toBe(3);
    expect(requiredFlipFlops(8)).toBe(3);
    expect(requiredFlipFlops(9)).toBe(4);
    expect(requiredFlipFlops(12)).toBe(4);
    expect(requiredFlipFlops(16)).toBe(4);

    let val = 0;
    const seq: number[] = [];
    for (let i = 0; i < 8; i++) {
      seq.push(val);
      val = stepCounter(val, 6);
    }
    expect(seq).toEqual([0, 1, 2, 3, 4, 5, 0, 1]);

    expect(divideFrequencyHz(32e6, 4)).toBeCloseTo(2e6, 6);
    expect(modFrequencyHz(120e3, 6)).toBeCloseTo(20e3, 6);
  });
});

describe("Campus Crosswalk Moore FSM", () => {
  it("cycles cleanly through all 4 states in Auto Cycle (req = false)", () => {
    let cur = crosswalkOutputs("NS_GREEN");
    expect(cur.code).toBe("00");
    expect(cur.nsLight).toBe("GREEN");
    expect(cur.ewLight).toBe("RED");
    expect(cur.walk).toBe(false);

    const visited: string[] = [cur.state];
    for (let i = 0; i < 4; i++) {
      cur = crosswalkStep(cur.state, false);
      visited.push(cur.state);
    }
    expect(visited).toEqual(["NS_GREEN", "NS_YELLOW", "EW_GREEN", "EW_YELLOW", "NS_GREEN"]);
  });

  it("advances safely to EW_GREEN and extends Walk while Walk Request (req = true) stays active", () => {
    const s1 = crosswalkStep("NS_GREEN", true);
    expect(s1.state).toBe("NS_YELLOW");
    expect(s1.walk).toBe(false);

    const s2 = crosswalkStep(s1.state, true);
    expect(s2.state).toBe("EW_GREEN");
    expect(s2.code).toBe("10");
    expect(s2.nsLight).toBe("RED");
    expect(s2.ewLight).toBe("GREEN");
    expect(s2.walk).toBe(true);

    const s3 = crosswalkStep(s2.state, true);
    expect(s3.state).toBe("EW_GREEN");
    expect(s3.walk).toBe(true);

    // Releasing request moves to clearance and returns to NS_GREEN even if request re-asserts during yellow
    const s4 = crosswalkStep(s3.state, false);
    expect(s4.state).toBe("EW_YELLOW");
    expect(s4.ewLight).toBe("YELLOW");
    expect(s4.walk).toBe(false);

    const s5 = crosswalkStep(s4.state, true);
    expect(s5.state).toBe("NS_GREEN");
  });

  it("matches the Boolean next-state equations and pure Moore outputs for all 8 (state, req) pairs", () => {
    for (const state of CROSSWALK_STATES) {
      const out = crosswalkOutputs(state);
      const [q1, q0] = out.bits;
      expect(crosswalkFromBits(q1, q0)).toBe(state);
      // Never allow both directions GREEN or YELLOW at the same time
      expect(out.nsLight === "RED" || out.ewLight === "RED").toBe(true);
      expect(out.walk).toBe(state === "EW_GREEN");

      for (const req of [false, true] as const) {
        const x: Bit = req ? 1 : 0;
        const expectedQ1: Bit = q1 !== q0 ? 1 : 0;
        const expectedQ0: Bit = q0 === 0 && !(q1 === 1 && x === 1) ? 1 : 0;
        const next = crosswalkStep(state, req);
        expect(next.bits).toEqual([expectedQ1, expectedQ0]);
        expect(next).toEqual(crosswalkOutputs(next.state));
      }
    }
  });
});
