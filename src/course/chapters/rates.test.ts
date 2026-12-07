import { describe, expect, it } from "vitest";
import artBrief from "../../../art-briefs/chapter-16.md?raw";
import badgeSvg from "../../../public/art/chapter-16/badge.svg?raw";
import bossRampDriverSvg from "../../../public/art/chapter-16/boss-ramp-driver.svg?raw";
import capIndRatesSvg from "../../../public/art/chapter-16/cap-ind-rates.svg?raw";
import powerRuleSvg from "../../../public/art/chapter-16/power-rule.svg?raw";
import secantTangentSvg from "../../../public/art/chapter-16/secant-tangent.svg?raw";
import sineCosineSlopeSvg from "../../../public/art/chapter-16/sine-cosine-slope.svg?raw";
import { gradeAnswer, toleranceFor, within } from "../../lib/answers";
import {
  capacitorCurrent,
  expDecayDerivativeAt,
  inductorPeakSineVoltage,
  inductorVoltage,
  numericalDerivative,
  powerDerivative,
  quadraticVertexTime,
  secantSlope,
  sineDerivativeAt,
} from "../../lib/calculus";
import { evalWithVars } from "../../lib/expr";
import { fill, formatNum, formatQty } from "../../lib/format";
import { bossBonusFor, createStore, xpForHints } from "../../lib/progress";
import { makeRng } from "../../lib/rng";
import { presentationFor, unitFor } from "../../ui/theme/units";
import { CHAPTERS, isLessonOpen, lessonKey } from "../catalog";
import type { ChoiceStep, NumStep, Problem } from "../types";
import {
  BOSS_CAP_SETS,
  BOSS_IND_SETS,
  CAP_PIECEWISE_SETS,
  CURVE_SECANT_SETS,
  EXP_RATE_SETS,
  IND_RAMP_SINE_SETS,
  PIECEWISE_RAMP_SETS,
  POWER_RULE_SETS,
  QUADRATIC_VERTEX_SETS,
  RATES_BOSS_BONUS,
  RATES_FOOTER,
  ratesChapter,
  SINE_RATE_SETS,
} from "./rates";

const HERO_ART = [secantTangentSvg, powerRuleSvg, sineCosineSlopeSvg, capIndRatesSvg, bossRampDriverSvg];
const ALL_ART = [...HERO_ART, badgeSvg];
const FORBIDDEN_VAR_KEYS = new Set(["e", "pi", "tau", "theta", "sin", "cos", "tan", "log", "ln", "exp", "abs", "sqrt"]);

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

