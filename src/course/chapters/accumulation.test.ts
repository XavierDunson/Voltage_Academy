// @vitest-environment jsdom
import { createElement } from "react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { gradeAnswer, toleranceFor, within } from "../../lib/answers";
import {
  capacitorStoredEnergy,
  capacitorVoltageChange,
  expPulseIntegral,
  halfLifeFromTau,
  piecewiseIntegral,
  powerIntegral,
  simpsonIntegral,
  timeToFraction,
  trapezoidArea,
} from "../../lib/accumulation";
import { evalWithVars } from "../../lib/expr";
import { fill, formatNum, formatQty } from "../../lib/format";
import { bossBonusFor, createStore, progressStore, xpForHints } from "../../lib/progress";
import { makeRng } from "../../lib/rng";
import { LessonPage } from "../../ui/screens";
import { presentationFor, unitFor } from "../../ui/theme/units";
import { CHAPTERS, isLessonOpen, lessonKey } from "../catalog";
import type { ChoiceStep, NumStep, Problem } from "../types";
import {
  ACCUMULATION_BOSS_BONUS,
  ACCUMULATION_FOOTER,
  accumulationChapter,
  BOSS_BUDGET_SETS,
  buildBossPulsePoints,
  CAP_ENERGY_SETS,
  DECAY_TIME_SETS,
  EXP_PULSE_SETS,
  FTC_WINDOW_SETS,
  INDUCTOR_FLUX_SETS,
  POWER_ANTIDERIV_SETS,
  TRAPEZOID_PULSE_SETS,
  TWO_SEG_PULSE_SETS,
} from "./accumulation";

const RESERVED_VAR_NAMES = new Set(["e", "pi", "tau", "theta", "sin", "cos", "tan", "log", "ln", "exp", "abs", "sqrt", "t"]);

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

afterEach(() => cleanup());
beforeEach(() => progressStore.reset());

