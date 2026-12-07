import { describe, expect, it } from "vitest";
import {
  addNBit,
  decimalToHex,
  decimalToUnsignedBits,
  hexToDecimal,
  signedRange,
  twosComplementDecode,
  twosComplementEncode,
  unsignedToDecimal,
} from "./bits";

describe("unsigned binary conversions", () => {
  it("completes exhaustive 4-bit unsigned round-trips (0..15)", () => {
    const seen = new Set<string>();
    for (let v = 0; v < 16; v++) {
      const bits = decimalToUnsignedBits(v, 4);
      expect(bits).toMatch(/^[01]{4}$/);
      expect(seen.has(bits)).toBe(false);
      seen.add(bits);
      expect(unsignedToDecimal(bits)).toBe(v);
    }
    expect(seen.size).toBe(16);
  });

  it("strips underscores and spaces in unsignedToDecimal and handles 1-bit to 32-bit values", () => {
    expect(unsignedToDecimal("0")).toBe(0);
    expect(unsignedToDecimal("1")).toBe(1);
    expect(unsignedToDecimal("1010_0101")).toBe(0xa5);
    expect(unsignedToDecimal("1010 0101")).toBe(0xa5);
    expect(unsignedToDecimal("  0011 _ 1100  ")).toBe(0x3c);
    expect(Object.is(unsignedToDecimal("0000"), -0)).toBe(false);

    expect(decimalToUnsignedBits(0, 1)).toBe("0");
    expect(decimalToUnsignedBits(1, 1)).toBe("1");
    expect(decimalToUnsignedBits(-0, 4)).toBe("0000");

    // 31-bit and 32-bit boundaries (must not suffer 1 << 31 signed overflow)
    const max31 = 2 ** 31 - 1;
    expect(decimalToUnsignedBits(max31, 31)).toBe("1".repeat(31));
    expect(unsignedToDecimal("1".repeat(31))).toBe(max31);

    const max32 = 2 ** 32 - 1;
    expect(decimalToUnsignedBits(max32, 32)).toBe("1".repeat(32));
    expect(unsignedToDecimal("1".repeat(32))).toBe(max32);
    expect(decimalToUnsignedBits(2 ** 31, 32)).toBe(`1${"0".repeat(31)}`);
  });
});

describe("hexadecimal conversions and nibble equivalence", () => {
  it("verifies 1-nibble hex-to-binary equivalence for all 16 hex digits (lower & upper)", () => {
    const expectedNibbles = [
      "0000", "0001", "0010", "0011",
      "0100", "0101", "0110", "0111",
      "1000", "1001", "1010", "1011",
      "1100", "1101", "1110", "1111",
    ];
    for (let i = 0; i < 16; i++) {
      const upper = i.toString(16).toUpperCase();
      const lower = i.toString(16).toLowerCase();
      expect(hexToDecimal(upper)).toBe(i);
      expect(hexToDecimal(`0x${lower}`)).toBe(i);
      expect(hexToDecimal(`0X${upper}`)).toBe(i);
      expect(decimalToHex(i, 1)).toBe(upper);
      expect(decimalToHex(i)).toBe(`0${upper}`);

      const bits = decimalToUnsignedBits(hexToDecimal(upper), 4);
      expect(bits).toBe(expectedNibbles[i]);
      expect(decimalToHex(unsignedToDecimal(bits), 1)).toBe(upper);
    }
  });

  it("preserves nibble-by-nibble binary equivalence across multi-nibble values", () => {
    const samples = ["0xA5", "0X3f_c9", "00_FF", "dead_beef", "0x7FFF_FFFF"];
    for (const raw of samples) {
      const value = hexToDecimal(raw);
      const hexClean = raw.trim().replace(/^0[xX]/, "").replace(/_/g, "").toUpperCase();
      const nibbles = hexClean.length;
      const fromNibbles = hexClean
        .split("")
        .map((ch) => decimalToUnsignedBits(hexToDecimal(ch), 4))
        .join("");

      expect(decimalToUnsignedBits(value, nibbles * 4)).toBe(fromNibbles);
      expect(unsignedToDecimal(fromNibbles)).toBe(value);
      expect(decimalToHex(value, nibbles)).toBe(hexClean);
    }

    expect(decimalToHex(256)).toBe("100");
    expect(decimalToHex(26, 4)).toBe("001A");
    expect(decimalToHex(-0)).toBe("00");
  });
});

