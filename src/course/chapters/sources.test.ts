import { describe, expect, it } from "vitest";
import badgeSvg from "../../../public/art/chapter-06/badge.svg?raw";
import balanceSvg from "../../../public/art/chapter-06/balance.svg?raw";
import deskSvg from "../../../public/art/chapter-06/desk.svg?raw";
import listeniSvg from "../../../public/art/chapter-06/listeni.svg?raw";
import listenvSvg from "../../../public/art/chapter-06/listenv.svg?raw";
import signSvg from "../../../public/art/chapter-06/sign.svg?raw";
import twolineSvg from "../../../public/art/chapter-06/twoline.svg?raw";
import { gradeAnswer, within } from "../../lib/answers";
import { buildAndSolve } from "../../lib/bench";
import { evalWithVars } from "../../lib/expr";
import { fill } from "../../lib/format";
import { createStore, earnedBossBonus, solutionUnlocked, xpForHints } from "../../lib/progress";
import { makeRng } from "../../lib/rng";
import { solveDC } from "../../lib/solver";
import { CHAPTERS, lessonKey } from "../catalog";
import type { NumStep, Problem } from "../types";
import { SOURCE_MISSIONS, SOURCE_PROBES } from "./sources-missions";
import { SOURCES_BOSS_BONUS, SOURCES_FOOTER, sourcesChapter } from "./sources";

const ART = [signSvg, balanceSvg, listenvSvg, listeniSvg, twolineSvg, deskSvg, badgeSvg];

