import { describe, expect, it } from "vitest";
import badgeSvg from "../../../public/art/chapter-06/badge.svg?raw";
import rowMatrixSvg from "../../../public/art/chapter-06/row-matrix.svg?raw";
import solvePairSvg from "../../../public/art/chapter-06/solve-pair.svg?raw";
import twoLoopsSvg from "../../../public/art/chapter-06/two-loops.svg?raw";
import twoNodesSvg from "../../../public/art/chapter-06/two-nodes.svg?raw";
import twoSourcesSvg from "../../../public/art/chapter-06/two-sources.svg?raw";
import { gradeAnswer, within } from "../../lib/answers";
import { evalWithVars } from "../../lib/expr";
import { fill, formatNum, formatQty } from "../../lib/format";
import { createStore, xpForHints } from "../../lib/progress";
import { makeRng } from "../../lib/rng";
import { solveDC } from "../../lib/solver";
import { presentationFor, unitFor } from "../../ui/theme/units";
import { CHAPTERS, lessonKey } from "../catalog";
import type { NumStep, Problem } from "../types";
import {
  BOSS_CHARGE_SETS,
  BOSS_SHARED_LOAD_SETS,
  BRANCH_SETS,
  CHECK_PAIR_SETS,
  ELIM_SETS,
  LADDER_SETS,
  LINEAR_SYSTEMS_BOSS_BONUS,
  LINEAR_SYSTEMS_FOOTER,
  linearSystemsChapter,
  MATRIX_SOLVE_SETS,
  ROW_OP_SETS,
  SUB_SETS,
  TWO_LOOP_EXTRA_SETS,
  TWO_LOOP_SETS,
} from "./linear-systems";

const ART = [twoNodesSvg, twoLoopsSvg, solvePairSvg, rowMatrixSvg, twoSourcesSvg, badgeSvg];

