import { describe, expect, it } from "vitest";
import badgeSvg from "../../../public/art/chapter-10/badge.svg?raw";
import bossImpedanceSvg from "../../../public/art/chapter-10/boss-impedance.svg?raw";
import impedancePartsSvg from "../../../public/art/chapter-10/impedance-parts.svg?raw";
import phasorArrowSvg from "../../../public/art/chapter-10/phasor-arrow.svg?raw";
import seriesRcAcSvg from "../../../public/art/chapter-10/series-rc-ac.svg?raw";
import { gradeAnswer, within } from "../../lib/answers";
import { argument, complex, fromPolar, magnitude, nthRoots, power, type Complex } from "../../lib/complex";
import { evalWithVars } from "../../lib/expr";
import { fill, formatNum, formatQty } from "../../lib/format";
import { createStore, xpForHints } from "../../lib/progress";
import { makeRng } from "../../lib/rng";
import { presentationFor, unitFor } from "../../ui/theme/units";
import { CHAPTERS, isLessonOpen, lessonKey } from "../catalog";
import type { ChoiceStep, NumStep, Problem } from "../types";
import {
  BOSS_SERIES_RC_SETS,
  BOSS_SERIES_RL_SETS,
  CAP_REACTANCE_SETS,
  CARDIOID_AMPS,
  DEMOIVRE_POWER_SETS,
  DEMOIVRE_ROOT_SETS,
  FREQ_SCALING_SETS,
  IND_REACTANCE_SETS,
  PHASORS_BOSS_BONUS,
  PHASORS_FOOTER,
  phasorsChapter,
  POLAR_Q34_SETS,
  QUAD2_RECT_SETS,
  ROSE_SETS,
  SERIES_RC_TRIANGLE_SETS,
  SERIES_RC_VOLTAGE_SETS,
} from "./phasors";

const ART = [phasorArrowSvg, impedancePartsSvg, seriesRcAcSvg, bossImpedanceSvg, badgeSvg];
const RAD = Math.PI / 180;
const DEG = 180 / Math.PI;

/** Complex division a / b using rectangular complex arithmetic. */
function cdiv(a: Complex, b: Complex): Complex {
  const denom = b.re * b.re + b.im * b.im;
  return complex((a.re * b.re + a.im * b.im) / denom, (a.im * b.re - a.re * b.im) / denom);
}

/** Complex multiplication a * b. */
function cmul(a: Complex, b: Complex): Complex {
  return complex(a.re * b.re - a.im * b.im, a.re * b.im + a.im * b.re);
}

