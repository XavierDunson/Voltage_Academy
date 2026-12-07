// @vitest-environment jsdom
import { createElement } from "react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import artBrief from "../../../art-briefs/chapter-22.md?raw";
import badgeSvg from "../../../public/art/chapter-22/badge.svg?raw";
import binaryWeightsSvg from "../../../public/art/chapter-22/binary-weights.svg?raw";
import bossRegisterSvg from "../../../public/art/chapter-22/boss-register.svg?raw";
import hexNibblesSvg from "../../../public/art/chapter-22/hex-nibbles.svg?raw";
import overflowWheelSvg from "../../../public/art/chapter-22/overflow-wheel.svg?raw";
import twosComplementSvg from "../../../public/art/chapter-22/twos-complement.svg?raw";
import { gradeAnswer, toleranceFor, within } from "../../lib/answers";
import {
  addNBit,
  decimalToHex,
  decimalToUnsignedBits,
  hexToDecimal,
  signedRange,
  twosComplementDecode,
  twosComplementEncode,
  unsignedToDecimal,
} from "../../lib/bits";
import { evalWithVars } from "../../lib/expr";
import { fill, formatNum, formatQty } from "../../lib/format";
import { bossBonusFor, createStore, progressStore, xpForHints } from "../../lib/progress";
import { makeRng } from "../../lib/rng";
import { LessonPage, ProgressPage } from "../../ui/screens";
import { presentationFor, unitFor } from "../../ui/theme/units";
import { CHAPTERS, isLessonOpen, lessonKey } from "../catalog";
import type { ChoiceStep, NumStep, Problem } from "../types";
import {
  ADD_WRAP_SETS,
  BIN_TO_HEX_SETS,
  BITS_BOSS_BONUS,
  BITS_FOOTER,
  bitsNumbersChapter,
  BOSS_NEG_SETS,
  BOSS_POS_SETS,
  HEX_TO_BIN_SETS,
  SIGNED_OVERFLOW_SETS,
  SUB_CANCEL_SETS,
  TWOS_DECODE_SETS,
  TWOS_ENCODE_SETS,
  TWOS_MSB_SETS,
  UNSIGNED_BYTE_SETS,
  UNSIGNED_WIDTH_SETS,
} from "./bits-numbers";

const HERO_SVGS = [binaryWeightsSvg, hexNibblesSvg, twosComplementSvg, overflowWheelSvg, bossRegisterSvg];
const ALL_SVGS = [...HERO_SVGS, badgeSvg];
const RESERVED_VAR_NAMES = new Set(["e", "pi", "tau", "theta", "sin", "cos", "tan", "log", "ln", "exp", "abs", "sqrt", "t"]);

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

function normalizeHex(hex: string): string {
  return hex.trim().replace(/^0x/i, "").toUpperCase().padStart(2, "0");
}

afterEach(() => cleanup());
beforeEach(() => progressStore.reset());

