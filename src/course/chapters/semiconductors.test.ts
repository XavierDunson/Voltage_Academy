// @vitest-environment jsdom
import { createElement } from "react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import badgeSvg from "../../../public/art/chapter-25/badge.svg?raw";
import bossJunctionSvg from "../../../public/art/chapter-25/boss-junction.svg?raw";
import crystalsBandsSvg from "../../../public/art/chapter-25/crystals-bands.svg?raw";
import dopingNpSvg from "../../../public/art/chapter-25/doping-np.svg?raw";
import driftDiffusionSvg from "../../../public/art/chapter-25/drift-diffusion.svg?raw";
import pnJunctionSvg from "../../../public/art/chapter-25/pn-junction.svg?raw";
import { gradeAnswer, toleranceFor, within } from "../../lib/answers";
import { evalWithVars } from "../../lib/expr";
import { fill, formatNum, formatQty } from "../../lib/format";
import { bossBonusFor, createStore, progressStore, xpForHints } from "../../lib/progress";
import { makeRng } from "../../lib/rng";
import {
  EPS_SI_F_PER_CM,
  MU_N_SI,
  MU_P_SI,
  NI_SI_300K,
  Q_E,
  VT_300K,
  builtInPotentialV,
  dopedBarResistance,
  junctionDepletionAndShare,
  massActionMinority,
  siliconConductivity,
} from "../../lib/semiconductors";
import type { PnJunctionSpec } from "../../ui/schematics/pn-junction-schematic";
import { LessonPage } from "../../ui/screens";
import { presentationFor, unitFor } from "../../ui/theme/units";
import { CHAPTERS, isLessonOpen, lessonKey } from "../catalog";
import type { ChoiceStep, NumStep, Problem } from "../types";
import {
  ACCEPTOR_DOPING_SETS,
  ASYM_PN_SETS,
  BOSS_BAR_JUNCTION_SETS,
  BOSS_DEPLETION_SETS,
  DONOR_DOPING_SETS,
  EQ_PN_SETS,
  INTRINSIC_BAR_SETS,
  INTRINSIC_CARRIER_SETS,
  N_BAR_SETS,
  P_BAR_SETS,
  SEMICONDUCTORS_BOSS_BONUS,
  SEMICONDUCTORS_FOOTER,
  semiconductorsChapter,
} from "./semiconductors";

const HERO_SVGS = [crystalsBandsSvg, dopingNpSvg, driftDiffusionSvg, pnJunctionSvg, bossJunctionSvg];
const ALL_SVGS = [...HERO_SVGS, badgeSvg];
const ALLOWED_UNITS = new Set(["V", "A", "Ω", "S", "W", ""]);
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

