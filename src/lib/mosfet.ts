/**
 * Enhancement-mode MOSFET operating-region, DC drain-bias, low-side switch,
 * and static CMOS inverter solvers for Chapter 28 (MOSFETs).
 *
 * Uses the standard long-channel square-law NMOS model (`vthV > 0`, `knAPerV2 > 0`,
 * `vdsV >= 0`) with overdrive voltage `vovV = vgsV - vthV` and zero channel-length
 * modulation (`lambda = 0`). All inputs and finite outputs are validated, and `-0`
 * outputs are normalized to `0`.
 */

export type MosfetRegion = "cutoff" | "triode" | "saturation";

export type CmosTransistorState = "cutoff" | "conducting";

export interface MosfetRegionAndIdResult {
  region: MosfetRegion;
  vovV: number;
  idA: number;
  rdsOnTriodeOhm: number;
}

export interface MosfetDrainBiasResult {
  region: MosfetRegion;
  vovV: number;
  idA: number;
  vdsV: number;
  pMosfetW: number;
}

export interface MosfetLowSideSwitchResult {
  iLoadA: number;
  vdsOnV: number;
  pMosfetW: number;
  pLoadW: number;
  efficiencyPct: number;
}

export interface CmosInverterStaticResult {
  nmosState: CmosTransistorState;
  pmosState: CmosTransistorState;
  voutIdealV: number;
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
  return value;
}

function requireNonNegativeFinite(value: number, label: string): number {
  if (!Number.isFinite(value) || value < 0) {
    throw new Error(`${label} must be a non-negative finite number.`);
  }
  return normalizeZero(value);
}

/**
 * Classifies an enhancement-mode NMOS device into `"cutoff"`, `"triode"`, or
 * `"saturation"` and computes overdrive voltage `vovV = vgsV - vthV`, drain
 * current `idA`, and deep-triode on-resistance `rdsOnTriodeOhm = 1 / (knAPerV2 * vovV)`.
 *
 * Returns `rdsOnTriodeOhm = Infinity` and `idA = 0` when in cutoff (`vovV <= 0`).
 */
export function mosfetRegionAndId(
  vgsV: number,
  vdsV: number,
  vthV: number,
  knAPerV2: number,
): MosfetRegionAndIdResult {
  const vgs = requireFinite(vgsV, "vgsV");
  const vds = requireNonNegativeFinite(vdsV, "vdsV");
  const vth = requirePositiveFinite(vthV, "vthV");
  const kn = requirePositiveFinite(knAPerV2, "knAPerV2");

  const vovV = requireFinite(vgs - vth, "vovV");
  if (vovV <= 0) {
    return {
      region: "cutoff",
      vovV,
      idA: 0,
      rdsOnTriodeOhm: Infinity,
    };
  }

  const rdsOnTriodeOhm = requireFinite(1 / (kn * vovV), "rdsOnTriodeOhm");

  if (vds < vovV) {
    const idA = requireFinite(kn * (vovV * vds - 0.5 * vds * vds), "idA");
    return {
      region: "triode",
      vovV,
      idA,
      rdsOnTriodeOhm,
    };
  }

  const idA = requireFinite(0.5 * kn * vovV * vovV, "idA");
  return {
    region: "saturation",
    vovV,
    idA,
    rdsOnTriodeOhm,
  };
}

/**
 * Solves the DC operating point of a common-source NMOS stage with grounded
 * source, fixed gate voltage `vgsV`, and drain resistor `rdOhm` connected to `vddV`.
 *
 * Checks cutoff (`vovV <= 0`), then tests saturation (`vdsSatCheck >= vovV`), and
 * otherwise solves the quadratic KVL + triode square-law equation for `vdsV` in `(0, vovV)`.
 */
