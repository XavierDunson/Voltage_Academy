// @vitest-environment jsdom
import { createElement } from "react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { gradeAnswer, toleranceFor, within } from "../../lib/answers";
import { evalWithVars } from "../../lib/expr";
import { fill, formatNum, formatQty } from "../../lib/format";
import {
  cmosInverterStatic,
  mosfetDrainBias,
  mosfetLowSideSwitch,
  mosfetRegionAndId,
} from "../../lib/mosfet";
import { bossBonusFor, createStore, progressStore, xpForHints } from "../../lib/progress";
import { makeRng } from "../../lib/rng";
import { MosfetCircuitSchematic, type MosfetCircuitSpec } from "../../ui/schematics/mosfet-circuit-schematic";
import { LessonPage } from "../../ui/screens";
import { presentationFor, unitFor } from "../../ui/theme/units";
import { CHAPTERS, isLessonOpen, lessonKey } from "../catalog";
import type { ChoiceStep, NumStep, Problem } from "../types";
import {
  BIAS_SAT_SETS,
  BIAS_TRIODE_SETS,
  BOSS_BIAS_SETS,
  BOSS_SWITCH_SETS,
  CMOS_HIGH_SETS,
  CMOS_LOW_SETS,
  LOWSIDE_EFF_SETS,
  LOWSIDE_LOSS_SETS,
  MOSFETS_BOSS_BONUS,
  MOSFETS_FOOTER,
  mosfetsChapter,
  REGION_SAT_SETS,
  REGION_TRIODE_SETS,
} from "./mosfets";

const ALLOWED_UNITS = new Set(["V", "A", "Ω", "W", ""]);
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

const HERO_SVG_FILES = [
  "mosfet-regions.svg",
  "mosfet-bias.svg",
  "mosfet-switch.svg",
  "cmos-inverter.svg",
  "boss-hbridge.svg",
] as const;

const ALL_SVG_FILES = [...HERO_SVG_FILES, "badge.svg"] as const;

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