describe("chapter 6 content", () => {
  it("sits in front of linear systems and leaves that outline in place", () => {
    const ids = CHAPTERS.map((chapter) => chapter.id);
    expect(ids.indexOf("sources")).toBe(ids.indexOf("kirchhoff") + 1);
    const linear = CHAPTERS.find((chapter) => chapter.id === "linear-systems");
    expect(linear).toBeTruthy();
    expect(linear?.number).toBe(7);
    expect(linear?.lessons.every((lesson) => lesson.kind === "outline")).toBe(true);
    expect(sourcesChapter.number).toBe(6);
    expect(CHAPTERS.filter((chapter) => chapter.number === 6).map((chapter) => chapter.id)).toEqual(["sources"]);
  });

  it("is playable end to end and carries the companion line", () => {
    expect(sourcesChapter.lessons.map((lesson) => lesson.id)).toEqual([
      "sign",
      "balance",
      "voltage-controlled",
      "current-controlled",
      "two-equations",
      "boss-desk",
    ]);
    expect(sourcesChapter.lessons.every((lesson) => lesson.kind === "play")).toBe(true);
    expect(sourcesChapter.lessons.at(-1)?.boss).toBe(true);
    expect(sourcesChapter.tutorGate).toBe(true);
    expect(sourcesChapter.badge).toBe("Source Keeper");
    const blob = JSON.stringify(sourcesChapter);
    expect(blob).toContain(SOURCES_FOOTER);
    expect(blob).not.toMatch(/UAH|Calhoun|EE\s?\d|MA\s?\d/i);
    const benches = sourcesChapter.lessons.filter((lesson) => lesson.bench).map((lesson) => lesson.bench);
    expect(benches).toEqual(["balance-probe", "vcvs-probe", "cccs-probe", "desk-boss"]);
    for (const lesson of sourcesChapter.lessons) {
      expect(lesson.blocks?.some((block) => block.type === "art")).toBe(true);
      if (lesson.boss) {
        expect(lesson.problems?.[0]?.steps.length).toBeGreaterThanOrEqual(4);
      } else {
        expect(lesson.problems?.length).toBeGreaterThanOrEqual(4);
      }
    }
  });

  it("gives every step a hint ladder, a solution, and a targeted miss", () => {
    for (const lesson of sourcesChapter.lessons) {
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
    for (const lesson of sourcesChapter.lessons) {
      for (const problem of lesson.problems ?? []) {
        for (let seed = 1; seed <= 8; seed += 1) {
          const vars = problem.generate(makeRng(seed));
          for (const value of Object.values(vars)) expect(Number.isFinite(value)).toBe(true);
          for (const step of problem.steps) {
            if (step.kind !== "number") continue;
            const expected = evalWithVars(step.expect, vars);
            expect(Number.isFinite(expected), `${lesson.id}/${step.id}`).toBe(true);
            const graded = gradeAnswer(String(expected), expected, { unit: step.unit });
            expect(graded.status, `${lesson.id}/${problem.id}/${step.id}`).toBe("correct");
            for (const mistake of step.mistakes ?? []) {
              const wrong = evalWithVars(mistake.value, vars);
              expect(within(wrong, expected), `${lesson.id} ${step.id} ${mistake.value} ~ ${expected}`).toBe(false);
              const miss = gradeAnswer(String(wrong), expected, { unit: step.unit }, [{ value: wrong, message: mistake.message }]);
              expect(miss.status).toBe("wrong");
              if (miss.status === "wrong") expect(miss.message).toBe(mistake.message);
            }
          }
        }
      }
    }
  });

  it("no hint contains the step's expected answer", () => {
    for (const lesson of sourcesChapter.lessons) {
      for (const problem of lesson.problems ?? []) {
        for (let seed = 1; seed <= 8; seed += 1) {
          const vars = problem.generate(makeRng(seed));
          for (const step of problem.steps) {
            const hints = step.hints.map((hint) => fill(hint, vars));
            if (step.kind === "choice") {
              const label = step.choices.find((choice) => choice.id === step.correct)?.label ?? "";
              for (const hint of hints) {
                expect(hint.toLowerCase().includes(label.toLowerCase()), `${lesson.id}/${step.id}: ${hint}`).toBe(false);
              }
              continue;
            }
            const expected = evalWithVars(step.expect, vars);
            for (const hint of hints) {
              const leaked = leakedToken(hint, expected, step.unit);
              expect(leaked, `${lesson.id}/${problem.id}/${step.id} hint leaked ${leaked} for ${expected}`).toBeNull();
            }
          }
        }
      }
    }
  });
});

describe("chapter 6 agrees with the solver and the bench", () => {
  it("matches the fixed probes, including the boss power balance", () => {
    const balance = buildAndSolve(SOURCE_PROBES.balance.parts, SOURCE_PROBES.balance.wires);
    expect(balance.ok).toBe(true);
    if (!balance.ok) return;
    expect(Math.abs(balance.parts.find((row) => row.id === "probe")!.current)).toBeCloseTo(0.04, 4);
    expect(SOURCE_MISSIONS["balance-probe"]!.check(balance).ok).toBe(true);

    const vcvs = buildAndSolve(SOURCE_PROBES.vcvs.parts, SOURCE_PROBES.vcvs.wires);
    expect(vcvs.ok).toBe(true);
    if (!vcvs.ok) return;
    expect(vcvs.parts.find((row) => row.id === "probe")!.voltage).toBeCloseTo(4, 3);
    expect(SOURCE_MISSIONS["vcvs-probe"]!.check(vcvs).ok).toBe(true);

    const cccs = buildAndSolve(SOURCE_PROBES.cccs.parts, SOURCE_PROBES.cccs.wires);
    expect(cccs.ok).toBe(true);
    if (!cccs.ok) return;
    expect(Math.abs(cccs.parts.find((row) => row.id === "probe")!.current)).toBeCloseTo(0.06, 4);
    expect(SOURCE_MISSIONS["cccs-probe"]!.check(cccs).ok).toBe(true);

    const desk = buildAndSolve(SOURCE_PROBES.desk.parts, SOURCE_PROBES.desk.wires);
    expect(desk.ok).toBe(true);
    if (!desk.ok) return;
    expect(desk.parts.find((row) => row.id === "probe")!.voltage).toBeCloseTo(2.5, 3);
    expect(desk.parts.find((row) => row.id === "r")!.power).toBeCloseTo(0.0625, 3);
    expect(SOURCE_MISSIONS["desk-boss"]!.check(desk).ok).toBe(true);

    const hand = solveDC({
      ground: "0",
      elements: [
        { id: "vs", kind: "V", plus: "top", minus: "0", volts: 10 },
        { id: "r", kind: "R", a: "top", b: "mid", ohms: 100 },
        { id: "d", kind: "VCVS", plus: "mid", minus: "0", cp: "top", cm: "mid", gain: 3 },
      ],
    });
    expect(hand.ok).toBe(true);
    if (!hand.ok) return;
    const boss = problem("boss-desk", "amp");
    const vars = boss.generate(makeRng(1));
    expect(evalWithVars(numberStep(boss, "i").expect, vars)).toBeCloseTo(hand.currents.r ?? NaN, 6);
    expect(evalWithVars(numberStep(boss, "vr").expect, vars)).toBeCloseTo((hand.nodes.top ?? 0) - (hand.nodes.mid ?? 0), 6);
    expect(evalWithVars(numberStep(boss, "sum").expect, vars)).toBeCloseTo(0, 8);
  });
});

describe("chapter 6 play-through", () => {
  it("keeps Show me shut until a try, then voids the problem's XP", () => {
    expect(solutionUnlocked(0, true)).toBe(false);
    expect(solutionUnlocked(1, true)).toBe(true);
    expect(xpForHints(0, true)).toBe(0);
    expect(xpForHints(2, true)).toBe(0);
    const storage = memory();
    const store = createStore(storage);
    store.noteReveal();
    store.award("sources/sign:shown:1", xpForHints(0, true));
    expect(store.get().reveals).toBe(1);
    expect(store.get().xp).toBe(0);
    expect(earnedBossBonus(store.get(), lessonKey("sources", "boss-desk"))).toBe(false);
  });

  it("pays the boss bonus only after a boss step solved without Show me", () => {
    const storage = memory();
    const store = createStore(storage);
    const prefix = lessonKey(sourcesChapter.id, "boss-desk");
    expect(earnedBossBonus(store.get(), prefix)).toBe(false);
    store.noteReveal();
    store.award(`${prefix}:amp:1`, 0);
    expect(earnedBossBonus(store.get(), prefix)).toBe(false);
    store.noteClean(`${prefix}:amp:i`);
    expect(earnedBossBonus(store.get(), prefix)).toBe(true);
    store.award(`${prefix}:boss-bonus`, SOURCES_BOSS_BONUS);
    const reloaded = createStore(storage);
    expect(reloaded.get().xp).toBe(SOURCES_BOSS_BONUS);
    expect(reloaded.get().cleanSteps).toContain(`${prefix}:amp:i`);
  });

  it("awards the badge and keeps the record after a reload", () => {
    const storage = memory();
    const store = createStore(storage);
    let expected = 0;
    for (const lesson of sourcesChapter.lessons) {
      for (const problem of lesson.problems ?? []) {
        const gain = problem.steps.length * 24;
        expected += gain;
        store.award(`${lessonKey(sourcesChapter.id, lesson.id)}:${problem.id}:1`, gain);
        store.noteClean(`${lessonKey(sourcesChapter.id, lesson.id)}:${problem.id}:${problem.steps[0]!.id}`);
      }
      store.completeLesson(lessonKey(sourcesChapter.id, lesson.id), lesson.boss ? sourcesChapter.id : undefined);
    }
    const bossKey = lessonKey(sourcesChapter.id, "boss-desk");
    expect(earnedBossBonus(store.get(), bossKey)).toBe(true);
    store.award(`${bossKey}:boss-bonus`, SOURCES_BOSS_BONUS);
    expected += SOURCES_BOSS_BONUS;
    const reloaded = createStore(storage);
    expect(reloaded.get().xp).toBe(expected);
    expect(reloaded.get().badges).toContain("sources");
    expect(reloaded.get().lessons).toContain("sources/boss-desk");
    expect(reloaded.get().streak).toBeGreaterThan(0);
  });
});

describe("chapter 6 art slots", () => {
  it("ships a swappable svg for every scene and the badge", () => {
    for (const svg of ART) {
      expect(svg).toContain('role="img"');
      expect(svg).toContain("var(--accent)");
      expect(svg).toContain("var(--ink)");
      expect(svg).not.toMatch(/#[0-9a-fA-F]{3,8}/);
      expect(svg).not.toMatch(/<script/i);
      expect(svg).not.toMatch(/UAH|Calhoun/i);
    }
  });
});

function leakedToken(hint: string, expected: number, unit: string): string | null {
  const tokens = hint.match(/[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?(?:\s*[a-zA-ZΩµμ]+)?/g) ?? [];
  for (const token of tokens) {
    const graded = gradeAnswer(token.trim(), expected, { unit });
    if (graded.status === "correct") return token.trim();
  }
  return null;
}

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
  const lesson = sourcesChapter.lessons.find((item) => item.id === lessonId);
  const found = lesson?.problems?.find((item) => item.id === problemId);
  if (!found) throw new Error(`${lessonId}/${problemId}`);
  return found;
}

function numberStep(item: Problem, id: string): NumStep {
  const step = item.steps.find((entry) => entry.id === id);
  if (!step || step.kind !== "number") throw new Error(id);
  return step;
}
