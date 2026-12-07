// @vitest-environment jsdom
import { createElement } from "react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import badgeSvg from "../../../public/art/chapter-15/badge.svg?raw";
import bossCrosswalkSvg from "../../../public/art/chapter-15/boss-crosswalk.svg?raw";
import countersSvg from "../../../public/art/chapter-15/counters.svg?raw";
import dffEdgeSvg from "../../../public/art/chapter-15/dff-edge.svg?raw";
import fsmDiagramSvg from "../../../public/art/chapter-15/fsm-diagram.svg?raw";
import latchesSvg from "../../../public/art/chapter-15/latches.svg?raw";
import { gradeAnswer, toleranceFor, within } from "../../lib/answers";
import { evalWithVars } from "../../lib/expr";
import { fill, formatNum, formatQty } from "../../lib/format";
import {
  crosswalkOutputs,
  crosswalkStep,
  divideFrequencyHz,
  evalDff,
  evalDLatch,
  evalSrLatch,
  maxClockHz,
  minPeriodSec,
  modFrequencyHz,
  nextJk,
  requiredFlipFlops,
  setupMarginNs,
} from "../../lib/fsm";
import { bossBonusFor, createStore, progressStore, xpForHints } from "../../lib/progress";
import { makeRng } from "../../lib/rng";
import { LessonPage, ProgressPage } from "../../ui/screens";
import { presentationFor, unitFor } from "../../ui/theme/units";
import { CHAPTERS, isLessonOpen, lessonKey } from "../catalog";
import type { ChoiceStep, NumStep, Problem } from "../types";
import {
  BOSS_CROSSWALK_SETS,
  D_LATCH_SETS,
  DFF_TIMING_SETS,
  DIVIDER_SETS,
  FLIP_FLOPS_BOSS_BONUS,
  FLIP_FLOPS_FOOTER,
  flipFlopsFsmChapter,
  FSM_STATE_COUNT_SETS,
  MOD_COUNTER_SETS,
  SLACK_TIMING_SETS,
  SR_LATCH_SETS,
  UNUSED_STATE_SETS,
} from "./flip-flops-fsm";

const HERO_SVGS = [latchesSvg, dffEdgeSvg, countersSvg, fsmDiagramSvg, bossCrosswalkSvg];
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

