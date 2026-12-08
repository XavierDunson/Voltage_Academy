/**
 * Small-signal BJT and MOSFET amplifier solvers for Chapter 29:
 * parallel resistance reduction, hybrid-pi BJT parameters, square-law MOSFET
 * small-signal parameters, common-emitter / common-source stage gain and
 * port resistances, and loaded two-stage cascade gain.
 */

/** Thermal voltage `V_T = kT/q` at 300 K in volts. */
export const VT_SS_300K = 0.02585;

/** Hybrid-pi small-signal parameters for a BJT biased in forward-active mode. */
export interface BjtHybridPiParams {
  /** Transconductance `g_m = I_C / V_T` in siemens (A/V). */
  gmS: number;
  /** Base-emitter small-signal input resistance `r_pi = beta / g_m` in ohms. */
  rPiOhm: number;
  /** Collector-emitter output resistance `r_o = V_A / I_C` in ohms (`Infinity` when `V_A = Infinity`). */
  roOhm: number;
}

/** Small-signal parameters for a MOSFET biased in saturation. */
export interface MosfetSmallSignalParams {
  /** Transconductance `g_m = 2 I_D / V_OV` in siemens (A/V). */
  gmS: number;
  /** Drain-source output resistance `r_o = 1 / (lambda * I_D)` in ohms (`Infinity` when `lambda = 0`). */
  roOhm: number;
}

/** Small-signal terminal resistances and voltage gains for a single amplifier stage. */
export interface AmplifierStageResult {
  /** Input resistance seen by the signal source in ohms (`Infinity` for an isolated gate). */
  rInOhm: number;
  /** Output resistance looking back into the amplifier output port in ohms. */
  rOutOhm: number;
  /** Unloaded (open-circuit) voltage gain `v_out / v_in` with `R_L -> Infinity`. */
  avUnloaded: number;
  /** Loaded voltage gain `v_out / v_in` with `R_L` attached. */
  avLoaded: number;
  /** Overall voltage gain `v_out / v_sig` including the input source-resistance divider. */
  avOverall: number;
}

/** Two-port small-signal specification of one voltage-amplifier stage in a cascade. */
export interface CascadeStageSpec {
  /** Stage input resistance in ohms (`> 0`, may be `Infinity`). */
  rInOhm: number;
  /** Stage output resistance in ohms (`>= 0`, finite). */
  rOutOhm: number;
  /** Stage unloaded (open-circuit) voltage gain `A_vo`. */
  avOpen: number;
}

