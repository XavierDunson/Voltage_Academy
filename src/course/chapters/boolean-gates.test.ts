import { describe, expect, it } from "vitest";
import badgeSvg from "../../../public/art/chapter-12/badge.svg?raw";
import booleanLawsSvg from "../../../public/art/chapter-12/boolean-laws.svg?raw";
import bossInterlockSvg from "../../../public/art/chapter-12/boss-interlock.svg?raw";
import demorganSvg from "../../../public/art/chapter-12/demorgan.svg?raw";
import gateCircuitSvg from "../../../public/art/chapter-12/gate-circuit.svg?raw";
import logicGatesSvg from "../../../public/art/chapter-12/logic-gates.svg?raw";
import { gradeAnswer, toleranceFor, within } from "../../lib/answers";
import {
  areEquivalent,
  circuitTruthTable,
  countOnes,
  evalBoolExpr,
  evalCircuit,
  evalGate,
  exprTruthTable,
  type Bit,
} from "../../lib/boolean-logic";
import { evalWithVars } from "../../lib/expr";
import { fill, formatNum } from "../../lib/format";
import { bossBonusEligible, createStore, solutionUnlocked, xpForHints } from "../../lib/progress";
import { makeRng } from "../../lib/rng";
import { presentationFor, unitFor } from "../../ui/theme/units";
import { CHAPTERS, isLessonOpen, lessonKey } from "../catalog";
import type { ChoiceStep, NumStep, Problem } from "../types";
import {
  AB_PLUS_C_CIRCUIT,
  BOOLEAN_GATES_BOSS_BONUS,
  BOOLEAN_GATES_FOOTER,
  BOSS_ALARM_CIRCUIT,
  BOSS_INTERLOCK_CIRCUIT,
  NAND_NAND_CIRCUIT,
  NAND_ONLY_OR_CIRCUIT,
  XOR_OR_AND_CIRCUIT,
  booleanGatesChapter,
} from "./boolean-gates";

const HERO_ART = [logicGatesSvg, booleanLawsSvg, demorganSvg, gateCircuitSvg, bossInterlockSvg];
const ALL_ART = [...HERO_ART, badgeSvg];

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function containsStandaloneNumber(text: string, n: number): boolean {
  const candidates = new Set<string>([formatNum(n), String(n)]);
  for (const formatted of candidates) {
    const re = new RegExp(`(?<![A-Za-z0-9.])${escapeRegex(formatted)}(?![A-Za-z0-9.])`);
    if (re.test(text)) return true;
  }
  return false;
}

function getProblem(lessonId: string, problemId: string): Problem {
  const lesson = booleanGatesChapter.lessons.find((item) => item.id === lessonId);
  const found = lesson?.problems?.find((item) => item.id === problemId);
  if (!found) throw new Error(`Missing problem ${lessonId}/${problemId}`);
  return found;
}

function getNumStep(problem: Problem, id: string): NumStep {
  const step = problem.steps.find((entry) => entry.id === id);
  if (!step || step.kind !== "number") throw new Error(`Missing number step ${id}`);
  return step;
}