export function mosfetDrainBias(
  vddV: number,
  vgsV: number,
  rdOhm: number,
  vthV: number,
  knAPerV2: number,
): MosfetDrainBiasResult {
  const vdd = requirePositiveFinite(vddV, "vddV");
  const vgs = requireFinite(vgsV, "vgsV");
  const rd = requirePositiveFinite(rdOhm, "rdOhm");
  const vth = requirePositiveFinite(vthV, "vthV");
  const kn = requirePositiveFinite(knAPerV2, "knAPerV2");

  const vovV = requireFinite(vgs - vth, "vovV");
  if (vovV <= 0) {
    return {
      region: "cutoff",
      vovV,
      idA: 0,
      vdsV: vdd,
      pMosfetW: 0,
    };
  }

  const idSat = requireFinite(0.5 * kn * vovV * vovV, "idSat");
  const vdsSatCheck = requireFinite(vdd - idSat * rd, "vdsSatCheck");

  if (vdsSatCheck >= vovV) {
    const pMosfetW = requireFinite(idSat * vdsSatCheck, "pMosfetW");
    return {
      region: "saturation",
      vovV,
      idA: idSat,
      vdsV: vdsSatCheck,
      pMosfetW,
    };
  }

  // Triode quadratic: a * vds^2 - b * vds + vdd = 0
  // with a = 0.5 * rd * kn, b = 1 + rd * kn * vovV.
  // Identity: b^2 - 4 * a * vdd = 1 + 2 * rd * kn * (vovV - vdsSatCheck) > 1,
  // and (b - disc) / (2 * a) = (2 * vdd) / (b + disc) avoids subtraction cancellation.
  const rdKn = requireFinite(rd * kn, "rdOhm * knAPerV2");
  requireFinite(0.5 * rdKn, "quadratic leading coefficient");
  const b = requireFinite(1 + rdKn * vovV, "quadratic linear coefficient");
  const discSq = requireFinite(1 + 2 * rdKn * (vovV - vdsSatCheck), "discriminant squared");
  const disc = requireFinite(Math.sqrt(Math.max(0, discSq)), "discriminant");

  const vdsV = requireFinite((2 * vdd) / (b + disc), "vdsV");
  const idA = requireFinite(
    rdKn * vovV < 1 ? kn * vdsV * (vovV - 0.5 * vdsV) : (vdd - vdsV) / rd,
    "idA",
  );
  const pMosfetW = requireFinite(idA * vdsV, "pMosfetW");

  return {
    region: "triode",
    vovV,
    idA,
    vdsV,
    pMosfetW,
  };
}

/**
 * Solves a low-side MOSFET switch driving a resistive load `rLoadOhm` from `vddV`
 * when turned hard on with on-resistance `rdsOnOhm`.
 */
export function mosfetLowSideSwitch(
  vddV: number,
  rLoadOhm: number,
  rdsOnOhm: number,
): MosfetLowSideSwitchResult {
  const vdd = requirePositiveFinite(vddV, "vddV");
  const rLoad = requirePositiveFinite(rLoadOhm, "rLoadOhm");
  const rdsOn = requireNonNegativeFinite(rdsOnOhm, "rdsOnOhm");

  const rTotal = requirePositiveFinite(rLoad + rdsOn, "rLoadOhm + rdsOnOhm");
  const iLoadA = requireFinite(vdd / rTotal, "iLoadA");
  const vdsOnV = requireFinite(iLoadA * rdsOn, "vdsOnV");
  const pMosfetW = requireFinite(iLoadA * iLoadA * rdsOn, "pMosfetW");
  const pLoadW = requireFinite(iLoadA * iLoadA * rLoad, "pLoadW");
  const pTotalW = requireFinite(pLoadW + pMosfetW, "total power");
  const efficiencyPct = requireFinite(
    (pTotalW > 0 ? pLoadW / pTotalW : rLoad / rTotal) * 100,
    "efficiencyPct",
  );

  return {
    iLoadA,
    vdsOnV,
    pMosfetW,
    pLoadW,
    efficiencyPct,
  };
}

/**
 * Computes static NMOS/PMOS conduction states and idealized static output voltage
 * for a CMOS inverter operating between `0` and `vddV`.
 */
export function cmosInverterStatic(
  vddV: number,
  vinV: number,
  vtnV: number,
  vtpMagV: number,
): CmosInverterStaticResult {
  const vdd = requirePositiveFinite(vddV, "vddV");
  const vin = requireFinite(vinV, "vinV");
  if (vin < 0 || vin > vdd) {
    throw new Error("vinV must satisfy 0 <= vinV <= vddV.");
  }
  const vtn = requirePositiveFinite(vtnV, "vtnV");
  const vtpMag = requirePositiveFinite(vtpMagV, "vtpMagV");
  const thresholdSum = requireFinite(vtn + vtpMag, "vtnV + vtpMagV");
  if (thresholdSum >= vdd) {
    throw new Error("vtnV + vtpMagV must be strictly less than vddV.");
  }

  const nmosState: CmosTransistorState = vin > vtn ? "conducting" : "cutoff";
  const pmosState: CmosTransistorState = vdd - vin > vtpMag ? "conducting" : "cutoff";
  const voutIdealV = normalizeZero(
    nmosState === "cutoff" && pmosState === "conducting"
      ? vdd
      : nmosState === "conducting" && pmosState === "cutoff"
        ? 0
        : vdd / 2,
  );

  return {
    nmosState,
    pmosState,
    voutIdealV,
  };
}
