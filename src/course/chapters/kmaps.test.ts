import { describe, expect, it } from "vitest";
import badgeSvg from "../../../public/art/chapter-13/badge.svg?raw";
import bossSevensegSvg from "../../../public/art/chapter-13/boss-sevenseg.svg?raw";
import dontCaresSvg from "../../../public/art/chapter-13/dont-cares.svg?raw";
import kmap3varSvg from "../../../public/art/chapter-13/kmap-3var.svg?raw";
import kmap4varSvg from "../../../public/art/chapter-13/kmap-4var.svg?raw";
import kmapGridSvg from "../../../public/art/chapter-13/kmap-grid.svg?raw";
import sopPosSvg from "../../../public/art/chapter-13/sop-pos.svg?raw";
import { gradeAnswer, toleranceFor, within } from "../../lib/answers";
import { evalWithVars } from "../../lib/expr";
import { fill, formatNum } from "../../lib/format";
import {
  countSopMetrics,
  essentialPrimeImplicants,
  evalSop,
  largestGroupSize,
  minimalSopCovers,
  mintermsToMaxterms,
  parseSopExpression,
  sopEquivalent,
  type KMapSpec,
} from "../../lib/kmap";
import { bossBonusEligible, createStore, solutionUnlocked, xpForHints } from "../../lib/progress";
import { makeRng } from "../../lib/rng";
import { presentationFor, unitFor } from "../../ui/theme/units";
import { CHAPTERS, isLessonOpen, lessonKey } from "../catalog";
import type { ChoiceStep, NumStep } from "../types";
import {
  BCD_DETECTOR_SETS,
  BCD_DONT_CARES,
  BCD_GE6_MINTERMS,
  FOUR_VAR_CORNER_MINTERMS,
  FOUR_VAR_GROUP_SETS,
  KMAPS_BOSS_BONUS,
  KMAPS_FOOTER,
  kmapsChapter,
  MINTERM_INDEX_SETS,
  SEG_A_MINTERMS,
  SEG_B_MINTERMS,
  SEG_E_MINTERMS,
  SOP_POS_MAP_MINTERMS,
  THREE_VAR_GROUP_SETS,
  THREE_VAR_WRAP_MINTERMS,
} from "./kmaps";

const HERO_SVGS = [kmapGridSvg, sopPosSvg, kmap3varSvg, kmap4varSvg, dontCaresSvg, bossSevensegSvg];
const ALL_SVGS = [...HERO_SVGS, badgeSvg];

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function containsStandaloneNumber(text: string, n: number): boolean {
  const candidates = new Set<string>([formatNum(n)]);
  if (Number.isInteger(n)) candidates.add(String(n));
  for (const formatted of candidates) {
    const re = new RegExp(`(?<![A-Za-z0-9.])${escapeRegex(formatted)}(?![A-Za-z0-9.])`);
    if (re.test(text)) return true;
  }
  return false;
}

