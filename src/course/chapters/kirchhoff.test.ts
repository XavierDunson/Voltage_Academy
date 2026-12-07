import { describe, expect, it } from "vitest";
import badgeSvg from "../../../public/art/chapter-05/badge.svg?raw";
import junctionSvg from "../../../public/art/chapter-05/junction.svg?raw";
import loopSvg from "../../../public/art/chapter-05/loopwalk.svg?raw";
import splitiSvg from "../../../public/art/chapter-05/spliti.svg?raw";
import splitvSvg from "../../../public/art/chapter-05/splitv.svg?raw";
import stripSvg from "../../../public/art/chapter-05/strip.svg?raw";
import twolawsSvg from "../../../public/art/chapter-05/twolaws.svg?raw";
import { gradeAnswer, within } from "../../lib/answers";
import { buildAndSolve } from "../../lib/bench";
import { evalWithVars } from "../../lib/expr";
import { currentDivider, kclRemainder, nodeVoltage, parallelResistance, voltageDivider } from "../../lib/kirchhoff";
import { createStore, solutionUnlocked, xpForHints } from "../../lib/progress";
import { makeRng } from "../../lib/rng";
import { CHAPTERS, lessonKey } from "../catalog";
import { PROBE_CIRCUITS } from "./kirchhoff-missions";
import { KIRCHHOFF_BOSS_BONUS, KIRCHHOFF_FOOTER, kirchhoffChapter } from "./kirchhoff";
import type { NumStep, Problem } from "../types";

const ART = [junctionSvg, loopSvg, splitvSvg, splitiSvg, twolawsSvg, stripSvg, badgeSvg];

describe("chapter 5 content", () => {
  it("replaces the dividers outline and keeps a single Kirchhoff chapter", () => {
    const ids = CHAPTERS.map((chapter) => chapter.id);
    expect(ids.filter((id) => id === "kirchhoff")).toEqual(["kirchhoff"]);
    expect(ids).not.toContain("dividers");
    expect(ids.indexOf("kirchhoff")).toBe(ids.indexOf("networks") + 1);
    expect(kirchhoffChapter.number).toBe(5);
    expect(CHAPTERS.find((chapter) => chapter.id === "linear-systems")).toBeTruthy();
  });

  it("is playable end to end and carries the companion line", () => {
    expect(kirchhoffChapter.lessons.map((lesson) => lesson.id)).toEqual([
      "kcl",
      "kvl",
      "voltage-divider",
      "current-divider",
      "both-laws",
      "boss-strip",
    ]);
    expect(kirchhoffChapter.lessons.every((lesson) => lesson.kind === "play")).toBe(true);
    expect(kirchhoffChapter.lessons.at(-1)?.boss).toBe(true);
    const blob = JSON.stringify(kirchhoffChapter);
    expect(blob).toContain(KIRCHHOFF_FOOTER);
    expect(blob).not.toMatch(/UAH|Calhoun|EE\s?\d|MA\s?\d/);
    for (const lesson of kirchhoffChapter.lessons) {
      expect(lesson.blocks?.some((block) => block.type === "art")).toBe(true);
      expect(lesson.problems?.length).toBeGreaterThanOrEqual(1);
    }
  });

  it("gives every step a hint ladder, a solution, and a targeted miss", () => {
    for (const lesson of kirchhoffChapter.lessons) {
      for (const problem of lesson.problems ?? []) {
        expect(problem.steps.length).toBeGreaterThan(0);
        for (const step of problem.steps) {
          expect(step.hints).toHaveLength(3);
          expect(step.solution.trim().length).toBeGreaterThan(8);
          if (step.kind === "choice") {
            const wrongIds = step.choices.filter((choice) => choice.id !== step.correct).map((choice) => choice.id);
            expect(wrongIds.length).toBeGreaterThan(0);
            for (const id of wrongIds) expect(step.wrong[id]?.length).toBeGreaterThan(8);
          } else {
            expect(step.mistakes?.length).toBeGreaterThan(0);
          }
        }
      }
    }
  });

  it("draws solvable numbers from every seed, and misses are actually wrong", () => {
    for (const lesson of kirchhoffChapter.lessons) {
      for (const problem of lesson.problems ?? []) {
        for (let seed = 1; seed <= 8; seed += 1) {
          const vars = problem.generate(makeRng(seed));
          for (const value of Object.values(vars)) expect(Number.isFinite(value)).toBe(true);
          for (const step of problem.steps) {
            if (step.kind !== "number") continue;
            const expected = evalWithVars(step.expect, vars);
            expect(Number.isFinite(expected)).toBe(true);
            expect(expected).toBeGreaterThanOrEqual(0);
            const graded = gradeAnswer(String(expected), expected, { unit: step.unit });
            expect(graded.status, `${lesson.id}/${problem.id}/${step.id}`).toBe("correct");
            for (const mistake of step.mistakes ?? []) {
              const wrong = evalWithVars(mistake.value, vars);
              expect(within(wrong, expected), `${lesson.id} ${step.id} ${mistake.value}`).toBe(false);
              const miss = gradeAnswer(String(wrong), expected, { unit: step.unit }, [{ value: wrong, message: mistake.message }]);
              expect(miss.status).toBe("wrong");
              if (miss.status === "wrong") expect(miss.message).toBe(mistake.message);
            }
          }
        }
      }
    }
  });
});