describe("chapter 16 content", () => {
  it("mounts rates chapter in catalog after flip-flops-fsm with Unit D metadata", () => {
    const ids = CHAPTERS.map((chapter) => chapter.id);
    expect(ids.filter((id) => id === "rates")).toEqual(["rates"]);
    expect(ids.indexOf("rates")).toBe(ids.indexOf("flip-flops-fsm") + 1);

    expect(ratesChapter.id).toBe("rates");
    expect(ratesChapter.number).toBe(16);
    expect(ratesChapter.title).toBe("Rates of change");
    expect(ratesChapter.badge).toBe("Slope Finder");
    expect(ratesChapter.art).toBe("rates-secant");
    expect(ratesChapter.topics).toEqual([
      "Secant to tangent",
      "Power rule",
      "Sine & exponential derivatives",
      "i = C dv/dt and v = L di/dt",
    ]);
    expect(ratesChapter.college.trim().length).toBeGreaterThan(10);
    expect(unitFor("rates")).toBe("D");

    const pres = presentationFor("rates");
    expect(pres?.gateSolution).toBe(true);
    expect(pres?.bossBonus).toBe(RATES_BOSS_BONUS);
    expect(pres?.footer).toBe(RATES_FOOTER);
    expect(pres?.badgeTitle).toBe("Slope Finder");
    expect(pres?.bossNote).not.toMatch(/this browser|localStorage|saved locally/i);

    const firstLesson = ratesChapter.lessons[0]!;
    expect(isLessonOpen(ratesChapter, firstLesson, [])).toBe(false);
    expect(isLessonOpen(ratesChapter, firstLesson, ["flip-flops-fsm/boss-traffic-fsm"])).toBe(true);
    const nextChapter = CHAPTERS[ids.indexOf("rates") + 1]!;
    const nextFirst = nextChapter.lessons[0]!;
    expect(isLessonOpen(nextChapter, nextFirst, ["flip-flops-fsm/boss-traffic-fsm"])).toBe(false);
    expect(isLessonOpen(nextChapter, nextFirst, ["rates/boss-ramp-driver"])).toBe(true);
  });

  it("ships five playable lessons in order with clean copy and slope-wave schematics", () => {
    expect(ratesChapter.lessons.map((lesson) => lesson.id)).toEqual([
      "average-to-instant",
      "power-rule-ramps",
      "trig-exp-rates",
      "cap-ind-rates",
      "boss-ramp-driver",
    ]);
    expect(ratesChapter.lessons.every((lesson) => lesson.kind === "play")).toBe(true);
    expect(ratesChapter.lessons.filter((lesson) => lesson.boss)).toHaveLength(1);
    expect(ratesChapter.lessons.at(-1)?.boss).toBe(true);

    const blob = JSON.stringify({ chapter: ratesChapter, presentation: presentationFor("rates") });
    expect(blob).toContain(RATES_FOOTER);
    expect(blob).not.toMatch(/\b(UAH|Calhoun|MIT|Stanford|Harvard|EE\s?\d|MA\s?\d|CPE\s?\d)\b/i);
    expect(blob).not.toMatch(/on this browser|in this browser|leaves this browser|localStorage/i);

    for (const lesson of ratesChapter.lessons) {
      expect(lesson.blocks?.some((block) => block.type === "art")).toBe(true);
      expect(lesson.problems?.length ?? 0).toBeGreaterThanOrEqual(2);
    }

    const bossLesson = ratesChapter.lessons.at(-1)!;
    const bossSteps = (bossLesson.problems ?? []).reduce((sum, p) => sum + p.steps.length, 0);
    expect(bossSteps).toBeGreaterThanOrEqual(4);

    for (const lessonId of ["average-to-instant", "cap-ind-rates", "boss-ramp-driver"] as const) {
      const lesson = ratesChapter.lessons.find((l) => l.id === lessonId)!;
      for (const problem of lesson.problems ?? []) {
        expect(problem.schematic).toBeDefined();
      }
    }
  });

  it("validates step schemas, ChoiceSteps, mistakes, and zero raw $ in hints/mistakes", () => {
    for (const lesson of ratesChapter.lessons) {
      for (const problem of lesson.problems ?? []) {
        expect(problem.steps.length).toBeGreaterThan(0);
        for (const step of problem.steps) {
          expect(step.hints).toHaveLength(3);
          for (const hint of step.hints) {
            expect(hint.trim().length).toBeGreaterThan(10);
            expect(hint, `${lesson.id}/${problem.id}/${step.id} hint has $`).not.toContain("$");
          }
          expect(step.solution.trim().length).toBeGreaterThan(10);

          if (step.kind === "number") {
            expect(step.expect.trim().length).toBeGreaterThan(0);
            expect(step.mistakes?.length ?? 0).toBeGreaterThanOrEqual(2);
            for (const mistake of step.mistakes ?? []) {
              expect(mistake.message.trim().length).toBeGreaterThan(10);
              expect(mistake.message, `${lesson.id}/${problem.id}/${step.id} mistake has $`).not.toContain("$");
            }
          } else {
            expect(step.choices.length).toBeGreaterThanOrEqual(3);
            expect(step.choices.some((c) => c.id === step.correct)).toBe(true);
            for (const c of step.choices) {
              expect(c.label.trim().length).toBeGreaterThan(3);
              expect(c.label, `${lesson.id}/${problem.id}/${step.id} choice has $`).not.toContain("$");
              if (c.id !== step.correct) {
                const msg = step.wrong[c.id];
                expect(msg, `missing wrong msg for ${lesson.id}/${problem.id}/${step.id}/${c.id}`).toBeDefined();
                expect(msg!.trim().length).toBeGreaterThan(10);
                expect(msg, `wrong msg has $`).not.toContain("$");
              }
            }
          }
        }
      }
    }
  });

  it("stays solvable over 40 seeds with distinct mistakes and zero answer leaks in ANY of the 3 hints", () => {
    for (const lesson of ratesChapter.lessons) {
      for (const problem of lesson.problems ?? []) {
        for (let seed = 1; seed <= 40; seed += 1) {
          const vars = problem.generate(makeRng(seed));
          for (const [key, value] of Object.entries(vars)) {
            expect(FORBIDDEN_VAR_KEYS.has(key), `forbidden var key "${key}" in ${lesson.id}/${problem.id}`).toBe(false);
            expect(Number.isFinite(value), `non-finite ${key} in ${lesson.id}/${problem.id}`).toBe(true);
          }

          if (problem.schematic) {
            const spec = problem.schematic(vars);
            expect(spec.kind).toBe("slope-wave");
            expect(spec.slopeWave).toBeDefined();
            if (spec.slopeWave) {
              const { points, yLabel, highlightSegment } = spec.slopeWave;
              expect(yLabel.trim().length).toBeGreaterThan(0);
              expect(points.length).toBeGreaterThanOrEqual(2);
              for (let i = 0; i < points.length; i++) {
                expect(Number.isFinite(points[i]![0])).toBe(true);
                expect(Number.isFinite(points[i]![1])).toBe(true);
                if (i > 0) expect(points[i]![0]).toBeGreaterThan(points[i - 1]![0]);
              }
              if (highlightSegment !== undefined) {
                expect(Number.isInteger(highlightSegment)).toBe(true);
                expect(highlightSegment).toBeGreaterThanOrEqual(0);
                expect(highlightSegment).toBeLessThan(points.length - 1);
              }
            }
          }

          for (const step of problem.steps) {
            if (step.kind === "choice") {
              const correctChoice = step.choices.find((c) => c.id === step.correct)!;
              const filledLabel = fill(correctChoice.label, vars);
              const renderedHints = step.hints.map((h) => fill(h, vars));
              for (const h of renderedHints) {
                expect(h).not.toContain("$");
              }
              expect(
                renderedHints[2]!.toLowerCase().includes(filledLabel.toLowerCase()),
                `${lesson.id}/${problem.id}/${step.id} seed ${seed} hint3 repeated choice label`,
              ).toBe(false);
              continue;
            }

            const expected = evalWithVars(step.expect, vars);
            expect(Number.isFinite(expected), `${lesson.id}/${problem.id}/${step.id} seed ${seed}`).toBe(true);
            const abs = toleranceFor(expected, step.abs);
            const graded = gradeAnswer(String(expected), expected, { unit: step.unit, abs });
            expect(graded.status, `${lesson.id}/${problem.id}/${step.id} seed ${seed}`).toBe("correct");

            if (step.unit) {
              if (expected !== 0) {
                const formatted = formatQty(expected, step.unit);
                const gradedFormatted = gradeAnswer(formatted, expected, { unit: step.unit, abs });
                expect(
                  gradedFormatted.status,
                  `${lesson.id}/${problem.id}/${step.id} formatted (${formatted}) seed ${seed}`,
                ).toBe("correct");
              } else {
                expect(
                  gradeAnswer(`0 ${step.unit}`, 0, { unit: step.unit, abs }).status,
                  `${lesson.id}/${problem.id}/${step.id} zero qty seed ${seed}`,
                ).toBe("correct");
              }
            }

            const filledMistakes = (step.mistakes ?? []).map((mistake) => ({
              raw: mistake.value,
              value: evalWithVars(mistake.value, vars),
              message: fill(mistake.message, vars),
            }));

            for (let i = 0; i < filledMistakes.length; i++) {
              const m = filledMistakes[i]!;
              expect(Number.isFinite(m.value), `${lesson.id}/${step.id}/${m.raw}`).toBe(true);
              expect(
                within(m.value, expected, 0.015, abs),
                `${lesson.id}/${problem.id}/${step.id} mistake ${m.raw} (${m.value}) matched ${expected} on seed ${seed}`,
              ).toBe(false);

              for (let j = i + 1; j < filledMistakes.length; j++) {
                const other = filledMistakes[j]!;
                expect(
                  within(m.value, other.value, 0.015, abs),
                  `${lesson.id}/${problem.id}/${step.id} mistakes ${m.raw} and ${other.raw} collided on seed ${seed}`,
                ).toBe(false);
              }

              const miss = gradeAnswer(String(m.value), expected, { unit: step.unit, abs }, filledMistakes);
              expect(miss.status, `${lesson.id}/${step.id}/${m.raw}`).toBe("wrong");
              if (miss.status === "wrong") expect(miss.message).toBe(m.message);
            }

            for (let hi = 0; hi < 3; hi++) {
              const renderedHint = fill(step.hints[hi]!, vars);
              expect(renderedHint, `${lesson.id}/${problem.id}/${step.id} hint${hi + 1} has $`).not.toContain("$");
              expect(
                renderedHint,
                `${lesson.id}/${problem.id}/${step.id} hint${hi + 1} leaked raw expect`,
              ).not.toContain(step.expect);
              expect(
                containsStandaloneNumber(renderedHint, expected),
                `${lesson.id}/${problem.id}/${step.id} seed ${seed}: hint${hi + 1} "${renderedHint}" leaked ${formatNum(expected)}`,
              ).toBe(false);
              if (step.unit) {
                const compactQty = formatQty(expected, step.unit);
                const spacedQty = compactQty.replace(/([0-9])([A-Za-zµ])/, "$1 $2");
                expect(
                  renderedHint.includes(compactQty) || renderedHint.includes(spacedQty),
                  `${lesson.id}/${problem.id}/${step.id} seed ${seed}: hint${hi + 1} "${renderedHint}" leaked qty ${compactQty}`,
                ).toBe(false);
              }
            }
          }
        }
      }
    }
  });
});

