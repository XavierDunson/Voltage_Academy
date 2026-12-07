// @vitest-environment jsdom
import { createElement } from "react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import badgeSvg from "../../../public/art/chapter-24/badge.svg?raw";
import bossInterfaceSvg from "../../../public/art/chapter-24/boss-interface.svg?raw";
import ledDriverSvg from "../../../public/art/chapter-24/led-driver.svg?raw";
import rcFilterSvg from "../../../public/art/chapter-24/rc-filter.svg?raw";
import requirementsBudgetSvg from "../../../public/art/chapter-24/requirements-budget.svg?raw";
import toleranceBoundsSvg from "../../../public/art/chapter-24/tolerance-bounds.svg?raw";
import { gradeAnswer, toleranceFor, within } from "../../lib/answers";
import {
  E12_OHMS,
  ledResistorDesign,
  powerBudgetCheck,
  rcSizingForTimeConstant,
  sensorInterfaceDesign,
  worstCaseDividerBounds,
} from "../../lib/design-project";
import { evalWithVars } from "../../lib/expr";
import { fill, formatNum, formatQty } from "../../lib/format";
import { bossBonusFor, createStore, progressStore, xpForHints } from "../../lib/progress";
import { makeRng } from "../../lib/rng";
import { LessonPage } from "../../ui/screens";
import { presentationFor, unitFor } from "../../ui/theme/units";
import { CHAPTERS, isLessonOpen, lessonKey } from "../catalog";
import type { ChoiceStep, NumStep, Problem } from "../types";
import {
  BOSS_SENSOR_SETS,
  BOSS_SIGN_OFF_SETS,
  DESIGN_MINI_PROJECT_BOSS_BONUS,
  DESIGN_MINI_PROJECT_FOOTER,
  designMiniProjectChapter,
  DIVIDER_CURRENT_SETS,
  DIVIDER_TOL_SETS,
  LED_E12_SETS,
  LED_POWER_SETS,
  RAIL_BUDGET_SETS,
  RAIL_OVERLOAD_SETS,
  RC_FILTER_SETS,
  RC_MARGIN_SETS,
} from "./design-mini-project";

