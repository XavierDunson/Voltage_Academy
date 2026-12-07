import { KIRCHHOFF_BOSS_BONUS, KIRCHHOFF_FOOTER } from "../../course/chapters/kirchhoff";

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
    bossNote:
      "The strip agrees with the probe. The boss bonus is on your XP, and the badge stays under Progress on this browser.",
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
};

export function presentationFor(chapterId: string): ChapterPresentation | undefined {
  return PRESENTATION[chapterId];
}
