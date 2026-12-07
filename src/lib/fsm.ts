/** Pure sequential-logic solvers: SR/D latches, D/T/JK flip-flops, timing, counters, and Moore crosswalk FSM. */

export type Bit = 0 | 1;
export type SrMode = "hold" | "set" | "reset" | "forbidden";

export interface SrResult {
  q: Bit;
  qBar: Bit;
  mode: SrMode;
}

export interface DLatchResult {
  q: Bit;
  qBar: Bit;
  transparent: boolean;
}

export interface DffResult {
  q: Bit;
  qBar: Bit;
  risingEdge: boolean;
}

export type CrosswalkState = "NS_GREEN" | "NS_YELLOW" | "EW_GREEN" | "EW_YELLOW";
export type LightColor = "GREEN" | "YELLOW" | "RED";

export interface CrosswalkSnapshot {
  state: CrosswalkState;
  bits: [Bit, Bit];
  code: "00" | "01" | "10" | "11";
  nsLight: LightColor;
  ewLight: LightColor;
  walk: boolean;
}

export const CROSSWALK_STATES: readonly CrosswalkState[] = ["NS_GREEN", "NS_YELLOW", "EW_GREEN", "EW_YELLOW"];

function invert(bit: Bit): Bit {
  return bit === 1 ? 0 : 1;
}

/** Active-high cross-coupled NOR SR latch. S=1, R=1 forces both outputs LOW (forbidden). */
export function evalSrLatch(s: Bit, r: Bit, prevQ: Bit): SrResult {
  if (s === 0 && r === 0) return { q: prevQ, qBar: invert(prevQ), mode: "hold" };
  if (s === 1 && r === 0) return { q: 1, qBar: 0, mode: "set" };
  if (s === 0 && r === 1) return { q: 0, qBar: 1, mode: "reset" };
  return { q: 0, qBar: 0, mode: "forbidden" };
}

/** Gated level-sensitive D latch: transparent when EN=1, latched when EN=0. */
export function evalDLatch(d: Bit, en: Bit, prevQ: Bit): DLatchResult {
  const q = en === 1 ? d : prevQ;
  return { q, qBar: invert(q), transparent: en === 1 };
}

/** Positive-edge-triggered D flip-flop: captures D only on a 0 -> 1 clock transition. */
export function evalDff(d: Bit, prevClk: Bit, clk: Bit, prevQ: Bit): DffResult {
  const risingEdge = prevClk === 0 && clk === 1;
  const q = risingEdge ? d : prevQ;
  return { q, qBar: invert(q), risingEdge };
}

/** Minimum clock period in nanoseconds along launch FF -> combinational logic -> capture setup. */
export function minPeriodNs(tcqNs: number, tcombNs: number, tsuNs: number): number {
  const total = tcqNs + tcombNs + tsuNs;
  if (!Number.isFinite(total) || total <= 0) {
    throw new Error("Timing delays must sum to a positive period.");
  }
  return total;
}

/** Minimum clock period in seconds. */
export function minPeriodSec(tcqNs: number, tcombNs: number, tsuNs: number): number {
  return minPeriodNs(tcqNs, tcombNs, tsuNs) * 1e-9;
}

/** Maximum safe clock frequency in hertz: 1 / ((tCQ + tcomb + tsu) * 1e-9). */
export function maxClockHz(tcqNs: number, tcombNs: number, tsuNs: number): number {
  return 1 / minPeriodSec(tcqNs, tcombNs, tsuNs);
}

/** Setup slack in nanoseconds for a given clock period Tclk: positive means timing passes. */
export function setupMarginNs(tclkNs: number, tcqNs: number, tcombNs: number, tsuNs: number): number {
  return tclkNs - minPeriodNs(tcqNs, tcombNs, tsuNs);
}

/** Hold margin in nanoseconds: tCQ,min + tcomb,min - thold. Non-negative means no hold violation. */
export function holdMarginNs(tcqMinNs: number, tcombMinNs: number, tholdNs: number): number {
  return tcqMinNs + tcombMinNs - tholdNs;
}

