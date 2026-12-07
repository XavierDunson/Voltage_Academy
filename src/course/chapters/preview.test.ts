import { describe, expect, it } from "vitest";
import badgeSvg from "../../../public/art/chapter-11/badge.svg?raw";
import devicesOverviewSvg from "../../../public/art/chapter-11/devices-overview.svg?raw";
import diodeCurveSvg from "../../../public/art/chapter-11/diode-curve.svg?raw";
import logicGatesSvg from "../../../public/art/chapter-11/logic-gates.svg?raw";
import ratesRampsSvg from "../../../public/art/chapter-11/rates-ramps.svg?raw";
import transistorOpampSvg from "../../../public/art/chapter-11/transistor-opamp.svg?raw";
import { gradeAnswer, within } from "../../lib/answers";
import { evalWithVars } from "../../lib/expr";
import { fill, formatNum, formatQty } from "../../lib/format";
import { createStore, xpForHints } from "../../lib/progress";
import { makeRng } from "../../lib/rng";
import { presentationFor, unitFor } from "../../ui/theme/units";
import { CHAPTERS, isLessonOpen, lessonKey } from "../catalog";
import type { ChoiceStep, NumStep, Problem } from "../types";
import {
  BOSS_CHAIN_SETS,
  BOSS_SWITCH_SETS,
  CAP_RAMP_SETS,
  DIODE_BLOCK_SETS,
  GATE_ROWS_SETS,
  INDUCTOR_RAMP_SETS,
  INTERLOCK_SETS,
  LED_RES_SETS,
  NOR_SETS,
  OPAMP_INV_SETS,
  OPAMP_NONINV_SETS,
  PREVIEW_BOSS_BONUS,
  PREVIEW_FOOTER,
  previewChapter,
  SILICON_DIODE_SETS,
  TRANSISTOR_SWITCH_SETS,
} from "./preview";

const ART = [devicesOverviewSvg, ratesRampsSvg, diodeCurveSvg, transistorOpampSvg, logicGatesSvg, badgeSvg];

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function containsStandaloneNumber(text: string, n: number): boolean {
  const formatted = formatNum(n);
  const re = new RegExp(`(?<![A-Za-z0-9.])${escapeRegex(formatted)}(?![A-Za-z0-9.])`);
  return re.test(text);
}

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

function evalInterlock(a: number, b: number, c: number): number {
  return (Boolean(a) && Boolean(b)) || !Boolean(c) ? 1 : 0;
}

function evalNor(a: number, b: number): number {
  return !(Boolean(a) || Boolean(b)) ? 1 : 0;
}

function evalBossEnable(a: number, b: number, c: number): number {
  return (Boolean(a) || Boolean(b)) && !Boolean(c) ? 1 : 0;
}

describe("chapter 11 content", () => {
  it("replaces the chapter 11 outline while preserving metadata and unit D mapping", () => {
    const ids = CHAPTERS.map((chapter) => chapter.id);
    expect(ids.filter((id) => id === "preview")).toEqual(["preview"]);
    expect(ids.indexOf("preview")).toBe(ids.indexOf("phasors") + 1);
    expect(previewChapter.number).toBe(11);
    expect(previewChapter.art).toBe("devices");
    expect(previewChapter.badge).toBe("Device Scout");
    expect(previewChapter.title).toBe("Calculus preview and devices");
    expect(previewChapter.blurb).toBe(
      "A look ahead, after the algebra and trig are doing real work. Not a replacement for those courses.",
    );
    expect(previewChapter.college).toBe("Calculus I, then electronics: diodes, transistors, op-amps, digital logic");
    expect(previewChapter.topics).toEqual([
      "i = C dv/dt",
      "Diodes",
      "Transistors as switches",
      "Op-amps",
      "Boolean logic",
    ]);
    expect(unitFor("preview")).toBe("D");
    expect(presentationFor("preview")?.gateSolution).toBe(false);
    expect(presentationFor("preview")?.bossBonus).toBe(PREVIEW_BOSS_BONUS);
    expect(presentationFor("preview")?.badgeTitle).toBe("Device Scout");
  });

  it("ships five playable lessons in order, with a boss, art, and companion text", () => {
    expect(previewChapter.lessons.map((lesson) => lesson.id)).toEqual([
      "rates-in-words",
      "diodes",
      "transistors-opamps",
      "digital-logic",
      "boss-device-bench",
    ]);
    expect(previewChapter.lessons.every((lesson) => lesson.kind === "play")).toBe(true);
    expect(previewChapter.lessons.filter((lesson) => lesson.boss)).toHaveLength(1);
    expect(previewChapter.lessons.at(-1)?.boss).toBe(true);
    const blob = JSON.stringify(previewChapter);
    expect(blob).toContain(PREVIEW_FOOTER);
    expect(blob).not.toMatch(/UAH|Calhoun|\bEE\s?\d|\bMA\s?\d|\bPH\s?\d/);
    for (const lesson of previewChapter.lessons) {
      expect(lesson.blocks?.some((block) => block.type === "art")).toBe(true);
      expect(lesson.problems?.length).toBeGreaterThanOrEqual(2);
      expect(lesson.problems?.length).toBeLessThanOrEqual(3);
    }
  });

  it("gives every step 3 hints, a solution, and targeted wrong-answer feedback", () => {
    for (const lesson of previewChapter.lessons) {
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
              expect(step.wrong[c.id]?.trim().length ?? 0, `${lesson.id}/${problem.id}/${step.id}/${c.id}`).toBeGreaterThan(10);
            }
          }
        }
      }
    }
  });

  it("is solvable over 40 seeds, mistakes never match the answer, and hints never leak answers", () => {
    for (const lesson of previewChapter.lessons) {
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

              for (const mistake of step.mistakes ?? []) {
                const wrong = evalWithVars(mistake.value, vars);
                expect(Number.isFinite(wrong), `${lesson.id}/${step.id}/${mistake.value}`).toBe(true);
                expect(
                  within(wrong, expected),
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
            } else {
              const correctChoice = step.choices.find((c) => c.id === step.correct)!;
              const labelLower = fill(correctChoice.label, vars).toLowerCase();
              const hint3Lower = fill(step.hints[2], vars).toLowerCase();
              expect(
                hint3Lower.includes(labelLower),
                `${lesson.id}/${problem.id}/${step.id} seed ${seed}: hint3 repeated correct choice label`,
              ).toBe(false);
            }
          }
        }
      }
    }
  });
});