describe("chapter 13 content and metadata", () => {
  it("mounts kmaps right after preview and before efields with Unit C presentation", () => {
    const ids = CHAPTERS.map((c) => c.id);
    expect(ids.filter((id) => id === "kmaps")).toEqual(["kmaps"]);
    expect(ids.indexOf("kmaps")).toBe(ids.indexOf("preview") + 1);
    expect(ids.indexOf("efields")).toBe(ids.indexOf("kmaps") + 1);

    expect(kmapsChapter.id).toBe("kmaps");
    expect(kmapsChapter.number).toBe(13);
    expect(kmapsChapter.title).toBe("Karnaugh maps and combinational design");
    expect(kmapsChapter.art).toBe("kmap-grid");
    expect(kmapsChapter.badge).toBe("Map Minimizer");
    expect(kmapsChapter.topics).toEqual([
      "Minterms, SOP, and POS",
      "Gray code and K-map adjacency",
      "3- and 4-variable minimization",
      "Don't-care conditions",
      "Combinational design",
    ]);

    expect(unitFor("kmaps")).toBe("C");
    const pres = presentationFor("kmaps");
    expect(pres?.gateSolution).toBe(true);
    expect(pres?.bossBonus).toBe(KMAPS_BOSS_BONUS);
    expect(KMAPS_BOSS_BONUS).toBe(48);
    expect(pres?.footer).toBe(KMAPS_FOOTER);
    expect(KMAPS_FOOTER).toBe(
      "Voltage Academy is a practice companion to your college coursework, not a replacement for it.",
    );
    expect(pres?.badgeTitle).toBe("Map Minimizer");
  });

  it("ships five playable lessons in order with live K-map schematics and clean tone", () => {
    expect(kmapsChapter.lessons.map((l) => l.id)).toEqual([
      "minterms-sop-pos",
      "kmap-three-var",
      "kmap-four-var",
      "dont-cares-design",
      "boss-display-decoder",
    ]);
    expect(kmapsChapter.lessons.every((l) => l.kind === "play")).toBe(true);
    expect(kmapsChapter.lessons.filter((l) => l.boss)).toHaveLength(1);
    expect(kmapsChapter.lessons.at(-1)?.boss).toBe(true);

    for (const lesson of kmapsChapter.lessons) {
      expect(lesson.blocks?.length ?? 0).toBeGreaterThanOrEqual(4);
      expect(lesson.blocks?.some((b) => b.type === "art")).toBe(true);
      expect(lesson.problems?.length).toBe(2);
      for (const problem of lesson.problems ?? []) {
        const vars = problem.generate(makeRng(7));
        const spec = problem.schematic?.(vars);
        expect(spec?.kind, `${lesson.id}/${problem.id} schematic`).toBe("kmap");
        expect(spec?.kmap).toBeTruthy();
      }
    }

    // Unlock gating: opens after Chapter 9 boss (ac/boss-scope) and unlocks lessons sequentially
    const first = kmapsChapter.lessons[0]!;
    const second = kmapsChapter.lessons[1]!;
    expect(isLessonOpen(kmapsChapter, first, [])).toBe(false);
    expect(isLessonOpen(kmapsChapter, first, ["ac/boss-scope"])).toBe(true);
    expect(isLessonOpen(kmapsChapter, second, ["ac/boss-scope"])).toBe(false);
    expect(isLessonOpen(kmapsChapter, second, ["ac/boss-scope", "kmaps/minterms-sop-pos"])).toBe(true);
  });

  it("contains no university names, course numbers, or browser-storage reminders", () => {
    const corpus = JSON.stringify({
      chapter: kmapsChapter,
      presentation: presentationFor("kmaps"),
    });
    expect(corpus).toContain(KMAPS_FOOTER);
    expect(corpus).not.toContain("**");
    expect(corpus).not.toContain("`");
    expect(corpus).not.toMatch(/\b(UAH|Calhoun|MIT|Stanford|Harvard|EE\s?\d{3}|CPE\s?\d{3}|MA\s?\d{3}|PH\s?\d{3})\b/i);
    expect(corpus).not.toMatch(/on this browser|in this browser|leaves this browser|localStorage|saved locally/i);
  });
});