describe("chapter 17 metadata, placement, and tone", () => {
  it("mounts chapter 17 after flip-flops-fsm (and rates when present) and directly before efields with Unit D mapping", () => {
    const ids = CHAPTERS.map((chapter) => chapter.id);
    expect(ids.filter((id) => id === "accumulation")).toEqual(["accumulation"]);
    expect(ids.indexOf("accumulation")).toBeGreaterThan(ids.indexOf("flip-flops-fsm"));
    if (ids.includes("rates")) expect(ids.indexOf("accumulation")).toBe(ids.indexOf("rates") + 1);
    expect(ids.indexOf("efields")).toBeGreaterThan(ids.indexOf("accumulation"));
    expect(accumulationChapter.number).toBe(17);
    expect(accumulationChapter.title).toBe("Accumulation, e and ln");
    expect(accumulationChapter.badge).toBe("Area Builder");
    expect(accumulationChapter.art).toBe("acc-area");
    expect(accumulationChapter.topics).toEqual([
      "Area under a curve",
      "Antiderivatives & FTC",
      "e^x and ln(x)",
      "Charge Q = ∫i dt & energy",
    ]);
    expect(unitFor("accumulation")).toBe("D");

    const pres = presentationFor("accumulation");
    expect(pres?.gateSolution).toBe(true);
    expect(pres?.bossBonus).toBe(ACCUMULATION_BOSS_BONUS);
    expect(pres?.badgeTitle).toBe("Area Builder");
    expect(pres?.footer).toBe(ACCUMULATION_FOOTER);
    expect(ACCUMULATION_FOOTER).toBe(
      "Voltage Academy is a practice companion to your college coursework, not a replacement for it.",
    );
  });

  it("ships five playable lessons in order, area-curve schematics, >=4 boss steps, and clean copy", () => {
    expect(accumulationChapter.lessons.map((lesson) => lesson.id)).toEqual([
      "area-is-total",
      "antiderivatives-ftc",
      "exp-and-ln",
      "charge-and-energy",
      "boss-pulse-budget",
    ]);
    expect(accumulationChapter.lessons.every((lesson) => lesson.kind === "play")).toBe(true);
    expect(accumulationChapter.lessons.filter((lesson) => lesson.boss)).toHaveLength(1);
    expect(accumulationChapter.lessons.at(-1)?.boss).toBe(true);

    for (const lesson of accumulationChapter.lessons.slice(0, 4)) {
      expect(lesson.problems?.length ?? 0).toBeGreaterThanOrEqual(2);
      expect(lesson.blocks?.some((block) => block.type === "art")).toBe(true);
    }

    const bossLesson = accumulationChapter.lessons[4]!;
    expect(bossLesson.blocks?.some((block) => block.type === "art")).toBe(true);
    const bossSteps = (bossLesson.problems ?? []).reduce((sum, p) => sum + p.steps.length, 0);
    expect(bossSteps).toBeGreaterThanOrEqual(4);

    for (const problem of accumulationChapter.lessons[0]?.problems ?? []) {
      expect(problem.schematic).toBeDefined();
    }
    for (const problem of bossLesson.problems ?? []) {
      expect(problem.schematic).toBeDefined();
    }

    const corpus = JSON.stringify({
      chapter: accumulationChapter,
      presentation: presentationFor("accumulation"),
    });
    expect(corpus).toContain(ACCUMULATION_FOOTER);
    expect(corpus).not.toMatch(/\b(UAH|Calhoun|MIT|Stanford|EE\s?\d{3}|CPE\s?\d{3}|MA\s?\d{3}|PH\s?\d{3})\b/i);
    expect(corpus).not.toMatch(/on this browser|in this browser|localStorage/i);
    expect(corpus).not.toMatch(/\*\*|`/);
  });

  it("unlocks only after the preceding chapter boss and gates the next chapter behind boss-pulse-budget", () => {
    const ids = CHAPTERS.map((chapter) => chapter.id);
    const accIdx = ids.indexOf("accumulation");
    const first = accumulationChapter.lessons[0]!;
    const prevWithBoss = [...CHAPTERS]
      .slice(0, accIdx)
      .reverse()
      .find((c) => c.lessons.some((l) => l.boss))!;
    const prevBossKey = lessonKey(prevWithBoss.id, prevWithBoss.lessons.find((l) => l.boss)!.id);

    expect(isLessonOpen(accumulationChapter, first, [])).toBe(false);
    expect(isLessonOpen(accumulationChapter, first, [prevBossKey])).toBe(true);

    const nextChapter = CHAPTERS[accIdx + 1];
    if (nextChapter) {
      const nextFirst = nextChapter.lessons[0]!;
      expect(isLessonOpen(nextChapter, nextFirst, [prevBossKey])).toBe(false);
      expect(isLessonOpen(nextChapter, nextFirst, ["accumulation/boss-pulse-budget"])).toBe(true);
    }
  });
});

describe("chapter 17 tutor rules over 40 seeds", () => {
  it("uses safe var names, valid area-curve specs, 3 non-leaking hints, non-colliding mistakes, and zero $ in hints/mistakes", () => {
    for (const lesson of accumulationChapter.lessons) {
      for (const problem of lesson.problems ?? []) {
        expect(problem.steps.length).toBeGreaterThan(0);
        for (let seed = 1; seed <= 40; seed++) {
          const vars = problem.generate(makeRng(seed));
          for (const [key, val] of Object.entries(vars)) {
            expect(RESERVED_VAR_NAMES.has(key.toLowerCase()), `${problem.id} uses reserved var ${key}`).toBe(false);
            expect(Number.isFinite(val), `${problem.id} var ${key} finite`).toBe(true);
          }

          if (problem.schematic) {
            const spec = problem.schematic(vars);
            expect(spec.kind).toBe("area-curve");
            expect(spec.areaCurve).toBeDefined();
            if (spec.areaCurve) {
              expect(spec.areaCurve.points.length).toBeGreaterThanOrEqual(2);
              expect(spec.areaCurve.yLabel.trim().length).toBeGreaterThan(0);
              expect(spec.areaCurve.areaLabel?.trim().length ?? 0).toBeGreaterThan(0);
              expect(spec.areaCurve.partLabel?.trim().length ?? 0).toBeGreaterThan(0);
              for (let i = 0; i < spec.areaCurve.points.length; i++) {
                const pt = spec.areaCurve.points[i]!;
                const [tVal, yVal] = Array.isArray(pt) ? pt : [pt.t, pt.y];
                expect(Number.isFinite(tVal)).toBe(true);
                expect(Number.isFinite(yVal)).toBe(true);
                if (i > 0) {
                  const prev = spec.areaCurve.points[i - 1]!;
                  const prevT = Array.isArray(prev) ? prev[0] : prev.t;
                  expect(tVal).toBeGreaterThan(prevT);
                }
              }
            }
          }

          for (const step of problem.steps) {
            expect(step.hints).toHaveLength(3);
            expect(step.solution.trim().length).toBeGreaterThan(10);
            const filledHints = step.hints.map((h) => fill(h, vars));
            for (const hintText of filledHints) {
              expect(hintText.trim().length).toBeGreaterThan(10);
              expect(hintText, `${lesson.id}/${problem.id}/${step.id} hint has $`).not.toContain("$");
              expect(hintText, `${lesson.id}/${problem.id}/${step.id} hint has markdown`).not.toMatch(/\*\*|`/);
            }

            if (step.kind === "number") {
              const numStep = step as NumStep;
              const expected = evalWithVars(numStep.expect, vars);
              const abs = toleranceFor(expected, numStep.abs);
              expect(Number.isFinite(expected), `${lesson.id}/${problem.id}/${numStep.id} seed ${seed}`).toBe(true);
              expect(gradeAnswer(String(expected), expected, { unit: numStep.unit, abs }).status).toBe("correct");

              if (numStep.unit) {
                const qty = formatQty(expected, numStep.unit);
                expect(gradeAnswer(qty, expected, { unit: numStep.unit, abs }).status, `${numStep.id} ${qty}`).toBe(
                  "correct",
                );
              }

              expect(numStep.mistakes?.length ?? 0, `${numStep.id} mistakes`).toBeGreaterThanOrEqual(2);
              for (const mistake of numStep.mistakes ?? []) {
                expect(mistake.message, `${numStep.id} mistake has $`).not.toContain("$");
                expect(mistake.message.trim().length).toBeGreaterThan(10);
                const wrongVal = evalWithVars(mistake.value, vars);
                expect(Number.isFinite(wrongVal), `${numStep.id} mistake ${mistake.value}`).toBe(true);
                expect(
                  within(wrongVal, expected, 0.015, abs),
                  `${lesson.id}/${problem.id}/${numStep.id} mistake ${mistake.value}=${wrongVal} collided with ${expected} on seed ${seed}`,
                ).toBe(false);
                const miss = gradeAnswer(String(wrongVal), expected, { unit: numStep.unit, abs }, [
                  { value: wrongVal, message: fill(mistake.message, vars) },
                ]);
                expect(miss.status).toBe("wrong");
                if (miss.status === "wrong") expect(miss.message).toBe(fill(mistake.message, vars));
              }

              // Strict leak check across ALL 3 hints
              filledHints.forEach((hintText, idx) => {
                if (numStep.expect.length > 2) {
                  expect(hintText, `${numStep.id} hint ${idx + 1} leaked raw expect`).not.toContain(numStep.expect);
                }
                expect(
                  containsStandaloneNumber(hintText, expected),
                  `${lesson.id}/${problem.id}/${numStep.id} seed ${seed} hint ${idx + 1} leaked ${expected}: "${hintText}"`,
                ).toBe(false);
                if (numStep.unit) {
                  expect(
                    hintText.includes(formatQty(expected, numStep.unit)),
                    `${numStep.id} hint ${idx + 1} leaked formatted qty: "${hintText}"`,
                  ).toBe(false);
                }
              });
            } else {
              const choiceStep = step as ChoiceStep;
              expect(choiceStep.choices.some((c) => c.id === choiceStep.correct)).toBe(true);
              for (const c of choiceStep.choices) {
                expect(c.label).not.toContain("$");
                if (c.id === choiceStep.correct) continue;
                expect(choiceStep.wrong[c.id]?.trim().length).toBeGreaterThan(10);
                expect(choiceStep.wrong[c.id]).not.toContain("$");
              }
              const correctChoice = choiceStep.choices.find((c) => c.id === choiceStep.correct)!;
              const hint3Lower = filledHints[2]!.toLowerCase();
              expect(hint3Lower.includes(fill(correctChoice.label, vars).toLowerCase())).toBe(false);
            }
          }
        }
      }
    }
  });
});

