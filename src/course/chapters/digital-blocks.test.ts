import { describe, expect, it } from "vitest";
import badgeSvg from "../../../public/art/chapter-14/badge.svg?raw";
import bossAluSvg from "../../../public/art/chapter-14/boss-alu.svg?raw";
import decoderBlockSvg from "../../../public/art/chapter-14/decoder-block.svg?raw";
import fullAdderSvg from "../../../public/art/chapter-14/full-adder.svg?raw";
import hdlFpgaSvg from "../../../public/art/chapter-14/hdl-fpga.svg?raw";
import muxBlockSvg from "../../../public/art/chapter-14/mux-block.svg?raw";
import hdlSandboxCss from "../../ui/hdl-sandbox.css?raw";
import { gradeAnswer, toleranceFor, within } from "../../lib/answers";
import { evalWithVars } from "../../lib/expr";
import { fill, formatNum } from "../../lib/format";
import {
  decoder,
  evalHdl,
  fullAdder,
  hdlEquivalent,
  miniAluSlice4,
  mux2,
  mux4,
  parseHdl,
  priorityEncoder,
  rippleCarryAdder4,
  truthTable,
  type Bit,
} from "../../lib/hdl";
import { bossBonusFor, createStore, solutionUnlocked, xpForHints } from "../../lib/progress";
import { makeRng } from "../../lib/rng";
import { presentationFor, unitFor } from "../../ui/theme/units";
import { CHAPTERS, isLessonOpen, lessonKey } from "../catalog";
import type { ChoiceStep, NumStep, Problem } from "../types";
import { DIGITAL_BLOCKS_BOSS_BONUS, DIGITAL_BLOCKS_FOOTER, digitalBlocksChapter } from "./digital-blocks";

const HERO_ART = [muxBlockSvg, decoderBlockSvg, fullAdderSvg, hdlFpgaSvg, bossAluSvg];
const ALL_ART = [...HERO_ART, badgeSvg];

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

describe("chapter 14 metadata, catalog placement, and copy guardrails", () => {
  it("mounts digital-blocks right after preview and before efields with Unit C presentation", () => {
    const ids = CHAPTERS.map((chapter) => chapter.id);
    expect(ids.filter((id) => id === "digital-blocks")).toEqual(["digital-blocks"]);
    expect(ids.indexOf("digital-blocks")).toBe(ids.indexOf("preview") + 1);
    expect(ids.indexOf("efields")).toBe(ids.indexOf("digital-blocks") + 1);

    expect(digitalBlocksChapter.id).toBe("digital-blocks");
    expect(digitalBlocksChapter.number).toBe(14);
    expect(digitalBlocksChapter.title).toBe("Building blocks and a taste of HDL");
    expect(digitalBlocksChapter.art).toBe("digital-mux");
    expect(digitalBlocksChapter.badge).toBe("Block Architect");
    expect(digitalBlocksChapter.topics).toEqual([
      "Multiplexers",
      "Decoders and encoders",
      "Half and full adders",
      "Verilog-style HDL",
      "SSI/MSI vs programmable logic",
    ]);

    expect(unitFor("digital-blocks")).toBe("C");
    const pres = presentationFor("digital-blocks");
    expect(pres?.gateSolution).toBe(true);
    expect(pres?.bossBonus).toBe(DIGITAL_BLOCKS_BOSS_BONUS);
    expect(pres?.bossBonus).toBe(48);
    expect(pres?.footer).toBe(DIGITAL_BLOCKS_FOOTER);
    expect(pres?.footer).toBe("Voltage Academy is a practice companion to your college coursework, not a replacement for it.");
  });

  it("ships five playable lessons in order with hdl sandbox on lesson 4 and boss-mini-alu as boss", () => {
    expect(digitalBlocksChapter.lessons.map((lesson) => lesson.id)).toEqual([
      "mux-and-select",
      "decoders-encoders",
      "adders-ripple",
      "taste-of-hdl",
      "boss-mini-alu",
    ]);
    expect(digitalBlocksChapter.lessons.every((lesson) => lesson.kind === "play")).toBe(true);
    expect(digitalBlocksChapter.lessons[3]?.tool).toBe("hdl");
    expect(digitalBlocksChapter.lessons.at(-1)?.boss).toBe(true);
    expect(digitalBlocksChapter.lessons.filter((lesson) => lesson.boss)).toHaveLength(1);
    for (const lesson of digitalBlocksChapter.lessons) {
      expect(lesson.blocks?.length ?? 0).toBeGreaterThanOrEqual(4);
      expect(lesson.problems?.length ?? 0).toBe(2);
    }

    // Unlock rules: opens after previous boss (ac/boss-scope on this branch)
    const first = digitalBlocksChapter.lessons[0]!;
    expect(isLessonOpen(digitalBlocksChapter, first, [])).toBe(false);
    expect(isLessonOpen(digitalBlocksChapter, first, ["ac/boss-scope"])).toBe(true);
  });

  it("contains no university names, course numbers, raw markdown, or browser-storage reminders", () => {
    const corpus = JSON.stringify({
      chapter: digitalBlocksChapter,
      presentation: presentationFor("digital-blocks"),
    });
    expect(corpus).not.toMatch(/\b(UAH|Calhoun|MIT|Stanford|Harvard|EE\s?\d{3}|CPE\s?\d{3}|MA\s?\d{3}|PH\s?\d{3})\b/i);
    expect(corpus).not.toMatch(/on this browser|leaves this browser|localStorage/i);
    expect(corpus).not.toContain("**");
    expect(corpus).not.toContain("`");
  });
});