describe("chapter 16 solver cross-checks against src/lib/calculus.ts", () => {
  it("verifies all worked examples in lesson prose", () => {
    // Lesson 1: 2 V -> 10 V over 0 -> 4 ms; parabola v(t_ms) = t_ms^2
    expect(secantSlope(2, 10, 0, 0.004)).toBeCloseTo(2000, 9);
    expect(secantSlope(1, 4, 0.001, 0.002)).toBeCloseTo(3000, 9);
    expect(secantSlope(3.24, 4.84, 0.0018, 0.0022)).toBeCloseTo(4000, 9);
    expect(numericalDerivative((t) => (t * 1e3) ** 2, 0.002)).toBeCloseTo(4000, 3);

    // Lesson 2: -3 t^2 + 12 t + 7
    expect(powerDerivative(-3, 2, 1) + powerDerivative(12, 1, 1)).toBeCloseTo(6, 9);
    expect(quadraticVertexTime(-3, 12)).toBeCloseTo(2, 9);

    // Lesson 3: 10 sin(100 t), 12 e^(-t/0.004)
    expect(sineDerivativeAt(10, 100, 0)).toBeCloseTo(1000, 9);
    expect(expDecayDerivativeAt(12, 0.004, 0)).toBeCloseTo(-3000, 9);
    expect(expDecayDerivativeAt(12, 0.004, 0.004)).toBeCloseTo(-3000 * Math.exp(-1), 6);

    // Lesson 4: 100 uF * 2000 V/s = 0.2 A; 20 mH, 2 A, 500 Hz -> ~125.66 V
    expect(capacitorCurrent(100e-6, secantSlope(2, 10, 0, 0.004))).toBeCloseTo(0.2, 9);
    expect(inductorPeakSineVoltage(20e-3, 2, 500)).toBeCloseTo(125.6637, 3);
  });

  it("verifies Lesson 1 secant and zoomed tangent problems against secantSlope, powerDerivative, and numericalDerivative", () => {
    const p1 = getProblem("average-to-instant", "piecewise-ramp-slope");
    for (const s of PIECEWISE_RAMP_SETS) {
      const dv = evalWithVars(getNumStep(p1, "dv").expect, s);
      const slope = evalWithVars(getNumStep(p1, "secant").expect, s);
      expect(dv).toBeCloseTo(s.v1 - s.v0, 9);
      expect(slope).toBeCloseTo(secantSlope(s.v0, s.v1, 0, s.t1Ms * 1e-3), 9);
      const fnRamp = (t: number) => s.v0 + ((s.v1 - s.v0) / (s.t1Ms * 1e-3)) * t;
      expect(slope).toBeCloseTo(numericalDerivative(fnRamp, s.tMidMs * 1e-3), 4);
    }

    const p2 = getProblem("average-to-instant", "secant-to-tangent-curve");
    for (const s of CURVE_SECANT_SETS) {
      const taMs = Number((s.t0Ms - s.hMs).toFixed(2));
      const tbMs = Number((s.t0Ms + s.hMs).toFixed(2));
      const v1 = Number((s.kQuad * s.t1Ms * s.t1Ms).toFixed(4));
      const v2 = Number((s.kQuad * s.t2Ms * s.t2Ms).toFixed(4));
      const va = Number((s.kQuad * taMs * taMs).toFixed(4));
      const vb = Number((s.kQuad * tbMs * tbMs).toFixed(4));
      const vars = { ...s, taMs, tbMs, v1, v2, va, vb, v0AtT0: s.kQuad * s.t0Ms * s.t0Ms };

      const wide = evalWithVars(getNumStep(p2, "secant-wide").expect, vars);
      const zoom = evalWithVars(getNumStep(p2, "secant-zoom").expect, vars);
      expect(wide).toBeCloseTo(secantSlope(v1, v2, s.t1Ms * 1e-3, s.t2Ms * 1e-3), 9);
      expect(zoom).toBeCloseTo(secantSlope(va, vb, taMs * 1e-3, tbMs * 1e-3), 9);
      const fnCurve = (t: number) => s.kQuad * 1e6 * t * t;
      expect(zoom).toBeCloseTo(powerDerivative(s.kQuad * 1e6, 2, s.t0Ms * 1e-3), 6);
      expect(zoom).toBeCloseTo(numericalDerivative(fnCurve, s.t0Ms * 1e-3), 2);
    }
  });

  it("verifies Lesson 2 power-rule and vertex problems against powerDerivative, quadraticVertexTime, and numericalDerivative", () => {
    const p1 = getProblem("power-rule-ramps", "power-rule-eval");
    for (const s of POWER_RULE_SETS) {
      const vars = { ...s, dCoef: s.aCoef * s.pow, dPow: s.pow - 1 };
      const slope = evalWithVars(getNumStep(p1, "slope-at-t").expect, vars);
      expect(slope).toBeCloseTo(powerDerivative(s.aCoef, s.pow, s.tEval), 9);
      expect(slope).toBeCloseTo(numericalDerivative((t) => s.aCoef * t ** s.pow + s.cOffset, s.tEval), 3);
    }

    const p2 = getProblem("power-rule-ramps", "quadratic-vertex");
    for (const s of QUADRATIC_VERTEX_SETS) {
      const slopeEarly = evalWithVars(getNumStep(p2, "slope-early").expect, s);
      const tPeak = evalWithVars(getNumStep(p2, "vertex-time").expect, s);
      const vPeak = evalWithVars(getNumStep(p2, "peak-voltage").expect, s);
      const fn = (t: number) => s.aCoef * t * t + s.bCoef * t + s.cOffset;

      expect(slopeEarly).toBeCloseTo(powerDerivative(s.aCoef, 2, s.tCheck) + powerDerivative(s.bCoef, 1, s.tCheck), 9);
      expect(slopeEarly).toBeCloseTo(numericalDerivative(fn, s.tCheck), 4);
      expect(tPeak).toBeCloseTo(quadraticVertexTime(s.aCoef, s.bCoef), 9);
      expect(powerDerivative(s.aCoef, 2, tPeak) + powerDerivative(s.bCoef, 1, tPeak)).toBeCloseTo(0, 9);
      expect(numericalDerivative(fn, tPeak)).toBeCloseTo(0, 4);
      expect(vPeak).toBeCloseTo(fn(tPeak), 9);
    }
  });

  it("verifies Lesson 3 sine and exponential rates against sineDerivativeAt, expDecayDerivativeAt, and numericalDerivative", () => {
    const p1 = getProblem("trig-exp-rates", "sine-wave-derivative");
    for (const s of SINE_RATE_SETS) {
      const slope0 = evalWithVars(getNumStep(p1, "max-slope-t0").expect, s);
      const slopeT = evalWithVars(getNumStep(p1, "slope-at-t").expect, s);
      const fn = (t: number) => s.amp * Math.sin(s.omega * t);

      expect(slope0).toBeCloseTo(sineDerivativeAt(s.amp, s.omega, 0), 9);
      expect(slope0).toBeCloseTo(numericalDerivative(fn, 0), 3);
      expect(slopeT).toBeCloseTo(sineDerivativeAt(s.amp, s.omega, s.tSec), 9);
      expect(slopeT).toBeCloseTo(numericalDerivative(fn, s.tSec), 3);
    }

    const p2 = getProblem("trig-exp-rates", "exp-decay-derivative");
    for (const s of EXP_RATE_SETS) {
      const tau = s.tauMs * 1e-3;
      const tEval = s.tEvalMs * 1e-3;
      const slope0 = evalWithVars(getNumStep(p2, "exp-slope-t0").expect, s);
      const slopeT = evalWithVars(getNumStep(p2, "exp-slope-t").expect, s);
      const fn = (t: number) => s.v0 * Math.exp(-t / tau);

      expect(slope0).toBeCloseTo(expDecayDerivativeAt(s.v0, tau, 0), 9);
      expect(slopeT).toBeCloseTo(expDecayDerivativeAt(s.v0, tau, tEval), 9);
      expect(slopeT).toBeCloseTo(numericalDerivative(fn, tEval), 2);
    }
  });

  it("verifies Lesson 4 and Boss problems against capacitorCurrent, inductorVoltage, inductorPeakSineVoltage, and secantSlope", () => {
    const capProb = getProblem("cap-ind-rates", "capacitor-piecewise-ramp");
    for (const s of CAP_PIECEWISE_SETS) {
      const dvdt = evalWithVars(getNumStep(capProb, "dvdt-rise").expect, s);
      const iRise = evalWithVars(getNumStep(capProb, "icap-rise").expect, s);
      const iFlat = evalWithVars(getNumStep(capProb, "icap-flat").expect, s);

      expect(dvdt).toBeCloseTo(secantSlope(s.v0, s.v1, 0, s.t1Ms * 1e-3), 9);
      expect(iRise).toBeCloseTo(capacitorCurrent(s.cUf * 1e-6, dvdt), 9);
      expect(iFlat).toBeCloseTo(capacitorCurrent(s.cUf * 1e-6, secantSlope(s.v1, s.v1, s.t1Ms * 1e-3, s.t2Ms * 1e-3)), 9);
    }

    const indProb = getProblem("cap-ind-rates", "inductor-ramp-and-sine");
    for (const s of IND_RAMP_SINE_SETS) {
      const vRamp = evalWithVars(getNumStep(indProb, "vl-ramp").expect, s);
      const vSine = evalWithVars(getNumStep(indProb, "vl-sine-peak").expect, s);
      const diDt = secantSlope(s.i0, s.i1, 0, s.t1Ms * 1e-3);

      expect(vRamp).toBeCloseTo(inductorVoltage(s.lMh * 1e-3, diDt), 9);
      expect(vSine).toBeCloseTo(inductorPeakSineVoltage(s.lMh * 1e-3, s.iPeak, s.freqHz), 9);
      expect(vSine).toBeCloseTo(
        inductorVoltage(s.lMh * 1e-3, sineDerivativeAt(s.iPeak, 2 * Math.PI * s.freqHz, 0)),
        9,
      );
    }

    const bossCap = getProblem("boss-ramp-driver", "boss-piecewise-cap");
    for (const s of BOSS_CAP_SETS) {
      const slope1 = evalWithVars(getNumStep(bossCap, "slope-seg1").expect, s);
      const i1 = evalWithVars(getNumStep(bossCap, "cap-current-seg1").expect, s);
      const i3 = evalWithVars(getNumStep(bossCap, "cap-current-seg3").expect, s);

      expect(slope1).toBeCloseTo(secantSlope(s.v0, s.v1, 0, s.t1Ms * 1e-3), 9);
      expect(i1).toBeCloseTo(capacitorCurrent(s.cUf * 1e-6, slope1), 9);
      const slope3 = secantSlope(s.v1, s.v2, s.t2Ms * 1e-3, s.t3Ms * 1e-3);
      expect(i3).toBeCloseTo(capacitorCurrent(s.cUf * 1e-6, slope3), 9);
      expect(i3).toBeLessThan(0);
    }

    const bossInd = getProblem("boss-ramp-driver", "boss-piecewise-inductor");
    for (const s of BOSS_IND_SETS) {
      const diDt2 = evalWithVars(getNumStep(bossInd, "slope-seg2").expect, s);
      const vL2 = evalWithVars(getNumStep(bossInd, "inductor-v-seg2").expect, s);
      const vPeak = evalWithVars(getNumStep(bossInd, "inductor-peak-sine").expect, s);

      expect(diDt2).toBeCloseTo(secantSlope(s.i1, s.i2, s.t1Ms * 1e-3, s.t2Ms * 1e-3), 9);
      expect(vL2).toBeCloseTo(inductorVoltage(s.lMh * 1e-3, diDt2), 9);
      expect(vL2).toBeLessThan(0);
      expect(vPeak).toBeCloseTo(inductorPeakSineVoltage(s.lMh * 1e-3, s.iPeak, s.freqHz), 9);
      expect(vPeak).toBeCloseTo(
        inductorVoltage(s.lMh * 1e-3, numericalDerivative((t) => s.iPeak * Math.sin(2 * Math.PI * s.freqHz * t), 0)),
        2,
      );
    }
  });
});

