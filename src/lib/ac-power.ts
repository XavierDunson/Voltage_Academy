/**
 * AC steady-state power helpers for Chapter 21 (AC Power):
 * apparent, real, and reactive power; power-factor triangle relations;
 * capacitor sizing for power-factor correction; and conjugate-matched
 * maximum AC power transfer. All inputs and outputs are finite-checked.
 */
import type { Complex } from "./complex";

export interface PfCorrectionResult {
  qOldVar: number;
  qNewVar: number;
  qCapVar: number;
  cFarads: number;
  iOldA: number;
  iNewA: number;
}

export interface MaxAcPowerLoad {
  rLoadOhms: number;
  xLoadOhms: number;
  zLoadOhms: Complex;
}

function assertFinite(value: number, name: string): void {
  if (!Number.isFinite(value)) {
    throw new Error(`${name} must be a finite number.`);
  }
}

function finiteResult(value: number, context: string): number {
  if (!Number.isFinite(value)) {
    throw new Error(`${context} produced a non-finite result.`);
  }
  return value === 0 ? 0 : value;
}

/**
 * Apparent power magnitude `|S| = V_rms * I_rms` in volt-amperes (VA).
 * Throws if `vRms` or `iRms` is negative or non-finite.
 */
export function apparentPowerVa(vRms: number, iRms: number): number {
  assertFinite(vRms, "vRms");
  assertFinite(iRms, "iRms");
  if (vRms < 0) {
    throw new Error("vRms must be non-negative.");
  }
  if (iRms < 0) {
    throw new Error("iRms must be non-negative.");
  }
  return finiteResult(vRms * iRms, "apparentPowerVa");
}

/**
 * Real (average) power `P = V_rms * I_rms * cos(θ)` in watts (W), where
 * `pfAngleDeg` is the power-factor angle `θ = θ_v - θ_i` in degrees.
 * Throws if `vRms` or `iRms` is negative, or any input/result is non-finite.
 */
export function realPowerWatts(vRms: number, iRms: number, pfAngleDeg: number): number {
  assertFinite(pfAngleDeg, "pfAngleDeg");
  const s = apparentPowerVa(vRms, iRms);
  return finiteResult(s * Math.cos((pfAngleDeg * Math.PI) / 180), "realPowerWatts");
}

/**
 * Reactive power `Q = V_rms * I_rms * sin(θ)` in volt-amperes reactive (var),
 * positive for lagging (inductive) loads (`θ > 0`) and negative for leading
 * (capacitive) loads (`θ < 0`).
 * Throws if `vRms` or `iRms` is negative, or any input/result is non-finite.
 */
export function reactivePowerVar(vRms: number, iRms: number, pfAngleDeg: number): number {
  assertFinite(pfAngleDeg, "pfAngleDeg");
  const s = apparentPowerVa(vRms, iRms);
  return finiteResult(s * Math.sin((pfAngleDeg * Math.PI) / 180), "reactivePowerVar");
}

/**
 * Power factor `cos(θ)` from the power-factor angle `pfAngleDeg` in degrees.
 * Throws if `pfAngleDeg` is non-finite.
 */
export function powerFactorFromAngle(pfAngleDeg: number): number {
  assertFinite(pfAngleDeg, "pfAngleDeg");
  return finiteResult(Math.cos((pfAngleDeg * Math.PI) / 180), "powerFactorFromAngle");
}

/**
 * Reactive power `Q = ±P * tan(acos(pf))` in var from real power `pWatts >= 0`
 * and power factor `pf` in `(0, 1]`. Positive when `lagging` is `true`
 * (inductive), negative when `lagging` is `false` (capacitive).
 */
export function reactiveFromPAndPf(pWatts: number, pf: number, lagging = true): number {
  assertFinite(pWatts, "pWatts");
  assertFinite(pf, "pf");
  if (pWatts < 0) {
    throw new Error("pWatts must be non-negative.");
  }
  if (pf <= 0 || pf > 1) {
    throw new Error("pf must be in (0, 1].");
  }
  const sign = lagging ? 1 : -1;
  return finiteResult(pWatts * Math.tan(Math.acos(pf)) * sign, "reactiveFromPAndPf");
}

