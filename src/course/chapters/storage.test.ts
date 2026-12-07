import { describe, expect, it } from "vitest";
import badgeSvg from "../../../public/art/chapter-08/badge.svg?raw";
import bossTargetTimeSvg from "../../../public/art/chapter-08/boss-target-time.svg?raw";
import capChargeSvg from "../../../public/art/chapter-08/cap-charge.svg?raw";
import rcCurveSvg from "../../../public/art/chapter-08/rc-curve.svg?raw";
import rcDischargeSvg from "../../../public/art/chapter-08/rc-discharge.svg?raw";
import rlCurveSvg from "../../../public/art/chapter-08/rl-curve.svg?raw";
import { gradeAnswer, toleranceFor, within } from "../../lib/answers";
import { evalWithVars } from "../../lib/expr";
import { fill, formatNum, formatQty } from "../../lib/format";
import { createStore, xpForHints } from "../../lib/progress";
import { makeRng } from "../../lib/rng";
import { rcChargeCurrent, rcChargeVoltage, rcDischargeVoltage, simulateTransient } from "../../lib/solver";
import { presentationFor, unitFor } from "../../ui/theme/units";
import { CHAPTERS, lessonKey } from "../catalog";
import type { NumStep, Problem } from "../types";
import { STORAGE_BOSS_BONUS, STORAGE_FOOTER, storageChapter } from "./storage";

const ART = [rcCurveSvg, capChargeSvg, rcDischargeSvg, rlCurveSvg, bossTargetTimeSvg, badgeSvg];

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

describe("chapter 8 content", () => {
  it("replaces the chapter 8 outline while preserving metadata and unit F mapping", () => {
    const ids = CHAPTERS.map((chapter) => chapter.id);
    expect(ids.filter((id) => id === "storage")).toEqual(["storage"]);
    expect(ids.indexOf("storage")).toBe(ids.indexOf("equivalents") + 1);
    expect(storageChapter.number).toBe(8);
    expect(storageChapter.art).toBe("rc");
    expect(storageChapter.title).toBe("Capacitors and the exponential");
    expect(storageChapter.blurb).toBe(
      "A capacitor remembers voltage. The curve that gets it there is an exponential, and you already own that function from precalc.",
    );
    expect(storageChapter.college).toBe("DC transients. Precalculus: exponential functions and logarithms.");
    expect(storageChapter.topics).toEqual(["Capacitance", "τ = RC", "v(t) = V(1 − e^(−t/RC))", "Logarithms to solve for time"]);
    expect(unitFor("storage")).toBe("F");
    expect(presentationFor("storage")?.gateSolution).toBe(false);
    expect(presentationFor("storage")?.bossBonus).toBe(STORAGE_BOSS_BONUS);
    expect(presentationFor("storage")?.footer).toBe(STORAGE_FOOTER);
  });

  it("ships five playable lessons in order, keeping rc-play earlyAccess and boss-rc-time as boss", () => {
    expect(storageChapter.lessons.map((lesson) => lesson.id)).toEqual([
      "rc-play",
      "capacitor-charge",
      "discharge-and-time",
      "inductors-rl",
      "boss-rc-time",
    ]);
    expect(storageChapter.lessons.every((lesson) => lesson.kind === "play")).toBe(true);
    expect(storageChapter.lessons[0]?.earlyAccess).toBe(true);
    expect(storageChapter.lessons[0]?.bench).toBe("rc");
    expect(storageChapter.lessons.at(-1)?.boss).toBe(true);
    expect(storageChapter.lessons.filter((lesson) => lesson.boss)).toHaveLength(1);
    for (const lesson of storageChapter.lessons) {
      expect(lesson.blocks?.length ?? 0).toBeGreaterThanOrEqual(4);
      expect(lesson.problems?.length ?? 0).toBeGreaterThanOrEqual(2);
    }
  });

  it("contains no university names, course numbers, or browser-storage reminders", () => {
    const corpus = JSON.stringify({
      chapter: storageChapter,
      presentation: presentationFor("storage"),
    });
    expect(corpus).not.toMatch(/\b(UAH|MIT|Stanford|Harvard|EE\s?\d{3}|CPE\s?\d{3})\b/i);
    expect(corpus).not.toMatch(/on this browser|leaves this browser|localStorage/i);
  });
});

