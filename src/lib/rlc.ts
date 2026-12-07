/**
 * Second-order RLC circuit analysis and transient simulation helpers for
 * Chapter 23: natural/damped frequencies, damping factors and ratios,
 * critical resistances, quality factor, exact zero-state series step
 * response, and a 4th-order Runge-Kutta (RK4) state-space integrator.
 *
 * All inputs and outputs are finite-checked.
 */

export type DampingRegime = "underdamped" | "critical" | "overdamped";

export interface RlcSample {
  t: number;
  vC: number;
  iL: number;
}

function assertFinite(value: number, label: string): void {
  if (!Number.isFinite(value)) {
    throw new Error(`${label} must be a finite number.`);
  }
}

function assertPositive(value: number, label: string): void {
  assertFinite(value, label);
  if (!(value > 0)) {
    throw new Error(`${label} must be greater than 0.`);
  }
}

function assertNonNegative(value: number, label: string): void {
  assertFinite(value, label);
  if (!(value >= 0)) {
    throw new Error(`${label} must be non-negative.`);
  }
}

function normalizeZero(value: number): number {
  return value === 0 ? 0 : value;
}

function finiteResult(value: number, context: string): number {
  if (!Number.isFinite(value)) {
    throw new Error(`${context} produced a non-finite result.`);
  }
  return normalizeZero(value);
}

function sqrtRatio(numerator: number, denominator: number): number {
  const ratio = numerator / denominator;
  if (ratio > 0 && Number.isFinite(ratio)) {
    return Math.sqrt(ratio);
  }
  return Math.sqrt(numerator) / Math.sqrt(denominator);
}

function sinc(x: number): number {
  if (Math.abs(x) < 1e-4) {
    const x2 = x * x;
    return 1 - x2 / 6 + (x2 * x2) / 120;
  }
  return Math.sin(x) / x;
}

function sinhc(x: number): number {
  if (Math.abs(x) < 1e-4) {
    const x2 = x * x;
    return 1 + x2 / 6 + (x2 * x2) / 120;
  }
  return Math.sinh(x) / x;
}

/**
 * Small-time Taylor expansion for the normalized zero-state series RLC step
 * response `v_C(t) / vStep` solving `v'' + 2*alpha*v' + omega0^2*v = omega0^2`
 * with `v(0) = 0, v'(0) = 0`. Accurate to machine precision when both
 * `alpha * tSec <= 0.1` and `omega0 * tSec <= 0.1`.
 */
function normalizedStepSeries(alpha: number, omega0: number, tSec: number): number {
  const a = alpha * tSec;
  const u = omega0 * tSec;
  const u2 = u * u;
  let bPrev = 0; // b_1 = 0 since v'(0) = 0
  let bCurr = 0.5 * u2; // b_2 = (omega0 * t)^2 / 2
  let sum = bCurr;

  for (let k = 1; k <= 18; k++) {
    const bNext = -(2 * a * (k + 1) * bCurr + u2 * bPrev) / ((k + 2) * (k + 1));
    sum += bNext;
    const prevTerm = bCurr;
    bPrev = bCurr;
    bCurr = bNext;
    if (
      k >= 2 &&
      Math.abs(prevTerm) <= 1e-18 * Math.abs(sum) &&
      Math.abs(bNext) <= 1e-18 * Math.abs(sum)
    ) {
      break;
    }
  }
  return sum;
}

/**
 * Undamped natural frequency in rad/s: `omega0 = 1 / Math.sqrt(L * C)`.
 * Requires finite `inductanceH > 0` and `capacitanceF > 0`.
 */
export function naturalFreqRad(inductanceH: number, capacitanceF: number): number {
  assertPositive(inductanceH, "inductanceH");
  assertPositive(capacitanceF, "capacitanceF");
  const lc = inductanceH * capacitanceF;
  const omega0 =
    lc > 0 && Number.isFinite(lc)
      ? 1 / Math.sqrt(lc)
      : 1 / (Math.sqrt(inductanceH) * Math.sqrt(capacitanceF));
  return finiteResult(omega0, "naturalFreqRad");
}

/**
 * Series RLC Neper (damping) frequency in rad/s (Np/s): `alpha = R / (2 * L)`.
 * Requires finite `rOhms >= 0` and `inductanceH > 0`.
 */
export function seriesAlpha(rOhms: number, inductanceH: number): number {
  assertNonNegative(rOhms, "rOhms");
  assertPositive(inductanceH, "inductanceH");
  const denom = 2 * inductanceH;
  const alpha = Number.isFinite(denom) ? rOhms / denom : (0.5 * rOhms) / inductanceH;
  return finiteResult(alpha, "seriesAlpha");
}

/**
 * Parallel RLC Neper (damping) frequency in rad/s (Np/s): `alpha = 1 / (2 * R * C)`.
 * Requires finite `rOhms > 0` and `capacitanceF > 0`.
 */
