// @vitest-environment jsdom
import { createElement } from "react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import badgeSvg from "../../../public/art/chapter-18/badge.svg?raw";
import bossMixerSvg from "../../../public/art/chapter-18/boss-mixer.svg?raw";
import linearitySvg from "../../../public/art/chapter-18/linearity.svg?raw";
import mixedSourcesSvg from "../../../public/art/chapter-18/mixed-sources.svg?raw";
import sourceTransformSvg from "../../../public/art/chapter-18/source-transform.svg?raw";
import twoSourcesSvg from "../../../public/art/chapter-18/two-sources.svg?raw";
import { gradeAnswer, toleranceFor, within } from "../../lib/answers";
import { evalWithVars } from "../../lib/expr";
import { fill, formatNum, formatQty } from "../../lib/format";
import { bossBonusFor, createStore, progressStore, xpForHints } from "../../lib/progress";
import { makeRng } from "../../lib/rng";
import { solveDC, type Element } from "../../lib/solver";
import {
  dualSourceWithLoad,
  mixedSourceNode,
  sourceTransformItoV,
  sourceTransformVtoI,
  twoVoltageContribution,
} from "../../lib/superposition";
import { LessonPage, ProgressPage } from "../../ui/screens";
import { presentationFor, unitFor } from "../../ui/theme/units";
import { CHAPTERS, isLessonOpen, lessonKey } from "../catalog";
import type { ChoiceStep, NumStep, Problem } from "../types";
import {
  BOSS_MIXER_SETS,
  LADDER_SCALE_SETS,
  MIXED_SOURCE_SETS,
  SCALING_SETS,
  SUPERPOSITION_BOSS_BONUS,
  SUPERPOSITION_FOOTER,
  superpositionChapter,
  TRANSFORM_I_TO_V_SETS,
  TWO_VOLTAGE_CURRENT_SETS,
  TWO_VOLTAGE_SETS,
} from "./superposition";

const HERO_SVGS = [linearitySvg, twoSourcesSvg, mixedSourcesSvg, sourceTransformSvg, bossMixerSvg];
const ALL_SVGS = [...HERO_SVGS, badgeSvg];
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
  "is",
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

const SUPER: Record<string, string> = {
  "⁰": "0",
  "¹": "1",
  "²": "2",
  "³": "3",
  "⁴": "4",
  "⁵": "5",
  "⁶": "6",
  "⁷": "7",
  "⁸": "8",
  "⁹": "9",
  "⁻": "-",
  "⁺": "+",
};

