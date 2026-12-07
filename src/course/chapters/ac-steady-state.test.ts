// @vitest-environment jsdom
import { createElement } from "react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import {
  acVoltageDivider,
  cAdd,
  capacitorImpedance,
  cDiv,
  cMul,
  cParallel,
  cSub,
  inductorImpedance,
  parallelRlcAdmittance,
  seriesRlcImpedance,
  signedAngleDeg,
  solveAcSeries,
} from "../../lib/ac-analysis";
import { gradeAnswer, toleranceFor, within } from "../../lib/answers";
import { magnitude } from "../../lib/complex";
import { evalWithVars } from "../../lib/expr";
import { fill, formatNum, formatQty } from "../../lib/format";
import { bossBonusFor, createStore, progressStore, xpForHints } from "../../lib/progress";
import { makeRng } from "../../lib/rng";
import { LessonPage } from "../../ui/screens";
import { presentationFor, unitFor } from "../../ui/theme/units";
import { CHAPTERS, isLessonOpen, lessonKey } from "../catalog";
import type { ChoiceStep, NumStep, Problem } from "../types";
import {
  AC_DIVIDER_SETS,
  AC_STEADY_BOSS_BONUS,
  AC_STEADY_FOOTER,
  AC_THEVENIN_SETS,
  acSteadyStateChapter,
  BOSS_CAPACITIVE_SETS,
  BOSS_INDUCTIVE_SETS,
  CAPACITOR_REACTANCE_SETS,
  INDUCTOR_REACTANCE_SETS,
  PARALLEL_ADMITTANCE_SETS,
  PARALLEL_Z_SETS,
  SERIES_RC_SETS,
  SERIES_RLC_SETS,
} from "./ac-steady-state";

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
  "t",
]);

const ALLOWED_UNITS = new Set(["Ω", "Hz", "rad/s", "V", "A", "F", "H", "deg", "S", ""]);
const ALLOWED_TOPOLOGIES = new Set(["series-rc", "series-rl", "series-rlc", "parallel-rlc", "divider"]);

