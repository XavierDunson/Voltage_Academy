import { evalMath } from "./expr";

/** Special unit-circle angles, from the tables in Xavier's unit_circle_polar math.rs. */
export interface SpecialAngle {
  radians: number;
  radLabel: string;
  deg: number;
  cos: string;
  sin: string;
  tan: string;
  cosValue: number;
  sinValue: number;
}

const S2 = Math.SQRT1_2;
const S3 = Math.sqrt(3) / 2;

export const SPECIAL_ANGLES: SpecialAngle[] = [
  { radians: 0, radLabel: "0", deg: 0, cos: "1", sin: "0", tan: "0", cosValue: 1, sinValue: 0 },
  { radians: Math.PI / 6, radLabel: "π/6", deg: 30, cos: "√3/2", sin: "1/2", tan: "√3/3", cosValue: S3, sinValue: 0.5 },
  { radians: Math.PI / 4, radLabel: "π/4", deg: 45, cos: "√2/2", sin: "√2/2", tan: "1", cosValue: S2, sinValue: S2 },
  { radians: Math.PI / 3, radLabel: "π/3", deg: 60, cos: "1/2", sin: "√3/2", tan: "√3", cosValue: 0.5, sinValue: S3 },
  { radians: Math.PI / 2, radLabel: "π/2", deg: 90, cos: "0", sin: "1", tan: "Undefined", cosValue: 0, sinValue: 1 },
  { radians: (2 * Math.PI) / 3, radLabel: "2π/3", deg: 120, cos: "−1/2", sin: "√3/2", tan: "−√3", cosValue: -0.5, sinValue: S3 },
  { radians: (3 * Math.PI) / 4, radLabel: "3π/4", deg: 135, cos: "−√2/2", sin: "√2/2", tan: "−1", cosValue: -S2, sinValue: S2 },
  { radians: (5 * Math.PI) / 6, radLabel: "5π/6", deg: 150, cos: "−√3/2", sin: "1/2", tan: "−√3/3", cosValue: -S3, sinValue: 0.5 },
  { radians: Math.PI, radLabel: "π", deg: 180, cos: "−1", sin: "0", tan: "0", cosValue: -1, sinValue: 0 },
  { radians: (7 * Math.PI) / 6, radLabel: "7π/6", deg: 210, cos: "−√3/2", sin: "−1/2", tan: "√3/3", cosValue: -S3, sinValue: -0.5 },
  { radians: (5 * Math.PI) / 4, radLabel: "5π/4", deg: 225, cos: "−√2/2", sin: "−√2/2", tan: "1", cosValue: -S2, sinValue: -S2 },
  { radians: (4 * Math.PI) / 3, radLabel: "4π/3", deg: 240, cos: "−1/2", sin: "−√3/2", tan: "√3", cosValue: -0.5, sinValue: -S3 },
  { radians: (3 * Math.PI) / 2, radLabel: "3π/2", deg: 270, cos: "0", sin: "−1", tan: "Undefined", cosValue: 0, sinValue: -1 },
  { radians: (5 * Math.PI) / 3, radLabel: "5π/3", deg: 300, cos: "1/2", sin: "−√3/2", tan: "−√3", cosValue: 0.5, sinValue: -S3 },
  { radians: (7 * Math.PI) / 4, radLabel: "7π/4", deg: 315, cos: "√2/2", sin: "−√2/2", tan: "−1", cosValue: S2, sinValue: -S2 },
  { radians: (11 * Math.PI) / 6, radLabel: "11π/6", deg: 330, cos: "√3/2", sin: "−1/2", tan: "−√3/3", cosValue: S3, sinValue: -0.5 },
];

export function normalizeAngle(theta: number): number {
  const tau = Math.PI * 2;
  const t = ((theta % tau) + tau) % tau;
  return Math.abs(t - tau) < 1e-12 ? 0 : t;
}

export function angularDistance(a: number, b: number): number {
  const tau = Math.PI * 2;
  const diff = normalizeAngle(a - b);
  return Math.min(diff, tau - diff);
}

/** Snap within 3.5°, the same window as the desktop explorer. Hold-shift in the UI bypasses this. */
export function matchSpecialAngle(theta: number, toleranceRad = (3.5 * Math.PI) / 180): SpecialAngle | null {
  let best: { dist: number; angle: SpecialAngle } | null = null;
  for (const angle of SPECIAL_ANGLES) {
    const dist = angularDistance(theta, angle.radians);
    if (dist <= toleranceRad && (!best || dist < best.dist)) best = { dist, angle };
  }
  return best?.angle ?? null;
}

