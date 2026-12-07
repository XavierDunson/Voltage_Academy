import { describe, expect, it } from "vitest";
import badgeSvg from "../../../public/art/chapter-07/badge.svg?raw";
import blackBoxSvg from "../../../public/art/chapter-07/black-box.svg?raw";
import loadRemovedSvg from "../../../public/art/chapter-07/load-removed.svg?raw";
import originalCircuitSvg from "../../../public/art/chapter-07/original-circuit.svg?raw";
import sourcesOffSvg from "../../../public/art/chapter-07/sources-off.svg?raw";
import theveninNortonSvg from "../../../public/art/chapter-07/thevenin-norton.svg?raw";
import { gradeAnswer, within } from "../../lib/answers";
import { evalWithVars } from "../../lib/expr";
import { fill, formatNum, formatQty } from "../../lib/format";
import { createStore, xpForHints } from "../../lib/progress";
import { makeRng } from "../../lib/rng";
import { solveDC, type Element } from "../../lib/solver";
import { presentationFor, unitFor } from "../../ui/theme/units";
import { CHAPTERS, lessonKey } from "../catalog";
import type { NumStep, Problem } from "../types";
import {
  BOSS_TWO_LOAD_SETS,
  BOSS_VOC_LOAD_SETS,
  CURRENT_SOURCE_SETS,
  DIVIDER_THEVENIN_SETS,
  EQUIVALENTS_BOSS_BONUS,
  EQUIVALENTS_FOOTER,
  equivalentsChapter,
  TWO_SOURCE_THEVENIN_SETS,
} from "./equivalents";

const ART = [originalCircuitSvg, loadRemovedSvg, sourcesOffSvg, theveninNortonSvg, blackBoxSvg, badgeSvg];
const TEST_LOADS = [50, 150, 300, 600, 1200] as const;

/**
 * Independently measure (Voc, Isc, Rth) of any two-terminal linear DC network
 * using the nodal solver: open-circuit voltage at termA, then short-circuit
 * current through a 0 V wire from termA to ground.
 */
function measureThevenin(elements: Element[], termA: string, ground = "gnd") {
  const open = solveDC({ ground, elements });
  expect(open.ok).toBe(true);
  if (!open.ok) throw new Error(open.error);
  const voc = open.nodes[termA]!;

  // 0 V source with plus=gnd, minus=termA reports current out of +, i.e. from termA -> gnd inside the short.
  const shorted = solveDC({
    ground,
    elements: [...elements, { id: "short", kind: "V", plus: ground, minus: termA, volts: 0 }],
  });
  expect(shorted.ok).toBe(true);
  if (!shorted.ok) throw new Error(shorted.error);
  const isc = shorted.currents.short!;
  expect(isc).toBeGreaterThan(0);
  return { voc, isc, rth: voc / isc };
}

function solveLoadedCurrent(elements: Element[], termA: string, rl: number, ground = "gnd"): { il: number; vl: number } {
  const solved = solveDC({
    ground,
    elements: [...elements, { id: "RL", kind: "R", a: termA, b: ground, ohms: rl }],
  });
  expect(solved.ok).toBe(true);
  if (!solved.ok) throw new Error(solved.error);
  return { il: solved.currents.RL!, vl: solved.nodes[termA]! };
}

function dividerElements(Vs: number, R1: number, R2: number, R3: number): Element[] {
  return [
    { id: "Vs", kind: "V", plus: "src", minus: "gnd", volts: Vs },
    { id: "R1", kind: "R", a: "src", b: "d", ohms: R1 },
    { id: "R2", kind: "R", a: "d", b: "gnd", ohms: R2 },
    { id: "R3", kind: "R", a: "d", b: "a", ohms: R3 },
  ];
}

function twoSourceElements(V1: number, V2: number, R1: number, R2: number): Element[] {
  return [
    { id: "V1", kind: "V", plus: "left", minus: "gnd", volts: V1 },
    { id: "V2", kind: "V", plus: "right", minus: "gnd", volts: V2 },
    { id: "R1", kind: "R", a: "left", b: "a", ohms: R1 },
    { id: "R2", kind: "R", a: "right", b: "a", ohms: R2 },
  ];
}