describe("chapter 22 metadata, placement, and tone", () => {
  it("mounts bits-numbers after flip-flops-fsm and ac-power and before efields with Unit C metadata", () => {
    const ids = CHAPTERS.map((chapter) => chapter.id);
    expect(ids.filter((id) => id === "bits-numbers")).toEqual(["bits-numbers"]);
    expect(ids.indexOf("bits-numbers")).toBeGreaterThan(ids.indexOf("flip-flops-fsm"));
    expect(ids.indexOf("bits-numbers")).toBeGreaterThan(ids.indexOf("accumulation"));
    expect(ids.indexOf("bits-numbers")).toBeGreaterThan(ids.indexOf("ac-power"));
    expect(ids.indexOf("bits-numbers")).toBeLessThan(ids.indexOf("efields"));

    expect(bitsNumbersChapter.id).toBe("bits-numbers");
    expect(bitsNumbersChapter.number).toBe(22);
    expect(bitsNumbersChapter.title).toBe("Bits and number systems");
    expect(bitsNumbersChapter.badge).toBe("Bit Wrangler");
    expect(bitsNumbersChapter.art).toBe("bits-binary");
    expect(bitsNumbersChapter.topics).toEqual([
      "Binary place values",
      "Hexadecimal & nibbles",
      "Two's complement",
      "Addition & overflow",
    ]);
    expect(bitsNumbersChapter.college.trim().length).toBeGreaterThan(10);
    expect(unitFor("bits-numbers")).toBe("C");

    const pres = presentationFor("bits-numbers");
    expect(pres?.gateSolution).toBe(true);
    expect(pres?.bossBonus).toBe(BITS_BOSS_BONUS);
    expect(pres?.badgeTitle).toBe("Bit Wrangler");
    expect(pres?.footer).toBe(BITS_FOOTER);
    expect(pres?.bossNote).toBeDefined();
    expect(pres?.bossNote).not.toMatch(/this browser|localStorage|saved locally/i);
    expect(BITS_FOOTER).toBe("Voltage Academy is a practice companion to your college coursework, not a replacement for it.");
  });

  it("ships five playable lessons in order with >=2 randomized problems each, >=4 boss steps, and clean copy", () => {
    expect(bitsNumbersChapter.lessons.map((lesson) => lesson.id)).toEqual([
      "binary-place-values",
      "hexadecimal-nibbles",
      "signed-twos-complement",
      "binary-arithmetic-overflow",
      "boss-register-decoder",
    ]);
    expect(bitsNumbersChapter.lessons.every((lesson) => lesson.kind === "play")).toBe(true);
    expect(bitsNumbersChapter.lessons.filter((lesson) => lesson.boss)).toHaveLength(1);
    expect(bitsNumbersChapter.lessons.at(-1)?.boss).toBe(true);

    const expectedArts = ["bits-binary", "bits-hex", "bits-twos", "bits-overflow", "bits-boss"] as const;
    bitsNumbersChapter.lessons.forEach((lesson, idx) => {
      expect(lesson.problems?.length ?? 0, `${lesson.id} problem count`).toBeGreaterThanOrEqual(2);
      const artBlock = lesson.blocks?.find((block) => block.type === "art");
      expect(artBlock?.art).toBe(expectedArts[idx]);
    });

    const bossLesson = bitsNumbersChapter.lessons.at(-1)!;
    const bossSteps = (bossLesson.problems ?? []).reduce((sum, p) => sum + p.steps.length, 0);
    expect(bossSteps).toBeGreaterThanOrEqual(4);
    for (const problem of bossLesson.problems ?? []) {
      expect(problem.steps.length).toBeGreaterThanOrEqual(4);
      expect(problem.schematic).toBeDefined();
    }

    const corpus = JSON.stringify({
      chapter: bitsNumbersChapter,
      presentation: presentationFor("bits-numbers"),
    });
    expect(corpus).toContain(BITS_FOOTER);
    expect(corpus).not.toMatch(/\b(UAH|Calhoun|MIT|Stanford|Harvard|EE\s?\d{3}|CPE\s?\d{3}|MA\s?\d{3}|PH\s?\d{3}|EGR\s?\d{3}|MTH\s?\d{3})\b/i);
    expect(corpus).not.toMatch(/on this browser|in this browser|leaves this browser|localStorage/i);
    expect(corpus).not.toMatch(/\*\*|`/);
  });

  it("opens after the preceding boss and gates CHAPTERS[idx + 1] behind boss-register-decoder", () => {
    const ids = CHAPTERS.map((chapter) => chapter.id);
    const chIdx = ids.indexOf("bits-numbers");
    const first = bitsNumbersChapter.lessons[0]!;
    const prevWithBoss = [...CHAPTERS]
      .slice(0, chIdx)
      .reverse()
      .find((c) => c.number < bitsNumbersChapter.number && c.lessons.some((l) => l.boss))!;
    const prevBossKey = lessonKey(prevWithBoss.id, prevWithBoss.lessons.find((l) => l.boss)!.id);

    expect(isLessonOpen(bitsNumbersChapter, first, [])).toBe(false);
    expect(isLessonOpen(bitsNumbersChapter, first, [prevBossKey])).toBe(true);

    const nextChapter = CHAPTERS[chIdx + 1]!;
    expect(isLessonOpen(nextChapter, nextChapter.lessons[0]!, [prevBossKey])).toBe(false);
    expect(isLessonOpen(nextChapter, nextChapter.lessons[0]!, ["bits-numbers/boss-register-decoder"])).toBe(true);
  });
});

describe("chapter 22 tutor rules over 40 seeds", () => {
  it("uses safe var names, valid bit-grid specs, 3 non-leaking hints, non-colliding mistakes, and complete choices", () => {
    for (const lesson of bitsNumbersChapter.lessons) {
      for (const problem of lesson.problems ?? []) {
        expect(problem.steps.length).toBeGreaterThan(0);
        for (let seed = 1; seed <= 40; seed += 1) {
          const vars = problem.generate(makeRng(seed));
          for (const [key, value] of Object.entries(vars)) {
            expect(RESERVED_VAR_NAMES.has(key.toLowerCase()), `${problem.id} uses reserved var ${key}`).toBe(false);
            expect(Number.isFinite(value), `${problem.id} var ${key} finite`).toBe(true);
            expect(Math.abs(value)).toBeLessThan(10000);
          }

          if (problem.schematic) {
            const spec = problem.schematic(vars);
            expect(spec.kind).toBe("bit-grid");
            expect(spec.volts).toBe(0);
            expect(spec.resistors).toEqual([]);
            expect(spec.bitGrid).toBeDefined();
            if (spec.bitGrid) {
              expect(spec.bitGrid.title.trim().length).toBeGreaterThan(0);
              expect(spec.bitGrid.bits.length).toBeGreaterThanOrEqual(4);
              for (const b of spec.bitGrid.bits) {
                expect(b === 0 || b === 1).toBe(true);
              }
              if (spec.bitGrid.highlightMask) {
                expect(spec.bitGrid.highlightMask.length).toBe(spec.bitGrid.bits.length);
              }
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
              expect(numStep.unit).toBe("");
              const expected = evalWithVars(numStep.expect, vars);
              expect(Number.isFinite(expected), `${lesson.id}/${problem.id}/${numStep.id} seed ${seed}`).toBe(true);
              const abs = toleranceFor(expected, numStep.abs);
              expect(gradeAnswer(String(expected), expected, { unit: numStep.unit, abs }).status).toBe("correct");

              expect(numStep.mistakes?.length ?? 0, `${numStep.id} mistakes`).toBeGreaterThanOrEqual(2);
              const evaluatedMistakes = (numStep.mistakes ?? []).map((mistake) => {
                expect(mistake.message, `${numStep.id} mistake has $`).not.toContain("$");
                expect(mistake.message.trim().length).toBeGreaterThan(10);
                return {
                  raw: mistake.value,
                  value: evalWithVars(mistake.value, vars),
                  message: fill(mistake.message, vars),
                };
              });

              for (let i = 0; i < evaluatedMistakes.length; i += 1) {
                const m = evaluatedMistakes[i]!;
                expect(Number.isFinite(m.value), `${numStep.id} mistake ${m.raw}`).toBe(true);
                expect(
                  within(m.value, expected, 0.015, abs),
                  `${lesson.id}/${problem.id}/${numStep.id} mistake ${m.raw}=${m.value} collided with ${expected} on seed ${seed}`,
                ).toBe(false);
                for (let j = i + 1; j < evaluatedMistakes.length; j += 1) {
                  const other = evaluatedMistakes[j]!;
                  expect(
                    within(m.value, other.value, 0.015, abs),
                    `${lesson.id}/${problem.id}/${numStep.id} mistakes ${m.raw} and ${other.raw} collided on seed ${seed}`,
                  ).toBe(false);
                }
                const miss = gradeAnswer(String(m.value), expected, { unit: numStep.unit, abs }, evaluatedMistakes);
                expect(miss.status, `${lesson.id}/${numStep.id}/${m.raw}`).toBe("wrong");
                if (miss.status === "wrong") expect(miss.message).toBe(m.message);
              }

              // Check ALL 3 hints for raw expect, expected value, or formatted quantity leaks
              for (let hi = 0; hi < 3; hi += 1) {
                const hintText = filledHints[hi]!;
                if (numStep.expect.length > 2) {
                  expect(hintText, `${numStep.id} hint ${hi + 1} leaked raw expect`).not.toContain(numStep.expect);
                }
                expect(
                  containsStandaloneNumber(hintText, expected),
                  `${lesson.id}/${problem.id}/${numStep.id} seed ${seed} hint ${hi + 1} leaked ${expected}: "${hintText}"`,
                ).toBe(false);
                expect(
                  hintText.includes(formatQty(expected, numStep.unit)),
                  `${numStep.id} hint ${hi + 1} leaked formatted qty: "${hintText}"`,
                ).toBe(false);
              }
            } else {
              const choiceStep = step as ChoiceStep;
              expect(choiceStep.choices.length).toBeGreaterThanOrEqual(4);
              expect(choiceStep.choices.some((c) => c.id === choiceStep.correct)).toBe(true);
              const renderedLabels = choiceStep.choices.map((c) => fill(c.label, vars));
              expect(new Set(renderedLabels).size, `${choiceStep.id} duplicate choice labels on seed ${seed}`).toBe(
                renderedLabels.length,
              );
              for (const c of choiceStep.choices) {
                expect(c.label.trim().length).toBeGreaterThan(1);
                expect(c.label, `${choiceStep.id} choice has $`).not.toContain("$");
                if (c.id !== choiceStep.correct) {
                  const msg = choiceStep.wrong[c.id];
                  expect(msg, `missing wrong msg for ${lesson.id}/${problem.id}/${choiceStep.id}/${c.id}`).toBeDefined();
                  expect(msg!.trim().length).toBeGreaterThan(10);
                  expect(msg).not.toContain("$");
                }
              }
              const correctChoice = choiceStep.choices.find((c) => c.id === choiceStep.correct)!;
              const filledCorrect = fill(correctChoice.label, vars).toLowerCase();
              for (let hi = 0; hi < 3; hi += 1) {
                expect(
                  filledHints[hi]!.toLowerCase().includes(filledCorrect),
                  `${choiceStep.id} seed ${seed} hint ${hi + 1} leaked choice label "${filledCorrect}"`,
                ).toBe(false);
              }
            }
          }
        }
      }
    }
  }, 15000);
});

describe("chapter 22 solver cross-checks against src/lib/bits.ts", () => {
  it("verifies all worked examples in lesson prose", () => {
    // Lesson 1: 10110101 -> 181, 4-bit max 15, 8-bit max 255
    expect(unsignedToDecimal("10110101")).toBe(181);
    expect(decimalToUnsignedBits(181, 8)).toBe("10110101");
    expect(unsignedToDecimal(decimalToUnsignedBits(15, 4))).toBe(15);
    expect(unsignedToDecimal(decimalToUnsignedBits(255, 8))).toBe(255);

    // Lesson 2: 0xB7 -> 10110111 -> 183
    expect(hexToDecimal("0xB7")).toBe(183);
    expect(normalizeHex(decimalToHex(183))).toBe("B7");
    expect(decimalToUnsignedBits(183, 8)).toBe("10110111");

    // Lesson 3: 11101101 -> -19, 8-bit range [-128, 127], 11111111 -> 255 / -1
    expect(twosComplementDecode("11101101")).toBe(-19);
    expect(twosComplementEncode(-19, 8)).toBe("11101101");
    expect(signedRange(8)).toEqual({ min: -128, max: 127 });
    expect(unsignedToDecimal("11111111")).toBe(255);
    expect(twosComplementDecode("11111111")).toBe(-1);

    // Lesson 4: 95 + 50 -> 145 (-111 signed, carryOut=false, signedOverflow=true); -20 + 35 -> 15 (carryOut=true, signedOverflow=false)
    const ovf = addNBit(95, 50, 8, true);
    expect(ovf.resultBits).toBe("10010001");
    expect(ovf.sumMod).toBe(145);
    expect(ovf.signedValue).toBe(-111);
    expect(ovf.carryOut).toBe(false);
    expect(ovf.signedOverflow).toBe(true);

    const negPlusPos = addNBit(-20, 35, 8, true);
    expect(negPlusPos.resultBits).toBe("00001111");
    expect(negPlusPos.sumMod).toBe(15);
    expect(negPlusPos.signedValue).toBe(15);
    expect(negPlusPos.carryOut).toBe(true);
    expect(negPlusPos.signedOverflow).toBe(false);
  });

  it("verifies Lesson 1 unsigned place values and bit-width sets", () => {
    const p1 = getProblem("binary-place-values", "unsigned-byte-decode");
    for (const s of UNSIGNED_BYTE_SETS) {
      const byteVal = s.hiNibble * 16 + s.loNibble;
      const bitStr = decimalToUnsignedBits(byteVal, 8);
      const bits = strToBits(bitStr);
      const vars = { ...s, byteVal, ...namedBitVars("b", bits) };
      const spec = p1.schematic!(vars);
      expect(spec.bitGrid?.bits).toEqual(bits);
      expect(evalWithVars(getNumStep(p1, "upper-contrib").expect, vars)).toBe(unsignedToDecimal(bitStr.slice(0, 4)) * 16);
      expect(evalWithVars(getNumStep(p1, "byte-decimal").expect, vars)).toBe(unsignedToDecimal(bitStr));
    }

    const p2 = getProblem("binary-place-values", "bit-width-capacity");
    for (const s of UNSIGNED_WIDTH_SETS) {
      const spec = p2.schematic!(s);
      expect(evalWithVars(getNumStep(p2, "pattern-count").expect, s)).toBe(2 ** s.nBits);
      expect(evalWithVars(getNumStep(p2, "max-unsigned").expect, s)).toBe(unsignedToDecimal(spec.bitGrid!.bits.join("")));
      expect(spec.bitGrid?.bits.join("")).toBe(decimalToUnsignedBits(2 ** s.nBits - 1, s.nBits));
    }
  });

  it("verifies Lesson 2 binary <-> hex and hex -> decimal sets", () => {
    const p1 = getProblem("hexadecimal-nibbles", "binary-to-hex-and-dec");
    for (const s of BIN_TO_HEX_SETS) {
      const hiNibble = 12;
      const byteVal = hiNibble * 16 + s.loNibble;
      const bitStr = decimalToUnsignedBits(byteVal, 8);
      const bits = strToBits(bitStr);
      const vars = { ...s, hiNibble, byteVal, ...namedBitVars("b", bits) };
      const spec = p1.schematic!(vars);
      expect(spec.bitGrid?.bits).toEqual(bits);
      expect(normalizeHex(decimalToHex(unsignedToDecimal(bitStr)))).toBe(`C${s.loNibble}`);
      expect(evalWithVars(getNumStep(p1, "hex-to-dec").expect, vars)).toBe(hexToDecimal(`0xC${s.loNibble}`));
    }

    const p2 = getProblem("hexadecimal-nibbles", "hex-to-binary-and-dec");
    for (const s of HEX_TO_BIN_SETS) {
      const loNibble = 14;
      const byteVal = s.hiNibble * 16 + loNibble;
      const bitStr = decimalToUnsignedBits(byteVal, 8);
      const bits = strToBits(bitStr);
      const vars = { ...s, loNibble, byteVal, ...namedBitVars("b", bits) };
      const hexLabel = `0x${s.hiNibble}E`;
      expect(hexToDecimal(hexLabel)).toBe(evalWithVars(getNumStep(p2, "hex-dec-value").expect, vars));
      const choiceStep = getChoiceStep(p2, "hex-to-bin");
      const filledCorrect = fill(choiceStep.choices.find((c) => c.id === choiceStep.correct)!.label, vars);
      expect(filledCorrect.replace(/\s+/g, "")).toBe(bitStr);
    }
  });

  it("verifies Lesson 3 two's-complement decoding, MSB weights, signed ranges, and encoding sets", () => {
    const p1 = getProblem("signed-twos-complement", "twos-decode-byte");
    for (const s of TWOS_DECODE_SETS) {
      const bitStr = twosComplementEncode(s.signedVal, 8);
      const bits = strToBits(bitStr);
      const vars = { ...s, ...namedBitVars("b", bits) };
      const spec = p1.schematic!(vars);
      expect(spec.bitGrid?.bits).toEqual(bits);
      expect(spec.bitGrid?.signed).toBe(true);
      expect(evalWithVars(getNumStep(p1, "low7-sum").expect, vars)).toBe(unsignedToDecimal(bitStr.slice(1)));
      expect(evalWithVars(getNumStep(p1, "signed-value").expect, vars)).toBe(twosComplementDecode(bitStr));
    }

    const p2 = getProblem("signed-twos-complement", "twos-msb-and-range");
    for (const s of TWOS_MSB_SETS) {
      const spec = p2.schematic!(s);
      const range = signedRange(s.nBits);
      expect(evalWithVars(getNumStep(p2, "msb-weight").expect, s)).toBe(range.min);
      expect(twosComplementDecode(spec.bitGrid!.bits.join(""))).toBe(range.min);
      expect(evalWithVars(getNumStep(p2, "signed-max").expect, s)).toBe(range.max);
    }

    const p3 = getProblem("signed-twos-complement", "twos-encode-negative");
    for (const s of TWOS_ENCODE_SETS) {
      const posStr = decimalToUnsignedBits(s.magVal, 8);
      const twosStr = twosComplementEncode(-s.magVal, 8);
      const onesStr = decimalToUnsignedBits((~s.magVal) & 0xff, 8);
      const signMagStr = decimalToUnsignedBits(128 + s.magVal, 8);
      const vars = {
        ...s,
        ...namedBitVars("p", strToBits(posStr)),
        ...namedBitVars("t", strToBits(twosStr)),
        ...namedBitVars("o", strToBits(onesStr)),
        ...namedBitVars("s", strToBits(signMagStr)),
      };
      const choiceStep = getChoiceStep(p3, "encode-twos");
      const filledCorrect = fill(choiceStep.choices.find((c) => c.id === choiceStep.correct)!.label, vars);
      expect(filledCorrect.replace(/\s+/g, "")).toBe(twosStr);
      expect(twosComplementDecode(twosStr)).toBe(-s.magVal);
      expect(evalWithVars(getNumStep(p3, "verify-low7").expect, vars)).toBe(unsignedToDecimal(twosStr.slice(1)));
    }
  });

  it("verifies Lesson 4 addition wrap-around, signed overflow, and two's-complement subtraction against addNBit", () => {
    const p1 = getProblem("binary-arithmetic-overflow", "unsigned-wrap-carry");
    for (const s of ADD_WRAP_SETS) {
      const sum = addNBit(s.aVal, s.bVal, 8, false);
      const bits = strToBits(sum.resultBits);
      const vars = { ...s, rawSum: s.aVal + s.bVal, wrapped: sum.sumMod, ...namedBitVars("s", bits) };
      expect(p1.schematic!(vars).bitGrid?.bits).toEqual(bits);
      expect(evalWithVars(getNumStep(p1, "raw-sum").expect, vars)).toBe(s.aVal + s.bVal);
      expect(evalWithVars(getNumStep(p1, "wrapped-byte").expect, vars)).toBe(sum.sumMod);
      expect(sum.carryOut).toBe(true);
    }

    const p2 = getProblem("binary-arithmetic-overflow", "signed-overflow-trap");
    for (const s of SIGNED_OVERFLOW_SETS) {
      const sum = addNBit(s.aVal, s.bVal, 8, true);
      const bits = strToBits(sum.resultBits);
      const vars = { ...s, rawSum: sum.sumMod, signedRes: sum.signedValue, ...namedBitVars("r", bits) };
      expect(p2.schematic!(vars).bitGrid?.bits).toEqual(bits);
      expect(evalWithVars(getNumStep(p2, "unsigned-sum").expect, vars)).toBe(sum.sumMod);
      expect(evalWithVars(getNumStep(p2, "signed-interp").expect, vars)).toBe(sum.signedValue);
      expect(sum.carryOut).toBe(false);
      expect(sum.signedOverflow).toBe(true);
    }

    const p3 = getProblem("binary-arithmetic-overflow", "sub-with-carry-no-overflow");
    for (const s of SUB_CANCEL_SETS) {
      const negStr = twosComplementEncode(-s.negMag, 8);
      const negByte = unsignedToDecimal(negStr);
      const sum = addNBit(s.posB, -s.negMag, 8, true);
      const bits = strToBits(sum.resultBits);
      const vars = { ...s, diff: sum.signedValue, negByte, ...namedBitVars("d", bits) };
      expect(p3.schematic!(vars).bitGrid?.bits).toEqual(bits);
      expect(evalWithVars(getNumStep(p3, "neg-operand-byte").expect, vars)).toBe(negByte);
      expect(sum.signedValue).toBe(s.posB - s.negMag);
      expect(sum.carryOut).toBe(true);
      expect(sum.signedOverflow).toBe(false);
    }
  });

  it("verifies Boss telemetry register frames across all sets against all bits.ts solvers", () => {
    const bossNeg = getProblem("boss-register-decoder", "boss-negative-frame");
    for (const s of BOSS_NEG_SETS) {
      const hiNibble = 11;
      const unsignedVal = hiNibble * 16 + s.loNibble;
      const bitStr = decimalToUnsignedBits(unsignedVal, 8);
      const bits = strToBits(bitStr);
      const signedVal = twosComplementDecode(bitStr);
      const offStr = twosComplementEncode(-s.offsetMag, 8);
      const offBits = strToBits(offStr);
      const added = addNBit(signedVal, -s.offsetMag, 8, true);
      const vars = {
        ...s,
        hiNibble,
        unsignedVal,
        signedVal,
        wrappedAfterOffset: added.signedValue,
        ...namedBitVars("b", bits),
        ...namedBitVars("off", offBits),
      };

      expect(bossNeg.schematic!(vars).bitGrid?.bits).toEqual(bits);
      expect(evalWithVars(getNumStep(bossNeg, "unsigned-byte").expect, vars)).toBe(unsignedToDecimal(bitStr));
      expect(evalWithVars(getNumStep(bossNeg, "signed-byte").expect, vars)).toBe(signedVal);
      expect(normalizeHex(decimalToHex(unsignedVal))).toBe(`B${s.loNibble}`);
      expect(evalWithVars(getNumStep(bossNeg, "offset-result").expect, vars)).toBe(added.signedValue);
      expect(added.signedOverflow).toBe(true);
      expect(added.carryOut).toBe(true);
    }

    const bossPos = getProblem("boss-register-decoder", "boss-positive-frame");
    for (const s of BOSS_POS_SETS) {
      const loNibble = 14;
      const unsignedVal = s.hiNibble * 16 + loNibble;
      const bitStr = decimalToUnsignedBits(unsignedVal, 8);
      const bits = strToBits(bitStr);
      const added = addNBit(unsignedVal, s.offsetPos, 8, true);
      const vars = {
        ...s,
        loNibble,
        unsignedVal,
        signedAfterOffset: added.signedValue,
        ...namedBitVars("b", bits),
      };

      expect(bossPos.schematic!(vars).bitGrid?.bits).toEqual(bits);
      expect(evalWithVars(getNumStep(bossPos, "unsigned-byte").expect, vars)).toBe(unsignedToDecimal(bitStr));
      expect(normalizeHex(decimalToHex(unsignedVal))).toBe(`${s.hiNibble}E`);
      expect(evalWithVars(getNumStep(bossPos, "offset-signed").expect, vars)).toBe(added.signedValue);
      expect(added.carryOut).toBe(false);
      expect(added.signedOverflow).toBe(true);
    }
  });
});

describe("chapter 22 play-through, XP voiding, boss bonus gating, and unit aggregation", () => {
  it("voids XP on Show me, enforces bossBonusFor, and persists Bit Wrangler badge across reload", () => {
    expect(xpForHints(0, true)).toBe(0);
    expect(bossBonusFor(BITS_BOSS_BONUS, false)).toBe(0);
    expect(bossBonusFor(BITS_BOSS_BONUS, true)).toBe(BITS_BOSS_BONUS);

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
    store.award("bits-numbers/binary-place-values:shown:1", xpForHints(2, true));
    expect(store.get().xp).toBe(0);

    let expected = 0;
    for (const lesson of bitsNumbersChapter.lessons) {
      for (const problem of lesson.problems ?? []) {
        const gain = problem.steps.length * 24;
        expected += gain;
        store.award(`${lessonKey("bits-numbers", lesson.id)}:${problem.id}:1`, gain);
      }
      store.completeLesson(lessonKey("bits-numbers", lesson.id), lesson.boss ? "bits-numbers" : undefined);
    }
    const bonus = bossBonusFor(BITS_BOSS_BONUS, true);
    store.award(`${lessonKey("bits-numbers", "boss-register-decoder")}:boss-bonus`, bonus);
    expected += bonus;

    const reloaded = createStore(storage);
    expect(reloaded.get().xp).toBe(expected);
    expect(reloaded.get().badges).toContain("bits-numbers");
    expect(reloaded.get().lessons).toContain("bits-numbers/boss-register-decoder");
  });

  it("withholds boss bonus in LessonView when every boss step uses Show me", async () => {
    const user = userEvent.setup();
    const prevWithBoss = [...CHAPTERS]
      .reverse()
      .find((c) => c.number < bitsNumbersChapter.number && c.lessons.some((l) => l.boss));
    if (prevWithBoss) {
      const prevBoss = prevWithBoss.lessons.find((l) => l.boss)!;
      progressStore.completeLesson(lessonKey(prevWithBoss.id, prevBoss.id));
    }
    for (const lesson of bitsNumbersChapter.lessons.slice(0, 4)) {
      progressStore.completeLesson(lessonKey("bits-numbers", lesson.id));
    }
    const startXp = progressStore.get().xp;

    render(
      createElement(
        MemoryRouter,
        { initialEntries: ["/learn/bits-numbers/boss-register-decoder"] },
        createElement(
          Routes,
          null,
          createElement(Route, { path: "/learn/:chapterId/:lessonId", element: createElement(LessonPage) }),
          createElement(Route, { path: "/path", element: createElement("div", null, "Path") }),
        ),
      ),
    );

    for (const problem of bitsNumbersChapter.lessons[4]!.problems ?? []) {
      for (const step of problem.steps) {
        if (step.kind === "number") {
          await user.type(screen.getByRole("textbox"), "9");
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

    await waitFor(() => expect(progressStore.get().lessons).toContain("bits-numbers/boss-register-decoder"));
    expect(progressStore.get().badges).toContain("bits-numbers");
    expect(progressStore.get().xp).toBe(startXp);
  }, 15000);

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

describe("chapter 22 SVG art and brief compliance", () => {
  it("ships original token-styled SVGs with role=img, aria-label, >22< chip, and zero raw colors", () => {
    for (const svg of ALL_SVGS) {
      expect(svg).toContain('role="img"');
      expect(svg).toContain('aria-label="');
      expect(svg).toContain("var(--accent)");
      expect(svg).toContain("var(--ink)");
      expect(svg).not.toMatch(/#[0-9a-fA-F]{3,8}/);
      expect(svg).not.toMatch(/\brgba?\s*\(/i);
      expect(svg).not.toMatch(/<script/i);
      expect(svg).not.toMatch(/UAH|Calhoun/i);
    }
    for (const hero of HERO_SVGS) {
      expect(hero).toContain(">22<");
    }
  });

  it("documents every Chapter 22 SVG slot and badge in art-briefs/chapter-22.md", () => {
    for (const file of [
      "public/art/chapter-22/binary-weights.svg",
      "public/art/chapter-22/hex-nibbles.svg",
      "public/art/chapter-22/twos-complement.svg",
      "public/art/chapter-22/overflow-wheel.svg",
      "public/art/chapter-22/boss-register.svg",
      "public/art/chapter-22/badge.svg",
    ]) {
      expect(artBrief).toContain(file);
    }
    expect(artBrief).toContain("Bit Wrangler");
    expect(artBrief).not.toMatch(/\b(UAH|Calhoun|EE\s?\d{3}|MA\s?\d{3}|PH\s?\d{3}|CPE\s?\d{3})\b/i);
  });
});

function strToBits(bitStr: string): (0 | 1)[] {
  return [...bitStr].map((ch) => (ch === "1" ? 1 : 0));
}

function namedBitVars(prefix: string, bits: readonly (0 | 1)[]): Record<string, number> {
  const out: Record<string, number> = {};
  const last = bits.length - 1;
  for (let i = 0; i < bits.length; i += 1) {
    out[`${prefix}${last - i}`] = bits[i]!;
  }
  return out;
}

function getProblem(lessonId: string, problemId: string): Problem {
  const lesson = bitsNumbersChapter.lessons.find((item) => item.id === lessonId);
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
