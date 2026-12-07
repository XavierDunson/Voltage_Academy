/**
 * Grades a learner's typed answer. Accepts equivalent forms (0.5 A, 500 mA,
 * 1/2 A, 5e-1) and a tolerance, and flags likely unit-prefix mixups.
 */
import { evalMath } from "./expr";

export interface GradeOptions {
  /** Relative tolerance. Default 1.5%. */
  rel?: number;
  /** Absolute tolerance. Default a tiny floor so exact zeros still work. */
  abs?: number;
  /** Base unit the expected value is measured in: A, V, Ω, W, J, C, s, Hz, F, H, deg, or "". */
  unit: string;
}

export interface Mistake {
  value: number;
  message: string;
}

export type Grade =
  | { status: "correct"; si: number }
  | { status: "wrong"; si: number; message: string }
  | { status: "unit"; message: string }
  | { status: "unreadable"; message: string };

const BASES = new Set([
  "A",
  "V",
  "Ω",
  "W",
  "J",
  "C",
  "s",
  "Hz",
  "F",
  "H",
  "deg",
  "",
  "N",
  "T",
  "Wb",
  "NC",
  "VA",
  "var",
  "rad/s",
  "dB",
  "S",
]);

/** alias, multiplier into the base unit, base unit */
const SUFFIXES: [string, number, string][] = [
  ["milliamperes", 1e-3, "A"],
  ["milliamps", 1e-3, "A"],
  ["milliampere", 1e-3, "A"],
  ["milliamp", 1e-3, "A"],
  ["microamps", 1e-6, "A"],
  ["microamp", 1e-6, "A"],
  ["amperes", 1, "A"],
  ["ampere", 1, "A"],
  ["amps", 1, "A"],
  ["amp", 1, "A"],
  ["ua", 1e-6, "A"],
  ["ma", 1e-3, "A"],
  ["ka", 1e3, "A"],
  ["a", 1, "A"],
  ["millivolts", 1e-3, "V"],
  ["millivolt", 1e-3, "V"],
  ["microvolts", 1e-6, "V"],
  ["volts", 1, "V"],
  ["volt", 1, "V"],
  ["mv", 1e-3, "V"],
  ["uv", 1e-6, "V"],
  ["kv", 1e3, "V"],
  ["v", 1, "V"],
  ["kiloohms", 1e3, "Ω"],
  ["kiloohm", 1e3, "Ω"],
  ["megohms", 1e6, "Ω"],
  ["megohm", 1e6, "Ω"],
  ["milliohms", 1e-3, "Ω"],
  ["milliohm", 1e-3, "Ω"],
  ["ohms", 1, "Ω"],
  ["ohm", 1, "Ω"],
  ["kΩ", 1e3, "Ω"],
  ["kohm", 1e3, "Ω"],
  ["MΩ", 1e6, "Ω"],
  ["Mohm", 1e6, "Ω"],
  ["mΩ", 1e-3, "Ω"],
  ["mohm", 1e-3, "Ω"],
  ["Ω", 1, "Ω"],
  ["milliwatts", 1e-3, "W"],
  ["watts", 1, "W"],
  ["watt", 1, "W"],
  ["mw", 1e-3, "W"],
  ["kw", 1e3, "W"],
  ["w", 1, "W"],
  ["kVA", 1e3, "VA"],
  ["kva", 1e3, "VA"],
  ["mVA", 1e-3, "VA"],
  ["mva", 1e-3, "VA"],
  ["VA", 1, "VA"],
  ["kvar", 1e3, "var"],
  ["mvar", 1e-3, "var"],
  ["var", 1, "var"],
  ["kilojoules", 1e3, "J"],
  ["joules", 1, "J"],
  ["joule", 1, "J"],
  ["kj", 1e3, "J"],
  ["j", 1, "J"],
  ["coulombs", 1, "C"],
  ["coulomb", 1, "C"],
  ["mc", 1e-3, "C"],
  ["seconds", 1, "s"],
  ["second", 1, "s"],
  ["msec", 1e-3, "s"],
  ["sec", 1, "s"],
  ["ms", 1e-3, "s"],
  ["us", 1e-6, "s"],
  ["ns", 1e-9, "s"],
  ["s", 1, "s"],
  ["Mrad/s", 1e6, "rad/s"],
  ["krad/s", 1e3, "rad/s"],
  ["mrad/s", 1e-3, "rad/s"],
  ["rad/s", 1, "rad/s"],
  ["hertz", 1, "Hz"],
  ["khz", 1e3, "Hz"],
  ["mhz", 1e6, "Hz"],
  ["hz", 1, "Hz"],
  ["dB", 1, "dB"],
  ["db", 1, "dB"],
  ["millisiemens", 1e-3, "S"],
  ["microsiemens", 1e-6, "S"],
  ["siemens", 1, "S"],
  ["mA/V", 1e-3, "S"],
  ["A/V", 1, "S"],
  ["mS", 1e-3, "S"],
  ["uS", 1e-6, "S"],
  ["S", 1, "S"],
  ["farads", 1, "F"],
  ["farad", 1, "F"],
  ["uf", 1e-6, "F"],
  ["nf", 1e-9, "F"],
  ["pf", 1e-12, "F"],
  ["mf", 1e-3, "F"],
  ["f", 1, "F"],
  ["henries", 1, "H"],
  ["henry", 1, "H"],
  ["mh", 1e-3, "H"],
  ["uh", 1e-6, "H"],
  ["h", 1, "H"],
  ["degrees", 1, "deg"],
  ["degree", 1, "deg"],
  ["deg", 1, "deg"],
  ["°", 1, "deg"],
  ["kilonewtons", 1e3, "N"],
  ["millinewtons", 1e-3, "N"],
  ["millinewton", 1e-3, "N"],
  ["micronewtons", 1e-6, "N"],
  ["micronewton", 1e-6, "N"],
  ["newtons", 1, "N"],
  ["newton", 1, "N"],
  ["kN", 1e3, "N"],
  ["mN", 1e-3, "N"],
  ["uN", 1e-6, "N"],
  ["N", 1, "N"],
  ["microteslas", 1e-6, "T"],
  ["microtesla", 1e-6, "T"],
  ["milliteslas", 1e-3, "T"],
  ["millitesla", 1e-3, "T"],
  ["teslas", 1, "T"],
  ["tesla", 1, "T"],
  ["uT", 1e-6, "T"],
  ["mT", 1e-3, "T"],
  ["T", 1, "T"],
  ["microwebers", 1e-6, "Wb"],
  ["microweber", 1e-6, "Wb"],
  ["milliwebers", 1e-3, "Wb"],
  ["milliweber", 1e-3, "Wb"],
  ["webers", 1, "Wb"],
  ["weber", 1, "Wb"],
  ["uWb", 1e-6, "Wb"],
  ["mWb", 1e-3, "Wb"],
  ["Wb", 1, "Wb"],
  ["kN/C", 1e3, "NC"],
  ["kV/m", 1e3, "NC"],
  ["N/C", 1, "NC"],
  ["V/m", 1, "NC"],
];