describe("two's-complement encoding, decoding, and signed range", () => {
  it("computes signedRange accurately from 2 bits through 32 bits", () => {
    expect(signedRange(2)).toEqual({ min: -2, max: 1 });
    expect(signedRange(4)).toEqual({ min: -8, max: 7 });
    expect(signedRange(8)).toEqual({ min: -128, max: 127 });
    expect(signedRange(16)).toEqual({ min: -32768, max: 32767 });
    expect(signedRange(31)).toEqual({ min: -1073741824, max: 1073741823 });
    expect(signedRange(32)).toEqual({ min: -2147483648, max: 2147483647 });
  });

  it("completes exhaustive 4-bit two's-complement round-trips (-8..+7)", () => {
    const { min, max } = signedRange(4);
    expect(min).toBe(-8);
    expect(max).toBe(7);

    const seen = new Set<string>();
    for (let v = min; v <= max; v++) {
      const bits = twosComplementEncode(v, 4);
      expect(bits).toMatch(/^[01]{4}$/);
      expect(bits[0]).toBe(v < 0 ? "1" : "0");
      expect(seen.has(bits)).toBe(false);
      seen.add(bits);
      expect(twosComplementDecode(bits)).toBe(v);
    }
    expect(seen.size).toBe(16);

    // Exhaustive bit-pattern check for all 16 4-bit strings using MSB weight -8
    for (let u = 0; u < 16; u++) {
      const bits = decimalToUnsignedBits(u, 4);
      const expected = u >= 8 ? u - 16 : u;
      expect(twosComplementDecode(bits)).toBe(expected);
    }
  });

  it("handles 2-bit, 8-bit, 31-bit, 32-bit, and spaced/underscored two's complement", () => {
    expect(twosComplementEncode(-2, 2)).toBe("10");
    expect(twosComplementEncode(-1, 2)).toBe("11");
    expect(twosComplementEncode(0, 2)).toBe("00");
    expect(twosComplementEncode(1, 2)).toBe("01");
    expect(twosComplementDecode("1001_0110")).toBe(-106);
    expect(twosComplementDecode("1001 0110")).toBe(-106);
    expect(Object.is(twosComplementDecode("0000"), -0)).toBe(false);

    const r31 = signedRange(31);
    expect(twosComplementDecode(twosComplementEncode(r31.min, 31))).toBe(r31.min);
    expect(twosComplementDecode(twosComplementEncode(r31.max, 31))).toBe(r31.max);

    const r32 = signedRange(32);
    expect(twosComplementDecode(twosComplementEncode(r32.min, 32))).toBe(r32.min);
    expect(twosComplementDecode(twosComplementEncode(r32.max, 32))).toBe(r32.max);
  });
});

