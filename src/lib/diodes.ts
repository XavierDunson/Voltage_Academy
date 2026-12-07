/**
 * Diode circuit solvers for Chapter 26:
 * constant-drop series circuits, the Shockley exponential diode equation,
 * safeguarded Newton-Raphson load-line solving, half/full-wave rectifier
 * capacitor-filter ripple estimation, and Zener shunt voltage regulation.
 *
 * All inputs and computed outputs are finite-checked, and `-0` is normalized to `0`.
 */

/** Thermal voltage `V_T = kT / q` at 300 K in volts. */
export const VT_DIODE_300K = 0.02585;

/** Rectifier topology supported by {@link rectifierRipple}. */
export type RectifierType = "half" | "full";

/** Result of solving a series DC source, constant-drop diode, and resistor. */
export interface ConstDropSeriesResult {
  /** True when `vsV > vdV` and forward current flows. */
  conducting: boolean;
  /** Forward diode/circuit current in amperes (`0` when off). */
  iA: number;
  /** Voltage across the series resistor in volts (`0` when off). */
  vR: number;
  /** Power dissipated in the diode in watts (`0` when off). */
  pDiodeW: number;
  /** Power dissipated in the resistor in watts (`0` when off). */
  pResW: number;
}

/** Operating point of a forward-biased Shockley diode in series with a resistor. */
export interface ShockleyLoadLineResult {
  /** Solved diode forward voltage `v_D` in volts. */
  vdV: number;
  /** Solved loop current `i_D = (vsV - vdV) / rOhm` in amperes. */
  iA: number;
  /** Number of safeguarded Newton-Raphson iterations executed. */
  iterations: number;
}

/** First-order capacitor-filter rectifier ripple estimate. */
export interface RectifierRippleResult {
  /** Peak DC output voltage after diode forward drop(s), in volts. */
  vOutPeakV: number;
  /** Ripple frequency in hertz (`fMainsHz` for half-wave, `2 * fMainsHz` for full-wave). */
  fRippleHz: number;
  /** Peak-to-peak ripple voltage `V_r,pp` in volts. */
  vRipplePP: number;
  /** Approximate average DC output voltage `max(0, vOutPeakV - vRipplePP / 2)` in volts. */
  vDcApproxV: number;
}

/** Operating point of a Zener shunt voltage regulator with resistive load. */
export interface ZenerRegulatorResult {
  /** Open-Zener Thévenin voltage `(vsV * rLoadOhm) / (rSeriesOhm + rLoadOhm)` in volts. */
  vTheveninV: number;
  /** True when `vTheveninV >= vzV` and the Zener clamps `vOutV` at `vzV`. */
  regulating: boolean;
  /** Regulated (or divider) output voltage across `rLoadOhm` in volts. */
  vOutV: number;
  /** Current through `rSeriesOhm` in amperes. */
  iSeriesA: number;
  /** Current through `rLoadOhm` in amperes. */
  iLoadA: number;
  /** Reverse breakdown shunt current through the Zener diode in amperes. */
  iZenerA: number;
  /** Power dissipated in the Zener diode in watts. */
  pZenerW: number;
}

const MAX_SHOCKLEY_EXPONENT = 700;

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
 * Solves a series loop containing a DC supply `vsV`, a constant-voltage-drop diode
 * (forward drop `vdV >= 0`), and a series resistor `rOhm > 0`.
 *
 * If `vsV <= vdV`, the diode is reverse-biased or below threshold and conducts `0 A`.
 * Otherwise `vR = vsV - vdV`, `iA = vR / rOhm`, `pDiodeW = vdV * iA`, and
 * `pResW = iA * iA * rOhm`.
 */
export function constDropSeries(
  vsV: number,
  vdV: number,
  rOhm: number,
): ConstDropSeriesResult {
  assertFinite(vsV, "vsV");
  assertNonNegativeFinite(vdV, "vdV");
  assertPositiveFinite(rOhm, "rOhm");

  if (vsV <= vdV) {
    return {
      conducting: false,
      iA: 0,
      vR: 0,
      pDiodeW: 0,
      pResW: 0,
    };
  }

  const vR = normalizeZero(vsV - vdV);
  const iA = normalizeZero(vR / rOhm);
  const pDiodeW = normalizeZero(vdV * iA);
  const pResW = normalizeZero(iA * iA * rOhm);

  assertFinite(vR, "vR");
  assertFinite(iA, "iA");
  assertFinite(pDiodeW, "pDiodeW");
  assertFinite(pResW, "pResW");

  return {
    conducting: true,
    iA,
    vR,
    pDiodeW,
    pResW,
  };
}

/**
 * Evaluates the Shockley diode equation:
 * `I_D = I_S * (exp(v_D / (n * V_T)) - 1)`.
 *
 * Requires finite inputs with `isA > 0`, `n > 0`, `vtV > 0`, and
 * `vdV / (n * vtV) <= 700` to prevent exponential overflow.
 */
