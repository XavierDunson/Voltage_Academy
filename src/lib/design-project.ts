/**
 * Engineering design helpers for Chapter 24 (Model It: A Design Mini-Project):
 * DC power budgeting, E12 LED current-limiting resistor sizing with thermal
 * derating, RC time-constant sizing with tolerance bounds, worst-case
 * resistive divider bounds, and sensor-to-ADC interface design.
 */

export const E12_OHMS = [
  10, 12, 15, 18, 22, 27, 33, 39, 47, 56, 68, 82, 100, 120, 150, 180, 220, 270,
  330, 390, 470, 560, 680, 820, 1000, 1200, 1500, 1800, 2200, 2700, 3300, 3900,
  4700, 5600, 6800, 8200, 10000,
] as const;

const STANDARD_WATTAGE_RATINGS_W = [0.125, 0.25, 0.5, 1, 2, 5] as const;
const EPS = 1e-12;

export interface PowerBudgetCheckResult {
  totalCurrentA: number;
  totalPowerW: number;
  allowableW: number;
  marginW: number;
  withinBudget: boolean;
}

export interface LedResistorDesignResult {
  exactOhm: number;
  chosenOhm: number;
  actualCurrentA: number;
  resistorPowerW: number;
  minWattageRatingW: number;
}

export interface RcSizingResult {
  cExactF: number;
  cWorstMinF: number;
  cWorstMaxF: number;
  fCutoffHz: number;
  worstCaseFcHz: number;
}

export interface DividerBoundsResult {
  vNominalV: number;
  vMinV: number;
  vMaxV: number;
  maxCurrentA: number;
}

export interface SensorInterfaceResult {
  rBotMaxOhm: number;
  vNominalOutV: number;
  vWorstMaxV: number;
  tauS: number;
  fcHz: number;
}

function normalizeZero(value: number): number {
  return value === 0 ? 0 : value;
}

function assertFinite(value: number, label: string): number {
  if (!Number.isFinite(value)) {
    throw new Error(`${label} must be a finite number.`);
  }
  return normalizeZero(value);
}

function assertPositiveFinite(value: number, label: string): number {
  if (!Number.isFinite(value) || value <= 0) {
    throw new Error(`${label} must be a positive finite number.`);
  }
  return value;
}

function assertNonNegativeFinite(value: number, label: string): number {
  if (!Number.isFinite(value) || value < 0) {
    throw new Error(`${label} must be a non-negative finite number.`);
  }
  return normalizeZero(value);
}

function assertToleranceFraction(tolFraction: number, label = "tolFraction"): number {
  if (!Number.isFinite(tolFraction) || tolFraction < 0 || tolFraction >= 1) {
    throw new Error(`${label} must be a finite fraction in [0, 1).`);
  }
  return normalizeZero(tolFraction);
}

/**
 * Checks whether the sum of milliamps loads on a positive DC rail fits within
 * the rail's derated power budget.
 */
export function powerBudgetCheck(
  railsV: number,
  loadsMa: number[],
  railMaxW: number,
  deratePct = 0,
): PowerBudgetCheckResult {
  const vRail = assertPositiveFinite(railsV, "railsV");
  const maxW = assertPositiveFinite(railMaxW, "railMaxW");
  const derate = assertNonNegativeFinite(deratePct, "deratePct");
  if (derate >= 100) {
    throw new Error("deratePct must be strictly less than 100.");
  }

  for (let i = 0; i < loadsMa.length; i++) {
    assertNonNegativeFinite(loadsMa[i]!, `loadsMa[${i}]`);
  }

  const totalCurrentA = assertFinite(
    loadsMa.reduce((a, b) => a + b, 0) / 1000,
    "totalCurrentA",
  );
  const totalPowerW = assertFinite(vRail * totalCurrentA, "totalPowerW");
  const allowableW = assertFinite(maxW * (1 - derate / 100), "allowableW");
  const marginW = assertFinite(allowableW - totalPowerW, "marginW");
  const withinBudget = marginW >= -EPS;

  return {
    totalCurrentA,
    totalPowerW,
    allowableW,
    marginW,
    withinBudget,
  };
}

/**
 * Selects a standard current-limiting resistor for an LED and recommends the
 * smallest standard power rating meeting a 2x thermal derating margin.
 */
export function ledResistorDesign(
  vsV: number,
  vfV: number,
  targetCurrentA: number,
  seriesOhm: readonly number[] = E12_OHMS,
): LedResistorDesignResult {
  const vs = assertPositiveFinite(vsV, "vsV");
  const vf = assertNonNegativeFinite(vfV, "vfV");
  if (vs <= vf) {
    throw new Error("vsV must be strictly greater than vfV.");
  }
  const iTarget = assertPositiveFinite(targetCurrentA, "targetCurrentA");
  if (seriesOhm.length === 0) {
    throw new Error("seriesOhm must contain at least one resistor value.");
  }

  const sortedSeries = [...seriesOhm].map((ohms, i) =>
    assertPositiveFinite(ohms, `seriesOhm[${i}]`),
  );
  sortedSeries.sort((a, b) => a - b);

  const vDrop = vs - vf;
  const exactOhm = assertPositiveFinite(vDrop / iTarget, "exactOhm");
  const chosenOhm =
    sortedSeries.find((r) => r >= exactOhm - EPS) ??
    sortedSeries[sortedSeries.length - 1]!;

  const actualCurrentA = assertPositiveFinite(vDrop / chosenOhm, "actualCurrentA");
  const resistorPowerW = assertPositiveFinite(
    actualCurrentA * actualCurrentA * chosenOhm,
    "resistorPowerW",
  );
  const requiredRatingW = 2 * resistorPowerW;
  const minWattageRatingW = STANDARD_WATTAGE_RATINGS_W.find(
    (rating) => rating >= requiredRatingW - EPS,
  );
  if (minWattageRatingW === undefined) {
    throw new Error(
      `Required 2x derated resistor rating (${requiredRatingW} W) exceeds maximum standard rating of 5 W.`,
    );
  }

  return {
    exactOhm,
    chosenOhm,
    actualCurrentA,
    resistorPowerW,
    minWattageRatingW,
  };
}

