import { describe, expect, it } from "vitest";
import badgeSvg from "../../../public/art/chapter-09/badge.svg?raw";
import peakRmsSvg from "../../../public/art/chapter-09/peak-rms.svg?raw";
import phaseShiftSvg from "../../../public/art/chapter-09/phase-shift.svg?raw";
import scopeReadSvg from "../../../public/art/chapter-09/scope-read.svg?raw";
import unitSineSvg from "../../../public/art/chapter-09/unit-sine.svg?raw";
import { gradeAnswer, within } from "../../lib/answers";
import { evalWithVars } from "../../lib/expr";
import { fill, formatNum, formatQty } from "../../lib/format";
import { createStore, xpForHints } from "../../lib/progress";
import { makeRng } from "../../lib/rng";
import { presentationFor, unitFor } from "../../ui/theme/units";
import { CHAPTERS, lessonKey } from "../catalog";
import type { NumStep, Problem } from "../types";
import {
  AC_BOSS_BONUS,
  AC_FOOTER,
  acChapter,
  BOSS_LAG_SETS,
  BOSS_LEAD_SETS,
  PHASE_FROM_TIME_SETS,
  PHASE_LAG_SETS,
  RMS_BACKWARD_SETS,
  VPP_POWER_SETS,
} from "./ac";

const ART = [unitSineSvg, phaseShiftSvg, peakRmsSvg, scopeReadSvg, badgeSvg];

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function containsStandaloneNumber(text: string, n: number): boolean {
  const formatted = formatNum(n);
  const re = new RegExp(`(?<![A-Za-z0-9.])${escapeRegex(formatted)}(?![A-Za-z0-9.])`);
  return re.test(text);
}

/** Independently integrate one full cycle of v(t) = A sin(2π t/T + φ) using midpoint samples. */
function sampleCycle(amp: number, phaseDeg: number, R = 1, steps = 4096) {
  const phi = (phaseDeg * Math.PI) / 180;
  let sumV = 0;
  let sumV2 = 0;
  let maxV = -Infinity;
  let minV = Infinity;
  for (let i = 0; i < steps; i++) {
    const theta = ((i + 0.5) / steps) * 2 * Math.PI;
    const v = amp * Math.sin(theta + phi);
    sumV += v;
    sumV2 += v * v;
    if (v > maxV) maxV = v;
    if (v < minV) minV = v;
  }
  const vAvg = sumV / steps;
  const vRms = Math.sqrt(sumV2 / steps);
  const pAvg = sumV2 / steps / R;
  return { vAvg, vRms, pAvg, vpp: maxV - minV };
}

