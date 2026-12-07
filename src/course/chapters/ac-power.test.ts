// @vitest-environment jsdom
import { createElement } from "react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import {
  apparentFromPQ,
  apparentPowerVa,
  maxAcPowerLoadOhms,
  pfCorrectionCap,
  powerFactorFromAngle,
  reactiveFromPAndPf,
  reactivePowerVar,
  realPowerWatts,
} from "../../lib/ac-power";
import { gradeAnswer, toleranceFor, within } from "../../lib/answers";
import { evalWithVars } from "../../lib/expr";
import { fill, formatNum, formatQty } from "../../lib/format";
import { bossBonusFor, createStore, progressStore, xpForHints } from "../../lib/progress";
import { makeRng } from "../../lib/rng";
import { LessonPage } from "../../ui/screens";
import { presentationFor, unitFor } from "../../ui/theme/units";
import { CHAPTERS, isLessonOpen, lessonKey } from "../catalog";
import type { ChoiceStep, NumStep, Problem } from "../types";
import {
  AC_POWER_BOSS_BONUS,
  AC_POWER_FOOTER,
  acPowerChapter,
  BOSS_FEEDER_SETS,
  BOSS_TWO_LOAD_SETS,
  CAPACITIVE_SIGN_SETS,
  CONJUGATE_MATCH_SETS,
  INDUCTIVE_COMPLEX_SETS,
  P_PF_LOAD_SETS,
  PEAK_AVG_POWER_SETS,
  PF_CORRECTION_SETS,
  PQ_TRIANGLE_SETS,
  RMS_METER_POWER_SETS,
} from "./ac-power";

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
  "t",
]);

const HERO_SVG_FILES = [
  "instantaneous-power.svg",
  "complex-power.svg",
  "power-triangle.svg",
  "pf-correction.svg",
  "boss-feeder.svg",
] as const;

const ALL_SVG_FILES = [...HERO_SVG_FILES, "badge.svg"] as const;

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

/** Independently integrate instantaneous power p(t) = v(t) i(t) over one full AC cycle. */
function integrateInstantPowerCycle(
  vPeak: number,
  iPeak: number,
  vPhaseDeg: number,
  iPhaseDeg: number,
  steps = 16384,
): { pAvg: number; pMax: number; pMin: number } {
  const vRad = (vPhaseDeg * Math.PI) / 180;
  const iRad = (iPhaseDeg * Math.PI) / 180;
  let sumP = 0;
  let pMax = -Infinity;
  let pMin = Infinity;
  for (let k = 0; k < steps; k++) {
    const wt = ((k + 0.5) / steps) * 2 * Math.PI;
    const p = vPeak * Math.cos(wt + vRad) * (iPeak * Math.cos(wt + iRad));
    sumP += p;
    if (p > pMax) pMax = p;
    if (p < pMin) pMin = p;
  }
  return { pAvg: sumP / steps, pMax, pMin };
}

afterEach(() => cleanup());
beforeEach(() => progressStore.reset());

