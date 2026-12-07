/**
 * Steady-state AC circuit analysis helpers for Chapter 20:
 * complex phasor arithmetic, element impedances and admittances,
 * series/parallel RLC equivalents, AC voltage dividers, and series RLC solving.
 * All inputs and outputs are finite-checked, and `-0` outputs are normalized to `0`.
 */
import { complex, magnitude, type Complex } from "./complex";

/** Solution summary for a series R / RL / RC / RLC AC circuit driven by a sinusoidal source. */
export interface AcSeriesSolution {
  /** Total series impedance `Z` in ohms. */
  z: Complex;
  /** Impedance magnitude `|Z|` in ohms. */
  zMag: number;
  /** Impedance phase angle in degrees, in `(-180, 180]`. */
  zAngleDeg: number;
  /** Series current phasor `I = V_s / Z` in amperes (peak convention matching `vsPeak`). */
  current: Complex;
  /** Current peak magnitude `|I|` in amperes. */
  iMag: number;
  /** Current phase angle in degrees, in `(-180, 180]`. */
  iPhaseDeg: number;
  /** Resistor voltage magnitude `|I| * R` in volts. */
  vResMag: number;
  /** Capacitor voltage magnitude `|I| * |Z_C|` in volts (`0` when no capacitor is present). */
  vCapMag: number;
  /** Inductor voltage magnitude `|I| * |Z_L|` in volts (`0` when no inductor is present). */
  vIndMag: number;
}

function assertFinite(value: number, label: string): void {
  if (!Number.isFinite(value)) {
    throw new Error(`${label} must be a finite number.`);
  }
}

function normalizeZero(value: number): number {
  return value === 0 ? 0 : value;
}

function finiteNumber(value: number, label: string): number {
  assertFinite(value, label);
  return normalizeZero(value);
}

function assertComplexFinite(z: Complex, label: string): void {
  assertFinite(z.re, `${label}.re`);
  assertFinite(z.im, `${label}.im`);
}

function finiteComplex(re: number, im: number, context: string): Complex {
  assertFinite(re, `${context} real part`);
  assertFinite(im, `${context} imaginary part`);
  return complex(normalizeZero(re), normalizeZero(im));
}

/**
 * Adds two complex numbers: `a + b`.
 * Throws if either operand or the result contains a non-finite value.
 */
export function cAdd(a: Complex, b: Complex): Complex {
  assertComplexFinite(a, "a");
  assertComplexFinite(b, "b");
  return finiteComplex(a.re + b.re, a.im + b.im, "cAdd");
}

/**
 * Subtracts two complex numbers: `a - b`.
 * Throws if either operand or the result contains a non-finite value.
 */
export function cSub(a: Complex, b: Complex): Complex {
  assertComplexFinite(a, "a");
  assertComplexFinite(b, "b");
  return finiteComplex(a.re - b.re, a.im - b.im, "cSub");
}

/**
 * Multiplies two complex numbers: `(a.re + j a.im) * (b.re + j b.im)`.
 * Throws if either operand or the result contains a non-finite value.
 */
export function cMul(a: Complex, b: Complex): Complex {
  assertComplexFinite(a, "a");
  assertComplexFinite(b, "b");
  return finiteComplex(a.re * b.re - a.im * b.im, a.re * b.im + a.im * b.re, "cMul");
}

/**
 * Divides complex number `a` by `b` (`a / b`).
 * Throws if `|b|^2 === 0` or if any input or result component is non-finite.
 */
export function cDiv(a: Complex, b: Complex): Complex {
  assertComplexFinite(a, "a");
  assertComplexFinite(b, "b");
  if (b.re === 0 && b.im === 0) {
    throw new Error("Cannot divide by a zero complex number (|b|^2 === 0).");
  }

  let re: number;
  let im: number;
  if (Math.abs(b.re) >= Math.abs(b.im)) {
    const ratio = b.im / b.re;
    const denom = b.re + b.im * ratio;
    if (denom === 0) {
      throw new Error("Cannot divide by a zero complex number (|b|^2 === 0).");
    }
    re = (a.re + a.im * ratio) / denom;
    im = (a.im - a.re * ratio) / denom;
  } else {
    const ratio = b.re / b.im;
    const denom = b.im + b.re * ratio;
    if (denom === 0) {
      throw new Error("Cannot divide by a zero complex number (|b|^2 === 0).");
    }
    re = (a.re * ratio + a.im) / denom;
    im = (a.im * ratio - a.re) / denom;
  }

  return finiteComplex(re, im, "cDiv");
}