describe("chapter 9 content", () => {
  it("replaces the chapter 9 outline while preserving metadata and unit E mapping", () => {
    const ids = CHAPTERS.map((chapter) => chapter.id);
    expect(ids.filter((id) => id === "ac")).toEqual(["ac"]);
    expect(ids.indexOf("ac")).toBe(ids.indexOf("storage") + 1);
    expect(acChapter.number).toBe(9);
    expect(acChapter.art).toBe("sine");
    expect(acChapter.title).toBe("Sine waves and the unit circle");
    expect(acChapter.blurb).toBe("AC is a point going around a circle, read off as a height. Frequency, amplitude, phase, and RMS.");
    expect(acChapter.college).toBe("Precalculus trigonometry, then the first week of AC circuits.");
    expect(acChapter.topics).toEqual(["Unit circle", "sin and cos", "Amplitude, period, phase", "RMS"]);
    expect(unitFor("ac")).toBe("E");
    const pres = presentationFor("ac");
    expect(pres?.gateSolution).toBe(false);
    expect(pres?.bossBonus).toBe(AC_BOSS_BONUS);
    expect(pres?.badgeTitle).toBe("Scope Reader");
    expect(pres?.bossNote).not.toMatch(/this browser|localStorage|saved locally/i);
  });

  it("ships five playable lessons in order, preserves earlyAccess tools, and keeps clean tone", () => {
    expect(acChapter.lessons.map((lesson) => lesson.id)).toEqual([
      "unit-circle",
      "sine-wave",
      "phase-shift",
      "average-peak",
      "boss-scope",
    ]);
    expect(acChapter.lessons.every((lesson) => lesson.kind === "play")).toBe(true);
    expect(acChapter.lessons[0]?.earlyAccess).toBe(true);
    expect(acChapter.lessons[0]?.tool).toBe("unit");
    expect(acChapter.lessons[1]?.earlyAccess).toBe(true);
    expect(acChapter.lessons[1]?.tool).toBe("sine");
    expect(acChapter.lessons.at(-1)?.boss).toBe(true);

    const blob = JSON.stringify(acChapter);
    expect(blob).toContain(AC_FOOTER);
    expect(blob).not.toMatch(/UAH|Calhoun|EE\s?\d|MA\s?\d/);
    expect(blob).not.toMatch(/on this browser|in this browser|localStorage/i);

    for (const lesson of acChapter.lessons) {
      expect(lesson.problems?.length).toBeGreaterThanOrEqual(1);
      expect(lesson.problems?.length).toBeLessThanOrEqual(3);
    }
    for (const lesson of acChapter.lessons.slice(2)) {
      expect(lesson.blocks?.some((block) => block.type === "art")).toBe(true);
    }
  });

  it("gives every step 3 hints, a solution, expect expression, >=2 mistakes, and no raw $ in hints/mistakes", () => {
    for (const lesson of acChapter.lessons) {
      for (const problem of lesson.problems ?? []) {
        expect(problem.steps.length).toBeGreaterThan(0);
        for (const step of problem.steps) {
          expect(step.kind).toBe("number");
          if (step.kind !== "number") continue;
          expect(step.hints).toHaveLength(3);
          for (const hint of step.hints) {
            expect(hint.trim().length).toBeGreaterThan(10);
            expect(hint, `${lesson.id}/${problem.id}/${step.id} hint has $`).not.toContain("$");
          }
          expect(step.solution.trim().length).toBeGreaterThan(10);
          expect(step.expect.trim().length).toBeGreaterThan(0);
          expect(step.mistakes?.length ?? 0).toBeGreaterThanOrEqual(2);
          for (const mistake of step.mistakes ?? []) {
            expect(mistake.message.trim().length).toBeGreaterThan(10);
            expect(mistake.message, `${lesson.id}/${problem.id}/${step.id} mistake has $`).not.toContain("$");
          }
        }
      }
    }
  });

  it("is solvable over 40 seeds, mistakes never collide, and hint 3 never leaks the answer", () => {
    for (const lesson of acChapter.lessons) {
      for (const problem of lesson.problems ?? []) {
        for (let seed = 1; seed <= 40; seed += 1) {
          const vars = problem.generate(makeRng(seed));
          for (const value of Object.values(vars)) expect(Number.isFinite(value)).toBe(true);

          if (problem.schematic) {
            const spec = problem.schematic(vars);
            expect(spec.kind).toBe("scope");
            expect(spec.scope).toBeDefined();
            if (spec.scope) {
              expect(spec.scope.amp / spec.scope.vPerDiv).toBeLessThanOrEqual(3.01);
              const tCrossDivs = (-(spec.scope.phaseDeg / 360) * spec.scope.periodMs) / spec.scope.msPerDiv;
              expect(tCrossDivs).toBeGreaterThanOrEqual(-1.9);
              expect(tCrossDivs).toBeLessThanOrEqual(5.9);
            }
          }

          for (const step of problem.steps) {
            if (step.kind !== "number") continue;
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
                { value: wrong, message: mistake.message },
              ]);
              expect(miss.status, `${lesson.id}/${step.id}/${mistake.value}`).toBe("wrong");
              if (miss.status === "wrong") expect(miss.message).toBe(mistake.message);
            }

            const hint3 = fill(step.hints[2], vars);
            expect(hint3, `${lesson.id}/${problem.id}/${step.id} hint3 leaked raw expect`).not.toContain(step.expect);
            expect(
              containsStandaloneNumber(hint3, expected),
              `${lesson.id}/${problem.id}/${step.id} seed ${seed}: hint3 "${hint3}" contained answer ${formatNum(expected)}`,
            ).toBe(false);
            if (step.unit) {
              expect(
                hint3.includes(formatQty(expected, step.unit)),
                `${lesson.id}/${problem.id}/${step.id} seed ${seed}: hint3 "${hint3}" contained formatted qty ${formatQty(expected, step.unit)}`,
              ).toBe(false);
            }
          }
        }
      }
    }
  });
});