describe("chapter 14 generated problems, mistakes, and hints", () => {
  it("stays solvable over 40 seeds with distinct mistakes, plain-text hints, and zero hint-3 leaks", () => {
    for (const lesson of digitalBlocksChapter.lessons) {
      for (const problem of lesson.problems ?? []) {
        for (let seed = 1; seed <= 40; seed++) {
          const vars = problem.generate(makeRng(seed));
          for (const step of problem.steps) {
            expect(step.hints).toHaveLength(3);
            const renderedHints = step.hints.map((h) => fill(h, vars));
            for (const h of renderedHints) {
              expect(h.length).toBeGreaterThan(10);
              expect(h, `no raw LaTeX in hints ${lesson.id}/${problem.id}/${step.id}`).not.toContain("$");
            }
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
                expect(Number.isFinite(wrongVal), `mistake finite ${lesson.id}/${problem.id}/${numStep.id}`).toBe(true);
                expect(
                  within(wrongVal, expected, 0.015, abs),
                  `mistake collision ${lesson.id}/${problem.id}/${numStep.id} (${mistake.value}=${wrongVal} vs ${expected}) seed ${seed}`,
                ).toBe(false);
                expect(mistake.message, `no raw LaTeX in mistake ${lesson.id}/${problem.id}/${numStep.id}`).not.toContain("$");
              }

              expect(
                containsStandaloneNumber(hint3, expected),
                `hint 3 leaked answer ${expected} in ${lesson.id}/${problem.id}/${numStep.id} seed ${seed}: "${hint3}"`,
              ).toBe(false);
            } else {
              const cStep = step as ChoiceStep;
              const correctChoice = cStep.choices.find((c) => c.id === cStep.correct);
              expect(correctChoice, `${lesson.id}/${problem.id}/${cStep.id}`).toBeTruthy();
              for (const option of cStep.choices) {
                if (option.id === cStep.correct) continue;
                const msg = cStep.wrong[option.id];
                expect(msg && msg.length > 10, `wrong feedback for ${lesson.id}/${problem.id}/${cStep.id}:${option.id}`).toBe(true);
                expect(msg, `no raw LaTeX in wrong feedback ${lesson.id}/${problem.id}/${cStep.id}`).not.toContain("$");
              }
              const label = fill(correctChoice!.label, vars).toLowerCase();
              expect(
                hint3.toLowerCase().includes(label),
                `hint 3 leaked choice label "${label}" in ${lesson.id}/${problem.id}/${cStep.id}: "${hint3}"`,
              ).toBe(false);
            }
          }
        }
      }
    }
  });
});

