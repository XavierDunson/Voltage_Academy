import { describe, expect, it } from "vitest";
import { gradeAnswer, toleranceFor, within } from "../lib/answers";
import { fill } from "../lib/format";
import { evalWithVars } from "../lib/expr";
import { createStore, revealAllowed, starsForHints, xpForHints } from "../lib/progress";
import { makeRng } from "../lib/rng";
import { CHAPTERS, isLessonOpen, lessonKey } from "./catalog";
import { electricChapter } from "./chapters/em-fields";
import { faradayChapter } from "./chapters/em-faraday";
import { magneticChapter } from "./chapters/em-magnetic";
import {
  K,
  MU0,
  WIRE_K,
  averageEmf,
  capacitorEnergy,
  cm2ToM2,
  coulombMagnitude,
  flux,
  generatorEmf,
  generatorPeak,
  longWireField,
  lorentz,
  plateCapacitance,
  pointField,
  pointPotential,
  slidingBarEmf,
  solenoidField,
  solenoidInductance,
  transformerVoltage,
  uniformField,
  wireForce,
  deg,
} from "./em/physics";
import { COMPANION_LINE } from "./preview";
import { unitFor } from "../ui/theme/units";
import type { Chapter, ChoiceStep, NumStep, Problem } from "./types";

const FIELD_CHAPTERS = [electricChapter, magneticChapter, faradayChapter];

describe("field physics", () => {
  it("matches the textbook special cases", () => {
    expect(coulombMagnitude(2e-6, 2e-6, 0.2)).toBeCloseTo(0.9, 8);
    expect(pointField(2e-6, 0.2)).toBeCloseTo(450000, 4);
    expect(pointPotential(2e-6, 0.2)).toBeCloseTo(90000, 4);
    expect(uniformField(12, 0.002)).toBeCloseTo(6000, 6);
    expect(plateCapacitance(0.01, 0.001)).toBeCloseTo(8.85e-11, 16);
    expect(capacitorEnergy(8.85e-11, 10)).toBeCloseTo(0.5 * 8.85e-11 * 100, 18);
    expect(lorentz(4e-6, 500, 0.2, Math.PI / 2)).toBeCloseTo(4e-4, 10);
    expect(lorentz(4e-6, 500, 0.2, 0)).toBe(0);
    expect(wireForce(2, 0.5, 0.1, Math.PI / 2)).toBeCloseTo(0.1, 8);
    expect(longWireField(5, 0.02)).toBeCloseTo(5e-5, 12);
    expect(WIRE_K).toBeCloseTo(MU0 / (2 * Math.PI), 16);
    expect(longWireField(5, 0.02)).toBeCloseTo((WIRE_K * 5) / 0.02, 12);
    expect(solenoidField(1000, 2)).toBeCloseTo(MU0 * 2000, 10);
    expect(solenoidInductance(1000, 2e-4, 0.1)).toBeCloseTo(MU0 * 1e6 * 2e-4 * 0.1, 12);
    expect(flux(0.5, 0.02, 0)).toBeCloseTo(0.01, 8);
    expect(flux(0.5, 0.02, deg(60))).toBeCloseTo(0.005, 8);
    expect(averageEmf(40, 0.01, 0.02)).toBeCloseTo(20, 8);
    expect(slidingBarEmf(0.5, 0.2, 4)).toBeCloseTo(0.4, 8);
    expect(generatorPeak(100, 0.2, 0.01, 10)).toBeCloseTo(4 * Math.PI, 8);
    expect(generatorEmf(100, 0.2, 0.01, 10, deg(90))).toBeCloseTo(generatorPeak(100, 0.2, 0.01, 10), 8);
    expect(generatorEmf(100, 0.2, 0.01, 10, 0)).toBeCloseTo(0, 8);
    expect(transformerVoltage(120, 600, 30)).toBeCloseTo(6, 8);
    expect(cm2ToM2(100)).toBeCloseTo(0.01, 8);
    expect(K).toBe(9e9);
  });
});

