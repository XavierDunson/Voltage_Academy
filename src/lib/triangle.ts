/**
 * Oblique triangle puzzles. The case names, the tool-choice rules, and the
 * “which law can I use yet?” checks follow Xavier's Oblique Triangle Builder.
 * Ambiguous SSA is included here: the original HTML always generated the
 * one-triangle SSA case and told you to watch for a second triangle in class.
 */
import type { Rng } from "./rng";

export type CaseName = "SSS" | "SAS" | "ASA" | "AAS" | "SSA";
export type Piece = "A" | "B" | "C" | "a" | "b" | "c";
export type Tool = "sines" | "cosines" | "sum";

export const CASES: CaseName[] = ["SSS", "SAS", "ASA", "AAS", "SSA"];
export const ANGLES: Piece[] = ["A", "B", "C"];
export const SIDES: Piece[] = ["a", "b", "c"];

const RAD = Math.PI / 180;

export interface TriangleValues {
  A: number;
  B: number;
  C: number;
  a: number;
  b: number;
  c: number;
}

export interface Puzzle {
  id: number;
  kind: CaseName;
  givens: Piece[];
  order: Piece[];
  truth: TriangleValues;
}

export function isAngle(p: Piece): boolean {
  return p === "A" || p === "B" || p === "C";
}

export function opposite(p: Piece): Piece {
  const map: Record<Piece, Piece> = { A: "a", B: "b", C: "c", a: "A", b: "B", c: "C" };
  return map[p];
}

export function makePuzzle(mode: CaseName | "any", rng: Rng, id: number): Puzzle {
  const kind = mode === "any" ? rng.pick(CASES) : mode;
  const canon = makeCanonical(kind, rng);
  const rot = rng.int(0, 2);
  const up: Piece[] = ["A", "B", "C"];
  const lo: Piece[] = ["a", "b", "c"];
  const mapPiece = (p: Piece): Piece => {
    const iu = up.indexOf(p);
    if (iu >= 0) return up[(iu + rot) % 3]!;
    return lo[(lo.indexOf(p) + rot) % 3]!;
  };
  const truth = { A: 0, B: 0, C: 0, a: 0, b: 0, c: 0 };
  (Object.keys(canon.tri) as Piece[]).forEach((p) => {
    truth[mapPiece(p)] = canon.tri[p];
  });
  return {
    id,
    kind,
    givens: canon.givens.map(mapPiece),
    order: canon.order.map(mapPiece),
    truth,
  };
}

function makeCanonical(kind: CaseName, rng: Rng): { givens: Piece[]; order: Piece[]; tri: TriangleValues } {
  const k = rng.float(9, 14);
  if (kind === "SSS") {
    const [A, B, C] = genAngles(rng, () => true);
    const a = r1(k * Math.sin(A * RAD));
    const b = r1(k * Math.sin(B * RAD));
    const c = r1(k * Math.sin(C * RAD));
    const AA = (Math.acos(clamp((b * b + c * c - a * a) / (2 * b * c), -1, 1)) / RAD);
    const BB = (Math.acos(clamp((a * a + c * c - b * b) / (2 * a * c), -1, 1)) / RAD);
    return { givens: ["a", "b", "c"], order: ["A", "B", "C"], tri: { a, b, c, A: AA, B: BB, C: 180 - AA - BB } };
  }
  if (kind === "SAS") {
    const [A, B, C] = genAngles(rng, (_A, B2, C2) => C2 - B2 >= 8);
    const b = r1(k * Math.sin(B * RAD));
    let c = r1(k * Math.sin(C * RAD));
    if (c <= b) c = r1(b + 1.4);
    const a = Math.sqrt(b * b + c * c - 2 * b * c * Math.cos(A * RAD));
    const BB = (Math.asin(clamp((b * Math.sin(A * RAD)) / a, -1, 1)) / RAD);
    return { givens: ["b", "A", "c"], order: ["a", "B", "C"], tri: { A, b, c, a, B: BB, C: 180 - A - BB } };
  }
  if (kind === "ASA") {
    const [A, B, C] = genAngles(rng, () => true);
    const c = r1(k * Math.sin(C * RAD));
    return {
      givens: ["A", "c", "B"],
      order: ["C", "a", "b"],
      tri: {
        A, B, C, c,
        a: (c * Math.sin(A * RAD)) / Math.sin(C * RAD),
        b: (c * Math.sin(B * RAD)) / Math.sin(C * RAD),
      },
    };
  }
  if (kind === "AAS") {
    const [A, B, C] = genAngles(rng, () => true);
    const a = r1(k * Math.sin(A * RAD));
    return {
      givens: ["A", "B", "a"],
      order: ["C", "b", "c"],
      tri: {
        A, B, C, a,
        b: (a * Math.sin(B * RAD)) / Math.sin(A * RAD),
        c: (a * Math.sin(C * RAD)) / Math.sin(A * RAD),
      },
    };
  }
  const [A, B] = genAngles(rng, (A2, B2) => A2 - B2 >= 12);
  const a = r1(k * Math.sin(A * RAD));
  let b = r1(k * Math.sin(B * RAD));
  if (b >= a) b = r1(Math.max(0.8, a - 1.2));
  const BB = (Math.asin(clamp((b * Math.sin(A * RAD)) / a, -1, 1)) / RAD);
  const CC = 180 - A - BB;
  return {
    givens: ["A", "a", "b"],
    order: ["B", "C", "c"],
    tri: { A, a, b, B: BB, C: CC, c: (a * Math.sin(CC * RAD)) / Math.sin(A * RAD) },
  };
}

