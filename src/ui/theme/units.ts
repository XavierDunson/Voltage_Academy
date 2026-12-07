import { EQUIVALENTS_BOSS_BONUS, EQUIVALENTS_FOOTER } from "../../course/chapters/equivalents";
import { KIRCHHOFF_BOSS_BONUS, KIRCHHOFF_FOOTER } from "../../course/chapters/kirchhoff";
import { LINEAR_SYSTEMS_BOSS_BONUS, LINEAR_SYSTEMS_FOOTER } from "../../course/chapters/linear-systems";
import { PHASORS_BOSS_BONUS, PHASORS_FOOTER } from "../../course/chapters/phasors";

export type UnitId = "A" | "B" | "C" | "D" | "E" | "F" | "G" | "H" | "I";

export const UNIT_META: Record<UnitId, { letter: UnitId; name: string }> = {
  A: { letter: "A", name: "Math foundations" },
  B: { letter: "B", name: "DC circuits" },
  C: { letter: "C", name: "Digital logic" },
  D: { letter: "D", name: "Calculus pit stops" },
  E: { letter: "E", name: "AC circuits" },
  F: { letter: "F", name: "Transients and RLC" },
  G: { letter: "G", name: "Electronics" },
  H: { letter: "H", name: "Signals and systems" },
  I: { letter: "I", name: "Electromagnetics" },
};

/** Chapter id → course unit. Unknown ids fall back to A. Do not store this on lesson data. */
const UNITS: Record<string, UnitId> = {
  units: "A",
  ohm: "B",
  power: "B",
  networks: "B",
  kirchhoff: "B",
  "linear-systems": "B",
  equivalents: "B",
  storage: "F",
  ac: "E",
  phasors: "E",
  preview: "D",
  efields: "I",
  bfields: "I",
  faraday: "I",
};

export function unitFor(chapterId: string): UnitId {
  return UNITS[chapterId] ?? "A";
}

export function isMappedChapter(chapterId: string): boolean {
  return Object.prototype.hasOwnProperty.call(UNITS, chapterId);
}

export interface LessonAside {
  lead: string;
  links: { to: string; label: string }[];
}

/** Presentation that belongs to a chapter but is not lesson content. */
export interface ChapterPresentation {
  gateSolution: boolean;
  bossBonus?: number;
  footer?: string;
  badgeTitle?: string;
  bossNote?: string;
  asides?: Record<string, LessonAside>;
}

const PRESENTATION: Record<string, ChapterPresentation> = {
  kirchhoff: {
    gateSolution: true,
    bossBonus: KIRCHHOFF_BOSS_BONUS,
    footer: KIRCHHOFF_FOOTER,
    badgeTitle: "Kirchhoff's Keeper",
    bossNote: "The strip agrees with the probe. Boss bonus added and Kirchhoff's Keeper unlocked.",
    asides: {
      kcl: {
        lead: "Already practiced, and not repeated here:",
        links: [
          { to: "/learn/networks/series", label: "series, one current" },
          { to: "/learn/networks/parallel", label: "parallel, one voltage" },
          { to: "/learn/networks/combo", label: "combinations" },
        ],
      },
    },
  },
  "linear-systems": {
    gateSolution: false,
    bossBonus: LINEAR_SYSTEMS_BOSS_BONUS,
    footer: LINEAR_SYSTEMS_FOOTER,
    badgeTitle: "Systems Solver",
    bossNote: "Both two-source networks solved. Boss bonus added and Systems Solver unlocked.",
    asides: {
      "two-node-kcl": {
        lead: "Built on Chapter 5, and not repeated from scratch here:",
        links: [
          { to: "/learn/kirchhoff/kcl", label: "single-junction KCL" },
          { to: "/learn/kirchhoff/both-laws", label: "one unknown node voltage" },
        ],
      },
      "shared-resistor-loops": {
        lead: "Uses the loop-walking sign rules from:",
        links: [{ to: "/learn/kirchhoff/kvl", label: "walking one loop with KVL" }],
      },
    },
  },
  equivalents: {
    gateSolution: false,
    bossBonus: EQUIVALENTS_BOSS_BONUS,
    footer: EQUIVALENTS_FOOTER,
    badgeTitle: "Black-Box Solver",
    bossNote: "Both black boxes solved from terminal readings alone. Boss bonus added and Black-Box Solver unlocked.",
    asides: {
      "voc-open-circuit": {
        lead: "Uses the divider and loop tools from earlier chapters:",
        links: [
          { to: "/learn/kirchhoff/voltage-divider", label: "voltage divider" },
          { to: "/learn/kirchhoff/kvl", label: "walking one loop with KVL" },
        ],
      },
      "norton-source-transform": {
        lead: "Revisits the two-battery network from:",
        links: [
          { to: "/learn/kirchhoff/current-divider", label: "current divider" },
          { to: "/learn/linear-systems/boss-two-sources", label: "two-source systems" },
        ],
      },
    },
  },
  phasors: {
    gateSolution: false,
    bossBonus: PHASORS_BOSS_BONUS,
    footer: PHASORS_FOOTER,
    badgeTitle: "Phasor Pilot",
    bossNote: "Both series AC impedance networks solved. Boss bonus added and Phasor Pilot unlocked.",
    asides: {
      convert: {
        lead: "Builds directly on the unit circle and sine waves from Chapter 9:",
        links: [
          { to: "/learn/ac/unit-circle", label: "unit circle" },
          { to: "/learn/ac/sine-wave", label: "sine waves" },
        ],
      },
      impedance: {
        lead: "Connects frequency and polar rotation from:",
        links: [
          { to: "/learn/ac/sine-wave", label: "frequency and period" },
          { to: "/learn/phasors/convert", label: "rectangular and polar form" },
        ],
      },
      "series-rc-ac": {
        lead: "Extends series DC loops into the complex plane:",
        links: [
          { to: "/learn/networks/series", label: "series DC resistances" },
          { to: "/learn/phasors/impedance", label: "reactance and impedance" },
        ],
      },
    },
  },
};

export function presentationFor(chapterId: string): ChapterPresentation | undefined {
  return PRESENTATION[chapterId];
}
