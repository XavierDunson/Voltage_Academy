/**
 * DC bipolar junction transistor (NPN BJT) operating-region and biasing solvers.
 *
 * Uses the piecewise-linear large-signal NPN model parameterized by forward
 * current gain `beta`, base-emitter turn-on drop `vbeOn` (default 0.7 V), and
 * collector-emitter saturation voltage `vceSat` (default 0.2 V).
 */

export type BjtRegion = "cutoff" | "active" | "saturation";

export interface BjtCurrentRelationsResult {
  icA: number;
  ieA: number;
  alpha: number;
}

export interface BjtFixedBiasResult {
  region: BjtRegion;
  ibA: number;
  icA: number;
  ieA: number;
  vceV: number;
  pTransistorW: number;
}

export interface BjtSwitchDesignResult {
  icSatA: number;
  ibMinA: number;
  ibDriveA: number;
  rbMaxOhm: number;
}

export interface BjtDividerBiasResult {
  vThV: number;
  rThOhm: number;
  region: BjtRegion;
  ibA: number;
  icA: number;
  ieA: number;
  vcV: number;
  veV: number;
  vceV: number;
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

function requirePositiveFinite(value: number, label: string): number {
  if (!Number.isFinite(value) || value <= 0) {
    throw new Error(`${label} must be a positive finite number.`);
  }
  return normalizeZero(value);
}

function requireNonNegativeFinite(value: number, label: string): number {
  if (!Number.isFinite(value) || value < 0) {
    throw new Error(`${label} must be a non-negative finite number.`);
  }
  return normalizeZero(value);
}

/**
 * Computes active-mode NPN terminal currents (`icA`, `ieA`) and common-base
 * current gain `alpha = beta / (beta + 1)` from base current `ibA` and `beta`.
 */
export function bjtCurrentRelations(ibA: number, beta: number): BjtCurrentRelationsResult {
  const ib = requireNonNegativeFinite(ibA, "ibA");
  const b = requirePositiveFinite(beta, "beta");

  const icA = requireFinite(normalizeZero(b * ib), "icA");
  const ieA = requireFinite(normalizeZero((b + 1) * ib), "ieA");
  const alpha = requireFinite(normalizeZero(b / (b + 1)), "alpha");

  return { icA, ieA, alpha };
}

/**
 * Solves a fixed-bias common-emitter NPN stage (`vbbV` driving the base
 * through `rbOhm`, grounded emitter, collector tied to `vccV` through `rcOhm`)
 * across cutoff, forward-active, and saturation regions.
 */
export function bjtFixedBias(
  vccV: number,
  vbbV: number,
  rbOhm: number,
  rcOhm: number,
  beta: number,
  vbeOn = 0.7,
  vceSat = 0.2,
): BjtFixedBiasResult {
  const vcc = requirePositiveFinite(vccV, "vccV");
  const vbb = requireFinite(vbbV, "vbbV");
  const rb = requirePositiveFinite(rbOhm, "rbOhm");
  const rc = requirePositiveFinite(rcOhm, "rcOhm");
  const b = requirePositiveFinite(beta, "beta");
  const vbe = requireNonNegativeFinite(vbeOn, "vbeOn");
  const vceS = requireNonNegativeFinite(vceSat, "vceSat");

  if (vcc < vceS) {
    throw new Error("vccV must be greater than or equal to vceSat.");
  }

  if (vbb <= vbe) {
    return {
      region: "cutoff",
      ibA: 0,
      icA: 0,
      ieA: 0,
      vceV: vcc,
      pTransistorW: 0,
    };
  }

  const ibA = requireFinite(normalizeZero((vbb - vbe) / rb), "ibA");
  const icActive = requireFinite(normalizeZero(b * ibA), "icActive");
  const vceCandidate = requireFinite(normalizeZero(vcc - icActive * rc), "vceCandidate");

  let region: BjtRegion;
  let icA: number;
  let vceV: number;

  if (vceCandidate >= vceS) {
    region = "active";
    icA = icActive;
    vceV = vceCandidate;
  } else {
    region = "saturation";
    vceV = vceS;
    icA = requireFinite(normalizeZero(Math.max(0, (vcc - vceS) / rc)), "icA");
  }

  const ieA = requireFinite(normalizeZero(icA + ibA), "ieA");
  const pTransistorW = requireFinite(
    normalizeZero(vceV * icA + (vbb > vbe ? vbe * ibA : 0)),
    "pTransistorW",
  );

  return { region, ibA, icA, ieA, vceV, pTransistorW };
}

/**
 * Designs the base drive resistor for a saturated NPN low-side switch given
 * worst-case minimum gain `betaMin` and saturation `overdriveFactor >= 1`.
 */
export function bjtSwitchDesign(
  vccV: number,
  vDriveV: number,
  rLoadOhm: number,
  betaMin: number,
  overdriveFactor = 2,
  vbeOn = 0.7,
  vceSat = 0.2,
): BjtSwitchDesignResult {
  const vcc = requirePositiveFinite(vccV, "vccV");
  const vDrive = requirePositiveFinite(vDriveV, "vDriveV");
  const rLoad = requirePositiveFinite(rLoadOhm, "rLoadOhm");
  const bMin = requirePositiveFinite(betaMin, "betaMin");
  const overdrive = requireFinite(overdriveFactor, "overdriveFactor");
  const vbe = requireNonNegativeFinite(vbeOn, "vbeOn");
  const vceS = requireNonNegativeFinite(vceSat, "vceSat");

  if (vcc <= vceS) {
    throw new Error("vccV must be strictly greater than vceSat.");
  }
  if (vDrive <= vbe) {
    throw new Error("vDriveV must be strictly greater than vbeOn.");
  }
  if (overdrive < 1) {
    throw new Error("overdriveFactor must be at least 1.");
  }

  const icSatA = requireFinite(normalizeZero((vcc - vceS) / rLoad), "icSatA");
  const ibMinA = requireFinite(normalizeZero(icSatA / bMin), "ibMinA");
  const ibDriveA = requireFinite(normalizeZero(overdrive * ibMinA), "ibDriveA");
  const rbMaxOhm = requireFinite(normalizeZero((vDrive - vbe) / ibDriveA), "rbMaxOhm");

  return { icSatA, ibMinA, ibDriveA, rbMaxOhm };
}

/**
 * Solves a voltage-divider-biased NPN stage (`r1Ohm` from `vccV` to base,
 * `r2Ohm` from base to ground, `rcOhm` at collector, `reOhm` at emitter) using
 * exact Thévenin base-network reduction across cutoff, active, and saturation.
 */
export function bjtDividerBias(
  vccV: number,
  r1Ohm: number,
  r2Ohm: number,
  rcOhm: number,
  reOhm: number,
  beta: number,
  vbeOn = 0.7,
  vceSat = 0.2,
): BjtDividerBiasResult {
  const vcc = requirePositiveFinite(vccV, "vccV");
  const r1 = requirePositiveFinite(r1Ohm, "r1Ohm");
  const r2 = requirePositiveFinite(r2Ohm, "r2Ohm");
  const rc = requirePositiveFinite(rcOhm, "rcOhm");
  const re = requireNonNegativeFinite(reOhm, "reOhm");
  const b = requirePositiveFinite(beta, "beta");
  const vbe = requireNonNegativeFinite(vbeOn, "vbeOn");
  const vceS = requireNonNegativeFinite(vceSat, "vceSat");

  if (vcc < vceS) {
    throw new Error("vccV must be greater than or equal to vceSat.");
  }

  const vThV = requireFinite(normalizeZero(vcc * (r2 / (r1 + r2))), "vThV");
  const rThOhm = requireFinite(normalizeZero((r1 * r2) / (r1 + r2)), "rThOhm");

  if (vThV <= vbe) {
    return {
      vThV,
      rThOhm,
      region: "cutoff",
      ibA: 0,
      icA: 0,
      ieA: 0,
      vcV: vcc,
      veV: 0,
      vceV: vcc,
    };
  }

  const ibAct = requireFinite(normalizeZero((vThV - vbe) / (rThOhm + (b + 1) * re)), "ibAct");
  const icAct = requireFinite(normalizeZero(b * ibAct), "icAct");
  const ieAct = requireFinite(normalizeZero((b + 1) * ibAct), "ieAct");
  const veAct = requireFinite(normalizeZero(ieAct * re), "veAct");
  const vcAct = requireFinite(normalizeZero(vcc - icAct * rc), "vcAct");
  const vceAct = requireFinite(normalizeZero(vcAct - veAct), "vceAct");

  if (vceAct >= vceS) {
    return {
      vThV,
      rThOhm,
      region: "active",
      ibA: ibAct,
      icA: icAct,
      ieA: ieAct,
      vcV: vcAct,
      veV: veAct,
      vceV: vceAct,
    };
  }

  if (re === 0) {
    const veV = 0;
    const ibA = requireFinite(normalizeZero(Math.max(0, (vThV - vbe) / rThOhm)), "ibA");
    const icA = requireFinite(normalizeZero(Math.max(0, (vcc - vceS) / rc)), "icA");
    const ieA = requireFinite(normalizeZero(ibA + icA), "ieA");
    const vcV = requireFinite(normalizeZero(vceS), "vcV");
    const vceV = requireFinite(normalizeZero(vceS), "vceV");

    return {
      vThV,
      rThOhm,
      region: "saturation",
      ibA,
      icA,
      ieA,
      vcV,
      veV,
      vceV,
    };
  }

  const gTotal = requireFinite(1 / rThOhm + 1 / rc + 1 / re, "saturation total conductance");
  const iNum = requireFinite((vThV - vbe) / rThOhm + (vcc - vceS) / rc, "saturation numerator");
  const veV = requireFinite(normalizeZero(iNum / gTotal), "veV");
  const ibA = requireFinite(normalizeZero(Math.max(0, (vThV - (veV + vbe)) / rThOhm)), "ibA");
  const icA = requireFinite(normalizeZero(Math.max(0, (vcc - (veV + vceS)) / rc)), "icA");
  const ieA = requireFinite(normalizeZero(ibA + icA), "ieA");
  const vcV = requireFinite(normalizeZero(veV + vceS), "vcV");
  const vceV = requireFinite(normalizeZero(vceS), "vceV");

  return {
    vThV,
    rThOhm,
    region: "saturation",
    ibA,
    icA,
    ieA,
    vcV,
    veV,
    vceV,
  };
}