function statedNumbers(text: string): number[] {
  const found: number[] = [];
  const consumed = new Array(text.length).fill(false);
  const mark = (start: number, end: number, value: number) => {
    if (consumed.slice(start, end).some(Boolean)) return;
    for (let i = start; i < end; i++) consumed[i] = true;
    if (Number.isFinite(value)) found.push(value);
  };
  const sci = /(\d+(?:\.\d+)?)\s*(?:×|x|\*)\s*10\s*(?:\^)?\s*([⁻⁺]?[⁰¹²³⁴⁵⁶⁷⁸⁹+-]?\d*)/gi;
  for (const match of text.matchAll(sci)) {
    const expRaw = match[2] ?? "";
    const exp = [...expRaw].map((ch) => SUPER[ch] ?? ch).join("");
    if (!exp || exp === "-" || exp === "+") continue;
    mark(match.index ?? 0, (match.index ?? 0) + match[0].length, Number(match[1]) * 10 ** Number(exp));
  }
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

function twoVoltageElements(v1: number, v2: number, r1: number, rMid: number, r2: number): Element[] {
  return [
    { id: "V1", kind: "V", plus: "left", minus: "gnd", volts: v1 },
    { id: "V2", kind: "V", plus: "right", minus: "gnd", volts: v2 },
    { id: "R1", kind: "R", a: "left", b: "n", ohms: r1 },
    { id: "Rm", kind: "R", a: "n", b: "gnd", ohms: rMid },
    { id: "R2", kind: "R", a: "right", b: "n", ohms: r2 },
  ];
}

function mixedElements(vs: number, iSrc: number, rLeft: number, rMid: number, rLoad?: number): Element[] {
  const elements: Element[] = [
    { id: "Vs", kind: "V", plus: "left", minus: "gnd", volts: vs },
    { id: "Rleft", kind: "R", a: "left", b: "n", ohms: rLeft },
    { id: "Rmid", kind: "R", a: "n", b: "gnd", ohms: rMid },
    { id: "Is", kind: "I", from: "gnd", to: "n", amps: iSrc },
  ];
  if (rLoad !== undefined) {
    elements.push({ id: "RL", kind: "R", a: "n", b: "gnd", ohms: rLoad });
  }
  return elements;
}

function currentSrcElements(iSrc: number, r1: number, r2: number, r3: number): Element[] {
  return [
    { id: "Is", kind: "I", from: "gnd", to: "n1", amps: iSrc },
    { id: "R1", kind: "R", a: "n1", b: "gnd", ohms: r1 },
    { id: "R2", kind: "R", a: "n1", b: "a", ohms: r2 },
    { id: "R3", kind: "R", a: "a", b: "gnd", ohms: r3 },
  ];
}

afterEach(() => cleanup());
beforeEach(() => progressStore.reset());

describe("chapter 18 metadata, placement, and tone", () => {
  it("mounts chapter 18 after flip-flops-fsm and before efields with Unit B mapping", () => {
    const ids = CHAPTERS.map((chapter) => chapter.id);
    expect(ids.filter((id) => id === "superposition")).toEqual(["superposition"]);
    expect(ids.indexOf("superposition")).toBeGreaterThan(ids.indexOf("flip-flops-fsm"));
    expect(ids.indexOf("superposition")).toBeGreaterThan(ids.indexOf("accumulation"));
    expect(ids.indexOf("superposition")).toBeLessThan(ids.indexOf("efields"));

    expect(superpositionChapter.id).toBe("superposition");
    expect(superpositionChapter.number).toBe(18);
    expect(superpositionChapter.title).toBe("Superposition and source transforms");
    expect(superpositionChapter.art).toBe("sup-linearity");
    expect(superpositionChapter.badge).toBe("Linear Splitter");
    expect(superpositionChapter.topics).toEqual([
      "Linearity & scaling",
      "Superposition",
      "Source transformations",
      "Why power doesn't superpose",
    ]);
    expect(unitFor("superposition")).toBe("B");

    const pres = presentationFor("superposition");
    expect(pres?.gateSolution).toBe(true);
    expect(pres?.bossBonus).toBe(SUPERPOSITION_BOSS_BONUS);
    expect(SUPERPOSITION_BOSS_BONUS).toBe(48);
    expect(pres?.badgeTitle).toBe("Linear Splitter");
    expect(pres?.footer).toBe(SUPERPOSITION_FOOTER);
    expect(SUPERPOSITION_FOOTER).toBe(
      "Voltage Academy is a practice companion to your college coursework, not a replacement for it.",
    );
  });

  it("ships five playable lessons in order with a 4+ step boss and clean tone", () => {
    expect(superpositionChapter.lessons.map((l) => l.id)).toEqual([
      "linearity-scaling",
      "superposition-two-sources",
      "mixed-sources-superposition",
      "source-transformation",
      "boss-dual-supply-mixer",
    ]);
    expect(superpositionChapter.lessons.every((l) => l.kind === "play")).toBe(true);
    expect(superpositionChapter.lessons.filter((l) => l.boss)).toHaveLength(1);
    expect(superpositionChapter.lessons.at(-1)?.boss).toBe(true);
    expect(superpositionChapter.lessons.at(-1)?.problems?.[0]?.steps.length).toBeGreaterThanOrEqual(4);

    for (const lesson of superpositionChapter.lessons.slice(0, 4)) {
      expect(lesson.problems?.length).toBeGreaterThanOrEqual(2);
      expect(lesson.blocks?.some((b) => b.type === "art")).toBe(true);
    }
    expect(superpositionChapter.lessons[4]?.blocks?.some((b) => b.type === "art")).toBe(true);

    const corpus = JSON.stringify({
      chapter: superpositionChapter,
      presentation: presentationFor("superposition"),
    });
    expect(corpus).toContain(SUPERPOSITION_FOOTER);
    expect(corpus).not.toMatch(/\b(UAH|Calhoun|EE\s?\d{3}|CPE\s?\d{3}|MA\s?\d{3}|PH\s?\d{3})\b/i);
    expect(corpus).not.toMatch(/on this browser|in this browser|localStorage/i);
    expect(corpus).not.toMatch(/\*\*|`/);
  });

  it("gates chapter 18 behind the preceding boss and gates the next chapter behind boss-dual-supply-mixer", () => {
    const ids = CHAPTERS.map((chapter) => chapter.id);
    const first = superpositionChapter.lessons[0]!;
    const nextChapter = CHAPTERS[ids.indexOf("superposition") + 1]!;
    const prevWithBoss = [...CHAPTERS]
      .reverse()
      .find((c) => c.number < superpositionChapter.number && c.lessons.some((l) => l.boss))!;
    const prevBossKey = lessonKey(prevWithBoss.id, prevWithBoss.lessons.find((l) => l.boss)!.id);

    expect(isLessonOpen(superpositionChapter, first, [])).toBe(false);
    expect(isLessonOpen(superpositionChapter, first, [prevBossKey])).toBe(true);
    expect(isLessonOpen(nextChapter, nextChapter.lessons[0]!, [prevBossKey])).toBe(false);
    expect(isLessonOpen(nextChapter, nextChapter.lessons[0]!, ["superposition/boss-dual-supply-mixer"])).toBe(true);
  });
});

describe("chapter 18 tutor rules over 40 seeds", () => {
  it("enforces safe var names, clean formatting, non-leaking hints 1-3, targeted mistakes, and valid schematics", () => {
    for (const lesson of superpositionChapter.lessons) {
      for (const problem of lesson.problems ?? []) {
        expect(problem.steps.length).toBeGreaterThan(0);
        for (let seed = 1; seed <= 40; seed++) {
          const vars = problem.generate(makeRng(seed));
          for (const [key, val] of Object.entries(vars)) {
            expect(RESERVED_VAR_NAMES.has(key.toLowerCase()), `${problem.id} uses reserved var ${key}`).toBe(false);
            expect(Number.isFinite(val), `${problem.id} var ${key} finite`).toBe(true);
          }

          const stripLatexBraces = (s: string) => s.replace(/\\text\{[^}]*\}/g, "").replace(/[_^]\{[^}]*\}/g, "");
          expect(stripLatexBraces(fill(problem.intro, vars))).not.toMatch(/\{[A-Za-z_][A-Za-z0-9_]*\}/);

          if (problem.schematic) {
            const spec = problem.schematic(vars);
            expect(["vsplit", "combo", "two-sources", "superposition-mix", "current-src"]).toContain(spec.kind);
            if (spec.kind === "superposition-mix") {
              expect(spec.superpositionMix).toBeDefined();
              expect(spec.superpositionMix?.rLeft).toBeGreaterThan(0);
              expect(spec.superpositionMix?.rMid).toBeGreaterThan(0);
            }
          }

          for (const step of problem.steps) {
            expect(step.hints).toHaveLength(3);
            expect(step.solution.trim().length).toBeGreaterThan(10);
            expect(stripLatexBraces(fill(step.prompt, vars))).not.toMatch(/\{[A-Za-z_][A-Za-z0-9_]*\}/);
            expect(stripLatexBraces(fill(step.solution, vars))).not.toMatch(/\{[A-Za-z_][A-Za-z0-9_]*\}/);

            const filledHints = step.hints.map((h) => fill(h, vars));
            for (const h of filledHints) {
              expect(h.trim().length).toBeGreaterThan(10);
              expect(h, `${lesson.id}/${problem.id}/${step.id} hint has $`).not.toContain("$");
              expect(h, `${lesson.id}/${problem.id}/${step.id} hint has unresolved var`).not.toMatch(
                /\{[A-Za-z_][A-Za-z0-9_]*\}/,
              );
            }

            if (step.kind === "number") {
              const numStep = step as NumStep;
              const expected = evalWithVars(numStep.expect, vars);
              const abs = numStep.abs !== undefined ? numStep.abs : toleranceFor(expected);
              expect(Number.isFinite(expected), `${lesson.id}/${problem.id}/${numStep.id} seed ${seed}`).toBe(true);
              expect(gradeAnswer(String(expected), expected, { unit: numStep.unit, abs }).status).toBe("correct");

              if (numStep.unit) {
                const qty = formatQty(expected, numStep.unit);
                expect(gradeAnswer(qty, expected, { unit: numStep.unit, abs }).status, `${numStep.id} ${qty}`).toBe(
                  "correct",
                );
              }

              expect(numStep.mistakes?.length ?? 0, `${numStep.id} mistakes`).toBeGreaterThanOrEqual(2);
              const wrongVals: number[] = [];
              for (const mistake of numStep.mistakes ?? []) {
                expect(mistake.message, `${numStep.id} mistake has $`).not.toContain("$");
                expect(mistake.message.trim().length).toBeGreaterThan(10);
                const msg = fill(mistake.message, vars);
                expect(msg).not.toMatch(/\{[A-Za-z_][A-Za-z0-9_]*\}/);
                const wrongVal = evalWithVars(mistake.value, vars);
                expect(Number.isFinite(wrongVal), `${numStep.id} mistake ${mistake.value}`).toBe(true);
                expect(
                  within(wrongVal, expected, 0.015, abs),
                  `${lesson.id}/${problem.id}/${numStep.id} mistake ${mistake.value}=${wrongVal} collided with ${expected} on seed ${seed}`,
                ).toBe(false);
                for (const prevWrong of wrongVals) {
                  expect(
                    within(wrongVal, prevWrong, 0.015, abs),
                    `${lesson.id}/${problem.id}/${numStep.id} mistake ${mistake.value}=${wrongVal} collided with prior mistake ${prevWrong} on seed ${seed}`,
                  ).toBe(false);
                }
                wrongVals.push(wrongVal);
                const miss = gradeAnswer(String(wrongVal), expected, { unit: numStep.unit, abs }, [
                  { value: wrongVal, message: msg },
                ]);
                expect(miss.status).toBe("wrong");
                if (miss.status === "wrong") expect(miss.message).toBe(msg);
              }

              // Check ALL 3 hints against expected value, formatted qty, stated numbers, and raw expect
              const givens = Object.values(vars);
              filledHints.forEach((hintText, idx) => {
                if (numStep.expect.length > 2) {
                  expect(hintText, `${numStep.id} hint ${idx + 1} leaked raw expect`).not.toContain(numStep.expect);
                }
                expect(
                  containsStandaloneNumber(hintText, expected),
                  `${lesson.id}/${problem.id}/${numStep.id} seed ${seed} hint ${idx + 1} leaked ${formatNum(expected)}: "${hintText}"`,
                ).toBe(false);
                for (const stated of statedNumbers(hintText)) {
                  const matchesAnswer = within(stated, expected, 0.015, abs);
                  const matchesGiven = givens.some((g) => within(stated, g, 0.015, toleranceFor(g)));
                  if (matchesAnswer && !matchesGiven) {
                    throw new Error(
                      `${lesson.id}/${problem.id}/${numStep.id} seed ${seed} hint ${idx + 1} stated ${stated} matching ${expected}: "${hintText}"`,
                    );
                  }
                }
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
                expect(c.label).not.toContain("$");
                expect(fill(c.label, vars)).not.toMatch(/\{[A-Za-z_][A-Za-z0-9_]*\}/);
                if (c.id === choiceStep.correct) continue;
                expect(choiceStep.wrong[c.id]?.trim().length).toBeGreaterThan(10);
                expect(choiceStep.wrong[c.id]).not.toContain("$");
                expect(fill(choiceStep.wrong[c.id]!, vars)).not.toMatch(/\{[A-Za-z_][A-Za-z0-9_]*\}/);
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

describe("chapter 18 solver library and solveDC cross-checks", () => {
  it("verifies src/lib/superposition.ts helpers directly against solveDC", () => {
    for (const s of TWO_VOLTAGE_SETS) {
      const res = twoVoltageContribution(s.V1, s.V2, s.R1, s.Rm, s.R2);
      const both = solveDC({ ground: "gnd", elements: twoVoltageElements(s.V1, s.V2, s.R1, s.Rm, s.R2) });
      const onlyV1 = solveDC({ ground: "gnd", elements: twoVoltageElements(s.V1, 0, s.R1, s.Rm, s.R2) });
      const onlyV2 = solveDC({ ground: "gnd", elements: twoVoltageElements(0, s.V2, s.R1, s.Rm, s.R2) });
      expect(both.ok && onlyV1.ok && onlyV2.ok).toBe(true);
      if (!both.ok || !onlyV1.ok || !onlyV2.ok) continue;

      expect(res.vNodeFromV1).toBeCloseTo(onlyV1.nodes.n!, 9);
      expect(res.vNodeFromV2).toBeCloseTo(onlyV2.nodes.n!, 9);
      expect(res.vNodeTotal).toBeCloseTo(res.vNodeFromV1 + res.vNodeFromV2, 9);
      expect(res.vNodeTotal).toBeCloseTo(both.nodes.n!, 9);
      expect(res.i1).toBeCloseTo(both.currents.R1!, 9);
      expect(res.i2).toBeCloseTo(both.currents.R2!, 9);
      expect(res.iMid).toBeCloseTo(both.currents.Rm!, 9);
    }

    for (const s of MIXED_SOURCE_SETS) {
      const res = mixedSourceNode(s.Vs, s.rLeft, s.rMid, s.iSrc);
      const both = solveDC({ ground: "gnd", elements: mixedElements(s.Vs, s.iSrc, s.rLeft, s.rMid) });
      const onlyV = solveDC({ ground: "gnd", elements: mixedElements(s.Vs, 0, s.rLeft, s.rMid) });
      const onlyI = solveDC({ ground: "gnd", elements: mixedElements(0, s.iSrc, s.rLeft, s.rMid) });
      expect(both.ok && onlyV.ok && onlyI.ok).toBe(true);
      if (!both.ok || !onlyV.ok || !onlyI.ok) continue;

      expect(res.vNodeFromVs).toBeCloseTo(onlyV.nodes.n!, 9);
      expect(res.vNodeFromIs).toBeCloseTo(onlyI.nodes.n!, 9);
      expect(res.vNodeTotal).toBeCloseTo(both.nodes.n!, 9);
      expect(res.iMid).toBeCloseTo(both.currents.Rmid!, 9);
    }

    for (const s of BOSS_MIXER_SETS) {
      const boss = dualSourceWithLoad(s.Vs, s.rLeft, s.iSrc, s.rMid, s.rRight);
      const mix = mixedSourceNode(s.Vs, s.rLeft, s.rMid, s.iSrc, s.rRight);
      const both = solveDC({ ground: "gnd", elements: mixedElements(s.Vs, s.iSrc, s.rLeft, s.rMid, s.rRight) });
      expect(both.ok).toBe(true);
      if (!both.ok) continue;

      expect(boss.vNodeFromVs).toBeCloseTo(mix.vNodeFromVs, 9);
      expect(boss.vNodeFromIs).toBeCloseTo(mix.vNodeFromIs, 9);
      expect(boss.vNodeTotal).toBeCloseTo(both.nodes.n!, 9);
      expect(boss.iLoad).toBeCloseTo(both.currents.RL!, 9);
      expect(boss.pLoad).toBeCloseTo(both.currents.RL! ** 2 * s.rRight, 9);
    }
  });

  it("verifies Lesson 1 scaling and assume-and-scale problems against solveDC", () => {
    const scaleProb = getProblem("linearity-scaling", "scaling-and-power-trap");
    for (const s of SCALING_SETS) {
      const baseVars = {
        ...s,
        Ibase: s.Vbase / (s.R1 + s.R2),
        P0: (s.Vbase / (s.R1 + s.R2)) ** 2 * s.R2,
        Vnew: s.kScale * s.Vbase,
      };
      const baseSolved = solveDC({
        ground: "gnd",
        elements: [
          { id: "V", kind: "V", plus: "src", minus: "gnd", volts: s.Vbase },
          { id: "R1", kind: "R", a: "src", b: "n", ohms: s.R1 },
          { id: "R2", kind: "R", a: "n", b: "gnd", ohms: s.R2 },
        ],
      });
      const scaledSolved = solveDC({
        ground: "gnd",
        elements: [
          { id: "V", kind: "V", plus: "src", minus: "gnd", volts: baseVars.Vnew },
          { id: "R1", kind: "R", a: "src", b: "n", ohms: s.R1 },
          { id: "R2", kind: "R", a: "n", b: "gnd", ohms: s.R2 },
        ],
      });
      expect(baseSolved.ok && scaledSolved.ok).toBe(true);
      if (!baseSolved.ok || !scaledSolved.ok) continue;

      expect(baseVars.Ibase).toBeCloseTo(baseSolved.currents.R2!, 9);
      expect(evalWithVars(getNumStep(scaleProb, "new-current").expect, baseVars)).toBeCloseTo(
        scaledSolved.currents.R2!,
        9,
      );
      expect(evalWithVars(getNumStep(scaleProb, "new-power").expect, baseVars)).toBeCloseTo(
        scaledSolved.currents.R2! ** 2 * s.R2,
        9,
      );
    }

    const ladderProb = getProblem("linearity-scaling", "assume-and-scale");
    for (const s of LADDER_SCALE_SETS) {
      const vTrial = evalWithVars(getNumStep(ladderProb, "v-trial").expect, s);
      const k = evalWithVars(getNumStep(ladderProb, "scale-factor").expect, s);
      const ib = evalWithVars(getNumStep(ladderProb, "real-ib").expect, s);

      const trialSolved = solveDC({
        ground: "gnd",
        elements: [
          { id: "V", kind: "V", plus: "src", minus: "gnd", volts: vTrial },
          { id: "Rs", kind: "R", a: "src", b: "n", ohms: s.Rs },
          { id: "Ra", kind: "R", a: "n", b: "gnd", ohms: s.Ra },
          { id: "Rb", kind: "R", a: "n", b: "gnd", ohms: s.Rb },
        ],
      });
      const realSolved = solveDC({
        ground: "gnd",
        elements: [
          { id: "V", kind: "V", plus: "src", minus: "gnd", volts: s.Vs },
          { id: "Rs", kind: "R", a: "src", b: "n", ohms: s.Rs },
          { id: "Ra", kind: "R", a: "n", b: "gnd", ohms: s.Ra },
          { id: "Rb", kind: "R", a: "n", b: "gnd", ohms: s.Rb },
        ],
      });
      expect(trialSolved.ok && realSolved.ok).toBe(true);
      if (!trialSolved.ok || !realSolved.ok) continue;

      expect(trialSolved.nodes.n).toBeCloseTo(s.VpairTest, 9);
      expect(k * s.VpairTest).toBeCloseTo(realSolved.nodes.n!, 9);
      expect(ib).toBeCloseTo(realSolved.currents.Rb!, 9);
    }
  });

  it("verifies Lesson 2 two-voltage superposition problems against twoVoltageContribution and solveDC", () => {
    const p1 = getProblem("superposition-two-sources", "two-v-guided");
    for (const s of TWO_VOLTAGE_SETS) {
      const sup = twoVoltageContribution(s.V1, s.V2, s.R1, s.Rm, s.R2);
      const solved = solveDC({ ground: "gnd", elements: twoVoltageElements(s.V1, s.V2, s.R1, s.Rm, s.R2) });
      expect(solved.ok).toBe(true);
      if (!solved.ok) continue;

      expect(evalWithVars(getNumStep(p1, "vn-v1").expect, s)).toBeCloseTo(sup.vNodeFromV1, 9);
      expect(evalWithVars(getNumStep(p1, "vn-v2").expect, s)).toBeCloseTo(sup.vNodeFromV2, 9);
      expect(evalWithVars(getNumStep(p1, "vn-total").expect, s)).toBeCloseTo(sup.vNodeTotal, 9);
      expect(evalWithVars(getNumStep(p1, "vn-total").expect, s)).toBeCloseTo(solved.nodes.n!, 9);
      expect(evalWithVars(getNumStep(p1, "im-total").expect, s)).toBeCloseTo(sup.iMid, 9);
      expect(evalWithVars(getNumStep(p1, "im-total").expect, s)).toBeCloseTo(solved.currents.Rm!, 9);
    }

    const p2 = getProblem("superposition-two-sources", "two-v-opposing-current");
    for (const s of TWO_VOLTAGE_CURRENT_SETS) {
      const sup = twoVoltageContribution(s.V1, s.V2, s.R1, s.Rm, s.R2);
      const onlyV1 = solveDC({ ground: "gnd", elements: twoVoltageElements(s.V1, 0, s.R1, s.Rm, s.R2) });
      const onlyV2 = solveDC({ ground: "gnd", elements: twoVoltageElements(0, s.V2, s.R1, s.Rm, s.R2) });
      const both = solveDC({ ground: "gnd", elements: twoVoltageElements(s.V1, s.V2, s.R1, s.Rm, s.R2) });
      expect(onlyV1.ok && onlyV2.ok && both.ok).toBe(true);
      if (!onlyV1.ok || !onlyV2.ok || !both.ok) continue;

      expect(evalWithVars(getNumStep(p2, "i1-v1").expect, s)).toBeCloseTo(onlyV1.currents.R1!, 9);
      expect(evalWithVars(getNumStep(p2, "i1-v2").expect, s)).toBeCloseTo(onlyV2.currents.R1!, 9);
      expect(evalWithVars(getNumStep(p2, "i1-v2").expect, s)).toBeLessThan(0);
      expect(evalWithVars(getNumStep(p2, "i1-total").expect, s)).toBeCloseTo(sup.i1, 9);
      expect(evalWithVars(getNumStep(p2, "i1-total").expect, s)).toBeCloseTo(both.currents.R1!, 9);
    }
  });

  it("verifies Lesson 3 mixed-source problems against mixedSourceNode and solveDC", () => {
    const p1 = getProblem("mixed-sources-superposition", "mixed-node-guided");
    const p2 = getProblem("mixed-sources-superposition", "mixed-branch-power");
    for (const s of MIXED_SOURCE_SETS) {
      const sup = mixedSourceNode(s.Vs, s.rLeft, s.rMid, s.iSrc);
      const solved = solveDC({ ground: "gnd", elements: mixedElements(s.Vs, s.iSrc, s.rLeft, s.rMid) });
      expect(solved.ok).toBe(true);
      if (!solved.ok) continue;

      expect(evalWithVars(getNumStep(p1, "vn-vs").expect, s)).toBeCloseTo(sup.vNodeFromVs, 9);
      expect(evalWithVars(getNumStep(p1, "vn-is").expect, s)).toBeCloseTo(sup.vNodeFromIs, 9);
      expect(evalWithVars(getNumStep(p1, "vn-total").expect, s)).toBeCloseTo(sup.vNodeTotal, 9);
      expect(evalWithVars(getNumStep(p1, "vn-total").expect, s)).toBeCloseTo(solved.nodes.n!, 9);

      const im = evalWithVars(getNumStep(p2, "imid").expect, s);
      const pm = evalWithVars(getNumStep(p2, "pmid").expect, s);
      expect(im).toBeCloseTo(sup.iMid, 9);
      expect(im).toBeCloseTo(solved.currents.Rmid!, 9);
      expect(pm).toBeCloseTo(solved.currents.Rmid! ** 2 * s.rMid, 9);
      const p1Only = (sup.vNodeFromVs / s.rMid) ** 2 * s.rMid;
      const p2Only = (sup.vNodeFromIs / s.rMid) ** 2 * s.rMid;
      expect(pm).toBeGreaterThan(p1Only + p2Only);
    }
  });

  it("verifies Lesson 4 source transformations against sourceTransformVtoI, sourceTransformItoV, and solveDC", () => {
    const p1 = getProblem("source-transformation", "transform-collapse-mix");
    for (const s of MIXED_SOURCE_SETS) {
      const tx = sourceTransformVtoI(s.Vs, s.rLeft);
      const mix = mixedSourceNode(s.Vs, s.rLeft, s.rMid, s.iSrc);
      const transformedSolved = solveDC({
        ground: "gnd",
        elements: [
          { id: "I1", kind: "I", from: "gnd", to: "n", amps: tx.isAmps },
          { id: "Is", kind: "I", from: "gnd", to: "n", amps: s.iSrc },
          { id: "Rleft", kind: "R", a: "n", b: "gnd", ohms: tx.rOhms },
          { id: "Rmid", kind: "R", a: "n", b: "gnd", ohms: s.rMid },
        ],
      });
      expect(transformedSolved.ok).toBe(true);
      if (!transformedSolved.ok) continue;

      expect(evalWithVars(getNumStep(p1, "i-branch").expect, s)).toBeCloseTo(tx.isAmps, 9);
      expect(evalWithVars(getNumStep(p1, "i-total").expect, s)).toBeCloseTo(tx.isAmps + s.iSrc, 9);
      expect(evalWithVars(getNumStep(p1, "vn-collapsed").expect, s)).toBeCloseTo(mix.vNodeTotal, 9);
      expect(evalWithVars(getNumStep(p1, "vn-collapsed").expect, s)).toBeCloseTo(transformedSolved.nodes.n!, 9);
    }

    const p2 = getProblem("source-transformation", "transform-i-to-v");
    for (const s of TRANSFORM_I_TO_V_SETS) {
      const tx = sourceTransformItoV(s.iSrc, s.R1);
      const origSolved = solveDC({ ground: "gnd", elements: currentSrcElements(s.iSrc, s.R1, s.R2, s.R3) });
      const txSolved = solveDC({
        ground: "gnd",
        elements: [
          { id: "Veq", kind: "V", plus: "src", minus: "gnd", volts: tx.vsVolts },
          { id: "R1", kind: "R", a: "src", b: "n1", ohms: tx.rOhms },
          { id: "R2", kind: "R", a: "n1", b: "a", ohms: s.R2 },
          { id: "R3", kind: "R", a: "a", b: "gnd", ohms: s.R3 },
        ],
      });
      expect(origSolved.ok && txSolved.ok).toBe(true);
      if (!origSolved.ok || !txSolved.ok) continue;

      expect(evalWithVars(getNumStep(p2, "veq").expect, s)).toBeCloseTo(tx.vsVolts, 9);
      expect(evalWithVars(getNumStep(p2, "v-ab").expect, s)).toBeCloseTo(origSolved.nodes.a!, 9);
      expect(evalWithVars(getNumStep(p2, "v-ab").expect, s)).toBeCloseTo(txSolved.nodes.a!, 9);
    }
  });

  it("verifies Boss dual-supply mixer steps and power non-superposition against dualSourceWithLoad and solveDC", () => {
    const bossProb = getProblem("boss-dual-supply-mixer", "dual-supply-mixer");
    for (const s of BOSS_MIXER_SETS) {
      const dual = dualSourceWithLoad(s.Vs, s.rLeft, s.iSrc, s.rMid, s.rRight);
      const onlyV = solveDC({ ground: "gnd", elements: mixedElements(s.Vs, 0, s.rLeft, s.rMid, s.rRight) });
      const onlyI = solveDC({ ground: "gnd", elements: mixedElements(0, s.iSrc, s.rLeft, s.rMid, s.rRight) });
      const both = solveDC({ ground: "gnd", elements: mixedElements(s.Vs, s.iSrc, s.rLeft, s.rMid, s.rRight) });
      expect(onlyV.ok && onlyI.ok && both.ok).toBe(true);
      if (!onlyV.ok || !onlyI.ok || !both.ok) continue;

      const vnVs = evalWithVars(getNumStep(bossProb, "vn-vs").expect, s);
      const vnIs = evalWithVars(getNumStep(bossProb, "vn-is").expect, s);
      const iLoad = evalWithVars(getNumStep(bossProb, "i-load").expect, s);
      const pLoad = evalWithVars(getNumStep(bossProb, "p-load").expect, s);

      expect(vnVs).toBeCloseTo(dual.vNodeFromVs, 9);
      expect(vnVs).toBeCloseTo(onlyV.nodes.n!, 9);
      expect(vnIs).toBeCloseTo(dual.vNodeFromIs, 9);
      expect(vnIs).toBeCloseTo(onlyI.nodes.n!, 9);
      expect(iLoad).toBeCloseTo(dual.iLoad, 9);
      expect(iLoad).toBeCloseTo(both.currents.RL!, 9);
      expect(pLoad).toBeCloseTo(dual.pLoad, 9);
      expect(pLoad).toBeCloseTo(both.currents.RL! ** 2 * s.rRight, 9);

      const p1 = vnVs ** 2 / s.rRight;
      const p2 = vnIs ** 2 / s.rRight;
      expect(pLoad).not.toBeCloseTo(p1 + p2, 3);
      expect(pLoad).toBeCloseTo(p1 + p2 + 2 * Math.sqrt(p1 * p2), 9);
    }
  });
});

describe("chapter 18 play-through, XP voiding, boss bonus gating, and unit aggregation", () => {
  it("voids XP on Show me, gates bossBonusFor cleanly, and persists Linear Splitter badge across reload", () => {
    expect(xpForHints(0, true)).toBe(0);
    expect(bossBonusFor(SUPERPOSITION_BOSS_BONUS, false)).toBe(0);
    expect(bossBonusFor(SUPERPOSITION_BOSS_BONUS, true)).toBe(SUPERPOSITION_BOSS_BONUS);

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
    store.award("superposition/linearity-scaling:shown:1", xpForHints(2, true));
    expect(store.get().xp).toBe(0);

    let expected = 0;
    for (const lesson of superpositionChapter.lessons) {
      for (const problem of lesson.problems ?? []) {
        const gain = problem.steps.length * 24;
        expected += gain;
        store.award(`${lessonKey("superposition", lesson.id)}:${problem.id}:1`, gain);
      }
      store.completeLesson(lessonKey("superposition", lesson.id), lesson.boss ? "superposition" : undefined);
    }
    const bonus = bossBonusFor(SUPERPOSITION_BOSS_BONUS, true);
    store.award(`${lessonKey("superposition", "boss-dual-supply-mixer")}:boss-bonus`, bonus);
    expected += bonus;

    const reloaded = createStore(storage);
    expect(reloaded.get().xp).toBe(expected);
    expect(reloaded.get().badges).toContain("superposition");
    expect(reloaded.get().lessons).toContain("superposition/boss-dual-supply-mixer");
  });

  it("withholds boss bonus in LessonView when every boss step uses Show me", async () => {
    const user = userEvent.setup();
    const prevWithBoss = [...CHAPTERS]
      .reverse()
      .find((c) => c.number < superpositionChapter.number && c.lessons.some((l) => l.boss))!;
    const prevBossKey = lessonKey(prevWithBoss.id, prevWithBoss.lessons.find((l) => l.boss)!.id);
    progressStore.completeLesson(prevBossKey);
    for (const lesson of superpositionChapter.lessons.slice(0, 4)) {
      progressStore.completeLesson(lessonKey("superposition", lesson.id));
    }
    const startXp = progressStore.get().xp;

    render(
      createElement(
        MemoryRouter,
        { initialEntries: ["/learn/superposition/boss-dual-supply-mixer"] },
        createElement(
          Routes,
          null,
          createElement(Route, { path: "/learn/:chapterId/:lessonId", element: createElement(LessonPage) }),
          createElement(Route, { path: "/path", element: createElement("div", null, "Path") }),
        ),
      ),
    );

    for (const problem of superpositionChapter.lessons[4]!.problems!) {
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

    await waitFor(() => expect(progressStore.get().lessons).toContain("superposition/boss-dual-supply-mixer"));
    expect(progressStore.get().badges).toContain("superposition");
    expect(progressStore.get().xp).toBe(startXp);
  });

  it("renders exactly one By unit meter per unique UnitId on ProgressPage", () => {
    render(
      createElement(
        MemoryRouter,
        { initialEntries: ["/progress"] },
        createElement(Routes, null, createElement(Route, { path: "/progress", element: createElement(ProgressPage) })),
      ),
    );
    const meters = document.querySelectorAll('[role="meter"]');
    const uniqueUnits = new Set(CHAPTERS.map((c) => unitFor(c.id)));
    expect(meters.length).toBe(1 + uniqueUnits.size);
  });
});

describe("chapter 18 SVG art and art brief checks", () => {
  it("ships original token-styled SVGs with role=img, aria-label, >18< chip, >SUP< badge, and zero raw colors", () => {
    for (const svg of ALL_SVGS) {
      expect(svg).toContain('role="img"');
      expect(svg).toContain('aria-label="');
      expect(svg).toContain("var(--accent)");
      expect(svg).toContain("var(--ink)");
      expect(svg).not.toMatch(/#[0-9a-fA-F]{3,8}/);
      expect(svg).not.toMatch(/\brgba?\s*\(/i);
      expect(svg).not.toMatch(/<script/i);
      expect(svg).not.toMatch(/UAH|Calhoun/i);
      expect(svg).not.toMatch(/https?:\/\/(?!www\.w3\.org\/2000\/svg)/i);
    }
    for (const hero of HERO_SVGS) {
      expect(hero).toContain(">18<");
    }
    expect(badgeSvg).toContain(">SUP<");
  });

  it("documents every SVG slot and the Linear Splitter badge in art-briefs/chapter-18.md", async () => {
    const fsId = "node:fs";
    const { readFileSync } = (await import(/* @vite-ignore */ fsId)) as {
      readFileSync: (file: string, encoding: string) => string;
    };
    const brief = readFileSync("art-briefs/chapter-18.md", "utf8");
    for (const file of [
      "public/art/chapter-18/linearity.svg",
      "public/art/chapter-18/two-sources.svg",
      "public/art/chapter-18/mixed-sources.svg",
      "public/art/chapter-18/source-transform.svg",
      "public/art/chapter-18/boss-mixer.svg",
      "public/art/chapter-18/badge.svg",
    ]) {
      expect(brief).toContain(file);
    }
    expect(brief).toContain("Linear Splitter");
    expect(brief).toContain("18");
    expect(brief).not.toMatch(/\b(UAH|Calhoun|EE\s?\d{3}|CPE\s?\d{3}|MA\s?\d{3}|PH\s?\d{3})\b/i);
  });
});

function getProblem(lessonId: string, problemId: string): Problem {
  const lesson = superpositionChapter.lessons.find((item) => item.id === lessonId);
  const found = lesson?.problems?.find((item) => item.id === problemId);
  if (!found) throw new Error(`${lessonId}/${problemId}`);
  return found;
}

function getNumStep(item: Problem, id: string): NumStep {
  const step = item.steps.find((entry) => entry.id === id);
  if (!step || step.kind !== "number") throw new Error(id);
  return step;
}