describe("chapter 14 independent verification against src/lib/hdl.ts", () => {
  function findProblem(lessonId: string, problemId: string): Problem {
    const lesson = digitalBlocksChapter.lessons.find((l) => l.id === lessonId);
    const problem = lesson?.problems?.find((p) => p.id === problemId);
    if (!problem) throw new Error(`Missing problem ${lessonId}/${problemId}`);
    return problem;
  }

  it("verifies Lesson 1 MUX routing and XOR truth-table wiring via mux4()", () => {
    const p1 = findProblem("mux-and-select", "mux-sizing-and-route");
    for (let seed = 1; seed <= 25; seed++) {
      const vars = p1.generate(makeRng(seed));
      expect(1 << vars.nSel!).toBe(vars.nInputs);
      const s1 = vars.s1! as Bit;
      const s0 = vars.s0! as Bit;
      // Reconstruct the 4-bit output bus bit-by-bit using mux4
      let reconstructed = 0;
      for (let bit = 0; bit < 4; bit++) {
        const inputs: [Bit, Bit, Bit, Bit] = [
          ((vars.d0! >> bit) & 1) as Bit,
          ((vars.d1! >> bit) & 1) as Bit,
          ((vars.d2! >> bit) & 1) as Bit,
          ((vars.d3! >> bit) & 1) as Bit,
        ];
        reconstructed |= mux4(inputs, s1, s0) << bit;
      }
      expect(evalWithVars((p1.steps[1] as NumStep).expect, vars)).toBe(reconstructed);
    }

    // Verify XOR 4:1 MUX wiring (0, 1, 1, 0)
    for (const a of [0, 1] as const) {
      for (const b of [0, 1] as const) {
        expect(mux4([0, 1, 1, 0], a, b)).toBe(a ^ b);
      }
    }
  });

  it("verifies Lesson 2 decoder and priority encoder outputs against decoder() and priorityEncoder()", () => {
    const decProblem = findProblem("decoders-encoders", "decoder-addressing");
    for (let seed = 1; seed <= 25; seed++) {
      const vars = decProblem.generate(makeRng(seed));
      const idx = evalWithVars((decProblem.steps[1] as NumStep).expect, vars);
      const lines = decoder(idx, 3, 1);
      expect(lines.filter((b) => b === 1)).toHaveLength(1);
      expect(lines[idx]).toBe(1);
      expect(decoder(idx, 3, 0).every((b) => b === 0)).toBe(true);
    }

    const encProblem = findProblem("decoders-encoders", "priority-encoder-check");
    for (let seed = 1; seed <= 25; seed++) {
      const vars = encProblem.generate(makeRng(seed));
      const reqs: Bit[] = [0, 0, 0, 0, 0, 0, 0, 0];
      reqs[vars.lowReq!] = 1;
      reqs[vars.highReq!] = 1;
      const enc = priorityEncoder(reqs);
      expect(enc.valid).toBe(1);
      expect(evalWithVars((encProblem.steps[0] as NumStep).expect, vars)).toBe(enc.code);
    }
  });

  it("verifies Lesson 3 ripple-carry adder and Lesson 4 Verilog assign expressions", () => {
    const addProblem = findProblem("adders-ripple", "ripple-sum-and-carry");
    for (let seed = 1; seed <= 25; seed++) {
      const vars = addProblem.generate(makeRng(seed));
      const res = rippleCarryAdder4(vars.A!, vars.B!, vars.Cin! as Bit);
      expect(evalWithVars((addProblem.steps[0] as NumStep).expect, vars)).toBe(res.sum);
      expect(res.cout).toBe(1);
    }

    // Verify full-adder Verilog expressions match fullAdder()
    const sumTable = truthTable("assign s = a ^ b ^ cin;", ["a", "b", "cin"]);
    const coutTable = truthTable("assign cout = (a & b) | (cin & (a ^ b));", ["a", "b", "cin"]);
    expect(sumTable.ok && coutTable.ok).toBe(true);
    if (sumTable.ok && coutTable.ok) {
      for (let i = 0; i < 8; i++) {
        const row = sumTable.rows[i]!;
        const fa = fullAdder(row.inputs.a!, row.inputs.b!, row.inputs.cin!);
        expect(row.output).toBe(fa.sum);
        expect(coutTable.rows[i]!.output).toBe(fa.cout);
      }
    }

    // Verify Lesson 4 Verilog 2:1 MUX choice matches mux2()
    expect(hdlEquivalent("assign y = sel ? d1 : d0;", "assign y = (~sel & d0) | (sel & d1);")).toBe(true);
    const parsedMux = parseHdl("assign y = sel ? d1 : d0;");
    expect(parsedMux.ok).toBe(true);
    if (parsedMux.ok) {
      for (const sel of [0, 1] as const) {
        for (const d0 of [0, 1] as const) {
          for (const d1 of [0, 1] as const) {
            expect(evalHdl(parsedMux.ast, { sel, d0, d1 })).toBe(mux2(d0, d1, sel));
          }
        }
      }
    }
  });

  it("verifies Boss 4-bit mini-ALU slice against miniAluSlice4() and Verilog assign evaluation", () => {
    const bossAdd = findProblem("boss-mini-alu", "boss-alu-add");
    for (let seed = 1; seed <= 25; seed++) {
      const vars = bossAdd.generate(makeRng(seed));
      const alu = miniAluSlice4(vars.A!, vars.B!, vars.Cin! as Bit, 0);
      expect(evalWithVars((bossAdd.steps[0] as NumStep).expect, vars)).toBe(alu.y);
      expect(evalWithVars((bossAdd.steps[2] as NumStep).expect, vars)).toBe(alu.statusIndex);
      expect(alu.statusLines[alu.statusIndex]).toBe(1);
    }

    const bossHdl = findProblem("boss-mini-alu", "boss-alu-hdl");
    const parsedAluBit = parseHdl("assign y = op ? (a & b) : s;");
    expect(parsedAluBit.ok).toBe(true);
    for (let seed = 1; seed <= 25; seed++) {
      const vars = bossHdl.generate(makeRng(seed));
      const alu = miniAluSlice4(vars.A!, vars.B!, 0, 1);
      expect(evalWithVars((bossHdl.steps[1] as NumStep).expect, vars)).toBe(alu.y);
      expect(evalWithVars((bossHdl.steps[2] as NumStep).expect, vars)).toBe(alu.statusIndex);

      // Reconstruct the 4-bit output from the Verilog 1-bit slice expression
      if (parsedAluBit.ok) {
        let verilogY = 0;
        const added = rippleCarryAdder4(vars.A!, vars.B!, 0);
        for (let bit = 0; bit < 4; bit++) {
          const yBit = evalHdl(parsedAluBit.ast, {
            op: 1,
            a: ((vars.A! >> bit) & 1) as Bit,
            b: ((vars.B! >> bit) & 1) as Bit,
            s: added.bits[bit]!,
          });
          verilogY |= yBit << bit;
        }
        expect(verilogY).toBe(alu.y);
      }
    }
  });
});

