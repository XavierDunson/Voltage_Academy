import { describe, expect, it, vi } from "vitest";
import { CHAPTERS } from "../../course/catalog";
import { isMappedChapter, presentationFor, unitFor } from "./units";

describe("unitFor", () => {
  it("resolves every current chapter and falls back to A", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    for (const chapter of CHAPTERS) {
      const unit = unitFor(chapter.id);
      expect(unit).toMatch(/^[A-I]$/);
      if (!isMappedChapter(chapter.id)) {
        console.warn(`unmapped chapter ${chapter.id} fell back to unit A`);
        expect(unit).toBe("A");
      }
    }
    expect(unitFor("not-a-chapter")).toBe("A");
    expect(unitFor("kirchhoff")).toBe("B");
    expect(unitFor("units")).toBe("A");
    expect(unitFor("storage")).toBe("F");
    expect(unitFor("ac")).toBe("E");
    expect(unitFor("preview")).toBe("D");
    warn.mockRestore();
  });

  it("keeps chapter presentation in data instead of a screen check", () => {
    expect(presentationFor("kirchhoff")?.gateSolution).toBe(true);
    expect(presentationFor("kirchhoff")?.bossBonus).toBeGreaterThan(0);
    expect(presentationFor("ohm")).toBeUndefined();
  });
});