describe("chapter 8 generated problems, mistakes, and hints", () => {
  it("stays solvable over 40 seeds with distinct mistakes and non-leaking hint 3", () => {
    for (const lesson of storageChapter.lessons) {
      for (const problem of lesson.problems ?? []) {
        for (let seed = 1; seed <= 40; seed++) {
          const vars = problem.generate(makeRng(seed));
          for (const step of problem.steps) {
            expect(step.kind).toBe("number");
            const numStep = step as NumStep;
            const expected = evalWithVars(numStep.expect, vars);
            expect(Number.isFinite(expected), `${lesson.id}/${problem.id}/${numStep.id} seed ${seed}`).toBe(true);

            const abs = toleranceFor(expected, numStep.abs);
            const gradedPlain = gradeAnswer(String(expected), expected, { unit: numStep.unit, abs });
            expect(gradedPlain.status, `${lesson.id}/${problem.id}/${numStep.id} plain seed ${seed}`).toBe("correct");

            if (numStep.unit !== "C" && numStep.unit !== "J") {
              const formatted = formatQty(expected, numStep.unit);
              const gradedFormatted = gradeAnswer(formatted, expected, { unit: numStep.unit, abs });
              expect(gradedFormatted.status, `${lesson.id}/${problem.id}/${numStep.id} formatted (${formatted}) seed ${seed}`).toBe(
                "correct",
              );
            }

            expect(numStep.mistakes?.length ?? 0, `${lesson.id}/${problem.id}/${numStep.id}`).toBeGreaterThanOrEqual(2);
            for (const mistake of numStep.mistakes ?? []) {
              const wrongVal = evalWithVars(mistake.value, vars);
              expect(Number.isFinite(wrongVal), `mistake finite ${lesson.id}/${problem.id}/${numStep.id}`).toBe(true);
              expect(
                within(wrongVal, expected, 0.015, abs),
                `mistake collision ${lesson.id}/${problem.id}/${numStep.id} (${mistake.value}=${wrongVal} vs ${expected}) seed ${seed}`,
              ).toBe(false);
              expect(mistake.message).not.toContain("$");
            }

            const renderedHints = numStep.hints.map((h) => fill(h, vars));
            for (const h of renderedHints) {
              expect(h, `no raw LaTeX in hints ${lesson.id}/${problem.id}/${numStep.id}`).not.toContain("$");
            }
            const hint3 = renderedHints[2]!;
            expect(
              containsStandaloneNumber(hint3, expected),
              `hint 3 leaked answer ${expected} in ${lesson.id}/${problem.id}/${numStep.id} seed ${seed}: "${hint3}"`,
            ).toBe(false);
          }
        }
      }
    }
  });
});