describe("chapter 17 independent math and solver verification", () => {
  it("verifies every worked example from the chapter prose against src/lib/accumulation.ts", () => {
    // Lesson 1 worked check: 0 -> 0.4 A in 0.2 s, hold 0.3 s, fall to 0 in 0.1 s -> 0.18 C
    const l1Pts: [number, number][] = [
      [0, 0],
      [0.2, 0.4],
      [0.5, 0.4],
      [0.6, 0],
    ];
    expect(trapezoidArea(0, 0.4, 0.2)).toBeCloseTo(0.04, 9);
    expect(trapezoidArea(0.4, 0.4, 0.3)).toBeCloseTo(0.12, 9);
    expect(trapezoidArea(0.4, 0, 0.1)).toBeCloseTo(0.02, 9);
    expect(piecewiseIntegral(l1Pts)).toBeCloseTo(0.18, 9);

    // Lesson 2 worked check: ∫_1^2 0.06 t^2 dt = 0.14 C
    expect(powerIntegral(0.06, 2, 1, 2)).toBeCloseTo(0.14, 9);
    expect(simpsonIntegral((t) => 0.06 * t * t, 1, 2, 100)).toBeCloseTo(0.14, 9);

    // Lesson 3 worked check: I0 = 0.5 A, tau = 0.2 s -> half-life = 0.2 ln 2, half-life charge = 0.05 C
    const half = halfLifeFromTau(0.2);
    expect(half).toBeCloseTo(0.2 * Math.LN2, 9);
    expect(timeToFraction(0.2, 0.5)).toBeCloseTo(half, 9);
    expect(expPulseIntegral(0.5, 0.2, half)).toBeCloseTo(0.05, 9);
    expect(simpsonIntegral((t) => 0.5 * Math.exp(-t / 0.2), 0, half, 200)).toBeCloseTo(0.05, 7);

    // Lesson 4 worked check: C = 40 mF, Q = 0.4 C -> dV = 10 V, U = 2 J; L = 50 mH, 6 V for 20 ms -> dI = 2.4 A
    expect(capacitorVoltageChange(0.4, 0.04)).toBeCloseTo(10, 9);
    expect(capacitorStoredEnergy(0.04, 10)).toBeCloseTo(2, 9);
    expect(trapezoidArea(6, 6, 0.02) / 0.05).toBeCloseTo(2.4, 9);
  });

  it("verifies Lesson 1 piecewise current pulse sets against trapezoidArea and piecewiseIntegral", () => {
    const p1 = getProblem("area-is-total", "trapezoid-pulse");
    for (const s of TRAPEZOID_PULSE_SETS) {
      const ramp = evalWithVars(getNumStep(p1, "ramp-charge").expect, s);
      const total = evalWithVars(getNumStep(p1, "total-charge").expect, s);
      const pts = p1.schematic!(s).areaCurve!.points.map((pt): [number, number] => (Array.isArray(pt) ? pt : [pt.t, pt.y]));
      expect(ramp).toBeCloseTo(trapezoidArea(0, s.iPeak, s.tRamp), 9);
      expect(total).toBeCloseTo(
        trapezoidArea(0, s.iPeak, s.tRamp) + trapezoidArea(s.iPeak, s.iPeak, s.tHold) + trapezoidArea(s.iPeak, 0, s.tFall),
        9,
      );
      expect(total).toBeCloseTo(piecewiseIntegral(pts), 9);
    }

    const p2 = getProblem("area-is-total", "two-seg-pulse");
    for (const s of TWO_SEG_PULSE_SETS) {
      const q1 = evalWithVars(getNumStep(p2, "seg1-charge").expect, s);
      const qTotal = evalWithVars(getNumStep(p2, "total-charge").expect, s);
      const pts = p2.schematic!(s).areaCurve!.points.map((pt): [number, number] => (Array.isArray(pt) ? pt : [pt.t, pt.y]));
      expect(q1).toBeCloseTo(trapezoidArea(s.i0, s.i1, s.t1), 9);
      expect(qTotal).toBeCloseTo(trapezoidArea(s.i0, s.i1, s.t1) + trapezoidArea(s.i1, s.i2, s.dt2), 9);
      expect(qTotal).toBeCloseTo(piecewiseIntegral(pts), 9);
    }
  });

  it("verifies Lesson 2 antiderivatives & FTC sets against powerIntegral and simpsonIntegral", () => {
    const p1 = getProblem("antiderivatives-ftc", "power-antideriv");
    for (const s of POWER_ANTIDERIV_SETS) {
      const q = evalWithVars(getNumStep(p1, "q-from-zero").expect, s);
      expect(q).toBeCloseTo(powerIntegral(s.coefA, s.expN, 0, s.tEnd), 9);
      expect(q).toBeCloseTo(simpsonIntegral((t) => s.coefA * t ** s.expN, 0, s.tEnd, 200), 7);
    }

    const p2 = getProblem("antiderivatives-ftc", "ftc-window");
    for (const s of FTC_WINDOW_SETS) {
      const q = evalWithVars(getNumStep(p2, "net-charge").expect, s);
      const iAvg = evalWithVars(getNumStep(p2, "avg-current").expect, s);
      expect(q).toBeCloseTo(powerIntegral(s.coefA, s.expN, s.t1, s.t2), 9);
      expect(q).toBeCloseTo(simpsonIntegral((t) => s.coefA * t ** s.expN, s.t1, s.t2, 200), 7);
      expect(iAvg).toBeCloseTo(q / s.dt, 9);
    }
  });

  it("verifies Lesson 3 decay-time and exponential pulse integrals against halfLifeFromTau, timeToFraction, expPulseIntegral, and simpsonIntegral", () => {
    const p1 = getProblem("exp-and-ln", "decay-target-time");
    for (const s of DECAY_TIME_SETS) {
      const tHalf = evalWithVars(getNumStep(p1, "half-life").expect, s);
      const tTarget = evalWithVars(getNumStep(p1, "target-time").expect, s);
      expect(tHalf).toBeCloseTo(halfLifeFromTau(s.tauS), 9);
      expect(s.vZero * Math.exp(-tHalf / s.tauS)).toBeCloseTo(s.vZero / 2, 9);
      expect(tTarget).toBeCloseTo(timeToFraction(s.tauS, s.vTarget / s.vZero), 9);
      expect(s.vZero * Math.exp(-tTarget / s.tauS)).toBeCloseTo(s.vTarget, 9);
    }

    const p2 = getProblem("exp-and-ln", "exp-pulse-integral");
    for (const s of EXP_PULSE_SETS) {
      const qInf = evalWithVars(getNumStep(p2, "infinite-tail").expect, s);
      const qFin = evalWithVars(getNumStep(p2, "finite-tail").expect, s);
      expect(qInf).toBeCloseTo(s.iZero * s.tauS, 9);
      expect(qFin).toBeCloseTo(expPulseIntegral(s.iZero, s.tauS, s.tEnd), 9);
      expect(qFin).toBeCloseTo(simpsonIntegral((t) => s.iZero * Math.exp(-t / s.tauS), 0, s.tEnd, 200), 7);
    }
  });

  it("verifies Lesson 4 capacitor & inductor energy sets against solver helpers and simpsonIntegral", () => {
    const p1 = getProblem("charge-and-energy", "cap-dv-energy");
    for (const s of CAP_ENERGY_SETS) {
      const cF = s.cMf * 1e-3;
      const q = evalWithVars(getNumStep(p1, "pulse-q").expect, s);
      const dV = evalWithVars(getNumStep(p1, "cap-dv").expect, s);
      const energy = evalWithVars(getNumStep(p1, "cap-energy").expect, s);
      expect(q).toBeCloseTo(trapezoidArea(0, s.iPeak, s.tPulse), 9);
      expect(dV).toBeCloseTo(capacitorVoltageChange(q, cF), 9);
      expect(energy).toBeCloseTo(capacitorStoredEnergy(cF, dV), 9);
      expect(energy).toBeCloseTo(simpsonIntegral((qq) => qq / cF, 0, q, 200), 7);
    }

    const p2 = getProblem("charge-and-energy", "inductor-flux");
    for (const s of INDUCTOR_FLUX_SETS) {
      const lH = s.lMh * 1e-3;
      const tSec = s.tMs * 1e-3;
      const flux = evalWithVars(getNumStep(p2, "flux-linkage").expect, s);
      const dI = evalWithVars(getNumStep(p2, "inductor-di").expect, s);
      const energy = evalWithVars(getNumStep(p2, "inductor-energy").expect, s);
      expect(flux).toBeCloseTo(trapezoidArea(s.vStart, s.vEnd, tSec), 9);
      expect(flux).toBeCloseTo(
        simpsonIntegral((t) => s.vStart + ((s.vEnd - s.vStart) * t) / tSec, 0, tSec, 100),
        7,
      );
      expect(dI).toBeCloseTo(flux / lH, 9);
      expect(energy).toBeCloseTo(0.5 * lH * dI * dI, 9);
    }
  });

  it("verifies Boss pulse-charging budget across all 6 parameter sets against all accumulation solvers", () => {
    const boss = getProblem("boss-pulse-budget", "pulse-budget");
    for (const s of BOSS_BUDGET_SETS) {
      const cF = s.cMf * 1e-3;
      const qLinear = evalWithVars(getNumStep(boss, "q-linear").expect, s);
      const qTail = evalWithVars(getNumStep(boss, "q-tail").expect, s);
      const qTotal = evalWithVars(getNumStep(boss, "q-total").expect, s);
      const vRise = evalWithVars(getNumStep(boss, "v-rise").expect, s);
      const energy = evalWithVars(getNumStep(boss, "stored-energy").expect, s);
      const decayTime = evalWithVars(getNumStep(boss, "decay-time").expect, s);

      expect(qLinear).toBeCloseTo(trapezoidArea(0, s.iPeak, s.t1) + trapezoidArea(s.iPeak, s.iPeak, s.tHold), 9);
      expect(qTail).toBeCloseTo(expPulseIntegral(s.iPeak, s.tauS, s.tTail), 9);
      expect(qTail).toBeCloseTo(simpsonIntegral((u) => s.iPeak * Math.exp(-u / s.tauS), 0, s.tTail, 200), 7);
      expect(qTotal).toBeCloseTo(qLinear + qTail, 9);
      expect(within(piecewiseIntegral(buildBossPulsePoints(s)), qTotal, 0.005, 1e-6)).toBe(true);
      expect(vRise).toBeCloseTo(capacitorVoltageChange(qTotal, cF), 9);
      expect(energy).toBeCloseTo(capacitorStoredEnergy(cF, vRise), 9);
      expect(decayTime).toBeCloseTo(timeToFraction(s.tauS, s.iTarget / s.iPeak), 9);
      expect(s.iPeak * Math.exp(-decayTime / s.tauS)).toBeCloseTo(s.iTarget, 9);
    }
  });
});

