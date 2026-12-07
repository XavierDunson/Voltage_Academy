/**
 * Superposition and source transformation solvers for linear DC resistor networks.
 *
 * Node voltages and branch currents scale linearly with independent sources, so
 * summing partial responses (each obtained with one independent source active and
 * all others zeroed — voltage sources shorted, current sources opened) yields the
 * total response. Load power is quadratic (P = I²R = V²/R) and does not superpose.
 */

export interface TwoVoltageContributionResult {
  vNodeFromV1: number;
  vNodeFromV2: number;
  vNodeTotal: number;
  i1: number;
  i2: number;
  iMid: number;
}

export interface MixedSourceNodeResult {
  vNodeFromVs: number;
  vNodeFromIs: number;
  vNodeTotal: number;
  iMid: number;
}

export interface NortonSource {
  isAmps: number;
  rOhms: number;
}

export interface TheveninSource {
  vsVolts: number;
  rOhms: number;
}

export interface DualSourceWithLoadResult {
  vNodeFromVs: number;
  vNodeFromIs: number;
  vNodeTotal: number;
  iLoad: number;
  pLoad: number;
}

function normalizeZero(value: number): number {
  return value === 0 ? 0 : value;
}

function requireFinite(value: number, label: string): number {
  if (!Number.isFinite(value)) {
    throw new Error(`${label} must be a finite number.`);
  }
  return normalizeZero(value);
}

function requirePositiveResistor(ohms: number, label: string): number {
  if (!Number.isFinite(ohms) || ohms <= 0) {
    throw new Error(`${label} must be a positive finite resistance in ohms.`);
  }
  return ohms;
}

/**
 * Solves a single shared node `vn` driven by two ground-referenced voltage sources
 * (`vs1` through `r1`, `vs2` through `r2`) and loaded to ground by `rMid`.
 *
 * Returns each source's superposition contribution to `vn`, the total node voltage,
 * and the branch currents `i1 = (vs1 - vNodeTotal) / r1`,
 * `i2 = (vs2 - vNodeTotal) / r2`, and `iMid = vNodeTotal / rMid`.
 */
export function twoVoltageContribution(
  vs1: number,
  vs2: number,
  r1: number,
  rMid: number,
  r2: number,
): TwoVoltageContributionResult {
  const v1 = requireFinite(vs1, "vs1");
  const v2 = requireFinite(vs2, "vs2");
  const res1 = requirePositiveResistor(r1, "r1");
  const resMid = requirePositiveResistor(rMid, "rMid");
  const res2 = requirePositiveResistor(r2, "r2");

  const g1 = 1 / res1;
  const gMid = 1 / resMid;
  const g2 = 1 / res2;
  const gTotal = requireFinite(g1 + gMid + g2, "total conductance");

  const vNodeFromV1 = requireFinite(normalizeZero(v1 * (g1 / gTotal)), "vNodeFromV1");
  const vNodeFromV2 = requireFinite(normalizeZero(v2 * (g2 / gTotal)), "vNodeFromV2");
  const vNodeTotal = requireFinite(normalizeZero(vNodeFromV1 + vNodeFromV2), "vNodeTotal");

  const i1 = requireFinite(normalizeZero((v1 - vNodeTotal) / res1), "i1");
  const i2 = requireFinite(normalizeZero((v2 - vNodeTotal) / res2), "i2");
  const iMid = requireFinite(normalizeZero(vNodeTotal / resMid), "iMid");

  return { vNodeFromV1, vNodeFromV2, vNodeTotal, i1, i2, iMid };
}

/**
 * Solves a single shared node `vn` fed by a ground-referenced voltage source `vs`
 * through `r1`, a ground-referenced shunt resistor `rMid`, an optional load `rLoad`
 * to ground, and an independent current source `is` injecting into `vn` from ground.
 */
