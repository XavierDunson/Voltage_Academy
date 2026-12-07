export type UnitId = "A" | "B" | "C" | "D" | "E" | "F" | "G" | "H" | "I";

/** Chapter id → course unit. Unknown ids fall back to A. Do not store this on lesson data. */
const UNITS: Record<string, UnitId> = {
  kirchhoff: "B",
  sources: "B",
  efields: "I",
  bfields: "I",
  faraday: "I",
};

export function unitFor(chapterId: string): UnitId {
  return UNITS[chapterId] ?? "A";
}
