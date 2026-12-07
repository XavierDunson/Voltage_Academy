/**
 * Accumulation, exponentials, natural logarithms, and capacitor energy/charge
 * helpers for Chapter 17. All inputs and outputs are finite-checked.
 */

function assertFinite(value: number, name: string): void {
  if (!Number.isFinite(value)) {
    throw new Error(`${name} must be a finite number.`);
  }
}

function normalizeZero(value: number): number {
  return value === 0 ? 0 : value;
}

/** Exact signed area of one trapezoid step: 0.5 * (y1 + y2) * dt. */
export function trapezoidArea(y1: number, y2: number, dt: number): number {
  assertFinite(y1, "y1");
  assertFinite(y2, "y2");
  assertFinite(dt, "dt");
  const area = 0.5 * (y1 + y2) * dt;
  assertFinite(area, "trapezoidArea result");
  return normalizeZero(area);
}

/**
 * Exact signed integral under piecewise-linear `[t, y]` points.
 * Throws if fewer than 2 points are given or if `t` is not strictly increasing.
 */
export function piecewiseIntegral(points: readonly [number, number][]): number {
  if (points.length < 2) {
    throw new Error("piecewiseIntegral requires at least 2 points.");
  }
  const [t0, y0] = points[0]!;
  assertFinite(t0, "points[0][0]");
  assertFinite(y0, "points[0][1]");

  let total = 0;
  for (let i = 1; i < points.length; i++) {
    const [t1, y1] = points[i - 1]!;
    const [t2, y2] = points[i]!;
    assertFinite(t2, `points[${i}][0]`);
    assertFinite(y2, `points[${i}][1]`);
    const dt = t2 - t1;
    assertFinite(dt, "time step dt");
    if (!(dt > 0)) {
      throw new Error("piecewiseIntegral requires strictly increasing time coordinates.");
    }
    total += trapezoidArea(y1, y2, dt);
    assertFinite(total, "piecewiseIntegral running total");
  }
  return normalizeZero(total);
}

/**
 * Definite integral of `coeff * t^power` from `a` to `b`.
 * Supports `power === -1` via `coeff * ln|b/a|` when `[a, b]` does not reach or
 * cross 0; throws if `power <= -1` and the interval touches or crosses 0.
 */
export function powerIntegral(coeff: number, power: number, a: number, b: number): number {
  assertFinite(coeff, "coeff");
  assertFinite(power, "power");
  assertFinite(a, "a");
  assertFinite(b, "b");

  const spansZero = (a <= 0 && b >= 0) || (b <= 0 && a >= 0);

  if (power === -1) {
    if (spansZero) {
      throw new Error("powerIntegral with power === -1 cannot integrate across or up to 0.");
    }
    const ratio = b / a;
    const logTerm =
      Number.isFinite(ratio) && ratio !== 0
        ? Math.log(Math.abs(ratio))
        : Math.log(Math.abs(b)) - Math.log(Math.abs(a));
    const result = coeff * logTerm;
    assertFinite(result, "powerIntegral result");
    return normalizeZero(result);
  }

  if (power < -1 && spansZero) {
    throw new Error("powerIntegral with power <= -1 cannot integrate across or up to 0.");
  }

  const nextPower = power + 1;
  const fa = Math.pow(a, nextPower);
  const fb = Math.pow(b, nextPower);
  assertFinite(fa, "a^(power + 1)");
  assertFinite(fb, "b^(power + 1)");

  const result = (coeff / nextPower) * (fb - fa);
  assertFinite(result, "powerIntegral result");
  return normalizeZero(result);
}

/** Half-life `t_{1/2} = tau * ln(2)` for exponential decay with time constant `tau > 0`. */
export function halfLifeFromTau(tau: number): number {
  assertFinite(tau, "tau");
  if (tau <= 0) {
    throw new Error("tau must be greater than 0.");
  }
  const result = tau * Math.LN2;
  assertFinite(result, "halfLifeFromTau result");
  return result;
}

/**
 * Elapsed time `t = -tau * ln(fractionRemaining)` for an exponential decay
 * `e^(-t / tau)` to reach `fractionRemaining` in `(0, 1]`.
 */
export function timeToFraction(tau: number, fractionRemaining: number): number {
  assertFinite(tau, "tau");
  assertFinite(fractionRemaining, "fractionRemaining");
  if (tau <= 0) {
    throw new Error("tau must be greater than 0.");
  }
  if (fractionRemaining <= 0 || fractionRemaining > 1) {
    throw new Error("fractionRemaining must be in (0, 1].");
  }
  const result = -tau * Math.log(fractionRemaining);
  assertFinite(result, "timeToFraction result");
  return normalizeZero(result);
}

/**
 * Exact definite integral from `0` to `tEnd` of `peak * e^(-t / tau)`:
 * `peak * tau * (1 - e^(-tEnd / tau))`. Throws if `tau <= 0` or `tEnd < 0`.
 */
export function expPulseIntegral(peak: number, tau: number, tEnd: number): number {
  assertFinite(peak, "peak");
  assertFinite(tau, "tau");
  assertFinite(tEnd, "tEnd");
  if (tau <= 0) {
    throw new Error("tau must be greater than 0.");
  }
  if (tEnd < 0) {
    throw new Error("tEnd must be non-negative.");
  }
  const result = -peak * tau * Math.expm1(-tEnd / tau);
  assertFinite(result, "expPulseIntegral result");
  return normalizeZero(result);
}

/** Voltage change `ΔV = Q / C` across a capacitor of capacitance `capacitanceF > 0`. */
export function capacitorVoltageChange(chargeC: number, capacitanceF: number): number {
  assertFinite(chargeC, "chargeC");
  assertFinite(capacitanceF, "capacitanceF");
  if (capacitanceF <= 0) {
    throw new Error("capacitanceF must be greater than 0.");
  }
  const result = chargeC / capacitanceF;
  assertFinite(result, "capacitorVoltageChange result");
  return normalizeZero(result);
}

/** Energy `E = 0.5 * C * V^2` stored in a capacitor at voltage `volts`. */
export function capacitorStoredEnergy(capacitanceF: number, volts: number): number {
  assertFinite(capacitanceF, "capacitanceF");
  assertFinite(volts, "volts");
  if (capacitanceF < 0) {
    throw new Error("capacitanceF must be non-negative.");
  }
  const result = 0.5 * capacitanceF * volts * volts;
  assertFinite(result, "capacitorStoredEnergy result");
  return normalizeZero(result);
}

/**
 * Composite Simpson's rule numerical integral of `fn` over `[a, b]` using a
 * positive even number of `steps` (default 200).
 */
export function simpsonIntegral(fn: (t: number) => number, a: number, b: number, steps = 200): number {
  assertFinite(a, "a");
  assertFinite(b, "b");
  if (!Number.isInteger(steps) || steps < 2 || steps % 2 !== 0) {
    throw new Error("steps must be a positive even integer.");
  }

  const fa = fn(a);
  assertFinite(fa, "fn(a)");
  const fb = fn(b);
  assertFinite(fb, "fn(b)");

  if (a === b) return 0;

  const h = (b - a) / steps;
  let oddSum = 0;
  let evenSum = 0;

  for (let i = 1; i < steps; i++) {
    const t = a + i * h;
    const y = fn(t);
    assertFinite(y, `fn(${t})`);
    if (i % 2 === 1) {
      oddSum += y;
    } else {
      evenSum += y;
    }
  }

  const result = (h / 3) * (fa + fb + 4 * oddSum + 2 * evenSum);
  assertFinite(result, "simpsonIntegral result");
  return normalizeZero(result);
}