describe("chapter 15 metadata, placement, and tone", () => {
  it("mounts chapter 15 directly after preview and before efields with Unit C mapping", () => {
    const ids = CHAPTERS.map((chapter) => chapter.id);
    expect(ids.filter((id) => id === "flip-flops-fsm")).toEqual(["flip-flops-fsm"]);
    expect(ids.indexOf("flip-flops-fsm")).toBe(ids.indexOf("preview") + 1);
    expect(ids.indexOf("efields")).toBeGreaterThan(ids.indexOf("flip-flops-fsm"));
    expect(flipFlopsFsmChapter.number).toBe(15);
    expect(flipFlopsFsmChapter.art).toBe("ff-fsm");
    expect(flipFlopsFsmChapter.badge).toBe("State Keeper");
    expect(unitFor("flip-flops-fsm")).toBe("C");

    const pres = presentationFor("flip-flops-fsm");
    expect(pres?.gateSolution).toBe(true);
    expect(pres?.bossBonus).toBe(FLIP_FLOPS_BOSS_BONUS);
    expect(pres?.badgeTitle).toBe("State Keeper");
    expect(pres?.footer).toBe(FLIP_FLOPS_FOOTER);
    expect(FLIP_FLOPS_FOOTER).toBe("Voltage Academy is a practice companion to your college coursework, not a replacement for it.");
  });

  it("ships five playable lessons in order with FsmLab on lesson 4 and >=4 boss steps", () => {
    expect(flipFlopsFsmChapter.lessons.map((l) => l.id)).toEqual([
      "latches-memory",
      "edge-triggered-dff",
      "t-jk-counters",
      "fsm-design",
      "boss-traffic-fsm",
    ]);
    expect(flipFlopsFsmChapter.lessons.every((l) => l.kind === "play")).toBe(true);
    expect(flipFlopsFsmChapter.lessons[3]?.tool).toBe("fsm");
    expect(flipFlopsFsmChapter.lessons.filter((l) => l.boss)).toHaveLength(1);
    expect(flipFlopsFsmChapter.lessons.at(-1)?.boss).toBe(true);
    expect(flipFlopsFsmChapter.lessons.at(-1)?.problems?.[0]?.steps.length).toBeGreaterThanOrEqual(4);

    for (const lesson of flipFlopsFsmChapter.lessons.slice(0, 4)) {
      expect(lesson.problems?.length).toBe(2);
      expect(lesson.blocks?.some((b) => b.type === "art")).toBe(true);
    }
    expect(flipFlopsFsmChapter.lessons[4]?.blocks?.some((b) => b.type === "art")).toBe(true);

    const corpus = JSON.stringify({ chapter: flipFlopsFsmChapter, presentation: presentationFor("flip-flops-fsm") });
    expect(corpus).toContain(FLIP_FLOPS_FOOTER);
    expect(corpus).not.toMatch(/\b(UAH|Calhoun|EE\s?\d{3}|CPE\s?\d{3}|MA\s?\d{3}|PH\s?\d{3})\b/i);
    expect(corpus).not.toMatch(/on this browser|in this browser|localStorage/i);
    expect(corpus).not.toMatch(/\*\*|`/);
  });

  it("opens after ac/boss-scope and gates the next chapter behind boss-traffic-fsm", () => {
    const ids = CHAPTERS.map((chapter) => chapter.id);
    const first = flipFlopsFsmChapter.lessons[0]!;
    const nextChapter = CHAPTERS[ids.indexOf("flip-flops-fsm") + 1]!;
    expect(isLessonOpen(flipFlopsFsmChapter, first, [])).toBe(false);
    expect(isLessonOpen(flipFlopsFsmChapter, first, ["ac/boss-scope"])).toBe(true);
    expect(isLessonOpen(nextChapter, nextChapter.lessons[0]!, ["ac/boss-scope"])).toBe(false);
    expect(isLessonOpen(nextChapter, nextChapter.lessons[0]!, ["flip-flops-fsm/boss-traffic-fsm"])).toBe(true);
  });
});

describe("chapter 15 tutor rules over 40 seeds", () => {
  it("has valid variable names, 3 non-leaking hints, targeted mistakes, and zero raw $ in hints or mistakes", () => {
    for (const lesson of flipFlopsFsmChapter.lessons) {
      for (const problem of lesson.problems ?? []) {
        expect(problem.steps.length).toBeGreaterThan(0);
        for (let seed = 1; seed <= 40; seed++) {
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
              for (const mistake of numStep.mistakes ?? []) {
                expect(mistake.message, `${numStep.id} mistake has $`).not.toContain("$");
                expect(mistake.message.trim().length).toBeGreaterThan(10);
                const wrongVal = evalWithVars(mistake.value, vars);
                expect(Number.isFinite(wrongVal), `${numStep.id} mistake ${mistake.value}`).toBe(true);
                expect(
                  within(wrongVal, expected, 0.015, abs),
                  `${lesson.id}/${problem.id}/${numStep.id} mistake ${mistake.value}=${wrongVal} collided with ${expected} on seed ${seed}`,
                ).toBe(false);
                const miss = gradeAnswer(String(wrongVal), expected, { unit: numStep.unit, abs }, [
                  { value: wrongVal, message: fill(mistake.message, vars) },
                ]);
                expect(miss.status).toBe("wrong");
                if (miss.status === "wrong") expect(miss.message).toBe(fill(mistake.message, vars));
              }

              // Check ALL 3 hints against expected value, formatted qty, and raw expect
              filledHints.forEach((hintText, idx) => {
                if (numStep.expect.length > 2) {
                  expect(hintText, `${numStep.id} hint ${idx + 1} leaked raw expect`).not.toContain(numStep.expect);
                }
                const givens = Object.values(vars);
                const matchesExpected = containsStandaloneNumber(hintText, expected);
                const expectedMatchesGiven = givens.some((g) => within(g, expected, 0.015, abs));
                if (matchesExpected && !expectedMatchesGiven) {
                  throw new Error(`${lesson.id}/${problem.id}/${numStep.id} seed ${seed} hint ${idx + 1} leaked ${expected}: "${hintText}"`);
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

describe("chapter 15 independent math & FSM solver verification", () => {
  it("verifies latch, DFF timing, counter, and crosswalk FSM formulas against src/lib/fsm.ts", () => {
    expect(evalSrLatch(1, 0, 0)).toEqual({ q: 1, qBar: 0, mode: "set" });
    expect(evalSrLatch(0, 0, 1)).toEqual({ q: 1, qBar: 0, mode: "hold" });
    expect(evalSrLatch(1, 1, 1)).toEqual({ q: 0, qBar: 0, mode: "forbidden" });
    expect(evalDLatch(0, 0, 1)).toEqual({ q: 1, qBar: 0, transparent: false });
    expect(evalDff(1, 0, 1, 0)).toEqual({ q: 1, qBar: 0, risingEdge: true });
    expect(nextJk(1, 1, 1)).toBe(0);

    for (const s of SR_LATCH_SETS) {
      expect(evalWithVars(getNumStep(getProblem("latches-memory", "sr-latch-trace"), "set-delay").expect, s)).toBeCloseTo(
        2 * s.tNor * 1e-9,
        15,
      );
    }
    for (const s of D_LATCH_SETS) {
      expect(evalWithVars(getNumStep(getProblem("latches-memory", "d-latch-enable"), "d-to-q").expect, s)).toBeCloseTo(
        (s.tAnd + 2 * s.tNor) * 1e-9,
        15,
      );
    }
    for (const s of DFF_TIMING_SETS) {
      const p = getProblem("edge-triggered-dff", "dff-capture");
      expect(evalWithVars(getNumStep(p, "tmin").expect, s)).toBeCloseTo(minPeriodSec(s.tcq, s.tcomb, s.tsu), 15);
      expect(evalWithVars(getNumStep(p, "fmax").expect, s)).toBeCloseTo(maxClockHz(s.tcq, s.tcomb, s.tsu), 2);
    }
    for (const s of SLACK_TIMING_SETS) {
      const p = getProblem("edge-triggered-dff", "slack-and-fmax");
      expect(evalWithVars(getNumStep(p, "fmax").expect, s)).toBeCloseTo(maxClockHz(s.tcq, s.tcomb, s.tsu), 2);
      expect(evalWithVars(getNumStep(p, "slack").expect, s)).toBeCloseTo(setupMarginNs(s.tclkNs, s.tcq, s.tcomb, s.tsu) * 1e-9, 15);
    }
    for (const s of DIVIDER_SETS) {
      const p = getProblem("t-jk-counters", "jk-and-div");
      expect(evalWithVars(getNumStep(p, "states").expect, s)).toBe(2 ** s.nFF);
      expect(evalWithVars(getNumStep(p, "fout").expect, s)).toBeCloseTo(divideFrequencyHz(s.fClkMHz * 1e6, s.nFF), 2);
    }
    for (const s of MOD_COUNTER_SETS) {
      const p = getProblem("t-jk-counters", "mod-n-counter");
      expect(evalWithVars(getNumStep(p, "need-ff").expect, s)).toBe(requiredFlipFlops(s.modN));
      expect(evalWithVars(getNumStep(p, "wrap-freq").expect, s)).toBeCloseTo(modFrequencyHz(s.fClkKHz * 1000, s.modN), 2);
    }
    for (const s of FSM_STATE_COUNT_SETS) {
      const p = getProblem("fsm-design", "moore-vs-mealy");
      expect(evalWithVars(getNumStep(p, "extra-ff").expect, s)).toBe(requiredFlipFlops(s.totalStates));
    }
    for (const s of UNUSED_STATE_SETS) {
      const p = getProblem("fsm-design", "next-state-logic");
      expect(evalWithVars(getNumStep(p, "unused").expect, s)).toBe(2 ** requiredFlipFlops(s.usedStates) - s.usedStates);
      expect(evalWithVars(getNumStep(p, "cycle-time").expect, s)).toBeCloseTo(s.cycleLen / s.tickHz, 9);
    }
    for (const s of BOSS_CROSSWALK_SETS) {
      const p = getProblem("boss-traffic-fsm", "crosswalk-signoff");
      expect(evalWithVars(getNumStep(p, "state-count").expect, s)).toBe(requiredFlipFlops(s.numStates));
      expect(evalWithVars(getNumStep(p, "min-period").expect, s)).toBeCloseTo(minPeriodSec(s.tcq, s.tcomb, s.tsu), 15);
      expect(evalWithVars(getNumStep(p, "max-freq").expect, s)).toBeCloseTo(maxClockHz(s.tcq, s.tcomb, s.tsu), 2);
    }

    // Lesson 4 and Boss FSM states agree with crosswalkStep / crosswalkOutputs
    expect(crosswalkStep("EW_GREEN", true).state).toBe("EW_GREEN");
    expect(crosswalkStep("NS_YELLOW", true).state).toBe("EW_GREEN");
    expect(crosswalkOutputs("EW_GREEN")).toMatchObject({ nsLight: "RED", ewLight: "GREEN", walk: true });
  });
});

describe("chapter 15 play-through, XP voiding, boss bonus gating, and unit aggregation", () => {
  it("voids XP on Show me, gates bossBonusFor cleanly, and persists State Keeper badge", () => {
    expect(xpForHints(0, true)).toBe(0);
    expect(bossBonusFor(FLIP_FLOPS_BOSS_BONUS, false)).toBe(0);
    expect(bossBonusFor(FLIP_FLOPS_BOSS_BONUS, true)).toBe(FLIP_FLOPS_BOSS_BONUS);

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
    store.award("flip-flops-fsm/latches-memory:shown:1", xpForHints(2, true));
    expect(store.get().xp).toBe(0);

    let expected = 0;
    for (const lesson of flipFlopsFsmChapter.lessons) {
      for (const problem of lesson.problems ?? []) {
        const gain = problem.steps.length * 24;
        expected += gain;
        store.award(`${lessonKey("flip-flops-fsm", lesson.id)}:${problem.id}:1`, gain);
      }
      store.completeLesson(lessonKey("flip-flops-fsm", lesson.id), lesson.boss ? "flip-flops-fsm" : undefined);
    }
    const bonus = bossBonusFor(FLIP_FLOPS_BOSS_BONUS, true);
    store.award(`${lessonKey("flip-flops-fsm", "boss-traffic-fsm")}:boss-bonus`, bonus);
    expected += bonus;

    const reloaded = createStore(storage);
    expect(reloaded.get().xp).toBe(expected);
    expect(reloaded.get().badges).toContain("flip-flops-fsm");
    expect(reloaded.get().lessons).toContain("flip-flops-fsm/boss-traffic-fsm");
  });

  it("withholds boss bonus in LessonView when every boss step uses Show me", async () => {
    const user = userEvent.setup();
    progressStore.completeLesson("ac/boss-scope");
    for (const lesson of flipFlopsFsmChapter.lessons.slice(0, 4)) {
      progressStore.completeLesson(lessonKey("flip-flops-fsm", lesson.id));
    }
    const startXp = progressStore.get().xp;

    render(
      createElement(
        MemoryRouter,
        { initialEntries: ["/learn/flip-flops-fsm/boss-traffic-fsm"] },
        createElement(
          Routes,
          null,
          createElement(Route, { path: "/learn/:chapterId/:lessonId", element: createElement(LessonPage) }),
          createElement(Route, { path: "/path", element: createElement("div", null, "Path") }),
        ),
      ),
    );

    const bossSteps = flipFlopsFsmChapter.lessons[4]!.problems![0]!.steps;
    for (const step of bossSteps) {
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

    await waitFor(() => expect(progressStore.get().lessons).toContain("flip-flops-fsm/boss-traffic-fsm"));
    expect(progressStore.get().badges).toContain("flip-flops-fsm");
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
    // Tiles XP meter (1) + 1 meter per unique UnitId (A, B, F, E, D, C, I -> 7 units)
    const uniqueUnits = new Set(CHAPTERS.map((c) => unitFor(c.id)));
    expect(meters.length).toBe(1 + uniqueUnits.size);
  });
});

describe("chapter 15 CSS & SVG token compliance", () => {
  it("keeps fsm-lab.css strictly on design tokens", async () => {
    const fsId = "node:fs";
    const { readFileSync } = (await import(/* @vite-ignore */ fsId)) as {
      readFileSync: (file: string, encoding: string) => string;
    };
    const fsmLabCss = readFileSync("src/ui/fsm-lab.css", "utf8");
    expect(fsmLabCss).not.toMatch(/#[0-9a-fA-F]{3,8}/);
    expect(fsmLabCss).not.toMatch(/\brgba?\s*\(/i);
    expect(fsmLabCss).not.toMatch(/box-shadow\s*:/i);
    expect(fsmLabCss).not.toMatch(/border-radius\s*:/i);
    expect(fsmLabCss).toMatch(/var\(--paper-hi\)/);
    expect(fsmLabCss).toMatch(/var\(--accent\)/);
    expect(fsmLabCss).toMatch(/var\(--mono\)/);
  });

  it("ships original token-styled SVGs with role=img, aria-label, >15< chip, and zero raw colors", () => {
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
      expect(hero).toContain(">15<");
    }
    expect(badgeSvg).toContain(">FSM<");
  });
});

function getProblem(lessonId: string, problemId: string): Problem {
  const lesson = flipFlopsFsmChapter.lessons.find((item) => item.id === lessonId);
  const found = lesson?.problems?.find((item) => item.id === problemId);
  if (!found) throw new Error(`${lessonId}/${problemId}`);
  return found;
}

function getNumStep(item: Problem, id: string): NumStep {
  const step = item.steps.find((entry) => entry.id === id);
  if (!step || step.kind !== "number") throw new Error(id);
  return step;
}