/** Single-letter SI symbols where case is the difference between a unit and a prefix. */
const EXACT_TAIL = new Set([
  "N",
  "mN",
  "uN",
  "kN",
  "T",
  "mT",
  "uT",
  "Wb",
  "mWb",
  "uWb",
  "S",
  "mS",
  "uS",
  "s",
  "ms",
  "us",
  "ns",
  "Mrad/s",
  "mrad/s",
  "mA/V",
  "A/V",
]);

const PREFIX_ONLY: Record<string, number> = {
  p: 1e-12,
  n: 1e-9,
  u: 1e-6,
  µ: 1e-6,
  μ: 1e-6,
  m: 1e-3,
  k: 1e3,
  M: 1e6,
  G: 1e9,
  T: 1e12,
};

/**
 * Absolute window for a graded number. The default 1e-9 floor is larger than
 * a picofarad-scale answer, so small quantities use a pure relative window.
 */
export function toleranceFor(expected: number, abs?: number): number {
  if (abs !== undefined) return abs;
  if (Math.abs(expected) < 1e-4) return 0;
  return 1e-9;
}

export function within(got: number, expected: number, rel = 0.015, abs = 1e-9): boolean {
  if (!Number.isFinite(got) || !Number.isFinite(expected)) return false;
  const limit = Math.max(abs, rel * Math.max(Math.abs(expected), 1e-12));
  return Math.abs(got - expected) <= limit;
}

export interface ParsedQuantity {
  si: number;
  unit: string | null;
}

export function parseQuantity(input: string): ParsedQuantity | { error: string } {
  const normalized = input
    .trim()
    .replace(/−|–|—/g, "-")
    .replace(/Ω|ω/g, "Ω")
    .replace(/[µμ]/g, "u");
  if (!normalized) return { error: "Enter an answer first." };

  const peeled = peel(normalized);
  try {
    const value = evalMath(peeled.expr);
    return { si: value * peeled.mult, unit: peeled.unit };
  } catch (err) {
    return { error: err instanceof Error ? err.message : "I couldn't read that." };
  }
}