describe("chapter 11 independent physics, device, and Boolean verification", () => {
  it("verifies worked reading examples and capacitor/inductor ramp laws", () => {
    // Worked examples in Lesson 1 reading
    expect(100e-6 * (5 / 2e-3)).toBeCloseTo(0.25, 9);
    expect(100e-6 * (0 / 3e-3)).toBe(0);
    expect(100e-6 * (-5 / 5e-3)).toBeCloseTo(-0.1, 9);
    expect(20e-3 * (0.6 / 4e-3)).toBeCloseTo(3, 9);

    const capProb = getProblem("rates-in-words", "cap-ramp-steps");
    for (const s of CAP_RAMP_SETS) {
      const C = s.CuF * 1e-6;
      const iRise = C * (s.dV_up / (s.dt_up_ms * 1e-3));
      const iFall = C * (-s.dV_up / (s.dt_down_ms * 1e-3));
      expect(evalWithVars(getNumStep(capProb, "i-rise").expect, s)).toBeCloseTo(iRise, 9);
      expect(evalWithVars(getNumStep(capProb, "i-fall").expect, s)).toBeCloseTo(iFall, 9);
      expect(iRise).toBeGreaterThan(0);
      expect(iFall).toBeLessThan(0);
    }

    const indProb = getProblem("rates-in-words", "inductor-ramp");
    for (const s of INDUCTOR_RAMP_SETS) {
      const L = s.LmH * 1e-3;
      const vInd = L * ((s.I2 - s.I1) / (s.dt_ms * 1e-3));
      expect(evalWithVars(getNumStep(indProb, "v-ind").expect, s)).toBeCloseTo(vInd, 9);
      expect(vInd).toBeGreaterThan(0);
    }
  });

  it("verifies diode forward-bias, LED resistor sizing, Shockley monotonicity, and reverse bias", () => {
    // Shockley curve sanity check (Is = 1e-14 A, n = 1, Vt = 26 mV)
    const shockley = (v: number) => 1e-14 * (Math.exp(v / 0.026) - 1);
    expect(shockley(-5)).toBeCloseTo(-1e-14, 20);
    expect(shockley(0.7)).toBeGreaterThan(1e-3);
    expect(shockley(0.75)).toBeGreaterThan(shockley(0.7) * 5);

    const fwdProb = getProblem("diodes", "diode-forward");
    for (const s of SILICON_DIODE_SETS) {
      const vr = s.Vs - s.Vd;
      const id = vr / s.R;
      expect(evalWithVars(getNumStep(fwdProb, "vr").expect, s)).toBeCloseTo(vr, 9);
      expect(evalWithVars(getNumStep(fwdProb, "id").expect, s)).toBeCloseTo(id, 9);
    }

    const ledProb = getProblem("diodes", "led-resistor");
    for (const s of LED_RES_SETS) {
      const r = (s.Vs - s.Vled) / (s.ImA * 1e-3);
      expect(evalWithVars(getNumStep(ledProb, "rled").expect, s)).toBeCloseTo(r, 9);
    }

    const revProb = getProblem("diodes", "diode-reverse");
    for (const s of DIODE_BLOCK_SETS) {
      expect(evalWithVars(getNumStep(revProb, "vr-rev").expect, s)).toBe(0);
      expect(evalWithVars(getNumStep(revProb, "vd-rev").expect, s)).toBeCloseTo(s.Vs, 9);
    }
  });

  it("verifies op-amp gains, rail clamping, and transistor saturation currents", () => {
    const noninvProb = getProblem("transistors-opamps", "opamp-noninv-rail");
    for (const s of OPAMP_NONINV_SETS) {
      const gain = 1 + s.Rf / s.R1;
      const vLin = clamp(gain * s.Vin_lin, -s.Vrail, s.Vrail);
      const vClip = clamp(gain * s.Vin_clip, -s.Vrail, s.Vrail);
      expect(gain * s.Vin_lin).toBeLessThan(s.Vrail);
      expect(gain * s.Vin_clip).toBeGreaterThan(s.Vrail);
      expect(evalWithVars(getNumStep(noninvProb, "gain").expect, s)).toBeCloseTo(gain, 9);
      expect(evalWithVars(getNumStep(noninvProb, "vout-lin").expect, s)).toBeCloseTo(vLin, 9);
      expect(evalWithVars(getNumStep(noninvProb, "vout-clip").expect, s)).toBeCloseTo(vClip, 9);
    }

    const invProb = getProblem("transistors-opamps", "opamp-inverting");
    for (const s of OPAMP_INV_SETS) {
      const ideal = -(s.Rf / s.Rin) * s.Vin;
      expect(Math.abs(ideal)).toBeLessThan(s.Vrail);
      expect(evalWithVars(getNumStep(invProb, "vout-inv").expect, s)).toBeCloseTo(clamp(ideal, -s.Vrail, s.Vrail), 9);
    }

    const swProb = getProblem("transistors-opamps", "transistor-switch");
    for (const s of TRANSISTOR_SWITCH_SETS) {
      const ic = (s.Vcc - s.Vsat) / s.Rload;
      expect(evalWithVars(getNumStep(swProb, "sat-current").expect, s)).toBeCloseTo(ic, 9);
    }
  });

  it("verifies exact Boolean gate truth tables and counts", () => {
    // Reading example: Y = (A ∧ B) ∨ ¬C has 5 HIGH rows out of 8
    let highCount = 0;
    for (const a of [0, 1]) {
      for (const b of [0, 1]) {
        for (const c of [0, 1]) {
          highCount += evalInterlock(a, b, c);
        }
      }
    }
    expect(highCount).toBe(5);

    const interlockProb = getProblem("digital-logic", "logic-interlock");
    for (const s of INTERLOCK_SETS) {
      expect(Boolean(s.A) && Boolean(s.B)).toBe(false);
      expect(evalInterlock(s.A, s.B, s.C)).toBe(1);
      expect(evalWithVars(getNumStep(interlockProb, "second-vec").expect, s)).toBe(evalInterlock(s.A2, s.B2, s.C2));
    }

    const countProb = getProblem("digital-logic", "logic-truth-count");
    for (const s of GATE_ROWS_SETS) {
      const total = 2 ** s.n;
      expect(evalWithVars(getNumStep(countProb, "total-rows").expect, s)).toBe(total);
      expect(evalWithVars(getNumStep(countProb, "nand-true").expect, s)).toBe(total - 1);
    }

    const norProb = getProblem("digital-logic", "logic-nor-switch");
    for (const s of NOR_SETS) {
      expect(evalWithVars(getNumStep(norProb, "nor-val").expect, s)).toBe(evalNor(s.A, s.B));
    }
  });

  it("verifies boss signal-to-switch multi-stage physics and logic", () => {
    const p1 = getProblem("boss-device-bench", "boss-sensor-chain");
    for (const s of BOSS_CHAIN_SETS) {
      const icap = s.CuF * 1e-6 * (s.dV / (s.dt_ms * 1e-3));
      const vout = clamp((1 + s.Rf / s.R1) * s.Vin, -s.Vrail, s.Vrail);
      const rled = (vout - s.Vled) / (s.ImA * 1e-3);
      expect((1 + s.Rf / s.R1) * s.Vin).toBeLessThan(s.Vrail);
      expect(evalWithVars(getNumStep(p1, "boss-icap").expect, s)).toBeCloseTo(icap, 9);
      expect(evalWithVars(getNumStep(p1, "boss-vout").expect, s)).toBeCloseTo(vout, 9);
      expect(evalWithVars(getNumStep(p1, "boss-rled").expect, s)).toBeCloseTo(rled, 9);
    }

    const p2 = getProblem("boss-device-bench", "boss-clip-and-enable");
    for (const s of BOSS_SWITCH_SETS) {
      const ideal = (1 + s.Rf / s.R1) * s.Vin_high;
      expect(ideal).toBeGreaterThan(s.Vrail);
      const vclip = clamp(ideal, -s.Vrail, s.Vrail);
      expect(evalWithVars(getNumStep(p2, "boss-clip").expect, s)).toBeCloseTo(vclip, 9);
      expect(evalBossEnable(s.A, s.B, s.C)).toBe(1);
      expect(getChoiceStep(p2, "boss-enable").correct).toBe("sat");
      expect(evalWithVars(getNumStep(p2, "boss-iload").expect, s)).toBeCloseTo((s.Vcc - s.Vsat) / s.Rload, 9);
    }
  });
});

