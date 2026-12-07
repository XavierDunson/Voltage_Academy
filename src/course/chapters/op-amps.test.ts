// @vitest-environment jsdom
import { createElement } from "react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import badgeSvg from "../../../public/art/chapter-19/badge.svg?raw";
import bossSensorSvg from "../../../public/art/chapter-19/boss-sensor.svg?raw";
import goldenRulesSvg from "../../../public/art/chapter-19/golden-rules.svg?raw";
import invertingAmpSvg from "../../../public/art/chapter-19/inverting-amp.svg?raw";
import noninvertingAmpSvg from "../../../public/art/chapter-19/noninverting-amp.svg?raw";
import summingDiffSvg from "../../../public/art/chapter-19/summing-diff.svg?raw";
import { gradeAnswer, toleranceFor, within } from "../../lib/answers";
import { evalWithVars } from "../../lib/expr";
import { fill, formatNum, formatQty } from "../../lib/format";
import {
  cascadedGain,
  clampToRails,
  differenceOutput,
  invertingGain,
  invertingOutput,
  nonInvertingGain,
  nonInvertingOutput,
  summingOutput,
} from "../../lib/opamp";
import { bossBonusFor, createStore, progressStore, xpForHints } from "../../lib/progress";
import { makeRng } from "../../lib/rng";
import { solveDC } from "../../lib/solver";
import { LessonPage } from "../../ui/screens";
import { presentationFor, unitFor } from "../../ui/theme/units";
import { CHAPTERS, isLessonOpen, lessonKey } from "../catalog";
import type { ChoiceStep, NumStep, Problem } from "../types";
import {
  BOSS_CASCADE_SETS,
  BOSS_CLIP_SETS,
  BUFFER_LOAD_SETS,
  BUFFER_SAG_SETS,
  DIFF_AMP_SETS,
  INVERTING_NEG_SETS,
  INVERTING_SETS,
  NONINV_CURRENT_SETS,
  NONINV_SETS,
  OP_AMPS_BOSS_BONUS,
  OP_AMPS_FOOTER,
  opAmpsChapter,
  SUMMING_RAIL_SETS,
} from "./op-amps";

const HERO_SVGS = [goldenRulesSvg, invertingAmpSvg, noninvertingAmpSvg, summingDiffSvg, bossSensorSvg];
const ALL_SVGS = [...HERO_SVGS, badgeSvg];
const RESERVED_VAR_NAMES = new Set(["e", "pi", "tau", "theta", "sin", "cos", "tan", "log", "ln", "exp", "abs", "sqrt"]);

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

afterEach(() => cleanup());
beforeEach(() => progressStore.reset());