describe("field chapter content", () => {
  it("keeps school names and course numbers out of the chapters", () => {
    const banned = [/UAH/i, /Calhoun/i, /\bEE\s*\d{3}\b/, /\bPH\s*\d{3}\b/, /\bMA\s*\d{3}\b/];
    for (const text of texts(FIELD_CHAPTERS)) {
      for (const rule of banned) expect(text, text.slice(0, 80)).not.toMatch(rule);
    }
  });

  it("states the companion line exactly", () => {
    expect(COMPANION_LINE).toBe("Voltage Academy is a practice companion to your college coursework, not a replacement for it.");
  });

  it("gives every playable lesson a hint ladder, a solution, and a targeted miss", () => {
    const leaks: string[] = [];
    for (const chapter of FIELD_CHAPTERS) {
      expect(chapter.number).toBeGreaterThanOrEqual(35);
      expect(chapter.badge).toBeTruthy();
      const playable = chapter.lessons.filter((lesson) => lesson.kind === "play");
      expect(playable.length).toBe(6);
      expect(playable.filter((lesson) => lesson.boss)).toHaveLength(1);
      expect(playable.at(-1)?.boss).toBe(true);
      for (const lesson of playable) {
        expect(lesson.blocks?.length ?? 0).toBeGreaterThan(0);
        const problems = lesson.problems ?? [];
        expect(problems.length).toBeGreaterThanOrEqual(lesson.boss ? 1 : 3);
        if (lesson.boss) expect(problems[0]!.steps.length).toBeGreaterThanOrEqual(4);
        for (const problem of problems) {
          for (let seed = 1; seed <= 4; seed++) checkProblem(chapter, problem, seed, leaks);
        }
      }
    }
    expect(leaks, leaks.slice(0, 40).join("\n")).toEqual([]);
  });

  it("is wired into the path after the earlier chapters, in unit order", () => {
    const ids = CHAPTERS.map((chapter) => chapter.id);
    expect(ids.slice(-3)).toEqual(["efields", "bfields", "faraday"]);
    const electric = CHAPTERS.find((chapter) => chapter.id === "efields")!;
    const magnetic = CHAPTERS.find((chapter) => chapter.id === "bfields")!;
    const first = electric.lessons[0]!;
    const second = electric.lessons[1]!;
    const eIdx = ids.indexOf("efields");
    const prevWithBoss = [...CHAPTERS].slice(0, eIdx).reverse().find((c) => c.lessons.some((l) => l.boss))!;
    const prevBossKey = lessonKey(prevWithBoss.id, prevWithBoss.lessons.find((l) => l.boss)!.id);
    expect(isLessonOpen(electric, first, [])).toBe(false);
    expect(isLessonOpen(electric, first, ["networks/boss-combo"])).toBe(false);
    expect(isLessonOpen(electric, first, ["kirchhoff/boss-strip"])).toBe(false);
    expect(isLessonOpen(electric, first, ["linear-systems/boss-two-sources"])).toBe(false);
    expect(isLessonOpen(electric, first, ["equivalents/boss-black-box"])).toBe(false);
    expect(isLessonOpen(electric, first, ["storage/boss-rc-time"])).toBe(false);
    expect(isLessonOpen(electric, first, ["ac/boss-scope"])).toBe(false);
    expect(isLessonOpen(electric, first, ["digital-blocks/boss-mini-alu"])).toBe(true);
    expect(isLessonOpen(electric, second, ["digital-blocks/boss-mini-alu"])).toBe(false);
    expect(isLessonOpen(magnetic, magnetic.lessons[0]!, ["digital-blocks/boss-mini-alu"])).toBe(false);
    expect(isLessonOpen(electric, first, ["boolean-gates/boss-alarm-panel"])).toBe(true);
    expect(isLessonOpen(electric, second, ["boolean-gates/boss-alarm-panel"])).toBe(false);
    expect(isLessonOpen(magnetic, magnetic.lessons[0]!, ["boolean-gates/boss-alarm-panel"])).toBe(false);
    expect(isLessonOpen(magnetic, magnetic.lessons[0]!, [lessonKey("efields", "boss-poster")])).toBe(true);
    expect(unitFor("efields")).toBe("I");
    expect(unitFor("bfields")).toBe("I");
    expect(unitFor("faraday")).toBe("I");
    expect(unitFor("not-a-chapter")).toBe("A");
  });
});

