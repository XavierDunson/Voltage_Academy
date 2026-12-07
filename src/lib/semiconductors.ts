/**
 * Semiconductor carrier statistics, drift conductivity/resistivity, doped bar
 * resistance, and abrupt pn-junction electrostatics solvers for Chapter 25.
 *
 * Concentrations are in cm^-3, lengths in cm (or um when suffixed `Um`),
 * areas in cm^2, mobilities in cm^2/(V*s), conductivity in S/cm, resistivity
 * in ohm*cm, permittivity in F/cm, electric field in V/cm, and voltages in V.
 */

export const Q_E = 1.602176634e-19;
export const VT_300K = 0.02585;
export const NI_SI_300K = 1.5e10;
export const MU_N_SI = 1350;
export const MU_P_SI = 480;
export const EPS_SI_F_PER_CM = 11.7 * 8.854187817e-14;

export interface MassActionMinorityResult {
  majorityCm3: number;
  minorityCm3: number;
  ratio: number;
}

export interface SiliconConductivityResult {
  conductivitySPerCm: number;
  resistivityOhmCm: number;
  nSharePct: number;
  pSharePct: number;
}

export interface DopedBarResistanceResult {
  resistanceOhm: number;
  conductanceS: number;
  currentA: number;
  eFieldVPerCm: number;
}

