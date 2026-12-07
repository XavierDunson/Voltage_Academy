/** Compact numbers for prompts, meters, and templates. */
export function formatNum(n: number, digits = 4): string {
  if (!Number.isFinite(n)) return "—";
  const sign = n < 0 ? "-" : "";
  const a = Math.abs(n);
  if (a === 0) return "0";
  if (a >= 10000 || a < 0.001) {
    const exp = n.toExponential(3).replace(/(\.\d*?)0+e/, "$1e").replace(/\.e/, "e");
    return exp.replace("e+", "e");
  }
  const s = a.toFixed(digits).replace(/\.?0+$/, "");
  return sign + s;
}

const PREFIXES: { mult: number; sym: string }[] = [
  { mult: 1e12, sym: "T" },
  { mult: 1e9, sym: "G" },
  { mult: 1e6, sym: "M" },
  { mult: 1e3, sym: "k" },
  { mult: 1, sym: "" },
  { mult: 1e-3, sym: "m" },
  { mult: 1e-6, sym: "µ" },
  { mult: 1e-9, sym: "n" },
  { mult: 1e-12, sym: "p" },
];

export function formatQty(n: number, unit: string): string {
  if (!Number.isFinite(n)) return "—";
  if (unit === "" || unit === "deg") {
    return unit === "deg" ? `${formatNum(n, 2)}°` : formatNum(n);
  }
  const a = Math.abs(n);
  let chosen = PREFIXES[4]!;
  for (const p of PREFIXES) {
    if (a >= p.mult * 0.999) {
      chosen = p;
      break;
    }
  }
  if (a < 1e-12) chosen = PREFIXES[PREFIXES.length - 1]!;
  const scaled = n / chosen.mult;
  const sym = chosen.sym;
  const glue = unit === "Ω" || sym === "" ? "" : "";
  return `${formatNum(scaled)}${glue}${sym}${unit}`;
}

/** Fill `{name}` placeholders. Unknown keys are left alone. */
export function fill(template: string, vars: Record<string, number>): string {
  return template.replace(/\{([A-Za-z_][A-Za-z0-9_]*)\}/g, (whole, key: string) => {
    const v = vars[key];
    return v === undefined ? whole : formatNum(v);
  });
}