export function shockleyCurrentA(
  vdV: number,
  isA: number,
  n = 1,
  vtV = VT_DIODE_300K,
): number {
  assertFinite(vdV, "vdV");
  assertPositiveFinite(isA, "isA");
  assertPositiveFinite(n, "n");
  assertPositiveFinite(vtV, "vtV");

  const denom = n * vtV;
  assertPositiveFinite(denom, "n * vtV");

  const exponent = vdV / denom;
  assertFinite(exponent, "Shockley exponent");
  if (exponent > MAX_SHOCKLEY_EXPONENT) {
    throw new Error(
      `Shockley exponent (${exponent}) exceeds maximum safe value (${MAX_SHOCKLEY_EXPONENT}).`,
    );
  }

  const current = normalizeZero(isA * Math.expm1(exponent));
  assertFinite(current, "shockleyCurrentA result");
  return current;
}

/**
 * Solves the nonlinear series diode load-line equation
 * `f(v_D) = shockleyCurrentA(v_D, isA, n, vtV) - (vsV - v_D) / rOhm = 0`
 * for a positive forward supply `vsV > 0` and positive `rOhm`, `isA`, `n`, `vtV`.
 *
 * Uses safeguarded Newton-Raphson bracketed on
 * `[0, min(vsV, n * vtV * ln(1 + vsV / (rOhm * isA) + 1e3))]`,
 * bisecting whenever a Newton step leaves the bracket or converges slowly,
 * until `|f(v_D)| < 1e-12` (with estimated `v_D` step `< 1e-12`) or bracket `< 1e-12`
 * (yielding `vdV` error `< 1e-10`).
 */
export function shockleyLoadLine(
  vsV: number,
  rOhm: number,
  isA: number,
  n = 1,
  vtV = VT_DIODE_300K,
): ShockleyLoadLineResult {
  assertPositiveFinite(vsV, "vsV");
  assertPositiveFinite(rOhm, "rOhm");
  assertPositiveFinite(isA, "isA");
  assertPositiveFinite(n, "n");
  assertPositiveFinite(vtV, "vtV");

  const denom = n * vtV;
  assertPositiveFinite(denom, "n * vtV");

  const ratio = vsV / (rOhm * isA);
  const logTerm = Number.isFinite(ratio)
    ? Math.log(1 + ratio + 1e3)
    : Math.log(vsV) - Math.log(rOhm) - Math.log(isA);
  assertFinite(logTerm, "upper bracket logarithm");

  // Keep the upper bracket safely inside Shockley's exponent <= 700 limit.
  const maxSafeVd = (MAX_SHOCKLEY_EXPONENT - 1e-3) * denom;
  const rawHi = denom * logTerm;
  let lo = 0;
  let hi = Number.isFinite(rawHi)
    ? Math.min(vsV, rawHi, maxSafeVd)
    : Math.min(vsV, maxSafeVd);

  const evalF = (vd: number): number =>
    shockleyCurrentA(vd, isA, n, vtV) - (vsV - vd) / rOhm;
  const evalFp = (vd: number): number =>
    (isA / denom) * Math.exp(vd / denom) + 1 / rOhm;

  const fLo = evalF(lo);
  const fHi = evalF(hi);
  assertFinite(fLo, "lower bracket residual");
  assertFinite(fHi, "upper bracket residual");

  if (fLo === 0) {
    const iA = normalizeZero(vsV / rOhm);
    assertFinite(iA, "iA");
    return { vdV: 0, iA, iterations: 0 };
  }
  if (fHi === 0) {
    const vdV = normalizeZero(hi);
    const iA = normalizeZero((vsV - vdV) / rOhm);
    assertFinite(iA, "iA");
    return { vdV, iA, iterations: 0 };
  }
  if (fLo > 0 || fHi < 0) {
    throw new Error(
      "Unable to bracket Shockley load-line root within safe exponential range.",
    );
  }

  let vd = 0.5 * (lo + hi);
  let dxOld = hi - lo;
  let dx = dxOld;
  const stepTol = Math.min(1e-12, 0.1 * denom);
  const bracketTol = Math.max(1e-14, 4 * Number.EPSILON * Math.max(1, hi));
  const maxIterations = 200;
  let iterations = 0;

  for (let iter = 1; iter <= maxIterations; iter++) {
    iterations = iter;
    const fVal = evalF(vd);
    const fp = evalFp(vd);
    assertFinite(fVal, "load-line residual");
    assertPositiveFinite(fp, "load-line derivative");

    if (fVal < 0) {
      lo = vd;
    } else if (fVal > 0) {
      hi = vd;
    } else {
      break;
    }

    const newtonStep = fVal / fp;
    if (
      (Math.abs(fVal) < 1e-12 && Math.abs(newtonStep) < stepTol) ||
      hi - lo < bracketTol
    ) {
      break;
    }

    const candidate = vd - newtonStep;
    const outOfBracket = !(candidate > lo && candidate < hi);
    const slowStep = Math.abs(2 * fVal) > Math.abs(dxOld * fp);

    if (outOfBracket || slowStep) {
      dxOld = dx;
      dx = 0.5 * (hi - lo);
      const nextVd = lo + dx;
      if (nextVd === lo || nextVd === hi) {
        vd = nextVd;
        break;
      }
      vd = nextVd;
    } else {
      dxOld = dx;
      dx = Math.abs(newtonStep);
      vd = candidate;
    }
  }

  const vdV = normalizeZero(vd);
  const iA = normalizeZero((vsV - vdV) / rOhm);
  assertFinite(vdV, "vdV");
  assertFinite(iA, "iA");

  return { vdV, iA, iterations };
}

