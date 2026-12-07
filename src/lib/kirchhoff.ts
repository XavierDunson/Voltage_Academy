/**
 * One-unknown KCL/KVL and the divider rules that fall out of them.
 * Series and parallel equivalents stay in the network chapter; these helpers
 * are the conservation steps that chapter already uses.
 */

/** Current that must leave (positive) or enter (negative) to keep the node honest. */
export function kclRemainder(into: number[], out: number[]): number {
  const inn = into.reduce((sum, value) => sum + value, 0);
  const outn = out.reduce((sum, value) => sum + value, 0);
  return inn - outn;
}

/** Unknown drop when rises and the other drops are known. Walk in one direction. */
export function kvlUnknownDrop(rises: number[], knownDrops: number[]): number {
  const up = rises.reduce((sum, value) => sum + value, 0);
  const down = knownDrops.reduce((sum, value) => sum + value, 0);
  return up - down;
}

/** Voltage across `rBottom` when it is in series with `rTop` on `vin`. */
export function voltageDivider(vin: number, rTop: number, rBottom: number): number {
  return (vin * rBottom) / (rTop + rBottom);
}

/** Bottom resistor loaded by `rLoad` in parallel. Unloaded is the limit rLoad → ∞. */
export function loadedDivider(vin: number, rTop: number, rBottom: number, rLoad: number): number {
  const parallel = 1 / (1 / rBottom + 1 / rLoad);
  return voltageDivider(vin, rTop, parallel);
}

/**
 * Current through `rBranch` when it is in parallel with `rOther` and the pair
 * carries `total`. The other resistor is in the numerator: the easier branch
 * (smaller R) takes the larger share.
 */
export function currentDivider(total: number, rBranch: number, rOther: number): number {
  return (total * rOther) / (rBranch + rOther);
}

export function parallelResistance(resistances: readonly number[]): number {
  return 1 / resistances.reduce((sum, ohms) => sum + 1 / ohms, 0);
}

/** Node voltage after one series resistor feeds parallel branches. From KCL. */
export function nodeVoltage(sourceVolts: number, seriesOhms: number, branchOhms: readonly number[]): number {
  const conductance = branchOhms.reduce((sum, ohms) => sum + 1 / ohms, 0);
  return sourceVolts / (1 + seriesOhms * conductance);
}
