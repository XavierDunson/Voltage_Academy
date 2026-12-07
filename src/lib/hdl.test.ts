import { describe, expect, it } from "vitest";
import {
  decoder,
  evalHdl,
  fullAdder,
  halfAdder,
  hdlEquivalent,
  HDL_PRESETS,
  miniAluSlice4,
  mux2,
  mux4,
  muxN,
  parseHdl,
  priorityEncoder,
  rippleCarryAdder4,
  truthTable,
  type Bit,
} from "./hdl";

describe("combinational building blocks", () => {
  it("evaluates 2:1, 4:1, and general multiplexers", () => {
    expect(mux2(0, 1, 0)).toBe(0);
    expect(mux2(0, 1, 1)).toBe(1);
    expect(mux2(1, 0, 0)).toBe(1);
    expect(mux2(1, 0, 1)).toBe(0);

    const xorWiring: [Bit, Bit, Bit, Bit] = [0, 1, 1, 0];
    expect(mux4(xorWiring, 0, 0)).toBe(0);
    expect(mux4(xorWiring, 0, 1)).toBe(1);
    expect(mux4(xorWiring, 1, 0)).toBe(1);
    expect(mux4(xorWiring, 1, 1)).toBe(0);

    expect(muxN([0, 0, 1, 0, 1, 1, 0, 1], 5)).toBe(1);
    expect(muxN([0, 0, 1, 0, 1, 1, 0, 1], 6)).toBe(0);
  });

  it("evaluates n-to-2^n decoders with enable", () => {
    expect(decoder(2, 2, 1)).toEqual([0, 0, 1, 0]);
    expect(decoder(2, 2, 0)).toEqual([0, 0, 0, 0]);
    expect(decoder(5, 3, 1)).toEqual([0, 0, 0, 0, 0, 1, 0, 0]);
    expect(decoder(7, 3, 0)).toEqual([0, 0, 0, 0, 0, 0, 0, 0]);
    for (let sel = 0; sel < 8; sel++) {
      const out = decoder(sel, 3, 1);
      expect(out.filter((b) => b === 1)).toHaveLength(1);
      expect(out[sel]).toBe(1);
    }
  });

  it("evaluates priority encoders with highest-index priority and valid flag", () => {
    expect(priorityEncoder([0, 0, 0, 0])).toEqual({ valid: 0, code: 0, bits: [0, 0] });
    expect(priorityEncoder([1, 0, 0, 0])).toEqual({ valid: 1, code: 0, bits: [0, 0] });
    expect(priorityEncoder([1, 1, 0, 1])).toEqual({ valid: 1, code: 3, bits: [1, 1] });
    expect(priorityEncoder([0, 1, 0, 0, 0, 1, 0, 0])).toEqual({ valid: 1, code: 5, bits: [1, 0, 1] });
  });

  it("evaluates half adders, full adders, and 4-bit ripple-carry adders exhaustively", () => {
    expect(halfAdder(0, 0)).toEqual({ sum: 0, carry: 0 });
    expect(halfAdder(0, 1)).toEqual({ sum: 1, carry: 0 });
    expect(halfAdder(1, 0)).toEqual({ sum: 1, carry: 0 });
    expect(halfAdder(1, 1)).toEqual({ sum: 0, carry: 1 });

    // Exhaustive check on all 8 full-adder input combinations
    for (const a of [0, 1] as const) {
      for (const b of [0, 1] as const) {
        for (const cin of [0, 1] as const) {
          const total = a + b + cin;
          const fa = fullAdder(a, b, cin);
          expect(fa.sum).toBe(total & 1);
          expect(fa.cout).toBe((total >> 1) & 1);
        }
      }
    }

    // Exhaustive check on all 16 * 16 * 2 = 512 4-bit ripple-carry additions
    for (let a = 0; a < 16; a++) {
      for (let b = 0; b < 16; b++) {
        for (const cin of [0, 1] as const) {
          const res = rippleCarryAdder4(a, b, cin);
          const total = a + b + cin;
          expect(res.sum).toBe(total & 0xf);
          expect(res.cout).toBe((total >> 4) & 1);

          // Signed 4-bit two's-complement overflow check (-8..+7)
          const sa = a >= 8 ? a - 16 : a;
          const sb = b >= 8 ? b - 16 : b;
          const sTotal = sa + sb + cin;
          const expectOverflow = sTotal < -8 || sTotal > 7 ? 1 : 0;
          expect(res.signedOverflow).toBe(expectOverflow);
        }
      }
    }
  });

  it("evaluates the 4-bit mini-ALU slice consistently", () => {
    const addRun = miniAluSlice4(11, 9, 1, 0);
    expect(addRun.addSum).toBe(5);
    expect(addRun.cout).toBe(1);
    expect(addRun.y).toBe(5);
    expect(addRun.statusIndex).toBe(2);
    expect(addRun.statusLines).toEqual([0, 0, 1, 0]);

    const andRun = miniAluSlice4(12, 10, 0, 1);
    expect(andRun.andOut).toBe(8);
    expect(andRun.y).toBe(8);
    expect(andRun.cout).toBe(1);
    expect(andRun.statusIndex).toBe(3);
    expect(andRun.statusLines).toEqual([0, 0, 0, 1]);
  });
});