describe("chapter 12 metadata, placement, and copy guardrails", () => {
  it("mounts boolean-gates right after preview and before efields with Unit C presentation", () => {
    const ids = CHAPTERS.map((chapter) => chapter.id);
    expect(ids.filter((id) => id === "boolean-gates")).toEqual(["boolean-gates"]);
    expect(ids.indexOf("boolean-gates")).toBe(ids.indexOf("preview") + 1);
    expect(ids.indexOf("efields")).toBe(ids.indexOf("boolean-gates") + 1);

    expect(booleanGatesChapter.id).toBe("boolean-gates");
    expect(booleanGatesChapter.number).toBe(12);
    expect(booleanGatesChapter.title).toBe("Boolean algebra and gates");
    expect(booleanGatesChapter.art).toBe("logic-gates");
    expect(booleanGatesChapter.badge).toBe("Gate Keeper");
    expect(booleanGatesChapter.topics).toEqual([
      "Truth tables",
      "AND, OR, NOT, XOR, NAND, NOR",
      "Boolean laws",
      "De Morgan's laws",
      "Gate circuits",
    ]);

    expect(unitFor("boolean-gates")).toBe("C");
    const pres = presentationFor("boolean-gates");
    expect(pres?.gateSolution).toBe(true);
    expect(pres?.bossBonus).toBe(BOOLEAN_GATES_BOSS_BONUS);
    expect(BOOLEAN_GATES_BOSS_BONUS).toBe(48);
    expect(pres?.footer).toBe(BOOLEAN_GATES_FOOTER);
    expect(BOOLEAN_GATES_FOOTER).toBe(
      "Voltage Academy is a practice companion to your college coursework, not a replacement for it.",
    );
    expect(pres?.badgeTitle).toBe("Gate Keeper");
  });

  it("ships five playable lessons in order with a single boss at the end", () => {
    expect(booleanGatesChapter.lessons.map((lesson) => lesson.id)).toEqual([
      "truth-tables-gates",
      "boolean-laws",
      "demorgan-laws",
      "gate-circuits",
      "boss-alarm-panel",
    ]);
    expect(booleanGatesChapter.lessons.every((lesson) => lesson.kind === "play")).toBe(true);
    expect(booleanGatesChapter.lessons.at(-1)?.boss).toBe(true);
    expect(booleanGatesChapter.lessons.filter((lesson) => lesson.boss)).toHaveLength(1);

    for (const lesson of booleanGatesChapter.lessons) {
      expect(lesson.blocks?.length ?? 0).toBeGreaterThanOrEqual(4);
      expect(lesson.blocks?.some((b) => b.type === "art")).toBe(true);
      expect(lesson.problems?.length ?? 0).toBe(2);
    }

    // Unlock rules: Ch 12 unlocks once the previous boss (ac/boss-scope) is cleared
    const first = booleanGatesChapter.lessons[0]!;
    const second = booleanGatesChapter.lessons[1]!;
    expect(isLessonOpen(booleanGatesChapter, first, [])).toBe(false);
    expect(isLessonOpen(booleanGatesChapter, first, ["ac/boss-scope"])).toBe(true);
    expect(isLessonOpen(booleanGatesChapter, second, ["ac/boss-scope"])).toBe(false);
    expect(isLessonOpen(booleanGatesChapter, second, ["ac/boss-scope", "boolean-gates/truth-tables-gates"])).toBe(true);
  });

  it("contains no university names, course numbers, or browser-storage disclaimers", () => {
    const corpus = JSON.stringify({
      chapter: booleanGatesChapter,
      presentation: presentationFor("boolean-gates"),
    });
    expect(corpus).not.toMatch(/\b(UAH|Calhoun|MIT|Stanford|Harvard|EE\s?\d{3}|CPE\s?\d{3}|MA\s?\d{3}|PH\s?\d{3})\b/i);
    expect(corpus).not.toMatch(/on this browser|leaves this browser|localStorage/i);
    expect(corpus).not.toMatch(/\*\*[^*]+\*\*|\*[A-Za-z]+\*/);
  });
});

