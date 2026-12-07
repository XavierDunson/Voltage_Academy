/** Chapter id → course unit. Unknown ids fall back to unit A. Theme data stays out of the lesson files. */
export type UnitId = "A" | "B" | "C" | "D" | "E" | "F" | "G" | "H" | "I";

const UNIT_BY_CHAPTER: Record<string, UnitId> = {
  efields: "I",
  bfields: "I",
  faraday: "I",
};

export function unitFor(chapterId: string): UnitId {
  return UNIT_BY_CHAPTER[chapterId] ?? "A";
}