/**
 * Computes the parallel combination of two complex impedances: `(a * b) / (a + b)`.
 * Throws if `a + b === 0` or if any input or intermediate/final value is non-finite.
 */
export function cParallel(a: Complex, b: Complex): Complex {
  assertComplexFinite(a, "a");
  assertComplexFinite(b, "b");
  return cDiv(cMul(a, b), cAdd(a, b));
}

/**
 * Computes the complex impedance of an ideal inductor at angular frequency `omega` (rad/s):
 * `Z_L = 0 + j(omega * inductanceH)`.
 * Throws if `omega < 0`, `inductanceH < 0`, or any input or result is non-finite.
 */
export function inductorImpedance(omega: number, inductanceH: number): Complex {
  assertFinite(omega, "omega");
  assertFinite(inductanceH, "inductanceH");
  if (omega < 0) {
    throw new Error("omega must be non-negative.");
  }
  if (inductanceH < 0) {
    throw new Error("inductanceH must be non-negative.");
  }
  return finiteComplex(0, omega * inductanceH, "inductorImpedance");
}

/**
 * Computes the complex impedance of an ideal capacitor at angular frequency `omega` (rad/s):
 * `Z_C = 0 - j / (omega * capacitanceF)`.
 * Throws if `omega <= 0`, `capacitanceF <= 0`, or any input or result is non-finite.
 */
export function capacitorImpedance(omega: number, capacitanceF: number): Complex {
  assertFinite(omega, "omega");
  assertFinite(capacitanceF, "capacitanceF");
  if (omega <= 0) {
    throw new Error("omega must be positive.");
  }
  if (capacitanceF <= 0) {
    throw new Error("capacitanceF must be positive.");
  }
  const reactanceDenom = omega * capacitanceF;
  assertFinite(reactanceDenom, "omega * capacitanceF");
  return finiteComplex(0, -1 / reactanceDenom, "capacitorImpedance");
}

/**
 * Computes the total impedance of a series R / RL / RC / RLC network at angular frequency `omega` (rad/s):
 * `Z = R + jωL - j/(ωC)`, omitting any reactive part whose parameter is `undefined`.
 * Throws if `rOhms < 0`, `omega < 0`, `inductanceH < 0`, or `capacitanceF` is given with `omega <= 0` or `capacitanceF <= 0`.
 */
export function seriesRlcImpedance(
  rOhms: number,
  omega: number,
  inductanceH?: number,
  capacitanceF?: number,
): Complex {
  assertFinite(rOhms, "rOhms");
  assertFinite(omega, "omega");
  if (rOhms < 0) {
    throw new Error("rOhms must be non-negative.");
  }
  if (omega < 0) {
    throw new Error("omega must be non-negative.");
  }

  let z = finiteComplex(rOhms, 0, "seriesRlcImpedance resistor");
  if (inductanceH !== undefined) {
    z = cAdd(z, inductorImpedance(omega, inductanceH));
  }
  if (capacitanceF !== undefined) {
    z = cAdd(z, capacitorImpedance(omega, capacitanceF));
  }
  return z;
}

/**
 * Computes the total admittance of a parallel R / RL / RC / RLC network at angular frequency `omega` (rad/s):
 * `Y = 1/R + 1/(jωL) + jωC`, omitting any reactive part whose parameter is `undefined`.
 * Throws if `rOhms <= 0`, `omega < 0`, `inductanceH` is given with `omega <= 0` or `inductanceH <= 0`,
 * or `capacitanceF` is given with `capacitanceF < 0`.
 */
