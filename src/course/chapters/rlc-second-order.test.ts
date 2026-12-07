// @vitest-environment jsdom
import { createElement } from "react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import artBrief from "../../../art-briefs/chapter-23.md?raw";
import badgeSvg from "../../../public/art/chapter-23/badge.svg?raw";
import bossGateDriverSvg from "../../../public/art/chapter-23/boss-gate-driver.svg?raw";
import characteristicRootsSvg from "../../../public/art/chapter-23/characteristic-roots.svg?raw";
import dampingRegimesSvg from "../../../public/art/chapter-23/damping-regimes.svg?raw";
import rlcStepContinuitySvg from "../../../public/art/chapter-23/rlc-step-continuity.svg?raw";
import underdampedRingingSvg from "../../../public/art/chapter-23/underdamped-ringing.svg?raw";
import { gradeAnswer, toleranceFor, within } from "../../lib/answers";
import { evalWithVars } from "../../lib/expr";
import { fill, formatNum, formatQty } from "../../lib/format";
import { bossBonusFor, createStore, progressStore, xpForHints } from "../../lib/progress";
import {
  classifyDamping,
  dampedFreqRad,
  dampingRatio,
  naturalFreqRad,
  parallelAlpha,
  parallelCriticalR,
  seriesAlpha,
  seriesCriticalR,
  seriesQualityFactor,
  seriesStepCapVoltage,
  simulateSeriesRlcRk4,
} from "../../lib/rlc";
import { makeRng } from "../../lib/rng";
import { LessonPage } from "../../ui/screens";
import { presentationFor, unitFor } from "../../ui/theme/units";
import { CHAPTERS, isLessonOpen, lessonKey } from "../catalog";
import type { ChoiceStep, NumStep, Problem } from "../types";
import {
  BOSS_TUNING_SETS,
  BOSS_WAVEFORM_SETS,
  PARALLEL_INIT_SETS,
  PARALLEL_OMEGA_SETS,
  PARALLEL_REGIME_SETS,
  PARALLEL_RINGING_SETS,
  RLC_BOSS_BONUS,
  RLC_FOOTER,
  rlcSecondOrderChapter,
  SERIES_INIT_SETS,
  SERIES_OMEGA_SETS,
  SERIES_OVER_SETS,
  SERIES_RINGING_SETS,
} from "./rlc-second-order";

const HERO_ART = [
  dampingRegimesSvg,
  characteristicRootsSvg,
  underdampedRingingSvg,
  rlcStepContinuitySvg,
  bossGateDriverSvg,
];
const ALL_ART = [...HERO_ART, badgeSvg];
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

function independentRk4SeriesRlc(
  vs: number,
  rOhms: number,
  lHenries: number,
  cFarads: number,
  tEnd: number,
  steps = 2000,
  v0 = 0,
  i0 = 0,
): { vC: number; iL: number } {
  const dt = tEnd / steps;
  let v = v0;
  let i = i0;
  const deriv = (vc: number, il: number): [number, number] => [il / cFarads, (vs - il * rOhms - vc) / lHenries];
  for (let k = 0; k < steps; k++) {
    const [k1v, k1i] = deriv(v, i);
    const [k2v, k2i] = deriv(v + 0.5 * dt * k1v, i + 0.5 * dt * k1i);
    const [k3v, k3i] = deriv(v + 0.5 * dt * k2v, i + 0.5 * dt * k2i);
    const [k4v, k4i] = deriv(v + dt * k3v, i + dt * k3i);
    v += (dt / 6) * (k1v + 2 * k2v + 2 * k3v + k4v);
    i += (dt / 6) * (k1i + 2 * k2i + 2 * k3i + k4i);
  }
  return { vC: v, iL: i };
}

function independentRk4ParallelRlc(
  rOhms: number,
  lHenries: number,
  cFarads: number,
  tEnd: number,
  steps = 2000,
  v0 = 0,
  i0 = 0,
): { vC: number; iL: number } {
  const dt = tEnd / steps;
  let v = v0;
  let i = i0;
  const deriv = (vc: number, il: number): [number, number] => [-(vc / rOhms + il) / cFarads, vc / lHenries];
  for (let k = 0; k < steps; k++) {
    const [k1v, k1i] = deriv(v, i);
    const [k2v, k2i] = deriv(v + 0.5 * dt * k1v, i + 0.5 * dt * k1i);
    const [k3v, k3i] = deriv(v + 0.5 * dt * k2v, i + 0.5 * dt * k2i);
    const [k4v, k4i] = deriv(v + dt * k3v, i + dt * k3i);
    v += (dt / 6) * (k1v + 2 * k2v + 2 * k3v + k4v);
    i += (dt / 6) * (k1i + 2 * k2i + 2 * k3i + k4i);
  }
  return { vC: v, iL: i };
}