describe("chapter 21 metadata, placement, and tone", () => {
  it("mounts chapter 21 after op-amps and before efields with Unit E mapping", () => {
    const ids = CHAPTERS.map((chapter) => chapter.id);
    expect(ids.filter((id) => id === "ac-power")).toEqual(["ac-power"]);
    expect(ids.indexOf("ac-power")).toBeGreaterThan(ids.indexOf("flip-flops-fsm"));
    expect(ids.indexOf("ac-power")).toBeGreaterThan(ids.indexOf("op-amps"));
    expect(ids.indexOf("ac-power")).toBeLessThan(ids.indexOf("efields"));

    expect(acPowerChapter.id).toBe("ac-power");
    expect(acPowerChapter.number).toBe(21);
    expect(acPowerChapter.title).toBe("AC power");
    expect(acPowerChapter.badge).toBe("Power Factor");
    expect(acPowerChapter.art).toBe("acp-instant");
    expect(acPowerChapter.topics).toEqual([
      "Average & instantaneous power",
      "Apparent power S (VA) & Q (var)",
      "Power factor & triangle",
      "PF correction & conjugate match",
    ]);
    expect(acPowerChapter.college.trim().length).toBeGreaterThan(10);
    expect(unitFor("ac-power")).toBe("E");

    const pres = presentationFor("ac-power");
    expect(pres?.gateSolution).toBe(true);
    expect(pres?.bossBonus).toBe(AC_POWER_BOSS_BONUS);
    expect(pres?.badgeTitle).toBe("Power Factor");
    expect(pres?.footer).toBe(AC_POWER_FOOTER);
    expect(pres?.bossNote).not.toMatch(/this browser|localStorage|saved locally/i);
    expect(AC_POWER_FOOTER).toBe(
      "Voltage Academy is a practice companion to your college coursework, not a replacement for it.",
    );
  });

  it("ships five playable lessons in order, power-triangle schematics, >=4 boss steps, and clean copy", () => {
    expect(acPowerChapter.lessons.map((lesson) => lesson.id)).toEqual([
      "instantaneous-average-power",
      "rms-complex-power",
      "power-factor-triangle",
      "pf-correction",
      "boss-workshop-feeder",
    ]);
    expect(acPowerChapter.lessons.every((lesson) => lesson.kind === "play")).toBe(true);
    expect(acPowerChapter.lessons.filter((lesson) => lesson.boss)).toHaveLength(1);
    expect(acPowerChapter.lessons.at(-1)?.boss).toBe(true);

    for (const lesson of acPowerChapter.lessons) {
      expect(lesson.problems?.length ?? 0).toBeGreaterThanOrEqual(2);
      expect(lesson.blocks?.some((block) => block.type === "art")).toBe(true);
    }

    for (const lessonId of [
      "rms-complex-power",
      "power-factor-triangle",
      "pf-correction",
      "boss-workshop-feeder",
    ] as const) {
      const lesson = acPowerChapter.lessons.find((item) => item.id === lessonId)!;
      for (const problem of lesson.problems ?? []) {
        expect(problem.schematic, `${lessonId}/${problem.id} missing schematic`).toBeDefined();
      }
    }

    const bossLesson = acPowerChapter.lessons[4]!;
    const bossSteps = (bossLesson.problems ?? []).reduce((sum, p) => sum + p.steps.length, 0);
    expect(bossSteps).toBeGreaterThanOrEqual(4);
    expect(bossLesson.problems?.[0]?.steps.length ?? 0).toBeGreaterThanOrEqual(4);

    const corpus = JSON.stringify({
      chapter: acPowerChapter,
      presentation: presentationFor("ac-power"),
    });
    expect(corpus).toContain(AC_POWER_FOOTER);
    expect(corpus).not.toMatch(/\b(UAH|Calhoun|MIT|Stanford|Harvard|EE\s?\d{3}|CPE\s?\d{3}|MA\s?\d{3}|PH\s?\d{3})\b/i);
    expect(corpus).not.toMatch(/on this browser|in this browser|leaves this browser|localStorage/i);
    expect(corpus).not.toMatch(/\*\*|`/);
  });

  it("unlocks only after the preceding chapter boss and gates the next chapter behind boss-workshop-feeder", () => {
    const ids = CHAPTERS.map((chapter) => chapter.id);
    const chIdx = ids.indexOf("ac-power");
    const first = acPowerChapter.lessons[0]!;
    const prevWithBoss = [...CHAPTERS]
      .slice(0, chIdx)
      .reverse()
      .find((c) => c.number < acPowerChapter.number && c.lessons.some((l) => l.boss))!;
    const prevBossKey = lessonKey(prevWithBoss.id, prevWithBoss.lessons.find((l) => l.boss)!.id);

    expect(isLessonOpen(acPowerChapter, first, [])).toBe(false);
    expect(isLessonOpen(acPowerChapter, first, [prevBossKey])).toBe(true);

    const nextChapter = CHAPTERS[chIdx + 1]!;
    const nextFirst = nextChapter.lessons[0]!;
    expect(isLessonOpen(nextChapter, nextFirst, [prevBossKey])).toBe(false);
    expect(isLessonOpen(nextChapter, nextFirst, ["ac-power/boss-workshop-feeder"])).toBe(true);
  });
});

describe("chapter 21 tutor rules over 40 seeds", () => {
  it("uses safe var names, valid power-triangle specs, 3 non-leaking hints, non-colliding mistakes, and zero $ in hints/mistakes", () => {
    for (const lesson of acPowerChapter.lessons) {
      for (const problem of lesson.problems ?? []) {
        expect(problem.steps.length).toBeGreaterThan(0);
        for (let seed = 1; seed <= 40; seed++) {
          const vars = problem.generate(makeRng(seed));
          for (const [key, value] of Object.entries(vars)) {
            expect(RESERVED_VAR_NAMES.has(key.toLowerCase()), `${problem.id} uses reserved var ${key}`).toBe(false);
            expect(Number.isFinite(value), `${problem.id} var ${key} finite`).toBe(true);
          }

          if (problem.schematic) {
            const spec = problem.schematic(vars);
            expect(spec.kind).toBe("power-triangle");
            expect(spec.volts).toBeGreaterThan(0);
            expect(spec.resistors).toEqual([]);
            expect(spec.powerTriangle).toBeDefined();
            if (spec.powerTriangle) {
              expect(Number.isFinite(spec.powerTriangle.pWatts)).toBe(true);
              expect(Number.isFinite(spec.powerTriangle.qVar)).toBe(true);
              if (lesson.boss) {
                expect(spec.powerTriangle.correctedQVar).toBeDefined();
                expect(Number.isFinite(spec.powerTriangle.correctedQVar!)).toBe(true);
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

            if (step.kind === "choice") {
              const choiceStep = step as ChoiceStep;
              expect(choiceStep.choices.length).toBeGreaterThanOrEqual(3);
              expect(choiceStep.choices.some((c) => c.id === choiceStep.correct)).toBe(true);
              for (const c of choiceStep.choices) {
                expect(c.label.trim().length).toBeGreaterThan(3);
                expect(c.label).not.toContain("$");
                if (c.id === choiceStep.correct) continue;
                const msg = choiceStep.wrong[c.id];
                expect(msg, `missing wrong msg for ${problem.id}/${choiceStep.id}/${c.id}`).toBeDefined();
                expect(msg!.trim().length).toBeGreaterThan(10);
                expect(msg).not.toContain("$");
              }
              const correctChoice = choiceStep.choices.find((c) => c.id === choiceStep.correct)!;
              expect(filledHints[2]!.toLowerCase().includes(fill(correctChoice.label, vars).toLowerCase())).toBe(false);
              continue;
            }

            const numStep = step as NumStep;
            const expected = evalWithVars(numStep.expect, vars);
            expect(Number.isFinite(expected), `${lesson.id}/${problem.id}/${numStep.id} seed ${seed}`).toBe(true);
            const abs = numStep.unit === "deg" ? 0.6 : toleranceFor(expected, numStep.abs);
            const rel = numStep.unit === "deg" ? 0 : 0.015;
            expect(gradeAnswer(String(expected), expected, { unit: numStep.unit, abs, rel }).status).toBe("correct");

            if (numStep.unit) {
              const qty = formatQty(expected, numStep.unit);
              expect(gradeAnswer(qty, expected, { unit: numStep.unit, abs, rel }).status, `${numStep.id} ${qty}`).toBe(
                "correct",
              );
            }

            const filledMistakes = (numStep.mistakes ?? []).map((mistake) => ({
              raw: mistake.value,
              value: evalWithVars(mistake.value, vars),
              message: fill(mistake.message, vars),
            }));
            expect(filledMistakes.length, `${numStep.id} mistakes`).toBeGreaterThanOrEqual(2);

            for (let i = 0; i < filledMistakes.length; i++) {
              const m = filledMistakes[i]!;
              expect(m.message, `${numStep.id} mistake has $`).not.toContain("$");
              expect(m.message.trim().length).toBeGreaterThan(10);
              expect(Number.isFinite(m.value), `${numStep.id} mistake ${m.raw}`).toBe(true);
              expect(
                within(m.value, expected, rel || 0.015, abs),
                `${lesson.id}/${problem.id}/${numStep.id} mistake ${m.raw}=${m.value} collided with ${expected} on seed ${seed}`,
              ).toBe(false);

              for (let j = i + 1; j < filledMistakes.length; j++) {
                const other = filledMistakes[j]!;
                expect(
                  within(m.value, other.value, rel || 0.015, abs),
                  `${lesson.id}/${problem.id}/${numStep.id} mistakes ${m.raw} and ${other.raw} collided on seed ${seed}`,
                ).toBe(false);
              }

              const miss = gradeAnswer(String(m.value), expected, { unit: numStep.unit, abs, rel }, filledMistakes);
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
              if (numStep.unit) {
                const compactQty = formatQty(expected, numStep.unit);
                const spacedQty = compactQty.replace(/([0-9])([A-Za-zµ])/, "$1 $2");
                expect(
                  hintText.includes(compactQty) || hintText.includes(spacedQty),
                  `${numStep.id} hint ${idx + 1} leaked formatted qty ${compactQty}: "${hintText}"`,
                ).toBe(false);
              }
            });
          }
        }
      }
    }
  }, 15000);
});

describe("chapter 21 solver cross-checks against src/lib/ac-power", () => {
  it("verifies every worked example in the chapter readings", () => {
    // Lesson 1 worked check: Vm = 100 V ∠ 30°, Im = 8 A ∠ -30° -> P = 200 W, pMax = 600 W
    const vRms1 = 100 / Math.SQRT2;
    const iRms1 = 8 / Math.SQRT2;
    const cyc1 = integrateInstantPowerCycle(100, 8, 30, -30);
    expect(realPowerWatts(vRms1, iRms1, 60)).toBeCloseTo(200, 9);
    expect(cyc1.pAvg).toBeCloseTo(200, 6);
    expect(cyc1.pMax).toBeCloseTo(600, 3);

    // Lesson 2 worked check: 120 Vrms, 5 Arms, ±36.87° -> |S| = 600 VA, P ≈ 480 W, Q ≈ ±360 var
    expect(apparentPowerVa(120, 5)).toBeCloseTo(600, 9);
    expect(realPowerWatts(120, 5, 36.87)).toBeCloseTo(480, 1);
    expect(reactivePowerVar(120, 5, 36.87)).toBeCloseTo(360, 1);
    expect(reactivePowerVar(120, 5, -36.87)).toBeCloseTo(-360, 1);

    // Lesson 3 worked check: P = 2400 W, Q = +1800 var -> |S| = 3000 VA, PF = 0.80
    expect(apparentFromPQ(2400, 1800)).toBeCloseTo(3000, 9);
    expect(powerFactorFromAngle(Math.acos(0.8) * (180 / Math.PI))).toBeCloseTo(0.8, 9);

    // Lesson 4 worked check: 60 Hz, 120 Vrms, P = 2400 W, PF 0.80 -> 0.96 -> Qc = 1100 var, C ≈ 202.6 µF; Zth = 40 + j30
    const qOld = reactiveFromPAndPf(2400, 0.8);
    const qNew = reactiveFromPAndPf(2400, 0.96);
    expect(qOld).toBeCloseTo(1800, 9);
    expect(qNew).toBeCloseTo(700, 9);
    const corr4 = pfCorrectionCap(2400, 0.8, 0.96, 120, 60);
    expect(corr4.qOldVar).toBeCloseTo(1800, 9);
    expect(corr4.qNewVar).toBeCloseTo(700, 9);
    expect(corr4.qCapVar).toBeCloseTo(1100, 9);
    expect(corr4.cFarads).toBeCloseTo(202.628e-6, 7);
    const zMatch = maxAcPowerLoadOhms(40, 30);
    expect(zMatch.rLoadOhms).toBeCloseTo(40, 9);
    expect(zMatch.xLoadOhms).toBeCloseTo(-30, 9);
    expect(zMatch.zLoadOhms.re).toBeCloseTo(40, 9);
    expect(zMatch.zLoadOhms.im).toBeCloseTo(-30, 9);
  });

  it("verifies Lesson 1 instantaneous and average power sets against waveform integration and solvers", () => {
    const p1 = getProblem("instantaneous-average-power", "peak-to-avg-power");
    for (const s of PEAK_AVG_POWER_SETS) {
      const theta = evalWithVars(getNumStep(p1, "phase-diff").expect, s);
      const pAvg = evalWithVars(getNumStep(p1, "avg-power").expect, s);
      const cyc = integrateInstantPowerCycle(s.vPeak, s.iPeak, s.vDeg, s.iDeg);
      expect(theta).toBeCloseTo(s.vDeg - s.iDeg, 9);
      expect(pAvg).toBeCloseTo(realPowerWatts(s.vPeak / Math.SQRT2, s.iPeak / Math.SQRT2, theta), 9);
      expect(pAvg).toBeCloseTo(cyc.pAvg, 6);
    }

    const p2 = getProblem("instantaneous-average-power", "rms-meter-power");
    for (const s of RMS_METER_POWER_SETS) {
      const pAvg = evalWithVars(getNumStep(p2, "real-power").expect, s);
      const pMax = evalWithVars(getNumStep(p2, "peak-inst").expect, s);
      const cyc = integrateInstantPowerCycle(s.vRms * Math.SQRT2, s.iRms * Math.SQRT2, s.angDeg, 0);
      expect(pAvg).toBeCloseTo(realPowerWatts(s.vRms, s.iRms, s.angDeg), 9);
      expect(pAvg).toBeCloseTo(cyc.pAvg, 6);
      expect(pMax).toBeCloseTo(pAvg + apparentPowerVa(s.vRms, s.iRms), 9);
      expect(pMax).toBeCloseTo(cyc.pMax, 3);
    }
  });

  it("verifies Lesson 2 complex power sets against apparentPowerVa, realPowerWatts, reactivePowerVar, and apparentFromPQ", () => {
    const p1 = getProblem("rms-complex-power", "inductive-complex-power");
    for (const s of INDUCTIVE_COMPLEX_SETS) {
      const sMag = evalWithVars(getNumStep(p1, "apparent-s").expect, s);
      const pVal = evalWithVars(getNumStep(p1, "real-p").expect, s);
      const qVal = evalWithVars(getNumStep(p1, "reactive-q").expect, s);
      expect(sMag).toBeCloseTo(apparentPowerVa(s.vRms, s.iRms), 9);
      expect(pVal).toBeCloseTo(realPowerWatts(s.vRms, s.iRms, s.angDeg), 9);
      expect(qVal).toBeCloseTo(reactivePowerVar(s.vRms, s.iRms, s.angDeg), 9);
      expect(qVal).toBeGreaterThan(0);
      expect(apparentFromPQ(pVal, qVal)).toBeCloseTo(sMag, 9);
    }

    const p2 = getProblem("rms-complex-power", "capacitive-sign-power");
    for (const s of CAPACITIVE_SIGN_SETS) {
      const pVal = evalWithVars(getNumStep(p2, "real-p").expect, s);
      const qVal = evalWithVars(getNumStep(p2, "reactive-q").expect, s);
      expect(pVal).toBeCloseTo(realPowerWatts(s.vRms, s.iRms, -s.leadDeg), 9);
      expect(qVal).toBeCloseTo(reactivePowerVar(s.vRms, s.iRms, -s.leadDeg), 9);
      expect(pVal).toBeGreaterThan(0);
      expect(qVal).toBeLessThan(0);
      expect(apparentFromPQ(pVal, qVal)).toBeCloseTo(apparentPowerVa(s.vRms, s.iRms), 9);
    }
  });

  it("verifies Lesson 3 power-triangle sets against apparentFromPQ, powerFactorFromAngle, and reactiveFromPAndPf", () => {
    const p1 = getProblem("power-factor-triangle", "pq-to-triangle");
    for (const s of PQ_TRIANGLE_SETS) {
      const sMag = evalWithVars(getNumStep(p1, "apparent-s").expect, s);
      const pf = evalWithVars(getNumStep(p1, "pf").expect, s);
      const thetaDeg = (Math.atan2(s.qVar, s.pWatts) * 180) / Math.PI;
      expect(sMag).toBeCloseTo(apparentFromPQ(s.pWatts, s.qVar), 9);
      expect(pf).toBeCloseTo(powerFactorFromAngle(thetaDeg), 9);
      expect(reactiveFromPAndPf(s.pWatts, pf)).toBeCloseTo(s.qVar, 6);
    }

    const p2 = getProblem("power-factor-triangle", "p-pf-to-q-and-current");
    for (const s of P_PF_LOAD_SETS) {
      const sMag = evalWithVars(getNumStep(p2, "apparent-s").expect, s);
      const qVal = evalWithVars(getNumStep(p2, "reactive-q").expect, s);
      const iRms = evalWithVars(getNumStep(p2, "line-current").expect, s);
      expect(qVal).toBeCloseTo(reactiveFromPAndPf(s.pWatts, s.pf), 9);
      expect(sMag).toBeCloseTo(apparentFromPQ(s.pWatts, qVal), 9);
      expect(apparentPowerVa(s.vRms, iRms)).toBeCloseTo(sMag, 9);
    }
  });

  it("verifies Lesson 4 PF correction and conjugate match sets against pfCorrectionCap and maxAcPowerLoadOhms", () => {
    const p1 = getProblem("pf-correction", "pf-cap-sizing");
    for (const s of PF_CORRECTION_SETS) {
      const qOld = evalWithVars(getNumStep(p1, "q-old").expect, s);
      const qCancel = evalWithVars(getNumStep(p1, "q-cancel").expect, s);
      const capF = evalWithVars(getNumStep(p1, "cap-c").expect, s);
      const corr = pfCorrectionCap(s.pWatts, s.pfOld, s.pfNew, s.vRms, s.freqHz);
      expect(qOld).toBeCloseTo(corr.qOldVar, 9);
      expect(qCancel).toBeCloseTo(corr.qCapVar, 9);
      expect(capF).toBeCloseTo(corr.cFarads, 12);
    }

    const p2 = getProblem("pf-correction", "conjugate-max-power");
    for (const s of CONJUGATE_MATCH_SETS) {
      const rLoad = evalWithVars(getNumStep(p2, "r-load").expect, s);
      const xLoad = evalWithVars(getNumStep(p2, "x-load").expect, s);
      const pMax = evalWithVars(getNumStep(p2, "p-max").expect, s);
      const matched = maxAcPowerLoadOhms(s.rTh, s.xTh);
      expect(rLoad).toBeCloseTo(matched.rLoadOhms, 9);
      expect(xLoad).toBeCloseTo(matched.xLoadOhms, 9);
      const iLoop = s.vThRms / Math.hypot(s.rTh + rLoad, s.xTh + xLoad);
      expect(pMax).toBeCloseTo(iLoop * iLoop * rLoad, 9);
    }
  });

  it("verifies Boss workshop feeder problems end-to-end against all AC power solvers", () => {
    const boss1 = getProblem("boss-workshop-feeder", "feeder-cap-bank");
    for (const s of BOSS_FEEDER_SETS) {
      const pVal = evalWithVars(getNumStep(boss1, "real-p").expect, s);
      const qOld = evalWithVars(getNumStep(boss1, "q-old").expect, s);
      const qCap = evalWithVars(getNumStep(boss1, "q-cap").expect, s);
      const capF = evalWithVars(getNumStep(boss1, "cap-bank").expect, s);
      const iNew = evalWithVars(getNumStep(boss1, "i-new").expect, s);

      const sOld = apparentPowerVa(s.vRms, s.iOld);
      const thetaOldDeg = (Math.acos(s.pfOld) * 180) / Math.PI;
      const corr = pfCorrectionCap(pVal, s.pfOld, s.pfNew, s.vRms, s.freqHz);
      expect(pVal).toBeCloseTo(realPowerWatts(s.vRms, s.iOld, thetaOldDeg), 9);
      expect(qOld).toBeCloseTo(reactivePowerVar(s.vRms, s.iOld, thetaOldDeg), 9);
      expect(qOld).toBeCloseTo(corr.qOldVar, 9);
      expect(qCap).toBeCloseTo(corr.qCapVar, 9);
      expect(capF).toBeCloseTo(corr.cFarads, 12);
      expect(iNew).toBeCloseTo(corr.iNewA, 9);
      const sNew = apparentFromPQ(pVal, qOld - qCap);
      expect(apparentPowerVa(s.vRms, iNew)).toBeCloseTo(sNew, 9);
      expect(iNew).toBeLessThan(s.iOld);
      expect(sNew).toBeLessThan(sOld);
    }

    const boss2 = getProblem("boss-workshop-feeder", "feeder-two-load-bank");
    for (const s of BOSS_TWO_LOAD_SETS) {
      const sTot = evalWithVars(getNumStep(boss2, "s-total").expect, s);
      const pfOld = evalWithVars(getNumStep(boss2, "pf-old").expect, s);
      const capF = evalWithVars(getNumStep(boss2, "cap-target").expect, s);
      const iNew = evalWithVars(getNumStep(boss2, "i-new").expect, s);

      const pTot = s.pHeat + s.pMotor;
      const qOld = reactiveFromPAndPf(s.pMotor, s.pfMotor);
      const qNew = reactiveFromPAndPf(pTot, s.pfNew);
      const corr = pfCorrectionCap(pTot, pfOld, s.pfNew, s.vRms, s.freqHz);
      expect(sTot).toBeCloseTo(apparentFromPQ(pTot, qOld), 9);
      expect(pfOld).toBeCloseTo(pTot / sTot, 9);
      expect(corr.qOldVar).toBeCloseTo(qOld, 6);
      expect(corr.qNewVar).toBeCloseTo(qNew, 6);
      expect(capF).toBeCloseTo(corr.cFarads, 12);
      expect(iNew).toBeCloseTo(corr.iNewA, 9);
      expect(apparentPowerVa(s.vRms, iNew)).toBeCloseTo(apparentFromPQ(pTot, qNew), 9);
    }
  });
});

describe("chapter 21 play-through, XP voiding, and boss bonus gating", () => {
  it("voids XP on Show me, enforces bossBonusFor cleanly, and persists Power Factor badge across reload", () => {
    expect(xpForHints(0, true)).toBe(0);
    expect(bossBonusFor(AC_POWER_BOSS_BONUS, false)).toBe(0);
    expect(bossBonusFor(AC_POWER_BOSS_BONUS, true)).toBe(AC_POWER_BOSS_BONUS);

    const voidStorage = memory();
    const voidStore = createStore(voidStorage);
    voidStore.noteReveal();
    voidStore.award("ac-power/instantaneous-average-power:shown:1", xpForHints(2, true));
    voidStore.award(
      `${lessonKey("ac-power", "boss-workshop-feeder")}:boss-bonus`,
      bossBonusFor(AC_POWER_BOSS_BONUS, false),
    );
    expect(voidStore.get().xp).toBe(0);

    const storage = memory();
    const store = createStore(storage);
    let expected = 0;
    for (const lesson of acPowerChapter.lessons) {
      for (const problem of lesson.problems ?? []) {
        const gain = problem.steps.length * 24;
        expected += gain;
        store.award(`${lessonKey("ac-power", lesson.id)}:${problem.id}:1`, gain);
      }
      store.completeLesson(lessonKey("ac-power", lesson.id), lesson.boss ? "ac-power" : undefined);
    }
    const bonus = bossBonusFor(AC_POWER_BOSS_BONUS, true);
    store.award(`${lessonKey("ac-power", "boss-workshop-feeder")}:boss-bonus`, bonus);
    expected += bonus;

    const reloaded = createStore(storage);
    expect(reloaded.get().xp).toBe(expected);
    expect(reloaded.get().badges).toContain("ac-power");
    for (const lesson of acPowerChapter.lessons) {
      expect(reloaded.get().lessons).toContain(lessonKey("ac-power", lesson.id));
    }
  });

  it("withholds boss bonus in LessonView when every boss step uses Show me", async () => {
    const user = userEvent.setup();
    const chIdx = CHAPTERS.findIndex((c) => c.id === "ac-power");
    const prevWithBoss = [...CHAPTERS]
      .slice(0, chIdx)
      .reverse()
      .find((c) => c.lessons.some((l) => l.boss));
    if (prevWithBoss) {
      const prevBoss = prevWithBoss.lessons.find((l) => l.boss)!;
      progressStore.completeLesson(lessonKey(prevWithBoss.id, prevBoss.id));
    }
    for (const lesson of acPowerChapter.lessons.slice(0, 4)) {
      progressStore.completeLesson(lessonKey("ac-power", lesson.id));
    }
    const startXp = progressStore.get().xp;

    render(
      createElement(
        MemoryRouter,
        { initialEntries: ["/learn/ac-power/boss-workshop-feeder"] },
        createElement(
          Routes,
          null,
          createElement(Route, { path: "/learn/:chapterId/:lessonId", element: createElement(LessonPage) }),
          createElement(Route, { path: "/path", element: createElement("div", null, "Path") }),
        ),
      ),
    );

    for (const problem of acPowerChapter.lessons[4]!.problems ?? []) {
      for (const step of problem.steps) {
        if (step.kind === "number") {
          await user.type(screen.getByRole("textbox"), "9");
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

    await waitFor(() => expect(progressStore.get().lessons).toContain("ac-power/boss-workshop-feeder"));
    expect(progressStore.get().badges).toContain("ac-power");
    expect(progressStore.get().xp).toBe(startXp);
  }, 15000);
});

describe("chapter 21 SVG art and art brief compliance", () => {
  it("ships original token-styled SVGs under public/art/chapter-21 and a matching art-briefs/chapter-21.md", async () => {
    const fsId = "node:fs";
    const pathId = "node:path";
    const { readdirSync, readFileSync } = (await import(/* @vite-ignore */ fsId)) as {
      readdirSync: (dir: string) => string[];
      readFileSync: (file: string, encoding: string) => string;
    };
    const { join } = (await import(/* @vite-ignore */ pathId)) as {
      join: (...parts: string[]) => string;
    };

    const svgFiles = readdirSync("public/art/chapter-21")
      .filter((f) => f.endsWith(".svg"))
      .sort();
    for (const expectedFile of ALL_SVG_FILES) {
      expect(svgFiles).toContain(expectedFile);
    }

    for (const file of ALL_SVG_FILES) {
      const svg = readFileSync(join("public/art/chapter-21", file), "utf8");
      expect(svg, `${file} role`).toContain('role="img"');
      expect(svg, `${file} aria-label`).toContain('aria-label="');
      expect(svg, `${file} --accent`).toContain("var(--accent)");
      expect(svg, `${file} --ink`).toContain("var(--ink)");
      expect(svg, `${file} raw hex`).not.toMatch(/#[0-9a-fA-F]{3,8}/);
      expect(svg, `${file} raw rgb`).not.toMatch(/\brgba?\s*\(/i);
      expect(svg, `${file} script`).not.toMatch(/<script/i);
      expect(svg, `${file} school name`).not.toMatch(/UAH|Calhoun/i);
    }

    for (const file of HERO_SVG_FILES) {
      const svg = readFileSync(join("public/art/chapter-21", file), "utf8");
      expect(svg, `${file} chapter chip`).toContain(">21<");
    }

    const brief = readFileSync("art-briefs/chapter-21.md", "utf8");
    expect(brief).toContain("Power Factor");
    expect(brief).toContain("chapter-21/");
    expect(brief).not.toMatch(/\b(UAH|Calhoun|EE\s?\d{3}|MA\s?\d{3}|PH\s?\d{3})\b/i);
    for (const file of ALL_SVG_FILES) {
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
  const lesson = acPowerChapter.lessons.find((item) => item.id === lessonId);
  const found = lesson?.problems?.find((item) => item.id === problemId);
  if (!found) throw new Error(`${lessonId}/${problemId}`);
  return found;
}

function getNumStep(item: Problem, id: string): NumStep {
  const step = item.steps.find((entry) => entry.id === id);
  if (!step || step.kind !== "number") throw new Error(id);
  return step;
}
