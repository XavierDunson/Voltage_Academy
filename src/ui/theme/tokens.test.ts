import { describe, expect, it } from "vitest";
import { tokens, unitAccent } from "./tokens";
import { unitFor } from "./units";

function lum(hex: string): number {
  const n = parseInt(hex.slice(1), 16);
  const channel = (shift: number) => {
    const s = ((n >> shift) & 255) / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(16) + 0.7152 * channel(8) + 0.0722 * channel(0);
}

function contrast(a: string, b: string): number {
  const hi = Math.max(lum(a), lum(b));
  const lo = Math.min(lum(a), lum(b));
  return (hi + 0.05) / (lo + 0.05);
}

describe("design tokens", () => {
  it("keeps text colors at 4.5:1 on paper and paper-lo", () => {
    for (const bg of [tokens.paper, tokens.paperLo]) {
      expect(contrast(tokens.ink, bg)).toBeGreaterThanOrEqual(4.5);
      expect(contrast(tokens.okInk, bg)).toBeGreaterThanOrEqual(4.5);
      expect(contrast(tokens.badInk, bg)).toBeGreaterThanOrEqual(4.5);
      expect(contrast(tokens.hint, bg)).toBeGreaterThanOrEqual(4.5);
      expect(contrast(unitAccent.B.accentInk, bg)).toBeGreaterThanOrEqual(4.5);
    }
    expect(contrast(unitAccent.B.accent, tokens.paper)).toBeLessThan(4.5);
  });

  it("maps Kirchhoff to unit B and unknown chapters to A", () => {
    expect(unitFor("kirchhoff")).toBe("B");
    expect(unitFor("not-a-chapter")).toBe("A");
  });
});
