/**
 * Number-system helpers for binary, hexadecimal, two's-complement signed integers,
 * and fixed-width N-bit binary addition.
 *
 * Uses `BigInt` and `Number.isSafeInteger` checks internally so range checks and
 * bit-width arithmetic remain exact without 32-bit signed bitwise overflow
 * (supporting 31-bit, 32-bit, and up to 53-bit safe integers).
 */

const MAX_SAFE_INT_BITS = 53;
const MAX_BIT_STRING_WIDTH = 1024;
const MAX_HEX_DIGITS = 1024;
const MIN_SAFE_BIGINT = BigInt(Number.MIN_SAFE_INTEGER);
const MAX_SAFE_BIGINT = BigInt(Number.MAX_SAFE_INTEGER);

/** Inclusive `[min, max]` bounds of a `width`-bit two's-complement integer. */
export interface SignedRange {
  min: number;
  max: number;
}

/** Result of a fixed `width`-bit binary addition with hardware status flags. */
export interface AddNBitResult {
  /** Unsigned sum modulo `2^width` in `[0, 2^width - 1]`. */
  sumMod: number;
  /** `true` when unsigned `uA + uB >= 2^width`. */
  carryOut: boolean;
  /** `true` when both `width`-bit inputs share the same MSB and the result MSB differs. */
  signedOverflow: boolean;
  /** `width`-character binary string of `sumMod`. */
  resultBits: string;
  /** Two's-complement interpretation of `resultBits`. */
  signedValue: number;
}

function normalizeBits(bits: string): string {
  return bits.replace(/[\s_]+/g, "");
}

function assertSafeInteger(value: number, label: string): void {
  if (!Number.isSafeInteger(value)) {
    throw new Error(`${label} must be a safe finite integer.`);
  }
}

function assertValidWidth(width: number, minWidth: number, maxWidth: number, label = "width"): void {
  if (!Number.isSafeInteger(width) || width < minWidth || width > maxWidth) {
    throw new Error(`${label} must be an integer between ${minWidth} and ${maxWidth}.`);
  }
}

function toSafeNumber(value: bigint, context: string): number {
  if (value < MIN_SAFE_BIGINT || value > MAX_SAFE_BIGINT) {
    throw new Error(`${context} exceeds JavaScript safe integer bounds.`);
  }
  const num = Number(value);
  return num === 0 ? 0 : num;
}

/**
 * Parses an unsigned binary string (ignoring spaces and underscores) into a
 * non-negative safe integer.
 *
 * @param bits - Non-empty binary string containing `[01]` digits plus optional spaces/underscores.
 * @returns Unsigned integer value.
 * @throws Error if the cleaned string is empty, contains non-binary characters, or exceeds safe integer bounds.
 */
export function unsignedToDecimal(bits: string): number {
  const clean = normalizeBits(bits);
  if (!/^[01]+$/.test(clean)) {
    throw new Error("Binary string must contain at least one 0 or 1 bit.");
  }
  const value = BigInt(`0b${clean}`);
  return toSafeNumber(value, "unsignedToDecimal");
}

/**
 * Formats a non-negative integer as an unsigned `width`-bit binary string.
 *
 * @param value - Integer in `[0, 2^width - 1]`.
 * @param width - Bit width (`>= 1`).
 * @returns `width`-character `'0'`/`'1'` string.
 * @throws Error if `width` is not an integer `>= 1` or `value` is outside `[0, 2^width - 1]`.
 */
export function decimalToUnsignedBits(value: number, width: number): string {
  assertValidWidth(width, 1, MAX_BIT_STRING_WIDTH);
  assertSafeInteger(value, "value");
  if (value < 0) {
    throw new Error(`Unsigned value ${value} cannot be negative.`);
  }
  const valBig = BigInt(value);
  const limit = 1n << BigInt(width);
  if (valBig >= limit) {
    throw new Error(`Value ${value} does not fit in ${width} unsigned bits.`);
  }
  return valBig.toString(2).padStart(width, "0");
}

/**
 * Parses a hexadecimal string (stripping an optional `0x`/`0X` prefix and
 * underscores) into a non-negative safe integer.
 *
 * @param hex - Hexadecimal string containing `[0-9a-fA-F]+` after stripping optional prefix/underscores.
 * @returns Unsigned integer value.
 * @throws Error if invalid hex or value exceeds safe integer bounds.
 */
export function hexToDecimal(hex: string): number {
  const trimmed = hex.trim();
  const withoutPrefix = trimmed.replace(/^0[xX]/, "");
  const clean = withoutPrefix.replace(/_/g, "");
  if (!/^[0-9a-fA-F]+$/.test(clean)) {
    throw new Error("Hex string must contain valid hexadecimal digits [0-9a-fA-F].");
  }
  const value = BigInt(`0x${clean}`);
  return toSafeNumber(value, "hexToDecimal");
}

/**
 * Formats a non-negative safe integer as an uppercase hexadecimal string
 * zero-padded to at least `digits` characters.
 *
 * @param value - Non-negative safe integer.
 * @param digits - Minimum number of hex characters (default `2`).
 * @returns Uppercase hexadecimal string without `0x` prefix.
 * @throws Error if `value` is not a non-negative safe integer or `digits` is not an integer `>= 1`.
 */
export function decimalToHex(value: number, digits = 2): string {
  assertSafeInteger(value, "value");
  if (value < 0) {
    throw new Error("decimalToHex requires a non-negative integer.");
  }
  assertValidWidth(digits, 1, MAX_HEX_DIGITS, "digits");
  return value.toString(16).toUpperCase().padStart(digits, "0");
}