function genAngles(rng: Rng, ok: (A: number, B: number, C: number) => boolean): [number, number, number] {
  for (let i = 0; i < 400; i++) {
    const A = rng.int(30, 110);
    const B = rng.int(28, 100);
    const C = 180 - A - B;
    if (C >= 28 && ok(A, B, C)) return [A, B, C];
  }
  return [70, 45, 65];
}

function r1(n: number): number {
  return Math.round(n * 10) / 10;
}

function clamp(n: number, lo: number, hi: number): number {
  return Math.min(hi, Math.max(lo, n));
}

export function sinePair(target: Piece, known: Set<Piece>): Piece | null {
  for (const s of SIDES) {
    if (s !== target && s !== opposite(target) && known.has(s) && known.has(opposite(s))) return s;
  }
  return null;
}

export function canUse(
  tool: Tool,
  target: Piece,
  known: Set<Piece>,
  truth: TriangleValues,
): { ok: boolean; why: string } {
  if (tool === "sum") {
    if (!isAngle(target)) return { ok: false, why: "The angle sum only finds angles, and this piece is a side." };
    const others = ANGLES.filter((x) => x !== target && known.has(x));
    if (others.length < 2) {
      return { ok: false, why: "The angle sum needs the other two angles already known. You don't have both yet." };
    }
    return { ok: true, why: "" };
  }
  if (tool === "sines") {
    if (!sinePair(target, known)) {
      return {
        ok: false,
        why: "The Law of Sines needs a complete pair: one side and its opposite angle, both known. Look for a matching letter pair like b and B.",
      };
    }
    if (!known.has(opposite(target))) {
      return {
        ok: false,
        why: `To find ${target} with the Law of Sines you also need its partner ${opposite(target)}, which is still unknown.`,
      };
    }
    if (isAngle(target) && truth[target] > 90) {
      return {
        ok: false,
        why: `Sine can't tell ${target} apart from 180° − ${target}, and this angle is obtuse. The Law of Cosines is the safe tool here.`,
      };
    }
    return { ok: true, why: "" };
  }
  if (isAngle(target)) {
    if (!SIDES.every((s) => known.has(s))) {
      return { ok: false, why: "The Law of Cosines finds an angle only when you know all three sides." };
    }
    return { ok: true, why: "" };
  }
  const others = SIDES.filter((s) => s !== target);
  if (!others.every((s) => known.has(s)) || !known.has(opposite(target))) {
    return { ok: false, why: "The Law of Cosines finds a side when you know the other two sides and the angle between them." };
  }
  return { ok: true, why: "" };
}

export function caseReason(puzzle: Puzzle): string {
  const g = puzzle.givens;
  const angle = g.find((x) => isAngle(x));
  const side = g.find((x) => !isAngle(x));
  const sides = g.filter((x) => !isAngle(x));
  const angles = g.filter((x) => isAngle(x));
  if (puzzle.kind === "SSS") return "All three pieces you were given are sides.";
  if (puzzle.kind === "SAS" && angle) {
    return `Angle ${angle} is formed where sides ${sides[0]} and ${sides[1]} meet, so the angle sits between the two sides.`;
  }
  if (puzzle.kind === "ASA" && side) {
    return `Side ${side} runs from the corner of ${angles[0]} to the corner of ${angles[1]}, so the side sits between the two angles.`;
  }
  if (puzzle.kind === "AAS" && side) {
    return `Side ${side} sits across from angle ${opposite(side)}, not between the two angles.`;
  }
  if (angle) return `Angle ${angle} sits across from side ${opposite(angle)}, not between the two sides.`;
  return "";
}

