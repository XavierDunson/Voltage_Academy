// @vitest-environment jsdom
import { createElement } from "react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { gradeAnswer, toleranceFor, within } from "../../lib/answers";
import {
  constDropSeries,
  rectifierRipple,
  shockleyCurrentA,
  shockleyLoadLine,
  VT_DIODE_300K,
  zenerRegulator,
} from "../../lib/diodes";
import { evalWithVars } from "../../lib/expr";
import { fill, formatNum, formatQty } from "../../lib/format";
import { bossBonusFor, createStore, progressStore, xpForHints } from "../../lib/progress";
import { makeRng } from "../../lib/rng";
import type { DiodeCircuitSpec } from "../../ui/schematics/diode-circuit-schematic";
import { LessonPage } from "../../ui/screens";
import { presentationFor, unitFor } from "../../ui/theme/units";
import { CHAPTERS, isLessonOpen, lessonKey } from "../catalog";
import type { ChoiceStep, NumStep, Problem } from "../types";
import {
  BOSS_RECTIFIER_SETS,
  BOSS_ZENER_SETS,
  CLIPPER_SETS,
  DIODE_REV_SETS,
  DIODES_BOSS_BONUS,
  DIODES_FOOTER,
  diodesChapter,
  FULL_BRIDGE_SETS,
  HALF_WAVE_SETS,
  IDEAL_VS_CONST_SETS,
  SHOCKLEY_CURVE_SETS,
  SHOCKLEY_LOADLINE_SETS,
  ZENER_REG_SETS,
} from "./diodes";

const RESERVED_VAR_NAMES = new Set([
  "e",
  "pi",
  "tau",
  "theta",
  "sin",
  "cos",
  "tan",
  "sec",
  "csc",
  "cot",
  "asin",
  "acos",
  "atan",
  "arcsin",
  "arccos",
  "arctan",
  "log",
  "ln",
  "exp",
  "abs",
  "sqrt",
  "n",
  "t",
]);

const ALLOWED_UNITS = new Set(["V", "A", "Ω", "W", "Hz", "F", "s", ""]);
const ALLOWED_MODES = new Set(["series-diode", "rectifier-rc", "clipper", "zener-reg"]);
const EXPECTED_LESSON_IDS = [
  "ideal-and-const-drop",
  "shockley-load-line",
  "half-full-rectifiers",
  "clippers-clampers-zener",
  "boss-regulated-supply",
] as const;
const EXPECTED_ART_NAMES = [
  "diode-drop",
  "diode-shockley",
  "diode-rectifier",
  "diode-zener",
  "diode-boss",
] as const;

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function containsStandaloneNumber(text: string, value: number): boolean {
  const candidates = new Set<string>([formatNum(value)]);
  if (Math.abs(value) >= 0.01 && Math.abs(value) < 10000) {
    candidates.add(value.toFixed(2).replace(/\.?0+$/, ""));
    candidates.add(value.toFixed(1).replace(/\.?0+$/, ""));
  }
  for (const formatted of candidates) {
    const re = new RegExp(`(?<![A-Za-z0-9.])${escapeRegex(formatted)}(?![A-Za-z0-9.])`);
    if (re.test(text)) return true;
  }
  return false;
}

function statedNumbers(text: string): number[] {
  const found: number[] = [];
  const consumed = new Array(text.length).fill(false);
  const mark = (start: number, end: number, value: number) => {
    if (consumed.slice(start, end).some(Boolean)) return;
    for (let i = start; i < end; i++) consumed[i] = true;
    if (Number.isFinite(value)) found.push(value);
  };
  for (const match of text.matchAll(/(\d+(?:\.\d+)?)\s*e\s*([+-]?\d+)/gi)) {
    mark(match.index ?? 0, (match.index ?? 0) + match[0].length, Number(`${match[1]}e${match[2]}`));
  }
  for (const match of text.matchAll(/(\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)/g)) {
    const den = Number(match[2]);
    if (den === 0) continue;
    mark(match.index ?? 0, (match.index ?? 0) + match[0].length, Number(match[1]) / den);
  }
  for (const match of text.matchAll(/-?\d+(?:\.\d+)?/g)) {
    mark(match.index ?? 0, (match.index ?? 0) + match[0].length, Number(match[0]));
  }
  return found;
}

function countUnescapedDollars(text: string): number {
  return (text.match(/\$/g) ?? []).length;
}