describe("chapter 17 play-through, XP voiding, and boss bonus gating", () => {
  it("voids XP on Show me, gates bossBonusFor cleanly, and persists Area Builder badge across reload", () => {
    expect(xpForHints(0, true)).toBe(0);
    expect(bossBonusFor(ACCUMULATION_BOSS_BONUS, false)).toBe(0);
    expect(bossBonusFor(ACCUMULATION_BOSS_BONUS, true)).toBe(ACCUMULATION_BOSS_BONUS);

    const backing = new Map<string, string>();
    const storage = {
      getItem: (key: string) => backing.get(key) ?? null,
      setItem: (key: string, value: string) => {
        backing.set(key, value);
      },
      removeItem: (key: string) => {
        backing.delete(key);
      },
    };
    const store = createStore(storage);
    store.noteReveal();
    store.award("accumulation/area-is-total:shown:1", xpForHints(2, true));
    expect(store.get().xp).toBe(0);

    let expected = 0;
    for (const lesson of accumulationChapter.lessons) {
      for (const problem of lesson.problems ?? []) {
        const gain = problem.steps.length * 24;
        expected += gain;
        store.award(`${lessonKey("accumulation", lesson.id)}:${problem.id}:1`, gain);
      }
      store.completeLesson(lessonKey("accumulation", lesson.id), lesson.boss ? "accumulation" : undefined);
    }
    const bonus = bossBonusFor(ACCUMULATION_BOSS_BONUS, true);
    store.award(`${lessonKey("accumulation", "boss-pulse-budget")}:boss-bonus`, bonus);
    expected += bonus;

    const reloaded = createStore(storage);
    expect(reloaded.get().xp).toBe(expected);
    expect(reloaded.get().badges).toContain("accumulation");
    expect(reloaded.get().lessons).toContain("accumulation/boss-pulse-budget");
  });

  it("withholds boss bonus in LessonView when every boss step uses Show me", async () => {
    const user = userEvent.setup();
    const accIdx = CHAPTERS.findIndex((c) => c.id === "accumulation");
    const prevWithBoss = [...CHAPTERS]
      .slice(0, accIdx)
      .reverse()
      .find((c) => c.lessons.some((l) => l.boss));
    if (prevWithBoss) {
      const prevBoss = prevWithBoss.lessons.find((l) => l.boss)!;
      progressStore.completeLesson(lessonKey(prevWithBoss.id, prevBoss.id));
    }
    for (const lesson of accumulationChapter.lessons.slice(0, 4)) {
      progressStore.completeLesson(lessonKey("accumulation", lesson.id));
    }
    const startXp = progressStore.get().xp;

    render(
      createElement(
        MemoryRouter,
        { initialEntries: ["/learn/accumulation/boss-pulse-budget"] },
        createElement(
          Routes,
          null,
          createElement(Route, { path: "/learn/:chapterId/:lessonId", element: createElement(LessonPage) }),
          createElement(Route, { path: "/path", element: createElement("div", null, "Path") }),
        ),
      ),
    );

    for (const problem of accumulationChapter.lessons[4]!.problems ?? []) {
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

    await waitFor(() => expect(progressStore.get().lessons).toContain("accumulation/boss-pulse-budget"));
    expect(progressStore.get().badges).toContain("accumulation");
    expect(progressStore.get().xp).toBe(startXp);
  });
});

describe("chapter 17 SVG art and art brief compliance", () => {
  it("ships original token-styled SVGs under public/art/chapter-17 and a matching art-briefs/chapter-17.md", async () => {
    const fsId = "node:fs";
    const pathId = "node:path";
    const { readdirSync, readFileSync } = (await import(/* @vite-ignore */ fsId)) as {
      readdirSync: (dir: string) => string[];
      readFileSync: (file: string, encoding: string) => string;
    };
    const { join } = (await import(/* @vite-ignore */ pathId)) as {
      join: (...parts: string[]) => string;
    };

    const svgFiles = readdirSync("public/art/chapter-17")
      .filter((f) => f.endsWith(".svg"))
      .sort();
    expect(svgFiles.length).toBeGreaterThanOrEqual(6);
    expect(svgFiles).toContain("badge.svg");

    const heroFiles = svgFiles.filter((f) => f !== "badge.svg");
    expect(heroFiles.length).toBeGreaterThanOrEqual(5);

    for (const file of svgFiles) {
      const svg = readFileSync(join("public/art/chapter-17", file), "utf8");
      expect(svg, `${file} role`).toContain('role="img"');
      expect(svg, `${file} aria-label`).toContain('aria-label="');
      expect(svg, `${file} --accent`).toContain("var(--accent)");
      expect(svg, `${file} --ink`).toContain("var(--ink)");
      expect(svg, `${file} raw hex`).not.toMatch(/#[0-9a-fA-F]{3,8}/);
      expect(svg, `${file} raw rgb`).not.toMatch(/\brgba?\s*\(/i);
      expect(svg, `${file} script`).not.toMatch(/<script/i);
      expect(svg, `${file} school name`).not.toMatch(/UAH|Calhoun/i);
    }

    for (const file of heroFiles) {
      const svg = readFileSync(join("public/art/chapter-17", file), "utf8");
      expect(svg, `${file} chapter chip`).toContain(">17<");
    }

    const brief = readFileSync("art-briefs/chapter-17.md", "utf8");
    expect(brief).toContain("Area Builder");
    expect(brief).toContain("chapter-17/");
    expect(brief).not.toMatch(/\b(UAH|Calhoun|EE\s?\d{3}|MA\s?\d{3}|PH\s?\d{3})\b/i);
    for (const file of svgFiles) {
      expect(brief, `art brief mentions ${file}`).toContain(file);
    }
  });
});

function getProblem(lessonId: string, problemId: string): Problem {
  const lesson = accumulationChapter.lessons.find((item) => item.id === lessonId);
  const found = lesson?.problems?.find((item) => item.id === problemId);
  if (!found) throw new Error(`${lessonId}/${problemId}`);
  return found;
}

function getNumStep(item: Problem, id: string): NumStep {
  const step = item.steps.find((entry) => entry.id === id);
  if (!step || step.kind !== "number") throw new Error(id);
  return step;
}