describe("chapter 5 agrees with the solver and the bench", () => {
  it("matches the divider and junction helpers on fixed probes", () => {
    const divider = problem("voltage-divider", "guided-probe");
    const vars = divider.generate(makeRng(1));
    const step = numberStep(divider, "vout");
    expect(evalWithVars(step.expect, vars)).toBeCloseTo(voltageDivider(vars.Vin!, vars.R1!, vars.R2!), 9);

    const split = problem("current-divider", "guided-probe");
    const splitVars = split.generate(makeRng(1));
    const total = splitVars.V! / splitVars.R1! + splitVars.V! / splitVars.R2!;
    expect(evalWithVars(numberStep(split, "i1").expect, splitVars)).toBeCloseTo(currentDivider(total, splitVars.R1!, splitVars.R2!), 9);

    const node = problem("both-laws", "guided-probe");
    const nodeVars = node.generate(makeRng(1));
    expect(evalWithVars(numberStep(node, "vnode").expect, nodeVars)).toBeCloseTo(nodeVoltage(12, 10, [30, 60]), 9);

    const boss = problem("boss-strip", "strip");
    const bossVars = boss.generate(makeRng(1));
    expect(evalWithVars(numberStep(boss, "rp").expect, bossVars)).toBeCloseTo(parallelResistance([30, 60, 60]), 9);
    expect(evalWithVars(numberStep(boss, "vstrip").expect, bossVars)).toBeCloseTo(7.2, 9);
    expect(evalWithVars(numberStep(boss, "icord").expect, bossVars)).toBeCloseTo(0.48, 9);
    expect(evalWithVars(numberStep(boss, "icharger").expect, bossVars)).toBeCloseTo(0.12, 9);
    expect(kclRemainder([0.48], [0.24, 0.12, 0.12])).toBeCloseTo(0, 9);
  });

  it("probes the same numbers the lessons predict", () => {
    const checks: { id: keyof typeof PROBE_CIRCUITS; probe: string; value: number; kind: "current" | "voltage" }[] = [
      { id: "kcl", probe: "probe", value: 0.012, kind: "current" },
      { id: "kvl", probe: "probe", value: 8, kind: "voltage" },
      { id: "divider", probe: "probe", value: 3, kind: "voltage" },
      { id: "current", probe: "probe", value: 0.012, kind: "current" },
      { id: "node", probe: "probe", value: 8, kind: "voltage" },
      { id: "strip", probe: "probe", value: 0.48, kind: "current" },
    ];
    for (const check of checks) {
      const circuit = PROBE_CIRCUITS[check.id];
      const solved = buildAndSolve(circuit.parts, circuit.wires);
      expect(solved.ok, check.id).toBe(true);
      if (!solved.ok) continue;
      const row = solved.parts.find((part) => part.id === check.probe);
      const got = check.kind === "current" ? row?.current : row?.voltage;
      expect(Math.abs(got ?? NaN), check.id).toBeCloseTo(check.value, 3);
    }
    const strip = buildAndSolve(PROBE_CIRCUITS.strip.parts, PROBE_CIRCUITS.strip.wires);
    expect(strip.ok).toBe(true);
    if (!strip.ok) return;
    expect(Math.abs(strip.parts.find((part) => part.id === "lamp")!.voltage)).toBeCloseTo(nodeVoltage(12, 10, [30, 60, 60]), 3);
  });
});

describe("chapter 5 play-through", () => {
  it("keeps the solution locked until a try, then spends the star", () => {
    expect(solutionUnlocked(0, true)).toBe(false);
    expect(solutionUnlocked(1, true)).toBe(true);
    expect(solutionUnlocked(0, false)).toBe(true);
    expect(xpForHints(0, true)).toBe(0);
    const storage = memory();
    const store = createStore(storage);
    store.noteReveal();
    store.award("kirchhoff/kcl:shown:1", xpForHints(2, true));
    expect(store.get().reveals).toBe(1);
    expect(store.get().xp).toBe(0);
  });

  it("awards the badge and boss bonus, and the record survives a reload", () => {
    const storage = memory();
    const store = createStore(storage);
    let expected = 0;
    for (const lesson of kirchhoffChapter.lessons) {
      for (const problem of lesson.problems ?? []) {
        const gain = problem.steps.length * 24;
        expected += gain;
        store.award(`${lessonKey(kirchhoffChapter.id, lesson.id)}:${problem.id}:1`, gain);
      }
      store.completeLesson(lessonKey(kirchhoffChapter.id, lesson.id), lesson.boss ? kirchhoffChapter.id : undefined);
    }
    store.award(`${lessonKey(kirchhoffChapter.id, "boss-strip")}:boss-bonus`, KIRCHHOFF_BOSS_BONUS);
    expected += KIRCHHOFF_BOSS_BONUS;
    const reloaded = createStore(storage);
    expect(reloaded.get().xp).toBe(expected);
    expect(reloaded.get().badges).toContain("kirchhoff");
    expect(reloaded.get().lessons).toContain("kirchhoff/boss-strip");
    expect(reloaded.get().streak).toBeGreaterThan(0);
  });
});

describe("chapter 5 art slots", () => {
  it("ships a swappable svg for every scene and the badge", () => {
    for (const svg of ART) {
      expect(svg).toContain('role="img"');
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

function problem(lessonId: string, problemId: string): Problem {
  const lesson = kirchhoffChapter.lessons.find((item) => item.id === lessonId);
  const found = lesson?.problems?.find((item) => item.id === problemId);
  if (!found) throw new Error(`${lessonId}/${problemId}`);
  return found;
}

function numberStep(item: Problem, id: string): NumStep {
  const step = item.steps.find((entry) => entry.id === id);
  if (!step || step.kind !== "number") throw new Error(id);
  return step;
}
