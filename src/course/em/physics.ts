/**
 * Electricity and magnetism at the level the field chapters actually use.
 * Point-charge formulas use k = 9.00×10⁹. The wire and solenoid formulas use
 * μ₀ = 4π×10⁻⁷, so μ₀/(2π) is exactly 2×10⁻⁷.
 */

export const K = 9e9;
export const MU0 = 4 * Math.PI * 1e-7;
export const EPS0 = 8.85e-12;
/** μ₀ / (2π), the long-wire constant. */
export const WIRE_K = 2e-7;

export interface PointCharge {
  x: number;
  y: number;
  /** Coulombs, signed. */
  q: number;
}

export function coulombMagnitude(q1: number, q2: number, r: number): number {
  return (K * Math.abs(q1 * q2)) / (r * r);
}

/** Signed field of a point charge along the line away from a positive charge. */
export function pointField(q: number, r: number): number {
  return (K * q) / (r * r);
}

export function pointPotential(q: number, r: number): number {
  return (K * q) / r;
}

export function fieldAt(charges: readonly PointCharge[], x: number, y: number): { x: number; y: number } {
  let ex = 0;
  let ey = 0;
  for (const charge of charges) {
    const dx = x - charge.x;
    const dy = y - charge.y;
    const r2 = dx * dx + dy * dy;
    if (r2 < 1e-8) continue;
    const r = Math.sqrt(r2);
    const mag = (K * charge.q) / r2;
    ex += (mag * dx) / r;
    ey += (mag * dy) / r;
  }
  return { x: ex, y: ey };
}

export function potentialAt(charges: readonly PointCharge[], x: number, y: number): number {
  let v = 0;
  for (const charge of charges) {
    const r = Math.hypot(x - charge.x, y - charge.y);
    if (r < 1e-6) continue;
    v += (K * charge.q) / r;
  }
  return v;
}

export function uniformField(volts: number, separation: number): number {
  return volts / separation;
}

export function plateCapacitance(area: number, separation: number, eps = EPS0): number {
  return (eps * area) / separation;
}

export function capacitorCharge(capacitance: number, volts: number): number {
  return capacitance * volts;
}

export function capacitorEnergy(capacitance: number, volts: number): number {
  return 0.5 * capacitance * volts * volts;
}

export function lorentz(q: number, speed: number, B: number, thetaRad: number): number {
  return Math.abs(q) * speed * B * Math.abs(Math.sin(thetaRad));
}

export function wireForce(current: number, length: number, B: number, thetaRad: number): number {
  return Math.abs(current) * length * B * Math.abs(Math.sin(thetaRad));
}

export function longWireField(current: number, r: number): number {
  return (MU0 * Math.abs(current)) / (2 * Math.PI * r);
}

export function solenoidField(turnsPerMeter: number, current: number): number {
  return MU0 * turnsPerMeter * current;
}

export function solenoidInductance(turnsPerMeter: number, area: number, length: number): number {
  return MU0 * turnsPerMeter * turnsPerMeter * area * length;
}

/** θ is the angle between the field and the loop's normal. */
export function flux(B: number, area: number, thetaRad: number): number {
  return B * area * Math.cos(thetaRad);
}

export function fluxLinkage(turns: number, B: number, area: number, thetaRad: number): number {
  return turns * flux(B, area, thetaRad);
}

export function averageEmf(turns: number, deltaFlux: number, dt: number): number {
  return (turns * deltaFlux) / dt;
}

export function slidingBarEmf(B: number, length: number, speed: number): number {
  return B * length * speed;
}

export function generatorPeak(turns: number, B: number, area: number, frequency: number): number {
  return turns * B * area * 2 * Math.PI * frequency;
}

/** Instantaneous emf of a coil that faces the field at θ = 0. Peak at the edge-on angle. */
export function generatorEmf(turns: number, B: number, area: number, frequency: number, thetaRad: number): number {
  return generatorPeak(turns, B, area, frequency) * Math.sin(thetaRad);
}

export function transformerVoltage(primaryVolts: number, primaryTurns: number, secondaryTurns: number): number {
  return (primaryVolts * secondaryTurns) / primaryTurns;
}

export function cm2ToM2(cm2: number): number {
  return cm2 * 1e-4;
}

export function deg(theta: number): number {
  return (theta * Math.PI) / 180;
}
