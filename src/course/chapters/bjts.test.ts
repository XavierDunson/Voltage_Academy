// @vitest-environment jsdom
import { createElement } from "react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { gradeAnswer, toleranceFor, within } from "../../lib/answers";
import {
  bjtCurrentRelations,
  bjtDividerBias,
  bjtFixedBias,
  bjtSwitchDesign,
} from "../../lib/bjt";
import { evalWithVars } from "../../lib/expr";
import { fill, formatNum, formatQty } from "../../lib/format";
import { bossBonusFor, createStore, progressStore, xpForHints } from "../../lib/progress";
import { makeRng } from "../../lib/rng";
import { LessonPage } from "../../ui/screens";
import { presentationFor, unitFor } from "../../ui/theme/units";
import type { BjtArtName } from "../../ui/bjt-art";
import type { BjtCircuitSpec } from "../../ui/schematics/bjt-circuit-schematic";
import { CHAPTERS, isLessonOpen, lessonKey } from "../catalog";
import type { ChoiceStep, NumStep, Problem } from "../types";
import {
  BJTS_BOSS_BONUS,
  BJTS_FOOTER,
  bjtsChapter,
  BOSS_PREDRIVER_SETS,
  BOSS_RELAY_SETS,
  CURRENTS_BETA_SETS,
  CURRENTS_REVERSE_SETS,
  DIVIDER_GUIDED_SETS,
  DIVIDER_STABILITY_SETS,
  FIXED_ACTIVE_SETS,
  FIXED_SAT_SETS,
  SWITCH_GUIDED_SETS,
  SWITCH_TURN_SETS,
} from "./bjts";

const fsId = "node:fs";
const pathId = "node:path";
const { readdirSync, readFileSync } = (await import(/* @vite-ignore */ fsId)) as {
  readdirSync: (dir: string) => string[];
  readFileSync: (file: string, encoding: string) => string;
};
const { join } = (await import(/* @vite-ignore */ pathId)) as {
  join: (...parts: string[]) => string;
};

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