/**
 * Apparent power magnitude `|S| = sqrt(P^2 + Q^2)` in VA from real power
 * `pWatts` (W) and reactive power `qVar` (var).
 */
export function apparentFromPQ(pWatts: number, qVar: number): number {
  assertFinite(pWatts, "pWatts");
  assertFinite(qVar, "qVar");
  return finiteResult(Math.hypot(pWatts, qVar), "apparentFromPQ");
}

/**
 * Parallel capacitor bank sizing and RMS line-current reduction to correct a
 * lagging inductive load of real power `pWatts >= 0` from `pfOld` to `pfNew`
 * (`0 < pfOld <= pfNew <= 1`) across RMS voltage `vRms > 0` at `freqHz > 0`.
 */
export function pfCorrectionCap(
  pWatts: number,
  pfOld: number,
  pfNew: number,
  vRms: number,
  freqHz: number,
): PfCorrectionResult {
  assertFinite(pWatts, "pWatts");
  assertFinite(pfOld, "pfOld");
  assertFinite(pfNew, "pfNew");
  assertFinite(vRms, "vRms");
  assertFinite(freqHz, "freqHz");

  if (pWatts < 0) {
    throw new Error("pWatts must be non-negative.");
  }
  if (pfOld <= 0 || pfOld > 1) {
    throw new Error("pfOld must be in (0, 1].");
  }
  if (pfNew <= 0 || pfNew > 1) {
    throw new Error("pfNew must be in (0, 1].");
  }
  if (pfNew < pfOld) {
    throw new Error("pfNew must be greater than or equal to pfOld.");
  }
  if (vRms <= 0) {
    throw new Error("vRms must be greater than 0.");
  }
  if (freqHz <= 0) {
    throw new Error("freqHz must be greater than 0.");
  }

  const qOldVar = reactiveFromPAndPf(pWatts, pfOld, true);
  const qNewVar = reactiveFromPAndPf(pWatts, pfNew, true);
  const qCapVar = finiteResult(qOldVar - qNewVar, "pfCorrectionCap qCapVar");

  const omegaVRmsSq = 2 * Math.PI * freqHz * vRms * vRms;
  if (!Number.isFinite(omegaVRmsSq) || omegaVRmsSq <= 0) {
    throw new Error("2 * Math.PI * freqHz * vRms^2 must be finite and positive.");
  }
  const cFarads = finiteResult(qCapVar / omegaVRmsSq, "pfCorrectionCap cFarads");

  const vTimesPfOld = vRms * pfOld;
  const vTimesPfNew = vRms * pfNew;
  if (!Number.isFinite(vTimesPfOld) || vTimesPfOld <= 0 || !Number.isFinite(vTimesPfNew) || vTimesPfNew <= 0) {
    throw new Error("vRms * pf denominator must be finite and positive.");
  }
  const iOldA = finiteResult(pWatts / vTimesPfOld, "pfCorrectionCap iOldA");
  const iNewA = finiteResult(pWatts / vTimesPfNew, "pfCorrectionCap iNewA");

  return {
    qOldVar,
    qNewVar,
    qCapVar,
    cFarads,
    iOldA,
    iNewA,
  };
}

/**
 * Conjugate-matched load impedance `Z_L = Z_th^* = R_th - j X_th` for maximum
 * AC average power transfer from a Thevenin impedance `zThRe + j zThIm`.
 * Throws if `zThRe <= 0` or any input is non-finite.
 */
export function maxAcPowerLoadOhms(zThRe: number, zThIm: number): MaxAcPowerLoad {
  assertFinite(zThRe, "zThRe");
  assertFinite(zThIm, "zThIm");
  if (zThRe <= 0) {
    throw new Error("zThRe must be greater than 0.");
  }
  const rLoadOhms = finiteResult(zThRe, "maxAcPowerLoadOhms rLoadOhms");
  const xLoadOhms = finiteResult(-zThIm, "maxAcPowerLoadOhms xLoadOhms");
  return {
    rLoadOhms,
    xLoadOhms,
    zLoadOhms: { re: rLoadOhms, im: xLoadOhms },
  };
}