describe("chapter 13 40-seed solvability, mistakes, and non-leaking hints", () => {
  it("stays solvable over 40 seeds with zero mistake collisions, zero raw LaTeX in plain text, and zero hint-3 leaks", () => {
    for (const lesson of kmapsChapter.lessons) {
      for (const problem of lesson.problems ?? []) {
        for (let seed = 1; seed <= 40; seed++) {
          const vars = problem.generate(makeRng(seed));
          for (const step of problem.steps) {
            expect(step.hints).toHaveLength(3);
            const renderedHints = step.hints.map((h) => fill(h, vars));
            for (const h of renderedHints) {
              expect(h.trim().length, `${lesson.id}/${problem.id}/${step.id}`).toBeGreaterThan(10);
              expect(h, `no $ in hint ${lesson.id}/${problem.id}/${step.id}`).not.toContain("$");
            }
            expect(step.solution.trim().length).toBeGreaterThan(10);

            const hint3 = renderedHints[2]!;
            if (step.kind === "number") {
              const numStep = step as NumStep;
              const expected = evalWithVars(numStep.expect, vars);
              expect(Number.isFinite(expected), `${lesson.id}/${problem.id}/${numStep.id} seed ${seed}`).toBe(true);

              const abs = toleranceFor(expected, numStep.abs);
              const graded = gradeAnswer(String(expected), expected, { unit: numStep.unit, abs });
              expect(graded.status, `${lesson.id}/${problem.id}/${numStep.id} seed ${seed}`).toBe("correct");

              expect(numStep.mistakes?.length ?? 0, `${lesson.id}/${problem.id}/${numStep.id}`).toBeGreaterThanOrEqual(2);
              for (const mistake of numStep.mistakes ?? []) {
                const wrongVal = evalWithVars(mistake.value, vars);
                expect(Number.isFinite(wrongVal), `finite mistake ${lesson.id}/${problem.id}/${numStep.id}`).toBe(true);
                expect(
                  within(wrongVal, expected, 0.015, abs),
                  `mistake collision ${lesson.id}/${problem.id}/${numStep.id} (${mistake.value}=${wrongVal} vs ${expected}) seed ${seed}`,
                ).toBe(false);
                expect(mistake.message, `no $ in mistake ${lesson.id}/${problem.id}/${numStep.id}`).not.toContain("$");
                expect(mistake.message.length).toBeGreaterThan(12);
              }

              expect(
                containsStandaloneNumber(hint3, expected),
                `hint 3 leaked ${expected} in ${lesson.id}/${problem.id}/${numStep.id} seed ${seed}: "${hint3}"`,
              ).toBe(false);
            } else {
              const choiceStep = step as ChoiceStep;
              const correct = choiceStep.choices.find((c) => c.id === choiceStep.correct);
              expect(correct, `${lesson.id}/${problem.id}/${choiceStep.id}`).toBeTruthy();
              for (const c of choiceStep.choices) {
                expect(c.label, `no $ in choice ${lesson.id}/${problem.id}/${choiceStep.id}`).not.toContain("$");
                if (c.id !== choiceStep.correct) {
                  const wrongMsg = choiceStep.wrong[c.id];
                  expect(wrongMsg, `missing wrong msg ${lesson.id}/${problem.id}/${choiceStep.id}/${c.id}`).toBeTruthy();
                  expect(wrongMsg, `no $ in wrong msg`).not.toContain("$");
                  expect(wrongMsg!.length).toBeGreaterThan(15);
                }
              }
              const correctLabel = correct!.label.toLowerCase();
              expect(
                hint3.toLowerCase().includes(correctLabel),
                `hint 3 repeated choice "${correctLabel}" in ${lesson.id}/${problem.id}/${choiceStep.id}: "${hint3}"`,
              ).toBe(false);
            }
          }
        }
      }
    }
  });
});