const ALLOWED_UNITS = new Set(["V", "A", "Ω", "W", ""]);
const ALLOWED_MODES = new Set(["common-emitter", "switch-load", "divider-bias", "driver-boss"]);
const EXPECTED_ARTS: BjtArtName[] = ["bjt-currents", "bjt-regions", "bjt-switch", "bjt-bias", "bjt-boss"];
const EXPECTED_LESSON_MODES: BjtCircuitSpec["mode"][] = [
  "common-emitter",
  "common-emitter",
  "switch-load",
  "divider-bias",
  "driver-boss",
];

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
  for (const match of text.matchAll(/(\d+(?:\.\d+)?)\s*\*\s*10\^([+-]?\d+)/gi)) {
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

describe("chapter 27 metadata, structure, and tone", () => {
  it("defines exact Frozen Contract metadata, 5 playable lessons, schematics, and clean copy", () => {
    expect(bjtsChapter.id).toBe("bjts");
    expect(bjtsChapter.number).toBe(27);
    expect(bjtsChapter.title).toBe("BJTs: bipolar junction transistors");
    expect(bjtsChapter.badge).toBe("Current Valve");
    expect(bjtsChapter.art as string).toBe("bjt-currents");
    expect(BJTS_BOSS_BONUS).toBe(48);
    expect(BJTS_FOOTER).toBe(
      "Voltage Academy is a practice companion to your college coursework, not a replacement for it.",
    );

    expect(bjtsChapter.lessons.map((lesson) => lesson.id)).toEqual([
      "bjt-currents-beta",
      "operating-regions",
      "bjt-as-switch",
      "voltage-divider-bias",
      "boss-driver-stage",
    ]);
    expect(bjtsChapter.lessons.every((lesson) => lesson.kind === "play")).toBe(true);
    expect(bjtsChapter.lessons.filter((lesson) => lesson.boss)).toHaveLength(1);
    expect(bjtsChapter.lessons.at(-1)?.boss).toBe(true);

    bjtsChapter.lessons.forEach((lesson, idx) => {
      expect(lesson.blocks?.some((block) => block.type === "art" && (block.art as string) === EXPECTED_ARTS[idx])).toBe(
        true,
      );
      expect(lesson.problems?.length).toBe(2);
      for (const problem of lesson.problems ?? []) {
        expect(problem.schematic).toBeDefined();
        const spec = problem.schematic!(problem.generate(makeRng(1)));
        expect(spec.kind).toBe("bjt-circuit");
        const bjtCircuit: BjtCircuitSpec | undefined = spec.bjtCircuit;
        expect(bjtCircuit?.mode).toBe(EXPECTED_LESSON_MODES[idx]);
      }
    });

    const bossLesson = bjtsChapter.lessons.at(-1)!;
    const bossSteps = (bossLesson.problems ?? []).reduce((sum, p) => sum + p.steps.length, 0);
    expect(bossSteps).toBeGreaterThanOrEqual(4);

    const corpus = JSON.stringify({ chapter: bjtsChapter, footer: BJTS_FOOTER, bonus: BJTS_BOSS_BONUS });
    expect(corpus).toContain(BJTS_FOOTER);
    expect(corpus).not.toMatch(/\b(UAH|Calhoun|MIT|Stanford|Harvard|EE\s?\d{3}|CPE\s?\d{3}|MA\s?\d{3}|PH\s?\d{3})\b/i);
    expect(corpus).not.toMatch(/on this browser|in this browser|this browser|localStorage|saved locally/i);
    expect(corpus).not.toMatch(/\*\*|`/);
  });
});

describe("chapter 27 tutor rules over 40 seeds", () => {
  it("uses safe var names, allowed units, valid schematics, 3 non-leaking hints, non-colliding mistakes, and zero $ in hints/mistakes", () => {
    for (const lesson of bjtsChapter.lessons) {
      for (const block of lesson.blocks ?? []) {
        for (const text of [block.text, block.tex, block.title]) {
          if (!text) continue;
          const subscriptHits = text.match(/_\s*\{([^}]+)\}/g) ?? [];
          for (const sub of subscriptHits) {
            expect(sub).not.toMatch(/^_\s*\{[a-z][A-Za-z0-9_]*\}$/);
          }
        }
      }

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
            expect(spec.kind).toBe("bjt-circuit");
            const bjtCircuit: BjtCircuitSpec | undefined = spec.bjtCircuit;
            expect(bjtCircuit).toBeDefined();
            expect(ALLOWED_MODES.has(bjtCircuit!.mode)).toBe(true);
            expect(bjtCircuit!.vccLabel.trim().length).toBeGreaterThan(0);
            expect(bjtCircuit!.biasLabel.trim().length).toBeGreaterThan(0);
            expect(bjtCircuit!.rcLabel.trim().length).toBeGreaterThan(0);
            if (bjtCircuit!.reLabel !== undefined) expect(bjtCircuit!.reLabel.trim().length).toBeGreaterThan(0);
            if (bjtCircuit!.statusText !== undefined) expect(bjtCircuit!.statusText.trim().length).toBeGreaterThan(0);
          }

          for (const text of [problem.intro]) {
            const subs = text.match(/_\s*\{([A-Za-z_][A-Za-z0-9_]*)\}/g) ?? [];
            for (const sub of subs) {
              const inner = sub.replace(/^_\s*\{/, "").replace(/\}$/, "");
              expect(vars[inner], `LaTeX subscript ${sub} collided with var ${inner} in ${problem.id}`).toBeUndefined();
            }
          }

          for (const step of problem.steps) {
            expect(step.hints).toHaveLength(3);
            expect(step.solution.trim().length).toBeGreaterThan(10);

            for (const text of [step.prompt, step.solution]) {
              const subs = text.match(/_\s*\{([A-Za-z_][A-Za-z0-9_]*)\}/g) ?? [];
              for (const sub of subs) {
                const inner = sub.replace(/^_\s*\{/, "").replace(/\}$/, "");
                expect(
                  vars[inner],
                  `LaTeX subscript ${sub} collided with var ${inner} in ${problem.id}/${step.id}`,
                ).toBeUndefined();
              }
            }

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
              const abs = toleranceFor(expected, numStep.abs);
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
                    within(val, expected, 0.015, abs),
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

describe("chapter 27 independent BJT solver verification", () => {
  it("verifies Lesson 1 worked example and both current-relation sets against bjtCurrentRelations", () => {
    // Worked check: IB = 50 µA, β = 39 -> IC = 1.95 mA, IE = 2.00 mA, α = 0.975
    const worked = bjtCurrentRelations(50e-6, 39);
    expect(worked.icA).toBeCloseTo(1.95e-3, 12);
    expect(worked.ieA).toBeCloseTo(2.0e-3, 12);
    expect(worked.alpha).toBeCloseTo(0.975, 12);

    const p1 = getProblem("bjt-currents-beta", "guided-beta-alpha");
    for (const s of CURRENTS_BETA_SETS) {
      const res = bjtCurrentRelations(s.ibA, s.beta);
      expect(evalWithVars(getNumStep(p1, "ic").expect, s)).toBeCloseTo(res.icA, 12);
      expect(evalWithVars(getNumStep(p1, "ie").expect, s)).toBeCloseTo(res.ieA, 12);
      expect(evalWithVars(getNumStep(p1, "alpha").expect, s)).toBeCloseTo(res.alpha, 12);
      expect(res.alpha).toBeLessThan(1);
      expect(s.ibA + res.icA).toBeCloseTo(res.ieA, 12);
    }

    const p2 = getProblem("bjt-currents-beta", "your-turn-current-relations");
    for (const s of CURRENTS_REVERSE_SETS) {
      const ib = evalWithVars(getNumStep(p2, "ib").expect, s);
      const res = bjtCurrentRelations(ib, s.beta);
      expect(res.icA).toBeCloseTo(s.icA, 12);
      expect(evalWithVars(getNumStep(p2, "ie").expect, s)).toBeCloseTo(res.ieA, 12);
      expect(evalWithVars(getNumStep(p2, "alpha").expect, s)).toBeCloseTo(res.alpha, 12);
    }
  });

  it("verifies Lesson 2 active and saturation fixed-bias sets against bjtFixedBias", () => {
    const cutoffCheck = bjtFixedBias(12, 0.4, 50000, 1200, 100);
    expect(cutoffCheck.region).toBe("cutoff");
    expect(cutoffCheck.ibA).toBe(0);
    expect(cutoffCheck.icA).toBe(0);
    expect(cutoffCheck.vceV).toBeCloseTo(12, 9);
    expect(cutoffCheck.pTransistorW).toBe(0);

    const pActive = getProblem("operating-regions", "guided-active-qpoint");
    for (const s of FIXED_ACTIVE_SETS) {
      const res = bjtFixedBias(s.vccV, s.vbbV, s.rbOhm, s.rcOhm, s.beta, s.vbeOn, s.vceSat);
      expect(res.region).toBe("active");
      expect(getChoiceStep(pActive, "region").correct).toBe("active");
      expect(evalWithVars(getNumStep(pActive, "ib").expect, s)).toBeCloseTo(res.ibA, 12);
      expect(evalWithVars(getNumStep(pActive, "ic").expect, s)).toBeCloseTo(res.icA, 12);
      expect(evalWithVars(getNumStep(pActive, "vce").expect, s)).toBeCloseTo(res.vceV, 12);
      expect(evalWithVars(getNumStep(pActive, "pq").expect, s)).toBeCloseTo(res.pTransistorW, 9);

      // Power conservation: VBB*IB + VCC*IC == IB^2*RB + IC^2*RC + PQ
      const pSup = s.vbbV * res.ibA + s.vccV * res.icA;
      const pDiss = res.ibA ** 2 * s.rbOhm + res.icA ** 2 * s.rcOhm + res.pTransistorW;
      expect(pDiss).toBeCloseTo(pSup, 9);
    }

    const pSat = getProblem("operating-regions", "your-turn-saturation-check");
    for (const s of FIXED_SAT_SETS) {
      const res = bjtFixedBias(s.vccV, s.vbbV, s.rbOhm, s.rcOhm, s.beta, s.vbeOn, s.vceSat);
      expect(res.region).toBe("saturation");
      expect(getChoiceStep(pSat, "region").correct).toBe("saturation");
      expect(evalWithVars(getNumStep(pSat, "ib").expect, s)).toBeCloseTo(res.ibA, 12);
      expect(evalWithVars(getNumStep(pSat, "ic").expect, s)).toBeCloseTo(res.icA, 12);
      expect(evalWithVars(getNumStep(pSat, "vce").expect, s)).toBeCloseTo(res.vceV, 12);
      expect(evalWithVars(getNumStep(pSat, "pq").expect, s)).toBeCloseTo(res.pTransistorW, 9);
      expect(res.icA).toBeLessThan(s.beta * res.ibA);
    }
  });

  it("verifies Lesson 3 low-side NPN switch design sets against bjtSwitchDesign and bjtFixedBias", () => {
    const p1 = getProblem("bjt-as-switch", "guided-lowside-switch");
    for (const s of SWITCH_GUIDED_SETS) {
      const res = bjtSwitchDesign(s.vccV, s.vDriveV, s.rLoadOhm, s.betaMin, s.od, s.vbeOn, s.vceSat);
      expect(evalWithVars(getNumStep(p1, "icsat").expect, s)).toBeCloseTo(res.icSatA, 12);
      expect(evalWithVars(getNumStep(p1, "ibmin").expect, s)).toBeCloseTo(res.ibMinA, 12);
      expect(evalWithVars(getNumStep(p1, "ibdrive").expect, s)).toBeCloseTo(res.ibDriveA, 12);
      expect(evalWithVars(getNumStep(p1, "rbmax").expect, s)).toBeCloseTo(res.rbMaxOhm, 9);

      // Cross-check at R_B = R_B,max using bjtFixedBias at worst-case betaMin
      const check = bjtFixedBias(s.vccV, s.vDriveV, res.rbMaxOhm, s.rLoadOhm, s.betaMin, s.vbeOn, s.vceSat);
      expect(check.region).toBe("saturation");
      expect(check.ibA).toBeCloseTo(res.ibDriveA, 12);
      expect(check.icA).toBeCloseTo(res.icSatA, 12);
    }

    const p2 = getProblem("bjt-as-switch", "your-turn-switch-design");
    for (const s of SWITCH_TURN_SETS) {
      const res = bjtSwitchDesign(s.vccV, s.vDriveV, s.rLoadOhm, s.betaMin, s.od, s.vbeOn, s.vceSat);
      expect(evalWithVars(getNumStep(p2, "icsat").expect, s)).toBeCloseTo(res.icSatA, 12);
      expect(evalWithVars(getNumStep(p2, "ibdrive").expect, s)).toBeCloseTo(res.ibDriveA, 12);
      expect(evalWithVars(getNumStep(p2, "rbmax").expect, s)).toBeCloseTo(res.rbMaxOhm, 9);
    }
  });

  it("verifies Lesson 4 voltage-divider bias sets against bjtDividerBias and KVL/KCL", () => {
    const p1 = getProblem("voltage-divider-bias", "guided-divider-thevenin");
    for (const s of DIVIDER_GUIDED_SETS) {
      const res = bjtDividerBias(s.vccV, s.r1Ohm, s.r2Ohm, s.rcOhm, s.reOhm, s.beta, s.vbeOn, s.vceSat);
      expect(res.region).toBe("active");
      expect(evalWithVars(getNumStep(p1, "vth").expect, s)).toBeCloseTo(res.vThV, 12);
      expect(evalWithVars(getNumStep(p1, "rth").expect, s)).toBeCloseTo(res.rThOhm, 9);
      expect(evalWithVars(getNumStep(p1, "ib").expect, s)).toBeCloseTo(res.ibA, 12);
      expect(evalWithVars(getNumStep(p1, "ic").expect, s)).toBeCloseTo(res.icA, 12);
      expect(evalWithVars(getNumStep(p1, "ve").expect, s)).toBeCloseTo(res.veV, 9);
      expect(evalWithVars(getNumStep(p1, "vce").expect, s)).toBeCloseTo(res.vceV, 9);

      // Base-emitter KVL: Vth - IB*Rth - VBE(on) - IE*RE == 0
      expect(res.vThV - res.ibA * res.rThOhm - s.vbeOn - res.ieA * s.reOhm).toBeCloseTo(0, 9);
      expect(res.vcV - res.veV).toBeCloseTo(res.vceV, 9);
    }

    const p2 = getProblem("voltage-divider-bias", "your-turn-re-stability");
    for (const s of DIVIDER_STABILITY_SETS) {
      const res = bjtDividerBias(s.vccV, s.r1Ohm, s.r2Ohm, s.rcOhm, s.reOhm, s.beta, s.vbeOn, s.vceSat);
      expect(res.region).toBe("active");
      expect(evalWithVars(getNumStep(p2, "ic").expect, s)).toBeCloseTo(res.icA, 12);
      expect(evalWithVars(getNumStep(p2, "ve").expect, s)).toBeCloseTo(res.veV, 9);
      expect(evalWithVars(getNumStep(p2, "vce").expect, s)).toBeCloseTo(res.vceV, 9);
    }
  });

  it("verifies Lesson 5 Boss relay driver and pre-driver Q-point against bjtSwitchDesign and bjtDividerBias", () => {
    const pRelay = getProblem("boss-driver-stage", "boss-relay-switch-stage");
    for (const s of BOSS_RELAY_SETS) {
      const res = bjtSwitchDesign(s.vccV, s.vDriveV, s.rLoadOhm, s.betaMin, s.od, s.vbeOn, s.vceSat);
      expect(evalWithVars(getNumStep(pRelay, "ic-relay").expect, s)).toBeCloseTo(res.icSatA, 12);
      expect(evalWithVars(getNumStep(pRelay, "ib-drive").expect, s)).toBeCloseTo(res.ibDriveA, 12);
      expect(evalWithVars(getNumStep(pRelay, "rb-max").expect, s)).toBeCloseTo(res.rbMaxOhm, 9);
    }

    const pPre = getProblem("boss-driver-stage", "boss-predriver-qpoint");
    for (const s of BOSS_PREDRIVER_SETS) {
      const res = bjtDividerBias(s.vccV, s.r1Ohm, s.r2Ohm, s.rcOhm, s.reOhm, s.beta, s.vbeOn, s.vceSat);
      expect(res.region).toBe("active");
      expect(evalWithVars(getNumStep(pPre, "vth").expect, s)).toBeCloseTo(res.vThV, 12);
      expect(evalWithVars(getNumStep(pPre, "ic").expect, s)).toBeCloseTo(res.icA, 12);
      expect(evalWithVars(getNumStep(pPre, "vce").expect, s)).toBeCloseTo(res.vceV, 9);
      const expectedPower = res.vceV * res.icA + s.vbeOn * res.ibA;
      expect(evalWithVars(getNumStep(pPre, "pq").expect, s)).toBeCloseTo(expectedPower, 9);
    }
  });
});

describe("chapter 27 XP voiding, boss bonus gating, and badge reload persistence", () => {
  it("voids XP on Show me, gates bossBonusFor cleanly, and persists Current Valve badge across reload", () => {
    expect(xpForHints(0, true)).toBe(0);
    expect(bossBonusFor(BJTS_BOSS_BONUS, false)).toBe(0);
    expect(bossBonusFor(BJTS_BOSS_BONUS, true)).toBe(BJTS_BOSS_BONUS);

    const storage = memory();
    const store = createStore(storage);
    store.noteReveal();
    store.award("bjts/bjt-currents-beta:shown:1", xpForHints(2, true));
    expect(store.get().xp).toBe(0);

    let expected = 0;
    for (const lesson of bjtsChapter.lessons) {
      for (const problem of lesson.problems ?? []) {
        const gain = problem.steps.length * 24;
        expected += gain;
        store.award(`${lessonKey("bjts", lesson.id)}:${problem.id}:1`, gain);
      }
      store.completeLesson(lessonKey("bjts", lesson.id), lesson.boss ? "bjts" : undefined);
    }
    const bonus = bossBonusFor(BJTS_BOSS_BONUS, true);
    store.award(`${lessonKey("bjts", "boss-driver-stage")}:boss-bonus`, bonus);
    expected += bonus;

    const reloaded = createStore(storage);
    expect(reloaded.get().xp).toBe(expected);
    expect(reloaded.get().badges).toContain("bjts");
    expect(reloaded.get().lessons).toContain("bjts/boss-driver-stage");
  });
});

describe("chapter 27 SVG art and art brief compliance", () => {
  it("ships original token-styled SVGs under public/art/chapter-27 and documents them in art-briefs/chapter-27.md", () => {
    const svgFiles = readdirSync("public/art/chapter-27")
      .filter((f) => f.endsWith(".svg"))
      .sort();
    expect(svgFiles).toContain("badge.svg");

    const heroFiles = svgFiles.filter((f) => f !== "badge.svg");
    expect(heroFiles.length).toBeGreaterThanOrEqual(5);

    for (const file of svgFiles) {
      const svg = readFileSync(join("public/art/chapter-27", file), "utf8");
      expect(svg, `${file} role`).toContain('role="img"');
      expect(svg, `${file} aria-label`).toContain('aria-label="');
      expect(svg, `${file} --accent`).toContain("var(--accent)");
      expect(svg, `${file} --ink`).toContain("var(--ink)");
      expect(svg, `${file} raw hex`).not.toMatch(/#[0-9a-fA-F]{3,8}/);
      expect(svg, `${file} raw rgb`).not.toMatch(/\brgba?\s*\(/i);
      expect(svg, `${file} script`).not.toMatch(/<script/i);
      expect(svg, `${file} school name`).not.toMatch(/UAH|Calhoun/i);
    }

    const badgeSvg = readFileSync(join("public/art/chapter-27", "badge.svg"), "utf8");
    expect(badgeSvg).toContain(">BJT<");

    for (const file of heroFiles) {
      const svg = readFileSync(join("public/art/chapter-27", file), "utf8");
      expect(svg, `${file} chapter chip`).toContain(">27<");
    }

    const brief = readFileSync("art-briefs/chapter-27.md", "utf8");
    expect(brief).toContain("BJT");
    expect(brief).toContain("chapter-27/");
    expect(brief).not.toMatch(/\b(UAH|Calhoun|EE\s?\d{3}|CPE\s?\d{3}|MA\s?\d{3}|PH\s?\d{3})\b/i);
    for (const file of svgFiles) {
      expect(brief, `art brief mentions ${file}`).toContain(file);
    }
  });
});

describe("chapter 27 Phase 2 catalog, unit, presentation, and boss gating", () => {
  it("mounts bjts after flip-flops-fsm and before efields with Unit G mapping and Frozen Contract presentation", () => {
    const ids = CHAPTERS.map((chapter) => chapter.id);
    expect(ids.filter((id) => id === "bjts")).toEqual(["bjts"]);
    const idx = ids.indexOf("bjts");
    expect(idx).toBeGreaterThan(-1);
    expect(idx).toBeGreaterThan(ids.indexOf("flip-flops-fsm"));
    expect(idx).toBeLessThan(ids.indexOf("efields"));
    expect(unitFor("bjts")).toBe("G");

    const pres = presentationFor("bjts");
    expect(pres).toBeDefined();
    expect(pres?.gateSolution).toBe(true);
    expect(pres?.bossBonus).toBe(BJTS_BOSS_BONUS);
    expect(pres?.badgeTitle).toBe("Current Valve");
    expect(pres?.footer).toBe(BJTS_FOOTER);
  });

  it("gates bjts behind its predecessor boss and gates CHAPTERS[idx + 1] behind boss-driver-stage", () => {
    const ids = CHAPTERS.map((chapter) => chapter.id);
    const idx = ids.indexOf("bjts");
    const first = bjtsChapter.lessons[0]!;
    const prevWithBoss = [...CHAPTERS.slice(0, idx)]
      .reverse()
      .find((c) => c.number < bjtsChapter.number && c.lessons.some((l) => l.boss))!;
    const prevBoss = prevWithBoss.lessons.find((l) => l.boss)!;
    const prevBossKey = lessonKey(prevWithBoss.id, prevBoss.id);
    const nextChapter = CHAPTERS[idx + 1]!;
    expect(nextChapter).toBeDefined();

    expect(isLessonOpen(bjtsChapter, first, [])).toBe(false);
    expect(isLessonOpen(bjtsChapter, first, [prevBossKey])).toBe(true);
    expect(isLessonOpen(nextChapter, nextChapter.lessons[0]!, [prevBossKey])).toBe(false);
    expect(isLessonOpen(nextChapter, nextChapter.lessons[0]!, ["bjts/boss-driver-stage"])).toBe(true);
  });

  it("withholds boss bonus in LessonPage when every boss step uses Show me", async () => {
    const user = userEvent.setup();
    const idx = CHAPTERS.findIndex((c) => c.id === "bjts");
    const prevWithBoss = [...CHAPTERS.slice(0, idx)]
      .reverse()
      .find((c) => c.number < bjtsChapter.number && c.lessons.some((l) => l.boss))!;
    const prevBoss = prevWithBoss.lessons.find((l) => l.boss)!;

    progressStore.completeLesson(lessonKey(prevWithBoss.id, prevBoss.id));
    for (const lesson of bjtsChapter.lessons.slice(0, 4)) {
      progressStore.completeLesson(lessonKey("bjts", lesson.id));
    }
    const startXp = progressStore.get().xp;

    render(
      createElement(
        MemoryRouter,
        { initialEntries: ["/learn/bjts/boss-driver-stage"] },
        createElement(
          Routes,
          null,
          createElement(Route, { path: "/learn/:chapterId/:lessonId", element: createElement(LessonPage) }),
          createElement(Route, { path: "/path", element: createElement("div", null, "Path") }),
        ),
      ),
    );

    const bossProblems = bjtsChapter.lessons[4]!.problems!;
    for (const problem of bossProblems) {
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

    await waitFor(() => expect(progressStore.get().lessons).toContain("bjts/boss-driver-stage"));
    expect(progressStore.get().badges).toContain("bjts");
    expect(progressStore.get().xp).toBe(startXp);
  }, 15000);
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
  const lesson = bjtsChapter.lessons.find((item) => item.id === lessonId);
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
