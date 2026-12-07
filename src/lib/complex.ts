/** Complex numbers and De Moivre, following the rules in Xavier's complex.rs. */
import { normalizeAngle } from "./trig";

export interface Complex {
  re: number;
  im: number;
}

export interface ComplexRoot {
  k: number;
  r: number;
  theta: number;
  value: Complex;
}

export function complex(re: number, im: number): Complex {
  return { re, im };
}

export function fromPolar(r: number, theta: number): Complex {
  return { re: r * Math.cos(theta), im: r * Math.sin(theta) };
}

export function magnitude(z: Complex): number {
  return Math.hypot(z.re, z.im);
}

export function argument(z: Complex): number {
  if (Math.abs(z.re) < 1e-15 && Math.abs(z.im) < 1e-15) return 0;
  return normalizeAngle(Math.atan2(z.im, z.re));
}

/** [r (cos θ + i sin θ)]^n = r^n (cos nθ + i sin nθ). */
export function power(z: Complex, n: number): Complex {
  return fromPolar(magnitude(z) ** n, normalizeAngle(n * argument(z)));
}

/** The n distinct nth roots, equally spaced on a circle. */
export function nthRoots(z: Complex, n: number): ComplexRoot[] {
  if (!Number.isInteger(n) || n < 1) return [];
  const r = magnitude(z);
  const theta = argument(z);
  const rootR = r ** (1 / n);
  const roots: ComplexRoot[] = [];
  for (let k = 0; k < n; k++) {
    const angle = normalizeAngle((theta + k * Math.PI * 2) / n);
    roots.push({ k, r: rootR, theta: angle, value: fromPolar(rootR, angle) });
  }
  return roots;
}

export function formatRect(z: Complex): string {
  const sign = z.im >= 0 ? "+" : "−";
  return `${z.re.toFixed(4)} ${sign} ${Math.abs(z.im).toFixed(4)}i`;
}

export function formatPolar(z: Complex): string {
  const deg = (argument(z) * 180) / Math.PI;
  return `${magnitude(z).toFixed(4)} (cos ${deg.toFixed(2)}° + i sin ${deg.toFixed(2)}°)`;
}