describe("chapter 9 independent AC waveform math verification", () => {
  it("verifies every worked example in the chapter readings", () => {
    // Lesson 3 worked check: 100 Hz (T = 10 ms), wave B peaks 1.5 ms earlier -> +54 deg
    const T3 = 1 / 100;
    expect(T3 * 1000).toBeCloseTo(10, 9);
    const phi3 = 360 * (1.5 / 10);
    expect(phi3).toBeCloseTo(54, 9);
    // At t = -1.5 ms, sin(2π·100·(-0.0015) + 54°) = sin(0) = 0 with positive slope
    expect(Math.sin(2 * Math.PI * 100 * -0.0015 + (phi3 * Math.PI) / 180)).toBeCloseTo(0, 9);

    // Lesson 4 worked check: 20 Vpp across 50 Ω -> A = 10 V, Vrms = 10/√2, Pavg = 1 W
    const cyc4 = sampleCycle(10, 0, 50);
    expect(cyc4.vAvg).toBeCloseTo(0, 9);
    expect(cyc4.vpp).toBeCloseTo(20, 4);
    expect(cyc4.vRms).toBeCloseTo(10 / Math.sqrt(2), 6);
    expect(cyc4.pAvg).toBeCloseTo(1, 6);

    // Lesson 5 worked check: 2 V/div * 3 div = 6 V, 2.5 ms/div * 4 div = 10 ms -> 100 Hz, 0.5 div left -> +45°, Vrms = 6/√2
    const amp5 = 3 * 2;
    const T5 = (4 * 2.5) / 1000;
    const f5 = 1 / T5;
    const phi5 = 360 * (0.5 / 4);
    expect(amp5).toBe(6);
    expect(f5).toBeCloseTo(100, 9);
    expect(phi5).toBeCloseTo(45, 9);
    expect(sampleCycle(amp5, phi5).vRms).toBeCloseTo(6 / Math.sqrt(2), 6);
  });

  it("verifies Lesson 3 phase-shift sets against exact wave zero-crossings and t = 0 values", () => {
    const pLead = getProblem("phase-shift", "phase-from-time");
    for (const s of PHASE_FROM_TIME_SETS) {
      expect(s.f * (s.Tms / 1000)).toBeCloseTo(1, 9);
      const T = evalWithVars(getNumStep(pLead, "period").expect, s);
      const phiDeg = evalWithVars(getNumStep(pLead, "phase").expect, s);
      expect(T).toBeCloseTo(s.Tms / 1000, 9);
      // Upward zero-crossing occurs at t = -dtMs/1000
      const argAtCross = 2 * Math.PI * s.f * (-s.dtMs / 1000) + (phiDeg * Math.PI) / 180;
      expect(Math.sin(argAtCross)).toBeCloseTo(0, 9);
      expect(Math.cos(argAtCross)).toBeCloseTo(1, 9);
    }

    const pLag = getProblem("phase-shift", "time-from-phase");
    for (const s of PHASE_LAG_SETS) {
      expect(s.f * (s.Tms / 1000)).toBeCloseTo(1, 9);
      const dt = evalWithVars(getNumStep(pLag, "delay").expect, s);
      const v0 = evalWithVars(getNumStep(pLag, "v0").expect, s);
      // Delayed wave crosses upward at t = +dt
      const phiRad = (-s.lagDeg * Math.PI) / 180;
      const argAtCross = 2 * Math.PI * s.f * dt + phiRad;
      expect(Math.sin(argAtCross)).toBeCloseTo(0, 9);
      expect(Math.cos(argAtCross)).toBeCloseTo(1, 9);
      expect(v0).toBeCloseTo(s.A * Math.sin(phiRad), 9);
      expect(v0).toBeLessThan(0);
    }
  });

  it("verifies Lesson 4 peak-to-peak, RMS, and average power against full-cycle numerical integration", () => {
    const p1 = getProblem("average-peak", "vpp-to-power");
    for (const s of VPP_POWER_SETS) {
      const amp = evalWithVars(getNumStep(p1, "amp").expect, s);
      const vrms = evalWithVars(getNumStep(p1, "vrms").expect, s);
      const pavg = evalWithVars(getNumStep(p1, "pavg").expect, s);
      const integrated = sampleCycle(amp, 0, s.R);
      expect(integrated.vAvg).toBeCloseTo(0, 9);
      expect(integrated.vpp).toBeCloseTo(s.Vpp, 4);
      expect(vrms).toBeCloseTo(integrated.vRms, 6);
      expect(pavg).toBeCloseTo(integrated.pAvg, 6);
    }

    const p2 = getProblem("average-peak", "rms-to-vpp");
    for (const s of RMS_BACKWARD_SETS) {
      const peak = evalWithVars(getNumStep(p2, "peak").expect, s);
      const vpp = evalWithVars(getNumStep(p2, "vpp").expect, s);
      const integrated = sampleCycle(peak, 0);
      expect(integrated.vRms).toBeCloseTo(s.Vrms, 5);
      expect(vpp).toBeCloseTo(integrated.vpp, 3);
    }
  });

  it("verifies Boss scope traces (amplitude, Vpp, frequency, phase, RMS) independently", () => {
    const pLead = getProblem("boss-scope", "boss-scope-lead");
    for (const s of BOSS_LEAD_SETS) {
      const amp = evalWithVars(getNumStep(pLead, "amp").expect, s);
      const freq = evalWithVars(getNumStep(pLead, "freq").expect, s);
      const phase = evalWithVars(getNumStep(pLead, "phase").expect, s);
      const vrms = evalWithVars(getNumStep(pLead, "vrms").expect, s);
      const periodSec = (s.periodDivs * s.msPerDiv) / 1000;
      const shiftSec = (s.shiftDivs * s.msPerDiv) / 1000;

      expect(amp).toBeCloseTo(s.ampDivs * s.vPerDiv, 9);
      expect(freq).toBeCloseTo(1 / periodSec, 9);
      expect(Math.sin(2 * Math.PI * freq * -shiftSec + (phase * Math.PI) / 180)).toBeCloseTo(0, 9);
      expect(Math.cos(2 * Math.PI * freq * -shiftSec + (phase * Math.PI) / 180)).toBeCloseTo(1, 9);
      expect(vrms).toBeCloseTo(sampleCycle(amp, phase).vRms, 6);
    }

    const pLag = getProblem("boss-scope", "boss-scope-lag");
    for (const s of BOSS_LAG_SETS) {
      const vars = { ...s, vppDivs: 2 * s.ampDivs };
      const vpp = evalWithVars(getNumStep(pLag, "vpp").expect, vars);
      const freq = evalWithVars(getNumStep(pLag, "freq").expect, vars);
      const phase = evalWithVars(getNumStep(pLag, "phase").expect, vars);
      const vrms = evalWithVars(getNumStep(pLag, "vrms").expect, vars);
      const amp = vpp / 2;
      const periodSec = (s.periodDivs * s.msPerDiv) / 1000;
      const shiftSec = (s.shiftDivs * s.msPerDiv) / 1000;

      expect(vpp).toBeCloseTo(2 * s.ampDivs * s.vPerDiv, 9);
      expect(freq).toBeCloseTo(1 / periodSec, 9);
      expect(Math.sin(2 * Math.PI * freq * shiftSec + (phase * Math.PI) / 180)).toBeCloseTo(0, 9);
      expect(Math.cos(2 * Math.PI * freq * shiftSec + (phase * Math.PI) / 180)).toBeCloseTo(1, 9);
      expect(vrms).toBeCloseTo(sampleCycle(amp, phase).vRms, 6);
    }
  });
});

