// @vitest-environment jsdom
import { createElement } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { gradeAnswer, toleranceFor, within } from "../../lib/answers";
import { evalWithVars } from "../../lib/expr";
import { fill, formatNum, formatQty } from "../../lib/format";
import { bossBonusFor, createStore, progressStore, xpForHints } from "../../lib/progress";
import { makeRng } from "../../lib/rng";
import {
  bjtHybridPiParams,
  ceAmplifierStage,
  csAmplifierStage,
  mosfetSmallSignalParams,
  parallelOhms,
  twoStageCascadeGain,
  VT_SS_300K,
} from "../../lib/small-signal";
import { Practice } from "../../ui/Practice";
import { SmallSignalSchematic } from "../../ui/schematics/small-signal-schematic";
import { LessonPage } from "../../ui/screens";
import { presentationFor, unitFor } from "../../ui/theme/units";
import { CHAPTERS, isLessonOpen, lessonKey } from "../catalog";
import type { ChoiceStep, NumStep, Problem } from "../types";
import {
  BJT_HYBRID_PI_SETS,
  BOSS_CASCADE_SETS,
  BOSS_STAGE1_SETS,
  CE_GAIN_SETS,
  CE_LOADING_SETS,
  CS_GAIN_SETS,
  CS_LOADING_SETS,
  MOSFET_HYBRID_PI_SETS,
  QPOINT_BJT_SETS,
  QPOINT_MOSFET_SETS,
  SMALL_SIGNAL_BOSS_BONUS,
  SMALL_SIGNAL_FOOTER,
  smallSignalChapter,
  type SmallSignalArtName,
  type SmallSignalSpec,
} from "./small-signal";

const ALLOWED_UNITS = new Set(["V", "A", "Ω", "S", "W", ""]);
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

function statedNumbers(text: string): number[] {
  const out: number[] = [];
  const re = /(^|[^A-Za-z0-9_])([+-]?\d+(?:\.\d+)?(?:e[+-]?\d+)?)(?:\s*(mS|uS|µS|S|kΩ|MΩ|mΩ|Ω|mA|uA|µA|A|mV|V))?/gi;
  for (const match of text.matchAll(re)) {
    const raw = Number(match[2]);
    if (!Number.isFinite(raw)) continue;
    out.push(raw);
    const suffix = match[3];
    if (suffix) {
      const mult =
        suffix === "kΩ"
          ? 1e3
          : suffix === "MΩ"
            ? 1e6
            : suffix.startsWith("m")
              ? 1e-3
              : suffix.startsWith("u") || suffix.startsWith("µ")
                ? 1e-6
                : 1;
      if (mult !== 1) out.push(raw * mult);
    }
  }
  return out;
}

function checkNoMathPlaceholderCollision(text: string, vars: Record<string, number>, label: string): void {
  const keys = new Set(Object.keys(vars));
  const mathParts = text.match(/\$[^$]+\$/g) ?? [];
  for (const math of mathParts) {
    for (const match of math.matchAll(/(?:[_^]|\\text|\\mathrm)\{([A-Za-z_][A-Za-z0-9_]*)\}/g)) {
      const ident = match[1]!;
      expect(keys.has(ident), `${label} collides LaTeX {${ident}} with var key`).toBe(false);
    }
  }
}

afterEach(() => cleanup());
beforeEach(() => progressStore.reset());