describe("chapter 13 independent K-map and truth-table verification", () => {
  it("verifies Lesson 1 minterm/maxterm counts and row evaluations", () => {
    for (const s of MINTERM_INDEX_SETS) {
      const idx = 4 * s.tA + 2 * s.tB + s.tC;
      expect(idx).toBeGreaterThanOrEqual(2);
      expect(idx).toBeLessThanOrEqual(7);
      const maxterms = mintermsToMaxterms(3, s.minterms);
      expect(maxterms.length).toBe(8 - s.minterms.length);
    }

    const spec: KMapSpec = { vars: 3, minterms: [...SOP_POS_MAP_MINTERMS] };
    expect(mintermsToMaxterms(3, spec.minterms)).toEqual([1, 3, 4, 6]);
  });

  it("verifies Lesson 2 three-variable maps and wrap-around minimal SOP", () => {
    for (const s of THREE_VAR_GROUP_SETS) {
      const spec: KMapSpec = { vars: 3, minterms: [...s.minterms] };
      expect(largestGroupSize(spec), `3-var set ${s.setIdx} maxGroup`).toBe(s.maxGroup);
      expect(Math.log2(s.maxGroup)).toBe(s.varsDropped);
      const covers = minimalSopCovers(spec);
      expect(covers.length).toBeGreaterThanOrEqual(1);
      const metrics = countSopMetrics(covers[0]!);
      expect(metrics.terms, `3-var set ${s.setIdx} terms`).toBe(s.minTerms);
      expect(metrics.literals, `3-var set ${s.setIdx} literals`).toBe(s.minLiterals);
    }

    const wrapSpec: KMapSpec = { vars: 3, minterms: [...THREE_VAR_WRAP_MINTERMS] };
    const wrapCovers = minimalSopCovers(wrapSpec);
    expect(wrapCovers).toHaveLength(1);
    const wrapMetrics = countSopMetrics(wrapCovers[0]!);
    expect(wrapMetrics).toEqual({ terms: 2, literals: 3, andGates: 1, orGates: 1 });
    expect(5 * 3 - wrapMetrics.literals).toBe(12);

    const parsedCorrect = parseSopExpression("C' + A'·B", ["A", "B", "C"]);
    expect(sopEquivalent(wrapSpec, parsedCorrect)).toBe(true);
    // Distractors are either wrong or non-minimal
    expect(sopEquivalent(wrapSpec, parseSopExpression("C' + A·B", ["A", "B", "C"]))).toBe(false);
    expect(sopEquivalent(wrapSpec, parseSopExpression("C' + B", ["A", "B", "C"]))).toBe(false);
    const unshared = parseSopExpression("C' + A'·B·C", ["A", "B", "C"]);
    expect(countSopMetrics(unshared).literals).toBeGreaterThan(wrapMetrics.literals);
  });

  it("verifies Lesson 3 four-variable maps, corner wrap, and essential prime implicants", () => {
    for (const s of FOUR_VAR_GROUP_SETS) {
      const spec: KMapSpec = { vars: 4, minterms: [...s.minterms] };
      expect(largestGroupSize(spec), `4-var set ${s.setIdx} maxGroup`).toBe(s.maxGroup);
      const covers = minimalSopCovers(spec);
      expect(covers.length).toBeGreaterThanOrEqual(1);
      const metrics = countSopMetrics(covers[0]!);
      expect(metrics.terms, `4-var set ${s.setIdx} terms`).toBe(s.minTerms);
      expect(metrics.literals, `4-var set ${s.setIdx} literals`).toBe(s.minLiterals);
    }

    const cornerSpec: KMapSpec = { vars: 4, minterms: [...FOUR_VAR_CORNER_MINTERMS] };
    expect(essentialPrimeImplicants(cornerSpec)).toHaveLength(3);
    const cornerCovers = minimalSopCovers(cornerSpec);
    expect(cornerCovers).toHaveLength(1);
    const cornerMin = parseSopExpression("B'·D' + B'·C' + B·C·D", ["A", "B", "C", "D"]);
    expect(sopEquivalent(cornerSpec, cornerMin)).toBe(true);
    expect(countSopMetrics(cornerMin)).toEqual(countSopMetrics(cornerCovers[0]!));
    expect(sopEquivalent(cornerSpec, parseSopExpression("B'·D' + B'·C' + C·D", ["A", "B", "C", "D"]))).toBe(false);
  });

  it("verifies Lesson 4 BCD don't-care detectors and 'digit >= 6' alarm", () => {
    for (const s of BCD_DETECTOR_SETS) {
      const noX: KMapSpec = { vars: 4, minterms: [...s.minterms] };
      const withX: KMapSpec = { vars: 4, minterms: [...s.minterms], dontCares: [...BCD_DONT_CARES] };

      expect(largestGroupSize(noX), `BCD set ${s.setIdx} maxNoX`).toBe(s.maxNoX);
      expect(largestGroupSize(withX), `BCD set ${s.setIdx} maxWithX`).toBe(s.maxWithX);
      expect(countSopMetrics(minimalSopCovers(noX)[0]!).literals, `BCD set ${s.setIdx} litNoX`).toBe(s.litNoX);
      expect(countSopMetrics(minimalSopCovers(withX)[0]!).literals, `BCD set ${s.setIdx} litWithX`).toBe(s.litWithX);
    }

    const ge6Spec: KMapSpec = { vars: 4, minterms: [...BCD_GE6_MINTERMS], dontCares: [...BCD_DONT_CARES] };
    const ge6Min = parseSopExpression("A + B·C", ["A", "B", "C", "D"]);
    expect(sopEquivalent(ge6Spec, ge6Min)).toBe(true);
    expect(countSopMetrics(ge6Min)).toEqual(countSopMetrics(minimalSopCovers(ge6Spec)[0]!));
    expect(sopEquivalent(ge6Spec, parseSopExpression("A + B", ["A", "B", "C", "D"]))).toBe(false);
    expect(sopEquivalent(ge6Spec, parseSopExpression("B·C + A·D", ["A", "B", "C", "D"]))).toBe(false);
  });

  it("verifies Boss 7-segment display drivers (segments b, e, and a) across all BCD digits 0-9", () => {
    const vars = ["A", "B", "C", "D"];

    // Warmup segment b in boss prose
    const segB: KMapSpec = { vars: 4, minterms: [...SEG_B_MINTERMS], dontCares: [...BCD_DONT_CARES] };
    const exprB = parseSopExpression("B' + C'·D' + C·D", vars);
    expect(sopEquivalent(segB, exprB)).toBe(true);
    expect(countSopMetrics(exprB)).toEqual({ terms: 3, literals: 5, andGates: 2, orGates: 1 });

    // Round 1: segment e
    const segE: KMapSpec = { vars: 4, minterms: [...SEG_E_MINTERMS], dontCares: [...BCD_DONT_CARES] };
    const exprE = parseSopExpression("B'·D' + C·D'", vars);
    expect(largestGroupSize(segE)).toBe(4);
    expect(sopEquivalent(segE, exprE)).toBe(true);
    expect(countSopMetrics(exprE)).toEqual(countSopMetrics(minimalSopCovers(segE)[0]!));
    expect(countSopMetrics(exprE).literals).toBe(4);
    expect(sopEquivalent(segE, parseSopExpression("B' + C·D'", vars))).toBe(false);
    expect(sopEquivalent(segE, parseSopExpression("B'·D + C·D", vars))).toBe(false);
    for (let d = 0; d <= 9; d++) {
      expect(evalSop(exprE, d)).toBe((SEG_E_MINTERMS as readonly number[]).includes(d));
    }

    // Round 2: segment a
    const segA: KMapSpec = { vars: 4, minterms: [...SEG_A_MINTERMS], dontCares: [...BCD_DONT_CARES] };
    const exprA = parseSopExpression("A + C + B·D + B'·D'", vars);
    expect(largestGroupSize(segA)).toBe(8);
    expect(sopEquivalent(segA, exprA)).toBe(true);
    expect(countSopMetrics(exprA)).toEqual(countSopMetrics(minimalSopCovers(segA)[0]!));
    expect(countSopMetrics(exprA).literals).toBe(6);
    expect(sopEquivalent(segA, parseSopExpression("A + C + B·D", vars))).toBe(false);
    expect(sopEquivalent(segA, parseSopExpression("A + C + B + B'·D'", vars))).toBe(false);
    for (let d = 0; d <= 9; d++) {
      expect(evalSop(exprA, d)).toBe((SEG_A_MINTERMS as readonly number[]).includes(d));
    }
  });
});