describe("scripted play-through", () => {
  it("clears every field lesson, awards the badges, and keeps them after a reload", () => {
    const memory = new Map<string, string>();
    const storage = {
      getItem: (key: string) => memory.get(key) ?? null,
      setItem: (key: string, value: string) => {
        memory.set(key, value);
      },
      removeItem: (key: string) => {
        memory.delete(key);
      },
    };
    const store = createStore(storage);
    let xp = 0;
    for (const chapter of FIELD_CHAPTERS) {
      for (const lesson of chapter.lessons) {
        for (const problem of lesson.problems ?? []) {
          const vars = problem.generate(makeRng(11));
          let bank = 0;
          for (const step of problem.steps) {
            if (step.kind === "number") {
              const expected = evalWithVars(step.expect, vars);
              const graded = gradeAnswer(String(expected), expected, { unit: step.unit });
              expect(graded.status, `${lesson.id}/${problem.id}/${step.id}`).toBe("correct");
            } else {
              expect(step.choices.some((choice) => choice.id === step.correct)).toBe(true);
            }
            bank += xpForHints(0, false);
          }
          const gained = store.award(`${lessonKey(chapter.id, lesson.id)}:${problem.id}:11`, bank).gained;
          xp += gained;
        }
        store.completeLesson(lessonKey(chapter.id, lesson.id), lesson.boss ? chapter.id : undefined);
      }
    }
    expect(store.get().xp).toBe(xp);
    expect(store.get().xp).toBeGreaterThan(0);
    expect(store.get().badges).toEqual(["efields", "bfields", "faraday"]);
    const reloaded = createStore(storage);
    expect(reloaded.get().badges).toEqual(["efields", "bfields", "faraday"]);
    expect(reloaded.get().xp).toBe(xp);
    expect(reloaded.get().lessons).toContain(lessonKey("efields", "boss-poster"));
  });

  it("spends the stars when the solution is opened, and only after an attempt", () => {
    expect(revealAllowed(0)).toBe(false);
    expect(revealAllowed(1)).toBe(true);
    expect(starsForHints(0, false)).toBe(3);
    expect(starsForHints(1, false)).toBe(2);
    expect(starsForHints(3, false)).toBe(1);
    expect(starsForHints(0, true)).toBe(0);
    expect(xpForHints(0, true)).toBe(0);
    const memory = new Map<string, string>();
    const storage = {
      getItem: (key: string) => memory.get(key) ?? null,
      setItem: (key: string, value: string) => {
        memory.set(key, value);
      },
      removeItem: (key: string) => {
        memory.delete(key);
      },
    };
    const store = createStore(storage);
    store.award("warm-up", 24);
    store.noteReveal();
    store.award("shown", xpForHints(0, true));
    expect(store.get().reveals).toBe(1);
    expect(store.get().xp).toBe(24);
  });
});

function checkProblem(chapter: Chapter, problem: Problem, seed: number, leaks: string[]) {
  const vars = problem.generate(makeRng(seed + problem.id.length * 17));
  for (const step of problem.steps) {
    expect(step.hints).toHaveLength(3);
    expect(step.hints.every((hint) => hint.length > 8)).toBe(true);
    expect(step.solution.length).toBeGreaterThan(8);
    if (step.kind === "number") checkNumber(chapter, problem, step, vars, leaks);
    else {
      checkChoice(step);
      const correct = step.choices.find((choice) => choice.id === step.correct);
      const hint = (step.hints[2] ?? "").toLowerCase();
      const label = correct?.label.toLowerCase() ?? "";
      if (label.length >= 12 && hint.includes(label)) {
        leaks.push(`${chapter.id}/${problem.id}/${step.id} hint 3 repeats the correct choice`);
      }
    }
  }
}

const SUPER: Record<string, string> = {
  "⁰": "0",
  "¹": "1",
  "²": "2",
  "³": "3",
  "⁴": "4",
  "⁵": "5",
  "⁶": "6",
  "⁷": "7",
  "⁸": "8",
  "⁹": "9",
  "⁻": "-",
  "⁺": "+",
};