describe("chapter 19 metadata, placement, and tone", () => {
  it("mounts op-amps in Unit B after superposition and before efields", () => {
    const ids = CHAPTERS.map((chapter) => chapter.id);
    expect(ids.filter((id) => id === "op-amps")).toEqual(["op-amps"]);
    expect(ids.indexOf("op-amps")).toBeGreaterThan(ids.indexOf("flip-flops-fsm"));
    expect(ids.indexOf("op-amps")).toBeGreaterThan(ids.indexOf("superposition"));
    expect(ids.indexOf("op-amps")).toBeLessThan(ids.indexOf("efields"));

    expect(opAmpsChapter.number).toBe(19);
    expect(opAmpsChapter.title).toBe("Operational amplifiers");
    expect(opAmpsChapter.badge).toBe("Feedback Crafter");
    expect(opAmpsChapter.art).toBe("oa-golden");
    expect(opAmpsChapter.topics).toEqual([
      "Golden rules & buffer",
      "Inverting amplifier",
      "Non-inverting amplifier",
      "Summing, difference & rails",
    ]);
    expect(unitFor("op-amps")).toBe("B");

    const pres = presentationFor("op-amps");
    expect(pres).toBeDefined();
    expect(pres?.gateSolution).toBe(true);
    expect(pres?.bossBonus).toBe(OP_AMPS_BOSS_BONUS);
    expect(pres?.badgeTitle).toBe("Feedback Crafter");
    expect(pres?.footer).toBe(OP_AMPS_FOOTER);
    expect(OP_AMPS_FOOTER).toBe("Voltage Academy is a practice companion to your college coursework, not a replacement for it.");
  });

  it("ships five playable lessons in order with opamp schematics and >=4 boss steps", () => {
    expect(opAmpsChapter.lessons.map((lesson) => lesson.id)).toEqual([
      "ideal-op-amp-rules",
      "inverting-amp",
      "non-inverting-amp",
      "summing-and-diff",
      "boss-sensor-front-end",
    ]);
    expect(opAmpsChapter.lessons.every((lesson) => lesson.kind === "play")).toBe(true);
    expect(opAmpsChapter.lessons.filter((lesson) => lesson.boss)).toHaveLength(1);
    expect(opAmpsChapter.lessons.at(-1)?.boss).toBe(true);
    expect(opAmpsChapter.lessons.at(-1)?.problems?.[0]?.steps.length).toBeGreaterThanOrEqual(4);

    const expectedArt = ["oa-golden", "oa-inverting", "oa-noninverting", "oa-summing", "oa-boss"];
    opAmpsChapter.lessons.forEach((lesson, idx) => {
      expect(lesson.blocks?.some((block) => block.type === "art" && block.art === expectedArt[idx])).toBe(true);
      expect(lesson.problems?.length ?? 0).toBeGreaterThanOrEqual(2);
      for (const problem of lesson.problems ?? []) {
        expect(problem.schematic).toBeDefined();
        const spec = problem.schematic!(problem.generate(makeRng(1)));
        expect(spec.kind).toBe("opamp");
        expect(spec.opAmp).toBeDefined();
      }
    });

    const corpus = JSON.stringify({ chapter: opAmpsChapter, presentation: presentationFor("op-amps") });
    expect(corpus).toContain(OP_AMPS_FOOTER);
    expect(corpus).not.toMatch(/\b(UAH|Calhoun|MIT|Stanford|Harvard|EE\s?\d{3}|CPE\s?\d{3}|MA\s?\d{3}|PH\s?\d{3})\b/i);
    expect(corpus).not.toMatch(/on this browser|in this browser|this browser|localStorage|saved locally/i);
    expect(corpus).not.toMatch(/\*\*|`/);
  });

  it("gates op-amps behind its predecessor boss and gates the next chapter behind boss-sensor-front-end", () => {
    const first = opAmpsChapter.lessons[0]!;
    const opIndex = CHAPTERS.findIndex((c) => c.id === "op-amps");
    const prevWithBoss = [...CHAPTERS.slice(0, opIndex)]
      .reverse()
      .find((c) => c.number < opAmpsChapter.number && c.lessons.some((l) => l.boss))!;
    const prevBoss = prevWithBoss.lessons.find((l) => l.boss)!;
    const prevBossKey = lessonKey(prevWithBoss.id, prevBoss.id);
    const nextChapter = CHAPTERS[opIndex + 1]!;

    expect(isLessonOpen(opAmpsChapter, first, [])).toBe(false);
    expect(isLessonOpen(opAmpsChapter, first, [prevBossKey])).toBe(true);
    expect(isLessonOpen(nextChapter, nextChapter.lessons[0]!, [prevBossKey])).toBe(false);
    expect(isLessonOpen(nextChapter, nextChapter.lessons[0]!, ["op-amps/boss-sensor-front-end"])).toBe(true);
  });
});

describe("chapter 19 tutor rules over 40 seeds", () => {
  it("uses safe variable names, 3 non-leaking hints, distinct targeted mistakes, and zero raw $ in hints or mistakes", () => {
    for (const lesson of opAmpsChapter.lessons) {
      for (const problem of lesson.problems ?? []) {
        expect(problem.steps.length).toBeGreaterThan(0);
        for (let seed = 1; seed <= 40; seed += 1) {
          const vars = problem.generate(makeRng(seed));
          for (const [key, val] of Object.entries(vars)) {
            expect(RESERVED_VAR_NAMES.has(key.toLowerCase()), `${problem.id} uses reserved var ${key}`).toBe(false);
            expect(Number.isFinite(val), `${problem.id} var ${key} finite`).toBe(true);
          }

          for (const step of problem.steps) {
            expect(step.hints).toHaveLength(3);
            expect(step.solution.trim().length).toBeGreaterThan(10);
            const filledHints = step.hints.map((h) => fill(h, vars));
            for (const h of filledHints) {
              expect(h.trim().length).toBeGreaterThan(10);
              expect(h, `${lesson.id}/${problem.id}/${step.id} hint has $`).not.toContain("$");
            }

            if (step.kind === "number") {
              const numStep = step as NumStep;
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

                const filledMsg = fill(mistake.message, vars);
                const miss = gradeAnswer(String(wrongVal), expected, { unit: numStep.unit, abs }, [
                  { value: wrongVal, message: filledMsg },
                ]);
                expect(miss.status).toBe("wrong");
                if (miss.status === "wrong") expect(miss.message).toBe(filledMsg);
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
                  expect(
                    hintText.includes(formatQty(expected, numStep.unit)),
                    `${numStep.id} hint ${idx + 1} leaked formatted qty: "${hintText}"`,
                  ).toBe(false);
                }
              });
            } else {
              const choiceStep = step as ChoiceStep;
              expect(choiceStep.choices.some((c) => c.id === choiceStep.correct)).toBe(true);
              for (const c of choiceStep.choices) {
                expect(c.label, `${choiceStep.id} choice ${c.id} has $`).not.toContain("$");
                if (c.id === choiceStep.correct) continue;
                expect(choiceStep.wrong[c.id]?.trim().length).toBeGreaterThan(10);
                expect(choiceStep.wrong[c.id]).not.toContain("$");
              }
              const correctChoice = choiceStep.choices.find((c) => c.id === choiceStep.correct)!;
              const hint3Lower = filledHints[2]!.toLowerCase();
              expect(hint3Lower.includes(correctChoice.label.toLowerCase())).toBe(false);
            }
          }
        }
      }
    }
  });
});

describe("chapter 19 independent op-amp solver & nodal circuit verification", () => {
  it("verifies Lesson 1 worked example and buffer divider problems against opamp.ts and solveDC", () => {
    // Worked check: 12 V, 600 Ω / 300 Ω, 300 Ω load -> unloaded 4 V, sagged 2.4 V, IL = 4/300 A
    const sagged = solveDC({
      ground: "gnd",
      elements: [
        { id: "Vs", kind: "V", plus: "src", minus: "gnd", volts: 12 },
        { id: "R1", kind: "R", a: "src", b: "tap", ohms: 600 },
        { id: "R2", kind: "R", a: "tap", b: "gnd", ohms: 300 },
        { id: "RL", kind: "R", a: "tap", b: "gnd", ohms: 300 },
      ],
    });
    expect(sagged.ok).toBe(true);
    if (sagged.ok) expect(sagged.nodes.tap).toBeCloseTo(2.4, 9);

    const sagProb = getProblem("ideal-op-amp-rules", "buffer-divider-sag");
    for (const s of BUFFER_SAG_SETS) {
      const loaded = solveDC({
        ground: "gnd",
        elements: [
          { id: "Vs", kind: "V", plus: "src", minus: "gnd", volts: s.Vs },
          { id: "R1", kind: "R", a: "src", b: "tap", ohms: s.R1 },
          { id: "R2", kind: "R", a: "tap", b: "gnd", ohms: s.R2 },
          { id: "RL", kind: "R", a: "tap", b: "gnd", ohms: s.RL },
        ],
      });
      const unloaded = solveDC({
        ground: "gnd",
        elements: [
          { id: "Vs", kind: "V", plus: "src", minus: "gnd", volts: s.Vs },
          { id: "R1", kind: "R", a: "src", b: "tap", ohms: s.R1 },
          { id: "R2", kind: "R", a: "tap", b: "gnd", ohms: s.R2 },
        ],
      });
      expect(loaded.ok && unloaded.ok).toBe(true);
      if (!loaded.ok || !unloaded.ok) continue;

      expect(evalWithVars(getNumStep(sagProb, "unbuffered-v").expect, s)).toBeCloseTo(loaded.nodes.tap!, 9);
      const bufV = evalWithVars(getNumStep(sagProb, "buffered-v").expect, s);
      expect(bufV).toBeCloseTo(unloaded.nodes.tap!, 9);
      expect(bufV).toBeCloseTo(nonInvertingOutput(unloaded.nodes.tap!, 1, 0), 9);
    }

    const loadProb = getProblem("ideal-op-amp-rules", "buffer-load-isolation");
    for (const s of BUFFER_LOAD_SETS) {
      const unloaded = solveDC({
        ground: "gnd",
        elements: [
          { id: "Vs", kind: "V", plus: "src", minus: "gnd", volts: s.Vs },
          { id: "R1", kind: "R", a: "src", b: "tap", ohms: s.R1 },
          { id: "R2", kind: "R", a: "tap", b: "gnd", ohms: s.R2 },
        ],
      });
      expect(unloaded.ok).toBe(true);
      if (!unloaded.ok) continue;

      const vOut = evalWithVars(getNumStep(loadProb, "vout").expect, s);
      expect(vOut).toBeCloseTo(nonInvertingOutput(unloaded.nodes.tap!, 1, 0), 9);
      expect(evalWithVars(getNumStep(loadProb, "iload").expect, s)).toBeCloseTo(vOut / s.RL, 9);
      expect(evalWithVars(getNumStep(loadProb, "idiv").expect, s)).toBeCloseTo(unloaded.currents.R1!, 9);
    }
  });

  it("verifies Lesson 2 inverting amplifier steps against invertingGain, invertingOutput, and virtual-ground KCL", () => {
    const p1 = getProblem("inverting-amp", "inv-kcl-gain");
    for (const s of INVERTING_SETS) {
      const iIn = evalWithVars(getNumStep(p1, "iin").expect, s);
      const gain = evalWithVars(getNumStep(p1, "gain").expect, s);
      const vOut = evalWithVars(getNumStep(p1, "vout").expect, s);

      expect(gain).toBeCloseTo(invertingGain(s.rIn, s.rF), 9);
      expect(vOut).toBeCloseTo(invertingOutput(s.vIn, s.rIn, s.rF), 9);
      expect(iIn).toBeCloseTo(s.vIn / s.rIn, 9);
      // KCL at V- = 0: Vin/Rin + Vout/Rf = 0
      expect(iIn + vOut / s.rF).toBeCloseTo(0, 9);
    }

    const p2 = getProblem("inverting-amp", "inv-negative-and-rin");
    for (const s of INVERTING_NEG_SETS) {
      const vOut = evalWithVars(getNumStep(p2, "vout").expect, s);
      const rStage = evalWithVars(getNumStep(p2, "rstage").expect, s);
      const iFb = evalWithVars(getNumStep(p2, "ifb").expect, s);

      expect(vOut).toBeCloseTo(invertingOutput(s.vIn, s.rIn, s.rF), 9);
      expect(vOut).toBeGreaterThan(0);
      expect(rStage).toBeCloseTo(s.rIn, 9);
      expect(iFb).toBeCloseTo(vOut / s.rF, 9);
    }
  });

  it("verifies Lesson 3 non-inverting amplifier steps against nonInvertingGain, nonInvertingOutput, and feedback divider", () => {
    const p1 = getProblem("non-inverting-amp", "noninv-divider-gain");
    for (const s of NONINV_SETS) {
      const gain = evalWithVars(getNumStep(p1, "gain").expect, s);
      const vOut = evalWithVars(getNumStep(p1, "vout").expect, s);

      expect(gain).toBeCloseTo(nonInvertingGain(s.rG, s.rF), 9);
      expect(vOut).toBeCloseTo(nonInvertingOutput(s.vIn, s.rG, s.rF), 9);
      // Golden rule V- = Vout * Rg / (Rg + Rf) == Vin
      expect((vOut * s.rG) / (s.rG + s.rF)).toBeCloseTo(s.vIn, 9);
    }

    const p2 = getProblem("non-inverting-amp", "noninv-feedback-current");
    for (const s of NONINV_CURRENT_SETS) {
      const vOut = evalWithVars(getNumStep(p2, "vout").expect, s);
      const iFb = evalWithVars(getNumStep(p2, "ifb").expect, s);

      expect(vOut).toBeCloseTo(nonInvertingOutput(s.vIn, s.rG, s.rF), 9);
      expect(iFb).toBeCloseTo(vOut / (s.rF + s.rG), 9);
      expect(iFb).toBeCloseTo(s.vIn / s.rG, 9);
    }
  });

  it("verifies Lesson 4 summing, difference, and rail clipping against summingOutput, differenceOutput, and clampToRails", () => {
    const sumProb = getProblem("summing-and-diff", "summing-mixer-rails");
    for (const s of SUMMING_RAIL_SETS) {
      const iSum = evalWithVars(getNumStep(sumProb, "isum").expect, s);
      const vIdeal = evalWithVars(getNumStep(sumProb, "v-ideal").expect, s);
      const vClamped = evalWithVars(getNumStep(sumProb, "v-clamped").expect, s);

      expect(vIdeal).toBeCloseTo(
        summingOutput(
          [
            { v: s.v1, r: s.r1 },
            { v: s.v2, r: s.r2 },
          ],
          s.rF,
        ),
        9,
      );
      expect(iSum + vIdeal / s.rF).toBeCloseTo(0, 9);

      const clamped = clampToRails(vIdeal, -s.railV, s.railV);
      expect(clamped.saturated).toBe(true);
      expect(vClamped).toBeCloseTo(clamped.vOut, 9);
    }

    const diffProb = getProblem("summing-and-diff", "diff-amp-balanced");
    for (const s of DIFF_AMP_SETS) {
      const vPlus = evalWithVars(getNumStep(diffProb, "vplus").expect, s);
      const vOut = evalWithVars(getNumStep(diffProb, "vout").expect, s);

      const plusDiv = solveDC({
        ground: "gnd",
        elements: [
          { id: "V2", kind: "V", plus: "in2", minus: "gnd", volts: s.v2 },
          { id: "R1", kind: "R", a: "in2", b: "vp", ohms: s.r1 },
          { id: "Rf", kind: "R", a: "vp", b: "gnd", ohms: s.rF },
        ],
      });
      expect(plusDiv.ok).toBe(true);
      if (plusDiv.ok) expect(vPlus).toBeCloseTo(plusDiv.nodes.vp!, 9);

      const expected = differenceOutput(s.v1, s.v2, s.r1, s.rF);
      expect(vOut).toBeCloseTo(expected, 9);
      const clamped = clampToRails(expected, -s.railV, s.railV);
      expect(clamped.saturated).toBe(false);
      expect(clamped.vOut).toBeCloseTo(vOut, 9);
    }
  });

  it("verifies Lesson 5 boss cascade and rail overload against differenceOutput, nonInvertingGain, cascadedGain, and clampToRails", () => {
    const p1 = getProblem("boss-sensor-front-end", "boss-bridge-diff-cascade");
    for (const s of BOSS_CASCADE_SETS) {
      const av1 = evalWithVars(getNumStep(p1, "av1").expect, s);
      const vMid = evalWithVars(getNumStep(p1, "vmid").expect, s);
      const aTotal = evalWithVars(getNumStep(p1, "atotal").expect, s);
      const iF2 = evalWithVars(getNumStep(p1, "if2").expect, s);
      const vOut = evalWithVars(getNumStep(p1, "vout").expect, s);

      expect(av1).toBeCloseTo(s.rF1 / s.r1, 9);
      expect(vMid).toBeCloseTo(differenceOutput(s.v1, s.v2, s.r1, s.rF1), 9);

      const av2 = nonInvertingGain(s.rG, s.rF2);
      expect(aTotal).toBeCloseTo(cascadedGain([av1, av2]), 9);

      const idealOut = nonInvertingOutput(vMid, s.rG, s.rF2);
      const clamped = clampToRails(idealOut, -s.railV, s.railV);
      expect(clamped.saturated).toBe(false);
      expect(vOut).toBeCloseTo(clamped.vOut, 9);
      expect(iF2).toBeCloseTo(vOut / (s.rF2 + s.rG), 9);
      expect(iF2).toBeCloseTo(vMid / s.rG, 9);
    }

    const p2 = getProblem("boss-sensor-front-end", "boss-stage2-rail-limit");
    for (const s of BOSS_CLIP_SETS) {
      const av2 = evalWithVars(getNumStep(p2, "av2").expect, s);
      const vIdeal = evalWithVars(getNumStep(p2, "v-ideal").expect, s);
      const vClamped = evalWithVars(getNumStep(p2, "v-clamped").expect, s);

      expect(av2).toBeCloseTo(nonInvertingGain(s.rG, s.rF2), 9);
      expect(vIdeal).toBeCloseTo(nonInvertingOutput(s.vMid, s.rG, s.rF2), 9);
      const clamped = clampToRails(vIdeal, -s.railV, s.railV);
      expect(clamped.saturated).toBe(true);
      expect(vClamped).toBeCloseTo(clamped.vOut, 9);
      expect(vClamped).toBeCloseTo(s.railV, 9);
    }
  });
});

describe("chapter 19 play-through, XP voiding, boss bonus gating, and reload persistence", () => {
  it("voids XP on Show me, gates bossBonusFor cleanly, and persists Feedback Crafter badge after reload", () => {
    expect(xpForHints(0, true)).toBe(0);
    expect(bossBonusFor(OP_AMPS_BOSS_BONUS, false)).toBe(0);
    expect(bossBonusFor(OP_AMPS_BOSS_BONUS, true)).toBe(OP_AMPS_BOSS_BONUS);

    const storage = memory();
    const store = createStore(storage);
    store.noteReveal();
    store.award("op-amps/ideal-op-amp-rules:shown:1", xpForHints(2, true));
    expect(store.get().xp).toBe(0);

    let expected = 0;
    for (const lesson of opAmpsChapter.lessons) {
      for (const problem of lesson.problems ?? []) {
        const gain = problem.steps.length * 24;
        expected += gain;
        store.award(`${lessonKey("op-amps", lesson.id)}:${problem.id}:1`, gain);
      }
      store.completeLesson(lessonKey("op-amps", lesson.id), lesson.boss ? "op-amps" : undefined);
    }
    const bonus = bossBonusFor(OP_AMPS_BOSS_BONUS, true);
    store.award(`${lessonKey("op-amps", "boss-sensor-front-end")}:boss-bonus`, bonus);
    expected += bonus;

    const reloaded = createStore(storage);
    expect(reloaded.get().xp).toBe(expected);
    expect(reloaded.get().badges).toContain("op-amps");
    expect(reloaded.get().lessons).toContain("op-amps/boss-sensor-front-end");
  });

  it("withholds boss bonus in LessonPage when every boss step uses Show me", async () => {
    const user = userEvent.setup();
    const opIndex = CHAPTERS.findIndex((c) => c.id === "op-amps");
    const prevWithBoss = [...CHAPTERS.slice(0, opIndex)]
      .reverse()
      .find((c) => c.number < opAmpsChapter.number && c.lessons.some((l) => l.boss))!;
    const prevBoss = prevWithBoss.lessons.find((l) => l.boss)!;

    progressStore.completeLesson(lessonKey(prevWithBoss.id, prevBoss.id));
    for (const lesson of opAmpsChapter.lessons.slice(0, 4)) {
      progressStore.completeLesson(lessonKey("op-amps", lesson.id));
    }
    const startXp = progressStore.get().xp;

    render(
      createElement(
        MemoryRouter,
        { initialEntries: ["/learn/op-amps/boss-sensor-front-end"] },
        createElement(
          Routes,
          null,
          createElement(Route, { path: "/learn/:chapterId/:lessonId", element: createElement(LessonPage) }),
          createElement(Route, { path: "/path", element: createElement("div", null, "Path") }),
        ),
      ),
    );

    const bossProblems = opAmpsChapter.lessons[4]!.problems!;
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

    await waitFor(() => expect(progressStore.get().lessons).toContain("op-amps/boss-sensor-front-end"));
    expect(progressStore.get().badges).toContain("op-amps");
    expect(progressStore.get().xp).toBe(startXp);
  }, 15000);
});

describe("chapter 19 SVG and art brief compliance", () => {
  it("ships original token-styled SVGs with role=img, aria-label, >19< chip, OA badge, and zero raw colors", () => {
    for (const svg of ALL_SVGS) {
      expect(svg).toContain('role="img"');
      expect(svg).toContain('aria-label="');
      expect(svg).toContain("var(--accent)");
      expect(svg).toContain("var(--ink)");
      expect(svg).not.toMatch(/#[0-9a-fA-F]{3,8}/);
      expect(svg).not.toMatch(/\brgba?\s*\(/i);
      expect(svg).not.toMatch(/<script/i);
      expect(svg).not.toMatch(/UAH|Calhoun|EE\s?\d|MA\s?\d/i);
    }
    for (const hero of HERO_SVGS) {
      expect(hero).toContain(">19<");
    }
    expect(badgeSvg).toContain(">OA<");
  });

  it("documents every chapter 19 scene and Feedback Crafter badge in art-briefs/chapter-19.md", async () => {
    const fsId = "node:fs";
    const { readFileSync } = (await import(/* @vite-ignore */ fsId)) as {
      readFileSync: (file: string, encoding: string) => string;
    };
    const brief = readFileSync("art-briefs/chapter-19.md", "utf8");
    for (const file of [
      "golden-rules.svg",
      "inverting-amp.svg",
      "noninverting-amp.svg",
      "summing-diff.svg",
      "boss-sensor.svg",
      "badge.svg",
    ]) {
      expect(brief).toContain(file);
    }
    expect(brief).toContain("Feedback Crafter");
    expect(brief).not.toMatch(/\b(UAH|Calhoun|EE\s?\d{3}|MA\s?\d{3})\b/i);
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
  const lesson = opAmpsChapter.lessons.find((item) => item.id === lessonId);
  const found = lesson?.problems?.find((item) => item.id === problemId);
  if (!found) throw new Error(`${lessonId}/${problemId}`);
  return found;
}

function getNumStep(item: Problem, id: string): NumStep {
  const step = item.steps.find((entry) => entry.id === id);
  if (!step || step.kind !== "number") throw new Error(id);
  return step;
}