/** Signed angle in (-180°, 180°] from complex argument in [0, 2π). */
function signedDeg(z: Complex): number {
  const deg = argument(z) * DEG;
  return deg > 180 ? deg - 360 : deg;
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function containsStandaloneNumber(text: string, n: number): boolean {
  const formatted = formatNum(n);
  const re = new RegExp(`(?<![A-Za-z0-9.])${escapeRegex(formatted)}(?![A-Za-z0-9.])`);
  return re.test(text);
}

describe("chapter 10 content", () => {
  it("replaces the chapter 10 stub while preserving metadata and unit E mapping", () => {
    const ids = CHAPTERS.map((chapter) => chapter.id);
    expect(ids.filter((id) => id === "phasors")).toEqual(["phasors"]);
    expect(ids.indexOf("phasors")).toBe(ids.indexOf("ac") + 1);
    expect(phasorsChapter.number).toBe(10);
    expect(phasorsChapter.art).toBe("phasor");
    expect(phasorsChapter.title).toBe("Phasors and impedance");
    expect(phasorsChapter.blurb).toBe(
      "Complex numbers, used as arrows. Rectangular, polar, De Moivre, then what a capacitor does to a sine.",
    );
    expect(phasorsChapter.college).toBe("Precalculus or college algebra: complex numbers. AC circuits: impedance.");
    expect(phasorsChapter.topics).toEqual(["Rectangular and polar form", "Euler and De Moivre", "Impedance", "Series AC"]);
    expect(phasorsChapter.badge).toBe("Phasor Pilot");
    expect(unitFor("phasors")).toBe("E");
    expect(presentationFor("phasors")?.gateSolution).toBe(false);
    expect(presentationFor("phasors")?.bossBonus).toBe(PHASORS_BOSS_BONUS);
  });

  it("ships six playable lessons in order, preserves earlyAccess tools, and gates lessons 4–6 cleanly", () => {
    expect(phasorsChapter.lessons.map((lesson) => lesson.id)).toEqual([
      "convert",
      "demoivre",
      "curves",
      "impedance",
      "series-rc-ac",
      "boss-series-impedance",
    ]);
    expect(phasorsChapter.lessons.every((lesson) => lesson.kind === "play")).toBe(true);
    expect(phasorsChapter.lessons[0]?.earlyAccess).toBe(true);
    expect(phasorsChapter.lessons[0]?.tool).toBe("convert");
    expect(phasorsChapter.lessons[1]?.earlyAccess).toBe(true);
    expect(phasorsChapter.lessons[1]?.tool).toBe("demoivre");
    expect(phasorsChapter.lessons[2]?.earlyAccess).toBe(true);
    expect(phasorsChapter.lessons[2]?.tool).toBe("graph");
    expect(phasorsChapter.lessons.at(-1)?.boss).toBe(true);

    // Early access lessons stay open from the start; lesson 4 requires Ch 7 boss + lessons 1–3.
    expect(isLessonOpen(phasorsChapter, phasorsChapter.lessons[0]!, [])).toBe(true);
    expect(isLessonOpen(phasorsChapter, phasorsChapter.lessons[1]!, [])).toBe(true);
    expect(isLessonOpen(phasorsChapter, phasorsChapter.lessons[2]!, [])).toBe(true);
    expect(isLessonOpen(phasorsChapter, phasorsChapter.lessons[3]!, [])).toBe(false);
    expect(
      isLessonOpen(phasorsChapter, phasorsChapter.lessons[3]!, [
        "equivalents/boss-black-box",
        "phasors/convert",
        "phasors/demoivre",
        "phasors/curves",
      ]),
    ).toBe(true);

    const blob = JSON.stringify(phasorsChapter);
    expect(blob).toContain(PHASORS_FOOTER);
    expect(blob).not.toMatch(/UAH|Calhoun|EE\s?\d|MA\s?\d|PH\s?\d/);
    for (const lesson of phasorsChapter.lessons) {
      expect(lesson.problems?.length).toBeGreaterThanOrEqual(2);
      expect(lesson.problems?.length).toBeLessThanOrEqual(3);
    }
  });

  it("gives every step 3 hints, a solution, valid choices or expect + at least 2 mistakes", () => {
    for (const lesson of phasorsChapter.lessons) {
      for (const problem of lesson.problems ?? []) {
        expect(problem.steps.length).toBeGreaterThan(0);
        for (const step of problem.steps) {
          expect(step.hints).toHaveLength(3);
          for (const hint of step.hints) expect(hint.trim().length).toBeGreaterThan(10);
          expect(step.solution.trim().length).toBeGreaterThan(10);
          if (step.kind === "number") {
            expect(step.expect.trim().length).toBeGreaterThan(0);
            expect(step.mistakes?.length ?? 0).toBeGreaterThanOrEqual(2);
            for (const mistake of step.mistakes ?? []) {
              expect(mistake.message.trim().length).toBeGreaterThan(10);
            }
          } else {
            expect(step.choices.length).toBeGreaterThanOrEqual(3);
            expect(step.choices.some((c) => c.id === step.correct)).toBe(true);
            for (const c of step.choices) {
              if (c.id === step.correct) continue;
              expect((step.wrong[c.id] ?? "").trim().length).toBeGreaterThan(10);
            }
          }
        }
      }
    }
  });

  it("is solvable over 40 seeds, mistakes never collide with the answer, and hints never leak answers", () => {
    for (const lesson of phasorsChapter.lessons) {
      for (const problem of lesson.problems ?? []) {
        for (let seed = 1; seed <= 40; seed += 1) {
          const vars = problem.generate(makeRng(seed));
          for (const value of Object.values(vars)) expect(Number.isFinite(value)).toBe(true);

          for (const step of problem.steps) {
            if (step.kind === "number") {
              const expected = evalWithVars(step.expect, vars);
              expect(Number.isFinite(expected), `${lesson.id}/${problem.id}/${step.id} seed ${seed}`).toBe(true);
              const graded = gradeAnswer(String(expected), expected, { unit: step.unit });
              expect(graded.status, `${lesson.id}/${problem.id}/${step.id} seed ${seed}`).toBe("correct");

              const rel = step.unit === "deg" ? 0 : 0.015;
              const abs = step.unit === "deg" ? 0.6 : 1e-9;

              for (const mistake of step.mistakes ?? []) {
                const wrong = evalWithVars(mistake.value, vars);
                expect(Number.isFinite(wrong), `${lesson.id}/${step.id}/${mistake.value}`).toBe(true);
                expect(
                  within(wrong, expected, rel, abs),
                  `${lesson.id}/${problem.id}/${step.id} mistake ${mistake.value} (${wrong}) matched ${expected} on seed ${seed}`,
                ).toBe(false);
                const miss = gradeAnswer(String(wrong), expected, { unit: step.unit }, [
                  { value: wrong, message: fill(mistake.message, vars) },
                ]);
                expect(miss.status, `${lesson.id}/${step.id}/${mistake.value}`).toBe("wrong");
                if (miss.status === "wrong") expect(miss.message).toBe(fill(mistake.message, vars));
              }

              const hint3 = fill(step.hints[2], vars);
              expect(hint3, `${lesson.id}/${problem.id}/${step.id} hint3 leaked raw expect`).not.toContain(step.expect);
              for (const [idx, rawHint] of step.hints.entries()) {
                const filled = fill(rawHint, vars);
                const givens = Object.values(vars);
                const expectedIsGiven = givens.some((g) => within(g, expected, 0.015, 1e-9));
                if (!expectedIsGiven) {
                  expect(
                    containsStandaloneNumber(filled, expected),
                    `${lesson.id}/${problem.id}/${step.id} seed ${seed}: hint${idx + 1} "${filled}" contained answer ${formatNum(expected)}`,
                  ).toBe(false);
                }
                if (step.unit) {
                  expect(
                    filled.includes(formatQty(expected, step.unit)),
                    `${lesson.id}/${problem.id}/${step.id} seed ${seed}: hint${idx + 1} "${filled}" contained formatted qty ${formatQty(expected, step.unit)}`,
                  ).toBe(false);
                }
              }
            } else {
              const correctChoice = step.choices.find((c) => c.id === step.correct)!;
              const labelLower = correctChoice.label.toLowerCase();
              for (const [idx, rawHint] of step.hints.entries()) {
                const filled = fill(rawHint, vars).toLowerCase();
                expect(
                  filled.includes(labelLower),
                  `${lesson.id}/${problem.id}/${step.id} hint${idx + 1} repeated correct choice "${correctChoice.label}"`,
                ).toBe(false);
              }
            }
          }
        }
      }
    }
  });
});

describe("chapter 10 agrees with independent complex-number physics (src/lib/complex.ts)", () => {
  it("verifies rectangular/polar conversions and negative-r equivalence", () => {
    const p1 = getProblem("convert", "to-polar");
    for (const s of QUAD2_RECT_SETS) {
      const z = complex(s.x, s.y);
      expect(evalWithVars(getNumStep(p1, "r").expect, s)).toBeCloseTo(magnitude(z), 9);
      expect(evalWithVars(getNumStep(p1, "deg").expect, s)).toBeCloseTo(argument(z) * DEG, 9);
    }

    const p2 = getProblem("convert", "polar-to-rect-neg-r");
    for (const s of POLAR_Q34_SETS) {
      const z = fromPolar(s.r, s.deg * RAD);
      expect(evalWithVars(getNumStep(p2, "x").expect, s)).toBeCloseTo(z.re, 9);
      expect(evalWithVars(getNumStep(p2, "y").expect, s)).toBeCloseTo(z.im, 9);
      const negDeg = evalWithVars(getNumStep(p2, "neg-deg").expect, s);
      const alt = fromPolar(-s.r, negDeg * RAD);
      expect(alt.re).toBeCloseTo(z.re, 9);
      expect(alt.im).toBeCloseTo(z.im, 9);
    }
  });

  it("verifies De Moivre powers and n-th roots against complex.ts", () => {
    const pPow = getProblem("demoivre", "demoivre-power");
    for (const s of DEMOIVRE_POWER_SETS) {
      const z = fromPolar(s.r, s.deg * RAD);
      const zn = power(z, s.n);
      expect(evalWithVars(getNumStep(pPow, "mag").expect, s)).toBeCloseTo(magnitude(zn), 9);
      expect(evalWithVars(getNumStep(pPow, "ang").expect, s)).toBeCloseTo(argument(zn) * DEG, 9);
      expect(evalWithVars(getNumStep(pPow, "re").expect, s)).toBeCloseTo(zn.re, 9);
    }

    const pRoots = getProblem("demoivre", "demoivre-roots");
    for (const s of DEMOIVRE_ROOT_SETS) {
      const z = fromPolar(s.r, s.deg * RAD);
      const roots = nthRoots(z, s.n);
      expect(roots).toHaveLength(s.n);
      expect(evalWithVars(getNumStep(pRoots, "root-r").expect, s)).toBeCloseTo(roots[0]!.r, 9);
      const spacing = ((roots[1]!.theta - roots[0]!.theta) * DEG + 360) % 360;
      expect(evalWithVars(getNumStep(pRoots, "spacing").expect, s)).toBeCloseTo(spacing, 9);
    }
  });

  it("verifies polar curves cardioid and rose zero angles", () => {
    const pCard = getProblem("curves", "cardioid");
    for (const amp of CARDIOID_AMPS) {
      expect(evalWithVars(getNumStep(pCard, "r180").expect, { amp })).toBeCloseTo(amp * (1 - Math.cos(Math.PI)), 9);
      expect(evalWithVars(getNumStep(pCard, "r60").expect, { amp })).toBeCloseTo(amp * (1 - Math.cos(Math.PI / 3)), 9);
    }

    const pRose = getProblem("curves", "rose-petals");
    for (const s of ROSE_SETS) {
      const zeroDeg = evalWithVars(getNumStep(pRose, "first-zero").expect, s);
      expect(Math.cos(s.k * zeroDeg * RAD)).toBeCloseTo(0, 9);
    }
  });

  it("verifies impedance reactances, angles, and frequency scaling", () => {
    const pCap = getProblem("impedance", "cap-reactance");
    for (const s of CAP_REACTANCE_SETS) {
      const omega = 2 * Math.PI * s.f;
      const zc = cdiv(complex(1, 0), complex(0, omega * s.CuF * 1e-6));
      expect(evalWithVars(getNumStep(pCap, "omega").expect, s)).toBeCloseTo(omega, 9);
      expect(evalWithVars(getNumStep(pCap, "xc").expect, s)).toBeCloseTo(magnitude(zc), 9);
      expect(evalWithVars(getNumStep(pCap, "zc-angle").expect, s)).toBeCloseTo(signedDeg(zc), 9);
    }

    const pInd = getProblem("impedance", "ind-reactance");
    for (const s of IND_REACTANCE_SETS) {
      const omega = 2 * Math.PI * s.f;
      const zl = complex(0, omega * s.LmH * 1e-3);
      expect(evalWithVars(getNumStep(pInd, "xl").expect, s)).toBeCloseTo(magnitude(zl), 9);
      expect(signedDeg(zl)).toBeCloseTo(90, 9);
    }

    const pFreq = getProblem("impedance", "freq-scaling");
    for (const s of FREQ_SCALING_SETS) {
      expect(evalWithVars(getNumStep(pFreq, "xc-new").expect, s)).toBeCloseTo(s.Xc0 / 2, 9);
    }
  });

  it("verifies series RC AC impedance, current phasor, and orthogonal voltage drops", () => {
    const pTri = getProblem("series-rc-ac", "rc-impedance-triangle");
    for (const s of SERIES_RC_TRIANGLE_SETS) {
      const z = complex(s.R, -s.Xc);
      const vs = complex(s.Vs, 0);
      const iPhasor = cdiv(vs, z);
      expect(evalWithVars(getNumStep(pTri, "zmag").expect, s)).toBeCloseTo(magnitude(z), 9);
      expect(evalWithVars(getNumStep(pTri, "zang").expect, s)).toBeCloseTo(signedDeg(z), 9);
      expect(evalWithVars(getNumStep(pTri, "imag").expect, s)).toBeCloseTo(magnitude(iPhasor), 9);
      expect(evalWithVars(getNumStep(pTri, "iphase").expect, s)).toBeCloseTo(signedDeg(iPhasor), 9);
    }

    const pVolt = getProblem("series-rc-ac", "rc-voltage-pythagoras");
    for (const s of SERIES_RC_VOLTAGE_SETS) {
      const zR = complex(s.R, 0);
      const zC = complex(0, -s.Xc);
      const z = complex(s.R, -s.Xc);
      const vs = complex(s.Vs, 0);
      const iPhasor = cdiv(vs, z);
      const vR = cmul(iPhasor, zR);
      const vC = cmul(iPhasor, zC);
      const vrExpect = evalWithVars(getNumStep(pVolt, "vr").expect, s);
      const vcExpect = evalWithVars(getNumStep(pVolt, "vc").expect, s);

      expect(vrExpect).toBeCloseTo(magnitude(vR), 9);
      expect(vcExpect).toBeCloseTo(magnitude(vC), 9);
      // Orthogonal KVL: vector sum equals Vs, Pythagoras holds, and scalar sum exceeds Vs
      expect(vR.re + vC.re).toBeCloseTo(vs.re, 9);
      expect(vR.im + vC.im).toBeCloseTo(vs.im, 9);
      expect(Math.hypot(vrExpect, vcExpect)).toBeCloseTo(s.Vs, 9);
      expect(vrExpect + vcExpect).toBeGreaterThan(s.Vs);
    }
  });

  it("verifies both boss problems (series RC and series RL) against full complex phasor math", () => {
    const pRc = getProblem("boss-series-impedance", "boss-series-rc");
    for (const s of BOSS_SERIES_RC_SETS) {
      const omega = 2 * Math.PI * s.f;
      const zR = complex(s.R, 0);
      const zC = cdiv(complex(1, 0), complex(0, omega * s.CuF * 1e-6));
      const z = complex(zR.re + zC.re, zR.im + zC.im);
      const vs = complex(s.Vs, 0);
      const iPhasor = cdiv(vs, z);
      const vR = cmul(iPhasor, zR);
      const vC = cmul(iPhasor, zC);

      expect(evalWithVars(getNumStep(pRc, "xc").expect, s)).toBeCloseTo(magnitude(zC), 9);
      expect(evalWithVars(getNumStep(pRc, "zmag").expect, s)).toBeCloseTo(magnitude(z), 9);
      expect(evalWithVars(getNumStep(pRc, "imag").expect, s)).toBeCloseTo(magnitude(iPhasor), 9);
      expect(evalWithVars(getNumStep(pRc, "iphase").expect, s)).toBeCloseTo(signedDeg(iPhasor), 9);
      expect(evalWithVars(getNumStep(pRc, "vc").expect, s)).toBeCloseTo(magnitude(vC), 9);
      expect(Math.hypot(magnitude(vR), magnitude(vC))).toBeCloseTo(s.Vs, 9);
      expect(signedDeg(iPhasor)).toBeGreaterThan(0);
    }

    const pRl = getProblem("boss-series-impedance", "boss-series-rl");
    for (const s of BOSS_SERIES_RL_SETS) {
      const omega = 2 * Math.PI * s.f;
      const zR = complex(s.R, 0);
      const zL = complex(0, omega * s.LmH * 1e-3);
      const z = complex(zR.re + zL.re, zR.im + zL.im);
      const vs = complex(s.Vs, 0);
      const iPhasor = cdiv(vs, z);
      const vR = cmul(iPhasor, zR);
      const vL = cmul(iPhasor, zL);

      expect(evalWithVars(getNumStep(pRl, "xl").expect, s)).toBeCloseTo(magnitude(zL), 9);
      expect(evalWithVars(getNumStep(pRl, "zmag").expect, s)).toBeCloseTo(magnitude(z), 9);
      expect(evalWithVars(getNumStep(pRl, "iphase").expect, s)).toBeCloseTo(signedDeg(iPhasor), 9);
      expect(evalWithVars(getNumStep(pRl, "vr").expect, s)).toBeCloseTo(magnitude(vR), 9);
      expect(Math.hypot(magnitude(vR), magnitude(vL))).toBeCloseTo(s.Vs, 9);
      expect(signedDeg(iPhasor)).toBeLessThan(0);
    }
  });
});

describe("chapter 10 play-through", () => {
  it("voids XP when the solution is shown and persists badge + boss bonus", () => {
    expect(xpForHints(0, true)).toBe(0);
    const storage = memory();
    const store = createStore(storage);
    store.noteReveal();
    store.award("phasors/impedance:shown:1", xpForHints(2, true));
    expect(store.get().xp).toBe(0);

    let expected = 0;
    for (const lesson of phasorsChapter.lessons) {
      for (const problem of lesson.problems ?? []) {
        const gain = problem.steps.length * 24;
        expected += gain;
        store.award(`${lessonKey(phasorsChapter.id, lesson.id)}:${problem.id}:1`, gain);
      }
      store.completeLesson(
        lessonKey(phasorsChapter.id, lesson.id),
        lesson.boss ? phasorsChapter.id : undefined,
      );
    }
    store.award(`${lessonKey(phasorsChapter.id, "boss-series-impedance")}:boss-bonus`, PHASORS_BOSS_BONUS);
    expected += PHASORS_BOSS_BONUS;
    const reloaded = createStore(storage);
    expect(reloaded.get().xp).toBe(expected);
    expect(reloaded.get().badges).toContain("phasors");
    expect(reloaded.get().lessons).toContain("phasors/boss-series-impedance");
  });
});

describe("chapter 10 art slots", () => {
  it("ships original token-styled svg with role=img and aria-label for every scene and the badge", () => {
    for (const svg of ART) {
      expect(svg).toContain('role="img"');
      expect(svg).toContain('aria-label="');
      expect(svg).toContain("var(--accent)");
      expect(svg).toContain("var(--ink)");
      expect(svg).not.toMatch(/#[0-9a-fA-F]{3,8}/);
      expect(svg).not.toMatch(/rgba?\s*\(/i);
      expect(svg.replace('xmlns="http://www.w3.org/2000/svg"', "")).not.toMatch(/https?:\/\//i);
      expect(svg).not.toMatch(/<script/i);
      expect(svg).not.toMatch(/UAH|Calhoun/);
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
  const lesson = phasorsChapter.lessons.find((item) => item.id === lessonId);
  const found = lesson?.problems?.find((item) => item.id === problemId);
  if (!found) throw new Error(`${lessonId}/${problemId}`);
  return found;
}

function getNumStep(item: Problem, id: string): NumStep {
  const step = item.steps.find((entry) => entry.id === id);
  if (!step || step.kind !== "number") throw new Error(id);
  return step;
}

export type _ChoiceCheck = ChoiceStep;