/** Numbers a hint states outright. Setup words that merely name the inputs are ignored by the caller. */
function statedNumbers(text: string): number[] {
  const found: number[] = [];
  const consumed = new Array(text.length).fill(false);
  const mark = (start: number, end: number, value: number) => {
    if (consumed.slice(start, end).some(Boolean)) return;
    for (let i = start; i < end; i++) consumed[i] = true;
    if (Number.isFinite(value)) found.push(value);
  };
  const sci = /(\d+(?:\.\d+)?)\s*(?:×|x|\*)\s*10\s*(?:\^)?\s*([⁻⁺⁺⁻]?[⁰¹²³⁴⁵⁶⁷⁸⁹+-]?\d*)/gi;
  for (const match of text.matchAll(sci)) {
    const expRaw = match[2] ?? "";
    const exp = [...expRaw].map((ch) => SUPER[ch] ?? ch).join("");
    if (!exp || exp === "-" || exp === "+") continue;
    mark(match.index ?? 0, (match.index ?? 0) + match[0].length, Number(match[1]) * 10 ** Number(exp));
  }
  for (const match of text.matchAll(/(\d+(?:\.\d+)?)\s*e\s*([+-]?\d+)/gi)) {
    mark(match.index ?? 0, (match.index ?? 0) + match[0].length, Number(`${match[1]}e${match[2]}`));
  }
  for (const match of text.matchAll(/(\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)/g)) {
    const den = Number(match[2]);
    if (den === 0) continue;
    mark(match.index ?? 0, (match.index ?? 0) + match[0].length, Number(match[1]) / den);
  }
  for (const match of text.matchAll(/\d+(?:\.\d+)?/g)) {
    mark(match.index ?? 0, (match.index ?? 0) + match[0].length, Number(match[0]));
  }
  return found;
}

function answerInHint(hint: string, expected: number, vars: Record<string, number>): number | null {
  const givens = Object.values(vars);
  for (const value of statedNumbers(hint)) {
    const rel = 0.015;
    const abs = toleranceFor(expected);
    if (!within(value, expected, rel, abs)) continue;
    if (givens.some((given) => within(value, given, rel, toleranceFor(given)))) continue;
    return value;
  }
  return null;
}

function checkNumber(chapter: Chapter, problem: Problem, step: NumStep, vars: Record<string, number>, leaks: string[]) {
  const where = `${chapter.id}/${problem.id}/${step.id}`;
  const expected = evalWithVars(step.expect, vars);
  expect(Number.isFinite(expected), where).toBe(true);
  const graded = gradeAnswer(String(expected), expected, { unit: step.unit, abs: toleranceFor(expected, step.abs) });
  expect(graded.status, where).toBe("correct");
  step.hints.forEach((hint, index) => {
    const leaked = answerInHint(fill(hint, vars), expected, vars);
    if (leaked !== null) leaks.push(`${where} hint ${index + 1} states ${leaked} (answer ${expected}): ${fill(hint, vars)}`);
  });
  expect(step.mistakes?.length ?? 0, where).toBeGreaterThan(0);
  for (const mistake of step.mistakes ?? []) {
    const value = evalWithVars(mistake.value, vars);
    expect(Number.isFinite(value), `${where} mistake`).toBe(true);
    expect(mistake.message.length, where).toBeGreaterThan(12);
    const rel = step.unit === "deg" ? 0 : 0.015;
    const abs = step.unit === "deg" ? 0.6 : toleranceFor(expected, step.abs);
    expect(within(value, expected, rel, abs), `${where} collides at ${value} vs ${expected}`).toBe(false);
  }
}

function checkChoice(step: ChoiceStep) {
  expect(step.choices.some((choice) => choice.id === step.correct)).toBe(true);
  for (const choice of step.choices) {
    if (choice.id === step.correct) continue;
    expect(step.wrong[choice.id], choice.id).toBeTruthy();
  }
}

function texts(chapters: Chapter[]): string[] {
  const found: string[] = [];
  const walk = (value: unknown) => {
    if (typeof value === "string") found.push(value);
    else if (Array.isArray(value)) value.forEach(walk);
    else if (value && typeof value === "object") {
      for (const entry of Object.values(value)) {
        if (typeof entry !== "function") walk(entry);
      }
    }
  };
  chapters.forEach(walk);
  return found;
}