export function parallelRlcAdmittance(
  rOhms: number,
  omega: number,
  inductanceH?: number,
  capacitanceF?: number,
): Complex {
  assertFinite(rOhms, "rOhms");
  assertFinite(omega, "omega");
  if (rOhms <= 0) {
    throw new Error("rOhms must be positive.");
  }
  if (omega < 0) {
    throw new Error("omega must be non-negative.");
  }

  const conductance = finiteNumber(1 / rOhms, "parallelRlcAdmittance conductance");
  let susceptance = 0;

  if (inductanceH !== undefined) {
    assertFinite(inductanceH, "inductanceH");
    if (omega <= 0) {
      throw new Error("omega must be positive when inductanceH is provided.");
    }
    if (inductanceH <= 0) {
      throw new Error("inductanceH must be positive.");
    }
    const omegaL = omega * inductanceH;
    assertFinite(omegaL, "omega * inductanceH");
    const inductiveSusceptance = finiteNumber(-1 / omegaL, "parallelRlcAdmittance inductive susceptance");
    susceptance = finiteNumber(susceptance + inductiveSusceptance, "parallelRlcAdmittance susceptance");
  }

  if (capacitanceF !== undefined) {
    assertFinite(capacitanceF, "capacitanceF");
    if (capacitanceF < 0) {
      throw new Error("capacitanceF must be non-negative.");
    }
    const capacitiveSusceptance = finiteNumber(omega * capacitanceF, "parallelRlcAdmittance capacitive susceptance");
    susceptance = finiteNumber(susceptance + capacitiveSusceptance, "parallelRlcAdmittance susceptance");
  }

  return finiteComplex(conductance, susceptance, "parallelRlcAdmittance");
}

/**
 * Returns the signed phase angle of complex number `z` in degrees:
 * `(Math.atan2(z.im, z.re) * 180) / Math.PI`, normalized so `-0` becomes `0`,
 * and returning `0` when `|z| < 1e-15`.
 */
export function signedAngleDeg(z: Complex): number {
  assertComplexFinite(z, "z");
  if (magnitude(z) < 1e-15) {
    return 0;
  }
  const deg = (Math.atan2(z.im, z.re) * 180) / Math.PI;
  return finiteNumber(deg, "signedAngleDeg");
}

/**
 * Computes the complex output voltage across `zBottom` in an AC voltage divider:
 * `V_out = vs * zBottom / (zTop + zBottom)`.
 * Throws if `zTop + zBottom === 0` or any operand or result component is non-finite.
 */
export function acVoltageDivider(vs: Complex, zTop: Complex, zBottom: Complex): Complex {
  assertComplexFinite(vs, "vs");
  assertComplexFinite(zTop, "zTop");
  assertComplexFinite(zBottom, "zBottom");
  return cDiv(cMul(vs, zBottom), cAdd(zTop, zBottom));
}

/**
 * Solves a series R / RL / RC / RLC AC circuit driven by a sinusoidal source
 * of peak amplitude `vsPeak` and phase `vsPhaseDeg` (degrees) at frequency `freqHz` (Hz).
 * Returns total impedance `z`, polar impedance (`zMag`, `zAngleDeg`), current phasor `current`,
 * polar current (`iMag`, `iPhaseDeg`), and element voltage magnitudes (`vResMag`, `vCapMag`, `vIndMag`).
 */
export function solveAcSeries(
  vsPeak: number,
  vsPhaseDeg: number,
  rOhms: number,
  freqHz: number,
  inductanceH?: number,
  capacitanceF?: number,
): AcSeriesSolution {
  assertFinite(vsPeak, "vsPeak");
  assertFinite(vsPhaseDeg, "vsPhaseDeg");
  assertFinite(rOhms, "rOhms");
  assertFinite(freqHz, "freqHz");

  const omega = finiteNumber(2 * Math.PI * freqHz, "omega");
  const z = seriesRlcImpedance(rOhms, omega, inductanceH, capacitanceF);
  const zMag = finiteNumber(magnitude(z), "zMag");
  const zAngleDeg = signedAngleDeg(z);

  const phaseRad = finiteNumber((vsPhaseDeg * Math.PI) / 180, "vsPhaseRad");
  const vs = finiteComplex(vsPeak * Math.cos(phaseRad), vsPeak * Math.sin(phaseRad), "vs");

  const current = cDiv(vs, z);
  const iMag = finiteNumber(magnitude(current), "iMag");
  const iPhaseDeg = signedAngleDeg(current);

  const vRes = cMul(current, finiteComplex(rOhms, 0, "rOhms"));
  const vResMag = finiteNumber(magnitude(vRes), "vResMag");

  const vIndMag =
    inductanceH !== undefined
      ? finiteNumber(magnitude(cMul(current, inductorImpedance(omega, inductanceH))), "vIndMag")
      : 0;

  const vCapMag =
    capacitanceF !== undefined
      ? finiteNumber(magnitude(cMul(current, capacitorImpedance(omega, capacitanceF))), "vCapMag")
      : 0;

  return {
    z,
    zMag,
    zAngleDeg,
    current,
    iMag,
    iPhaseDeg,
    vResMag,
    vCapMag,
    vIndMag,
  };
}