describe("chapter 16 play-through, XP voiding, and boss bonus", () => {
  it("voids XP on revealed steps, enforces bossBonusFor rule, and persists Slope Finder badge after reload", () => {
    expect(xpForHints(0, true)).toBe(0);
    expect(xpForHints(2, true)).toBe(0);
    expect(bossBonusFor(RATES_BOSS_BONUS, false)).toBe(0);
    expect(bossBonusFor(RATES_BOSS_BONUS, true)).toBe(RATES_BOSS_BONUS);

    const voidStorage = memory();
    const voidStore = createStore(voidStorage);
    voidStore.noteReveal();
    voidStore.award("rates/boss-ramp-driver:boss-piecewise-cap:1", xpForHints(0, true));
    voidStore.award(
      `${lessonKey(ratesChapter.id, "boss-ramp-driver")}:boss-bonus`,
      bossBonusFor(RATES_BOSS_BONUS, false),
    );
    expect(voidStore.get().xp).toBe(0);

    const storage = memory();
    const store = createStore(storage);
    let expected = 0;
    for (const lesson of ratesChapter.lessons) {
      for (const problem of lesson.problems ?? []) {
        const gain = problem.steps.length * 24;
        expected += gain;
        store.award(`${lessonKey(ratesChapter.id, lesson.id)}:${problem.id}:1`, gain);
      }
      store.completeLesson(lessonKey(ratesChapter.id, lesson.id), lesson.boss ? ratesChapter.id : undefined);
    }
    const bonus = bossBonusFor(RATES_BOSS_BONUS, true);
    store.award(`${lessonKey(ratesChapter.id, "boss-ramp-driver")}:boss-bonus`, bonus);
    expected += bonus;

    const reloaded = createStore(storage);
    expect(reloaded.get().xp).toBe(expected);
    expect(reloaded.get().badges).toContain("rates");
    for (const lesson of ratesChapter.lessons) {
      expect(reloaded.get().lessons).toContain(lessonKey("rates", lesson.id));
    }
  });
});