describe("chapter 12 generated problems, mistakes, and hints over 40 seeds", () => {
  it("stays solvable over 40 seeds with distinct mistakes, zero raw LaTeX in plain-text slots, and non-leaking hint 3", () => {
    for (const lesson of booleanGatesChapter.lessons) {
      for (const problem of lesson.problems ?? []) {
        for (let seed = 1; seed <= 40; seed++) {
          const vars = problem.generate(makeRng(seed));
          for (const value of Object.values(vars)) expect(Number.isFinite(value)).toBe(true);

          if (problem.schematic) {
            const spec = problem.schematic(vars);
            expect(spec.kind).toBe("logic-gates");
            expect(spec.logic?.inputs.length ?? 0).toBeGreaterThanOrEqual(2);
          }

          for (const step of problem.steps) {
            expect(step.hints).toHaveLength(3);
            const renderedHints = step.hints.map((h) => fill(h, vars));
            for (const h of renderedHints) {
              expect(h.trim().length, `${lesson.id}/${problem.id}/${step.id}`).toBeGreaterThan(10);
              expect(h, `no $ in hints ${lesson.id}/${problem.id}/${step.id}`).not.toContain("$");
            }
            expect(step.solution.trim().length).toBeGreaterThan(10);

            const hint3 = renderedHints[2]!;
            if (step.kind === "number") {
              const expected = evalWithVars(step.expect, vars);
              expect(Number.isFinite(expected), `${lesson.id}/${problem.id}/${step.id} seed ${seed}`).toBe(true);
              const abs = toleranceFor(expected, step.abs);
              const graded = gradeAnswer(String(expected), expected, { unit: step.unit, abs });
              expect(graded.status, `${lesson.id}/${problem.id}/${step.id} seed ${seed}`).toBe("correct");

              expect(step.mistakes?.length ?? 0, `${lesson.id}/${problem.id}/${step.id}`).toBeGreaterThanOrEqual(2);
              for (const mistake of step.mistakes ?? []) {
                const wrongVal = evalWithVars(mistake.value, vars);
                expect(Number.isFinite(wrongVal), `finite mistake ${lesson.id}/${problem.id}/${step.id}`).toBe(true);
                expect(
                  within(wrongVal, expected, 0.015, abs),
                  `mistake collision ${lesson.id}/${problem.id}/${step.id} (${mistake.value}=${wrongVal} vs ${expected}) seed ${seed}`,
                ).toBe(false);
                expect(mistake.message, `no $ in mistake ${lesson.id}/${problem.id}/${step.id}`).not.toContain("$");
                expect(mistake.message.trim().length).toBeGreaterThan(12);

                const miss = gradeAnswer(String(wrongVal), expected, { unit: step.unit, abs }, [
                  { value: wrongVal, message: fill(mistake.message, vars) },
                ]);
                expect(miss.status, `${lesson.id}/${problem.id}/${step.id} mistake graded wrong`).toBe("wrong");
                if (miss.status === "wrong") expect(miss.message).toBe(fill(mistake.message, vars));
              }

              expect(
                containsStandaloneNumber(hint3, expected),
                `hint 3 leaked ${expected} in ${lesson.id}/${problem.id}/${step.id} seed ${seed}: "${hint3}"`,
              ).toBe(false);
            } else {
              const cStep = step as ChoiceStep;
              expect(cStep.choices.length).toBeGreaterThanOrEqual(4);
              const correctChoice = cStep.choices.find((c) => c.id === cStep.correct);
              expect(correctChoice, `${lesson.id}/${problem.id}/${step.id} has valid correct id`).toBeTruthy();

              for (const option of cStep.choices) {
                expect(option.label, `no $ in choice label ${lesson.id}/${problem.id}/${step.id}`).not.toContain("$");
                if (option.id !== cStep.correct) {
                  const wrongMsg = cStep.wrong[option.id];
                  expect(wrongMsg, `missing wrong msg for ${option.id} in ${lesson.id}/${problem.id}/${step.id}`).toBeTruthy();
                  expect(wrongMsg, `no $ in wrong msg ${lesson.id}/${problem.id}/${step.id}`).not.toContain("$");
                }
              }

              const label = correctChoice!.label.toLowerCase();
              if (label.length >= 4) {
                expect(
                  hint3.toLowerCase().includes(label),
                  `hint 3 repeated choice "${correctChoice!.label}" in ${lesson.id}/${problem.id}/${step.id}: "${hint3}"`,
                ).toBe(false);
              }
            }
          }
        }
      }
    }
  });
});