describe("chapter 25 metadata, placement, and tone", () => {
  it("defines exact Chapter 25 metadata, five playable lessons, PnJunctionSpec modes, >=4 boss steps, and clean copy", () => {
    expect(semiconductorsChapter.id).toBe("semiconductors");
    expect(semiconductorsChapter.number).toBe(25);
    expect(semiconductorsChapter.title).toBe("Semiconductors 101");
    expect(semiconductorsChapter.badge).toBe("Carrier Guide");
    expect(semiconductorsChapter.art).toBe("semi-lattice");
    expect(semiconductorsChapter.topics).toEqual([
      "Lattices & thermal carriers",
      "Doping & mass-action law",
      "Drift & silicon bars",
      "Equilibrium p-n junction",
    ]);
    expect(SEMICONDUCTORS_BOSS_BONUS).toBe(48);
    expect(SEMICONDUCTORS_FOOTER).toBe(
      "Voltage Academy is a practice companion to your college coursework, not a replacement for it.",
    );

    expect(semiconductorsChapter.lessons.map((lesson) => lesson.id)).toEqual([
      "crystals-covalent-bands",
      "doping-n-p-type",
      "drift-diffusion",
      "pn-junction-equilibrium",
      "boss-junction-design",
    ]);
    expect(semiconductorsChapter.lessons.map((lesson) => lesson.title)).toEqual([
      "Silicon lattices, covalent bonds, and thermal carriers",
      "Donor & acceptor doping and the mass-action law",
      "Drift, diffusion, and resistivity in silicon bars",
      "The p-n junction at zero bias and built-in potential",
      "Boss: doped bar & built-in junction design",
    ]);
    expect(semiconductorsChapter.lessons.every((lesson) => lesson.kind === "play")).toBe(true);
    expect(semiconductorsChapter.lessons.filter((lesson) => lesson.boss)).toHaveLength(1);
    expect(semiconductorsChapter.lessons.at(-1)?.boss).toBe(true);
    expect(semiconductorsChapter.lessons.at(-1)?.problems?.[0]?.steps.length).toBeGreaterThanOrEqual(4);

    const expectedArt = ["semi-lattice", "semi-doping", "semi-drift", "semi-junction", "semi-boss"] as const;
    const expectedModes: PnJunctionSpec["mode"][] = [
      "carrier-profile",
      "carrier-profile",
      "doped-bar",
      "equilibrium-pn",
      "boss-junction",
    ];
    semiconductorsChapter.lessons.forEach((lesson, idx) => {
      expect(lesson.blocks?.some((block) => block.type === "art" && block.art === expectedArt[idx])).toBe(true);
      expect(lesson.problems?.length ?? 0).toBeGreaterThanOrEqual(2);
      for (const problem of lesson.problems ?? []) {
        expect(problem.schematic).toBeDefined();
        const spec = problem.schematic!(problem.generate(makeRng(1)));
        expect(spec.kind).toBe("pn-junction");
        expect(spec.pnJunction).toBeDefined();
        expect(spec.pnJunction?.kind).toBe("pn-junction");
        expect(spec.pnJunction?.mode).toBe(expectedModes[idx]);
        expect(spec.pnJunction?.pRegionLabel.trim().length).toBeGreaterThan(0);
        expect(spec.pnJunction?.nRegionLabel.trim().length).toBeGreaterThan(0);
        expect(spec.pnJunction?.junctionLabel.trim().length).toBeGreaterThan(0);
      }
    });

    const corpus = JSON.stringify({ chapter: semiconductorsChapter, presentation: presentationFor("semiconductors") });
    expect(corpus).toContain(SEMICONDUCTORS_FOOTER);
    expect(corpus).not.toMatch(/\b(UAH|Calhoun|MIT|Stanford|Harvard|EE\s?\d{3}|CPE\s?\d{3}|MA\s?\d{3}|PH\s?\d{3})\b/i);
    expect(corpus).not.toMatch(/on this browser|in this browser|this browser|localStorage|saved locally/i);
    expect(corpus).not.toMatch(/\*\*|`/);
  });

  it("mounts semiconductors in Unit G between flip-flops-fsm and efields and enforces boss gating", () => {
    const ids = CHAPTERS.map((chapter) => chapter.id);
    expect(ids.filter((id) => id === "semiconductors")).toEqual(["semiconductors"]);
    expect(ids.indexOf("semiconductors")).toBeGreaterThan(ids.indexOf("flip-flops-fsm"));
    expect(ids.indexOf("semiconductors")).toBeLessThan(ids.indexOf("efields"));
    expect(unitFor("semiconductors")).toBe("G");

    const idx = ids.indexOf("semiconductors");
    const first = semiconductorsChapter.lessons[0]!;
    const prevWithBoss = [...CHAPTERS.slice(0, idx)]
      .reverse()
      .find((c) => c.number < semiconductorsChapter.number && c.lessons.some((l) => l.boss))!;
    const prevBoss = prevWithBoss.lessons.find((l) => l.boss)!;
    const prevBossKey = lessonKey(prevWithBoss.id, prevBoss.id);
    const nextChapter = CHAPTERS[idx + 1]!;

    expect(isLessonOpen(semiconductorsChapter, first, [])).toBe(false);
    expect(isLessonOpen(semiconductorsChapter, first, [prevBossKey])).toBe(true);
    expect(isLessonOpen(nextChapter, nextChapter.lessons[0]!, [prevBossKey])).toBe(false);
    expect(isLessonOpen(nextChapter, nextChapter.lessons[0]!, ["semiconductors/boss-junction-design"])).toBe(true);

    const pres = presentationFor("semiconductors");
    expect(pres).toBeDefined();
    expect(pres?.gateSolution).toBe(true);
    expect(pres?.bossBonus).toBe(SEMICONDUCTORS_BOSS_BONUS);
    expect(pres?.badgeTitle).toBe("Carrier Guide");
    expect(pres?.footer).toBe(SEMICONDUCTORS_FOOTER);
  });
});

describe("chapter 25 tutor rules over 40 seeds", () => {
  it("uses safe variables, allowed NumStep units, 3 non-leaking hints without $, non-colliding mistakes, and valid ChoiceSteps", () => {
    for (const lesson of semiconductorsChapter.lessons) {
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
              expect(h, `${lesson.id}/${problem.id}/${step.id} hint has unresolved {var}`).not.toMatch(/\{[A-Za-z_]/);
            }

            if (step.kind === "number") {
              const numStep = step as NumStep;
              expect(ALLOWED_UNITS.has(numStep.unit), `${numStep.id} disallowed unit ${numStep.unit}`).toBe(true);

              const expected = evalWithVars(numStep.expect, vars);
              const abs = numStep.abs !== undefined ? numStep.abs : toleranceFor(expected);
              expect(Number.isFinite(expected), `${lesson.id}/${problem.id}/${numStep.id} seed ${seed}`).toBe(true);
              expect(gradeAnswer(String(expected), expected, { unit: numStep.unit, abs }).status).toBe("correct");

              if (numStep.unit) {
                const qty = formatQty(expected, numStep.unit);
                expect(
                  gradeAnswer(qty, expected, { unit: numStep.unit, abs }).status,
                  `${numStep.id} ${qty} failed gradeAnswer`,
                ).toBe("correct");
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
  }, 15000);
});

describe("chapter 25 independent semiconductor solver verification", () => {
  it("verifies Lesson 1 intrinsic carrier counts, electron share, resistivity, resistance, and conductance", () => {
    expect(Q_E).toBe(1.602176634e-19);
    expect(VT_300K).toBe(0.02585);
    expect(NI_SI_300K).toBe(1.5e10);
    expect(MU_N_SI).toBe(1350);
    expect(MU_P_SI).toBe(480);

    const p1 = getProblem("crystals-covalent-bands", "lattice-intrinsic-carriers");
    const cond = siliconConductivity(NI_SI_300K, NI_SI_300K);
    for (const s of INTRINSIC_CARRIER_SETS) {
      const vars = { ...s, niVal: NI_SI_300K, muNVal: MU_N_SI, muPVal: MU_P_SI };
      const count = evalWithVars(getNumStep(p1, "intrinsic-electron-count").expect, vars);
      const share = evalWithVars(getNumStep(p1, "electron-sigma-share").expect, vars);

      expect(count / (NI_SI_300K * s.volMm3 * 1e-3)).toBeCloseTo(1, 12);
      expect(share).toBeCloseTo(cond.nSharePct / 100, 12);
    }

    const p2 = getProblem("crystals-covalent-bands", "intrinsic-resistivity-conductance");
    for (const s of INTRINSIC_BAR_SETS) {
      const vars = { ...s, qE: Q_E, niVal: NI_SI_300K, muNVal: MU_N_SI, muPVal: MU_P_SI };
      const rhoK = evalWithVars(getNumStep(p2, "rho-kohms-cm").expect, vars);
      const res = evalWithVars(getNumStep(p2, "intrinsic-bar-r").expect, vars);
      const g = evalWithVars(getNumStep(p2, "intrinsic-bar-g").expect, vars);

      const bar = dopedBarResistance(cond.conductivitySPerCm, s.lengthCm, s.areaCm2);
      expect(rhoK).toBeCloseTo(cond.resistivityOhmCm / 1000, 9);
      expect(res / bar.resistanceOhm).toBeCloseTo(1, 12);
      expect(g / bar.conductanceS).toBeCloseTo(1, 12);
    }
  });

  it("verifies Lesson 2 donor and acceptor doping against massActionMinority", () => {
    const p1 = getProblem("doping-n-p-type", "donor-mass-action");
    for (const s of DONOR_DOPING_SETS) {
      const vars = { ...s, niVal: NI_SI_300K };
      const solved = massActionMinority(s.ndCm3);

      const boost = evalWithVars(getNumStep(p1, "majority-boost").expect, vars);
      const minP = evalWithVars(getNumStep(p1, "minority-holes").expect, vars);
      const ratio = evalWithVars(getNumStep(p1, "carrier-ratio").expect, vars);

      expect(boost / (solved.majorityCm3 / NI_SI_300K)).toBeCloseTo(1, 12);
      expect(minP / solved.minorityCm3).toBeCloseTo(1, 12);
      expect(ratio / solved.ratio).toBeCloseTo(1, 12);
    }

    const p2 = getProblem("doping-n-p-type", "acceptor-order-magnitude");
    for (const s of ACCEPTOR_DOPING_SETS) {
      const vars = { ...s, niVal: NI_SI_300K };
      const solved = massActionMinority(s.naCm3);

      const minN = evalWithVars(getNumStep(p2, "minority-electrons").expect, vars);
      const decades = evalWithVars(getNumStep(p2, "decade-separation").expect, vars);

      expect(minN / solved.minorityCm3).toBeCloseTo(1, 12);
      expect(decades).toBeCloseTo(Math.log10(solved.ratio), 12);
    }
  });

  it("verifies Lesson 3 n-type and p-type bars against siliconConductivity and dopedBarResistance", () => {
    const p1 = getProblem("drift-diffusion", "n-bar-drift-ohm");
    for (const s of N_BAR_SETS) {
      const vars = { ...s, qE: Q_E, muNVal: MU_N_SI, muPVal: MU_P_SI };
      const carriers = massActionMinority(s.ndCm3);
      const cond = siliconConductivity(carriers.majorityCm3, carriers.minorityCm3);
      const bar = dopedBarResistance(cond.conductivitySPerCm, s.lengthCm, s.areaCm2, s.vApplied);

      const sigma = evalWithVars(getNumStep(p1, "bar-sigma").expect, vars);
      const r = evalWithVars(getNumStep(p1, "bar-resistance").expect, vars);
      const g = evalWithVars(getNumStep(p1, "bar-conductance").expect, vars);
      const i = evalWithVars(getNumStep(p1, "bar-current").expect, vars);

      expect(sigma).toBeCloseTo(cond.conductivitySPerCm, 9);
      expect(r / bar.resistanceOhm).toBeCloseTo(1, 9);
      expect(g / bar.conductanceS).toBeCloseTo(1, 9);
      expect(i / bar.currentA).toBeCloseTo(1, 9);
    }

    const p2 = getProblem("drift-diffusion", "p-bar-vs-n-bar");
    for (const s of P_BAR_SETS) {
      const vars = { ...s, qE: Q_E, muNVal: MU_N_SI, muPVal: MU_P_SI };
      const carriers = massActionMinority(s.naCm3);
      const cond = siliconConductivity(carriers.minorityCm3, carriers.majorityCm3);
      const bar = dopedBarResistance(cond.conductivitySPerCm, s.lengthCm, s.areaCm2, s.vApplied);

      const r = evalWithVars(getNumStep(p2, "p-bar-r").expect, vars);
      const g = evalWithVars(getNumStep(p2, "p-bar-g").expect, vars);
      const i = evalWithVars(getNumStep(p2, "p-bar-i").expect, vars);

      expect(r / bar.resistanceOhm).toBeCloseTo(1, 9);
      expect(g / bar.conductanceS).toBeCloseTo(1, 9);
      expect(i / bar.currentA).toBeCloseTo(1, 9);
    }
  });

  it("verifies Lesson 4 built-in potential and charge-neutral width ratio against builtInPotentialV and junctionDepletionAndShare", () => {
    const p1 = getProblem("pn-junction-equilibrium", "pn-vbi-and-balance");
    for (const s of EQ_PN_SETS) {
      const vars = { ...s, vtVal: VT_300K, niVal: NI_SI_300K };
      const vbi = evalWithVars(getNumStep(p1, "vbi").expect, vars);
      const ratio = evalWithVars(getNumStep(p1, "xp-over-xn").expect, vars);
      const dep = junctionDepletionAndShare(s.naCm3, s.ndCm3);

      expect(vbi).toBeCloseTo(builtInPotentialV(s.naCm3, s.ndCm3), 12);
      expect(vbi).toBeCloseTo(dep.vbiV, 12);
      expect(ratio).toBeCloseTo(dep.xpUm / dep.xnUm, 12);
      expect((s.naCm3 * dep.xpUm) / (s.ndCm3 * dep.xnUm)).toBeCloseTo(1, 12);
    }

    const p2 = getProblem("pn-junction-equilibrium", "pn-asymmetric-depletion");
    for (const s of ASYM_PN_SETS) {
      const vars = { ...s, vtVal: VT_300K, niVal: NI_SI_300K };
      const vbi = evalWithVars(getNumStep(p2, "vbi-asym").expect, vars);
      const ratio = evalWithVars(getNumStep(p2, "xp-over-xn").expect, vars);
      const dep = junctionDepletionAndShare(s.naCm3, s.ndCm3);

      expect(vbi).toBeCloseTo(builtInPotentialV(s.naCm3, s.ndCm3), 12);
      expect(ratio).toBeCloseTo(dep.xpUm / dep.xnUm, 12);
      expect(dep.xpUm).toBeGreaterThan(dep.xnUm);
    }
  });

  it("verifies Lesson 5 boss ballast bar, reverse-biased barrier, total W, and n-side penetration against all solvers", () => {
    const p1 = getProblem("boss-junction-design", "boss-bar-and-barrier");
    for (const s of BOSS_BAR_JUNCTION_SETS) {
      const vars = { ...s, qE: Q_E, vtVal: VT_300K, niVal: NI_SI_300K, muNVal: MU_N_SI, muPVal: MU_P_SI };
      const carriers = massActionMinority(s.ndCm3);
      const cond = siliconConductivity(carriers.majorityCm3, carriers.minorityCm3);
      const bar = dopedBarResistance(cond.conductivitySPerCm, s.lengthCm, s.areaCm2, s.vTest);
      const dep = junctionDepletionAndShare(s.naCm3, s.ndCm3, s.vrV);

      expect(evalWithVars(getNumStep(p1, "boss-bar-r").expect, vars) / bar.resistanceOhm).toBeCloseTo(1, 9);
      expect(evalWithVars(getNumStep(p1, "boss-bar-i").expect, vars) / bar.currentA).toBeCloseTo(1, 9);
      expect(evalWithVars(getNumStep(p1, "boss-vbi").expect, vars)).toBeCloseTo(dep.vbiV, 12);
      expect(evalWithVars(getNumStep(p1, "boss-total-barrier").expect, vars)).toBeCloseTo(dep.totalBarrierV, 12);
    }

    const p2 = getProblem("boss-junction-design", "boss-depletion-width-share");
    for (const s of BOSS_DEPLETION_SETS) {
      const vars = { ...s, qE: Q_E, vtVal: VT_300K, niVal: NI_SI_300K, epsSiVal: EPS_SI_F_PER_CM };
      const dep = junctionDepletionAndShare(s.naCm3, s.ndCm3, s.vrV);

      expect(evalWithVars(getNumStep(p2, "boss-total-barrier-2").expect, vars)).toBeCloseTo(dep.totalBarrierV, 12);
      expect(evalWithVars(getNumStep(p2, "boss-w-um").expect, vars)).toBeCloseTo(dep.wUm, 10);
      expect(evalWithVars(getNumStep(p2, "boss-xn-um").expect, vars)).toBeCloseTo(dep.xnUm, 10);
      expect(dep.xpUm + dep.xnUm).toBeCloseTo(dep.wUm, 10);
    }
  });
});

describe("chapter 25 play-through, XP voiding, boss bonus gating, and reload persistence", () => {
  it("voids XP on Show me, gates bossBonusFor cleanly, and persists Carrier Guide badge after reload", () => {
    expect(xpForHints(0, true)).toBe(0);
    expect(bossBonusFor(SEMICONDUCTORS_BOSS_BONUS, false)).toBe(0);
    expect(bossBonusFor(SEMICONDUCTORS_BOSS_BONUS, true)).toBe(SEMICONDUCTORS_BOSS_BONUS);

    const storage = memory();
    const store = createStore(storage);
    store.noteReveal();
    store.award("semiconductors/crystals-covalent-bands:shown:1", xpForHints(2, true));
    expect(store.get().xp).toBe(0);

    let expected = 0;
    for (const lesson of semiconductorsChapter.lessons) {
      for (const problem of lesson.problems ?? []) {
        const gain = problem.steps.length * 24;
        expected += gain;
        store.award(`${lessonKey("semiconductors", lesson.id)}:${problem.id}:1`, gain);
      }
      store.completeLesson(lessonKey("semiconductors", lesson.id), lesson.boss ? "semiconductors" : undefined);
    }
    const bonus = bossBonusFor(SEMICONDUCTORS_BOSS_BONUS, true);
    store.award(`${lessonKey("semiconductors", "boss-junction-design")}:boss-bonus`, bonus);
    expected += bonus;

    const reloaded = createStore(storage);
    expect(reloaded.get().xp).toBe(expected);
    expect(reloaded.get().badges).toContain("semiconductors");
    expect(reloaded.get().lessons).toContain("semiconductors/boss-junction-design");
  });

  it("withholds boss bonus in LessonPage when every boss step uses Show me", async () => {
    const idx = CHAPTERS.findIndex((c) => c.id === "semiconductors");
    expect(idx).toBeGreaterThan(-1);

    const user = userEvent.setup();
    const prevWithBoss = [...CHAPTERS.slice(0, idx)]
      .reverse()
      .find((c) => c.number < semiconductorsChapter.number && c.lessons.some((l) => l.boss))!;
    const prevBoss = prevWithBoss.lessons.find((l) => l.boss)!;

    progressStore.completeLesson(lessonKey(prevWithBoss.id, prevBoss.id));
    for (const lesson of semiconductorsChapter.lessons.slice(0, 4)) {
      progressStore.completeLesson(lessonKey("semiconductors", lesson.id));
    }
    const startXp = progressStore.get().xp;

    render(
      createElement(
        MemoryRouter,
        { initialEntries: ["/learn/semiconductors/boss-junction-design"] },
        createElement(
          Routes,
          null,
          createElement(Route, { path: "/learn/:chapterId/:lessonId", element: createElement(LessonPage) }),
          createElement(Route, { path: "/path", element: createElement("div", null, "Path") }),
        ),
      ),
    );

    const bossProblems = semiconductorsChapter.lessons[4]!.problems!;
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

    await waitFor(() => expect(progressStore.get().lessons).toContain("semiconductors/boss-junction-design"));
    expect(progressStore.get().badges).toContain("semiconductors");
    expect(progressStore.get().xp).toBe(startXp);
  }, 15000);

  it("awards step XP plus SEMICONDUCTORS_BOSS_BONUS and unlocks Carrier Guide when boss steps are solved cleanly in LessonPage", async () => {
    const idx = CHAPTERS.findIndex((c) => c.id === "semiconductors");
    const user = userEvent.setup();
    const prevWithBoss = [...CHAPTERS.slice(0, idx)]
      .reverse()
      .find((c) => c.number < semiconductorsChapter.number && c.lessons.some((l) => l.boss))!;
    const prevBoss = prevWithBoss.lessons.find((l) => l.boss)!;

    progressStore.completeLesson(lessonKey(prevWithBoss.id, prevBoss.id));
    for (const lesson of semiconductorsChapter.lessons.slice(0, 4)) {
      progressStore.completeLesson(lessonKey("semiconductors", lesson.id));
    }
    const startXp = progressStore.get().xp;

    render(
      createElement(
        MemoryRouter,
        { initialEntries: ["/learn/semiconductors/boss-junction-design"] },
        createElement(
          Routes,
          null,
          createElement(Route, { path: "/learn/:chapterId/:lessonId", element: createElement(LessonPage) }),
          createElement(Route, { path: "/path", element: createElement("div", null, "Path") }),
        ),
      ),
    );

    const bossProblems = semiconductorsChapter.lessons[4]!.problems!;
    const baseConstants = {
      qE: Q_E,
      vtVal: VT_300K,
      niVal: NI_SI_300K,
      muNVal: MU_N_SI,
      muPVal: MU_P_SI,
      epsSiVal: EPS_SI_F_PER_CM,
    };
    let totalSteps = 0;

    // Solve Part 1 (match active BOSS_BAR_JUNCTION_SETS entry from schematic statusText)
    const p1 = bossProblems[0]!;
    const p1DomText = document.body.textContent ?? "";
    const p1Set = BOSS_BAR_JUNCTION_SETS.find((candidate) =>
      p1DomText.includes(`Vtest = ${candidate.vTest} V · Reverse bias VR = ${candidate.vrV} V`),
    )!;
    expect(p1Set).toBeDefined();
    const p1Vars = { ...p1Set, ...baseConstants };
    for (const step of p1.steps) {
      totalSteps += 1;
      expect(step.kind).toBe("number");
      const val = evalWithVars((step as NumStep).expect, p1Vars);
      const input = screen.getByRole("textbox");
      await user.clear(input);
      await user.type(input, String(val));
      await user.click(screen.getByRole("button", { name: "Check" }));
    }

    // Solve Part 2 (match active BOSS_DEPLETION_SETS entry from schematic junctionLabel)
    const p2 = bossProblems[1]!;
    const p2Text = document.body.textContent ?? "";
    const p2Set = BOSS_DEPLETION_SETS.find((candidate) =>
      p2Text.includes(`Step p⁺-n · VR = ${candidate.vrV} V`),
    )!;
    expect(p2Set).toBeDefined();
    const p2Vars = { ...p2Set, ...baseConstants };
    for (const step of p2.steps) {
      totalSteps += 1;
      if (step.kind === "number") {
        const val = evalWithVars(step.expect, p2Vars);
        const input = screen.getByRole("textbox");
        await user.clear(input);
        await user.type(input, String(val));
        await user.click(screen.getByRole("button", { name: "Check" }));
      } else {
        const btn = document.querySelector<HTMLButtonElement>(`[data-choice="${step.correct}"]`)!;
        await user.click(btn);
      }
    }

    await waitFor(() => expect(progressStore.get().lessons).toContain("semiconductors/boss-junction-design"));
    expect(progressStore.get().badges).toContain("semiconductors");
    expect(progressStore.get().xp).toBe(startXp + totalSteps * 24 + SEMICONDUCTORS_BOSS_BONUS);
  }, 15000);
});

describe("chapter 25 SVG and art brief compliance", () => {
  it("ships original token-styled SVGs with role=img, aria-label, >25< chip, p-n badge, and zero raw colors", () => {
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
      expect(hero).toContain(">25<");
    }
    expect(badgeSvg).toContain(">p-n<");
  });

  it("documents every chapter 25 scene in art-briefs/chapter-25.md", async () => {
    const fsId = "node:fs";
    const { readFileSync } = (await import(/* @vite-ignore */ fsId)) as {
      readFileSync: (file: string, encoding: string) => string;
    };
    const brief = readFileSync("art-briefs/chapter-25.md", "utf8");
    for (const file of [
      "crystals-bands.svg",
      "doping-np.svg",
      "drift-diffusion.svg",
      "pn-junction.svg",
      "boss-junction.svg",
      "badge.svg",
    ]) {
      expect(brief).toContain(file);
    }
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
  const lesson = semiconductorsChapter.lessons.find((item) => item.id === lessonId);
  const found = lesson?.problems?.find((item) => item.id === problemId);
  if (!found) throw new Error(`${lessonId}/${problemId}`);
  return found;
}

function getNumStep(item: Problem, id: string): NumStep {
  const step = item.steps.find((entry) => entry.id === id);
  if (!step || step.kind !== "number") throw new Error(id);
  return step;
}