export function parallelAlpha(rOhms: number, capacitanceF: number): number {
  assertPositive(rOhms, "rOhms");
  assertPositive(capacitanceF, "capacitanceF");
  const denom = 2 * rOhms * capacitanceF;
  const alpha = denom > 0 && Number.isFinite(denom) ? 1 / denom : 0.5 / rOhms / capacitanceF;
  return finiteResult(alpha, "parallelAlpha");
}

/**
 * Dimensionless damping ratio `zeta = alpha / omega0`.
 * Requires finite `alpha >= 0` and `omega0 > 0`.
 */
export function dampingRatio(alpha: number, omega0: number): number {
  assertNonNegative(alpha, "alpha");
  assertPositive(omega0, "omega0");
  return finiteResult(alpha / omega0, "dampingRatio");
}

/**
 * Classifies second-order damping regime from `alpha` and `omega0`.
 * Treats `|alpha - omega0| / omega0 <= tol` (default `1e-9`) as `"critical"`.
 */
export function classifyDamping(alpha: number, omega0: number, tol = 1e-9): DampingRegime {
  assertNonNegative(alpha, "alpha");
  assertPositive(omega0, "omega0");
  assertNonNegative(tol, "tol");
  const relDiff = Math.abs(alpha - omega0) / omega0;
  if (relDiff <= tol) return "critical";
  return alpha < omega0 ? "underdamped" : "overdamped";
}

/**
 * Critical resistance for a series RLC circuit: `R_crit = 2 * Math.sqrt(L / C)`.
 * Requires finite `inductanceH > 0` and `capacitanceF > 0`.
 */
export function seriesCriticalR(inductanceH: number, capacitanceF: number): number {
  assertPositive(inductanceH, "inductanceH");
  assertPositive(capacitanceF, "capacitanceF");
  return finiteResult(2 * sqrtRatio(inductanceH, capacitanceF), "seriesCriticalR");
}

/**
 * Critical resistance for a parallel RLC circuit: `R_crit = 0.5 * Math.sqrt(L / C)`.
 * Requires finite `inductanceH > 0` and `capacitanceF > 0`.
 */
export function parallelCriticalR(inductanceH: number, capacitanceF: number): number {
  assertPositive(inductanceH, "inductanceH");
  assertPositive(capacitanceF, "capacitanceF");
  return finiteResult(0.5 * sqrtRatio(inductanceH, capacitanceF), "parallelCriticalR");
}

/**
 * Damped oscillation frequency in rad/s: `omega_d = Math.sqrt(omega0^2 - alpha^2)`.
 * Requires finite `omega0 > 0`, `alpha >= 0`, and throws if `alpha >= omega0`.
 */
export function dampedFreqRad(omega0: number, alpha: number): number {
  assertPositive(omega0, "omega0");
  assertNonNegative(alpha, "alpha");
  if (alpha >= omega0) {
    throw new Error("dampedFreqRad requires alpha < omega0 (underdamped).");
  }
  const diff = omega0 - alpha;
  const sum = omega0 + alpha;
  const prod = diff * sum;
  const omegaD =
    prod > 0 && Number.isFinite(prod) ? Math.sqrt(prod) : Math.sqrt(diff) * Math.sqrt(sum);
  return finiteResult(omegaD, "dampedFreqRad");
}

/**
 * Quality factor of a series RLC circuit: `Q = (1 / R) * Math.sqrt(L / C)`.
 * Requires finite `rOhms > 0`, `inductanceH > 0`, and `capacitanceF > 0`.
 */
export function seriesQualityFactor(
  rOhms: number,
  inductanceH: number,
  capacitanceF: number,
): number {
  assertPositive(rOhms, "rOhms");
  assertPositive(inductanceH, "inductanceH");
  assertPositive(capacitanceF, "capacitanceF");
  return finiteResult(sqrtRatio(inductanceH, capacitanceF) / rOhms, "seriesQualityFactor");
}

/**
 * Exact analytical zero-state series RLC capacitor voltage `v_C(t)` for a step
 * input `vStep` applied at `t = 0` (`v_C(0) = 0, i_L(0) = 0`) across underdamped,
 * critically damped, and overdamped regimes (`tSec >= 0`).
 */