describe("chapter 8 independent physics and solver verification", () => {
  function findProblem(lessonId: string, problemId: string): Problem {
    const lesson = storageChapter.lessons.find((l) => l.id === lessonId);
    const problem = lesson?.problems?.find((p) => p.id === problemId);
    if (!problem) throw new Error(`Missing problem ${lessonId}/${problemId}`);
    return problem;
  }

  it("verifies charging problems against rcChargeVoltage, rcChargeCurrent, and backward-Euler simulateTransient", () => {
    for (const [lessonId, problemId] of [
      ["rc-play", "tau"],
      ["rc-play", "charge-snap"],
    ] as const) {
      const problem = findProblem(lessonId, problemId);
      for (let seed = 1; seed <= 20; seed++) {
        const vars = problem.generate(makeRng(seed));
        const V = vars.V!;
        const R = vars.R!;
        const C = vars.C!;
        const tau = R * C;
        const t = problemId === "tau" ? tau : vars.t!;

        const expectedV = evalWithVars((problem.steps[1] as NumStep).expect, vars);
        expect(expectedV).toBeCloseTo(rcChargeVoltage(V, R, C, t), 9);

        if (problem.steps[2]) {
          const expectedI = evalWithVars((problem.steps[2] as NumStep).expect, vars);
          expect(expectedI).toBeCloseTo(rcChargeCurrent(V, R, C, t), 9);
          expect(expectedI).toBeCloseTo((V - expectedV) / R, 9);
        }

        // Cross-check against numerical transient simulation
        const steps = 400;
        const sim = simulateTransient(
          {
            ground: "gnd",
            elements: [
              { id: "V1", kind: "V", plus: "src", minus: "gnd", volts: V },
              { id: "R1", kind: "R", a: "src", b: "vc", ohms: R },
              { id: "C1", kind: "C", a: "vc", b: "gnd", farads: C, volts0: 0 },
            ],
          },
          t / steps,
          steps,
        );
        expect(sim.ok).toBe(true);
        if (sim.ok) {
          const last = sim.samples.at(-1)!;
          expect(within(last.capacitorVolts.C1!, expectedV, 0.01, 1e-6)).toBe(true);
        }
      }
    }
  });

  it("verifies discharge problems and inverse logarithm time against rcDischargeVoltage and simulateTransient", () => {
    const dropProblem = findProblem("discharge-and-time", "discharge-drop");
    for (let seed = 1; seed <= 20; seed++) {
      const vars = dropProblem.generate(makeRng(seed));
      const { V0, R, C, t } = vars;
      const expectedV = evalWithVars((dropProblem.steps[1] as NumStep).expect, vars);
      expect(expectedV).toBeCloseTo(rcDischargeVoltage(V0!, R!, C!, t!), 9);

      const steps = 400;
      const sim = simulateTransient(
        {
          ground: "gnd",
          elements: [
            { id: "R1", kind: "R", a: "vc", b: "gnd", ohms: R! },
            { id: "C1", kind: "C", a: "vc", b: "gnd", farads: C!, volts0: V0! },
          ],
        },
        t! / steps,
        steps,
      );
      expect(sim.ok).toBe(true);
      if (sim.ok) {
        const last = sim.samples.at(-1)!;
        expect(within(last.capacitorVolts.C1!, expectedV, 0.01, 1e-6)).toBe(true);
      }
    }

    const timeProblem = findProblem("discharge-and-time", "solve-discharge-time");
    for (let seed = 1; seed <= 20; seed++) {
      const vars = timeProblem.generate(makeRng(seed));
      const { V0, Vt, R, C } = vars;
      const solvedT = evalWithVars((timeProblem.steps[1] as NumStep).expect, vars);
      expect(solvedT).toBeGreaterThan(0);
      expect(rcDischargeVoltage(V0!, R!, C!, solvedT)).toBeCloseTo(Vt!, 9);
    }
  });

  it("verifies boss charging target times by substituting t back into rcChargeVoltage and checking KVL current", () => {
    for (const problemId of ["boss-eight-volts", "boss-trigger-check"] as const) {
      const problem = findProblem("boss-rc-time", problemId);
      for (let seed = 1; seed <= 20; seed++) {
        const vars = problem.generate(makeRng(seed));
        const { V, Vt, R, C } = vars;
        const tStep = problem.steps.find((s) => s.id === "t-hit" || s.id === "t-trigger") as NumStep;
        const iStep = problem.steps.find((s) => s.id === "i-hit" || s.id === "i-trigger") as NumStep;
        const solvedT = evalWithVars(tStep.expect, vars);
        const solvedI = evalWithVars(iStep.expect, vars);

        expect(solvedT).toBeGreaterThan(0);
        expect(rcChargeVoltage(V!, R!, C!, solvedT)).toBeCloseTo(Vt!, 9);
        expect(rcChargeCurrent(V!, R!, C!, solvedT)).toBeCloseTo(solvedI, 9);

        const steps = 400;
        const sim = simulateTransient(
          {
            ground: "gnd",
            elements: [
              { id: "V1", kind: "V", plus: "src", minus: "gnd", volts: V! },
              { id: "R1", kind: "R", a: "src", b: "vc", ohms: R! },
              { id: "C1", kind: "C", a: "vc", b: "gnd", farads: C!, volts0: 0 },
            ],
          },
          solvedT / steps,
          steps,
        );
        expect(sim.ok).toBe(true);
        if (sim.ok) {
          const last = sim.samples.at(-1)!;
          expect(within(last.capacitorVolts.C1!, Vt!, 0.01, 1e-6)).toBe(true);
        }
      }
    }
  });

  it("verifies RL equations satisfy KVL (R·i + L·di/dt = Vs) and reading worked examples match exact math", () => {
    const rlRise = findProblem("inductors-rl", "rl-rise");
    for (let seed = 1; seed <= 20; seed++) {
      const vars = rlRise.generate(makeRng(seed));
      const { V, R, L, t } = vars;
      const tau = evalWithVars((rlRise.steps[0] as NumStep).expect, vars);
      const iMax = evalWithVars((rlRise.steps[1] as NumStep).expect, vars);
      const it = evalWithVars((rlRise.steps[2] as NumStep).expect, vars);
      expect(tau).toBeCloseTo(L! / R!, 12);
      expect(iMax).toBeCloseTo(V! / R!, 12);
      const diDt = (V! / L!) * Math.exp(-t! / tau);
      expect(R! * it + L! * diDt).toBeCloseTo(V!, 9);
    }

    // Worked examples in prose
    expect(rcChargeVoltage(5, 10000, 100e-6, 1)).toBeCloseTo(3.1606, 3);
    expect(100e-6 * (10 / 0.05)).toBeCloseTo(0.02, 9);
    expect(-2 * Math.log(5 / 10)).toBeCloseTo(1.3863, 3);
    expect(rcDischargeVoltage(10, 20000, 100e-6, 2 * Math.LN2)).toBeCloseTo(5, 9);
  });
});

describe("chapter 8 XP, solution voiding, badges, and SVG art", () => {
  it("voids XP when solution is revealed and persists the Time Constant badge across reload", () => {
    expect(xpForHints(0, true)).toBe(0);
    expect(xpForHints(3, true)).toBe(0);
    expect(xpForHints(0, false)).toBeGreaterThan(0);

    const backing = new Map<string, string>();
    const storage = {
      getItem: (k: string) => backing.get(k) ?? null,
      setItem: (k: string, v: string) => {
        backing.set(k, v);
      },
      removeItem: (k: string) => {
        backing.delete(k);
      },
    };
    const store = createStore(storage);
    for (const lesson of storageChapter.lessons) {
      store.completeLesson(lessonKey("storage", lesson.id), lesson.boss ? "storage" : undefined);
    }
    const reloaded = createStore(storage);
    expect(reloaded.get().badges).toContain("storage");
    expect(reloaded.get().lessons).toContain("storage/boss-rc-time");
  });

  it("keeps all Chapter 8 SVGs token-colored, accessible, and offline", () => {
    for (const svg of ART) {
      expect(svg).toContain('role="img"');
      expect(svg).toMatch(/aria-label="[^"]+"/);
      expect(svg).not.toMatch(/#[0-9a-fA-F]{3,6}\b/);
      expect(svg).not.toMatch(/https?:\/\/(?!www\.w3\.org\/2000\/svg)/i);
    }
  });
});
