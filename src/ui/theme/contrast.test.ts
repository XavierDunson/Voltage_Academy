import { describe, expect, it } from "vitest";
import { tokens, unitAccent } from "./tokens";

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

function blend(fg: string, bg: string, alpha: number): string {
  const f = parseInt(fg.slice(1), 16);
  const b = parseInt(bg.slice(1), 16);
  const channel = (shift: number) => Math.round(((f >> shift) & 255) * alpha + ((b >> shift) & 255) * (1 - alpha));
  return `#${[16, 8, 0].map((shift) => channel(shift).toString(16).padStart(2, "0")).join("")}`;
}

describe("token contrast", () => {
  const inks = [tokens.ink, tokens.okInk, tokens.badInk, tokens.hint, ...Object.values(unitAccent).map((unit) => unit.accentInk)];

  it("keeps ink, hint, status, and accent text at 4.5:1 on paper and paper-lo", () => {
    for (const bg of [tokens.paper, tokens.paperLo]) {
      for (const ink of inks) expect(contrast(ink, bg)).toBeGreaterThanOrEqual(4.5);
      expect(contrast(blend(tokens.ink, bg, tokens.ink2Alpha), bg)).toBeGreaterThanOrEqual(4.5);
      expect(contrast(blend(tokens.ink, bg, tokens.ink3Alpha), bg)).toBeGreaterThanOrEqual(4.5);
    }
  });
});
