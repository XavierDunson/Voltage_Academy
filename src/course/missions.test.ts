import { describe, expect, it } from "vitest";
import { buildAndSolve } from "../lib/bench";
import { MISSIONS } from "./missions";

describe("lesson missions", () => {
  it("accepts each preset once it is solved", () => {
    for (const mission of Object.values(MISSIONS)) {
      if (mission.parts.length === 0) continue;
      const transient = mission.id === "rc" ? { dt: 1 / 40, steps: 80 } : undefined;
      const solved = buildAndSolve(mission.parts, mission.wires, transient);
      expect(solved.ok, mission.id).toBe(true);
      if (!solved.ok) continue;
      expect(mission.check(solved).ok, mission.id).toBe(true);
    }
  });
});