describe("chapter 12 independent Boolean-logic verification", () => {
  it("verifies Lesson 1 gate outputs and 3-input truth-table row count", () => {
    const p1 = getProblem("truth-tables-gates", "truth-table-size-and-gates");
    for (let seed = 1; seed <= 25; seed++) {
      const vars = p1.generate(makeRng(seed));
      const A = vars.A as Bit;
      const B = vars.B as Bit;
      expect(evalWithVars(getNumStep(p1, "rows").expect, vars)).toBe(2 ** vars.n!);
      expect(evalWithVars(getNumStep(p1, "xor-bit").expect, vars)).toBe(evalGate("XOR", [A, B]));
      expect(evalWithVars(getNumStep(p1, "nand-bit").expect, vars)).toBe(evalGate("NAND", [A, B]));
    }

    const p2 = getProblem("truth-tables-gates", "three-input-truth-table");
    const table = circuitTruthTable(AB_PLUS_C_CIRCUIT);
    expect(countOnes(table)).toBe(5);
    expect(evalWithVars(getNumStep(p2, "count-ones").expect, p2.generate(makeRng(1)))).toBe(countOnes(table));
    for (let seed = 1; seed <= 25; seed++) {
      const vars = p2.generate(makeRng(seed));
      const expected = evalBoolExpr("A·B + C", { A: vars.A as Bit, B: vars.B as Bit, C: vars.C as Bit });
      expect(evalWithVars(getNumStep(p2, "eval-y").expect, vars)).toBe(expected);
    }
  });

  it("verifies Lesson 2 Boolean laws, absorption, and H row count exhaustively", () => {
    expect(areEquivalent(["A", "B", "C"], "(A + A·B)·(C + C')", "A")).toBe(true);
    expect(areEquivalent(["A", "B"], "A + A'·B", "A + B")).toBe(true);
    expect(areEquivalent(["A", "B", "C"], "A·(B + B') + A·C", "A")).toBe(true);

    const hTable = exprTruthTable(["A", "B", "C"], "A·(B + B') + A·C");
    expect(countOnes(hTable)).toBe(4);
    const p2 = getProblem("boolean-laws", "simplify-expression-workout");
    expect(evalWithVars(getNumStep(p2, "h-ones").expect, p2.generate(makeRng(1)))).toBe(countOnes(hTable));

    for (let seed = 1; seed <= 20; seed++) {
      const vars = p2.generate(makeRng(seed));
      expect(evalWithVars(getNumStep(p2, "eval-g").expect, vars)).toBe(
        evalBoolExpr("A + A'·B", { A: vars.A as Bit, B: vars.B as Bit }),
      );
    }
  });

  it("verifies Lesson 3 De Morgan laws and NAND-NAND bubble pushing exhaustively", () => {
    expect(areEquivalent(["A", "B"], "(A + B)'", "A'·B'")).toBe(true);
    expect(areEquivalent(["A", "B", "C"], "((A'·B) + C)'", "(A + B')·C'")).toBe(true);
    expect(areEquivalent(["A", "B", "C"], "((A·B)'·(B·C)')'", "A·B + B·C")).toBe(true);

    const nandNetTable = circuitTruthTable(NAND_NAND_CIRCUIT);
    const sopTable = exprTruthTable(["A", "B", "C"], "A·B + B·C");
    expect(nandNetTable.map((r) => r.output)).toEqual(sopTable.map((r) => r.output));
    expect(countOnes(nandNetTable)).toBe(3);

    const p2 = getProblem("demorgan-laws", "bubble-push-circuit");
    expect(evalWithVars(getNumStep(p2, "count-nand-rows").expect, p2.generate(makeRng(1)))).toBe(countOnes(nandNetTable));
    for (let seed = 1; seed <= 25; seed++) {
      const vars = p2.generate(makeRng(seed));
      const res = evalCircuit(NAND_NAND_CIRCUIT, { A: vars.A as Bit, B: vars.B as Bit, C: vars.C as Bit });
      expect(evalWithVars(getNumStep(p2, "eval-nand-net").expect, vars)).toBe(res.output);
    }
  });

  it("verifies Lesson 4 multi-stage tracing and 3-NAND OR circuit exhaustively", () => {
    const traceTable = circuitTruthTable(XOR_OR_AND_CIRCUIT);
    const exprTable = exprTruthTable(["A", "B", "C"], "(A ⊕ B)·(B + C)");
    expect(traceTable.map((r) => r.output)).toEqual(exprTable.map((r) => r.output));
    expect(countOnes(traceTable)).toBe(3);

    const p1 = getProblem("gate-circuits", "trace-two-stage");
    expect(evalWithVars(getNumStep(p1, "minterm-count").expect, p1.generate(makeRng(1)))).toBe(countOnes(traceTable));
    for (let seed = 1; seed <= 25; seed++) {
      const vars = p1.generate(makeRng(seed));
      const res = evalCircuit(XOR_OR_AND_CIRCUIT, { A: vars.A as Bit, B: vars.B as Bit, C: vars.C as Bit });
      expect(evalWithVars(getNumStep(p1, "wire-p").expect, vars)).toBe(res.wires.P);
      expect(evalWithVars(getNumStep(p1, "wire-y").expect, vars)).toBe(res.output);
    }

    const nandOrTable = circuitTruthTable(NAND_ONLY_OR_CIRCUIT);
    const orTable = exprTruthTable(["A", "B"], "A + B");
    expect(nandOrTable.map((r) => r.output)).toEqual(orTable.map((r) => r.output));

    const p2 = getProblem("gate-circuits", "nand-only-build");
    for (let seed = 1; seed <= 20; seed++) {
      const vars = p2.generate(makeRng(seed));
      expect(evalWithVars(getNumStep(p2, "eval-nand-or").expect, vars)).toBe(
        evalGate("OR", [vars.A as Bit, vars.B as Bit]),
      );
      expect(evalWithVars(getNumStep(p2, "count-nand-gates").expect, vars)).toBe(3 * vars.k!);
    }
  });

  it("verifies Lesson 5 Boss safety interlock and alarm panel exhaustively", () => {
    // Stage 1: (D' + E)' · (D' · K')' === D · E' (2 active rows)
    const interlockTable = circuitTruthTable(BOSS_INTERLOCK_CIRCUIT);
    const simplifiedInterlock = exprTruthTable(["D", "E", "K"], "D · E'");
    expect(interlockTable.map((r) => r.output)).toEqual(simplifiedInterlock.map((r) => r.output));
    expect(countOnes(interlockTable)).toBe(2);

    const boss1 = getProblem("boss-alarm-panel", "boss-interlock-enable");
    expect(evalWithVars(getNumStep(boss1, "active-rows").expect, boss1.generate(makeRng(1)))).toBe(2);
    for (let seed = 1; seed <= 25; seed++) {
      const vars = boss1.generate(makeRng(seed));
      const res = evalCircuit(BOSS_INTERLOCK_CIRCUIT, { D: vars.D as Bit, E: vars.E as Bit, K: vars.K as Bit });
      expect(evalWithVars(getNumStep(boss1, "live-output").expect, vars)).toBe(res.output);
    }

    // Stage 2: (D · E')' · K === (D' + E) · K (3 active rows)
    const alarmTable = circuitTruthTable(BOSS_ALARM_CIRCUIT);
    const simplifiedAlarm = exprTruthTable(["D", "E", "K"], "(D' + E) · K");
    expect(alarmTable.map((r) => r.output)).toEqual(simplifiedAlarm.map((r) => r.output));
    expect(countOnes(alarmTable)).toBe(3);

    const boss2 = getProblem("boss-alarm-panel", "boss-alarm-fix");
    expect(evalWithVars(getNumStep(boss2, "alarm-rows").expect, boss2.generate(makeRng(1)))).toBe(3);
    for (let seed = 1; seed <= 25; seed++) {
      const vars = boss2.generate(makeRng(seed));
      const res = evalCircuit(BOSS_ALARM_CIRCUIT, { D: vars.D as Bit, E: vars.E as Bit, K: vars.K as Bit });
      expect(evalWithVars(getNumStep(boss2, "alarm-bit").expect, vars)).toBe(res.output);
    }
  });
});