describe("chapter 29 metadata, lesson structure, and copy hygiene", () => {
  it("defines frozen chapter 29 metadata, footer, and badge", () => {
    expect(smallSignalChapter.id).toBe("small-signal");
    expect(smallSignalChapter.number).toBe(29);
    expect(smallSignalChapter.title).toBe("Small-signal amplifiers");
    expect(smallSignalChapter.badge).toBe("Gain Architect");
    expect(smallSignalChapter.art).toBe("ss-bias");
    expect(smallSignalChapter.topics).toEqual([
      "DC Q-point linearization",
      "Hybrid-π gm, rπ, and r0",
      "CE & CS voltage gain",
      "Rin, Rout & cascade loading",
    ]);
    expect(smallSignalChapter.college.trim().length).toBeGreaterThan(15);
    expect(SMALL_SIGNAL_BOSS_BONUS).toBe(48);
    expect(SMALL_SIGNAL_FOOTER).toBe(
      "Voltage Academy is a practice companion to your college coursework, not a replacement for it.",
    );
  });

  it("ships five playable lessons in order with small-signal-pi schematics and >=4 boss steps", () => {
    expect(smallSignalChapter.lessons.map((lesson) => lesson.id)).toEqual([
      "bias-to-small-signal",
      "hybrid-pi-gm-ro",
      "common-emitter-source-gain",
      "rin-rout-loading",
      "boss-two-stage-amp",
    ]);
    expect(smallSignalChapter.lessons.every((lesson) => lesson.kind === "play")).toBe(true);
    expect(smallSignalChapter.lessons.filter((lesson) => lesson.boss)).toHaveLength(1);
    expect(smallSignalChapter.lessons.at(-1)?.boss).toBe(true);

    const expectedArts: SmallSignalArtName[] = ["ss-bias", "ss-hybrid-pi", "ss-gain", "ss-loading", "ss-boss"];
    const expectedModes: SmallSignalSpec["mode"][] = ["hybrid-pi", "hybrid-pi", "ce-stage", "loading-model", "two-stage"];

    smallSignalChapter.lessons.forEach((lesson, idx) => {
      expect(lesson.blocks?.some((block) => block.type === "art" && block.art === expectedArts[idx])).toBe(true);
      expect(lesson.problems?.length ?? 0).toBe(2);
      for (const problem of lesson.problems ?? []) {
        expect(problem.schematic).toBeDefined();
        const schematic = problem.schematic!(problem.generate(makeRng(1)));
        const spec = schematic.smallSignal!;
        expect(schematic.kind).toBe("small-signal-pi");
        expect(schematic.note?.length ?? 0).toBeGreaterThan(5);
        expect(spec.kind).toBe("small-signal-pi");
        expect(spec.mode).toBe(expectedModes[idx]);
        expect(spec.gmLabel.length).toBeGreaterThan(0);
        expect(spec.rInLabel.length).toBeGreaterThan(0);
        expect(spec.rOutLabel.length).toBeGreaterThan(0);
        expect(spec.loadLabel.length).toBeGreaterThan(0);

        const { container, unmount } = render(createElement(SmallSignalSchematic, { spec }));
        const svg = container.querySelector('svg[role="img"]');
        expect(svg).not.toBeNull();
        expect(svg?.getAttribute("aria-label") ?? "").toContain("Small-signal schematic");
        unmount();
      }
    });

    const bossLesson = smallSignalChapter.lessons.at(-1)!;
    for (const problem of bossLesson.problems ?? []) {
      expect(problem.steps.length).toBeGreaterThanOrEqual(4);
    }

    const corpus = JSON.stringify(smallSignalChapter);
    expect(corpus).toContain(SMALL_SIGNAL_FOOTER);
    expect(corpus).not.toMatch(/\b(UAH|Calhoun|MIT|Stanford|Harvard|EE\s?\d{3}|CPE\s?\d{3}|MA\s?\d{3}|PH\s?\d{3}|EGR\s?\d{3}|MTH\s?\d{3})\b/i);
    expect(corpus).not.toMatch(/on this browser|in this browser|this browser|localStorage|saved locally/i);
    expect(corpus).not.toMatch(/\*\*|`/);
  });

  it("enforces case-sensitive siemens (S/mS/uS) vs seconds (s/ms/us) in gradeAnswer", () => {
    expect(gradeAnswer("40 mS", 0.04, { unit: "S" }).status).toBe("correct");
    expect(gradeAnswer("40mS", 0.04, { unit: "S" }).status).toBe("correct");
    expect(gradeAnswer("0.04 S", 0.04, { unit: "S" }).status).toBe("correct");
    expect(gradeAnswer("0.04", 0.04, { unit: "S" }).status).toBe("correct");
    expect(gradeAnswer("40 mA/V", 0.04, { unit: "S" }).status).toBe("correct");
    expect(gradeAnswer("400 uS", 4e-4, { unit: "S" }).status).toBe("correct");

    const msWrongUnit = gradeAnswer("40 ms", 0.04, { unit: "S" });
    expect(msWrongUnit.status).toBe("unit");
    if (msWrongUnit.status === "unit") {
      expect(msWrongUnit.message).toMatch(/seconds.*siemens/i);
    }

    const sWrongUnit = gradeAnswer("0.04 s", 0.04, { unit: "S" });
    expect(sWrongUnit.status).toBe("unit");
  });
});

describe("chapter 29 tutor rules over 40 seeds", () => {
  it("uses allowed units, safe vars, 3 non-leaking hints, distinct mistakes, and zero raw $ in hints/mistakes/choices", () => {
    for (const lesson of smallSignalChapter.lessons) {
      for (const problem of lesson.problems ?? []) {
        expect(problem.steps.length).toBeGreaterThan(0);
        for (let seed = 1; seed <= 40; seed += 1) {
          const vars = problem.generate(makeRng(seed));
          for (const [key, val] of Object.entries(vars)) {
            expect(RESERVED_VAR_NAMES.has(key.toLowerCase()), `${problem.id} uses reserved var ${key}`).toBe(false);
            expect(Number.isFinite(val), `${problem.id} var ${key} finite`).toBe(true);
          }

          const filledIntro = fill(problem.intro, vars);
          expect(filledIntro.replace(/\$[^$]+\$/g, "")).not.toMatch(/\{[A-Za-z_][A-Za-z0-9_]*\}/);
          checkNoMathPlaceholderCollision(problem.intro, vars, `${problem.id} intro`);

          for (const step of problem.steps) {
            expect(step.hints).toHaveLength(3);
            expect(step.solution.trim().length).toBeGreaterThan(10);
            const filledPrompt = fill(step.prompt, vars);
            const filledSolution = fill(step.solution, vars);
            expect(filledPrompt.replace(/\$[^$]+\$/g, "")).not.toMatch(/\{[A-Za-z_][A-Za-z0-9_]*\}/);
            expect(filledSolution.replace(/\$[^$]+\$/g, "")).not.toMatch(/\{[A-Za-z_][A-Za-z0-9_]*\}/);
            checkNoMathPlaceholderCollision(step.prompt, vars, `${problem.id}/${step.id} prompt`);
            checkNoMathPlaceholderCollision(step.solution, vars, `${problem.id}/${step.id} solution`);

            const filledHints = step.hints.map((h) => fill(h, vars));
            for (const h of filledHints) {
              expect(h.trim().length).toBeGreaterThan(10);
              expect(h, `${lesson.id}/${problem.id}/${step.id} hint has $`).not.toContain("$");
              expect(h, `${lesson.id}/${problem.id}/${step.id} hint unresolved placeholder`).not.toMatch(/\{[A-Za-z_][A-Za-z0-9_]*\}/);
            }

            if (step.kind === "number") {
              const numStep = step as NumStep;
              expect(ALLOWED_UNITS.has(numStep.unit), `${numStep.id} unit ${numStep.unit}`).toBe(true);

              const expected = evalWithVars(numStep.expect, vars);
              const abs = numStep.abs !== undefined ? numStep.abs : toleranceFor(expected);
              expect(Number.isFinite(expected), `${lesson.id}/${problem.id}/${numStep.id} seed ${seed}`).toBe(true);
              expect(gradeAnswer(String(expected), expected, { unit: numStep.unit, abs }).status).toBe("correct");

              if (numStep.unit) {
                const qty = formatQty(expected, numStep.unit);
                expect(gradeAnswer(qty, expected, { unit: numStep.unit, abs }).status, `${numStep.id} ${qty}`).toBe("correct");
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
                  expect(
                    matchesAnswer && !matchesGiven,
                    `${lesson.id}/${problem.id}/${numStep.id} seed ${seed} hint ${idx + 1} stated ${stated} matching ${expected}: "${hintText}"`,
                  ).toBe(false);
                }
                if (numStep.unit) {
                  const compactQty = formatQty(expected, numStep.unit);
                  const spacedQty = compactQty.replace(/([0-9])([A-Za-zµΩ])/, "$1 $2");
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
                expect(c.label, `${choiceStep.id} choice ${c.id} has $`).not.toContain("$");
                expect(fill(c.label, vars)).not.toMatch(/\{[A-Za-z_][A-Za-z0-9_]*\}/);
                if (c.id === choiceStep.correct) continue;
                expect(choiceStep.wrong[c.id]?.trim().length).toBeGreaterThan(10);
                expect(choiceStep.wrong[c.id]).not.toContain("$");
                expect(fill(choiceStep.wrong[c.id]!, vars)).not.toMatch(/\{[A-Za-z_][A-Za-z0-9_]*\}/);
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
  }, 20000);
});

describe("chapter 29 independent small-signal solver verification", () => {
  it("verifies Lesson 1 worked check and Q-point linearization sets against bjtHybridPiParams and mosfetSmallSignalParams", () => {
    // Worked check: IC = 2.585 mA at 300 K -> gm = 0.1 S (100 mS), vbe = 3 mV -> ic = 0.3 mA
    const worked = bjtHybridPiParams(0.002585, 100, Number.POSITIVE_INFINITY, VT_SS_300K);
    expect(worked.gmS).toBeCloseTo(0.1, 9);
    expect(worked.gmS * 0.003).toBeCloseTo(0.0003, 9);

    const bjtProb = getProblem("bias-to-small-signal", "qpoint-ac-ground-bjt");
    for (const s of QPOINT_BJT_SETS) {
      const solved = bjtHybridPiParams(s.icA, 100, Number.POSITIVE_INFINITY, s.vtV);
      expect(evalWithVars(getNumStep(bjtProb, "bjt-gm").expect, s)).toBeCloseTo(solved.gmS, 9);
      expect(evalWithVars(getNumStep(bjtProb, "delta-ic").expect, s)).toBeCloseTo(solved.gmS * s.vbeV, 9);
    }

    const mosProb = getProblem("bias-to-small-signal", "qpoint-mosfet-gm");
    for (const s of QPOINT_MOSFET_SETS) {
      const solved = mosfetSmallSignalParams(s.idA, s.vovV, 0);
      expect(evalWithVars(getNumStep(mosProb, "mos-gm").expect, s)).toBeCloseTo(solved.gmS, 9);
      expect(evalWithVars(getNumStep(mosProb, "mos-ic").expect, s)).toBeCloseTo(solved.gmS * s.vgsV, 9);
    }
  });

  it("verifies Lesson 2 hybrid-pi extraction sets against bjtHybridPiParams and mosfetSmallSignalParams", () => {
    const bjtProb = getProblem("hybrid-pi-gm-ro", "bjt-hybrid-pi-extract");
    for (const s of BJT_HYBRID_PI_SETS) {
      const solved = bjtHybridPiParams(s.icA, s.beta, s.vaV, s.vtV);
      expect(evalWithVars(getNumStep(bjtProb, "gm").expect, s)).toBeCloseTo(solved.gmS, 9);
      expect(evalWithVars(getNumStep(bjtProb, "rpi").expect, s)).toBeCloseTo(solved.rPiOhm, 9);
      expect(evalWithVars(getNumStep(bjtProb, "ro").expect, s)).toBeCloseTo(solved.roOhm, 9);
    }

    const mosProb = getProblem("hybrid-pi-gm-ro", "mosfet-hybrid-pi-extract");
    for (const s of MOSFET_HYBRID_PI_SETS) {
      const solved = mosfetSmallSignalParams(s.idA, s.vovV, s.lambdaPerV);
      expect(evalWithVars(getNumStep(mosProb, "gm").expect, s)).toBeCloseTo(solved.gmS, 9);
      expect(evalWithVars(getNumStep(mosProb, "ro").expect, s)).toBeCloseTo(solved.roOhm, 9);
    }
  });

  it("verifies Lesson 3 CE and CS stage gain sets against ceAmplifierStage, csAmplifierStage, and KCL", () => {
    const ceProb = getProblem("common-emitter-source-gain", "ce-stage-gain");
    for (const s of CE_GAIN_SETS) {
      const stage = ceAmplifierStage(s.gmS, s.rPiOhm, s.roOhm, s.rBiasOhm, s.rcOhm, s.rLoadOhm);
      const rOut = evalWithVars(getNumStep(ceProb, "ce-rout").expect, s);
      const avUnloaded = evalWithVars(getNumStep(ceProb, "ce-av-unloaded").expect, s);
      const avLoaded = evalWithVars(getNumStep(ceProb, "ce-av-loaded").expect, s);

      expect(rOut).toBeCloseTo(parallelOhms(s.rcOhm, s.roOhm), 9);
      expect(rOut).toBeCloseTo(stage.rOutOhm, 9);
      expect(avUnloaded).toBeCloseTo(stage.avUnloaded, 9);
      expect(avUnloaded).toBeLessThan(0);
      expect(avLoaded).toBeCloseTo(stage.avLoaded, 9);
      // KCL at collector: gm * vin + vout/RC + vout/ro + vout/RL = 0 (with vin = 1 V)
      expect(s.gmS * 1 + avLoaded / s.rcOhm + avLoaded / s.roOhm + avLoaded / s.rLoadOhm).toBeCloseTo(0, 9);
    }

    const csProb = getProblem("common-emitter-source-gain", "cs-stage-gain");
    for (const s of CS_GAIN_SETS) {
      const stage = csAmplifierStage(s.gmS, s.roOhm, s.rGateOhm, s.rdOhm, s.rLoadOhm);
      const rOut = evalWithVars(getNumStep(csProb, "cs-rout").expect, s);
      const avUnloaded = evalWithVars(getNumStep(csProb, "cs-av-unloaded").expect, s);
      const avLoaded = evalWithVars(getNumStep(csProb, "cs-av-loaded").expect, s);

      expect(rOut).toBeCloseTo(parallelOhms(s.rdOhm, s.roOhm), 9);
      expect(rOut).toBeCloseTo(stage.rOutOhm, 9);
      expect(avUnloaded).toBeCloseTo(stage.avUnloaded, 9);
      expect(avLoaded).toBeCloseTo(stage.avLoaded, 9);
      expect(s.gmS * 1 + avLoaded / s.rdOhm + avLoaded / s.roOhm + avLoaded / s.rLoadOhm).toBeCloseTo(0, 9);
    }
  });

  it("verifies Lesson 4 input resistance, input divider, overall gain, and output voltage against ceAmplifierStage and csAmplifierStage", () => {
    const ceProb = getProblem("rin-rout-loading", "ce-loading-chain");
    for (const s of CE_LOADING_SETS) {
      const stage = ceAmplifierStage(s.gmS, s.rPiOhm, s.roOhm, s.rBiasOhm, s.rcOhm, s.rLoadOhm, s.rSigOhm);
      const rIn = evalWithVars(getNumStep(ceProb, "rin").expect, s);
      const inDiv = evalWithVars(getNumStep(ceProb, "in-div").expect, s);
      const avOverall = evalWithVars(getNumStep(ceProb, "av-overall").expect, s);
      const vOut = evalWithVars(getNumStep(ceProb, "vout").expect, s);

      expect(rIn).toBeCloseTo(stage.rInOhm, 9);
      expect(inDiv).toBeCloseTo(stage.rInOhm / (s.rSigOhm + stage.rInOhm), 9);
      expect(avOverall).toBeCloseTo(stage.avOverall, 9);
      expect(vOut).toBeCloseTo(stage.avOverall * s.vSigV, 9);
    }

    const csProb = getProblem("rin-rout-loading", "cs-loading-advantage");
    for (const s of CS_LOADING_SETS) {
      const stage = csAmplifierStage(s.gmS, s.roOhm, s.rGateOhm, s.rdOhm, s.rLoadOhm, s.rSigOhm);
      const rIn = evalWithVars(getNumStep(csProb, "rin").expect, s);
      const inDiv = evalWithVars(getNumStep(csProb, "in-div").expect, s);
      const avOverall = evalWithVars(getNumStep(csProb, "av-overall").expect, s);
      const vOut = evalWithVars(getNumStep(csProb, "vout").expect, s);

      expect(rIn).toBeCloseTo(stage.rInOhm, 9);
      expect(inDiv).toBeCloseTo(stage.rInOhm / (s.rSigOhm + stage.rInOhm), 9);
      expect(avOverall).toBeCloseTo(stage.avOverall, 9);
      expect(vOut).toBeCloseTo(stage.avOverall * s.vSigV, 9);
    }
  });

  it("verifies Lesson 5 boss Stage 1 hybrid-pi and Stage 2 cascade loading budget against twoStageCascadeGain", () => {
    const p1 = getProblem("boss-two-stage-amp", "boss-stage1-params");
    for (const s of BOSS_STAGE1_SETS) {
      const pi1 = bjtHybridPiParams(s.ic1A, s.beta1, s.va1V, s.vtV);
      const st1 = ceAmplifierStage(pi1.gmS, pi1.rPiOhm, pi1.roOhm, s.rBias1Ohm, s.rc1Ohm, Number.POSITIVE_INFINITY);

      expect(evalWithVars(getNumStep(p1, "gm1").expect, s)).toBeCloseTo(pi1.gmS, 9);
      expect(evalWithVars(getNumStep(p1, "rpi1").expect, s)).toBeCloseTo(pi1.rPiOhm, 9);
      expect(evalWithVars(getNumStep(p1, "rin1").expect, s)).toBeCloseTo(st1.rInOhm, 9);
      expect(evalWithVars(getNumStep(p1, "rout1").expect, s)).toBeCloseTo(st1.rOutOhm, 9);
      expect(evalWithVars(getNumStep(p1, "av1-open").expect, s)).toBeCloseTo(st1.avUnloaded, 9);
    }

    const p2 = getProblem("boss-two-stage-amp", "boss-cascade-loading");
    for (const s of BOSS_CASCADE_SETS) {
      const mos2 = mosfetSmallSignalParams(s.id2A, s.vov2V, s.lambda2PerV);
      const st2 = csAmplifierStage(mos2.gmS, mos2.roOhm, s.rGate2Ohm, s.rd2Ohm, s.rLoadOhm, 0);
      const cascade = twoStageCascadeGain(
        s.rSigOhm,
        { rInOhm: s.rIn1Ohm, rOutOhm: s.rOut1Ohm, avOpen: s.av1Open },
        { rInOhm: st2.rInOhm, rOutOhm: st2.rOutOhm, avOpen: st2.avUnloaded },
        s.rLoadOhm,
      );

      expect(evalWithVars(getNumStep(p2, "gm2").expect, s)).toBeCloseTo(mos2.gmS, 9);
      expect(evalWithVars(getNumStep(p2, "rout2").expect, s)).toBeCloseTo(st2.rOutOhm, 9);
      expect(evalWithVars(getNumStep(p2, "av2-open").expect, s)).toBeCloseTo(st2.avUnloaded, 9);
      expect(evalWithVars(getNumStep(p2, "input-div").expect, s)).toBeCloseTo(cascade.inputDivider, 9);
      expect(evalWithVars(getNumStep(p2, "interstage-div").expect, s)).toBeCloseTo(cascade.interstageLoading, 9);
      expect(evalWithVars(getNumStep(p2, "output-div").expect, s)).toBeCloseTo(cascade.outputLoading, 9);
      expect(evalWithVars(getNumStep(p2, "total-gain").expect, s)).toBeCloseTo(cascade.totalGain, 9);
      expect(cascade.totalGain).toBeGreaterThan(0);
    }
  });
});

describe("chapter 29 XP voiding, boss bonus gating, and persistence", () => {
  it("voids XP on Show me, gates bossBonusFor cleanly, and persists Gain Architect badge after reload", () => {
    expect(xpForHints(0, true)).toBe(0);
    expect(bossBonusFor(SMALL_SIGNAL_BOSS_BONUS, false)).toBe(0);
    expect(bossBonusFor(SMALL_SIGNAL_BOSS_BONUS, true)).toBe(SMALL_SIGNAL_BOSS_BONUS);

    const storage = memory();
    const store = createStore(storage);
    store.noteReveal();
    store.award("small-signal/bias-to-small-signal:shown:1", xpForHints(2, true));
    expect(store.get().xp).toBe(0);

    let expected = 0;
    for (const lesson of smallSignalChapter.lessons) {
      for (const problem of lesson.problems ?? []) {
        const gain = problem.steps.length * 24;
        expected += gain;
        store.award(`${lessonKey("small-signal", lesson.id)}:${problem.id}:1`, gain);
      }
      store.completeLesson(lessonKey("small-signal", lesson.id), lesson.boss ? "small-signal" : undefined);
    }
    const bonus = bossBonusFor(SMALL_SIGNAL_BOSS_BONUS, true);
    store.award(`${lessonKey("small-signal", "boss-two-stage-amp")}:boss-bonus`, bonus);
    expected += bonus;

    const reloaded = createStore(storage);
    expect(reloaded.get().xp).toBe(expected);
    expect(reloaded.get().badges).toContain("small-signal");
    expect(reloaded.get().lessons).toContain("small-signal/boss-two-stage-amp");
  });

  it("voids boss XP and reports earnedAny = false in Practice when every boss step uses Show me", async () => {
    const user = userEvent.setup();
    const onClear = vi.fn();
    const bossProblems = smallSignalChapter.lessons[4]!.problems!;

    render(
      createElement(Practice, {
        lessonKey: lessonKey("small-signal", "boss-two-stage-amp"),
        problems: bossProblems,
        gateSolution: true,
        onClear,
      }),
    );

    for (const problem of bossProblems) {
      for (const step of problem.steps) {
        if (step.kind === "number") {
          await user.type(screen.getByRole("textbox"), "0");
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

    await waitFor(() => expect(onClear).toHaveBeenCalledWith(false));
    expect(progressStore.get().xp).toBe(0);
    expect(bossBonusFor(SMALL_SIGNAL_BOSS_BONUS, false)).toBe(0);
  }, 30000);
});

describe("chapter 29 SVG art and art brief compliance", () => {
  it("ships original token-styled SVGs under public/art/chapter-29 and a matching art-briefs/chapter-29.md", async () => {
    const fsId = "node:fs";
    const pathId = "node:path";
    const { existsSync, readdirSync, readFileSync } = (await import(/* @vite-ignore */ fsId)) as {
      existsSync: (path: string) => boolean;
      readdirSync: (dir: string) => string[];
      readFileSync: (file: string, encoding: string) => string;
    };
    const { join } = (await import(/* @vite-ignore */ pathId)) as {
      join: (...parts: string[]) => string;
    };

    expect(existsSync("public/art/chapter-29")).toBe(true);
    expect(existsSync("art-briefs/chapter-29.md")).toBe(true);

    const svgFiles = readdirSync("public/art/chapter-29")
      .filter((file) => file.endsWith(".svg"))
      .sort();
    expect(svgFiles.length).toBeGreaterThanOrEqual(6);
    expect(svgFiles).toContain("badge.svg");

    for (const file of svgFiles) {
      const svg = readFileSync(join("public/art/chapter-29", file), "utf8");
      expect(svg, `${file} role`).toContain('role="img"');
      expect(svg, `${file} aria-label`).toContain('aria-label="');
      expect(svg, `${file} --accent`).toContain("var(--accent)");
      expect(svg, `${file} --ink`).toContain("var(--ink)");
      expect(svg, `${file} raw hex`).not.toMatch(/#[0-9a-fA-F]{3,8}/);
      expect(svg, `${file} raw rgb`).not.toMatch(/\brgba?\s*\(/i);
      expect(svg, `${file} script`).not.toMatch(/<script/i);
      expect(svg, `${file} school name`).not.toMatch(/UAH|Calhoun|EE\s?\d|MA\s?\d/i);
      if (file === "badge.svg") {
        expect(svg, `${file} badge glyph`).toContain(">Av<");
      } else {
        expect(svg, `${file} chapter chip`).toContain(">29<");
      }
    }

    const brief = readFileSync("art-briefs/chapter-29.md", "utf8");
    expect(brief).toContain("SmallSignalBadge");
    expect(brief).toContain("Unit G");
    expect(brief).toContain("29");
    expect(brief).not.toMatch(/\b(UAH|Calhoun|EE\s?\d{3}|CPE\s?\d{3}|MA\s?\d{3}|PH\s?\d{3})\b/i);
    for (const file of svgFiles) {
      expect(brief, `art brief mentions ${file}`).toContain(file);
    }
  });
});

describe("chapter 29 Phase 2 catalog, unit, and gating wiring", () => {
  it("mounts small-signal in Unit G before efields with matching presentation", () => {
    const ids = CHAPTERS.map((chapter) => chapter.id);
    expect(ids.filter((id) => id === "small-signal")).toEqual(["small-signal"]);
    expect(ids.indexOf("small-signal")).toBeGreaterThan(ids.indexOf("op-amps"));
    expect(ids.indexOf("small-signal")).toBeLessThan(ids.indexOf("efields"));

    expect(unitFor("small-signal")).toBe("G");
    const pres = presentationFor("small-signal");
    expect(pres).toBeDefined();
    expect(pres?.gateSolution).toBe(true);
    expect(pres?.bossBonus).toBe(SMALL_SIGNAL_BOSS_BONUS);
    expect(pres?.badgeTitle).toBe("Gain Architect");
    expect(pres?.footer).toBe(SMALL_SIGNAL_FOOTER);
  });

  it("gates small-signal behind its predecessor boss and gates CHAPTERS[idx + 1] behind boss-two-stage-amp", () => {
    const idx = CHAPTERS.findIndex((c) => c.id === "small-signal");
    const first = smallSignalChapter.lessons[0]!;
    const prevWithBoss = [...CHAPTERS.slice(0, idx)]
      .reverse()
      .find((c) => c.number < smallSignalChapter.number && c.lessons.some((l) => l.boss))!;
    const prevBoss = prevWithBoss.lessons.find((l) => l.boss)!;
    const prevBossKey = lessonKey(prevWithBoss.id, prevBoss.id);
    const nextChapter = CHAPTERS[idx + 1]!;

    expect(isLessonOpen(smallSignalChapter, first, [])).toBe(false);
    expect(isLessonOpen(smallSignalChapter, first, [prevBossKey])).toBe(true);
    expect(isLessonOpen(nextChapter, nextChapter.lessons[0]!, [prevBossKey])).toBe(false);
    expect(isLessonOpen(nextChapter, nextChapter.lessons[0]!, ["small-signal/boss-two-stage-amp"])).toBe(true);
  });

  it("withholds boss bonus in LessonPage when every boss step uses Show me", async () => {
    const user = userEvent.setup();
    const idx = CHAPTERS.findIndex((c) => c.id === "small-signal");
    const prevWithBoss = [...CHAPTERS.slice(0, idx)]
      .reverse()
      .find((c) => c.number < smallSignalChapter.number && c.lessons.some((l) => l.boss))!;
    const prevBoss = prevWithBoss.lessons.find((l) => l.boss)!;

    progressStore.completeLesson(lessonKey(prevWithBoss.id, prevBoss.id));
    for (const lesson of smallSignalChapter.lessons.slice(0, 4)) {
      progressStore.completeLesson(lessonKey("small-signal", lesson.id));
    }
    const startXp = progressStore.get().xp;

    render(
      createElement(
        MemoryRouter,
        { initialEntries: ["/learn/small-signal/boss-two-stage-amp"] },
        createElement(
          Routes,
          null,
          createElement(Route, { path: "/learn/:chapterId/:lessonId", element: createElement(LessonPage) }),
          createElement(Route, { path: "/path", element: createElement("div", null, "Path") }),
        ),
      ),
    );

    const bossProblems = smallSignalChapter.lessons[4]!.problems!;
    for (const problem of bossProblems) {
      for (const step of problem.steps) {
        if (step.kind === "number") {
          await user.type(screen.getByRole("textbox"), "0");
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

    await waitFor(() => expect(progressStore.get().lessons).toContain("small-signal/boss-two-stage-amp"));
    expect(progressStore.get().badges).toContain("small-signal");
    expect(progressStore.get().xp).toBe(startXp);
  }, 30000);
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
  const lesson = smallSignalChapter.lessons.find((item) => item.id === lessonId);
  const found = lesson?.problems?.find((item) => item.id === problemId);
  if (!found) throw new Error(`${lessonId}/${problemId}`);
  return found;
}

function getNumStep(item: Problem, id: string): NumStep {
  const step = item.steps.find((entry) => entry.id === id);
  if (!step || step.kind !== "number") throw new Error(id);
  return step;
}