/**
 * Estimates capacitor-filtered rectifier peak output, ripple frequency,
 * peak-to-peak ripple voltage, and approximate average DC output.
 *
 * Pass the total series diode drop in `vdDropV` (for example `0.7` V for a
 * half-wave silicon diode, or `1.4` V for a full-wave bridge).
 */
export function rectifierRipple(
  vPeakV: number,
  vdDropV: number,
  fMainsHz: number,
  rLoadOhm: number,
  cFilterF: number,
  type: RectifierType,
): RectifierRippleResult {
  assertNonNegativeFinite(vPeakV, "vPeakV");
  assertNonNegativeFinite(vdDropV, "vdDropV");
  assertPositiveFinite(fMainsHz, "fMainsHz");
  assertPositiveFinite(rLoadOhm, "rLoadOhm");
  assertPositiveFinite(cFilterF, "cFilterF");
  if (type !== "half" && type !== "full") {
    throw new Error(`type must be "half" or "full".`);
  }

  const vOutPeakV = normalizeZero(Math.max(0, vPeakV - vdDropV));
  const fRippleHz = normalizeZero(type === "full" ? 2 * fMainsHz : fMainsHz);
  assertPositiveFinite(fRippleHz, "fRippleHz");

  const dischargeFactor = fRippleHz * rLoadOhm * cFilterF;
  assertPositiveFinite(dischargeFactor, "fRippleHz * rLoadOhm * cFilterF");

  const vRipplePP = normalizeZero(vOutPeakV / dischargeFactor);
  assertFinite(vRipplePP, "vRipplePP");

  const vDcApproxV = normalizeZero(Math.max(0, vOutPeakV - vRipplePP / 2));
  assertFinite(vDcApproxV, "vDcApproxV");

  return {
    vOutPeakV,
    fRippleHz,
    vRipplePP,
    vDcApproxV,
  };
}

/**
 * Solves a shunt Zener voltage regulator feeding a resistive load `rLoadOhm`
 * from supply `vsV > 0` through series resistor `rSeriesOhm > 0`.
 *
 * Uses the open-Zener Thévenin voltage `vTheveninV = vsV * rLoadOhm / (rSeriesOhm + rLoadOhm)`
 * to determine whether the Zener is in reverse breakdown (`vTheveninV >= vzV`).
 */
export function zenerRegulator(
  vsV: number,
  vzV: number,
  rSeriesOhm: number,
  rLoadOhm: number,
): ZenerRegulatorResult {
  assertPositiveFinite(vsV, "vsV");
  assertPositiveFinite(vzV, "vzV");
  assertPositiveFinite(rSeriesOhm, "rSeriesOhm");
  assertPositiveFinite(rLoadOhm, "rLoadOhm");

  const rTotal = rSeriesOhm + rLoadOhm;
  assertPositiveFinite(rTotal, "rSeriesOhm + rLoadOhm");

  const vTheveninV = normalizeZero((vsV * rLoadOhm) / rTotal);
  assertFinite(vTheveninV, "vTheveninV");

  const regulating = vTheveninV >= vzV;

  if (regulating) {
    const vOutV = normalizeZero(vzV);
    const iSeriesA = normalizeZero((vsV - vzV) / rSeriesOhm);
    const iLoadA = normalizeZero(vzV / rLoadOhm);
    const iZenerA = normalizeZero(Math.max(0, iSeriesA - iLoadA));
    const pZenerW = normalizeZero(vzV * iZenerA);

    assertFinite(iSeriesA, "iSeriesA");
    assertFinite(iLoadA, "iLoadA");
    assertFinite(iZenerA, "iZenerA");
    assertFinite(pZenerW, "pZenerW");

    return {
      vTheveninV,
      regulating: true,
      vOutV,
      iSeriesA,
      iLoadA,
      iZenerA,
      pZenerW,
    };
  }

  const vOutV = vTheveninV;
  const iSeriesA = normalizeZero(vsV / rTotal);
  const iLoadA = iSeriesA;

  assertFinite(iSeriesA, "iSeriesA");

  return {
    vTheveninV,
    regulating: false,
    vOutV,
    iSeriesA,
    iLoadA,
    iZenerA: 0,
    pZenerW: 0,
  };
}