/** Next state of a T (toggle) flip-flop on the active clock edge. */
export function nextT(q: Bit, t: Bit): Bit {
  return t === 1 ? invert(q) : q;
}

/** Next state of a JK flip-flop on the active clock edge. */
export function nextJk(q: Bit, j: Bit, k: Bit): Bit {
  if (j === 0 && k === 0) return q;
  if (j === 0 && k === 1) return 0;
  if (j === 1 && k === 0) return 1;
  return invert(q);
}

/** Minimum flip-flops ceil(log2(states)) needed for minimal binary encoding. */
export function requiredFlipFlops(states: number): number {
  if (!Number.isFinite(states) || states < 1) {
    throw new Error("State count must be at least 1.");
  }
  const n = Math.floor(states);
  if (n <= 1) return 0;
  let bits = 0;
  let capacity = 1;
  while (capacity < n) {
    capacity *= 2;
    bits += 1;
  }
  return bits;
}

/** Next count of a synchronous mod-N counter (0 .. mod - 1). */
export function stepCounter(val: number, mod: number): number {
  if (!Number.isFinite(mod) || mod < 1) {
    throw new Error("Counter modulus must be at least 1.");
  }
  const m = Math.floor(mod);
  return (((Math.floor(val) + 1) % m) + m) % m;
}

/** Output frequency after n binary toggle stages: clkHz / 2^n. */
export function divideFrequencyHz(clkHz: number, stages: number): number {
  return clkHz / 2 ** stages;
}

/** Output wrap frequency of a mod-N counter: clkHz / mod. */
export function modFrequencyHz(clkHz: number, mod: number): number {
  return clkHz / mod;
}

const SNAPSHOTS: Record<CrosswalkState, CrosswalkSnapshot> = {
  NS_GREEN: {
    state: "NS_GREEN",
    bits: [0, 0],
    code: "00",
    nsLight: "GREEN",
    ewLight: "RED",
    walk: false,
  },
  NS_YELLOW: {
    state: "NS_YELLOW",
    bits: [0, 1],
    code: "01",
    nsLight: "YELLOW",
    ewLight: "RED",
    walk: false,
  },
  EW_GREEN: {
    state: "EW_GREEN",
    bits: [1, 0],
    code: "10",
    nsLight: "RED",
    ewLight: "GREEN",
    walk: true,
  },
  EW_YELLOW: {
    state: "EW_YELLOW",
    bits: [1, 1],
    code: "11",
    nsLight: "RED",
    ewLight: "YELLOW",
    walk: false,
  },
};

export function crosswalkFromBits(q1: Bit, q0: Bit): CrosswalkState {
  if (q1 === 0 && q0 === 0) return "NS_GREEN";
  if (q1 === 0 && q0 === 1) return "NS_YELLOW";
  if (q1 === 1 && q0 === 0) return "EW_GREEN";
  return "EW_YELLOW";
}

/** Pure Moore outputs determined solely by the current state. */
export function crosswalkOutputs(state: CrosswalkState): CrosswalkSnapshot {
  return SNAPSHOTS[state];
}

/**
 * Deterministic 4-state Campus Crosswalk Moore FSM transition:
 * - Auto Cycle (req = false / 0): 00 -> 01 -> 10 -> 11 -> 00
 * - Walk Request (req = true / 1): advances safely into EW_GREEN (10) and holds EW_GREEN while req = 1;
 *   if clearing in EW_YELLOW (11), returns safely to NS_GREEN (00).
 * Next-state equations: Q1+ = Q1 XOR Q0, Q0+ = (!Q0) & (!(Q1 & X)).
 */
export function crosswalkStep(state: CrosswalkState, req: boolean | Bit = false): CrosswalkSnapshot {
  const x: Bit = req === true || req === 1 ? 1 : 0;
  const [q1, q0] = SNAPSHOTS[state].bits;
  const nextQ1: Bit = q1 !== q0 ? 1 : 0;
  const nextQ0: Bit = q0 === 0 && !(q1 === 1 && x === 1) ? 1 : 0;
  return SNAPSHOTS[crosswalkFromBits(nextQ1, nextQ0)];
}
