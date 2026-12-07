/**
 * Ideal operational amplifier DC transfer solvers and supply-rail clamping.
 *
 * Assumes ideal op-amp behavior in negative feedback: infinite open-loop gain,
 * zero input bias current, and v_+ = v_- (virtual short / virtual ground)
 * while the output remains within the supply rails.
 */

/** Single input branch for an inverting summing amplifier. */
export interface SummingBranch {
  /** Branch input voltage in volts. */
  v: number;
  /** Branch input resistor in ohms (must be > 0). */
  r: number;
}

/** Result of clamping an ideal op-amp output voltage to its supply rails. */
export interface RailClampResult {
  /** Output voltage after supply-rail limiting, in volts. */
  vOut: number;
  /** True when the ideal output exceeded a supply rail and was clipped. */
  saturated: boolean;
}

function normalizeZero(value: number): number {
  return value === 0 ? 0 : value;
}

function assertFinite(value: number, label: string): void {
  if (!Number.isFinite(value)) {
    throw new Error(`${label} must be a finite number.`);
  }
}

function assertPositiveFinite(value: number, label: string): void {
  if (!Number.isFinite(value) || value <= 0) {
    throw new Error(`${label} must be a positive finite number.`);
  }
}

function assertNonNegativeFinite(value: number, label: string): void {
  if (!Number.isFinite(value) || value < 0) {
    throw new Error(`${label} must be a non-negative finite number.`);
  }
}

/**
 * Closed-loop voltage gain of an ideal inverting amplifier: `A_v = -R_f / R_in`.
 *
 * Throws if `rIn <= 0`, `rF < 0`, or any value/result is non-finite.
 */
export function invertingGain(rIn: number, rF: number): number {
  assertPositiveFinite(rIn, "rIn");
  assertNonNegativeFinite(rF, "rF");
  const gain = normalizeZero(-rF / rIn);
  assertFinite(gain, "invertingGain");
  return gain;
}

/**
 * Ideal output voltage of an inverting amplifier: `vOut = -(R_f / R_in) * vIn`.
 *
 * Throws if `rIn <= 0`, `rF < 0`, or any input/result is non-finite.
 */
export function invertingOutput(vIn: number, rIn: number, rF: number): number {
  assertFinite(vIn, "vIn");
  const gain = invertingGain(rIn, rF);
  const vOut = normalizeZero(gain * vIn);
  assertFinite(vOut, "invertingOutput");
  return vOut;
}

/**
 * Closed-loop voltage gain of an ideal non-inverting amplifier: `A_v = 1 + R_f / R_g`.
 *
 * Setting `rF = 0` models a unity-gain voltage follower (`A_v = 1`).
 * Throws if `rG <= 0`, `rF < 0`, or any value/result is non-finite.
 */
export function nonInvertingGain(rG: number, rF: number): number {
  assertPositiveFinite(rG, "rG");
  assertNonNegativeFinite(rF, "rF");
  const gain = 1 + rF / rG;
  assertFinite(gain, "nonInvertingGain");
  return gain;
}

/**
 * Ideal output voltage of a non-inverting amplifier: `vOut = (1 + R_f / R_g) * vIn`.
 *
 * Throws if `rG <= 0`, `rF < 0`, or any input/result is non-finite.
 */
export function nonInvertingOutput(vIn: number, rG: number, rF: number): number {
  assertFinite(vIn, "vIn");
  const gain = nonInvertingGain(rG, rF);
  const vOut = normalizeZero(gain * vIn);
  assertFinite(vOut, "nonInvertingOutput");
  return vOut;
}

/**
 * Ideal output voltage of an inverting summing amplifier: `vOut = -R_f * sum(v_k / R_k)`.
 *
 * Throws if `branches` is empty, any branch `r <= 0`, `rF < 0`, or any input/result is non-finite.
 */
export function summingOutput(branches: readonly SummingBranch[], rF: number): number {
  if (branches.length === 0) {
    throw new Error("Summing amplifier requires at least one input branch.");
  }
  assertNonNegativeFinite(rF, "rF");

  let currentSum = 0;
  for (let i = 0; i < branches.length; i++) {
    const branch = branches[i]!;
    assertFinite(branch.v, `branches[${i}].v`);
    assertPositiveFinite(branch.r, `branches[${i}].r`);
    const branchCurrent = branch.v / branch.r;
    assertFinite(branchCurrent, `branches[${i}] current`);
    currentSum += branchCurrent;
  }
  assertFinite(currentSum, "summing node current sum");

  const vOut = normalizeZero(-rF * currentSum);
  assertFinite(vOut, "summingOutput");
  return vOut;
}

/**
 * Ideal output voltage of a balanced difference amplifier (`R1 = R3`, `Rf = R4`):
 * `vOut = (R_f / R_1) * (v2 - v1)`.
 *
 * Throws if `r1 <= 0`, `rF < 0`, or any input/result is non-finite.
 */
export function differenceOutput(v1: number, v2: number, r1: number, rF: number): number {
  assertFinite(v1, "v1");
  assertFinite(v2, "v2");
  assertPositiveFinite(r1, "r1");
  assertNonNegativeFinite(rF, "rF");

  const gain = rF / r1;
  assertFinite(gain, "differenceOutput gain");
  const diff = v2 - v1;
  assertFinite(diff, "differenceOutput input difference");

  const vOut = normalizeZero(gain * diff);
  assertFinite(vOut, "differenceOutput");
  return vOut;
}

/**
 * Clamps an ideal op-amp output voltage to `[vNegRail, vPosRail]`.
 *
 * Throws if `vNegRail >= vPosRail` or any voltage is non-finite.
 */
export function clampToRails(vIdeal: number, vNegRail: number, vPosRail: number): RailClampResult {
  assertFinite(vIdeal, "vIdeal");
  assertFinite(vNegRail, "vNegRail");
  assertFinite(vPosRail, "vPosRail");
  if (vNegRail >= vPosRail) {
    throw new Error("vNegRail must be strictly less than vPosRail.");
  }

  if (vIdeal < vNegRail) {
    return { vOut: normalizeZero(vNegRail), saturated: true };
  }
  if (vIdeal > vPosRail) {
    return { vOut: normalizeZero(vPosRail), saturated: true };
  }
  return { vOut: normalizeZero(vIdeal), saturated: false };
}

/**
 * Total voltage gain of cascaded ideal op-amp stages: product of stage gains.
 *
 * Returns `1` for an empty stage list (straight-through unity gain).
 * Throws if any stage gain or the resulting product is non-finite.
 */
export function cascadedGain(stages: readonly number[]): number {
  let product = 1;
  for (let i = 0; i < stages.length; i++) {
    const gain = stages[i]!;
    assertFinite(gain, `stages[${i}]`);
    product *= gain;
  }
  const normalized = normalizeZero(product);
  assertFinite(normalized, "cascadedGain");
  return normalized;
}