function assertNoPlaceholderCollisions(raw: string, vars: Record<string, number>, label: string): void {
  const withoutLatexText = raw.replace(/\\(?:mathrm|text|operatorname)\{[A-Za-z0-9_.,\s-]*\}/g, "");
  for (const match of withoutLatexText.matchAll(/\{([A-Za-z_][A-Za-z0-9_]*)\}/g)) {
    const key = match[1]!;
    expect(Object.prototype.hasOwnProperty.call(vars, key), `${label} has unresolved placeholder {${key}}`).toBe(true);
  }
  for (const match of raw.matchAll(/\\(?:mathrm|text|operatorname)\{([A-Za-z_][A-Za-z0-9_]*)\}/g)) {
    const arg = match[1]!;
    expect(Object.prototype.hasOwnProperty.call(vars, arg), `${label} LaTeX {${arg}} collided with var`).toBe(false);
  }
}

afterEach(() => cleanup());
beforeEach(() => progressStore.reset());

describe("chapter 26 metadata, structure, and copy compliance", () => {
  it("defines frozen metadata, five playable lessons, valid diode-circuit schematics, and clean copy", () => {
    expect(diodesChapter.id).toBe("diodes");
    expect(diodesChapter.number).toBe(26);
    expect(diodesChapter.title).toBe("Diodes and diode circuits");
    expect(diodesChapter.badge).toBe("Rectifier Pro");
    expect(diodesChapter.art).toBe("diode-drop");
    expect(diodesChapter.topics).toHaveLength(4);
    expect(DIODES_BOSS_BONUS).toBe(48);
    expect(DIODES_FOOTER).toBe(
      "Voltage Academy is a practice companion to your college coursework, not a replacement for it.",
    );

    expect(diodesChapter.lessons.map((lesson) => lesson.id)).toEqual([...EXPECTED_LESSON_IDS]);
    expect(diodesChapter.lessons.every((lesson) => lesson.kind === "play")).toBe(true);
    expect(diodesChapter.lessons.filter((lesson) => lesson.boss)).toHaveLength(1);
    expect(diodesChapter.lessons.at(-1)?.boss).toBe(true);

    const bossLesson = diodesChapter.lessons.at(-1)!;
    expect(bossLesson.problems?.[0]?.steps.length ?? 0).toBeGreaterThanOrEqual(4);
    const totalBossSteps = (bossLesson.problems ?? []).reduce((sum, item) => sum + item.steps.length, 0);
    expect(totalBossSteps).toBeGreaterThanOrEqual(4);

    diodesChapter.lessons.forEach((lesson, idx) => {
      expect(lesson.blocks?.some((block) => block.type === "art" && block.art === EXPECTED_ART_NAMES[idx])).toBe(true);
      expect(lesson.problems?.length ?? 0).toBeGreaterThanOrEqual(2);

      for (const block of lesson.blocks ?? []) {
        if (block.text) {
          expect(countUnescapedDollars(block.text) % 2, `${lesson.id} block odd $`).toBe(0);
          assertNoPlaceholderCollisions(block.text, {}, `${lesson.id} block`);
        }
      }

      for (const problem of lesson.problems ?? []) {
        expect(problem.schematic).toBeDefined();
        const spec = problem.schematic!(problem.generate(makeRng(1)));
        expect(spec.kind).toBe("diode-circuit");
        expect(spec.diodeCircuit).toBeDefined();
        const diodeSpec = spec.diodeCircuit as DiodeCircuitSpec;
        expect(diodeSpec.kind).toBe("diode-circuit");
        expect(ALLOWED_MODES.has(diodeSpec.mode)).toBe(true);
        expect(diodeSpec.vsLabel.trim().length).toBeGreaterThan(0);
        expect(diodeSpec.rLabel.trim().length).toBeGreaterThan(0);
        expect(diodeSpec.diodeLabel.trim().length).toBeGreaterThan(0);
        expect(diodeSpec.loadLabel.trim().length).toBeGreaterThan(0);
      }
    });

    const corpus = JSON.stringify({ chapter: diodesChapter, presentation: presentationFor("diodes") });
    expect(corpus).toContain(DIODES_FOOTER);
    expect(corpus).not.toMatch(/\b(UAH|Calhoun|MIT|Stanford|Harvard|EE\s?\d{3}|CPE\s?\d{3}|MA\s?\d{3}|PH\s?\d{3})\b/i);
    expect(corpus).not.toMatch(/on this browser|in this browser|this browser|leaves this browser|localStorage|saved locally/i);
    expect(corpus).not.toMatch(/\*\*|`/);
  });
});

describe("chapter 26 catalog, unit, presentation, and gating", () => {
  it("mounts diodes in Unit G between semiconductors and efields with matching presentation and gating", () => {
    const ids = CHAPTERS.map((chapter) => chapter.id);
    expect(ids.filter((id) => id === "diodes")).toEqual(["diodes"]);
    const idx = ids.indexOf("diodes");
    expect(idx).toBeGreaterThan(ids.indexOf("flip-flops-fsm"));
    expect(idx).toBeGreaterThan(ids.indexOf("semiconductors"));
    expect(idx).toBeLessThan(ids.indexOf("efields"));

    expect(unitFor("diodes")).toBe("G");
    const pres = presentationFor("diodes");
    expect(pres).toBeDefined();
    expect(pres?.gateSolution).toBe(true);
    expect(pres?.bossBonus).toBe(DIODES_BOSS_BONUS);
    expect(pres?.badgeTitle).toBe("Rectifier Pro");
    expect(pres?.footer).toBe(DIODES_FOOTER);

    const first = diodesChapter.lessons[0]!;
    const prevWithBoss = [...CHAPTERS.slice(0, idx)]
      .reverse()
      .find((c) => c.number < diodesChapter.number && c.lessons.some((l) => l.boss))!;
    const prevBossKey = lessonKey(prevWithBoss.id, prevWithBoss.lessons.find((l) => l.boss)!.id);

    expect(isLessonOpen(diodesChapter, first, [])).toBe(false);
    expect(isLessonOpen(diodesChapter, first, [prevBossKey])).toBe(true);

    const nextChapter = CHAPTERS[idx + 1]!;
    expect(nextChapter).toBeDefined();
    const nextFirst = nextChapter.lessons[0]!;
    expect(isLessonOpen(nextChapter, nextFirst, [prevBossKey])).toBe(false);
    expect(isLessonOpen(nextChapter, nextFirst, ["diodes/boss-regulated-supply"])).toBe(true);
  });

  it("withholds boss bonus in LessonPage when every boss step uses Show me", async () => {
    const user = userEvent.setup();
    const chIdx = CHAPTERS.findIndex((c) => c.id === "diodes");
    const prevWithBoss = [...CHAPTERS.slice(0, chIdx)]
      .reverse()
      .find((c) => c.number < diodesChapter.number && c.lessons.some((l) => l.boss))!;
    const prevBoss = prevWithBoss.lessons.find((l) => l.boss)!;
    progressStore.completeLesson(lessonKey(prevWithBoss.id, prevBoss.id));
    for (const lesson of diodesChapter.lessons.slice(0, 4)) {
      progressStore.completeLesson(lessonKey("diodes", lesson.id));
    }
    const startXp = progressStore.get().xp;

    render(
      createElement(
        MemoryRouter,
        { initialEntries: ["/learn/diodes/boss-regulated-supply"] },
        createElement(
          Routes,
          null,
          createElement(Route, { path: "/learn/:chapterId/:lessonId", element: createElement(LessonPage) }),
          createElement(Route, { path: "/path", element: createElement("div", null, "Path") }),
        ),
      ),
    );

    for (const problem of diodesChapter.lessons[4]!.problems ?? []) {
      for (const step of problem.steps) {
        if (step.kind === "number") {
          await user.type(screen.getByRole("textbox"), "999999");
          await user.click(screen.getByRole("button", { name: "Check" }));
        } else {
          const wrongId = step.choices.find((c) => c.id !== step.correct)!.id;
          const btn = document.querySelector<HTMLButtonElement>(`[data-choice="${wrongId}"]`)!;
          await user.click(btn);
        }
        await user.click(screen.getByRole("button", { name: /Show me/i }));
        await user.click(screen.getByRole("button", { name: "Continue without XP" }));
      }
    }

    await waitFor(() => expect(progressStore.get().lessons).toContain("diodes/boss-regulated-supply"));
    expect(progressStore.get().badges).toContain("diodes");
    expect(progressStore.get().xp).toBe(startXp);
  }, 15000);
});

describe("chapter 26 tutor rules over 40 seeds", () => {
  it("uses safe var names, allowed units, no LaTeX var collisions, 3 non-leaking hints, and non-colliding mistakes", () => {
    for (const lesson of diodesChapter.lessons) {
      for (const problem of lesson.problems ?? []) {
        expect(problem.steps.length).toBeGreaterThan(0);

        for (let seed = 1; seed <= 40; seed += 1) {
          const vars = problem.generate(makeRng(seed));
          for (const [key, val] of Object.entries(vars)) {
            expect(RESERVED_VAR_NAMES.has(key.toLowerCase()), `${problem.id} uses reserved var ${key}`).toBe(false);
            expect(Number.isFinite(val), `${problem.id} var ${key} finite`).toBe(true);
          }

          assertNoPlaceholderCollisions(problem.intro, vars, `${problem.id} intro`);
          const filledIntro = fill(problem.intro, vars);
          expect(countUnescapedDollars(filledIntro) % 2, `${problem.id} intro odd $`).toBe(0);

          if (problem.schematic) {
            const spec = problem.schematic(vars);
            expect(spec.kind).toBe("diode-circuit");
            expect(spec.diodeCircuit).toBeDefined();
            expect(ALLOWED_MODES.has(spec.diodeCircuit!.mode)).toBe(true);
          }

          for (const step of problem.steps) {
            expect(step.hints).toHaveLength(3);
            expect(step.solution.trim().length).toBeGreaterThan(10);

            assertNoPlaceholderCollisions(step.prompt, vars, `${problem.id}/${step.id} prompt`);
            assertNoPlaceholderCollisions(step.solution, vars, `${problem.id}/${step.id} solution`);
            const filledPrompt = fill(step.prompt, vars);
            const filledSolution = fill(step.solution, vars);
            expect(countUnescapedDollars(filledPrompt) % 2, `${step.id} prompt odd $`).toBe(0);
            expect(countUnescapedDollars(filledSolution) % 2, `${step.id} solution odd $`).toBe(0);

            const filledHints = step.hints.map((hint) => fill(hint, vars));
            for (const hintText of filledHints) {
              expect(hintText.trim().length).toBeGreaterThan(10);
              expect(hintText, `${lesson.id}/${problem.id}/${step.id} hint has $`).not.toContain("$");
              expect(hintText, `${lesson.id}/${problem.id}/${step.id} hint has leftover var`).not.toMatch(
                /\{[A-Za-z_][A-Za-z0-9_]*\}/,
              );
            }

            if (step.kind === "number") {
              const numStep = step as NumStep;
              expect(ALLOWED_UNITS.has(numStep.unit), `unsupported unit ${numStep.unit}`).toBe(true);
              const expected = evalWithVars(numStep.expect, vars);
              const abs = numStep.abs !== undefined ? numStep.abs : toleranceFor(expected);
              expect(Number.isFinite(expected), `${lesson.id}/${problem.id}/${numStep.id} seed ${seed}`).toBe(true);
              expect(gradeAnswer(String(expected), expected, { unit: numStep.unit, abs }).status).toBe("correct");

              if (numStep.unit) {
                const qty = expected === 0 ? `0 ${numStep.unit}` : formatQty(expected, numStep.unit);
                expect(
                  gradeAnswer(qty, expected, { unit: numStep.unit, abs }).status,
                  `${numStep.id} formatted qty "${qty}"`,
                ).toBe("correct");
                if (expected === 0 && numStep.unit === "A") {
                  expect(gradeAnswer("0 mA", 0, { unit: "A", abs }).status).toBe("correct");
                }
              }

              const filledMistakes = (numStep.mistakes ?? []).map((mistake) => ({
                raw: mistake.value,
                value: evalWithVars(mistake.value, vars),
                message: fill(mistake.message, vars),
              }));
              expect(filledMistakes.length, `${numStep.id} needs >=2 mistakes`).toBeGreaterThanOrEqual(2);

              for (let i = 0; i < filledMistakes.length; i++) {
                const m = filledMistakes[i]!;
                expect(m.message, `${numStep.id} mistake has $`).not.toContain("$");
                expect(m.message.trim().length).toBeGreaterThan(10);
                expect(m.message).not.toMatch(/\{[A-Za-z_][A-Za-z0-9_]*\}/);
                expect(Number.isFinite(m.value), `${numStep.id} mistake ${m.raw}`).toBe(true);
                expect(
                  within(m.value, expected, 0.015, abs),
                  `${lesson.id}/${problem.id}/${numStep.id} mistake ${m.raw}=${m.value} collided with ${expected} on seed ${seed}`,
                ).toBe(false);

                for (let j = i + 1; j < filledMistakes.length; j++) {
                  const other = filledMistakes[j]!;
                  expect(
                    within(m.value, other.value, 0.015, abs),
                    `${lesson.id}/${problem.id}/${numStep.id} mistakes ${m.raw} and ${other.raw} collided on seed ${seed}`,
                  ).toBe(false);
                }

                const miss = gradeAnswer(String(m.value), expected, { unit: numStep.unit, abs }, filledMistakes);
                expect(miss.status, `${lesson.id}/${numStep.id}/${m.raw}`).toBe("wrong");
                if (miss.status === "wrong") expect(miss.message).toBe(m.message);
              }

              filledHints.forEach((hintText, idx) => {
                if (numStep.expect.length > 2) {
                  expect(hintText, `${numStep.id} hint ${idx + 1} leaked raw expect`).not.toContain(numStep.expect);
                }
                expect(
                  containsStandaloneNumber(hintText, expected),
                  `${lesson.id}/${problem.id}/${numStep.id} seed ${seed} hint ${idx + 1} leaked ${expected}: "${hintText}"`,
                ).toBe(false);
                for (const val of statedNumbers(hintText)) {
                  expect(
                    within(val, expected, 0.015, abs),
                    `${lesson.id}/${problem.id}/${numStep.id} seed ${seed} hint ${idx + 1} stated ${val} matching ${expected}`,
                  ).toBe(false);
                }
                if (numStep.unit) {
                  const compactQty = formatQty(expected, numStep.unit);
                  const spacedQty = compactQty.replace(/([0-9])([A-Za-zµ°])/, "$1 $2");
                  expect(
                    hintText.includes(compactQty) || hintText.includes(spacedQty),
                    `${numStep.id} hint ${idx + 1} leaked qty ${compactQty}: "${hintText}"`,
                  ).toBe(false);
                }
              });
            } else {
              const choiceStep = step as ChoiceStep;
              expect(choiceStep.choices.length).toBeGreaterThanOrEqual(3);
              expect(choiceStep.choices.some((c) => c.id === choiceStep.correct)).toBe(true);
              for (const c of choiceStep.choices) {
                expect(c.label.trim().length).toBeGreaterThan(3);
                expect(c.label, `${lesson.id}/${problem.id}/${choiceStep.id} choice has $`).not.toContain("$");
                if (c.id === choiceStep.correct) continue;
                const wrongMsg = choiceStep.wrong[c.id];
                expect(wrongMsg, `missing wrong msg for ${choiceStep.id}/${c.id}`).toBeDefined();
                expect(wrongMsg!.trim().length).toBeGreaterThan(10);
                expect(wrongMsg, `${choiceStep.id}/${c.id} wrong msg has $`).not.toContain("$");
              }
              const correctChoice = choiceStep.choices.find((c) => c.id === choiceStep.correct)!;
              const filledLabel = fill(correctChoice.label, vars).toLowerCase();
              for (const hintText of filledHints) {
                expect(hintText.toLowerCase().includes(filledLabel)).toBe(false);
              }
            }
          }
        }
      }
    }
  }, 20000);
});

describe("chapter 26 independent diode solver verification", () => {
  it("verifies Lesson 1 constant-drop and reverse-cutoff sets against constDropSeries", () => {
    expect(VT_DIODE_300K).toBeCloseTo(0.02585, 6);

    const p1 = getProblem("ideal-and-const-drop", "const-drop-forward-power");
    for (const s of IDEAL_VS_CONST_SETS) {
      const ideal = constDropSeries(s.vsV, 0, s.rOhm);
      const silicon = constDropSeries(s.vsV, s.vdV, s.rOhm);

      expect(ideal.conducting).toBe(true);
      expect(silicon.conducting).toBe(true);
      expect(evalWithVars(getNumStep(p1, "i-ideal").expect, s)).toBeCloseTo(ideal.iA, 9);
      expect(evalWithVars(getNumStep(p1, "i-const").expect, s)).toBeCloseTo(silicon.iA, 9);
      expect(evalWithVars(getNumStep(p1, "p-diode").expect, s)).toBeCloseTo(silicon.pDiodeW, 9);
      expect(silicon.pDiodeW + silicon.pResW).toBeCloseTo(s.vsV * silicon.iA, 9);
    }

    const p2 = getProblem("ideal-and-const-drop", "reverse-cutoff-and-res-power");
    for (const s of DIODE_REV_SETS) {
      const fwd = constDropSeries(s.vsV, s.vdV, s.rOhm);
      const rev = constDropSeries(s.vsRevV, s.vdV, s.rOhm);

      expect(fwd.conducting).toBe(true);
      expect(evalWithVars(getNumStep(p2, "i-fwd").expect, s)).toBeCloseTo(fwd.iA, 9);
      expect(evalWithVars(getNumStep(p2, "p-res").expect, s)).toBeCloseTo(fwd.pResW, 9);
      expect(rev.conducting).toBe(false);
      expect(rev.iA).toBe(0);
      expect(evalWithVars(getNumStep(p2, "i-rev").expect, s)).toBe(rev.iA);
    }
  });

  it("verifies Lesson 2 Shockley equation and Q-point sets against shockleyCurrentA and shockleyLoadLine", () => {
    const p1 = getProblem("shockley-load-line", "shockley-iv-curve");
    for (const s of SHOCKLEY_CURVE_SETS) {
      const iForward = evalWithVars(getNumStep(p1, "id-forward").expect, s);
      const vdTarget = evalWithVars(getNumStep(p1, "vd-for-target").expect, s);

      expect(iForward).toBeCloseTo(shockleyCurrentA(s.vdTestV, s.isA, s.nIdeality, VT_DIODE_300K), 9);
      expect(shockleyCurrentA(vdTarget, s.isA, s.nIdeality, VT_DIODE_300K)).toBeCloseTo(s.iTargetA, 7);
      expect(shockleyCurrentA(-5, s.isA, s.nIdeality, VT_DIODE_300K)).toBeCloseTo(-s.isA, 15);
    }

    const p2 = getProblem("shockley-load-line", "shockley-load-line-qpoint");
    for (const s of SHOCKLEY_LOADLINE_SETS) {
      const isc = evalWithVars(getNumStep(p2, "isc").expect, s);
      const vdQ = evalWithVars(getNumStep(p2, "vd-q").expect, s);
      const idQ = evalWithVars(getNumStep(p2, "id-q").expect, s);
      const solved = shockleyLoadLine(s.vsV, s.rOhm, s.isA, s.nIdeality, VT_DIODE_300K);

      expect(isc).toBeCloseTo(s.vsV / s.rOhm, 9);
      expect(vdQ).toBeCloseTo(solved.vdV, 7);
      expect(idQ).toBeCloseTo(solved.iA, 7);
      expect(shockleyCurrentA(solved.vdV, s.isA, s.nIdeality, VT_DIODE_300K)).toBeCloseTo(solved.iA, 9);
      expect((s.vsV - solved.vdV) / s.rOhm).toBeCloseTo(solved.iA, 9);

      // Verify one handheld-calculator iteration from 0.7 V passes within grading tolerance
      const trialI = (s.vsV - 0.7) / s.rOhm;
      const oneStepVd = s.nIdeality * VT_DIODE_300K * Math.log(trialI / s.isA + 1);
      expect(gradeAnswer(String(oneStepVd), vdQ, { unit: "V", abs: toleranceFor(vdQ) }).status).toBe("correct");
    }
  });

  it("verifies Lesson 3 half-wave and full-wave bridge ripple sets against rectifierRipple", () => {
    const pHalf = getProblem("half-full-rectifiers", "half-wave-rc-ripple");
    for (const s of HALF_WAVE_SETS) {
      const sim = rectifierRipple(s.vPeakV, s.vdDropV, s.fMainsHz, s.rLoadOhm, s.cFilterF, "half");
      expect(evalWithVars(getNumStep(pHalf, "v-out-peak").expect, s)).toBeCloseTo(sim.vOutPeakV, 9);
      expect(evalWithVars(getNumStep(pHalf, "f-ripple").expect, s)).toBeCloseTo(sim.fRippleHz, 9);
      expect(evalWithVars(getNumStep(pHalf, "v-ripple-pp").expect, s)).toBeCloseTo(sim.vRipplePP, 9);
      expect(evalWithVars(getNumStep(pHalf, "v-dc-approx").expect, s)).toBeCloseTo(sim.vDcApproxV, 9);
    }

    const pFull = getProblem("half-full-rectifiers", "full-wave-bridge-ripple");
    for (const s of FULL_BRIDGE_SETS) {
      const sim = rectifierRipple(s.vPeakV, s.vdDropV, s.fMainsHz, s.rLoadOhm, s.cFilterF, "full");
      expect(evalWithVars(getNumStep(pFull, "v-out-peak").expect, s)).toBeCloseTo(sim.vOutPeakV, 9);
      expect(evalWithVars(getNumStep(pFull, "f-ripple").expect, s)).toBeCloseTo(sim.fRippleHz, 9);
      expect(evalWithVars(getNumStep(pFull, "v-ripple-pp").expect, s)).toBeCloseTo(sim.vRipplePP, 9);
      expect(evalWithVars(getNumStep(pFull, "v-dc-approx").expect, s)).toBeCloseTo(sim.vDcApproxV, 9);
    }
  });

  it("verifies Lesson 4 clipper and Zener regulator sets against zenerRegulator", () => {
    const pClip = getProblem("clippers-clampers-zener", "clipper-and-clamper-check");
    for (const s of CLIPPER_SETS) {
      const vClipPos = evalWithVars(getNumStep(pClip, "v-clip-pos").expect, s);
      const vClipNeg = evalWithVars(getNumStep(pClip, "v-clip-neg").expect, s);
      expect(vClipPos).toBeCloseTo(s.vBiasV + s.vdV, 9);
      expect(vClipPos).toBeLessThan(s.vPeakV);
      expect(vClipNeg).toBeCloseTo(-s.vPeakV, 9);
    }

    const pZener = getProblem("clippers-clampers-zener", "zener-thevenin-power");
    for (const s of ZENER_REG_SETS) {
      const reg = zenerRegulator(s.vsV, s.vzV, s.rSeriesOhm, s.rLoadOhm);
      expect(reg.regulating).toBe(true);
      expect(reg.vOutV).toBeCloseTo(s.vzV, 9);
      expect(evalWithVars(getNumStep(pZener, "v-th").expect, s)).toBeCloseTo(reg.vTheveninV, 9);
      expect(evalWithVars(getNumStep(pZener, "i-zener").expect, s)).toBeCloseTo(reg.iZenerA, 9);
      expect(evalWithVars(getNumStep(pZener, "p-zener").expect, s)).toBeCloseTo(reg.pZenerW, 9);
      expect(reg.iZenerA).toBeGreaterThan(0);
    }

    const offReg = zenerRegulator(8, 10, 500, 500);
    expect(offReg.regulating).toBe(false);
    expect(offReg.vOutV).toBeCloseTo(4, 9);
    expect(offReg.iZenerA).toBe(0);
    expect(offReg.pZenerW).toBe(0);
  });

  it("verifies Lesson 5 Boss rectifier valley and worst-case Zener sets against rectifierRipple and zenerRegulator", () => {
    const pBoss1 = getProblem("boss-regulated-supply", "boss-bridge-ripple-valley");
    const pBoss2 = getProblem("boss-regulated-supply", "boss-zener-worst-case");

    expect(BOSS_RECTIFIER_SETS).toHaveLength(BOSS_ZENER_SETS.length);
    for (let i = 0; i < BOSS_RECTIFIER_SETS.length; i++) {
      const rect = BOSS_RECTIFIER_SETS[i]!;
      const zener = BOSS_ZENER_SETS[i]!;
      const rip = rectifierRipple(rect.vPeakV, rect.vdDropV, rect.fMainsHz, rect.rLoadOhm, rect.cFilterF, "full");

      const vOutPeak = evalWithVars(getNumStep(pBoss1, "v-out-peak").expect, rect);
      const vRipplePP = evalWithVars(getNumStep(pBoss1, "v-ripple-pp").expect, rect);
      const vDcApprox = evalWithVars(getNumStep(pBoss1, "v-dc-approx").expect, rect);
      const vDcMin = evalWithVars(getNumStep(pBoss1, "v-dc-min").expect, rect);

      expect(vOutPeak).toBeCloseTo(rip.vOutPeakV, 9);
      expect(vRipplePP).toBeCloseTo(rip.vRipplePP, 9);
      expect(vDcApprox).toBeCloseTo(rip.vDcApproxV, 9);
      expect(vDcMin).toBeCloseTo(rip.vOutPeakV - rip.vRipplePP, 9);
      expect(vOutPeak).toBeCloseTo(zener.vsHighV, 9);
      expect(vDcMin).toBeCloseTo(zener.vsLowV, 9);

      const regLow = zenerRegulator(zener.vsLowV, zener.vzV, zener.rSeriesOhm, zener.rLoadOhm);
      const regHigh = zenerRegulator(zener.vsHighV, zener.vzV, zener.rSeriesOhm, zener.rLoadOhm);

      expect(regLow.regulating).toBe(true);
      expect(regHigh.regulating).toBe(true);
      expect(regLow.iZenerA).toBeGreaterThan(0);

      expect(evalWithVars(getNumStep(pBoss2, "v-th-low").expect, zener)).toBeCloseTo(regLow.vTheveninV, 9);
      expect(evalWithVars(getNumStep(pBoss2, "i-load").expect, zener)).toBeCloseTo(regHigh.iLoadA, 9);
      expect(evalWithVars(getNumStep(pBoss2, "i-series-high").expect, zener)).toBeCloseTo(regHigh.iSeriesA, 9);
      expect(evalWithVars(getNumStep(pBoss2, "i-zener-high").expect, zener)).toBeCloseTo(regHigh.iZenerA, 9);
      expect(evalWithVars(getNumStep(pBoss2, "p-zener-max").expect, zener)).toBeCloseTo(regHigh.pZenerW, 9);
    }
  });
});

describe("chapter 26 XP voiding, boss bonus gating, and reload persistence", () => {
  it("voids XP on Show me, gates bossBonusFor cleanly, and persists Rectifier Pro badge across reload", () => {
    expect(xpForHints(0, true)).toBe(0);
    expect(bossBonusFor(DIODES_BOSS_BONUS, false)).toBe(0);
    expect(bossBonusFor(DIODES_BOSS_BONUS, true)).toBe(DIODES_BOSS_BONUS);

    const storage = memory();
    const store = createStore(storage);
    store.noteReveal();
    store.award("diodes/ideal-and-const-drop:shown:1", xpForHints(2, true));
    expect(store.get().xp).toBe(0);

    let expected = 0;
    for (const lesson of diodesChapter.lessons) {
      for (const problem of lesson.problems ?? []) {
        const gain = problem.steps.length * 24;
        expected += gain;
        store.award(`${lessonKey("diodes", lesson.id)}:${problem.id}:1`, gain);
      }
      store.completeLesson(lessonKey("diodes", lesson.id), lesson.boss ? "diodes" : undefined);
    }
    const bonus = bossBonusFor(DIODES_BOSS_BONUS, true);
    store.award(`${lessonKey("diodes", "boss-regulated-supply")}:boss-bonus`, bonus);
    expected += bonus;

    const reloaded = createStore(storage);
    expect(reloaded.get().xp).toBe(expected);
    expect(reloaded.get().badges).toContain("diodes");
    expect(reloaded.get().lessons).toContain("diodes/boss-regulated-supply");
  });
});

describe("chapter 26 SVG art and art brief compliance", () => {
  it("ships original token-styled SVGs under public/art/chapter-26 and a matching art-briefs/chapter-26.md", async () => {
    const fsId = "node:fs";
    const pathId = "node:path";
    const { readdirSync, readFileSync } = (await import(/* @vite-ignore */ fsId)) as {
      readdirSync: (dir: string) => string[];
      readFileSync: (file: string, encoding: string) => string;
    };
    const { join } = (await import(/* @vite-ignore */ pathId)) as {
      join: (...parts: string[]) => string;
    };

    const svgFiles = readdirSync("public/art/chapter-26")
      .filter((f) => f.endsWith(".svg"))
      .sort();
    expect(svgFiles).toContain("badge.svg");
    const heroFiles = svgFiles.filter((f) => f !== "badge.svg");
    expect(heroFiles.length).toBeGreaterThanOrEqual(5);

    for (const file of svgFiles) {
      const svg = readFileSync(join("public/art/chapter-26", file), "utf8");
      expect(svg, `${file} role`).toContain('role="img"');
      expect(svg, `${file} aria-label`).toContain('aria-label="');
      expect(svg, `${file} --accent`).toContain("var(--accent)");
      expect(svg, `${file} --ink`).toContain("var(--ink)");
      expect(svg, `${file} raw hex`).not.toMatch(/#[0-9a-fA-F]{3,8}/);
      expect(svg, `${file} raw rgb`).not.toMatch(/\brgba?\s*\(/i);
      expect(svg, `${file} script`).not.toMatch(/<script/i);
      expect(svg, `${file} school name`).not.toMatch(/\b(UAH|Calhoun|EE\s?\d{3}|MA\s?\d{3}|PH\s?\d{3})\b/i);
    }

    for (const file of heroFiles) {
      const svg = readFileSync(join("public/art/chapter-26", file), "utf8");
      expect(svg, `${file} chapter chip`).toContain(">26<");
    }

    const brief = readFileSync("art-briefs/chapter-26.md", "utf8");
    expect(brief).toContain("chapter-26/");
    expect(brief).toContain("Unit G");
    expect(brief).not.toMatch(/\b(UAH|Calhoun|EE\s?\d{3}|CPE\s?\d{3}|MA\s?\d{3}|PH\s?\d{3})\b/i);
    for (const file of svgFiles) {
      expect(brief, `art brief mentions ${file}`).toContain(file);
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
  const lesson = diodesChapter.lessons.find((item) => item.id === lessonId);
  const found = lesson?.problems?.find((item) => item.id === problemId);
  if (!found) throw new Error(`${lessonId}/${problemId}`);
  return found;
}

function getNumStep(item: Problem, id: string): NumStep {
  const step = item.steps.find((entry) => entry.id === id);
  if (!step || step.kind !== "number") throw new Error(id);
  return step;
}