describe("chapter 14 XP voiding, boss bonus gating, badge persistence, and art rules", () => {
  it("gates Show me after one attempt, voids XP on reveal, gates boss bonus, and persists Block Architect badge", () => {
    expect(solutionUnlocked(0, true)).toBe(false);
    expect(solutionUnlocked(1, true)).toBe(true);
    expect(xpForHints(0, true)).toBe(0);
    expect(xpForHints(3, true)).toBe(0);
    expect(xpForHints(0, false)).toBe(24);
    expect(bossBonusFor(DIGITAL_BLOCKS_BOSS_BONUS, false)).toBe(0);
    expect(bossBonusFor(DIGITAL_BLOCKS_BOSS_BONUS, true)).toBe(48);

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
    store.noteReveal();
    store.award("digital-blocks/mux-and-select:shown:1", xpForHints(1, true));
    expect(store.get().xp).toBe(0);

    let expectedXp = 0;
    for (const lesson of digitalBlocksChapter.lessons) {
      for (const problem of lesson.problems ?? []) {
        const gain = problem.steps.length * 24;
        expectedXp += gain;
        store.award(`${lessonKey("digital-blocks", lesson.id)}:${problem.id}:1`, gain);
      }
      store.completeLesson(lessonKey("digital-blocks", lesson.id), lesson.boss ? "digital-blocks" : undefined);
    }
    const bonus = bossBonusFor(DIGITAL_BLOCKS_BOSS_BONUS, true);
    store.award(`${lessonKey("digital-blocks", "boss-mini-alu")}:boss-bonus`, bonus);
    expectedXp += bonus;

    const reloaded = createStore(storage);
    expect(reloaded.get().xp).toBe(expectedXp);
    expect(reloaded.get().badges).toContain("digital-blocks");
    expect(reloaded.get().lessons).toContain("digital-blocks/boss-mini-alu");
  });

  it("keeps all Chapter 14 SVGs and HDL sandbox CSS token-colored, accessible, and offline", () => {
    for (const svg of ALL_ART) {
      expect(svg).toContain('role="img"');
      expect(svg).toMatch(/aria-label="[^"]+"/);
      expect(svg).toContain("var(--accent)");
      expect(svg).toContain("var(--ink)");
      expect(svg).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
      expect(svg).not.toMatch(/<script/i);
      expect(svg).not.toMatch(/https?:\/\/(?!www\.w3\.org\/2000\/svg)/i);
      expect(svg).not.toMatch(/UAH|Calhoun/i);
    }
    for (const hero of HERO_ART) {
      expect(hero).toContain(">14<");
    }
    expect(badgeSvg).toContain(">HDL<");
    expect(hdlSandboxCss).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    expect(hdlSandboxCss).not.toMatch(/rgba?\(/i);
  });
});