describe("chapter 13 XP voiding, boss bonus gating, badge reload persistence, and SVG art", () => {
  function memoryStorage() {
    const map = new Map<string, string>();
    return {
      getItem: (k: string) => map.get(k) ?? null,
      setItem: (k: string, v: string) => {
        map.set(k, v);
      },
      removeItem: (k: string) => {
        map.delete(k);
      },
    };
  }

  it("gates Show me until an attempt, voids XP on reveal, and withholds boss bonus when zero boss steps are earned", () => {
    expect(solutionUnlocked(0, true)).toBe(false);
    expect(solutionUnlocked(1, true)).toBe(true);
    expect(xpForHints(0, true)).toBe(0);
    expect(xpForHints(2, true)).toBe(0);
    expect(xpForHints(0, false)).toBe(24);

    // Boss bonus gating rule
    expect(bossBonusEligible(0)).toBe(false);
    expect(bossBonusEligible(1)).toBe(true);

    // Play-through where every boss step uses "Show me" -> 0 XP and no boss bonus
    const s1 = memoryStorage();
    const store1 = createStore(s1);
    store1.noteReveal();
    store1.award("kmaps/boss-display-decoder:boss-seg-e:1", xpForHints(0, true));
    store1.award("kmaps/boss-display-decoder:boss-seg-a:1", xpForHints(0, true));
    if (bossBonusEligible(0)) {
      store1.award("kmaps/boss-display-decoder:boss-bonus", KMAPS_BOSS_BONUS);
    }
    expect(store1.get().xp).toBe(0);
  });

  it("completes all 5 lessons, awards XP + boss bonus + Map Minimizer badge, and persists across reload", () => {
    const backing = memoryStorage();
    const store = createStore(backing);
    let totalXp = 0;

    for (const lesson of kmapsChapter.lessons) {
      let earnedStepsInLesson = 0;
      for (const problem of lesson.problems ?? []) {
        const vars = problem.generate(makeRng(13));
        let bank = 0;
        for (const step of problem.steps) {
          if (step.kind === "number") {
            const expected = evalWithVars(step.expect, vars);
            expect(gradeAnswer(String(expected), expected, { unit: step.unit }).status).toBe("correct");
          } else {
            expect(step.choices.some((c) => c.id === step.correct)).toBe(true);
          }
          bank += xpForHints(0, false);
          earnedStepsInLesson += 1;
        }
        totalXp += store.award(`${lessonKey("kmaps", lesson.id)}:${problem.id}:13`, bank).gained;
      }
      store.completeLesson(lessonKey("kmaps", lesson.id), lesson.boss ? "kmaps" : undefined);
      if (lesson.boss && bossBonusEligible(earnedStepsInLesson)) {
        totalXp += store.award(`${lessonKey("kmaps", lesson.id)}:boss-bonus`, KMAPS_BOSS_BONUS).gained;
      }
    }

    expect(store.get().xp).toBe(totalXp);
    expect(totalXp).toBeGreaterThan(KMAPS_BOSS_BONUS);
    expect(store.get().badges).toContain("kmaps");

    const reloaded = createStore(backing);
    expect(reloaded.get().xp).toBe(totalXp);
    expect(reloaded.get().badges).toContain("kmaps");
    expect(reloaded.get().lessons).toContain("kmaps/boss-display-decoder");
  });

  it("keeps all Chapter 13 SVGs token-colored, accessible, offline, with 13 hero chips and KMAP badge", () => {
    for (const svg of ALL_SVGS) {
      expect(svg).toContain('role="img"');
      expect(svg).toMatch(/aria-label="[^"]+"/);
      expect(svg).not.toMatch(/#[0-9a-fA-F]{3,6}\b/);
      expect(svg).not.toMatch(/https?:\/\/(?!www\.w3\.org\/2000\/svg)/i);
      expect(svg).not.toMatch(/<script/i);
      expect(svg).not.toMatch(/UAH|Calhoun|EE\s?\d{3}/i);
    }
    for (const hero of HERO_SVGS) {
      expect(hero).toContain('viewBox="0 0 640 280"');
      expect(hero).toContain(">13</text>");
    }
    expect(badgeSvg).toContain('viewBox="0 0 72 72"');
    expect(badgeSvg).toContain(">KMAP</text>");
  });
});