export interface JunctionDepletionResult {
  vbiV: number;
  totalBarrierV: number;
  wUm: number;
  xpUm: number;
  xnUm: number;
  peakFieldVPerCm: number;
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

/**
 * Computes majority/minority equilibrium carrier concentrations from the
 * mass-action law `n * p = n_i^2`, assuming complete ionization (`majority = dopant`).
 */
export function massActionMinority(
  dopantCm3: number,
  niCm3 = NI_SI_300K,
): MassActionMinorityResult {
  const majorityCm3 = assertPositiveFinite(dopantCm3, "dopantCm3");
  const ni = assertPositiveFinite(niCm3, "niCm3");

  const niSquared = ni * ni;
  const minorityCm3 = Number.isFinite(niSquared)
    ? niSquared / majorityCm3
    : (ni / majorityCm3) * ni;
  assertPositiveFinite(minorityCm3, "minorityCm3");

  const ratio = assertPositiveFinite(majorityCm3 / minorityCm3, "ratio");

  return {
    majorityCm3,
    minorityCm3,
    ratio,
  };
}

/**
 * Computes drift conductivity (`sigma = q * (mu_n * n + mu_p * p)`), resistivity
 * (`1 / sigma`), and percentage contributions from electrons and holes.
 */
export function siliconConductivity(
  nCm3: number,
  pCm3: number,
  muN = MU_N_SI,
  muP = MU_P_SI,
): SiliconConductivityResult {
  const n = assertPositiveFinite(nCm3, "nCm3");
  const p = assertPositiveFinite(pCm3, "pCm3");
  const electronMobility = assertPositiveFinite(muN, "muN");
  const holeMobility = assertPositiveFinite(muP, "muP");

  const sigmaN = assertFinite(Q_E * electronMobility * n, "sigmaN");
  const sigmaP = assertFinite(Q_E * holeMobility * p, "sigmaP");
  const conductivitySPerCm = assertPositiveFinite(sigmaN + sigmaP, "conductivitySPerCm");
  const resistivityOhmCm = assertPositiveFinite(1 / conductivitySPerCm, "resistivityOhmCm");
  const nSharePct = assertFinite((sigmaN / conductivitySPerCm) * 100, "nSharePct");
  const pSharePct = assertFinite((sigmaP / conductivitySPerCm) * 100, "pSharePct");

  return {
    conductivitySPerCm,
    resistivityOhmCm,
    nSharePct,
    pSharePct,
  };
}

/**
 * Computes DC resistance (`R = L / (sigma * A)`), conductance (`1 / R`),
 * drift current (`I = V / R`), and uniform electric field (`E = V / L`)
 * for a uniformly doped semiconductor bar.
 */
export function dopedBarResistance(
  conductivitySPerCm: number,
  lengthCm: number,
  areaCm2: number,
  appliedV = 1,
): DopedBarResistanceResult {
  const sigma = assertPositiveFinite(conductivitySPerCm, "conductivitySPerCm");
  const length = assertPositiveFinite(lengthCm, "lengthCm");
  const area = assertPositiveFinite(areaCm2, "areaCm2");
  const voltage = assertFinite(appliedV, "appliedV");

  const denom = sigma * area;
  const resistanceOhm =
    Number.isFinite(denom) && denom > 0 ? length / denom : length / sigma / area;
  assertPositiveFinite(resistanceOhm, "resistanceOhm");

  const conductanceS = assertPositiveFinite(1 / resistanceOhm, "conductanceS");
  const currentA = assertFinite(voltage / resistanceOhm, "currentA");
  const eFieldVPerCm = assertFinite(voltage / length, "eFieldVPerCm");

  return {
    resistanceOhm,
    conductanceS,
    currentA,
    eFieldVPerCm,
  };
}

/**
 * Computes the equilibrium built-in potential `V_bi = V_T * ln((N_A * N_D) / n_i^2)`
 * of an abrupt pn junction in volts.
 */
export function builtInPotentialV(
  naCm3: number,
  ndCm3: number,
  niCm3 = NI_SI_300K,
  vtV = VT_300K,
): number {
  const na = assertPositiveFinite(naCm3, "naCm3");
  const nd = assertPositiveFinite(ndCm3, "ndCm3");
  const ni = assertPositiveFinite(niCm3, "niCm3");
  const vt = assertPositiveFinite(vtV, "vtV");

  const productRatio = (na * nd) / (ni * ni);
  const logTerm =
    Number.isFinite(productRatio) && productRatio > 0
      ? Math.log(productRatio)
      : Math.log(na / ni) + Math.log(nd / ni);

  return assertFinite(vt * logTerm, "builtInPotentialV");
}

/**
 * Solves abrupt pn-junction depletion width `W`, p-side and n-side penetration
 * depths (`x_p`, `x_n`), total barrier `V_bi + V_R`, and peak electric field magnitude.
 */
export function junctionDepletionAndShare(
  naCm3: number,
  ndCm3: number,
  vrV = 0,
  niCm3 = NI_SI_300K,
  vtV = VT_300K,
): JunctionDepletionResult {
  const na = assertPositiveFinite(naCm3, "naCm3");
  const nd = assertPositiveFinite(ndCm3, "ndCm3");
  const vr = assertFinite(vrV, "vrV");
  const vbiV = builtInPotentialV(na, nd, niCm3, vtV);

  const totalBarrierV = assertFinite(vbiV + vr, "totalBarrierV");
  if (totalBarrierV <= 0) {
    throw new Error("totalBarrierV (vbiV + vrV) must be strictly positive.");
  }

  const wCm = Math.sqrt(
    ((2 * EPS_SI_F_PER_CM) / Q_E) * (1 / na + 1 / nd) * totalBarrierV,
  );
  assertPositiveFinite(wCm, "wCm");

  const wUm = assertPositiveFinite(wCm * 1e4, "wUm");

  const dopingSum = na + nd;
  let xpShare: number;
  let xnShare: number;
  if (Number.isFinite(dopingSum)) {
    xpShare = nd / dopingSum;
    xnShare = na / dopingSum;
  } else {
    const ratio = nd / na;
    xpShare = Number.isFinite(ratio) ? ratio / (1 + ratio) : 1;
    xnShare = 1 - xpShare;
  }

  const xpUm = assertFinite(wUm * xpShare, "xpUm");
  const xnUm = assertFinite(wUm * xnShare, "xnUm");
  const peakFieldVPerCm = assertPositiveFinite(
    (2 * totalBarrierV) / wCm,
    "peakFieldVPerCm",
  );

  return {
    vbiV,
    totalBarrierV,
    wUm,
    xpUm,
    xnUm,
    peakFieldVPerCm,
  };
}