export function gradeAnswer(
  input: string,
  expected: number,
  options: GradeOptions,
  mistakes: Mistake[] = [],
): Grade {
  if (!BASES.has(options.unit)) {
    return { status: "unreadable", message: "This step has an unknown unit." };
  }
  const parsed = parseQuantity(input);
  if ("error" in parsed) {
    return {
      status: "unreadable",
      message: `${parsed.error} Try something like 12 mA, 4.7 kΩ, or 1/2.`,
    };
  }
  let si = parsed.si;
  let unit = parsed.unit;
  if (unit === null) {
    unit = options.unit;
  }
  if (unit !== options.unit) {
    return {
      status: "unit",
      message: `That looks like ${unitName(unit)}, and this step wants ${unitName(options.unit)}. Same number, different quantity.`,
    };
  }
  const rel = options.rel ?? (options.unit === "deg" ? 0 : 0.015);
  const abs = options.abs ?? (options.unit === "deg" ? 0.6 : 1e-9);
  if (within(si, expected, rel, abs)) return { status: "correct", si };

  for (const mistake of mistakes) {
    if (within(si, mistake.value, rel, abs)) {
      return { status: "wrong", si, message: mistake.message };
    }
  }

  if (expected !== 0) {
    const ratio = si / expected;
    if (within(ratio, 1000, 0.02, 0) || within(ratio, 0.001, 0.02, 0)) {
      return {
        status: "wrong",
        si,
        message:
          "The digits look right, but the prefix is off by 1000. Milli, the plain unit, and kilo are the usual suspects.",
      };
    }
    if (within(ratio, 1e6, 0.02, 0) || within(ratio, 1e-6, 0.02, 0)) {
      return {
        status: "wrong",
        si,
        message: "That's off by about a million. Check mega versus micro, or whether the exponent's sign flipped.",
      };
    }
    if (within(si, -expected, rel, abs)) {
      return {
        status: "wrong",
        si,
        message: "The size is right and the sign is flipped. Check which way you defined positive.",
      };
    }
  }

  return {
    status: "wrong",
    si,
    message: "Not this one. Take another look at which quantity this step is asking for, then retry.",
  };
}

function unitName(unit: string): string {
  switch (unit) {
    case "A":
      return "amps";
    case "V":
      return "volts";
    case "Ω":
      return "ohms";
    case "W":
      return "watts";
    case "J":
      return "joules";
    case "C":
      return "coulombs";
    case "s":
      return "seconds";
    case "Hz":
      return "hertz";
    case "F":
      return "farads";
    case "H":
      return "henries";
    case "deg":
      return "degrees";
    case "N":
      return "newtons";
    case "T":
      return "tesla";
    case "Wb":
      return "webers";
    case "NC":
      return "newtons per coulomb";
    case "VA":
      return "volt-amps";
    case "var":
      return "volt-amps reactive";
    case "rad/s":
      return "radians per second";
    case "dB":
      return "decibels";
    case "S":
      return "siemens";
    default:
      return "a plain number";
  }
}

function peel(input: string): { expr: string; mult: number; unit: string | null } {
  const sorted = [...SUFFIXES].sort((a, b) => b[0].length - a[0].length);
  for (const [alias, mult, unit] of sorted) {
    if (endsWithUnit(input, alias)) {
      const expr = input.slice(0, input.length - alias.length).trim();
      if (!expr) continue;
      return { expr, mult, unit };
    }
  }
  const pref = /^(.*?)(?:\s*)([pnuµmkMGT])$/.exec(input);
  if (pref && /[\d)\sπ]$/.test(pref[1]!.trim().slice(-1)) && pref[1]!.trim()) {
    const sym = pref[2]!;
    const mult = PREFIX_ONLY[sym];
    if (mult && mult !== 1) {
      return { expr: pref[1]!.trim(), mult, unit: null };
    }
  }
  const word = /^(.*?)\s+(milli|micro|nano|pico|kilo|mega|giga)$/i.exec(input);
  if (word) {
    const map: Record<string, number> = {
      pico: 1e-12,
      nano: 1e-9,
      micro: 1e-6,
      milli: 1e-3,
      kilo: 1e3,
      mega: 1e6,
      giga: 1e9,
    };
    return { expr: word[1]!.trim(), mult: map[word[2]!.toLowerCase()] ?? 1, unit: null };
  }
  return { expr: input, mult: 1, unit: null };
}

function endsWithUnit(input: string, alias: string): boolean {
  if (input.length < alias.length) return false;
  const tail = input.slice(input.length - alias.length);
  if (EXACT_TAIL.has(alias)) return tail === alias;
  if (alias.includes("/")) return tail.toLowerCase() === alias.toLowerCase();
  // MΩ is mega; mΩ is milli. Case matters for those symbols.
  if (alias === "Ω" || alias === "°" || alias === "kΩ" || alias === "MΩ" || alias === "mΩ") {
    return tail === alias;
  }
  if (alias === "Mohm") return tail === "Mohm" || tail === "MOHM";
  if (alias === "mohm") return tail === "mohm";
  return tail.toLowerCase() === alias.toLowerCase();
}