describe("chapter 11 play-through and gating", () => {
  it("gates chapter 11 on chapter 7 boss and voids XP when solution is shown", () => {
    const first = previewChapter.lessons[0]!;
    const second = previewChapter.lessons[1]!;
    expect(isLessonOpen(previewChapter, first, [])).toBe(false);
    expect(isLessonOpen(previewChapter, first, ["equivalents/boss-black-box"])).toBe(true);
    expect(isLessonOpen(previewChapter, second, ["equivalents/boss-black-box"])).toBe(false);
    expect(isLessonOpen(previewChapter, second, ["equivalents/boss-black-box", "preview/rates-in-words"])).toBe(true);

    expect(xpForHints(0, true)).toBe(0);
    const storage = memory();
    const store = createStore(storage);
    store.noteReveal();
    store.award("preview/rates-in-words:shown:1", xpForHints(2, true));
    expect(store.get().xp).toBe(0);

    let expected = 0;
    for (const lesson of previewChapter.lessons) {
      for (const problem of lesson.problems ?? []) {
        const gain = problem.steps.length * 24;
        expected += gain;
        store.award(`${lessonKey(previewChapter.id, lesson.id)}:${problem.id}:1`, gain);
      }
      store.completeLesson(
        lessonKey(previewChapter.id, lesson.id),
        lesson.boss ? previewChapter.id : undefined,
      );
    }
    store.award(`${lessonKey(previewChapter.id, "boss-device-bench")}:boss-bonus`, PREVIEW_BOSS_BONUS);
    expected += PREVIEW_BOSS_BONUS;
    const reloaded = createStore(storage);
    expect(reloaded.get().xp).toBe(expected);
    expect(reloaded.get().badges).toContain("preview");
    expect(reloaded.get().lessons).toContain("preview/boss-device-bench");
  });
});