describe("chapter 28 metadata, lesson structure, schematics, and tone", () => {
  it("defines exact Chapter 28 metadata, five playable lessons, schematics, and clean copy", () => {
    expect(mosfetsChapter.id).toBe("mosfets");
    expect(mosfetsChapter.number).toBe(28);
    expect(mosfetsChapter.title).toBe("MOSFETs and CMOS logic");
    expect(mosfetsChapter.badge).toBe("Gate Driver");
    expect(mosfetsChapter.art).toBe("mosfet-regions");
    expect(mosfetsChapter.topics).toEqual([
      "Cutoff, triode, and saturation",
      "Quadratic ID and DC biasing",
      "Low-side power switches",
      "CMOS inverter logic",
    ]);
    expect(mosfetsChapter.college.trim().length).toBeGreaterThan(10);
    expect(MOSFETS_BOSS_BONUS).toBe(48);
    expect(MOSFETS_FOOTER).toBe(
      "Voltage Academy is a practice companion to your college coursework, not a replacement for it.",
    );

    expect(mosfetsChapter.lessons.map((lesson) => lesson.id)).toEqual([
      "mosfet-cutoff-triode-sat",
      "quadratic-ids-biasing",
      "mosfet-lowside-switch",
      "cmos-inverter-link",
      "boss-hbridge-switch",
    ]);
    expect(mosfetsChapter.lessons.every((lesson) => lesson.kind === "play")).toBe(true);
    expect(mosfetsChapter.lessons.filter((lesson) => lesson.boss)).toHaveLength(1);
    expect(mosfetsChapter.lessons.at(-1)?.boss).toBe(true);

    const expectedArt = [
      "mosfet-regions",
      "mosfet-bias",
      "mosfet-switch",
      "mosfet-cmos",
      "mosfet-boss",
    ] as const;
    const expectedModes: MosfetCircuitSpec["mode"][] = [
      "nmos-bias",
      "nmos-bias",
      "lowside-switch",
      "cmos-inv",
      "hbridge-boss",
    ];

    mosfetsChapter.lessons.forEach((lesson, idx) => {
      expect(lesson.blocks?.some((block) => block.type === "art" && String(block.art) === expectedArt[idx])).toBe(true);
      expect(lesson.problems?.length ?? 0).toBeGreaterThanOrEqual(2);
      for (const problem of lesson.problems ?? []) {
        expect(problem.schematic, `${lesson.id}/${problem.id} missing schematic`).toBeDefined();
        const vars = problem.generate(makeRng(idx + 1));
        const spec = problem.schematic!(vars).mosfetCircuit!;
        expect(spec.kind).toBe("mosfet-circuit");
        expect(spec.mode).toBe(expectedModes[idx]);
        expect(spec.vddLabel.trim().length).toBeGreaterThan(0);
        expect(spec.gateLabel.trim().length).toBeGreaterThan(0);
        expect(spec.drainLabel.trim().length).toBeGreaterThan(0);

        const { container, unmount } = render(createElement(MosfetCircuitSchematic, { spec }));
        const svg = container.querySelector('svg[role="img"]');
        expect(svg).not.toBeNull();
        expect(svg?.getAttribute("aria-label")?.length ?? 0).toBeGreaterThan(10);
        unmount();
      }
    });

    const bossLesson = mosfetsChapter.lessons[4]!;
    const bossTotalSteps = (bossLesson.problems ?? []).reduce((sum, p) => sum + p.steps.length, 0);
    expect(bossTotalSteps).toBeGreaterThanOrEqual(4);
    expect(bossLesson.problems?.[0]?.steps.length ?? 0).toBeGreaterThanOrEqual(4);

    const corpus = JSON.stringify(mosfetsChapter);
    expect(corpus).toContain(MOSFETS_FOOTER);
    expect(corpus).not.toMatch(/\b(UAH|Calhoun|MIT|Stanford|Harvard|EE\s?\d{3}|CPE\s?\d{3}|MA\s?\d{3}|PH\s?\d{3})\b/i);
    expect(corpus).not.toMatch(/on this browser|in this browser|this browser|localStorage|saved locally/i);
    expect(corpus).not.toMatch(/\*\*|`/);
  });
});

describe("chapter 28 tutor rules over 40 seeds", () => {
  it("enforces safe var names, allowed units, zero LaTeX brace collisions, 3 non-leaking hints, and distinct mistakes", () => {
    for (const lesson of mosfetsChapter.lessons) {
      for (const problem of lesson.problems ?? []) {
        expect(problem.steps.length).toBeGreaterThan(0);
        for (let seed = 1; seed <= 40; seed++) {
          const vars = problem.generate(makeRng(seed));
          for (const [key, value] of Object.entries(vars)) {
            expect(RESERVED_VAR_NAMES.has(key.toLowerCase()), `${problem.id} uses reserved var ${key}`).toBe(false);
            expect(Number.isFinite(value), `${problem.id} var ${key} finite`).toBe(true);
          }

          // Verify no var name collides inside LaTeX subscripts such as \mathrm{GS}
          const templatesToCheck = [
            problem.intro,
            ...problem.steps.flatMap((step) => [step.prompt, step.solution]),
          ];
          for (const template of templatesToCheck) {
            const latexCommands = [...template.matchAll(/\\mathrm\{([A-Za-z_][A-Za-z0-9_]*)\}/g)];
            for (const match of latexCommands) {
              const ident = match[1]!;
              expect(
                Object.prototype.hasOwnProperty.call(vars, ident),
                `${problem.id} var ${ident} collides with \\mathrm{${ident}}`,
              ).toBe(false);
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

            if (step.kind === "choice") {
              const choiceStep = step as ChoiceStep;
              expect(choiceStep.choices.length).toBeGreaterThanOrEqual(3);
              expect(choiceStep.choices.some((c) => c.id === choiceStep.correct)).toBe(true);
              for (const c of choiceStep.choices) {
                expect(c.label.trim().length).toBeGreaterThan(3);
                expect(c.label, `${choiceStep.id} choice ${c.id} has $`).not.toContain("$");
                if (c.id === choiceStep.correct) continue;
                const msg = choiceStep.wrong[c.id];
                expect(msg, `missing wrong msg for ${problem.id}/${choiceStep.id}/${c.id}`).toBeDefined();
                expect(msg!.trim().length).toBeGreaterThan(10);
                expect(msg).not.toContain("$");
              }
              const correctChoice = choiceStep.choices.find((c) => c.id === choiceStep.correct)!;
              expect(
                filledHints[2]!.toLowerCase().includes(fill(correctChoice.label, vars).toLowerCase()),
              ).toBe(false);
              continue;
            }

            const numStep = step as NumStep;
            expect(
              ALLOWED_UNITS.has(numStep.unit),
              `${lesson.id}/${problem.id}/${numStep.id} invalid unit "${numStep.unit}"`,
            ).toBe(true);

            const expected = evalWithVars(numStep.expect, vars);
            const abs = numStep.abs !== undefined ? numStep.abs : toleranceFor(expected);
            expect(Number.isFinite(expected), `${lesson.id}/${problem.id}/${numStep.id} seed ${seed}`).toBe(true);
            expect(gradeAnswer(String(expected), expected, { unit: numStep.unit, abs }).status).toBe("correct");

            if (numStep.unit) {
              const qty = expected === 0 ? `0 ${numStep.unit}` : formatQty(expected, numStep.unit);
              expect(gradeAnswer(qty, expected, { unit: numStep.unit, abs }).status, `${numStep.id} ${qty}`).toBe(
                "correct",
              );
            }

            const filledMistakes = (numStep.mistakes ?? []).map((mistake) => ({
              raw: mistake.value,
              value: evalWithVars(mistake.value, vars),
              message: fill(mistake.message, vars),
            }));
            expect(filledMistakes.length, `${numStep.id} mistakes`).toBeGreaterThanOrEqual(2);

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
              if (numStep.unit) {
                const compactQty = formatQty(expected, numStep.unit);
                const spacedQty = compactQty.replace(/([0-9])([A-Za-zµ])/, "$1 $2");
                expect(
                  hintText.includes(compactQty) || hintText.includes(spacedQty),
                  `${numStep.id} hint ${idx + 1} leaked formatted qty ${compactQty}: "${hintText}"`,
                ).toBe(false);
              }
            });
          }
        }
      }
    }
  }, 15000);
});

describe("chapter 28 solver cross-checks against src/lib/mosfet", () => {
  it("verifies every worked example across the five lesson readings", () => {
    // Lesson 1 worked check: Vth = 1.5 V, kn = 4 mA/V^2, VGS = 4.5 V -> Vov = 3 V
    const l1Tri = mosfetRegionAndId(4.5, 0.2, 1.5, 0.004);
    expect(l1Tri.region).toBe("triode");
    expect(l1Tri.vovV).toBeCloseTo(3, 9);
    expect(l1Tri.rdsOnTriodeOhm).toBeCloseTo(1 / (0.004 * 3), 9);
    expect(l1Tri.idA).toBeCloseTo(2.32e-3, 9);

    const l1Sat = mosfetRegionAndId(4.5, 5, 1.5, 0.004);
    expect(l1Sat.region).toBe("saturation");
    expect(l1Sat.idA).toBeCloseTo(18e-3, 9);

    // Lesson 2 worked check: VDD = 6 V, RD = 1 kΩ, VGS = 4 V, Vth = 1 V, kn = 2 mA/V^2 -> triode VDS = 1 V, ID = 5 mA
    const l2Tri = mosfetDrainBias(6, 4, 1000, 1, 0.002);
    expect(l2Tri.region).toBe("triode");
    expect(l2Tri.vovV).toBeCloseTo(3, 9);
    expect(l2Tri.vdsV).toBeCloseTo(1, 9);
    expect(l2Tri.idA).toBeCloseTo(5e-3, 9);
    expect(l2Tri.pMosfetW).toBeCloseTo(5e-3, 9);

    // Lesson 3 worked check: VDD = 12 V, Rload = 3.9 Ω, RDS(on) = 0.1 Ω
    const l3Sw = mosfetLowSideSwitch(12, 3.9, 0.1);
    expect(l3Sw.iLoadA).toBeCloseTo(3, 9);
    expect(l3Sw.vdsOnV).toBeCloseTo(0.3, 9);
    expect(l3Sw.pMosfetW).toBeCloseTo(0.9, 9);
    expect(l3Sw.pLoadW).toBeCloseTo(35.1, 9);
    expect(l3Sw.efficiencyPct).toBeCloseTo(97.5, 9);

    // Lesson 4 worked check: VDD = 5 V, Vtn = 0.8 V, |Vtp| = 0.9 V
    const l4Low = cmosInverterStatic(5, 0.2, 0.8, 0.9);
    expect(l4Low).toEqual({ nmosState: "cutoff", pmosState: "conducting", voutIdealV: 5 });
    const l4High = cmosInverterStatic(5, 4.7, 0.8, 0.9);
    expect(l4High).toEqual({ nmosState: "conducting", pmosState: "cutoff", voutIdealV: 0 });
    expect(cmosInverterStatic(5, 4.1 + 1e-9, 0.8, 0.9).pmosState).toBe("cutoff");
  });

  it("verifies Lesson 1 saturation and triode sets against mosfetRegionAndId", () => {
    const pSat = getProblem("mosfet-cutoff-triode-sat", "guided-region-saturation");
    for (const s of REGION_SAT_SETS) {
      const vov = evalWithVars(getNumStep(pSat, "vov").expect, s);
      const id = evalWithVars(getNumStep(pSat, "id").expect, s);
      const res = mosfetRegionAndId(s.vgsV, s.vdsV, s.vthV, s.knA);

      expect(res.region).toBe("saturation");
      expect(vov).toBeCloseTo(res.vovV, 9);
      expect(id).toBeCloseTo(res.idA, 9);
      expect(s.vdsV).toBeGreaterThanOrEqual(vov);
    }

    const pTri = getProblem("mosfet-cutoff-triode-sat", "triode-rdson-and-id");
    for (const s of REGION_TRIODE_SETS) {
      const rdson = evalWithVars(getNumStep(pTri, "rdson").expect, s);
      const id = evalWithVars(getNumStep(pTri, "id").expect, s);
      const res = mosfetRegionAndId(s.vgsV, s.vdsV, s.vthV, s.knA);

      expect(res.region).toBe("triode");
      expect(rdson).toBeCloseTo(res.rdsOnTriodeOhm, 9);
      expect(id).toBeCloseTo(res.idA, 9);
      expect(s.vdsV).toBeLessThan(res.vovV);
    }
  });

  it("verifies Lesson 2 saturation and triode DC biasing sets against mosfetDrainBias", () => {
    const pSat = getProblem("quadratic-ids-biasing", "guided-dc-bias-sat");
    for (const s of BIAS_SAT_SETS) {
      const id = evalWithVars(getNumStep(pSat, "id").expect, s);
      const vds = evalWithVars(getNumStep(pSat, "vds").expect, s);
      const pMosfet = evalWithVars(getNumStep(pSat, "pmosfet").expect, s);
      const res = mosfetDrainBias(s.vddV, s.vgsV, s.rdOhm, s.vthV, s.knA);

      expect(res.region).toBe("saturation");
      expect(id).toBeCloseTo(res.idA, 9);
      expect(vds).toBeCloseTo(res.vdsV, 9);
      expect(pMosfet).toBeCloseTo(res.pMosfetW, 9);
      expect(vds).toBeGreaterThanOrEqual(res.vovV);
      expect(s.vddV - id * s.rdOhm).toBeCloseTo(vds, 9);
    }

    const pTri = getProblem("quadratic-ids-biasing", "triode-kvl-quadratic");
    for (const s of BIAS_TRIODE_SETS) {
      const vds = evalWithVars(getNumStep(pTri, "vds").expect, s);
      const id = evalWithVars(getNumStep(pTri, "id").expect, s);
      const pMosfet = evalWithVars(getNumStep(pTri, "pmosfet").expect, s);
      const res = mosfetDrainBias(s.vddV, s.vgsV, s.rdOhm, s.vthV, s.knA);

      expect(res.region).toBe("triode");
      expect(vds).toBeCloseTo(res.vdsV, 9);
      expect(id).toBeCloseTo(res.idA, 9);
      expect(pMosfet).toBeCloseTo(res.pMosfetW, 9);
      expect(vds).toBeGreaterThan(0);
      expect(vds).toBeLessThan(res.vovV);
      // Verify simultaneous KVL and triode current agreement
      expect((s.vddV - vds) / s.rdOhm).toBeCloseTo(id, 9);
      expect(s.knA * (res.vovV * vds - 0.5 * vds * vds)).toBeCloseTo(id, 9);
    }
  });

  it("verifies Lesson 3 low-side power switch sets against mosfetLowSideSwitch", () => {
    const pLoss = getProblem("mosfet-lowside-switch", "guided-lowside-loss");
    for (const s of LOWSIDE_LOSS_SETS) {
      const iLoad = evalWithVars(getNumStep(pLoss, "iload").expect, s);
      const vdsOn = evalWithVars(getNumStep(pLoss, "vdson").expect, s);
      const pMosfet = evalWithVars(getNumStep(pLoss, "pmosfet").expect, s);
      const res = mosfetLowSideSwitch(s.vddV, s.rLoadOhm, s.rdsOnOhm);

      expect(iLoad).toBeCloseTo(res.iLoadA, 9);
      expect(vdsOn).toBeCloseTo(res.vdsOnV, 9);
      expect(pMosfet).toBeCloseTo(res.pMosfetW, 9);
      expect(res.pLoadW + res.pMosfetW).toBeCloseTo(s.vddV * res.iLoadA, 9);
    }

    const pEff = getProblem("mosfet-lowside-switch", "lowside-load-efficiency");
    for (const s of LOWSIDE_EFF_SETS) {
      const iLoad = evalWithVars(getNumStep(pEff, "iload").expect, s);
      const pLoad = evalWithVars(getNumStep(pEff, "pload").expect, s);
      const eff = evalWithVars(getNumStep(pEff, "efficiency").expect, s);
      const res = mosfetLowSideSwitch(s.vddV, s.rLoadOhm, s.rdsOnOhm);

      expect(iLoad).toBeCloseTo(res.iLoadA, 9);
      expect(pLoad).toBeCloseTo(res.pLoadW, 9);
      expect(eff).toBeCloseTo(res.efficiencyPct, 9);
    }
  });

  it("verifies Lesson 4 CMOS inverter sets against cmosInverterStatic", () => {
    const pLow = getProblem("cmos-inverter-link", "guided-cmos-low-input");
    for (const s of CMOS_LOW_SETS) {
      const vOut = evalWithVars(getNumStep(pLow, "vout").expect, s);
      const margin = evalWithVars(getNumStep(pLow, "noise-margin").expect, s);
      const res = cmosInverterStatic(s.vddV, s.vinV, s.vtnV, s.vtpMagV);

      expect(res.nmosState).toBe("cutoff");
      expect(res.pmosState).toBe("conducting");
      expect(vOut).toBeCloseTo(res.voutIdealV, 9);
      expect(margin).toBeGreaterThan(0);
      expect(s.vinV + margin).toBeCloseTo(s.vtnV, 9);
      expect(cmosInverterStatic(s.vddV, s.vtnV - 1e-9, s.vtnV, s.vtpMagV).nmosState).toBe("cutoff");
      expect(cmosInverterStatic(s.vddV, s.vtnV + 1e-6, s.vtnV, s.vtpMagV).nmosState).toBe("conducting");
    }

    const pHigh = getProblem("cmos-inverter-link", "cmos-high-and-static");
    for (const s of CMOS_HIGH_SETS) {
      const vOut = evalWithVars(getNumStep(pHigh, "vout").expect, s);
      const staticI = evalWithVars(getNumStep(pHigh, "static-i").expect, s);
      const minHigh = evalWithVars(getNumStep(pHigh, "min-high-vin").expect, s);
      const res = cmosInverterStatic(s.vddV, s.vinV, s.vtnV, s.vtpMagV);

      expect(res.nmosState).toBe("conducting");
      expect(res.pmosState).toBe("cutoff");
      expect(vOut).toBeCloseTo(res.voutIdealV, 9);
      expect(staticI).toBe(0);
      expect(s.vinV).toBeGreaterThanOrEqual(minHigh);
      expect(cmosInverterStatic(s.vddV, minHigh + 1e-9, s.vtnV, s.vtpMagV).pmosState).toBe("cutoff");
      expect(cmosInverterStatic(s.vddV, minHigh - 1e-6, s.vtnV, s.vtpMagV).pmosState).toBe("conducting");
    }
  });

  it("verifies Boss stage 1 and stage 2 against cmosInverterStatic, mosfetLowSideSwitch, and mosfetDrainBias", () => {
    const b1 = getProblem("boss-hbridge-switch", "boss-cmos-lowside-switch");
    for (const s of BOSS_SWITCH_SETS) {
      const cmos = cmosInverterStatic(s.vLogic, s.vinV, s.vtnV, s.vtpMagV);
      expect(cmos.pmosState).toBe("conducting");
      expect(cmos.nmosState).toBe("cutoff");
      expect(cmos.voutIdealV).toBeCloseTo(s.vLogic, 9);
      expect(cmos.voutIdealV).toBeGreaterThan(s.vthPwr);

      const iLoad = evalWithVars(getNumStep(b1, "iload").expect, s);
      const vdsOn = evalWithVars(getNumStep(b1, "vdson").expect, s);
      const pMosfet = evalWithVars(getNumStep(b1, "pmosfet").expect, s);
      const eff = evalWithVars(getNumStep(b1, "efficiency").expect, s);
      const sw = mosfetLowSideSwitch(s.vddV, s.rLoadOhm, s.rdsOnOhm);

      expect(iLoad).toBeCloseTo(sw.iLoadA, 9);
      expect(vdsOn).toBeCloseTo(sw.vdsOnV, 9);
      expect(pMosfet).toBeCloseTo(sw.pMosfetW, 9);
      expect(eff).toBeCloseTo(sw.efficiencyPct, 9);
      expect(vdsOn).toBeLessThan(s.vLogic - s.vthPwr);
    }

    const b2 = getProblem("boss-hbridge-switch", "boss-driver-bias-verify");
    for (const s of BOSS_BIAS_SETS) {
      const vov = evalWithVars(getNumStep(b2, "vov").expect, s);
      const id = evalWithVars(getNumStep(b2, "id").expect, s);
      const vds = evalWithVars(getNumStep(b2, "vds").expect, s);
      const pMosfet = evalWithVars(getNumStep(b2, "pmosfet").expect, s);
      const bias = mosfetDrainBias(s.vddV, s.vgsV, s.rdOhm, s.vthV, s.knA);

      expect(bias.region).toBe("saturation");
      expect(vov).toBeCloseTo(bias.vovV, 9);
      expect(id).toBeCloseTo(bias.idA, 9);
      expect(vds).toBeCloseTo(bias.vdsV, 9);
      expect(pMosfet).toBeCloseTo(bias.pMosfetW, 9);
    }
  });
});

describe("chapter 28 XP voiding, boss bonus gating, and badge reload persistence", () => {
  it("voids XP on Show me, enforces bossBonusFor cleanly, and persists Gate Driver badge across reload", () => {
    expect(xpForHints(0, true)).toBe(0);
    expect(bossBonusFor(MOSFETS_BOSS_BONUS, false)).toBe(0);
    expect(bossBonusFor(MOSFETS_BOSS_BONUS, true)).toBe(MOSFETS_BOSS_BONUS);

    const voidStorage = memory();
    const voidStore = createStore(voidStorage);
    voidStore.noteReveal();
    voidStore.award("mosfets/mosfet-cutoff-triode-sat:shown:1", xpForHints(2, true));
    voidStore.award(
      `${lessonKey("mosfets", "boss-hbridge-switch")}:boss-bonus`,
      bossBonusFor(MOSFETS_BOSS_BONUS, false),
    );
    expect(voidStore.get().xp).toBe(0);

    const storage = memory();
    const store = createStore(storage);
    let expected = 0;
    for (const lesson of mosfetsChapter.lessons) {
      for (const problem of lesson.problems ?? []) {
        const gain = problem.steps.length * 24;
        expected += gain;
        store.award(`${lessonKey("mosfets", lesson.id)}:${problem.id}:1`, gain);
      }
      store.completeLesson(lessonKey("mosfets", lesson.id), lesson.boss ? "mosfets" : undefined);
    }
    const bonus = bossBonusFor(MOSFETS_BOSS_BONUS, true);
    store.award(`${lessonKey("mosfets", "boss-hbridge-switch")}:boss-bonus`, bonus);
    expected += bonus;

    const reloaded = createStore(storage);
    expect(reloaded.get().xp).toBe(expected);
    expect(reloaded.get().badges).toContain("mosfets");
    for (const lesson of mosfetsChapter.lessons) {
      expect(reloaded.get().lessons).toContain(lessonKey("mosfets", lesson.id));
    }
  });
});

describe("chapter 28 SVG art and art brief compliance", () => {
  it("ships original token-styled SVGs under public/art/chapter-28 and a matching art-briefs/chapter-28.md", async () => {
    const fsId = "node:fs";
    const pathId = "node:path";
    const { readdirSync, readFileSync } = (await import(/* @vite-ignore */ fsId)) as {
      readdirSync: (dir: string) => string[];
      readFileSync: (file: string, encoding: string) => string;
    };
    const { join } = (await import(/* @vite-ignore */ pathId)) as {
      join: (...parts: string[]) => string;
    };

    const svgFiles = readdirSync("public/art/chapter-28")
      .filter((f) => f.endsWith(".svg"))
      .sort();
    for (const expectedFile of ALL_SVG_FILES) {
      expect(svgFiles).toContain(expectedFile);
    }

    for (const file of ALL_SVG_FILES) {
      const svg = readFileSync(join("public/art/chapter-28", file), "utf8");
      expect(svg, `${file} role`).toContain('role="img"');
      expect(svg, `${file} aria-label`).toContain('aria-label="');
      expect(svg, `${file} --accent`).toContain("var(--accent)");
      expect(svg, `${file} --ink`).toContain("var(--ink)");
      expect(svg, `${file} raw hex`).not.toMatch(/#[0-9a-fA-F]{3,8}/);
      expect(svg, `${file} raw rgb`).not.toMatch(/\brgba?\s*\(/i);
      expect(svg, `${file} script`).not.toMatch(/<script/i);
      expect(svg, `${file} school name`).not.toMatch(/UAH|Calhoun|MIT|Stanford|Harvard/i);
    }

    for (const file of HERO_SVG_FILES) {
      const svg = readFileSync(join("public/art/chapter-28", file), "utf8");
      expect(svg, `${file} chapter chip`).toContain(">28<");
    }

    const badgeSvg = readFileSync(join("public/art/chapter-28", "badge.svg"), "utf8");
    expect(badgeSvg).toContain(">FET<");

    const brief = readFileSync("art-briefs/chapter-28.md", "utf8");
    expect(brief).toContain("chapter-28/");
    expect(brief).not.toMatch(/\b(UAH|Calhoun|MIT|Stanford|Harvard|EE\s?\d{3}|CPE\s?\d{3}|MA\s?\d{3}|PH\s?\d{3})\b/i);
    for (const file of ALL_SVG_FILES) {
      expect(brief, `art brief mentions ${file}`).toContain(file);
    }
  });
});

describe("chapter 28 Phase 2 catalog, unit, gating, and LessonPage boss wiring", () => {
  it("mounts mosfets in Unit G before efields with matching presentation metadata", () => {
    const ids = CHAPTERS.map((chapter) => chapter.id);
    expect(ids.filter((id) => id === "mosfets")).toEqual(["mosfets"]);
    const idx = ids.indexOf("mosfets");
    expect(idx).toBeGreaterThan(-1);
    expect(idx).toBeLessThan(ids.indexOf("efields"));
    expect(unitFor("mosfets")).toBe("G");

    const pres = presentationFor("mosfets");
    expect(pres).toBeDefined();
    expect(pres?.gateSolution).toBe(true);
    expect(pres?.bossBonus).toBe(MOSFETS_BOSS_BONUS);
    expect(pres?.badgeTitle).toBe("Gate Driver");
    expect(pres?.footer).toBe(MOSFETS_FOOTER);
    expect(pres?.bossNote).not.toMatch(/this browser|localStorage|saved locally/i);
  });

  it("gates mosfets behind its predecessor boss and gates the next chapter behind boss-hbridge-switch", () => {
    const idx = CHAPTERS.findIndex((c) => c.id === "mosfets");
    const first = mosfetsChapter.lessons[0]!;
    const prevWithBoss = [...CHAPTERS.slice(0, idx)]
      .reverse()
      .find((c) => c.number < mosfetsChapter.number && c.lessons.some((l) => l.boss))!;
    const prevBoss = prevWithBoss.lessons.find((l) => l.boss)!;
    const prevBossKey = lessonKey(prevWithBoss.id, prevBoss.id);
    const nextChapter = CHAPTERS[idx + 1]!;

    expect(isLessonOpen(mosfetsChapter, first, [])).toBe(false);
    expect(isLessonOpen(mosfetsChapter, first, [prevBossKey])).toBe(true);
    expect(isLessonOpen(nextChapter, nextChapter.lessons[0]!, [prevBossKey])).toBe(false);
    expect(isLessonOpen(nextChapter, nextChapter.lessons[0]!, ["mosfets/boss-hbridge-switch"])).toBe(true);
  });

  it("withholds boss bonus in LessonPage when every boss step uses Show me", async () => {
    const user = userEvent.setup();
    const idx = CHAPTERS.findIndex((c) => c.id === "mosfets");
    const prevWithBoss = [...CHAPTERS.slice(0, idx)]
      .reverse()
      .find((c) => c.number < mosfetsChapter.number && c.lessons.some((l) => l.boss));
    if (prevWithBoss) {
      const prevBoss = prevWithBoss.lessons.find((l) => l.boss)!;
      progressStore.completeLesson(lessonKey(prevWithBoss.id, prevBoss.id));
    }
    for (const lesson of mosfetsChapter.lessons.slice(0, 4)) {
      progressStore.completeLesson(lessonKey("mosfets", lesson.id));
    }
    const startXp = progressStore.get().xp;

    render(
      createElement(
        MemoryRouter,
        { initialEntries: ["/learn/mosfets/boss-hbridge-switch"] },
        createElement(
          Routes,
          null,
          createElement(Route, { path: "/learn/:chapterId/:lessonId", element: createElement(LessonPage) }),
          createElement(Route, { path: "/path", element: createElement("div", null, "Path") }),
        ),
      ),
    );

    for (const problem of mosfetsChapter.lessons[4]!.problems ?? []) {
      for (const step of problem.steps) {
        if (step.kind === "number") {
          await user.type(screen.getByRole("textbox"), "999");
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

    await waitFor(() => expect(progressStore.get().lessons).toContain("mosfets/boss-hbridge-switch"));
    expect(progressStore.get().badges).toContain("mosfets");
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
  const lesson = mosfetsChapter.lessons.find((item) => item.id === lessonId);
  const found = lesson?.problems?.find((item) => item.id === problemId);
  if (!found) throw new Error(`${lessonId}/${problemId}`);
  return found;
}

function getNumStep(item: Problem, id: string): NumStep {
  const step = item.steps.find((entry) => entry.id === id);
  if (!step || step.kind !== "number") throw new Error(id);
  return step;
}