describe("N-bit addition and overflow flags", () => {
  it("handles 8-bit signed overflow wrap-around and carry-out cases", () => {
    // 100 + 50 = 150 -> wraps to -106 with signedOverflow: true, carryOut: false
    expect(addNBit(100, 50, 8, true)).toEqual({
      sumMod: 150,
      carryOut: false,
      signedOverflow: true,
      resultBits: "10010110",
      signedValue: -106,
    });

    // -70 + -70 = -140 -> wraps to +116 with signedOverflow: true, carryOut: true
    expect(addNBit(-70, -70, 8, true)).toEqual({
      sumMod: 116,
      carryOut: true,
      signedOverflow: true,
      resultBits: "01110100",
      signedValue: 116,
    });

    // +5 + -3 = +2 -> no signed overflow, carryOut: true
    expect(addNBit(5, -3, 8, true)).toEqual({
      sumMod: 2,
      carryOut: true,
      signedOverflow: false,
      resultBits: "00000010",
      signedValue: 2,
    });

    // -1 + +1 = 0 -> carryOut: true, signedOverflow: false
    expect(addNBit(-1, 1, 8, true)).toEqual({
      sumMod: 0,
      carryOut: true,
      signedOverflow: false,
      resultBits: "00000000",
      signedValue: 0,
    });

    // -128 + -1 -> wraps to +127
    expect(addNBit(-128, -1, 8, true)).toEqual({
      sumMod: 127,
      carryOut: true,
      signedOverflow: true,
      resultBits: "01111111",
      signedValue: 127,
    });
  });

  it("handles unsigned 8-bit and 1-bit addition", () => {
    expect(addNBit(200, 100, 8, false)).toEqual({
      sumMod: 44,
      carryOut: true,
      signedOverflow: false,
      resultBits: "00101100",
      signedValue: 44,
    });

    expect(addNBit(255, 1, 8, false)).toEqual({
      sumMod: 0,
      carryOut: true,
      signedOverflow: false,
      resultBits: "00000000",
      signedValue: 0,
    });

    expect(addNBit(128, 128, 8, false)).toEqual({
      sumMod: 0,
      carryOut: true,
      signedOverflow: true,
      resultBits: "00000000",
      signedValue: 0,
    });

    expect(addNBit(1, 1, 1, false)).toEqual({
      sumMod: 0,
      carryOut: true,
      signedOverflow: true,
      resultBits: "0",
      signedValue: 0,
    });
  });

  it("matches mathematical invariants across all 256 4-bit signed and unsigned pairs", () => {
    for (let a = -8; a <= 7; a++) {
      for (let b = -8; b <= 7; b++) {
        const res = addNBit(a, b, 4, true);
        const trueSum = a + b;
        const expectedOverflow = trueSum < -8 || trueSum > 7;
        expect(res.signedOverflow).toBe(expectedOverflow);
        expect(res.signedValue).toBe(twosComplementDecode(res.resultBits));
        expect(res.sumMod).toBe(unsignedToDecimal(res.resultBits));
        if (!expectedOverflow) {
          expect(res.signedValue).toBe(trueSum);
        }
      }
    }

    for (let a = 0; a < 16; a++) {
      for (let b = 0; b < 16; b++) {
        const res = addNBit(a, b, 4, false);
        expect(res.sumMod).toBe((a + b) % 16);
        expect(res.carryOut).toBe(a + b >= 16);
        expect(res.resultBits).toBe(decimalToUnsignedBits(res.sumMod, 4));
      }
    }
  });

  it("handles 31-bit addition without signed 32-bit shift overflow", () => {
    const r31 = signedRange(31);
    expect(addNBit(r31.max, 1, 31, true)).toEqual({
      sumMod: 2 ** 30,
      carryOut: false,
      signedOverflow: true,
      resultBits: `1${"0".repeat(30)}`,
      signedValue: r31.min,
    });

    expect(addNBit(2 ** 31 - 1, 1, 31, false)).toEqual({
      sumMod: 0,
      carryOut: true,
      signedOverflow: false,
      resultBits: "0".repeat(31),
      signedValue: 0,
    });

    expect(addNBit(2 ** 30, 2 ** 30, 31, false)).toEqual({
      sumMod: 0,
      carryOut: true,
      signedOverflow: true,
      resultBits: "0".repeat(31),
      signedValue: 0,
    });
  });
});