/**
 * Computes exact capacitance, tolerance corner bounds, nominal cutoff
 * frequency, and lowest worst-case cutoff frequency for a target RC time constant.
 */
export function rcSizingForTimeConstant(
  targetTauS: number,
  rOhm: number,
  tolFraction = 0,
): RcSizingResult {
  const tau = assertPositiveFinite(targetTauS, "targetTauS");
  const r = assertPositiveFinite(rOhm, "rOhm");
  const tol = assertToleranceFraction(tolFraction, "tolFraction");

  const cExactF = assertPositiveFinite(tau / r, "cExactF");
  const cWorstMinF = assertPositiveFinite(cExactF * (1 - tol), "cWorstMinF");
  const cWorstMaxF = assertPositiveFinite(cExactF * (1 + tol), "cWorstMaxF");
  const fCutoffHz = assertPositiveFinite(1 / (2 * Math.PI * r * cExactF), "fCutoffHz");
  const worstCaseFcHz = assertPositiveFinite(
    1 / (2 * Math.PI * (r * (1 + tol)) * cWorstMaxF),
    "worstCaseFcHz",
  );

  return {
    cExactF,
    cWorstMinF,
    cWorstMaxF,
    fCutoffHz,
    worstCaseFcHz,
  };
}

/**
 * Computes nominal, worst-case minimum, and worst-case maximum output voltage
 * plus worst-case divider supply current under resistor tolerance bounds.
 */
export function worstCaseDividerBounds(
  vsV: number,
  rTopOhm: number,
  rBotOhm: number,
  tolFraction: number,
): DividerBoundsResult {
  const vs = assertNonNegativeFinite(vsV, "vsV");
  const rTop = assertPositiveFinite(rTopOhm, "rTopOhm");
  const rBot = assertPositiveFinite(rBotOhm, "rBotOhm");
  const tol = assertToleranceFraction(tolFraction, "tolFraction");

  const rTopLow = rTop * (1 - tol);
  const rTopHigh = rTop * (1 + tol);
  const rBotLow = rBot * (1 - tol);
  const rBotHigh = rBot * (1 + tol);

  const vNominalV = assertFinite((vs * rBot) / (rTop + rBot), "vNominalV");
  const vMinV = assertFinite((vs * rBotLow) / (rTopHigh + rBotLow), "vMinV");
  const vMaxV = assertFinite((vs * rBotHigh) / (rTopLow + rBotHigh), "vMaxV");
  const maxCurrentA = assertFinite(vs / ((rTop + rBot) * (1 - tol)), "maxCurrentA");

  return {
    vNominalV,
    vMinV,
    vMaxV,
    maxCurrentA,
  };
}

/**
 * Solves the maximum lower divider resistor `rBotMaxOhm` so that even at the
 * worst-case high tolerance corner (`rTop*(1-tol)` and `rBot*(1+tol)`), a
 * sensor at `vSensorMaxV` stays at or below `vAdcMaxV`, and computes the
 * resulting RC anti-aliasing filter time constant and cutoff frequency.
 */
export function sensorInterfaceDesign(
  vSensorMaxV: number,
  vAdcMaxV: number,
  rTopOhm: number,
  cFilterF: number,
  tolFraction: number,
): SensorInterfaceResult {
  const vSensorMax = assertPositiveFinite(vSensorMaxV, "vSensorMaxV");
  const vAdcMax = assertPositiveFinite(vAdcMaxV, "vAdcMaxV");
  if (vAdcMax >= vSensorMax) {
    throw new Error("vAdcMaxV must be strictly less than vSensorMaxV.");
  }
  const rTop = assertPositiveFinite(rTopOhm, "rTopOhm");
  const cFilter = assertPositiveFinite(cFilterF, "cFilterF");
  const tol = assertToleranceFraction(tolFraction, "tolFraction");

  const k = vAdcMax / vSensorMax;
  const rBotMaxOhm = assertPositiveFinite(
    (k / (1 - k)) * rTop * ((1 - tol) / (1 + tol)),
    "rBotMaxOhm",
  );

  const bounds = worstCaseDividerBounds(vSensorMax, rTop, rBotMaxOhm, tol);
  const vNominalOutV = bounds.vNominalV;
  const vWorstMaxV = bounds.vMaxV;

  const rTh = assertPositiveFinite((rTop * rBotMaxOhm) / (rTop + rBotMaxOhm), "rTh");
  const tauS = assertPositiveFinite(rTh * cFilter, "tauS");
  const fcHz = assertPositiveFinite(1 / (2 * Math.PI * tauS), "fcHz");

  return {
    rBotMaxOhm,
    vNominalOutV,
    vWorstMaxV,
    tauS,
    fcHz,
  };
}