export function setupText(tool: Tool, target: Piece, known: Set<Piece>, tri: TriangleValues): { formula: string; after: string } {
  const val = (p: Piece) => (isAngle(p) ? `${r1(tri[p])}°` : `${r1(tri[p])}`);
  if (tool === "sum") {
    const [y, z] = ANGLES.filter((x) => x !== target);
    return { formula: `${target} = 180° − ${y} − ${z} = 180° − ${val(y!)} − ${val(z!)}`, after: "Just subtract." };
  }
  if (tool === "sines") {
    const s = sinePair(target, known) ?? "a";
    const S = opposite(s);
    if (isAngle(target)) {
      const x = opposite(target);
      return {
        formula: `sin ${target} = ${x} · sin ${S} / ${s} = ${val(x)} · sin(${val(S)}) / ${val(s)}`,
        after: "Then take inverse sine. Calculator in degree mode.",
      };
    }
    const T = opposite(target);
    return {
      formula: `${target} = ${s} · sin ${T} / sin ${S} = ${val(s)} · sin(${val(T)}) / sin(${val(S)})`,
      after: "Calculator in degree mode.",
    };
  }
  if (isAngle(target)) {
    const x = opposite(target);
    const [y, z] = SIDES.filter((s) => s !== x);
    return {
      formula: `cos ${target} = (${y}² + ${z}² − ${x}²) / (2·${y}·${z})`,
      after: "Then take inverse cosine.",
    };
  }
  const T = opposite(target);
  const [y, z] = SIDES.filter((s) => s !== target);
  return {
    formula: `${target}² = ${y}² + ${z}² − 2·${y}·${z}·cos ${T}`,
    after: "Then take the square root.",
  };
}

export type SSAClass =
  | { count: 0; h: number; reason: string }
  | { count: 1; h: number; B: number; C: number; c: number; right: boolean }
  | { count: 2; h: number; B1: number; B2: number; C1: number; C2: number; c1: number; c2: number };

/**
 * SSA with angle A, opposite side a, and another side b.
 * Acute A: none if a is shorter than the height, one right if it equals the height,
 * two if the height is below a and a is shorter than b, otherwise one.
 * Obtuse or right A: one triangle only when a is longer than b.
 */
export function classifySSA(Adeg: number, a: number, b: number): SSAClass {
  const A = Adeg * RAD;
  const h = b * Math.sin(A);
  if (!(a > 0) || !(b > 0) || !(Adeg > 0) || Adeg >= 180) {
    return { count: 0, h, reason: "Those measures can't make a triangle." };
  }
  if (Adeg >= 90 - 1e-6) {
    if (a <= b + 1e-6) {
      return { count: 0, h, reason: "When angle A is obtuse, side a has to be the longest side. It isn't." };
    }
    const B = Math.asin(clamp((b * Math.sin(A)) / a, -1, 1)) / RAD;
    const C = 180 - Adeg - B;
    const c = (a * Math.sin(C * RAD)) / Math.sin(A);
    return { count: 1, h, B, C, c, right: false };
  }
  if (a < h - 0.02) {
    return { count: 0, h, reason: "Side a is shorter than the height from the opposite corner, so it never reaches the base." };
  }
  if (Math.abs(a - h) <= 0.05) {
    const B = 90;
    const C = 180 - Adeg - B;
    const c = (a * Math.sin(C * RAD)) / Math.sin(A);
    return { count: 1, h, B, C, c, right: true };
  }
  const sinB = (b * Math.sin(A)) / a;
  if (sinB > 1) return { count: 0, h, reason: "The Law of Sines asks for a sine bigger than 1." };
  const B1 = Math.asin(clamp(sinB, -1, 1)) / RAD;
  if (a >= b - 1e-6) {
    const C = 180 - Adeg - B1;
    const c = (a * Math.sin(C * RAD)) / Math.sin(A);
    return { count: 1, h, B: B1, C, c, right: false };
  }
  const B2 = 180 - B1;
  const C1 = 180 - Adeg - B1;
  const C2 = 180 - Adeg - B2;
  if (C2 <= 0.5) {
    const c = (a * Math.sin(C1 * RAD)) / Math.sin(A);
    return { count: 1, h, B: B1, C: C1, c, right: false };
  }
  const c1 = (a * Math.sin(C1 * RAD)) / Math.sin(A);
  const c2 = (a * Math.sin(C2 * RAD)) / Math.sin(A);
  return { count: 2, h, B1, B2, C1, C2, c1, c2 };
}

export function makeAmbiguousSSA(rng: Rng): { A: number; a: number; b: number; result: Extract<SSAClass, { count: 2 }> } {
  for (let i = 0; i < 80; i++) {
    const A = rng.int(28, 55);
    const b = r1(rng.float(9, 14));
    const h = b * Math.sin(A * RAD);
    const a = r1(h + (b - h) * rng.float(0.25, 0.7));
    const result = classifySSA(A, a, b);
    if (result.count === 2) return { A, a, b, result };
  }
  const A = 40;
  const b = 10;
  const a = 8;
  const result = classifySSA(A, a, b);
  if (result.count !== 2) throw new Error("ambiguous SSA fallback failed");
  return { A, a, b, result };
}