function currentSourceElements(Is: number, R1: number, R2: number, R3: number): Element[] {
  return [
    { id: "Is", kind: "I", from: "gnd", to: "n1", amps: Is },
    { id: "R1", kind: "R", a: "n1", b: "gnd", ohms: R1 },
    { id: "R2", kind: "R", a: "n1", b: "a", ohms: R2 },
    { id: "R3", kind: "R", a: "a", b: "gnd", ohms: R3 },
  ];
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function containsStandaloneNumber(text: string, n: number): boolean {
  const formatted = formatNum(n);
  const re = new RegExp(`(?<![A-Za-z0-9.])${escapeRegex(formatted)}(?![A-Za-z0-9.])`);
  return re.test(text);
}

describe("chapter 7 content", () => {
  it("replaces the chapter 7 outline while preserving metadata and unit B mapping", () => {
    const ids = CHAPTERS.map((chapter) => chapter.id);
    expect(ids.filter((id) => id === "equivalents")).toEqual(["equivalents"]);
    expect(ids.indexOf("equivalents")).toBe(ids.indexOf("linear-systems") + 1);
    expect(equivalentsChapter.number).toBe(7);
    expect(equivalentsChapter.art).toBe("thevenin");
    expect(equivalentsChapter.title).toBe("Thévenin and Norton");
    expect(equivalentsChapter.blurb).toBe("Replace everything the load sees with one source and one resistor.");
    expect(equivalentsChapter.college).toBe("Intro DC circuits, equivalent circuits");
    expect(equivalentsChapter.topics).toEqual([
      "Thévenin voltage",
      "Thévenin resistance",
      "Norton current",
      "Source transformation",
    ]);
    expect(unitFor("equivalents")).toBe("B");
    expect(presentationFor("equivalents")?.gateSolution).toBe(false);
    expect(presentationFor("equivalents")?.bossBonus).toBe(EQUIVALENTS_BOSS_BONUS);
  });

  it("ships four playable lessons in order, with a boss and companion text", () => {
    expect(equivalentsChapter.lessons.map((lesson) => lesson.id)).toEqual([
      "voc-open-circuit",
      "rth-sources-off",
      "norton-source-transform",
      "boss-black-box",
    ]);
    expect(equivalentsChapter.lessons.every((lesson) => lesson.kind === "play")).toBe(true);
    expect(equivalentsChapter.lessons.at(-1)?.boss).toBe(true);
    const blob = JSON.stringify(equivalentsChapter);
    expect(blob).toContain(EQUIVALENTS_FOOTER);
    expect(blob).not.toMatch(/UAH|Calhoun|EE\s?\d|MA\s?\d/);
    for (const lesson of equivalentsChapter.lessons) {
      expect(lesson.blocks?.some((block) => block.type === "art")).toBe(true);
      expect(lesson.problems?.length).toBeGreaterThanOrEqual(1);
      expect(lesson.problems?.length).toBeLessThanOrEqual(3);
    }
  });

  it("gives every step 3 hints, a solution, an expect expression, and at least 2 mistakes", () => {
    for (const lesson of equivalentsChapter.lessons) {
      for (const problem of lesson.problems ?? []) {
        expect(problem.steps.length).toBeGreaterThan(0);
        for (const step of problem.steps) {
          expect(step.kind).toBe("number");
          if (step.kind !== "number") continue;
          expect(step.hints).toHaveLength(3);
          for (const hint of step.hints) expect(hint.trim().length).toBeGreaterThan(10);
          expect(step.solution.trim().length).toBeGreaterThan(10);
          expect(step.expect.trim().length).toBeGreaterThan(0);
          expect(step.mistakes?.length ?? 0).toBeGreaterThanOrEqual(2);
          for (const mistake of step.mistakes ?? []) {
            expect(mistake.message.trim().length).toBeGreaterThan(10);
          }
        }
      }
    }
  });

  it("is solvable over many seeds, mistakes never match the answer, and hint 3 never leaks the answer", () => {
    for (const lesson of equivalentsChapter.lessons) {
      for (const problem of lesson.problems ?? []) {
        for (let seed = 1; seed <= 40; seed += 1) {
          const vars = problem.generate(makeRng(seed));
          for (const value of Object.values(vars)) expect(Number.isFinite(value)).toBe(true);
          for (const step of problem.steps) {
            if (step.kind !== "number") continue;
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

describe("chapter 7 agrees with independent nodal solver (Voc, Isc, Rth, and load equivalence)", () => {
  it("matches every worked number in the readings against solveDC", () => {
    const base = dividerElements(15, 300, 600, 50);
    const { voc, isc, rth } = measureThevenin(base, "a");
    expect(voc).toBeCloseTo(10, 9);
    expect(rth).toBeCloseTo(250, 9);
    expect(isc).toBeCloseTo(0.04, 9);

    const load250 = solveLoadedCurrent(base, "a", 250);
    expect(load250.il).toBeCloseTo(0.02, 9);
    expect(load250.vl).toBeCloseTo(5, 9);

    const load750 = solveLoadedCurrent(base, "a", 750);
    expect(load750.il).toBeCloseTo(0.01, 9);
    expect(load750.vl).toBeCloseTo(7.5, 9);

    const load150 = solveLoadedCurrent(base, "a", 150);
    expect(load150.il).toBeCloseTo(0.025, 9);
  });

  it("verifies divider-network Vth, Rth, IN, and load currents for multiple loads", () => {
    const vocProb = getProblem("voc-open-circuit", "voc-divider");
    const rthProb = getProblem("rth-sources-off", "rth-voltage-source");
    const nortonProb = getProblem("norton-source-transform", "thevenin-to-norton");

    for (const s of DIVIDER_THEVENIN_SETS) {
      const base = dividerElements(s.Vs, s.R1, s.R2, s.R3);
      const { voc, isc, rth } = measureThevenin(base, "a");
      const open = solveDC({ ground: "gnd", elements: base });
      expect(open.ok).toBe(true);
      if (!open.ok) continue;

      expect(evalWithVars(getNumStep(vocProb, "vth").expect, s)).toBeCloseTo(voc, 9);
      expect(evalWithVars(getNumStep(vocProb, "idiv").expect, s)).toBeCloseTo(open.currents.R1!, 9);
      expect(evalWithVars(getNumStep(rthProb, "rth").expect, s)).toBeCloseTo(rth, 9);
      expect(evalWithVars(getNumStep(nortonProb, "inorton").expect, s)).toBeCloseTo(isc, 9);

      const loaded = solveLoadedCurrent(base, "a", s.RL);
      expect(evalWithVars(getNumStep(rthProb, "iload").expect, s)).toBeCloseTo(loaded.il, 9);
      expect(evalWithVars(getNumStep(nortonProb, "load-i").expect, s)).toBeCloseTo(loaded.il, 9);

      for (const rl of TEST_LOADS) {
        const full = solveLoadedCurrent(base, "a", rl);
        expect(voc / (rth + rl)).toBeCloseTo(full.il, 9);
        expect((isc * rth) / (rth + rl)).toBeCloseTo(full.il, 9);
      }
    }
  });

  it("verifies two-source T-network Voc, Rth, IN, and load currents for multiple loads", () => {
    const vocProb = getProblem("voc-open-circuit", "voc-kvl-two-source");
    const xformProb = getProblem("norton-source-transform", "source-transform-parallel");

    for (const s of TWO_SOURCE_THEVENIN_SETS) {
      const base = twoSourceElements(s.V1, s.V2, s.R1, s.R2);
      const { voc, isc, rth } = measureThevenin(base, "a");
      const open = solveDC({ ground: "gnd", elements: base });
      expect(open.ok).toBe(true);
      if (!open.ok) continue;

      expect(evalWithVars(getNumStep(vocProb, "loop-i").expect, s)).toBeCloseTo(open.currents.R1!, 9);
      expect(evalWithVars(getNumStep(vocProb, "vth").expect, s)).toBeCloseTo(voc, 9);
      expect(evalWithVars(getNumStep(xformProb, "in-total").expect, s)).toBeCloseTo(isc, 9);
      expect(evalWithVars(getNumStep(xformProb, "rth-par").expect, s)).toBeCloseTo(rth, 9);
      expect(evalWithVars(getNumStep(xformProb, "vth-comb").expect, s)).toBeCloseTo(voc, 9);

      for (const rl of TEST_LOADS) {
        const full = solveLoadedCurrent(base, "a", rl);
        expect(voc / (rth + rl)).toBeCloseTo(full.il, 9);
        expect((isc * rth) / (rth + rl)).toBeCloseTo(full.il, 9);
      }
    }
  });

  it("verifies current-source network Rth, Voc, and load currents for multiple loads", () => {
    const prob = getProblem("rth-sources-off", "rth-current-source");
    for (const s of CURRENT_SOURCE_SETS) {
      const base = currentSourceElements(s.Is, s.R1, s.R2, s.R3);
      const { voc, isc, rth } = measureThevenin(base, "a");

      expect(evalWithVars(getNumStep(prob, "rth").expect, s)).toBeCloseTo(rth, 9);
      expect(evalWithVars(getNumStep(prob, "vth").expect, s)).toBeCloseTo(voc, 9);

      for (const rl of TEST_LOADS) {
        const full = solveLoadedCurrent(base, "a", rl);
        expect(voc / (rth + rl)).toBeCloseTo(full.il, 9);
        expect((isc * rth) / (rth + rl)).toBeCloseTo(full.il, 9);
      }
    }
  });

  it("verifies boss black-box reconstructions and third-load predictions against hidden circuits", () => {
    const p1 = getProblem("boss-black-box", "black-box-two-loads");
    for (const s of BOSS_TWO_LOAD_SETS) {
      const base = dividerElements(s.Vs, s.R1, s.R2, s.R3);
      const { voc, rth } = measureThevenin(base, "a");
      const m1 = solveLoadedCurrent(base, "a", s.RL1);
      const m2 = solveLoadedCurrent(base, "a", s.RL2);
      const m3 = solveLoadedCurrent(base, "a", s.RL3);
      const vars = { RL1: s.RL1, I1: m1.il, VL1: m1.vl, RL2: s.RL2, I2: m2.il, VL2: m2.vl, RL3: s.RL3 };

      expect(evalWithVars(getNumStep(p1, "rth").expect, vars)).toBeCloseTo(rth, 9);
      expect(evalWithVars(getNumStep(p1, "vth").expect, vars)).toBeCloseTo(voc, 9);
      expect(evalWithVars(getNumStep(p1, "i3").expect, vars)).toBeCloseTo(m3.il, 9);
    }

    const p2 = getProblem("boss-black-box", "black-box-voc-load");
    for (const s of BOSS_VOC_LOAD_SETS) {
      const base = dividerElements(s.Vs, s.R1, s.R2, s.R3);
      const { voc, isc, rth } = measureThevenin(base, "a");
      const m1 = solveLoadedCurrent(base, "a", s.RL1);
      const m2 = solveLoadedCurrent(base, "a", s.RL2);
      const vars = { Voc: voc, RL1: s.RL1, VL1: m1.vl, RL2: s.RL2 };

      expect(evalWithVars(getNumStep(p2, "rth").expect, vars)).toBeCloseTo(rth, 9);
      expect(evalWithVars(getNumStep(p2, "inorton").expect, vars)).toBeCloseTo(isc, 9);
      expect(evalWithVars(getNumStep(p2, "v2").expect, vars)).toBeCloseTo(m2.vl, 9);
    }
  });
});

describe("chapter 7 play-through", () => {
  it("voids XP when the solution is shown and persists badge + boss bonus", () => {
    expect(xpForHints(0, true)).toBe(0);
    const storage = memory();
    const store = createStore(storage);
    store.noteReveal();
    store.award("equivalents/voc-open-circuit:shown:1", xpForHints(2, true));
    expect(store.get().xp).toBe(0);

    let expected = 0;
    for (const lesson of equivalentsChapter.lessons) {
      for (const problem of lesson.problems ?? []) {
        const gain = problem.steps.length * 24;
        expected += gain;
        store.award(`${lessonKey(equivalentsChapter.id, lesson.id)}:${problem.id}:1`, gain);
      }
      store.completeLesson(
        lessonKey(equivalentsChapter.id, lesson.id),
        lesson.boss ? equivalentsChapter.id : undefined,
      );
    }
    store.award(`${lessonKey(equivalentsChapter.id, "boss-black-box")}:boss-bonus`, EQUIVALENTS_BOSS_BONUS);
    expected += EQUIVALENTS_BOSS_BONUS;
    const reloaded = createStore(storage);
    expect(reloaded.get().xp).toBe(expected);
    expect(reloaded.get().badges).toContain("equivalents");
    expect(reloaded.get().lessons).toContain("equivalents/boss-black-box");
  });
});

describe("chapter 7 art slots", () => {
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
  const lesson = equivalentsChapter.lessons.find((item) => item.id === lessonId);
  const found = lesson?.problems?.find((item) => item.id === problemId);
  if (!found) throw new Error(`${lessonId}/${problemId}`);
  return found;
}

function getNumStep(item: Problem, id: string): NumStep {
  const step = item.steps.find((entry) => entry.id === id);
  if (!step || step.kind !== "number") throw new Error(id);
  return step;
}