const EXPECTED_SVG_FILES = [
  "impedance-elements.svg",
  "series-phasor.svg",
  "parallel-admittance.svg",
  "ac-thevenin.svg",
  "boss-crossover.svg",
  "badge.svg",
] as const;

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function containsStandaloneNumber(text: string, n: number): boolean {
  const candidates = new Set<string>([formatNum(n)]);
  if (Math.abs(n) >= 0.01 && Math.abs(n) < 10000) {
    candidates.add(n.toFixed(2).replace(/\.?0+$/, ""));
    candidates.add(n.toFixed(1).replace(/\.?0+$/, ""));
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

afterEach(() => cleanup());
beforeEach(() => progressStore.reset());

describe("chapter 20 metadata, placement, and tone", () => {
  it("mounts ac-steady-state after op-amps and before efields with Unit E mapping", () => {
    const ids = CHAPTERS.map((chapter) => chapter.id);
    expect(ids.filter((id) => id === "ac-steady-state")).toEqual(["ac-steady-state"]);
    expect(ids.indexOf("ac-steady-state")).toBeGreaterThan(ids.indexOf("flip-flops-fsm"));
    expect(ids.indexOf("ac-steady-state")).toBeGreaterThan(ids.indexOf("accumulation"));
    expect(ids.indexOf("ac-steady-state")).toBeGreaterThan(ids.indexOf("op-amps"));
    expect(ids.indexOf("ac-steady-state")).toBeLessThan(ids.indexOf("efields"));

    expect(acSteadyStateChapter.id).toBe("ac-steady-state");
    expect(acSteadyStateChapter.number).toBe(20);
    expect(acSteadyStateChapter.title).toBe("Impedance and AC steady-state");
    expect(acSteadyStateChapter.badge).toBe("Phasor Analyst");
    expect(acSteadyStateChapter.art).toBe("ac-net-z");
    expect(acSteadyStateChapter.topics).toEqual([
      "Impedance Z_R, Z_L, Z_C",
      "Series AC & phase",
      "Admittance & parallel AC",
      "AC divider & Thévenin",
    ]);
    expect(unitFor("ac-steady-state")).toBe("E");

    const pres = presentationFor("ac-steady-state");
    expect(pres?.gateSolution).toBe(true);
    expect(pres?.bossBonus).toBe(AC_STEADY_BOSS_BONUS);
    expect(pres?.badgeTitle).toBe("Phasor Analyst");
    expect(pres?.footer).toBe(AC_STEADY_FOOTER);
    expect(AC_STEADY_BOSS_BONUS).toBe(48);
    expect(AC_STEADY_FOOTER).toBe(
      "Voltage Academy is a practice companion to your college coursework, not a replacement for it.",
    );
  });

  it("ships five playable lessons in order, ac-net schematics, >=4 boss steps, and clean copy", () => {
    expect(acSteadyStateChapter.lessons.map((lesson) => lesson.id)).toEqual([
      "impedance-elements",
      "series-rlc-phasor",
      "parallel-admittance",
      "ac-nodal-thevenin",
      "boss-ac-crossover",
    ]);
    expect(acSteadyStateChapter.lessons.map((lesson) => lesson.blocks?.find((b) => b.type === "art")?.art)).toEqual([
      "ac-net-z",
      "ac-net-series",
      "ac-net-parallel",
      "ac-net-thevenin",
      "ac-net-boss",
    ]);
    expect(acSteadyStateChapter.lessons.every((lesson) => lesson.kind === "play")).toBe(true);
    expect(acSteadyStateChapter.lessons.filter((lesson) => lesson.boss)).toHaveLength(1);
    expect(acSteadyStateChapter.lessons.at(-1)?.boss).toBe(true);

    for (const lesson of acSteadyStateChapter.lessons) {
      expect(lesson.problems?.length ?? 0).toBeGreaterThanOrEqual(2);
      expect(lesson.blocks?.some((block) => block.type === "art")).toBe(true);
      for (const problem of lesson.problems ?? []) {
        expect(problem.schematic).toBeDefined();
      }
    }

    const bossLesson = acSteadyStateChapter.lessons.at(-1)!;
    const bossSteps = (bossLesson.problems ?? []).reduce((sum, p) => sum + p.steps.length, 0);
    expect(bossSteps).toBeGreaterThanOrEqual(4);

    const corpus = JSON.stringify({
      chapter: acSteadyStateChapter,
      presentation: presentationFor("ac-steady-state"),
    });
    expect(corpus).toContain(AC_STEADY_FOOTER);
    expect(corpus).not.toMatch(/\b(UAH|Calhoun|MIT|Stanford|Harvard|EE\s?\d{3}|CPE\s?\d{3}|MA\s?\d{3}|PH\s?\d{3})\b/i);
    expect(corpus).not.toMatch(/on this browser|in this browser|leaves this browser|localStorage/i);
    expect(corpus).not.toMatch(/\*\*|`/);
  });

  it("unlocks only after the preceding chapter boss and gates the next chapter behind boss-ac-crossover", () => {
    const ids = CHAPTERS.map((chapter) => chapter.id);
    const chIdx = ids.indexOf("ac-steady-state");
    const first = acSteadyStateChapter.lessons[0]!;
    const prevWithBoss = [...CHAPTERS]
      .slice(0, chIdx)
      .reverse()
      .find((c) => c.lessons.some((l) => l.boss))!;
    const prevBossKey = lessonKey(prevWithBoss.id, prevWithBoss.lessons.find((l) => l.boss)!.id);

    expect(isLessonOpen(acSteadyStateChapter, first, [])).toBe(false);
    expect(isLessonOpen(acSteadyStateChapter, first, [prevBossKey])).toBe(true);

    const nextChapter = CHAPTERS[chIdx + 1];
    if (nextChapter) {
      const nextFirst = nextChapter.lessons[0]!;
      expect(isLessonOpen(nextChapter, nextFirst, [prevBossKey])).toBe(false);
      expect(isLessonOpen(nextChapter, nextFirst, ["ac-steady-state/boss-ac-crossover"])).toBe(true);
    }
  });
});

describe("chapter 20 tutor rules over 40 seeds", () => {
  it("uses safe var names, supported units, valid ac-net specs, 3 non-leaking hints, non-colliding mistakes, and zero $ in hints/mistakes", () => {
    for (const lesson of acSteadyStateChapter.lessons) {
      for (const problem of lesson.problems ?? []) {
        expect(problem.steps.length).toBeGreaterThan(0);

        for (let seed = 1; seed <= 40; seed += 1) {
          const vars = problem.generate(makeRng(seed));
          for (const [key, val] of Object.entries(vars)) {
            expect(RESERVED_VAR_NAMES.has(key.toLowerCase()), `${problem.id} uses reserved var ${key}`).toBe(false);
            expect(Number.isFinite(val), `${problem.id} var ${key} finite`).toBe(true);
          }

          if (problem.schematic) {
            const spec = problem.schematic(vars);
            expect(spec.kind).toBe("ac-net");
            expect(spec.resistors).toEqual([]);
            expect(spec.acNet).toBeDefined();
            if (spec.acNet) {
              expect(ALLOWED_TOPOLOGIES.has(spec.acNet.topology)).toBe(true);
              expect(spec.volts).toBe(spec.acNet.vsPeak);
              expect(spec.acNet.vsPeak).toBeGreaterThan(0);
              expect(spec.acNet.freqHz).toBeGreaterThan(0);
              expect(spec.acNet.rOhms).toBeGreaterThan(0);
              if (spec.acNet.lMh !== undefined) expect(spec.acNet.lMh).toBeGreaterThan(0);
              if (spec.acNet.cUf !== undefined) expect(spec.acNet.cUf).toBeGreaterThan(0);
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
              expect(ALLOWED_UNITS.has(numStep.unit), `unsupported unit ${numStep.unit}`).toBe(true);
              const expected = evalWithVars(numStep.expect, vars);
              const rel = numStep.unit === "deg" ? 0 : 0.015;
              const abs = numStep.unit === "deg" ? 0.6 : toleranceFor(expected, numStep.abs);
              expect(Number.isFinite(expected), `${lesson.id}/${problem.id}/${numStep.id} seed ${seed}`).toBe(true);
              expect(gradeAnswer(String(expected), expected, { unit: numStep.unit, abs }).status).toBe("correct");

              if (numStep.unit) {
                const qty = formatQty(expected, numStep.unit);
                expect(
                  gradeAnswer(qty, expected, { unit: numStep.unit, abs }).status,
                  `${numStep.id} formatted qty "${qty}"`,
                ).toBe("correct");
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
                expect(Number.isFinite(m.value), `${numStep.id} mistake ${m.raw}`).toBe(true);
                expect(
                  within(m.value, expected, rel, abs),
                  `${lesson.id}/${problem.id}/${numStep.id} mistake ${m.raw}=${m.value} collided with ${expected} on seed ${seed}`,
                ).toBe(false);
                if (numStep.unit === "deg") {
                  expect(
                    within(m.value, expected, 0.015, abs),
                    `${lesson.id}/${problem.id}/${numStep.id} deg mistake ${m.raw}=${m.value} too close to ${expected}`,
                  ).toBe(false);
                }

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
                    within(val, expected, 0.015, toleranceFor(expected, numStep.abs)),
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
  });
});

describe("chapter 20 independent AC analysis solver verification", () => {
  it("verifies complex algebra helpers and worked prose examples against src/lib/ac-analysis.ts", () => {
    const a = { re: 3, im: 4 };
    const b = { re: 1, im: -2 };
    expect(cAdd(a, b)).toEqual({ re: 4, im: 2 });
    expect(cSub(a, b)).toEqual({ re: 2, im: 6 });
    expect(cMul(a, b)).toEqual({ re: 11, im: -2 });
    const q = cDiv(a, b);
    expect(q.re).toBeCloseTo(-1, 9);
    expect(q.im).toBeCloseTo(2, 9);
    expect(signedAngleDeg({ re: 0, im: 5 })).toBeCloseTo(90, 9);
    expect(signedAngleDeg({ re: 0, im: -5 })).toBeCloseTo(-90, 9);

    // Lesson 1 worked check: f = 500 Hz, R = 100 Ω, L = 20 mH, C = 5 µF
    const omega1 = 2 * Math.PI * 500;
    const zL1 = inductorImpedance(omega1, 20e-3);
    const zC1 = capacitorImpedance(omega1, 5e-6);
    expect(zL1.re).toBeCloseTo(0, 9);
    expect(zL1.im).toBeCloseTo(62.831853, 5);
    expect(zC1.re).toBeCloseTo(0, 9);
    expect(zC1.im).toBeCloseTo(-63.661977, 5);

    // Lesson 2 worked check: Vs = 20 V, f = 500 Hz, R = 40 Ω, L = 20 mH, C = 10 µF
    const omega2 = 2 * Math.PI * 500;
    const solved2 = solveAcSeries(20, 0, 40, 500, 20e-3, 10e-6);
    expect(inductorImpedance(omega2, 20e-3).im).toBeCloseTo(62.831853, 5);
    expect(-capacitorImpedance(omega2, 10e-6).im).toBeCloseTo(31.830989, 5);
    expect(solved2.zMag).toBeCloseTo(50.6064, 3);
    expect(solved2.zAngleDeg).toBeCloseTo(37.776, 2);
    expect(solved2.iMag).toBeCloseTo(0.395207, 4);
    expect(solved2.vResMag).toBeCloseTo(15.808, 2);
    expect(solved2.vIndMag).toBeCloseTo(24.832, 2);
    expect(solved2.vCapMag).toBeCloseTo(12.58, 2);
    const kvl2 = cAdd(
      cMul(solved2.current, { re: 40, im: 0 }),
      cAdd(cMul(solved2.current, inductorImpedance(omega2, 20e-3)), cMul(solved2.current, capacitorImpedance(omega2, 10e-6))),
    );
    expect(kvl2.re).toBeCloseTo(20, 6);
    expect(kvl2.im).toBeCloseTo(0, 6);

    // Lesson 3 worked check: Vs = 12 V, f = 500 Hz, R = 50 Ω, L = 20 mH, C = 10 µF
    const y3 = parallelRlcAdmittance(50, 2 * Math.PI * 500, 20e-3, 10e-6);
    expect(y3.re).toBeCloseTo(0.02, 9);
    expect(y3.im).toBeCloseTo(0.0155004, 6);
    expect(magnitude(y3)).toBeCloseTo(0.0253035, 5);
    expect(12 * magnitude(y3)).toBeCloseTo(0.30364, 4);
    expect(1 / magnitude(y3)).toBeCloseTo(39.52, 2);

    // Lesson 4 worked check: Vs = 15 V, f = 500 Hz, R = 60 Ω, C = 4 µF
    const zC4 = capacitorImpedance(2 * Math.PI * 500, 4e-6);
    const vTh4 = acVoltageDivider({ re: 15, im: 0 }, { re: 60, im: 0 }, zC4);
    const zTh4 = cParallel({ re: 60, im: 0 }, zC4);
    expect(magnitude(vTh4)).toBeCloseTo(11.978, 2);
    expect(signedAngleDeg(vTh4)).toBeCloseTo(-37.016, 2);
    expect(magnitude(zTh4)).toBeCloseTo(47.911, 2);
    expect(zTh4.re).toBeCloseTo(38.2485, 2);
    expect(signedAngleDeg(zTh4)).toBeCloseTo(-37.016, 2);
    expect(magnitude(cDiv(vTh4, zTh4))).toBeCloseTo(0.25, 9);
  });

  it("verifies Lesson 1 element impedance sets against inductorImpedance and capacitorImpedance", () => {
    const pInd = getProblem("impedance-elements", "inductor-reactance");
    for (const s of INDUCTOR_REACTANCE_SETS) {
      const omega = evalWithVars(getNumStep(pInd, "omega").expect, s);
      const xl = evalWithVars(getNumStep(pInd, "xl").expect, s);
      const zL = inductorImpedance(2 * Math.PI * s.freqHz, s.lMh * 1e-3);
      expect(omega).toBeCloseTo(2 * Math.PI * s.freqHz, 9);
      expect(xl).toBeCloseTo(magnitude(zL), 9);
      expect(zL.re).toBeCloseTo(0, 9);
      expect(signedAngleDeg(zL)).toBeCloseTo(90, 9);
    }

    const pCap = getProblem("impedance-elements", "capacitor-reactance");
    for (const s of CAPACITOR_REACTANCE_SETS) {
      const xc = evalWithVars(getNumStep(pCap, "xc").expect, s);
      const zcAngle = evalWithVars(getNumStep(pCap, "zc-angle").expect, s);
      const icAlone = evalWithVars(getNumStep(pCap, "ic-alone").expect, s);
      const zC = capacitorImpedance(2 * Math.PI * s.freqHz, s.cUf * 1e-6);
      expect(xc).toBeCloseTo(magnitude(zC), 9);
      expect(zcAngle).toBeCloseTo(signedAngleDeg(zC), 9);
      expect(icAlone).toBeCloseTo(magnitude(cDiv({ re: s.vsPeak, im: 0 }, zC)), 9);
    }
  });

  it("verifies Lesson 2 series RC & RLC sets against seriesRlcImpedance, solveAcSeries, and signedAngleDeg", () => {
    const pRc = getProblem("series-rlc-phasor", "series-rc-phasor");
    for (const s of SERIES_RC_SETS) {
      const xc = evalWithVars(getNumStep(pRc, "xc").expect, s);
      const zMag = evalWithVars(getNumStep(pRc, "zmag").expect, s);
      const zDeg = evalWithVars(getNumStep(pRc, "zdeg").expect, s);
      const iMag = evalWithVars(getNumStep(pRc, "imag").expect, s);

      const zC = capacitorImpedance(2 * Math.PI * s.freqHz, s.cUf * 1e-6);
      const zTot = cAdd({ re: s.rOhms, im: 0 }, zC);
      expect(xc).toBeCloseTo(magnitude(zC), 9);
      expect(zMag).toBeCloseTo(magnitude(zTot), 9);
      expect(zDeg).toBeCloseTo(signedAngleDeg(zTot), 9);
      expect(iMag).toBeCloseTo(magnitude(cDiv({ re: s.vsPeak, im: 0 }, zTot)), 9);
    }

    const pRlc = getProblem("series-rlc-phasor", "series-rlc-phasor-loop");
    for (const s of SERIES_RLC_SETS) {
      const omega = 2 * Math.PI * s.freqHz;
      const xNet = evalWithVars(getNumStep(pRlc, "xnet").expect, s);
      const zMag = evalWithVars(getNumStep(pRlc, "zmag").expect, s);
      const iMag = evalWithVars(getNumStep(pRlc, "imag").expect, s);
      const vL = evalWithVars(getNumStep(pRlc, "vl").expect, s);

      const zTot = seriesRlcImpedance(s.rOhms, omega, s.lMh * 1e-3, s.cUf * 1e-6);
      const solved = solveAcSeries(s.vsPeak, 0, s.rOhms, s.freqHz, s.lMh * 1e-3, s.cUf * 1e-6);
      expect(xNet).toBeCloseTo(zTot.im, 9);
      expect(zMag).toBeCloseTo(solved.zMag, 9);
      expect(iMag).toBeCloseTo(solved.iMag, 9);
      expect(vL).toBeCloseTo(solved.vIndMag, 9);
      const kvl = cAdd(
        cMul(solved.current, { re: s.rOhms, im: 0 }),
        cAdd(
          cMul(solved.current, inductorImpedance(omega, s.lMh * 1e-3)),
          cMul(solved.current, capacitorImpedance(omega, s.cUf * 1e-6)),
        ),
      );
      expect(kvl.re).toBeCloseTo(s.vsPeak, 6);
      expect(kvl.im).toBeCloseTo(0, 6);
    }
  });

  it("verifies Lesson 3 parallel admittance sets against parallelRlcAdmittance and cParallel", () => {
    const p1 = getProblem("parallel-admittance", "parallel-rlc-admittance");
    for (const s of PARALLEL_ADMITTANCE_SETS) {
      const omega = 2 * Math.PI * s.freqHz;
      const g = evalWithVars(getNumStep(p1, "g").expect, s);
      const bL = evalWithVars(getNumStep(p1, "bl").expect, s);
      const yMag = evalWithVars(getNumStep(p1, "ymag").expect, s);
      const iTot = evalWithVars(getNumStep(p1, "itot").expect, s);

      const y = parallelRlcAdmittance(s.rOhms, omega, s.lMh * 1e-3, s.cUf * 1e-6);
      const zL = inductorImpedance(omega, s.lMh * 1e-3);
      const yL = cDiv({ re: 1, im: 0 }, zL);
      expect(g).toBeCloseTo(y.re, 9);
      expect(bL).toBeCloseTo(yL.im, 9);
      expect(yMag).toBeCloseTo(magnitude(y), 9);
      expect(iTot).toBeCloseTo(s.vsPeak * magnitude(y), 9);
    }

    const p2 = getProblem("parallel-admittance", "parallel-kcl-check");
    for (const s of PARALLEL_Z_SETS) {
      const omega = 2 * Math.PI * s.freqHz;
      const bC = evalWithVars(getNumStep(p2, "bc").expect, s);
      const zEq = evalWithVars(getNumStep(p2, "zeq").expect, s);
      const iTot = evalWithVars(getNumStep(p2, "itot").expect, s);

      const y = parallelRlcAdmittance(s.rOhms, omega, s.lMh * 1e-3, s.cUf * 1e-6);
      const zR = { re: s.rOhms, im: 0 };
      const zL = inductorImpedance(omega, s.lMh * 1e-3);
      const zC = capacitorImpedance(omega, s.cUf * 1e-6);
      const zPar = cParallel(zR, cParallel(zL, zC));
      const yC = cDiv({ re: 1, im: 0 }, zC);
      expect(bC).toBeCloseTo(yC.im, 9);
      expect(zEq).toBeCloseTo(magnitude(zPar), 9);
      expect(zEq).toBeCloseTo(1 / magnitude(y), 9);
      expect(iTot).toBeCloseTo(s.vsPeak / magnitude(zPar), 9);
    }
  });

  it("verifies Lesson 4 AC voltage divider and Thévenin sets against acVoltageDivider and cParallel", () => {
    const pDiv = getProblem("ac-nodal-thevenin", "ac-divider-vth");
    for (const s of AC_DIVIDER_SETS) {
      const xc = evalWithVars(getNumStep(pDiv, "xc").expect, s);
      const vthMag = evalWithVars(getNumStep(pDiv, "vth-mag").expect, s);
      const vthDeg = evalWithVars(getNumStep(pDiv, "vth-deg").expect, s);

      const zC = capacitorImpedance(2 * Math.PI * s.freqHz, s.cUf * 1e-6);
      const vTh = acVoltageDivider({ re: s.vsPeak, im: 0 }, { re: s.rOhms, im: 0 }, zC);
      expect(xc).toBeCloseTo(magnitude(zC), 9);
      expect(vthMag).toBeCloseTo(magnitude(vTh), 9);
      expect(vthDeg).toBeCloseTo(signedAngleDeg(vTh), 9);
    }

    const pTh = getProblem("ac-nodal-thevenin", "ac-thevenin-equiv");
    for (const s of AC_THEVENIN_SETS) {
      const zthMag = evalWithVars(getNumStep(pTh, "zth-mag").expect, s);
      const zthRe = evalWithVars(getNumStep(pTh, "zth-re").expect, s);
      const zthDeg = evalWithVars(getNumStep(pTh, "zth-deg").expect, s);
      const inMag = evalWithVars(getNumStep(pTh, "in-mag").expect, s);

      const zC = capacitorImpedance(2 * Math.PI * s.freqHz, s.cUf * 1e-6);
      const zTh = cParallel({ re: s.rOhms, im: 0 }, zC);
      const vTh = acVoltageDivider({ re: s.vsPeak, im: 0 }, { re: s.rOhms, im: 0 }, zC);
      expect(zthMag).toBeCloseTo(magnitude(zTh), 9);
      expect(zthRe).toBeCloseTo(zTh.re, 9);
      expect(zthDeg).toBeCloseTo(signedAngleDeg(zTh), 9);
      expect(inMag).toBeCloseTo(magnitude(cDiv(vTh, zTh)), 9);
      expect(inMag).toBeCloseTo(s.vsPeak / s.rOhms, 9);
    }
  });

  it("verifies Boss crossover problems across all parameter sets against solveAcSeries", () => {
    const p1 = getProblem("boss-ac-crossover", "crossover-series-stage");
    for (const s of BOSS_INDUCTIVE_SETS) {
      const omega = 2 * Math.PI * s.freqHz;
      const solved = solveAcSeries(s.vsPeak, 0, s.rOhms, s.freqHz, s.lMh * 1e-3, s.cUf * 1e-6);
      expect(evalWithVars(getNumStep(p1, "xl").expect, s)).toBeCloseTo(magnitude(inductorImpedance(omega, s.lMh * 1e-3)), 9);
      expect(evalWithVars(getNumStep(p1, "xc").expect, s)).toBeCloseTo(magnitude(capacitorImpedance(omega, s.cUf * 1e-6)), 9);
      expect(evalWithVars(getNumStep(p1, "zmag").expect, s)).toBeCloseTo(solved.zMag, 9);
      expect(evalWithVars(getNumStep(p1, "zdeg").expect, s)).toBeCloseTo(solved.zAngleDeg, 9);
      expect(evalWithVars(getNumStep(p1, "imag").expect, s)).toBeCloseTo(solved.iMag, 9);
      expect(evalWithVars(getNumStep(p1, "vc").expect, s)).toBeCloseTo(solved.vCapMag, 9);
      expect(solved.zAngleDeg).toBeGreaterThan(0);
    }

    const p2 = getProblem("boss-ac-crossover", "crossover-capacitive-stage");
    for (const s of BOSS_CAPACITIVE_SETS) {
      const solved = solveAcSeries(s.vsPeak, 0, s.rOhms, s.freqHz, s.lMh * 1e-3, s.cUf * 1e-6);
      expect(evalWithVars(getNumStep(p2, "zmag").expect, s)).toBeCloseTo(solved.zMag, 9);
      expect(evalWithVars(getNumStep(p2, "zdeg").expect, s)).toBeCloseTo(solved.zAngleDeg, 9);
      expect(evalWithVars(getNumStep(p2, "vc").expect, s)).toBeCloseTo(solved.vCapMag, 9);
      expect(solved.zAngleDeg).toBeLessThan(0);
      expect(solved.iPhaseDeg).toBeGreaterThan(0);
    }
  });
});

describe("chapter 20 play-through, XP voiding, and boss bonus", () => {
  it("voids XP on Show me, gates bossBonusFor cleanly, and persists Phasor Analyst badge across reload", () => {
    expect(xpForHints(0, true)).toBe(0);
    expect(bossBonusFor(AC_STEADY_BOSS_BONUS, false)).toBe(0);
    expect(bossBonusFor(AC_STEADY_BOSS_BONUS, true)).toBe(AC_STEADY_BOSS_BONUS);

    const storage = memory();
    const store = createStore(storage);
    store.noteReveal();
    store.award("ac-steady-state/impedance-elements:shown:1", xpForHints(2, true));
    expect(store.get().xp).toBe(0);

    let expected = 0;
    for (const lesson of acSteadyStateChapter.lessons) {
      for (const problem of lesson.problems ?? []) {
        const gain = problem.steps.length * 24;
        expected += gain;
        store.award(`${lessonKey("ac-steady-state", lesson.id)}:${problem.id}:1`, gain);
      }
      store.completeLesson(lessonKey("ac-steady-state", lesson.id), lesson.boss ? "ac-steady-state" : undefined);
    }
    const bonus = bossBonusFor(AC_STEADY_BOSS_BONUS, true);
    store.award(`${lessonKey("ac-steady-state", "boss-ac-crossover")}:boss-bonus`, bonus);
    expected += bonus;

    const reloaded = createStore(storage);
    expect(reloaded.get().xp).toBe(expected);
    expect(reloaded.get().badges).toContain("ac-steady-state");
    expect(reloaded.get().lessons).toContain("ac-steady-state/boss-ac-crossover");
  });

  it("withholds boss bonus in LessonView when every boss step uses Show me", async () => {
    const user = userEvent.setup();
    const chIdx = CHAPTERS.findIndex((c) => c.id === "ac-steady-state");
    const prevWithBoss = [...CHAPTERS]
      .slice(0, chIdx)
      .reverse()
      .find((c) => c.lessons.some((l) => l.boss));
    if (prevWithBoss) {
      const prevBoss = prevWithBoss.lessons.find((l) => l.boss)!;
      progressStore.completeLesson(lessonKey(prevWithBoss.id, prevBoss.id));
    }
    for (const lesson of acSteadyStateChapter.lessons.slice(0, 4)) {
      progressStore.completeLesson(lessonKey("ac-steady-state", lesson.id));
    }
    const startXp = progressStore.get().xp;

    render(
      createElement(
        MemoryRouter,
        { initialEntries: ["/learn/ac-steady-state/boss-ac-crossover"] },
        createElement(
          Routes,
          null,
          createElement(Route, { path: "/learn/:chapterId/:lessonId", element: createElement(LessonPage) }),
          createElement(Route, { path: "/path", element: createElement("div", null, "Path") }),
        ),
      ),
    );

    for (const problem of acSteadyStateChapter.lessons[4]!.problems ?? []) {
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

    await waitFor(() => expect(progressStore.get().lessons).toContain("ac-steady-state/boss-ac-crossover"));
    expect(progressStore.get().badges).toContain("ac-steady-state");
    expect(progressStore.get().xp).toBe(startXp);
  });
});

describe("chapter 20 SVG art and art brief compliance", () => {
  it("ships original token-styled SVGs under public/art/chapter-20 and a matching art-briefs/chapter-20.md", async () => {
    const fsId = "node:fs";
    const pathId = "node:path";
    const { readdirSync, readFileSync } = (await import(/* @vite-ignore */ fsId)) as {
      readdirSync: (dir: string) => string[];
      readFileSync: (file: string, encoding: string) => string;
    };
    const { join } = (await import(/* @vite-ignore */ pathId)) as {
      join: (...parts: string[]) => string;
    };

    const svgFiles = readdirSync("public/art/chapter-20")
      .filter((f) => f.endsWith(".svg"))
      .sort();
    for (const expectedFile of EXPECTED_SVG_FILES) {
      expect(svgFiles).toContain(expectedFile);
    }

    const heroFiles = svgFiles.filter((f) => f !== "badge.svg");
    expect(heroFiles.length).toBeGreaterThanOrEqual(5);

    for (const file of svgFiles) {
      const svg = readFileSync(join("public/art/chapter-20", file), "utf8");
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
      const svg = readFileSync(join("public/art/chapter-20", file), "utf8");
      expect(svg, `${file} chapter chip`).toContain(">20<");
    }

    const brief = readFileSync("art-briefs/chapter-20.md", "utf8");
    expect(brief).toContain("Phasor Analyst");
    expect(brief).toContain("chapter-20/");
    expect(brief).not.toMatch(/\b(UAH|Calhoun|EE\s?\d{3}|MA\s?\d{3}|PH\s?\d{3})\b/i);
    for (const file of EXPECTED_SVG_FILES) {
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
  const lesson = acSteadyStateChapter.lessons.find((item) => item.id === lessonId);
  const found = lesson?.problems?.find((item) => item.id === problemId);
  if (!found) throw new Error(`${lessonId}/${problemId}`);
  return found;
}

function getNumStep(item: Problem, id: string): NumStep {
  const step = item.steps.find((entry) => entry.id === id);
  if (!step || step.kind !== "number") throw new Error(id);
  return step;
}