describe("domain error handling", () => {
  it("rejects invalid binary strings and safe-integer overflows in unsignedToDecimal", () => {
    expect(() => unsignedToDecimal("")).toThrow();
    expect(() => unsignedToDecimal("   ")).toThrow();
    expect(() => unsignedToDecimal("___")).toThrow();
    expect(() => unsignedToDecimal("102")).toThrow();
    expect(() => unsignedToDecimal("0b101")).toThrow();
    expect(() => unsignedToDecimal("-101")).toThrow();
    expect(() => unsignedToDecimal("1".repeat(54))).toThrow();
  });

  it("rejects out-of-domain widths and values in decimalToUnsignedBits", () => {
    expect(() => decimalToUnsignedBits(0, 0)).toThrow();
    expect(() => decimalToUnsignedBits(0, -1)).toThrow();
    expect(() => decimalToUnsignedBits(0, 2.5)).toThrow();
    expect(() => decimalToUnsignedBits(-1, 4)).toThrow();
    expect(() => decimalToUnsignedBits(16, 4)).toThrow();
    expect(() => decimalToUnsignedBits(2 ** 31, 31)).toThrow();
    expect(() => decimalToUnsignedBits(1.5, 4)).toThrow();
    expect(() => decimalToUnsignedBits(Number.NaN, 4)).toThrow();
    expect(() => decimalToUnsignedBits(Number.POSITIVE_INFINITY, 4)).toThrow();
    expect(() => decimalToUnsignedBits(2 ** 53, 54)).toThrow();
  });

  it("rejects invalid hex strings and digit counts", () => {
    expect(() => hexToDecimal("")).toThrow();
    expect(() => hexToDecimal("0x")).toThrow();
    expect(() => hexToDecimal("0X")).toThrow();
    expect(() => hexToDecimal("0x_")).toThrow();
    expect(() => hexToDecimal("0xG1")).toThrow();
    expect(() => hexToDecimal("-0x10")).toThrow();
    expect(() => hexToDecimal("FF 00")).toThrow();
    expect(() => hexToDecimal("0x0x10")).toThrow();
    expect(() => hexToDecimal("0x20000000000000")).toThrow();

    expect(() => decimalToHex(-1)).toThrow();
    expect(() => decimalToHex(1.5)).toThrow();
    expect(() => decimalToHex(Number.NaN)).toThrow();
    expect(() => decimalToHex(2 ** 53)).toThrow();
    expect(() => decimalToHex(10, 0)).toThrow();
    expect(() => decimalToHex(10, -2)).toThrow();
    expect(() => decimalToHex(10, 1.5)).toThrow();
  });

  it("rejects invalid two's-complement inputs and signed ranges", () => {
    expect(() => twosComplementDecode("")).toThrow();
    expect(() => twosComplementDecode("0")).toThrow();
    expect(() => twosComplementDecode("1")).toThrow();
    expect(() => twosComplementDecode(" 1_")).toThrow();
    expect(() => twosComplementDecode("102")).toThrow();
    expect(() => twosComplementDecode("0b1010")).toThrow();
    expect(() => twosComplementDecode(`1${"0".repeat(53)}`)).toThrow();

    expect(() => twosComplementEncode(0, 1)).toThrow();
    expect(() => twosComplementEncode(0, 0)).toThrow();
    expect(() => twosComplementEncode(0, 3.5)).toThrow();
    expect(() => twosComplementEncode(-9, 4)).toThrow();
    expect(() => twosComplementEncode(8, 4)).toThrow();
    expect(() => twosComplementEncode(-(2 ** 30) - 1, 31)).toThrow();
    expect(() => twosComplementEncode(2 ** 30, 31)).toThrow();
    expect(() => twosComplementEncode(1.5, 4)).toThrow();
    expect(() => twosComplementEncode(Number.NaN, 4)).toThrow();

    expect(() => signedRange(1)).toThrow();
    expect(() => signedRange(0)).toThrow();
    expect(() => signedRange(-4)).toThrow();
    expect(() => signedRange(4.5)).toThrow();
    expect(() => signedRange(54)).toThrow();
  });

  it("rejects out-of-domain inputs in addNBit", () => {
    expect(() => addNBit(0, 0, 1, true)).toThrow();
    expect(() => addNBit(0, 0, 0, false)).toThrow();
    expect(() => addNBit(0, 0, 2.5, true)).toThrow();
    expect(() => addNBit(0, 0, 54, true)).toThrow();
    expect(() => addNBit(-1, 0, 4, false)).toThrow();
    expect(() => addNBit(0, 16, 4, false)).toThrow();
    expect(() => addNBit(-9, 0, 4, true)).toThrow();
    expect(() => addNBit(0, 8, 4, true)).toThrow();
    expect(() => addNBit(1.5, 0, 4, true)).toThrow();
    expect(() => addNBit(0, Number.NaN, 4, false)).toThrow();
  });
});