describe("Verilog-style combinational HDL parser and evaluator", () => {
  it("matches building-block functions with Verilog assign expressions", () => {
    expect(hdlEquivalent("assign y = sel ? d1 : d0;", "assign y = (~sel & d0) | (sel & d1);")).toBe(true);
    expect(hdlEquivalent("assign cout = (a & b) | (cin & (a ^ b));", "(a & b) | (a & cin) | (b & cin)")).toBe(true);
    expect(hdlEquivalent("assign sum = a ^ b ^ cin;", "(a ^ b) ^ cin")).toBe(true);

    // Verify full-adder carry truth table matches fullAdder()
    const tt = truthTable("assign cout = (a & b) | (cin & (a ^ b));", ["a", "b", "cin"]);
    expect(tt.ok).toBe(true);
    if (tt.ok) {
      expect(tt.lhs).toBe("cout");
      expect(tt.rows).toHaveLength(8);
      expect(tt.minterms).toEqual([3, 5, 6, 7]);
      for (const row of tt.rows) {
        const expected = fullAdder(row.inputs.a!, row.inputs.b!, row.inputs.cin!).cout;
        expect(row.output).toBe(expected);
      }
    }
  });

  it("respects Verilog operator precedence (~ > & > ^ > | > ?:)", () => {
    const parsed = parseHdl("assign y = ~a & b | c ^ d;");
    expect(parsed.ok).toBe(true);
    if (parsed.ok) {
      for (const a of [0, 1] as const) {
        for (const b of [0, 1] as const) {
          for (const c of [0, 1] as const) {
            for (const d of [0, 1] as const) {
              const expected = (((1 - a) & b) | (c ^ d)) as Bit;
              expect(evalHdl(parsed.ast, { a, b, c, d })).toBe(expected);
            }
          }
        }
      }
    }

    // Right-associative nested ternary (4:1 MUX)
    const mux4Hdl = truthTable("assign y = s1 ? (s0 ? d3 : d2) : (s0 ? d1 : d0);", ["s1", "s0", "d3", "d2", "d1", "d0"], 6);
    expect(mux4Hdl.ok).toBe(true);
    if (mux4Hdl.ok) {
      for (const row of mux4Hdl.rows) {
        const expected = mux4([row.inputs.d0!, row.inputs.d1!, row.inputs.d2!, row.inputs.d3!], row.inputs.s1!, row.inputs.s0!);
        expect(row.output).toBe(expected);
      }
    }
  });

  it("supports 1'b0/1'b1 constants, comments, and reports clear syntax errors", () => {
    const lit = truthTable("assign y = a ? 1'b1 : 1'b0; // pass through");
    expect(lit.ok).toBe(true);
    if (lit.ok) expect(lit.minterms).toEqual([1]);

    expect(parseHdl("").ok).toBe(false);
    expect(parseHdl("assign y = a ? b;").ok).toBe(false);
    expect(parseHdl("assign y = (a & b;").ok).toBe(false);
    expect(parseHdl("assign y = a + b;").ok).toBe(false);
    expect(truthTable("a & b & c & d & e & f", undefined, 4).ok).toBe(false);
  });

  it("parses every built-in HDL sandbox preset cleanly", () => {
    for (const preset of HDL_PRESETS) {
      const table = truthTable(preset.code, undefined, 4);
      expect(table.ok, preset.id).toBe(true);
    }
  });
});