/** Independent 2x2 solver using Cramer's rule so tests never reuse chapter formulas. */
function solve2x2(a11: number, a12: number, b1: number, a21: number, a22: number, b2: number): [number, number] {
  const det = a11 * a22 - a12 * a21;
  expect(Math.abs(det)).toBeGreaterThan(1e-12);
  return [(b1 * a22 - a12 * b2) / det, (a11 * b2 - b1 * a21) / det];
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function containsStandaloneNumber(text: string, n: number): boolean {
  const formatted = formatNum(n);
  const re = new RegExp(`(?<![A-Za-z0-9.])${escapeRegex(formatted)}(?![A-Za-z0-9.])`);
  return re.test(text);
}

describe("chapter 6 content", () => {
  it("replaces the chapter 6 outline while keeping metadata and unit B mapping", () => {
    const ids = CHAPTERS.map((chapter) => chapter.id);
    expect(ids.filter((id) => id === "linear-systems")).toEqual(["linear-systems"]);
    expect(ids.indexOf("linear-systems")).toBe(ids.indexOf("kirchhoff") + 1);
    expect(linearSystemsChapter.number).toBe(6);
    expect(linearSystemsChapter.title).toBe("Linear systems");
    expect(linearSystemsChapter.blurb).toBe("Two or three unknowns, written as a system, solved without guessing.");
    expect(linearSystemsChapter.college).toBe(
      "DC circuits, after one-unknown junctions and loops. Algebra of two equations at a time.",
    );
    expect(linearSystemsChapter.topics).toEqual(["Substitution", "Elimination", "A first matrix"]);
    expect(unitFor("linear-systems")).toBe("B");
    expect(presentationFor("linear-systems")?.gateSolution).toBe(false);
    expect(presentationFor("linear-systems")?.bossBonus).toBe(LINEAR_SYSTEMS_BOSS_BONUS);
  });

  it("ships five playable lessons in order, with a boss and companion text", () => {
    expect(linearSystemsChapter.lessons.map((lesson) => lesson.id)).toEqual([
      "two-node-kcl",
      "shared-resistor-loops",
      "substitution-elimination",
      "rows-as-a-matrix",
      "boss-two-sources",
    ]);
    expect(linearSystemsChapter.lessons.every((lesson) => lesson.kind === "play")).toBe(true);
    expect(linearSystemsChapter.lessons.at(-1)?.boss).toBe(true);
    const blob = JSON.stringify(linearSystemsChapter);
    expect(blob).toContain(LINEAR_SYSTEMS_FOOTER);
    expect(blob).not.toMatch(/UAH|Calhoun|EE\s?\d|MA\s?\d/);
    for (const lesson of linearSystemsChapter.lessons) {
      expect(lesson.blocks?.some((block) => block.type === "art")).toBe(true);
      expect(lesson.problems?.length).toBeGreaterThanOrEqual(1);
      expect(lesson.problems?.length).toBeLessThanOrEqual(3);
    }
  });

  it("gives every step 3 hints, a solution, an expect expression, and at least 2 mistakes", () => {
    for (const lesson of linearSystemsChapter.lessons) {
      for (const problem of lesson.problems ?? []) {
        expect(problem.steps.length).toBeGreaterThan(0);
        for (const step of problem.steps) {
          expect(step.kind).toBe("number");
          if (step.kind !== "number") continue;
          expect(step.hints).toHaveLength(3);
          for (const hint of step.hints) expect(hint.trim().length).toBeGreaterThan(10);
          expect(step.solution.trim().length).toBeGreaterThan(10);
          expect(step.expect.trim().length).toBeGreaterThan(0);
          expect(step.mistakes?.length ?? 0).toBeGreaterThanOrEqual(2);
          for (const mistake of step.mistakes ?? []) {
            expect(mistake.message.trim().length).toBeGreaterThan(10);
          }
        }
      }
    }
  });

  it("is solvable over many seeds, mistakes never match the answer, and hint 3 never leaks the answer", () => {
    for (const lesson of linearSystemsChapter.lessons) {
      for (const problem of lesson.problems ?? []) {
        for (let seed = 1; seed <= 40; seed += 1) {
          const vars = problem.generate(makeRng(seed));
          for (const value of Object.values(vars)) expect(Number.isFinite(value)).toBe(true);
          for (const step of problem.steps) {
            if (step.kind !== "number") continue;
            const expected = evalWithVars(step.expect, vars);
            expect(Number.isFinite(expected), `${lesson.id}/${problem.id}/${step.id} seed ${seed}`).toBe(true);
            const graded = gradeAnswer(String(expected), expected, { unit: step.unit });
            expect(graded.status, `${lesson.id}/${problem.id}/${step.id} seed ${seed}`).toBe("correct");

            for (const mistake of step.mistakes ?? []) {
              const wrong = evalWithVars(mistake.value, vars);
              expect(Number.isFinite(wrong), `${lesson.id}/${step.id}/${mistake.value}`).toBe(true);
              expect(within(wrong, expected), `${lesson.id}/${problem.id}/${step.id} mistake ${mistake.value} seed ${seed}`).toBe(false);
              const miss = gradeAnswer(String(wrong), expected, { unit: step.unit }, [
                { value: wrong, message: mistake.message },
              ]);
              expect(miss.status, `${lesson.id}/${step.id}/${mistake.value}`).toBe("wrong");
              if (miss.status === "wrong") expect(miss.message).toBe(mistake.message);
            }

            const hint3 = fill(step.hints[2], vars);
            expect(hint3, `${lesson.id}/${problem.id}/${step.id} hint3 leaked raw expect`).not.toContain(step.expect);
            expect(
              containsStandaloneNumber(hint3, expected),
              `${lesson.id}/${problem.id}/${step.id} seed ${seed}: hint3 "${hint3}" contained answer ${formatNum(expected)}`,
            ).toBe(false);
            if (step.unit) {
              expect(
                hint3.includes(formatQty(expected, step.unit)),
                `${lesson.id}/${problem.id}/${step.id} seed ${seed}: hint3 "${hint3}" contained formatted qty ${formatQty(expected, step.unit)}`,
              ).toBe(false);
            }
          }
        }
      }
    }
  });
});

describe("chapter 6 agrees with independent 2x2 and nodal DC solvers", () => {
  it("verifies lesson 1 two-node KCL against solveDC and solve2x2", () => {
    const branchProb = getProblem("two-node-kcl", "guided-branch");
    for (const s of BRANCH_SETS) {
      const Vb = (s.Va * s.Rb) / (s.R12 + s.Rb);
      const vars = { Va: s.Va, Vb, R12: s.R12, Ra: s.Ra, Rb: s.Rb };
      const solved = solveDC({
        ground: "gnd",
        elements: [
          { id: "VA", kind: "V", plus: "a", minus: "gnd", volts: s.Va },
          { id: "Ra", kind: "R", a: "a", b: "gnd", ohms: s.Ra },
          { id: "R12", kind: "R", a: "a", b: "b", ohms: s.R12 },
          { id: "Rb", kind: "R", a: "b", b: "gnd", ohms: s.Rb },
        ],
      });
      expect(solved.ok).toBe(true);
      if (!solved.ok) continue;
      expect(solved.nodes.b).toBeCloseTo(Vb, 9);
      expect(evalWithVars(getNumStep(branchProb, "branch-current").expect, vars)).toBeCloseTo(solved.currents.R12!, 9);
      expect(evalWithVars(getNumStep(branchProb, "node-a-inflow").expect, vars)).toBeCloseTo(solved.currents.VA!, 9);
    }

    const ladderProb = getProblem("two-node-kcl", "two-node-ladder");
    for (const s of LADDER_SETS) {
      const solved = solveDC({
        ground: "gnd",
        elements: [
          { id: "Vs", kind: "V", plus: "src", minus: "gnd", volts: s.Vs },
          { id: "R1", kind: "R", a: "src", b: "n1", ohms: s.R1 },
          { id: "Ra", kind: "R", a: "n1", b: "gnd", ohms: s.Ra },
          { id: "R2", kind: "R", a: "n1", b: "n2", ohms: s.R2 },
          { id: "Rb", kind: "R", a: "n2", b: "gnd", ohms: s.Rb },
        ],
      });
      expect(solved.ok).toBe(true);
      if (!solved.ok) continue;

      const [v1, v2] = solve2x2(
        1 / s.R1 + 1 / s.Ra + 1 / s.R2,
        -1 / s.R2,
        s.Vs / s.R1,
        -1 / s.R2,
        1 / s.R2 + 1 / s.Rb,
        0,
      );
      expect(v1).toBeCloseTo(solved.nodes.n1!, 9);
      expect(v2).toBeCloseTo(solved.nodes.n2!, 9);
      expect(evalWithVars(getNumStep(ladderProb, "v1").expect, s)).toBeCloseTo(v1, 9);
      expect(evalWithVars(getNumStep(ladderProb, "v2").expect, s)).toBeCloseTo(v2, 9);
      expect(evalWithVars(getNumStep(ladderProb, "i12").expect, s)).toBeCloseTo(solved.currents.R2!, 9);
    }
  });

  it("verifies lesson 2 two-loop KVL against solveDC and solve2x2", () => {
    const basicProb = getProblem("shared-resistor-loops", "guided-two-loops");
    for (const s of TWO_LOOP_SETS) {
      const solved = solveDC({
        ground: "gnd",
        elements: [
          { id: "Vs", kind: "V", plus: "src", minus: "gnd", volts: s.Vs },
          { id: "R1", kind: "R", a: "src", b: "top", ohms: s.R1 },
          { id: "Rm", kind: "R", a: "top", b: "gnd", ohms: s.Rm },
          { id: "R2", kind: "R", a: "top", b: "gnd", ohms: s.R2 },
        ],
      });
      expect(solved.ok).toBe(true);
      if (!solved.ok) continue;

      const [i1, i2] = solve2x2(s.R1 + s.Rm, -s.Rm, s.Vs, -s.Rm, s.Rm + s.R2, 0);
      expect(i1).toBeCloseTo(solved.currents.R1!, 9);
      expect(i2).toBeCloseTo(solved.currents.R2!, 9);
      expect(i1 - i2).toBeCloseTo(solved.currents.Rm!, 9);
      expect(evalWithVars(getNumStep(basicProb, "i1").expect, s)).toBeCloseTo(i1, 9);
      expect(evalWithVars(getNumStep(basicProb, "i2").expect, s)).toBeCloseTo(i2, 9);
      expect(evalWithVars(getNumStep(basicProb, "im").expect, s)).toBeCloseTo(i1 - i2, 9);
    }

    const extraProb = getProblem("shared-resistor-loops", "two-loop-extra");
    for (const s of TWO_LOOP_EXTRA_SETS) {
      const solved = solveDC({
        ground: "gnd",
        elements: [
          { id: "Vs", kind: "V", plus: "src", minus: "gnd", volts: s.Vs },
          { id: "R1", kind: "R", a: "src", b: "top", ohms: s.R1 },
          { id: "Rm", kind: "R", a: "top", b: "gnd", ohms: s.Rm },
          { id: "R2", kind: "R", a: "top", b: "mid", ohms: s.R2 },
          { id: "R3", kind: "R", a: "mid", b: "gnd", ohms: s.R3 },
        ],
      });
      expect(solved.ok).toBe(true);
      if (!solved.ok) continue;

      const [i1, i2] = solve2x2(s.R1 + s.Rm, -s.Rm, s.Vs, -s.Rm, s.Rm + s.R2 + s.R3, 0);
      expect(i2).toBeCloseTo(solved.currents.R2!, 9);
      expect(s.Rm * (i1 - i2)).toBeCloseTo(solved.nodes.top!, 9);
      expect(evalWithVars(getNumStep(extraProb, "i2").expect, s)).toBeCloseTo(i2, 9);
      expect(evalWithVars(getNumStep(extraProb, "vm").expect, s)).toBeCloseTo(solved.nodes.top!, 9);
    }
  });

  it("verifies lesson 3 substitution, elimination, and two-line checks against solve2x2", () => {
    const subProb = getProblem("substitution-elimination", "guided-substitution");
    for (const s of SUB_SETS) {
      const [i1, i2] = solve2x2(1, -1, s.d, s.R1, s.R2, s.V);
      expect(evalWithVars(getNumStep(subProb, "i2").expect, s)).toBeCloseTo(i2, 9);
      expect(evalWithVars(getNumStep(subProb, "i1").expect, s)).toBeCloseTo(i1, 9);
      expect(i1 - i2).toBeCloseTo(s.d, 9);
      expect(s.R1 * i1 + s.R2 * i2).toBeCloseTo(s.V, 9);
    }

    const elimProb = getProblem("substitution-elimination", "guided-elimination");
    for (const s of ELIM_SETS) {
      const [i1, i2] = solve2x2(s.a1, -s.b, s.c1, -s.b, s.a2, s.c2);
      expect(evalWithVars(getNumStep(elimProb, "elim-i1").expect, s)).toBeCloseTo(i1, 9);
      expect(evalWithVars(getNumStep(elimProb, "elim-i2").expect, s)).toBeCloseTo(i2, 9);
      expect(s.a1 * i1 - s.b * i2).toBeCloseTo(s.c1, 9);
      expect(-s.b * i1 + s.a2 * i2).toBeCloseTo(s.c2, 9);
    }

    const checkProb = getProblem("substitution-elimination", "check-pair");
    for (const s of CHECK_PAIR_SETS) {
      // Candidate satisfies equation 2, fails equation 1.
      expect(-s.b * s.V1g + s.a2 * s.V2g).toBeCloseTo(s.c2, 9);
      expect(s.a1 * s.V1g - s.b * s.V2g).not.toBeCloseTo(s.c1, 3);
      const [v1, v2] = solve2x2(s.a1, -s.b, s.c1, -s.b, s.a2, s.c2);
      expect(evalWithVars(getNumStep(checkProb, "check-eq1").expect, s)).toBeCloseTo(s.a1 * s.V1g - s.b * s.V2g, 9);
      expect(evalWithVars(getNumStep(checkProb, "true-v1").expect, s)).toBeCloseTo(v1, 9);
      expect(evalWithVars(getNumStep(checkProb, "true-v2").expect, s)).toBeCloseTo(v2, 9);
    }
  });

  it("verifies lesson 4 matrix row operations against solve2x2", () => {
    const rowProb = getProblem("rows-as-a-matrix", "guided-row-op");
    for (const s of ROW_OP_SETS) {
      const [, v2] = solve2x2(s.a, -s.b, s.e, -s.c, s.d, s.f);
      const m = s.c / s.a;
      expect(evalWithVars(getNumStep(rowProb, "scale").expect, s)).toBeCloseTo(m, 9);
      expect(evalWithVars(getNumStep(rowProb, "new-d").expect, s)).toBeCloseTo(s.d - m * s.b, 9);
      expect(evalWithVars(getNumStep(rowProb, "v2").expect, s)).toBeCloseTo(v2, 9);
    }

    const matProb = getProblem("rows-as-a-matrix", "matrix-finish");
    for (const s of MATRIX_SOLVE_SETS) {
      const [v1, v2] = solve2x2(s.a, -s.b, s.e, -s.c, s.d, s.f);
      expect(evalWithVars(getNumStep(matProb, "v2").expect, s)).toBeCloseTo(v2, 9);
      expect(evalWithVars(getNumStep(matProb, "v1").expect, s)).toBeCloseTo(v1, 9);
      expect(s.a * v1 - s.b * v2).toBeCloseTo(s.e, 9);
      expect(-s.c * v1 + s.d * v2).toBeCloseTo(s.f, 9);
    }
  });

  it("verifies lesson 5 boss two-source circuits against solveDC and solve2x2", () => {
    const chargeProb = getProblem("boss-two-sources", "two-battery-charge");
    for (const s of BOSS_CHARGE_SETS) {
      const solved = solveDC({
        ground: "gnd",
        elements: [
          { id: "V1", kind: "V", plus: "left", minus: "gnd", volts: s.V1 },
          { id: "V2", kind: "V", plus: "right", minus: "gnd", volts: s.V2 },
          { id: "R1", kind: "R", a: "left", b: "n", ohms: s.R1 },
          { id: "Rm", kind: "R", a: "n", b: "gnd", ohms: s.Rm },
          { id: "R2", kind: "R", a: "n", b: "right", ohms: s.R2 },
        ],
      });
      expect(solved.ok).toBe(true);
      if (!solved.ok) continue;

      const [i1, i2] = solve2x2(s.R1 + s.Rm, -s.Rm, s.V1, -s.Rm, s.Rm + s.R2, -s.V2);
      expect(i1).toBeGreaterThan(0);
      expect(i2).toBeGreaterThan(0);
      expect(i1).toBeCloseTo(solved.currents.R1!, 9);
      expect(i2).toBeCloseTo(solved.currents.R2!, 9);
      expect(s.Rm * (i1 - i2)).toBeCloseTo(solved.nodes.n!, 9);
      expect(evalWithVars(getNumStep(chargeProb, "i1").expect, s)).toBeCloseTo(i1, 9);
      expect(evalWithVars(getNumStep(chargeProb, "i2").expect, s)).toBeCloseTo(i2, 9);
      expect(evalWithVars(getNumStep(chargeProb, "vn").expect, s)).toBeCloseTo(solved.nodes.n!, 9);
    }

    const loadProb = getProblem("boss-two-sources", "two-battery-shared-load");
    for (const s of BOSS_SHARED_LOAD_SETS) {
      const solved = solveDC({
        ground: "gnd",
        elements: [
          { id: "V1", kind: "V", plus: "left", minus: "gnd", volts: s.V1 },
          { id: "V2", kind: "V", plus: "right", minus: "gnd", volts: s.V2 },
          { id: "R1", kind: "R", a: "left", b: "n", ohms: s.R1 },
          { id: "Rm", kind: "R", a: "n", b: "gnd", ohms: s.Rm },
          { id: "R2", kind: "R", a: "right", b: "n", ohms: s.R2 },
        ],
      });
      expect(solved.ok).toBe(true);
      if (!solved.ok) continue;

      const [i1, i2cw] = solve2x2(s.R1 + s.Rm, -s.Rm, s.V1, -s.Rm, s.Rm + s.R2, -s.V2);
      const i2Out = -i2cw;
      expect(i1).toBeGreaterThan(0);
      expect(i2Out).toBeGreaterThan(0);
      expect(i1).toBeCloseTo(solved.currents.R1!, 9);
      expect(i2Out).toBeCloseTo(solved.currents.R2!, 9);
      expect(i1 + i2Out).toBeCloseTo(solved.currents.Rm!, 9);
      expect(evalWithVars(getNumStep(loadProb, "vn").expect, s)).toBeCloseTo(solved.nodes.n!, 9);
      expect(evalWithVars(getNumStep(loadProb, "i1").expect, s)).toBeCloseTo(i1, 9);
      expect(evalWithVars(getNumStep(loadProb, "i2").expect, s)).toBeCloseTo(i2Out, 9);
    }
  });
});

describe("chapter 6 play-through", () => {
  it("voids XP when the solution is shown and persists badge + boss bonus", () => {
    expect(xpForHints(0, true)).toBe(0);
    const storage = memory();
    const store = createStore(storage);
    store.noteReveal();
    store.award("linear-systems/two-node-kcl:shown:1", xpForHints(2, true));
    expect(store.get().xp).toBe(0);

    let expected = 0;
    for (const lesson of linearSystemsChapter.lessons) {
      for (const problem of lesson.problems ?? []) {
        const gain = problem.steps.length * 24;
        expected += gain;
        store.award(`${lessonKey(linearSystemsChapter.id, lesson.id)}:${problem.id}:1`, gain);
      }
      store.completeLesson(
        lessonKey(linearSystemsChapter.id, lesson.id),
        lesson.boss ? linearSystemsChapter.id : undefined,
      );
    }
    store.award(`${lessonKey(linearSystemsChapter.id, "boss-two-sources")}:boss-bonus`, LINEAR_SYSTEMS_BOSS_BONUS);
    expected += LINEAR_SYSTEMS_BOSS_BONUS;
    const reloaded = createStore(storage);
    expect(reloaded.get().xp).toBe(expected);
    expect(reloaded.get().badges).toContain("linear-systems");
    expect(reloaded.get().lessons).toContain("linear-systems/boss-two-sources");
  });
});

describe("chapter 6 art slots", () => {
  it("ships original token-styled svg with role=img and aria-label for every scene and the badge", () => {
    for (const svg of ART) {
      expect(svg).toContain('role="img"');
      expect(svg).toContain('aria-label="');
      expect(svg).toContain("var(--accent)");
      expect(svg).toContain("var(--ink)");
      expect(svg).not.toMatch(/#[0-9a-fA-F]{3,8}/);
      expect(svg).not.toMatch(/<script/i);
      expect(svg).not.toMatch(/UAH|Calhoun/);
    }
  });
});

function memory() {
  const saved = new Map<string, string>();
  return {
    getItem: (key: string) => saved.get(key) ?? null,
    setItem: (key: string, value: string) => {
      saved.set(key, value);
    },
    removeItem: (key: string) => {
      saved.delete(key);
    },
  };
}

function getProblem(lessonId: string, problemId: string): Problem {
  const lesson = linearSystemsChapter.lessons.find((item) => item.id === lessonId);
  const found = lesson?.problems?.find((item) => item.id === problemId);
  if (!found) throw new Error(`${lessonId}/${problemId}`);
  return found;
}

function getNumStep(item: Problem, id: string): NumStep {
  const step = item.steps.find((entry) => entry.id === id);
  if (!step || step.kind !== "number") throw new Error(id);
  return step;
}