export function polarToCartesian(r: number, theta: number): { x: number; y: number } {
  return { x: r * Math.cos(theta), y: r * Math.sin(theta) };
}

export function cartesianToPolar(x: number, y: number): { r: number; theta: number } {
  const r = Math.hypot(x, y);
  const theta = r < 1e-12 ? 0 : normalizeAngle(Math.atan2(y, x));
  return { r, theta };
}

export function locationLabel(r: number, theta: number): string {
  if (r < 1e-9) return "Origin";
  const t = normalizeAngle(theta);
  const eps = 1e-3;
  if (angularDistance(t, 0) < eps) return "Positive x-axis";
  if (angularDistance(t, Math.PI / 2) < eps) return "Positive y-axis";
  if (angularDistance(t, Math.PI) < eps) return "Negative x-axis";
  if (angularDistance(t, (3 * Math.PI) / 2) < eps) return "Negative y-axis";
  if (t < Math.PI / 2) return "Quadrant I";
  if (t < Math.PI) return "Quadrant II";
  if (t < (3 * Math.PI) / 2) return "Quadrant III";
  return "Quadrant IV";
}

export interface PolarForm {
  r: number;
  deg: number;
  note: string;
}

/** Up to four equivalent polar spellings with angles inside [-360°, 360°]. */
export function equivalentPolar(r: number, theta: number): PolarForm[] {
  const mag = Math.abs(r);
  const base = normalizeAngle(r < 0 ? theta + Math.PI : theta);
  const deg = (base * 180) / Math.PI;
  const candidates: PolarForm[] = [
    { r: mag, deg, note: "principal, r ≥ 0 and θ in [0°, 360°)" },
    { r: mag, deg: deg - 360, note: "same point, one full turn the other way" },
    { r: -mag, deg: deg - 180, note: "negative r, opposite ray" },
    { r: -mag, deg: deg - 180 - 360, note: "negative r, another full turn" },
    { r: -mag, deg: deg + 180, note: "negative r, the other direction" },
    { r: -mag, deg: deg + 180 - 360, note: "negative r, folded into range" },
  ];
  const seen = new Set<string>();
  const forms: PolarForm[] = [];
  for (const form of candidates) {
    if (form.deg < -360 - 1e-6 || form.deg > 360 + 1e-6) continue;
    const key = `${form.r < 0 ? "-" : "+"}:${form.deg.toFixed(2)}`;
    if (seen.has(key)) continue;
    seen.add(key);
    forms.push(form);
    if (forms.length === 4) break;
  }
  return forms;
}

export interface PolarPreset {
  name: string;
  expr: string;
  thetaMin: number;
  thetaMax: number;
  color: string;
}

export const POLAR_PRESETS: PolarPreset[] = [
  { name: "3-petal rose", expr: "2 * cos(3θ)", thetaMin: 0, thetaMax: Math.PI, color: "#e36b6b" },
  { name: "4-petal rose", expr: "2 * sin(2θ)", thetaMin: 0, thetaMax: Math.PI * 2, color: "#e08a9a" },
  { name: "Cardioid", expr: "1.5 * (1 - cos(θ))", thetaMin: 0, thetaMax: Math.PI * 2, color: "#e07070" },
  { name: "Limaçon with a loop", expr: "1 + 2 * cos(θ)", thetaMin: 0, thetaMax: Math.PI * 2, color: "#b48cff" },
  { name: "Lemniscate", expr: "2 * sqrt(abs(cos(2θ)))", thetaMin: 0, thetaMax: Math.PI * 2, color: "#6aa7ff" },
  { name: "Archimedean spiral", expr: "0.25 * θ", thetaMin: 0, thetaMax: 4 * Math.PI * 2, color: "#3dceb0" },
  { name: "Offset circle", expr: "2 * cos(θ)", thetaMin: 0, thetaMax: Math.PI, color: "#e39a4b" },
];

export function samplePolar(expr: string, thetaMin: number, thetaMax: number, samples = 480): { x: number; y: number }[] {
  const pts: { x: number; y: number }[] = [];
  const step = (thetaMax - thetaMin) / (samples - 1);
  for (let i = 0; i < samples; i++) {
    const theta = thetaMin + i * step;
    try {
      const r = evalPolar(expr, theta);
      if (Number.isFinite(r)) pts.push({ x: r * Math.cos(theta), y: r * Math.sin(theta) });
    } catch {
      /* skip bad samples, same as a grapher that drops undefined points */
    }
  }
  return pts;
}

function evalPolar(expr: string, theta: number): number {
  return evalMath(expr, { name: "theta", value: theta });
}