export function seriesStepCapVoltage(
  vStep: number,
  rOhms: number,
  inductanceH: number,
  capacitanceF: number,
  tSec: number,
): number {
  assertFinite(vStep, "vStep");
  assertNonNegative(rOhms, "rOhms");
  assertPositive(inductanceH, "inductanceH");
  assertPositive(capacitanceF, "capacitanceF");
  assertNonNegative(tSec, "tSec");

  if (vStep === 0 || tSec === 0) {
    return 0;
  }

  const omega0 = naturalFreqRad(inductanceH, capacitanceF);
  const alpha = seriesAlpha(rOhms, inductanceH);
  const regime = classifyDamping(alpha, omega0);

  if (regime === "critical") {
    const x = omega0 * tSec;
    if (x > 800) {
      return finiteResult(vStep, "seriesStepCapVoltage");
    }
    if (x <= 0.1) {
      return finiteResult(vStep * normalizedStepSeries(omega0, omega0, tSec), "seriesStepCapVoltage");
    }
    return finiteResult(vStep * (1 - Math.exp(-x) * (1 + x)), "seriesStepCapVoltage");
  }

  if (alpha * tSec <= 0.1 && omega0 * tSec <= 0.1) {
    return finiteResult(vStep * normalizedStepSeries(alpha, omega0, tSec), "seriesStepCapVoltage");
  }

  if (regime === "underdamped") {
    if (alpha > 0 && alpha * tSec > 800) {
      return finiteResult(vStep, "seriesStepCapVoltage");
    }
    const omegaD = dampedFreqRad(omega0, alpha);
    const phase = omegaD * tSec;
    const sinTerm =
      phase < 1e-4 ? alpha * tSec * sinc(phase) : (alpha / omegaD) * Math.sin(phase);
    const envelope = Math.exp(-alpha * tSec) * (Math.cos(phase) + sinTerm);
    return finiteResult(vStep * (1 - envelope), "seriesStepCapVoltage");
  }

  // Overdamped: alpha > omega0
  const diff = alpha - omega0;
  const sum = alpha + omega0;
  const prod = diff * sum;
  const beta =
    prod > 0 && Number.isFinite(prod) ? Math.sqrt(prod) : Math.sqrt(diff) * Math.sqrt(sum);

  const bt = beta * tSec;
  if (bt <= 1) {
    const sinhTerm = bt < 1e-4 ? alpha * tSec * sinhc(bt) : (alpha / beta) * Math.sinh(bt);
    const envelope = Math.exp(-alpha * tSec) * (Math.cosh(bt) + sinhTerm);
    return finiteResult(vStep * (1 - envelope), "seriesStepCapVoltage");
  }

  // Large beta*t: use strictly non-positive exponents s1 = -(alpha - beta), s2 = -(alpha + beta)
  // with rationalization |s1| = omega0^2 / (alpha + beta) to avoid cancellation and overflow.
  const alphaPlusBeta = alpha + beta;
  const absS1 = (omega0 / alphaPlusBeta) * omega0;
  const s1 = -absS1;
  const s2 = -alphaPlusBeta;

  if (absS1 * tSec > 0.5) {
    const envelope =
      (alphaPlusBeta * Math.exp(s1 * tSec) - absS1 * Math.exp(s2 * tSec)) / (2 * beta);
    return finiteResult(vStep * (1 - envelope), "seriesStepCapVoltage");
  }

  const normalized =
    (-alphaPlusBeta * Math.expm1(s1 * tSec) + absS1 * Math.expm1(s2 * tSec)) / (2 * beta);
  return finiteResult(vStep * normalized, "seriesStepCapVoltage");
}

/**
 * 4th-order Runge-Kutta (RK4) integrator for a zero-state series RLC step
 * response:
 *   `dvC/dt = iL / C`
 *   `diL/dt = (vStep - vC - R * iL) / L`
 * starting from `(t = 0, vC = 0, iL = 0)`.
 *
 * Returns `steps + 1` samples from `t = 0` through `t = steps * dtSec`.
 */
export function simulateSeriesRlcRk4(
  vStep: number,
  rOhms: number,
  inductanceH: number,
  capacitanceF: number,
  dtSec: number,
  steps: number,
): RlcSample[] {
  assertFinite(vStep, "vStep");
  assertNonNegative(rOhms, "rOhms");
  assertPositive(inductanceH, "inductanceH");
  assertPositive(capacitanceF, "capacitanceF");
  assertPositive(dtSec, "dtSec");
  assertFinite(steps, "steps");
  if (!Number.isInteger(steps) || steps < 1) {
    throw new Error("steps must be a positive integer.");
  }

  const samples: RlcSample[] = [{ t: 0, vC: 0, iL: 0 }];
  let vC = 0;
  let iL = 0;
  const halfDt = 0.5 * dtSec;
  const sixthDt = dtSec / 6;

  for (let step = 1; step <= steps; step++) {
    const k1v = iL / capacitanceF;
    const k1i = (vStep - vC - rOhms * iL) / inductanceH;

    const v2 = vC + halfDt * k1v;
    const i2 = iL + halfDt * k1i;
    const k2v = i2 / capacitanceF;
    const k2i = (vStep - v2 - rOhms * i2) / inductanceH;

    const v3 = vC + halfDt * k2v;
    const i3 = iL + halfDt * k2i;
    const k3v = i3 / capacitanceF;
    const k3i = (vStep - v3 - rOhms * i3) / inductanceH;

    const v4 = vC + dtSec * k3v;
    const i4 = iL + dtSec * k3i;
    const k4v = i4 / capacitanceF;
    const k4i = (vStep - v4 - rOhms * i4) / inductanceH;

    vC = normalizeZero(vC + sixthDt * (k1v + 2 * k2v + 2 * k3v + k4v));
    iL = normalizeZero(iL + sixthDt * (k1i + 2 * k2i + 2 * k3i + k4i));
    const t = normalizeZero(step * dtSec);

    assertFinite(t, "t");
    assertFinite(vC, "vC");
    assertFinite(iL, "iL");

    samples.push({ t, vC, iL });
  }

  return samples;
}