afterEach(() => cleanup());
beforeEach(() => progressStore.reset());

describe("chapter 23 metadata, placement, and tone", () => {
  it("mounts chapter 23 between ac-power and efields with Unit F mapping", () => {
    const ids = CHAPTERS.map((chapter) => chapter.id);
    expect(ids.filter((id) => id === "rlc-second-order")).toEqual(["rlc-second-order"]);
    expect(ids.indexOf("rlc-second-order")).toBeGreaterThan(ids.indexOf("flip-flops-fsm"));
    expect(ids.indexOf("rlc-second-order")).toBeGreaterThan(ids.indexOf("accumulation"));
    expect(ids.indexOf("rlc-second-order")).toBeGreaterThan(ids.indexOf("ac-power"));
    expect(ids.indexOf("rlc-second-order")).toBeLessThan(ids.indexOf("efields"));

    expect(rlcSecondOrderChapter.id).toBe("rlc-second-order");
    expect(rlcSecondOrderChapter.number).toBe(23);
    expect(rlcSecondOrderChapter.title).toBe("Second-order circuits: RLC");
    expect(rlcSecondOrderChapter.badge).toBe("Damping Tuner");
    expect(rlcSecondOrderChapter.art).toBe("rlc-damping");
    expect(rlcSecondOrderChapter.topics).toEqual([
      "ω₀ and damping α",
      "Over/critical/underdamped",
      "Ringing ω_d and Q",
      "Initial & step response",
    ]);
    expect(rlcSecondOrderChapter.college.trim().length).toBeGreaterThan(10);
    expect(unitFor("rlc-second-order")).toBe("F");

    const pres = presentationFor("rlc-second-order");
    expect(pres).toBeDefined();
    expect(pres?.gateSolution).toBe(true);
    expect(pres?.bossBonus).toBe(RLC_BOSS_BONUS);
    expect(RLC_BOSS_BONUS).toBe(48);
    expect(pres?.badgeTitle).toBe("Damping Tuner");
    expect(pres?.footer).toBe(RLC_FOOTER);
    expect(RLC_FOOTER).toBe(
      "Voltage Academy is a practice companion to your college coursework, not a replacement for it.",
    );
  });

  it("ships five playable lessons in order with expected art, rlc-response schematics, >=4 boss steps, and clean copy", () => {
    expect(rlcSecondOrderChapter.lessons.map((lesson) => lesson.id)).toEqual([
      "resonant-frequency-alpha",
      "over-under-critical",
      "underdamped-ringing",
      "natural-vs-step-rlc",
      "boss-suspension-rlc",
    ]);
    expect(rlcSecondOrderChapter.lessons.every((lesson) => lesson.kind === "play")).toBe(true);
    expect(rlcSecondOrderChapter.lessons.filter((lesson) => lesson.boss)).toHaveLength(1);
    expect(rlcSecondOrderChapter.lessons.at(-1)?.boss).toBe(true);

    const expectedArts = ["rlc-damping", "rlc-cases", "rlc-ringing", "rlc-step", "rlc-boss"] as const;
    rlcSecondOrderChapter.lessons.forEach((lesson, idx) => {
      expect(lesson.problems?.length ?? 0).toBeGreaterThanOrEqual(2);
      const artBlock = lesson.blocks?.find((block) => block.type === "art");
      expect(artBlock?.art).toBe(expectedArts[idx]);
      for (const problem of lesson.problems ?? []) {
        expect(problem.schematic).toBeDefined();
      }
    });

    const bossLesson = rlcSecondOrderChapter.lessons[4]!;
    const bossSteps = (bossLesson.problems ?? []).reduce((sum, p) => sum + p.steps.length, 0);
    expect(bossSteps).toBeGreaterThanOrEqual(4);

    const corpus = JSON.stringify({
      chapter: rlcSecondOrderChapter,
      presentation: presentationFor("rlc-second-order"),
    });
    expect(corpus).toContain(RLC_FOOTER);
    expect(corpus).not.toMatch(/\b(UAH|Calhoun|MIT|Stanford|Harvard|EE\s?\d{3}|CPE\s?\d{3}|MA\s?\d{3}|PH\s?\d{3}|EGR\s?\d{3})\b/i);
    expect(corpus).not.toMatch(/on this browser|in this browser|leaves this browser|localStorage/i);
    expect(corpus).not.toMatch(/\*\*|`/);
  });

  it("unlocks only after the preceding boss and gates the following chapter behind boss-suspension-rlc", () => {
    const ids = CHAPTERS.map((chapter) => chapter.id);
    const rlcIdx = ids.indexOf("rlc-second-order");
    const first = rlcSecondOrderChapter.lessons[0]!;
    const prevWithBoss = [...CHAPTERS]
      .reverse()
      .find((c) => c.number < rlcSecondOrderChapter.number && c.lessons.some((l) => l.boss))!;
    const prevBossKey = lessonKey(prevWithBoss.id, prevWithBoss.lessons.find((l) => l.boss)!.id);

    expect(isLessonOpen(rlcSecondOrderChapter, first, [])).toBe(false);
    expect(isLessonOpen(rlcSecondOrderChapter, first, [prevBossKey])).toBe(true);

    const nextChapter = CHAPTERS[rlcIdx + 1];
    if (nextChapter) {
      const nextFirst = nextChapter.lessons[0]!;
      expect(isLessonOpen(nextChapter, nextFirst, [prevBossKey])).toBe(false);
      expect(isLessonOpen(nextChapter, nextFirst, ["rlc-second-order/boss-suspension-rlc"])).toBe(true);
    }
  });
});

describe("chapter 23 tutor rules over 40 seeds", () => {
  it(
    "uses safe var names, valid rlc-response specs, 3 non-leaking hints across all 3 rungs, non-colliding mistakes, and zero $ in hints/mistakes/choices",
    { timeout: 15000 },
    () => {
      for (const lesson of rlcSecondOrderChapter.lessons) {
        for (const problem of lesson.problems ?? []) {
          expect(problem.steps.length).toBeGreaterThan(0);
          for (let seed = 1; seed <= 40; seed++) {
            const vars = problem.generate(makeRng(seed));
            for (const [key, val] of Object.entries(vars)) {
              expect(RESERVED_VAR_NAMES.has(key.toLowerCase()), `${problem.id} uses reserved var ${key}`).toBe(false);
              expect(Number.isFinite(val), `${problem.id} var ${key} finite`).toBe(true);
            }

            expect(problem.schematic).toBeDefined();
            if (problem.schematic) {
              const spec = problem.schematic(vars);
              expect(spec.kind).toBe("rlc-response");
              expect(spec.resistors).toEqual([]);
              expect(spec.rlcResponse).toBeDefined();
              if (spec.rlcResponse) {
                const { topology, rOhms, lHenries, cFarads, regime, stepVolts } = spec.rlcResponse;
                expect(["series", "parallel"]).toContain(topology);
                expect(rOhms).toBeGreaterThan(0);
                expect(lHenries).toBeGreaterThan(0);
                expect(cFarads).toBeGreaterThan(0);
                expect(spec.volts).toBe(stepVolts ?? 0);
                const w0 = naturalFreqRad(lHenries, cFarads);
                const alpha = topology === "series" ? seriesAlpha(rOhms, lHenries) : parallelAlpha(rOhms, cFarads);
                expect(regime).toBe(classifyDamping(alpha, w0));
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
                const filledMistakes = (numStep.mistakes ?? []).map((mistake) => ({
                  raw: mistake.value,
                  value: evalWithVars(mistake.value, vars),
                  message: fill(mistake.message, vars),
                }));

                for (let i = 0; i < filledMistakes.length; i++) {
                  const m = filledMistakes[i]!;
                  expect(m.message, `${numStep.id} mistake has $`).not.toContain("$");
                  expect(m.message.trim().length).toBeGreaterThan(10);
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
                  expect(miss.status, `${lesson.id}/${problem.id}/${numStep.id} (${m.raw})`).toBe("wrong");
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
              } else {
                const choiceStep = step as ChoiceStep;
                expect(choiceStep.choices.length).toBeGreaterThanOrEqual(3);
                expect(choiceStep.choices.some((c) => c.id === choiceStep.correct)).toBe(true);
                for (const c of choiceStep.choices) {
                  expect(c.label.trim().length).toBeGreaterThan(3);
                  expect(c.label).not.toContain("$");
                  if (c.id === choiceStep.correct) continue;
                  expect(choiceStep.wrong[c.id]?.trim().length).toBeGreaterThan(10);
                  expect(choiceStep.wrong[c.id]).not.toContain("$");
                }
                const correctChoice = choiceStep.choices.find((c) => c.id === choiceStep.correct)!;
                for (let hi = 0; hi < 3; hi++) {
                  const hLower = filledHints[hi]!.toLowerCase();
                  expect(hLower.includes(fill(correctChoice.label, vars).toLowerCase())).toBe(false);
                }
              }
            }
          }
        }
      }
    },
  );
});

describe("chapter 23 independent physics, solver, and RK4 verification", () => {
  it("verifies every worked example from lesson prose against src/lib/rlc", () => {
    // Lesson 1 worked check: L = 4 mH, C = 10 uF -> w0 = 5000 rad/s, f0 = 795.77 Hz;
    // series R = 24 -> alpha = 3000, zeta = 0.6; parallel R = 25 -> alpha = 2000, zeta = 0.4
    const w0 = naturalFreqRad(4e-3, 10e-6);
    expect(w0).toBeCloseTo(5000, 9);
    expect(w0 / (2 * Math.PI)).toBeCloseTo(795.7747, 3);
    const aSer = seriesAlpha(24, 4e-3);
    expect(aSer).toBeCloseTo(3000, 9);
    expect(dampingRatio(aSer, w0)).toBeCloseTo(0.6, 9);
    const aPar = parallelAlpha(25, 10e-6);
    expect(aPar).toBeCloseTo(2000, 9);
    expect(dampingRatio(aPar, w0)).toBeCloseTo(0.4, 9);

    // Lesson 2 worked check: Rcrit_series = 40, Rcrit_parallel = 10; R = 50 series -> overdamped roots -2500, -10000
    expect(seriesCriticalR(4e-3, 10e-6)).toBeCloseTo(40, 9);
    expect(parallelCriticalR(4e-3, 10e-6)).toBeCloseTo(10, 9);
    const aOver = seriesAlpha(50, 4e-3);
    expect(aOver).toBeCloseTo(6250, 9);
    expect(classifyDamping(aOver, w0)).toBe("overdamped");
    const disc = Math.sqrt(aOver * aOver - w0 * w0);
    expect(-aOver + disc).toBeCloseTo(-2500, 9);
    expect(-aOver - disc).toBeCloseTo(-10000, 9);

    // Lesson 3 worked check: L = 4 mH, C = 10 uF, R = 24 -> wd = 4000, Td = 1.571 ms, Q = 5/6
    expect(classifyDamping(aSer, w0)).toBe("underdamped");
    const wd = dampedFreqRad(w0, aSer);
    expect(wd).toBeCloseTo(4000, 9);
    expect((2 * Math.PI) / wd).toBeCloseTo(0.0015708, 6);
    expect(seriesQualityFactor(24, 4e-3, 10e-6)).toBeCloseTo(5 / 6, 9);

    // Lesson 4 worked check: parallel R = 25, L = 4 mH, C = 10 uF, vC(0)=10, iL(0)=0.2
    const dtWorked = 1e-9;
    const rkPar = independentRk4ParallelRlc(25, 4e-3, 10e-6, dtWorked, 20, 10, 0.2);
    expect((rkPar.vC - 10) / dtWorked).toBeCloseTo(-60000, -1);
    expect((rkPar.iL - 0.2) / dtWorked).toBeCloseTo(2500, 0);
  });

  it("verifies Lesson 1 and Lesson 2 parameter sets against src/lib/rlc", () => {
    const p1 = getProblem("resonant-frequency-alpha", "series-omega-alpha");
    for (const s of SERIES_OMEGA_SETS) {
      const lH = s.lMh * 1e-3;
      const cF = s.cUf * 1e-6;
      const w0 = naturalFreqRad(lH, cF);
      const alpha = seriesAlpha(s.rOhms, lH);
      expect(evalWithVars(getNumStep(p1, "omega0").expect, s)).toBeCloseTo(w0, 9);
      expect(evalWithVars(getNumStep(p1, "f0").expect, s)).toBeCloseTo(w0 / (2 * Math.PI), 9);
      expect(evalWithVars(getNumStep(p1, "alpha-series").expect, s)).toBeCloseTo(alpha, 9);
      expect(evalWithVars(getNumStep(p1, "zeta").expect, s)).toBeCloseTo(dampingRatio(alpha, w0), 9);
    }

    const p2 = getProblem("resonant-frequency-alpha", "parallel-omega-alpha");
    for (const s of PARALLEL_OMEGA_SETS) {
      const lH = s.lMh * 1e-3;
      const cF = s.cUf * 1e-6;
      const w0 = naturalFreqRad(lH, cF);
      const alpha = parallelAlpha(s.rOhms, cF);
      expect(evalWithVars(getNumStep(p2, "omega0-par").expect, s)).toBeCloseTo(w0, 9);
      expect(evalWithVars(getNumStep(p2, "alpha-par").expect, s)).toBeCloseTo(alpha, 9);
      expect(evalWithVars(getNumStep(p2, "zeta-par").expect, s)).toBeCloseTo(dampingRatio(alpha, w0), 9);
    }

    const p3 = getProblem("over-under-critical", "series-regime-roots");
    for (const s of SERIES_OVER_SETS) {
      const lH = s.lMh * 1e-3;
      const cF = s.cUf * 1e-6;
      const w0 = naturalFreqRad(lH, cF);
      const alpha = seriesAlpha(s.rOhms, lH);
      expect(classifyDamping(alpha, w0)).toBe("overdamped");
      expect(evalWithVars(getNumStep(p3, "rcrit-series").expect, s)).toBeCloseTo(seriesCriticalR(lH, cF), 9);
      const s1 = evalWithVars(getNumStep(p3, "s1-slow").expect, s);
      const s2 = evalWithVars(getNumStep(p3, "s2-fast").expect, s);
      expect(s1 * s1 + 2 * alpha * s1 + w0 * w0).toBeCloseTo(0, 4);
      expect(s2 * s2 + 2 * alpha * s2 + w0 * w0).toBeCloseTo(0, 4);
      expect(s1).toBeGreaterThan(s2);
    }

    const p4 = getProblem("over-under-critical", "parallel-regime-rcrit");
    for (const s of PARALLEL_REGIME_SETS) {
      const lH = s.lMh * 1e-3;
      const cF = s.cUf * 1e-6;
      const w0 = naturalFreqRad(lH, cF);
      const alpha = parallelAlpha(s.rOhms, cF);
      expect(classifyDamping(alpha, w0)).toBe("underdamped");
      expect(evalWithVars(getNumStep(p4, "rcrit-par").expect, s)).toBeCloseTo(parallelCriticalR(lH, cF), 9);
      expect(evalWithVars(getNumStep(p4, "zeta-par").expect, s)).toBeCloseTo(dampingRatio(alpha, w0), 9);
    }
  });

  it("verifies Lesson 3 ringing and Q sets and Lesson 4 initial slopes against RK4", () => {
    const p5 = getProblem("underdamped-ringing", "series-ringing-q");
    for (const s of SERIES_RINGING_SETS) {
      const lH = s.lMh * 1e-3;
      const cF = s.cUf * 1e-6;
      const w0 = naturalFreqRad(lH, cF);
      const alpha = seriesAlpha(s.rOhms, lH);
      const wd = dampedFreqRad(w0, alpha);
      expect(classifyDamping(alpha, w0)).toBe("underdamped");
      expect(evalWithVars(getNumStep(p5, "omega0").expect, s)).toBeCloseTo(w0, 9);
      expect(evalWithVars(getNumStep(p5, "omegad").expect, s)).toBeCloseTo(wd, 9);
      expect(evalWithVars(getNumStep(p5, "td").expect, s)).toBeCloseTo((2 * Math.PI) / wd, 9);
      expect(evalWithVars(getNumStep(p5, "q-series").expect, s)).toBeCloseTo(seriesQualityFactor(s.rOhms, lH, cF), 9);
    }

    const p6 = getProblem("underdamped-ringing", "underdamped-envelope-q");
    for (const s of PARALLEL_RINGING_SETS) {
      const lH = s.lMh * 1e-3;
      const cF = s.cUf * 1e-6;
      const w0 = naturalFreqRad(lH, cF);
      const alpha = parallelAlpha(s.rOhms, cF);
      const wd = dampedFreqRad(w0, alpha);
      expect(classifyDamping(alpha, w0)).toBe("underdamped");
      expect(evalWithVars(getNumStep(p6, "omegad-par").expect, s)).toBeCloseTo(wd, 9);
      expect(evalWithVars(getNumStep(p6, "q-par").expect, s)).toBeCloseTo(w0 / (2 * alpha), 9);
      expect(evalWithVars(getNumStep(p6, "tau-env").expect, s)).toBeCloseTo(1 / alpha, 9);
    }

    const p7 = getProblem("natural-vs-step-rlc", "series-step-initials");
    for (const s of SERIES_INIT_SETS) {
      const lH = s.lMh * 1e-3;
      const cF = s.cUf * 1e-6;
      const dvdt = evalWithVars(getNumStep(p7, "dvc-dt-series").expect, s);
      const didt = evalWithVars(getNumStep(p7, "dil-dt-series").expect, s);
      const dtProbe = 1e-9;
      const sim = independentRk4SeriesRlc(s.vStep, s.rOhms, lH, cF, dtProbe, 20, s.vC0, s.iL0);
      expect((sim.vC - s.vC0) / dtProbe).toBeCloseTo(dvdt, 0);
      expect((sim.iL - s.iL0) / dtProbe).toBeCloseTo(didt, 0);
      const steady = independentRk4SeriesRlc(s.vStep, s.rOhms, lH, cF, 0.05, 4000, s.vC0, s.iL0);
      expect(steady.vC).toBeCloseTo(evalWithVars(getNumStep(p7, "vc-inf-series").expect, s), 3);
      expect(steady.iL).toBeCloseTo(0, 3);
    }

    const p8 = getProblem("natural-vs-step-rlc", "parallel-natural-initials");
    for (const s of PARALLEL_INIT_SETS) {
      const lH = s.lMh * 1e-3;
      const cF = s.cUf * 1e-6;
      const dvdt = evalWithVars(getNumStep(p8, "dvc-dt-par").expect, s);
      const didt = evalWithVars(getNumStep(p8, "dil-dt-par").expect, s);
      const dtProbe = 1e-9;
      const sim = independentRk4ParallelRlc(s.rOhms, lH, cF, dtProbe, 20, s.vC0, s.iL0);
      expect(within((sim.vC - s.vC0) / dtProbe, dvdt, 0.005, 1)).toBe(true);
      expect(within((sim.iL - s.iL0) / dtProbe, didt, 0.005, 1)).toBe(true);
      const steady = independentRk4ParallelRlc(s.rOhms, lH, cF, 0.05, 4000, s.vC0, s.iL0);
      expect(steady.vC).toBeCloseTo(0, 3);
      expect(steady.iL).toBeCloseTo(0, 3);
    }
  });

  it("verifies Boss gate driver tuning and waveform against seriesStepCapVoltage, simulateSeriesRlcRk4, and independent RK4", () => {
    const pTune = getProblem("boss-suspension-rlc", "boss-gate-tuning");
    for (const s of BOSS_TUNING_SETS) {
      const lH = s.lMh * 1e-3;
      const cF = s.cUf * 1e-6;
      const w0 = naturalFreqRad(lH, cF);
      const alpha = seriesAlpha(s.rOhms, lH);
      const wd = dampedFreqRad(w0, alpha);
      expect(classifyDamping(alpha, w0)).toBe("underdamped");
      expect(evalWithVars(getNumStep(pTune, "boss-omega0").expect, s)).toBeCloseTo(w0, 9);
      expect(evalWithVars(getNumStep(pTune, "boss-rcrit").expect, s)).toBeCloseTo(seriesCriticalR(lH, cF), 9);
      expect(evalWithVars(getNumStep(pTune, "boss-alpha").expect, s)).toBeCloseTo(alpha, 9);
      expect(evalWithVars(getNumStep(pTune, "boss-omegad").expect, s)).toBeCloseTo(wd, 9);
    }

    const pWave = getProblem("boss-suspension-rlc", "boss-gate-waveform");
    for (const s of BOSS_WAVEFORM_SETS) {
      const lH = s.lMh * 1e-3;
      const cF = s.cUf * 1e-6;
      const tSec = s.tMs * 1e-3;
      const w0 = naturalFreqRad(lH, cF);
      const alpha = seriesAlpha(s.rOhms, lH);
      const wd = dampedFreqRad(w0, alpha);

      const didt0 = evalWithVars(getNumStep(pWave, "boss-didt0").expect, s);
      expect(didt0).toBeCloseTo(s.vStep / lH, 9);
      expect(evalWithVars(getNumStep(pWave, "boss-omegad-check").expect, s)).toBeCloseTo(wd, 9);

      const expectedVc = evalWithVars(getNumStep(pWave, "boss-vc-t").expect, s);
      expect(expectedVc).toBeCloseTo(seriesStepCapVoltage(s.vStep, s.rOhms, lH, cF, tSec), 9);

      const rk4Local = independentRk4SeriesRlc(s.vStep, s.rOhms, lH, cF, tSec, 1500, 0, 0);
      expect(expectedVc).toBeCloseTo(rk4Local.vC, 6);

      const steps = 400;
      const sim = simulateSeriesRlcRk4(s.vStep, s.rOhms, lH, cF, tSec / steps, steps);
      const last = sim.at(-1)!;
      expect(within(last.vC, expectedVc, 0.005, 1e-5)).toBe(true);
    }
  });
});

describe("chapter 23 play-through, reload, XP voiding, and boss bonus gating", () => {
  it("voids XP on Show me, gates bossBonusFor cleanly, and persists Damping Tuner badge across reload", () => {
    expect(xpForHints(0, true)).toBe(0);
    expect(xpForHints(3, true)).toBe(0);
    expect(bossBonusFor(RLC_BOSS_BONUS, false)).toBe(0);
    expect(bossBonusFor(RLC_BOSS_BONUS, true)).toBe(RLC_BOSS_BONUS);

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
    store.award("rlc-second-order/resonant-frequency-alpha:shown:1", xpForHints(2, true));
    expect(store.get().xp).toBe(0);

    let expected = 0;
    for (const lesson of rlcSecondOrderChapter.lessons) {
      for (const problem of lesson.problems ?? []) {
        const gain = problem.steps.length * 24;
        expected += gain;
        store.award(`${lessonKey("rlc-second-order", lesson.id)}:${problem.id}:1`, gain);
      }
      store.completeLesson(lessonKey("rlc-second-order", lesson.id), lesson.boss ? "rlc-second-order" : undefined);
    }
    const bonus = bossBonusFor(RLC_BOSS_BONUS, true);
    store.award(`${lessonKey("rlc-second-order", "boss-suspension-rlc")}:boss-bonus`, bonus);
    expected += bonus;

    const reloaded = createStore(storage);
    expect(reloaded.get().xp).toBe(expected);
    expect(reloaded.get().badges).toContain("rlc-second-order");
    expect(reloaded.get().lessons).toContain("rlc-second-order/boss-suspension-rlc");
  });

  it(
    "withholds boss bonus in LessonView when every boss step uses Show me",
    { timeout: 15000 },
    async () => {
      const user = userEvent.setup();
      const prevWithBoss = [...CHAPTERS]
        .reverse()
        .find((c) => c.number < rlcSecondOrderChapter.number && c.lessons.some((l) => l.boss));
      if (prevWithBoss) {
        const prevBoss = prevWithBoss.lessons.find((l) => l.boss)!;
        progressStore.completeLesson(lessonKey(prevWithBoss.id, prevBoss.id));
      }
      for (const lesson of rlcSecondOrderChapter.lessons.slice(0, 4)) {
        progressStore.completeLesson(lessonKey("rlc-second-order", lesson.id));
      }
      const startXp = progressStore.get().xp;

      render(
        createElement(
          MemoryRouter,
          { initialEntries: ["/learn/rlc-second-order/boss-suspension-rlc"] },
          createElement(
            Routes,
            null,
            createElement(Route, { path: "/learn/:chapterId/:lessonId", element: createElement(LessonPage) }),
            createElement(Route, { path: "/path", element: createElement("div", null, "Path") }),
          ),
        ),
      );

      for (const problem of rlcSecondOrderChapter.lessons[4]!.problems ?? []) {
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

      await waitFor(() => expect(progressStore.get().lessons).toContain("rlc-second-order/boss-suspension-rlc"));
      expect(progressStore.get().badges).toContain("rlc-second-order");
      expect(progressStore.get().xp).toBe(startXp);
    },
  );

  it(
    "awards step XP plus RLC_BOSS_BONUS and unlocks Damping Tuner when boss steps are solved cleanly in LessonView",
    { timeout: 15000 },
    async () => {
      const user = userEvent.setup();
      const prevWithBoss = [...CHAPTERS]
        .reverse()
        .find((c) => c.number < rlcSecondOrderChapter.number && c.lessons.some((l) => l.boss));
      if (prevWithBoss) {
        const prevBoss = prevWithBoss.lessons.find((l) => l.boss)!;
        progressStore.completeLesson(lessonKey(prevWithBoss.id, prevBoss.id));
      }
      for (const lesson of rlcSecondOrderChapter.lessons.slice(0, 4)) {
        progressStore.completeLesson(lessonKey("rlc-second-order", lesson.id));
      }
      const startXp = progressStore.get().xp;

      render(
        createElement(
          MemoryRouter,
          { initialEntries: ["/learn/rlc-second-order/boss-suspension-rlc"] },
          createElement(
            Routes,
            null,
            createElement(Route, { path: "/learn/:chapterId/:lessonId", element: createElement(LessonPage) }),
            createElement(Route, { path: "/path", element: createElement("div", null, "Path") }),
          ),
        ),
      );

      const bossProblems = rlcSecondOrderChapter.lessons[4]!.problems!;
      const setGroups = [BOSS_TUNING_SETS, BOSS_WAVEFORM_SETS] as const;
      let totalSteps = 0;

      for (let pi = 0; pi < bossProblems.length; pi++) {
        const problem = bossProblems[pi]!;
        const headText = document.querySelector(".practice-head")?.textContent ?? "";
        const activeSet = setGroups[pi]!.find((candidate) =>
          [candidate.vStep, candidate.rOhms, candidate.lMh, candidate.cUf].every((val) =>
            new RegExp(`(?<![\\d.])${escapeRegex(String(val))}(?![\\d.])`).test(headText),
          ),
        )!;
        expect(activeSet).toBeDefined();

        for (const step of problem.steps) {
          totalSteps += 1;
          expect(step.kind).toBe("number");
          const numStep = step as NumStep;
          const expected = evalWithVars(numStep.expect, activeSet);
          const input = screen.getByRole("textbox");
          await user.clear(input);
          await user.type(input, String(expected));
          await user.click(screen.getByRole("button", { name: "Check" }));
        }
      }

      await waitFor(() => expect(progressStore.get().lessons).toContain("rlc-second-order/boss-suspension-rlc"));
      expect(progressStore.get().badges).toContain("rlc-second-order");
      expect(progressStore.get().xp).toBe(startXp + totalSteps * 24 + RLC_BOSS_BONUS);
    },
  );
});

describe("chapter 23 SVG art and art brief compliance", () => {
  it("ships original token-styled SVGs under public/art/chapter-23 and a matching art-briefs/chapter-23.md", () => {
    for (const svg of ALL_ART) {
      expect(svg).toContain('role="img"');
      expect(svg).toContain('aria-label="');
      expect(svg).toContain("var(--accent)");
      expect(svg).toContain("var(--ink)");
      expect(svg).not.toMatch(/#[0-9a-fA-F]{3,8}/);
      expect(svg).not.toMatch(/\brgba?\s*\(/i);
      expect(svg).not.toMatch(/<script/i);
      expect(svg).not.toMatch(/UAH|Calhoun/i);
    }
    for (const hero of HERO_ART) {
      expect(hero).toContain(">23<");
    }

    expect(artBrief).toContain("Damping Tuner");
    expect(artBrief).toContain("chapter-23/");
    expect(artBrief).not.toMatch(/\b(UAH|Calhoun|MIT|Stanford|Harvard|EE\s?\d{3}|MA\s?\d{3}|PH\s?\d{3}|EGR\s?\d{3})\b/i);
    for (const filename of [
      "damping-regimes.svg",
      "characteristic-roots.svg",
      "underdamped-ringing.svg",
      "rlc-step-continuity.svg",
      "boss-gate-driver.svg",
      "badge.svg",
    ]) {
      expect(artBrief).toContain(filename);
    }
  });
});

function getProblem(lessonId: string, problemId: string): Problem {
  const lesson = rlcSecondOrderChapter.lessons.find((item) => item.id === lessonId);
  const found = lesson?.problems?.find((item) => item.id === problemId);
  if (!found) throw new Error(`${lessonId}/${problemId}`);
  return found;
}

function getNumStep(item: Problem, id: string): NumStep {
  const step = item.steps.find((entry) => entry.id === id);
  if (!step || step.kind !== "number") throw new Error(id);
  return step;
}