describe("chapter 9 play-through", () => {
  it("voids XP when the solution is shown and persists Scope Reader badge + boss bonus", () => {
    expect(xpForHints(0, true)).toBe(0);
    const storage = memory();
    const store = createStore(storage);
    store.noteReveal();
    store.award("ac/phase-shift:shown:1", xpForHints(2, true));
    expect(store.get().xp).toBe(0);

    let expected = 0;
    for (const lesson of acChapter.lessons) {
      for (const problem of lesson.problems ?? []) {
        const gain = problem.steps.length * 24;
        expected += gain;
        store.award(`${lessonKey(acChapter.id, lesson.id)}:${problem.id}:1`, gain);
      }
      store.completeLesson(lessonKey(acChapter.id, lesson.id), lesson.boss ? acChapter.id : undefined);
    }
    store.award(`${lessonKey(acChapter.id, "boss-scope")}:boss-bonus`, AC_BOSS_BONUS);
    expected += AC_BOSS_BONUS;
    const reloaded = createStore(storage);
    expect(reloaded.get().xp).toBe(expected);
    expect(reloaded.get().badges).toContain("ac");
    expect(reloaded.get().lessons).toContain("ac/boss-scope");
  });
});

describe("chapter 9 art slots", () => {
  it("ships original token-styled svg with role=img and aria-label for every scene and the badge", () => {
    for (const svg of ART) {
      expect(svg).toContain('role="img"');
      expect(svg).toContain('aria-label="');
      expect(svg).toContain("var(--accent)");
      expect(svg).toContain("var(--ink)");
      expect(svg).not.toMatch(/#[0-9a-fA-F]{3,8}/);
      expect(svg).not.toMatch(/<script/i);
      expect(svg).not.toMatch(/UAH|Calhoun/);
    }
    for (const hero of [unitSineSvg, phaseShiftSvg, peakRmsSvg, scopeReadSvg]) {
      expect(hero).toContain(">09<");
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
  const lesson = acChapter.lessons.find((item) => item.id === lessonId);
  const found = lesson?.problems?.find((item) => item.id === problemId);
  if (!found) throw new Error(`${lessonId}/${problemId}`);
  return found;
}

function getNumStep(item: Problem, id: string): NumStep {
  const step = item.steps.find((entry) => entry.id === id);
  if (!step || step.kind !== "number") throw new Error(id);
  return step;
}