const HERO_SVGS = [requirementsBudgetSvg, ledDriverSvg, rcFilterSvg, toleranceBoundsSvg, bossInterfaceSvg];
const ALL_SVGS = [...HERO_SVGS, badgeSvg];
const ALLOWED_UNITS = new Set(["V", "A", "Ω", "W", "s", "F", "Hz", ""]);
const RESERVED_VAR_NAMES = new Set([
  "e",
  "pi",
  "tau",
  "theta",
  "sin",
  "cos",
  "tan",
  "log",
  "ln",
  "exp",
  "abs",
  "sqrt",
  "is",
]);

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function containsStandaloneNumber(text: string, n: number): boolean {
  const candidates = new Set<string>([formatNum(n)]);
  if (Math.abs(n) >= 0.01 && Math.abs(n) < 10000) {
    candidates.add(n.toFixed(2).replace(/\.?0+$/, ""));
  }
  for (const formatted of candidates) {
    const re = new RegExp(`(?<![A-Za-z0-9.])${escapeRegex(formatted)}(?![A-Za-z0-9.])`);
    if (re.test(text)) return true;
  }
  return false;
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

function statedNumbers(text: string): number[] {
  const found: number[] = [];
  const consumed = new Array(text.length).fill(false);
  const mark = (start: number, end: number, value: number) => {
    if (consumed.slice(start, end).some(Boolean)) return;
    for (let i = start; i < end; i++) consumed[i] = true;
    if (Number.isFinite(value)) found.push(value);
  };
  const sci = /(\d+(?:\.\d+)?)\s*(?:×|x|\*)\s*10\s*(?:\^)?\s*([⁻⁺]?[⁰¹²³⁴⁵⁶⁷⁸⁹+-]?\d*)/gi;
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
  for (const match of text.matchAll(/-?\d+(?:\.\d+)?/g)) {
    mark(match.index ?? 0, (match.index ?? 0) + match[0].length, Number(match[0]));
  }
  return found;
}

function countUnescapedDollars(text: string): number {
  let count = 0;
  for (let i = 0; i < text.length; i += 1) {
    if (text[i] === "$" && (i === 0 || text[i - 1] !== "\\")) {
      count += 1;
    }
  }
  return count;
}

function stripLatexBraces(text: string): string {
  let prev = "";
  let cur = text;
  while (cur !== prev) {
    prev = cur;
    cur = cur
      .replace(/\\text\{[^{}]*\}/g, "")
      .replace(/\\mathrm\{[^{}]*\}/g, "")
      .replace(/[_^]\{[^{}]*\}/g, "")
      .replace(/\\frac\{[^{}]*\}\{[^{}]*\}/g, "");
  }
  return cur;
}

afterEach(() => cleanup());
beforeEach(() => progressStore.reset());

describe("chapter 24 metadata, lessons, schematics, and tone", () => {
  it("defines chapter 24 fields, 5 playable lessons, boss bonus, and clean copy", () => {
    expect(designMiniProjectChapter.id).toBe("design-mini-project");
    expect(designMiniProjectChapter.number).toBe(24);
    expect(designMiniProjectChapter.title).toBe("Model it: a design mini-project");
    expect(designMiniProjectChapter.badge).toBe("Bench Designer");
    expect(designMiniProjectChapter.art).toBe("design-budget");
    expect(DESIGN_MINI_PROJECT_BOSS_BONUS).toBe(48);
    expect(DESIGN_MINI_PROJECT_FOOTER).toBe(
      "Voltage Academy is a practice companion to your college coursework, not a replacement for it.",
    );

    expect(designMiniProjectChapter.lessons.map((lesson) => lesson.id)).toEqual([
      "requirements-budget",
      "led-driver-design",
      "rc-filter-sizing",
      "tolerance-worst-case",
      "boss-sensor-interface",
    ]);
    expect(designMiniProjectChapter.lessons.map((lesson) => lesson.title)).toEqual([
      "Requirements, constraints, and power budgets",
      "LED current-limiting resistor and standard E12 values",
      "RC smoothing filter and time-constant sizing",
      "Component tolerances and worst-case bounds",
      "Boss: sensor-to-ADC interface stage",
    ]);
    expect(designMiniProjectChapter.lessons.every((lesson) => lesson.kind === "play")).toBe(true);
    expect(designMiniProjectChapter.lessons.filter((lesson) => lesson.boss)).toHaveLength(1);
    expect(designMiniProjectChapter.lessons.at(-1)?.boss).toBe(true);
    expect(designMiniProjectChapter.lessons.at(-1)?.problems?.[0]?.steps.length).toBeGreaterThanOrEqual(4);

    const expectedArt = ["design-budget", "design-led", "design-rc", "design-tolerance", "design-boss"];
    const expectedModes = ["led-budget", "led-budget", "rc-stage", "worst-case", "sensor-boss"];

    designMiniProjectChapter.lessons.forEach((lesson, idx) => {
      expect(lesson.blocks?.some((block) => block.type === "art" && block.art === expectedArt[idx])).toBe(true);
      expect(lesson.problems?.length ?? 0).toBeGreaterThanOrEqual(2);
      for (const block of lesson.blocks ?? []) {
        if (block.text) {
          expect(countUnescapedDollars(block.text) % 2, `${lesson.id} block unbalanced $`).toBe(0);
        }
      }
      for (const problem of lesson.problems ?? []) {
        expect(problem.schematic).toBeDefined();
        const spec = problem.schematic!(problem.generate(makeRng(1)));
        expect(spec.kind).toBe("design-spec");
        expect(spec.designSpec?.kind).toBe("design-spec");
        expect(spec.designSpec?.mode).toBe(expectedModes[idx]);
        expect(spec.designSpec?.vinLabel.trim().length).toBeGreaterThan(0);
        expect(spec.designSpec?.rLabel.trim().length).toBeGreaterThan(0);
        expect(spec.designSpec?.loadLabel.trim().length).toBeGreaterThan(0);
        expect(spec.designSpec?.targetLabel.trim().length).toBeGreaterThan(0);
      }
    });

    const corpus = JSON.stringify({ chapter: designMiniProjectChapter, presentation: presentationFor("design-mini-project") });
    expect(corpus).toContain(DESIGN_MINI_PROJECT_FOOTER);
    expect(corpus).not.toMatch(/\b(UAH|Calhoun|MIT|Stanford|Harvard|EE\s?\d{3}|CPE\s?\d{3}|MA\s?\d{3}|PH\s?\d{3})\b/i);
    expect(corpus).not.toMatch(/on this browser|in this browser|this browser|localStorage|saved locally/i);
    expect(corpus).not.toMatch(/\*\*|`/);
  });
});

describe("chapter 24 catalog wiring, unit placement, and gating", () => {
  it("mounts design-mini-project after flip-flops-fsm and before efields with Unit F metadata", () => {
    const ids = CHAPTERS.map((chapter) => chapter.id);
    expect(ids.filter((id) => id === "design-mini-project")).toEqual(["design-mini-project"]);
    expect(ids.indexOf("design-mini-project")).toBeGreaterThan(ids.indexOf("flip-flops-fsm"));
    expect(ids.indexOf("design-mini-project")).toBeLessThan(ids.indexOf("efields"));
    expect(unitFor("design-mini-project")).toBe("F");

    const pres = presentationFor("design-mini-project");
    expect(pres).toBeDefined();
    expect(pres?.gateSolution).toBe(true);
    expect(pres?.bossBonus).toBe(DESIGN_MINI_PROJECT_BOSS_BONUS);
    expect(pres?.badgeTitle).toBe("Bench Designer");
    expect(pres?.footer).toBe(DESIGN_MINI_PROJECT_FOOTER);

    const idx = ids.indexOf("design-mini-project");
    const first = designMiniProjectChapter.lessons[0]!;
    const prevWithBoss = [...CHAPTERS.slice(0, idx)]
      .reverse()
      .find((c) => c.number < designMiniProjectChapter.number && c.lessons.some((l) => l.boss))!;
    const prevBoss = prevWithBoss.lessons.find((l) => l.boss)!;
    const prevBossKey = lessonKey(prevWithBoss.id, prevBoss.id);
    const nextChapter = CHAPTERS[idx + 1]!;

    expect(isLessonOpen(designMiniProjectChapter, first, [])).toBe(false);
    expect(isLessonOpen(designMiniProjectChapter, first, [prevBossKey])).toBe(true);
    expect(isLessonOpen(nextChapter, nextChapter.lessons[0]!, [prevBossKey])).toBe(false);
    expect(isLessonOpen(nextChapter, nextChapter.lessons[0]!, ["design-mini-project/boss-sensor-interface"])).toBe(true);
  });

  it("withholds boss bonus in LessonPage when every boss step uses Show me", async () => {
    const user = userEvent.setup();
    const idx = CHAPTERS.findIndex((c) => c.id === "design-mini-project");
    const prevWithBoss = [...CHAPTERS.slice(0, idx)]
      .reverse()
      .find((c) => c.number < designMiniProjectChapter.number && c.lessons.some((l) => l.boss))!;
    const prevBoss = prevWithBoss.lessons.find((l) => l.boss)!;

    progressStore.completeLesson(lessonKey(prevWithBoss.id, prevBoss.id));
    for (const lesson of designMiniProjectChapter.lessons.slice(0, 4)) {
      progressStore.completeLesson(lessonKey("design-mini-project", lesson.id));
    }
    const startXp = progressStore.get().xp;

    render(
      createElement(
        MemoryRouter,
        { initialEntries: ["/learn/design-mini-project/boss-sensor-interface"] },
        createElement(
          Routes,
          null,
          createElement(Route, { path: "/learn/:chapterId/:lessonId", element: createElement(LessonPage) }),
          createElement(Route, { path: "/path", element: createElement("div", null, "Path") }),
        ),
      ),
    );

    const bossProblems = designMiniProjectChapter.lessons[4]!.problems!;
    for (const problem of bossProblems) {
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

    await waitFor(() => expect(progressStore.get().lessons).toContain("design-mini-project/boss-sensor-interface"));
    expect(progressStore.get().badges).toContain("design-mini-project");
    expect(progressStore.get().xp).toBe(startXp);
  }, 15000);
});

describe("chapter 24 tutor rules over 40 seeds", () => {
  it("uses safe var names, allowed units, balanced $, 3 non-leaking hints, and collision-free mistakes", () => {
    for (const lesson of designMiniProjectChapter.lessons) {
      for (const problem of lesson.problems ?? []) {
        expect(problem.steps.length).toBeGreaterThan(0);
        for (let seed = 1; seed <= 40; seed += 1) {
          const vars = problem.generate(makeRng(seed));
          for (const [key, val] of Object.entries(vars)) {
            expect(RESERVED_VAR_NAMES.has(key.toLowerCase()), `${problem.id} uses reserved var ${key}`).toBe(false);
            expect(Number.isFinite(val), `${problem.id} var ${key} finite`).toBe(true);
          }

          const filledIntro = fill(problem.intro, vars);
          expect(countUnescapedDollars(filledIntro) % 2, `${problem.id} intro unbalanced $`).toBe(0);
          expect(stripLatexBraces(filledIntro)).not.toMatch(/\{[A-Za-z_][A-Za-z0-9_]*\}/);

          for (const step of problem.steps) {
            expect(step.hints).toHaveLength(3);
            expect(step.solution.trim().length).toBeGreaterThan(10);

            const filledPrompt = fill(step.prompt, vars);
            const filledSolution = fill(step.solution, vars);
            expect(countUnescapedDollars(filledPrompt) % 2, `${step.id} prompt unbalanced $`).toBe(0);
            expect(countUnescapedDollars(filledSolution) % 2, `${step.id} solution unbalanced $`).toBe(0);
            expect(stripLatexBraces(filledPrompt)).not.toMatch(/\{[A-Za-z_][A-Za-z0-9_]*\}/);
            expect(stripLatexBraces(filledSolution)).not.toMatch(/\{[A-Za-z_][A-Za-z0-9_]*\}/);

            const filledHints = step.hints.map((h) => fill(h, vars));
            for (const h of filledHints) {
              expect(h.trim().length).toBeGreaterThan(10);
              expect(h, `${lesson.id}/${problem.id}/${step.id} hint has $`).not.toContain("$");
              expect(h, `${lesson.id}/${problem.id}/${step.id} hint has unresolved var`).not.toMatch(
                /\{[A-Za-z_][A-Za-z0-9_]*\}/,
              );
            }

            if (step.kind === "number") {
              const numStep = step as NumStep;
              expect(ALLOWED_UNITS.has(numStep.unit), `${numStep.id} invalid unit ${numStep.unit}`).toBe(true);

              const expected = evalWithVars(numStep.expect, vars);
              const abs = numStep.abs !== undefined ? numStep.abs : toleranceFor(expected);
              expect(Number.isFinite(expected), `${lesson.id}/${problem.id}/${numStep.id} seed ${seed}`).toBe(true);
              expect(gradeAnswer(String(expected), expected, { unit: numStep.unit, abs }).status).toBe("correct");

              if (numStep.unit) {
                const qty = formatQty(expected, numStep.unit);
                expect(gradeAnswer(qty, expected, { unit: numStep.unit, abs }).status, `${numStep.id} ${qty}`).toBe(
                  "correct",
                );
              }

              expect(numStep.mistakes?.length ?? 0, `${numStep.id} mistakes`).toBeGreaterThanOrEqual(2);
              const mistakeValues: number[] = [];
              for (const mistake of numStep.mistakes ?? []) {
                expect(mistake.message, `${numStep.id} mistake has $`).not.toContain("$");
                expect(mistake.message.trim().length).toBeGreaterThan(10);
                const filledMsg = fill(mistake.message, vars);
                expect(filledMsg).not.toMatch(/\{[A-Za-z_][A-Za-z0-9_]*\}/);

                const wrongVal = evalWithVars(mistake.value, vars);
                expect(Number.isFinite(wrongVal), `${numStep.id} mistake ${mistake.value}`).toBe(true);
                expect(
                  within(wrongVal, expected, 0.015, abs),
                  `${lesson.id}/${problem.id}/${numStep.id} mistake ${mistake.value}=${wrongVal} collided with ${expected} on seed ${seed}`,
                ).toBe(false);
                for (const prev of mistakeValues) {
                  expect(
                    within(wrongVal, prev, 0.015, abs),
                    `${lesson.id}/${problem.id}/${numStep.id} mistake ${mistake.value}=${wrongVal} collided with earlier mistake ${prev} on seed ${seed}`,
                  ).toBe(false);
                }
                mistakeValues.push(wrongVal);

                const miss = gradeAnswer(String(wrongVal), expected, { unit: numStep.unit, abs }, [
                  { value: wrongVal, message: filledMsg },
                ]);
                expect(miss.status).toBe("wrong");
                if (miss.status === "wrong") expect(miss.message).toBe(filledMsg);
              }

              const givens = Object.values(vars);
              filledHints.forEach((hintText, idx) => {
                if (numStep.expect.length > 2) {
                  expect(hintText, `${numStep.id} hint ${idx + 1} leaked raw expect`).not.toContain(numStep.expect);
                }
                expect(
                  containsStandaloneNumber(hintText, expected),
                  `${lesson.id}/${problem.id}/${numStep.id} seed ${seed} hint ${idx + 1} leaked ${expected}: "${hintText}"`,
                ).toBe(false);
                for (const stated of statedNumbers(hintText)) {
                  const matchesAnswer = within(stated, expected, 0.015, abs);
                  const matchesGiven = givens.some((g) => within(stated, g, 0.015, toleranceFor(g)));
                  if (matchesAnswer && !matchesGiven) {
                    throw new Error(
                      `${lesson.id}/${problem.id}/${numStep.id} seed ${seed} hint ${idx + 1} stated ${stated} matching ${expected}: "${hintText}"`,
                    );
                  }
                }
                if (numStep.unit) {
                  expect(
                    hintText.includes(formatQty(expected, numStep.unit)),
                    `${numStep.id} hint ${idx + 1} leaked formatted qty: "${hintText}"`,
                  ).toBe(false);
                }
              });
            } else {
              const choiceStep = step as ChoiceStep;
              expect(choiceStep.choices.length).toBeGreaterThanOrEqual(3);
              expect(choiceStep.choices.some((c) => c.id === choiceStep.correct)).toBe(true);
              for (const c of choiceStep.choices) {
                expect(c.label, `${choiceStep.id} choice ${c.id} has $`).not.toContain("$");
                expect(fill(c.label, vars)).not.toMatch(/\{[A-Za-z_][A-Za-z0-9_]*\}/);
                if (c.id === choiceStep.correct) continue;
                expect(choiceStep.wrong[c.id]?.trim().length).toBeGreaterThan(10);
                expect(choiceStep.wrong[c.id]).not.toContain("$");
                expect(fill(choiceStep.wrong[c.id]!, vars)).not.toMatch(/\{[A-Za-z_][A-Za-z0-9_]*\}/);
              }
              const correctChoice = choiceStep.choices.find((c) => c.id === choiceStep.correct)!;
              const hint3Lower = filledHints[2]!.toLowerCase();
              expect(hint3Lower.includes(fill(correctChoice.label, vars).toLowerCase())).toBe(false);
            }
          }
        }
      }
    }
  }, 15000);
});

describe("chapter 24 design-project solver verification", () => {
  it("verifies Lesson 1 power budget and overload audit against powerBudgetCheck", () => {
    const passProb = getProblem("requirements-budget", "rail-budget-check");
    for (const s of RAIL_BUDGET_SETS) {
      const check = powerBudgetCheck(s.vRail, [s.i1Ma, s.i2Ma, s.i3Ma], s.railMaxW, s.deratePct);
      expect(check.withinBudget).toBe(true);
      expect(evalWithVars(getNumStep(passProb, "total-current").expect, s)).toBeCloseTo(check.totalCurrentA, 9);
      expect(evalWithVars(getNumStep(passProb, "total-power").expect, s)).toBeCloseTo(check.totalPowerW, 9);
      expect(evalWithVars(getNumStep(passProb, "allowable-power").expect, s)).toBeCloseTo(check.allowableW, 9);
      expect(evalWithVars(getNumStep(passProb, "budget-margin").expect, s)).toBeCloseTo(check.marginW, 9);
    }

    const failProb = getProblem("requirements-budget", "rail-overload-audit");
    for (const s of RAIL_OVERLOAD_SETS) {
      const check = powerBudgetCheck(s.vRail, [s.i1Ma, s.i2Ma, s.i3Ma], s.railMaxW, s.deratePct);
      expect(check.withinBudget).toBe(false);
      expect(evalWithVars(getNumStep(failProb, "allowable-w").expect, s)).toBeCloseTo(check.allowableW, 9);
      expect(evalWithVars(getNumStep(failProb, "total-w").expect, s)).toBeCloseTo(check.totalPowerW, 9);
      expect(evalWithVars(getNumStep(failProb, "margin-w").expect, s)).toBeCloseTo(check.marginW, 9);
      expect(check.marginW).toBeLessThan(0);
    }
  });

  it("verifies Lesson 2 E12 LED sizing and 2x derating against ledResistorDesign and E12_OHMS", () => {
    const p1 = getProblem("led-driver-design", "led-e12-sizing");
    for (const s of LED_E12_SETS) {
      const design = ledResistorDesign(s.vsV, s.vfV, s.targetA, E12_OHMS);
      const vars = { ...s, chosenE12: design.chosenOhm };
      expect(E12_OHMS).toContain(design.chosenOhm);
      expect(design.chosenOhm).toBeGreaterThan(s.belowE12);
      expect(design.chosenOhm).toBeLessThan(s.nextUpE12);
      expect(evalWithVars(getNumStep(p1, "exact-r").expect, vars)).toBeCloseTo(design.exactOhm, 9);
      expect(evalWithVars(getNumStep(p1, "chosen-e12").expect, vars)).toBeCloseTo(design.chosenOhm, 9);
      expect(evalWithVars(getNumStep(p1, "actual-i").expect, vars)).toBeCloseTo(design.actualCurrentA, 9);
      expect(design.actualCurrentA).toBeLessThanOrEqual(s.targetA);
      expect(evalWithVars(getNumStep(p1, "resistor-power").expect, vars)).toBeCloseTo(design.resistorPowerW, 9);
    }

    const p2 = getProblem("led-driver-design", "led-wattage-derating");
    for (const s of LED_POWER_SETS) {
      const design = ledResistorDesign(s.vsV, s.vfV, s.targetA, E12_OHMS);
      const vars = { ...s, chosenE12: design.chosenOhm };
      expect(E12_OHMS).toContain(design.chosenOhm);
      expect(design.chosenOhm).toBeGreaterThan(s.belowE12);
      expect(evalWithVars(getNumStep(p2, "chosen-e12").expect, vars)).toBeCloseTo(design.chosenOhm, 9);
      expect(evalWithVars(getNumStep(p2, "resistor-power").expect, vars)).toBeCloseTo(design.resistorPowerW, 9);
      const derated = evalWithVars(getNumStep(p2, "derated-wattage").expect, vars);
      expect(derated).toBeCloseTo(2 * design.resistorPowerW, 9);
      expect(derated).toBeGreaterThan(0.5);
      expect(derated).toBeLessThan(1.0);
      expect(design.minWattageRatingW).toBe(1);
    }
  });

  it("verifies Lesson 3 RC time-constant sizing and worst-case cutoff against rcSizingForTimeConstant", () => {
    const p1 = getProblem("rc-filter-sizing", "rc-tau-and-cutoff");
    for (const s of RC_FILTER_SETS) {
      const rc = rcSizingForTimeConstant(s.tauReqS, s.rOhm, s.tolFrac);
      expect(evalWithVars(getNumStep(p1, "c-exact").expect, s)).toBeCloseTo(rc.cExactF, 12);
      expect(evalWithVars(getNumStep(p1, "c-worst-max").expect, s)).toBeCloseTo(rc.cWorstMaxF, 12);
      expect(evalWithVars(getNumStep(p1, "fc-nom").expect, s)).toBeCloseTo(rc.fCutoffHz, 9);
      expect(evalWithVars(getNumStep(p1, "fc-worst").expect, s)).toBeCloseTo(rc.worstCaseFcHz, 9);
    }

    const p2 = getProblem("rc-filter-sizing", "rc-noise-corner");
    for (const s of RC_MARGIN_SETS) {
      const rc = rcSizingForTimeConstant(s.tauReqS, s.rOhm, s.tolFrac);
      expect(evalWithVars(getNumStep(p2, "c-min").expect, s)).toBeCloseTo(rc.cWorstMinF, 12);
      const fcWorst = evalWithVars(getNumStep(p2, "fc-worst").expect, s);
      expect(fcWorst).toBeCloseTo(rc.worstCaseFcHz, 9);
      expect(fcWorst).toBeGreaterThan(s.fSignalMinHz);
    }
  });

  it("verifies Lesson 4 divider tolerance bounds against worstCaseDividerBounds", () => {
    const p1 = getProblem("tolerance-worst-case", "divider-worst-case-corners");
    for (const s of DIVIDER_TOL_SETS) {
      const bounds = worstCaseDividerBounds(s.vsV, s.rTopOhm, s.rBotOhm, s.tolFrac);
      expect(evalWithVars(getNumStep(p1, "v-min").expect, s)).toBeCloseTo(bounds.vMinV, 9);
      expect(evalWithVars(getNumStep(p1, "v-max").expect, s)).toBeCloseTo(bounds.vMaxV, 9);
    }

    const p2 = getProblem("tolerance-worst-case", "divider-current-and-bounds");
    for (const s of DIVIDER_CURRENT_SETS) {
      const bounds = worstCaseDividerBounds(s.vsV, s.rTopOhm, s.rBotOhm, s.tolFrac);
      expect(evalWithVars(getNumStep(p2, "v-nom").expect, s)).toBeCloseTo(bounds.vNominalV, 9);
      expect(evalWithVars(getNumStep(p2, "v-max").expect, s)).toBeCloseTo(bounds.vMaxV, 9);
      expect(evalWithVars(getNumStep(p2, "i-max").expect, s)).toBeCloseTo(bounds.maxCurrentA, 9);
    }
  });

  it("verifies Lesson 5 boss sensor-to-ADC stage against sensorInterfaceDesign and worstCaseDividerBounds", () => {
    const p1 = getProblem("boss-sensor-interface", "boss-adc-divider-and-filter");
    for (const s of BOSS_SENSOR_SETS) {
      const design = sensorInterfaceDesign(s.vSensorMax, s.vAdcMax, s.rTopOhm, s.cFilterF, s.tolFrac);
      const rBotMax = evalWithVars(getNumStep(p1, "rbot-max").expect, s);
      const rTh = (s.rTopOhm * design.rBotMaxOhm) / (s.rTopOhm + design.rBotMaxOhm);

      expect(rBotMax).toBeCloseTo(design.rBotMaxOhm, 9);
      expect(design.vWorstMaxV).toBeCloseTo(s.vAdcMax, 9);
      expect(evalWithVars(getNumStep(p1, "v-nom-out").expect, s)).toBeCloseTo(design.vNominalOutV, 9);
      expect(evalWithVars(getNumStep(p1, "r-th").expect, s)).toBeCloseTo(rTh, 9);
      expect(evalWithVars(getNumStep(p1, "tau-filt").expect, s)).toBeCloseTo(design.tauS, 12);
      expect(evalWithVars(getNumStep(p1, "fc-filt").expect, s)).toBeCloseTo(design.fcHz, 9);
    }

    const p2 = getProblem("boss-sensor-interface", "boss-standard-e12-verification");
    for (const s of BOSS_SIGN_OFF_SETS) {
      expect(E12_OHMS).toContain(s.rBotSafe);
      expect(E12_OHMS).toContain(s.rBotUnsafe);
      const design = sensorInterfaceDesign(s.vSensorMax, s.vAdcMax, s.rTopOhm, 10e-9, s.tolFrac);
      expect(s.rBotSafe).toBeLessThanOrEqual(design.rBotMaxOhm);
      expect(s.rBotUnsafe).toBeGreaterThan(design.rBotMaxOhm);

      const safeBounds = worstCaseDividerBounds(s.vSensorMax, s.rTopOhm, s.rBotSafe, s.tolFrac);
      const unsafeBounds = worstCaseDividerBounds(s.vSensorMax, s.rTopOhm, s.rBotUnsafe, s.tolFrac);
      expect(safeBounds.vMaxV).toBeLessThan(s.vAdcMax);
      expect(unsafeBounds.vMaxV).toBeGreaterThan(s.vAdcMax);

      expect(evalWithVars(getNumStep(p2, "v-max-safe").expect, s)).toBeCloseTo(safeBounds.vMaxV, 9);
      expect(evalWithVars(getNumStep(p2, "i-max-safe").expect, s)).toBeCloseTo(safeBounds.maxCurrentA, 9);
    }
  });
});

describe("chapter 24 play-through, XP voiding, boss bonus gating, and reload persistence", () => {
  it("voids XP on Show me, gates bossBonusFor cleanly, and persists Bench Designer badge after reload", () => {
    expect(xpForHints(0, true)).toBe(0);
    expect(bossBonusFor(DESIGN_MINI_PROJECT_BOSS_BONUS, false)).toBe(0);
    expect(bossBonusFor(DESIGN_MINI_PROJECT_BOSS_BONUS, true)).toBe(DESIGN_MINI_PROJECT_BOSS_BONUS);

    const storage = memory();
    const store = createStore(storage);
    store.noteReveal();
    store.award("design-mini-project/requirements-budget:shown:1", xpForHints(2, true));
    expect(store.get().xp).toBe(0);

    let expected = 0;
    for (const lesson of designMiniProjectChapter.lessons) {
      for (const problem of lesson.problems ?? []) {
        const gain = problem.steps.length * 24;
        expected += gain;
        store.award(`${lessonKey("design-mini-project", lesson.id)}:${problem.id}:1`, gain);
      }
      store.completeLesson(
        lessonKey("design-mini-project", lesson.id),
        lesson.boss ? "design-mini-project" : undefined,
      );
    }
    const bonus = bossBonusFor(DESIGN_MINI_PROJECT_BOSS_BONUS, true);
    store.award(`${lessonKey("design-mini-project", "boss-sensor-interface")}:boss-bonus`, bonus);
    expected += bonus;

    const reloaded = createStore(storage);
    expect(reloaded.get().xp).toBe(expected);
    expect(reloaded.get().badges).toContain("design-mini-project");
    expect(reloaded.get().lessons).toContain("design-mini-project/boss-sensor-interface");
  });
});

describe("chapter 24 SVG and art brief compliance", () => {
  it("ships original token-styled SVGs with role=img, aria-label, >24< chip, SPEC badge, and zero raw colors", () => {
    for (const svg of ALL_SVGS) {
      expect(svg).toContain('role="img"');
      expect(svg).toContain('aria-label="');
      expect(svg).toContain("var(--accent)");
      expect(svg).toContain("var(--ink)");
      expect(svg).not.toMatch(/#[0-9a-fA-F]{3,8}/);
      expect(svg).not.toMatch(/\brgba?\s*\(/i);
      expect(svg).not.toMatch(/<script/i);
      expect(svg).not.toMatch(/UAH|Calhoun|EE\s?\d|MA\s?\d/i);
    }
    for (const hero of HERO_SVGS) {
      expect(hero).toContain(">24<");
    }
    expect(badgeSvg).toContain(">SPEC<");
  });

  it("documents every chapter 24 scene in art-briefs/chapter-24.md", async () => {
    const fsId = "node:fs";
    const { readFileSync } = (await import(/* @vite-ignore */ fsId)) as {
      readFileSync: (file: string, encoding: string) => string;
    };
    const brief = readFileSync("art-briefs/chapter-24.md", "utf8");
    for (const file of [
      "requirements-budget.svg",
      "led-driver.svg",
      "rc-filter.svg",
      "tolerance-bounds.svg",
      "boss-interface.svg",
      "badge.svg",
    ]) {
      expect(brief).toContain(file);
    }
    expect(brief).not.toMatch(/\b(UAH|Calhoun|EE\s?\d{3}|MA\s?\d{3})\b/i);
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
  const lesson = designMiniProjectChapter.lessons.find((item) => item.id === lessonId);
  const found = lesson?.problems?.find((item) => item.id === problemId);
  if (!found) throw new Error(`${lessonId}/${problemId}`);
  return found;
}

function getNumStep(item: Problem, id: string): NumStep {
  const step = item.steps.find((entry) => entry.id === id);
  if (!step || step.kind !== "number") throw new Error(id);
  return step;
}