describe("chapter 11 art slots", () => {
  it("ships original token-styled svg with role=img, aria-label, and zero hardcoded colors or external URLs", () => {
    for (const svg of ART) {
      expect(svg).toContain('role="img"');
      expect(svg).toContain('aria-label="');
      expect(svg).toContain("var(--accent)");
      expect(svg).toContain("var(--ink)");
      expect(svg).not.toMatch(/#[0-9a-fA-F]{3,8}/);
      expect(svg).not.toMatch(/\brgba?\s*\(/i);
      expect(svg).not.toMatch(/<script/i);
      expect(svg).not.toMatch(/UAH|Calhoun/);
      expect(svg).not.toMatch(/<text[^>]*fill="var\(--k-ctl\)"/);
      // Allow only the standard SVG XML namespace URL
      const withoutXmlns = svg.replace(/xmlns="http:\/\/www\.w3\.org\/2000\/svg"/g, "");
      expect(withoutXmlns).not.toMatch(/https?:\/\//i);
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
  const lesson = previewChapter.lessons.find((item) => item.id === lessonId);
  const found = lesson?.problems?.find((item) => item.id === problemId);
  if (!found) throw new Error(`${lessonId}/${problemId}`);
  return found;
}

function getNumStep(item: Problem, id: string): NumStep {
  const step = item.steps.find((entry) => entry.id === id);
  if (!step || step.kind !== "number") throw new Error(id);
  return step;
}

function getChoiceStep(item: Problem, id: string): ChoiceStep {
  const step = item.steps.find((entry) => entry.id === id);
  if (!step || step.kind !== "choice") throw new Error(id);
  return step;
}