export function mixedSourceNode(
  vs: number,
  r1: number,
  rMid: number,
  is: number,
  rLoad?: number,
): MixedSourceNodeResult {
  const vSrc = requireFinite(vs, "vs");
  const res1 = requirePositiveResistor(r1, "r1");
  const resMid = requirePositiveResistor(rMid, "rMid");
  const iSrc = requireFinite(is, "is");
  const gLoad = rLoad === undefined ? 0 : 1 / requirePositiveResistor(rLoad, "rLoad");

  const g1 = 1 / res1;
  const gMid = 1 / resMid;
  const gTotal = requireFinite(g1 + gMid + gLoad, "total conductance");

  const vNodeFromVs = requireFinite(normalizeZero(vSrc * (g1 / gTotal)), "vNodeFromVs");
  const vNodeFromIs = requireFinite(normalizeZero(iSrc / gTotal), "vNodeFromIs");
  const vNodeTotal = requireFinite(normalizeZero(vNodeFromVs + vNodeFromIs), "vNodeTotal");
  const iMid = requireFinite(normalizeZero(vNodeTotal / resMid), "iMid");

  return { vNodeFromVs, vNodeFromIs, vNodeTotal, iMid };
}

/**
 * Converts a practical voltage source (`vs` in series with `rOhms`) to its
 * terminal-equivalent Norton current source (`isAmps` in parallel with `rOhms`).
 */
export function sourceTransformVtoI(vs: number, rOhms: number): NortonSource {
  const vSrc = requireFinite(vs, "vs");
  const res = requirePositiveResistor(rOhms, "rOhms");
  const isAmps = requireFinite(normalizeZero(vSrc / res), "isAmps");
  return { isAmps, rOhms: res };
}

/**
 * Converts a practical current source (`isAmps` in parallel with `rOhms`) to its
 * terminal-equivalent Thévenin voltage source (`vsVolts` in series with `rOhms`).
 */
export function sourceTransformItoV(isAmps: number, rOhms: number): TheveninSource {
  const iSrc = requireFinite(isAmps, "isAmps");
  const res = requirePositiveResistor(rOhms, "rOhms");
  const vsVolts = requireFinite(normalizeZero(iSrc * res), "vsVolts");
  return { vsVolts, rOhms: res };
}

/**
 * Solves a load `rLoad` at node `vn` driven simultaneously by a practical voltage
 * source (`vs1` via `r1`) and a parallel Norton branch (`is1` into `vn` in parallel
 * with `r2` to ground).
 *
 * Returns each source's voltage contribution, `vNodeTotal`, `iLoad`, and `pLoad`.
 * Note that `pLoad = iLoad² * rLoad` is nonlinear and does not equal the sum of the
 * powers produced by each source acting alone.
 */
export function dualSourceWithLoad(
  vs1: number,
  r1: number,
  is1: number,
  r2: number,
  rLoad: number,
): DualSourceWithLoadResult {
  const vSrc = requireFinite(vs1, "vs1");
  const res1 = requirePositiveResistor(r1, "r1");
  const iSrc = requireFinite(is1, "is1");
  const res2 = requirePositiveResistor(r2, "r2");
  const resLoad = requirePositiveResistor(rLoad, "rLoad");

  const g1 = 1 / res1;
  const g2 = 1 / res2;
  const gLoad = 1 / resLoad;
  const gTotal = requireFinite(g1 + g2 + gLoad, "total conductance");

  const vNodeFromVs = requireFinite(normalizeZero(vSrc * (g1 / gTotal)), "vNodeFromVs");
  const vNodeFromIs = requireFinite(normalizeZero(iSrc / gTotal), "vNodeFromIs");
  const vNodeTotal = requireFinite(normalizeZero(vNodeFromVs + vNodeFromIs), "vNodeTotal");
  const iLoad = requireFinite(normalizeZero(vNodeTotal / resLoad), "iLoad");
  const pLoad = requireFinite(normalizeZero(iLoad * iLoad * resLoad), "pLoad");

  return { vNodeFromVs, vNodeFromIs, vNodeTotal, iLoad, pLoad };
}