describe("chapter 12 play-through, XP voiding, boss bonus gating, and reload persistence", () => {
  it("gates Show me until an attempt, voids XP, and withholds boss bonus when every boss step used Show me", () => {
    expect(solutionUnlocked(0, true)).toBe(false);
    expect(solutionUnlocked(1, true)).toBe(true);
    expect(xpForHints(0, true)).toBe(0);
    expect(xpForHints(2, true)).toBe(0);

    const storage = memory();
    const store = createStore(storage);
    const bossKey = lessonKey("boolean-gates", "boss-alarm-panel");

    // Simulate revealing solutions on every boss problem (0 XP awarded)
    store.noteReveal();
    store.award(`${bossKey}:boss-interlock-enable:1`, xpForHints(0, true));
    store.noteReveal();
    store.award(`${bossKey}:boss-alarm-fix:1`, xpForHints(1, true));
    expect(store.get().xp).toBe(0);
    expect(bossBonusEligible(store.get(), bossKey)).toBe(false);

    // Solving at least one boss problem cleanly makes the boss bonus eligible
    store.award(`${bossKey}:boss-alarm-fix:2`, xpForHints(0, false));
    expect(bossBonusEligible(store.get(), bossKey)).toBe(true);
  });

  it("clears all 5 lessons, awards Gate Keeper badge + boss bonus, and persists across reload", () => {
    const storage = memory();
    const store = createStore(storage);
    let expectedXp = 0;

    for (const lesson of booleanGatesChapter.lessons) {
      for (const problem of lesson.problems ?? []) {
        const gain = problem.steps.length * xpForHints(0, false);
        expectedXp += gain;
        store.award(`${lessonKey("boolean-gates", lesson.id)}:${problem.id}:7`, gain);
      }
      store.completeLesson(lessonKey("boolean-gates", lesson.id), lesson.boss ? "boolean-gates" : undefined);
    }

    const bossKey = lessonKey("boolean-gates", "boss-alarm-panel");
    expect(bossBonusEligible(store.get(), bossKey)).toBe(true);
    store.award(`${bossKey}:boss-bonus`, BOOLEAN_GATES_BOSS_BONUS);
    expectedXp += BOOLEAN_GATES_BOSS_BONUS;

    const reloaded = createStore(storage);
    expect(reloaded.get().xp).toBe(expectedXp);
    expect(reloaded.get().badges).toContain("boolean-gates");
    expect(reloaded.get().lessons).toContain(bossKey);
    expect(reloaded.get().streak).toBeGreaterThan(0);
  });
});

describe("chapter 12 SVG art compliance", () => {
  it("keeps all 6 SVGs token-colored, accessible, offline, with 12 corner chips and GATE badge", () => {
    for (const svg of ALL_ART) {
      expect(svg).toContain('role="img"');
      expect(svg).toMatch(/aria-label="[^"]+"/);
      expect(svg).toContain("var(--accent)");
      expect(svg).toContain("var(--ink)");
      expect(svg).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
      expect(svg).not.toMatch(/<script/i);
      expect(svg).not.toMatch(/https?:\/\/(?!www\.w3\.org\/2000\/svg)/i);
      expect(svg).not.toMatch(/\b(UAH|Calhoun|EE\s?\d{3})\b/i);
    }
    for (const hero of HERO_ART) {
      expect(hero).toContain('viewBox="0 0 640 280"');
      expect(hero).toContain(">12<");
    }
    expect(badgeSvg).toContain('viewBox="0 0 72 72"');
    expect(badgeSvg).toContain(">GATE<");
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