/**
 * Decodes a two's-complement binary string (`length >= 2` after stripping spaces
 * and underscores) by interpreting the MSB with weight `-2^(n-1)` plus the lower bits.
 *
 * @param bits - Binary string with at least 2 bits.
 * @returns Signed integer value.
 * @throws Error if fewer than 2 bits, invalid characters, or result exceeds safe integer bounds.
 */
export function twosComplementDecode(bits: string): number {
  const clean = normalizeBits(bits);
  if (!/^[01]+$/.test(clean) || clean.length < 2) {
    throw new Error("Two's-complement string must contain at least 2 binary digits.");
  }
  const width = clean.length;
  const lower = BigInt(`0b${clean.slice(1)}`);
  const msbWeight = clean[0] === "1" ? -(1n << BigInt(width - 1)) : 0n;
  return toSafeNumber(msbWeight + lower, "twosComplementDecode");
}

/**
 * Encodes a signed integer into a `width`-bit two's-complement binary string.
 *
 * @param value - Integer in `[-2^(width-1), 2^(width-1) - 1]`.
 * @param width - Bit width (`>= 2`).
 * @returns `width`-character two's-complement binary string.
 * @throws Error if `width < 2` or `value` is outside the representable signed range.
 */
export function twosComplementEncode(value: number, width: number): string {
  assertValidWidth(width, 2, MAX_BIT_STRING_WIDTH);
  assertSafeInteger(value, "value");
  const half = 1n << BigInt(width - 1);
  const min = -half;
  const max = half - 1n;
  const valBig = BigInt(value);
  if (valBig < min || valBig > max) {
    throw new Error(`Value ${value} is outside ${width}-bit signed range [${min}, ${max}].`);
  }
  const mod = 1n << BigInt(width);
  const encoded = valBig < 0n ? mod + valBig : valBig;
  return encoded.toString(2).padStart(width, "0");
}

/**
 * Returns the inclusive representable range `{ min, max }` for a `width`-bit
 * two's-complement signed integer (`-2^(width-1)` to `2^(width-1) - 1`).
 *
 * @param width - Bit width (`2 <= width <= 53`).
 * @returns `{ min, max }` bounds as safe integers.
 * @throws Error if `width` is not an integer in `[2, 53]`.
 */
export function signedRange(width: number): SignedRange {
  assertValidWidth(width, 2, MAX_SAFE_INT_BITS);
  const half = 1n << BigInt(width - 1);
  return {
    min: toSafeNumber(-half, "signedRange.min"),
    max: toSafeNumber(half - 1n, "signedRange.max"),
  };
}

/**
 * Encodes `a` and `b` in `width` bits (unsigned `[0, 2^width - 1]` when `signed`
 * is `false`, or two's-complement `[-2^(width-1), 2^(width-1) - 1]` when `signed`
 * is `true`), performs `width`-bit binary addition, and reports the modular result
 * alongside `carryOut` and `signedOverflow` hardware flags.
 *
 * @param a - First operand in the selected `width`-bit domain.
 * @param b - Second operand in the selected `width`-bit domain.
 * @param width - Adder bit width (`>= 2` when `signed`, `>= 1` when unsigned, up to `53`).
 * @param signed - Whether `a` and `b` are validated/encoded as two's-complement signed integers.
 * @returns Modular sum, carry-out, signed overflow, `width`-bit result string, and signed interpretation.
 * @throws Error if `width`, `a`, or `b` are outside their valid domains.
 */
export function addNBit(a: number, b: number, width: number, signed: boolean): AddNBitResult {
  const minWidth = signed ? 2 : 1;
  assertValidWidth(width, minWidth, MAX_SAFE_INT_BITS);
  assertSafeInteger(a, "a");
  assertSafeInteger(b, "b");

  const widthBig = BigInt(width);
  const mod = 1n << widthBig;
  const half = 1n << (widthBig - 1n);

  let uA: bigint;
  let uB: bigint;

  if (signed) {
    const min = -half;
    const max = half - 1n;
    const aBig = BigInt(a);
    const bBig = BigInt(b);
    if (aBig < min || aBig > max) {
      throw new Error(`Operand a=${a} is outside ${width}-bit signed range [${min}, ${max}].`);
    }
    if (bBig < min || bBig > max) {
      throw new Error(`Operand b=${b} is outside ${width}-bit signed range [${min}, ${max}].`);
    }
    uA = aBig < 0n ? mod + aBig : aBig;
    uB = bBig < 0n ? mod + bBig : bBig;
  } else {
    const aBig = BigInt(a);
    const bBig = BigInt(b);
    if (aBig < 0n || aBig >= mod) {
      throw new Error(`Operand a=${a} is outside ${width}-bit unsigned range [0, ${mod - 1n}].`);
    }
    if (bBig < 0n || bBig >= mod) {
      throw new Error(`Operand b=${b} is outside ${width}-bit unsigned range [0, ${mod - 1n}].`);
    }
    uA = aBig;
    uB = bBig;
  }

  const rawSum = uA + uB;
  const carryOut = rawSum >= mod;
  const uSum = rawSum & (mod - 1n);

  const msbA = (uA & half) !== 0n;
  const msbB = (uB & half) !== 0n;
  const msbR = (uSum & half) !== 0n;
  const signedOverflow = msbA === msbB && msbR !== msbA;

  const resultBits = uSum.toString(2).padStart(width, "0");
  const signedBig = msbR ? uSum - mod : uSum;

  return {
    sumMod: toSafeNumber(uSum, "addNBit.sumMod"),
    carryOut,
    signedOverflow,
    resultBits,
    signedValue: toSafeNumber(signedBig, "addNBit.signedValue"),
  };
}