/** Per-interface loading factors and overall gain for a two-stage amplifier cascade. */
export interface TwoStageCascadeResult {
  /** Input attenuation `R_in1 / (R_sig + R_in1)` (`1` when `R_in1 = Infinity`). */
  inputDivider: number;
  /** Interstage attenuation `R_in2 / (R_out1 + R_in2)` (`1` when `R_in2 = Infinity`). */
  interstageLoading: number;
  /** Output attenuation `R_L / (R_out2 + R_L)` (`1` when `R_L = Infinity`). */
  outputLoading: number;
  /** Total voltage gain `v_out / v_sig`. */
  totalGain: number;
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

function assertPositiveAllowInfinity(value: number, label: string): number {
  if (Number.isNaN(value) || value <= 0) {
    throw new Error(`${label} must be positive (or Infinity).`);
  }
  return value;
}

/**
 * Parallel combination of one or more positive resistances (allowing `Infinity` for open branches).
 *
 * Throws if no values are provided or if any value is `NaN` or `<= 0`.
 */
export function parallelOhms(...values: number[]): number {
  if (values.length === 0) {
    throw new Error("parallelOhms requires at least one resistance value.");
  }

  let hasFinite = false;
  for (let i = 0; i < values.length; i++) {
    const r = values[i]!;
    assertPositiveAllowInfinity(r, `values[${i}]`);
    if (r !== Number.POSITIVE_INFINITY) {
      hasFinite = true;
    }
  }

  if (!hasFinite) {
    return Number.POSITIVE_INFINITY;
  }

  const gTotal = values.reduce(
    (g, r) => (r === Number.POSITIVE_INFINITY ? g : g + 1 / r),
    0,
  );
  const result = 1 / gTotal;
  if (!Number.isFinite(result) || result <= 0) {
    throw new Error("parallelOhms produced a non-finite or non-positive resistance.");
  }
  return result;
}

/**
 * Computes hybrid-pi BJT small-signal parameters (`gmS`, `rPiOhm`, `roOhm`) from
 * quiescent collector current `icA`, current gain `beta`, Early voltage `vaV`,
 * and thermal voltage `vtV`.
 */
export function bjtHybridPiParams(
  icA: number,
  beta: number,
  vaV = Number.POSITIVE_INFINITY,
  vtV = VT_SS_300K,
): BjtHybridPiParams {
  assertPositiveFinite(icA, "icA");
  assertPositiveFinite(beta, "beta");
  assertPositiveAllowInfinity(vaV, "vaV");
  assertPositiveFinite(vtV, "vtV");

  const gmS = assertPositiveFinite(icA / vtV, "gmS");
  const rPiOhm = assertPositiveFinite(beta / gmS, "rPiOhm");
  const roOhm = Number.isFinite(vaV)
    ? assertPositiveFinite(vaV / icA, "roOhm")
    : Number.POSITIVE_INFINITY;

  return { gmS, rPiOhm, roOhm };
}

/**
 * Computes MOSFET saturation small-signal parameters (`gmS`, `roOhm`) from
 * quiescent drain current `idA`, overdrive voltage `vovV = V_GS - V_th`,
 * and channel-length modulation parameter `lambdaPerV`.
 */
export function mosfetSmallSignalParams(
  idA: number,
  vovV: number,
  lambdaPerV = 0,
): MosfetSmallSignalParams {
  assertPositiveFinite(idA, "idA");
  assertPositiveFinite(vovV, "vovV");
  const lambda = assertNonNegativeFinite(lambdaPerV, "lambdaPerV");

  const gmS = assertPositiveFinite((2 * idA) / vovV, "gmS");
  let roOhm = Number.POSITIVE_INFINITY;
  if (lambda > 0) {
    const lambdaId = assertPositiveFinite(lambda * idA, "lambdaPerV * idA");
    roOhm = assertPositiveFinite(1 / lambdaId, "roOhm");
  }

  return { gmS, roOhm };
}

/**
 * Computes small-signal input resistance, output resistance, and unloaded/loaded/overall
 * voltage gains for a common-emitter (bypassed-emitter) BJT amplifier stage.
 */
export function ceAmplifierStage(
  gmS: number,
  rPiOhm: number,
  roOhm: number,
  rBiasOhm: number,
  rcOhm: number,
  rLoadOhm: number,
  rSigOhm = 0,
): AmplifierStageResult {
  assertPositiveFinite(gmS, "gmS");
  assertPositiveFinite(rPiOhm, "rPiOhm");
  assertPositiveAllowInfinity(roOhm, "roOhm");
  assertPositiveAllowInfinity(rBiasOhm, "rBiasOhm");
  assertPositiveFinite(rcOhm, "rcOhm");
  assertPositiveAllowInfinity(rLoadOhm, "rLoadOhm");
  const rSig = assertNonNegativeFinite(rSigOhm, "rSigOhm");

  const rInOhm = parallelOhms(rBiasOhm, rPiOhm);
  const rOutOhm = parallelOhms(rcOhm, roOhm);
  const avUnloaded = assertFinite(-gmS * rOutOhm, "avUnloaded");
  const avLoaded = assertFinite(-gmS * parallelOhms(rOutOhm, rLoadOhm), "avLoaded");
  const avOverall = assertFinite((rInOhm / (rSig + rInOhm)) * avLoaded, "avOverall");

  return { rInOhm, rOutOhm, avUnloaded, avLoaded, avOverall };
}

/**
 * Computes small-signal input resistance, output resistance, and unloaded/loaded/overall
 * voltage gains for a common-source (bypassed-source) MOSFET amplifier stage.
 */
export function csAmplifierStage(
  gmS: number,
  roOhm: number,
  rGateOhm: number,
  rdOhm: number,
  rLoadOhm: number,
  rSigOhm = 0,
): AmplifierStageResult {
  assertPositiveFinite(gmS, "gmS");
  assertPositiveAllowInfinity(roOhm, "roOhm");
  assertPositiveAllowInfinity(rGateOhm, "rGateOhm");
  assertPositiveFinite(rdOhm, "rdOhm");
  assertPositiveAllowInfinity(rLoadOhm, "rLoadOhm");
  const rSig = assertNonNegativeFinite(rSigOhm, "rSigOhm");

  const rInOhm = rGateOhm;
  const rOutOhm = parallelOhms(rdOhm, roOhm);
  const avUnloaded = assertFinite(-gmS * rOutOhm, "avUnloaded");
  const avLoaded = assertFinite(-gmS * parallelOhms(rOutOhm, rLoadOhm), "avLoaded");
  const avOverall = assertFinite(
    Number.isFinite(rInOhm) ? (rInOhm / (rSig + rInOhm)) * avLoaded : avLoaded,
    "avOverall",
  );

  return { rInOhm, rOutOhm, avUnloaded, avLoaded, avOverall };
}

/**
 * Computes input, interstage, and output loading dividers plus total voltage gain
 * for two cascaded voltage-amplifier stages driven by `rSigOhm` and loaded by `rLoadOhm`.
 */
export function twoStageCascadeGain(
  rSigOhm: number,
  s1: CascadeStageSpec,
  s2: CascadeStageSpec,
  rLoadOhm: number,
): TwoStageCascadeResult {
  const rSig = assertNonNegativeFinite(rSigOhm, "rSigOhm");
  assertPositiveAllowInfinity(s1.rInOhm, "s1.rInOhm");
  const s1Out = assertNonNegativeFinite(s1.rOutOhm, "s1.rOutOhm");
  const s1Av = assertFinite(s1.avOpen, "s1.avOpen");
  assertPositiveAllowInfinity(s2.rInOhm, "s2.rInOhm");
  const s2Out = assertNonNegativeFinite(s2.rOutOhm, "s2.rOutOhm");
  const s2Av = assertFinite(s2.avOpen, "s2.avOpen");
  assertPositiveAllowInfinity(rLoadOhm, "rLoadOhm");

  const inputDivider = assertFinite(
    Number.isFinite(s1.rInOhm) ? s1.rInOhm / (rSig + s1.rInOhm) : 1,
    "inputDivider",
  );
  const interstageLoading = assertFinite(
    Number.isFinite(s2.rInOhm) ? s2.rInOhm / (s1Out + s2.rInOhm) : 1,
    "interstageLoading",
  );
  const outputLoading = assertFinite(
    Number.isFinite(rLoadOhm) ? rLoadOhm / (s2Out + rLoadOhm) : 1,
    "outputLoading",
  );
  const totalGain = assertFinite(
    inputDivider * s1Av * interstageLoading * s2Av * outputLoading,
    "totalGain",
  );

  return { inputDivider, interstageLoading, outputLoading, totalGain };
}
