/**
 * Calculus and rate-of-change helpers for Chapter 16 (Rates of Change):
 * secant slopes, power/sine/exponential derivatives, capacitor and inductor
 * rate laws, and a central-difference numerical check.
 */

function assertFinite(value: number, label: string): void {
  if (!Number.isFinite(value)) {
    throw new Error(`${label} must be a finite number.`);
  }
}

function finiteResult(value: number, context: string): number {
  if (!Number.isFinite(value)) {
    throw new Error(`${context} produced a non-finite result.`);
  }
  return value === 0 ? 0 : value;
}

/**
 * Average rate of change (secant slope) between `(t1, y1)` and `(t2, y2)`:
 * `(y2 - y1) / (t2 - t1)`. Throws if `t2 === t1` or any value is non-finite.
 */
export function secantSlope(y1: number, y2: number, t1: number, t2: number): number {
  assertFinite(y1, "y1");
  assertFinite(y2, "y2");
  assertFinite(t1, "t1");
  assertFinite(t2, "t2");
  if (t2 === t1) {
    throw new Error("t2 and t1 must be distinct to compute a secant slope.");
  }
  return finiteResult((y2 - y1) / (t2 - t1), "secantSlope");
}

/**
 * Power-rule derivative of `coeff * t^power` evaluated at `t`:
 * `coeff * power * (power === 1 ? 1 : t ** (power - 1))`, with `power === 0` returning `0`.
 */
export function powerDerivative(coeff: number, power: number, t: number): number {
  assertFinite(coeff, "coeff");
  assertFinite(power, "power");
  assertFinite(t, "t");
  if (power === 0) return 0;
  const factor = power === 1 ? 1 : t ** (power - 1);
  return finiteResult(coeff * power * factor, "powerDerivative");
}

/**
 * Time `t = -b / (2 * a)` where `d/dt (a * t^2 + b * t + c) = 0`.
 * Throws if `a === 0` or any input/result is non-finite.
 */
export function quadraticVertexTime(a: number, b: number): number {
  assertFinite(a, "a");
  assertFinite(b, "b");
  if (a === 0) {
    throw new Error("Quadratic coefficient a must be non-zero.");
  }
  const denom = 2 * a;
  const t = Number.isFinite(denom) ? -b / denom : -b / 2 / a;
  return finiteResult(t, "quadraticVertexTime");
}

/**
 * Derivative of `amp * sin(omega * t)` evaluated at `t`:
 * `amp * omega * Math.cos(omega * t)`.
 */
export function sineDerivativeAt(amp: number, omega: number, t: number): number {
  assertFinite(amp, "amp");
  assertFinite(omega, "omega");
  assertFinite(t, "t");
  return finiteResult(amp * omega * Math.cos(omega * t), "sineDerivativeAt");
}

/**
 * Derivative of `v0 * exp(-t / tau)` evaluated at `t`:
 * `-(v0 / tau) * Math.exp(-t / tau)`. Throws if `tau <= 0`.
 */
export function expDecayDerivativeAt(v0: number, tau: number, t: number): number {
  assertFinite(v0, "v0");
  assertFinite(tau, "tau");
  assertFinite(t, "t");
  if (tau <= 0) {
    throw new Error("Time constant tau must be positive.");
  }
  return finiteResult(-(v0 / tau) * Math.exp(-t / tau), "expDecayDerivativeAt");
}

/**
 * Capacitor current from voltage rate of change: `i = C * dv/dt`.
 */
export function capacitorCurrent(capacitanceF: number, dvDt: number): number {
  assertFinite(capacitanceF, "capacitanceF");
  assertFinite(dvDt, "dvDt");
  if (capacitanceF < 0) {
    throw new Error("Capacitance must be non-negative.");
  }
  return finiteResult(capacitanceF * dvDt, "capacitorCurrent");
}

/**
 * Inductor voltage from current rate of change: `v = L * di/dt`.
 */
export function inductorVoltage(inductanceH: number, diDt: number): number {
  assertFinite(inductanceH, "inductanceH");
  assertFinite(diDt, "diDt");
  if (inductanceH < 0) {
    throw new Error("Inductance must be non-negative.");
  }
  return finiteResult(inductanceH * diDt, "inductorVoltage");
}

/**
 * Peak inductor voltage for a sinusoidal current of peak amplitude `iPeakA`
 * at frequency `freqHz`: `V_peak = 2 * Math.PI * freqHz * inductanceH * iPeakA`.
 */
export function inductorPeakSineVoltage(inductanceH: number, iPeakA: number, freqHz: number): number {
  assertFinite(inductanceH, "inductanceH");
  assertFinite(iPeakA, "iPeakA");
  assertFinite(freqHz, "freqHz");
  if (inductanceH < 0) {
    throw new Error("Inductance must be non-negative.");
  }
  if (freqHz < 0) {
    throw new Error("Frequency must be non-negative.");
  }
  return finiteResult(2 * Math.PI * freqHz * inductanceH * iPeakA, "inductorPeakSineVoltage");
}

/**
 * Central-difference numerical derivative `(fn(t + h) - fn(t - h)) / (2 * h)`.
 * Throws if `t` or `h` is non-finite, `h <= 0`, or `fn` produces a non-finite value.
 */
export function numericalDerivative(fn: (t: number) => number, t: number, h = 1e-6): number {
  assertFinite(t, "t");
  assertFinite(h, "h");
  if (h <= 0) {
    throw new Error("Step size h must be positive.");
  }
  const tPlus = t + h;
  const tMinus = t - h;
  assertFinite(tPlus, "t + h");
  assertFinite(tMinus, "t - h");
  const yPlus = fn(tPlus);
  const yMinus = fn(tMinus);
  assertFinite(yPlus, "fn(t + h)");
  assertFinite(yMinus, "fn(t - h)");
  return finiteResult((yPlus - yMinus) / (2 * h), "numericalDerivative");
}