describe("chapter 16 art slots and brief", () => {
  it("ships original token-styled svg with role=img and aria-label for every scene and the badge", () => {
    for (const svg of ALL_ART) {
      expect(svg).toContain('role="img"');
      expect(svg).toContain('aria-label="');
      expect(svg).toContain("var(--accent)");
      expect(svg).toContain("var(--ink)");
      expect(svg).not.toMatch(/#[0-9a-fA-F]{3,8}/);
      expect(svg).not.toMatch(/<script/i);
      expect(svg).not.toMatch(/UAH|Calhoun/);
    }
    for (const hero of HERO_ART) {
      expect(hero).toContain(">16<");
    }
  });

  it("documents every Chapter 16 SVG slot and badge in art-briefs/chapter-16.md", () => {
    for (const file of [
      "public/art/chapter-16/secant-tangent.svg",
      "public/art/chapter-16/power-rule.svg",
      "public/art/chapter-16/sine-cosine-slope.svg",
      "public/art/chapter-16/cap-ind-rates.svg",
      "public/art/chapter-16/boss-ramp-driver.svg",
      "public/art/chapter-16/badge.svg",
    ]) {
      expect(artBrief).toContain(file);
    }
    expect(artBrief).toContain("Slope Finder");
    expect(artBrief).not.toMatch(/\b(UAH|Calhoun|EE\s?\d|MA\s?\d)\b/i);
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
  const lesson = ratesChapter.lessons.find((item) => item.id === lessonId);
  const found = lesson?.problems?.find((item) => item.id === problemId);
  if (!found) throw new Error(`${lessonId}/${problemId}`);
  return found;
}

function getNumStep(item: Problem, id: string): NumStep {
  const step = item.steps.find((entry) => entry.id === id);
  if (!step || step.kind !== "number") throw new Error(id);
  return step;
}

export type { ChoiceStep };
