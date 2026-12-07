/**
 * Pure Karnaugh-map and combinational Boolean minimization engine.
 * Supports 2-, 3-, and 4-variable truth tables, Gray-code K-map cell indexing,
 * minterm/maxterm conversion, implicant validation, exact Quine-McCluskey prime
 * implicant generation, minimum-cost SOP covers, and truth-table equivalence checks.
 */

export type KMapVars = 2 | 3 | 4;
export type CellVal = 0 | 1 | "X";
export type BitPattern = "0" | "1" | "-";

export interface Implicant {
  /** MSB-first bit pattern of length `vars`: "1" = variable, "0" = complemented, "-" = eliminated. */
  bits: BitPattern[];
}

export interface KMapSpec {
  vars: KMapVars;
  varNames?: string[];
  minterms: number[];
  dontCares?: number[];
}

export interface KMapDimensions {
  rows: number;
  cols: number;
  rowBits: number;
  colBits: number;
  rowGray: readonly number[];
  colGray: readonly number[];
}

export interface SopMetrics {
  terms: number;
  literals: number;
  /** Number of multi-input AND gates needed (single-literal terms need no AND gate). */
  andGates: number;
  /** Number of OR gates needed (0 if <= 1 term, else 1 multi-input OR gate). */
  orGates: number;
}

export const GRAY_2: readonly number[] = [0, 1];
export const GRAY_4: readonly number[] = [0, 1, 3, 2];

const DEFAULT_NAMES: Record<KMapVars, string[]> = {
  2: ["A", "B"],
  3: ["A", "B", "C"],
  4: ["A", "B", "C", "D"],
};

export function defaultVarNames(vars: KMapVars): string[] {
  return [...DEFAULT_NAMES[vars]];
}

export function kmapDimensions(vars: KMapVars): KMapDimensions {
  if (vars === 2) {
    return { rows: 2, cols: 2, rowBits: 1, colBits: 1, rowGray: GRAY_2, colGray: GRAY_2 };
  }
  if (vars === 3) {
    return { rows: 2, cols: 4, rowBits: 1, colBits: 2, rowGray: GRAY_2, colGray: GRAY_4 };
  }
  return { rows: 4, cols: 4, rowBits: 2, colBits: 2, rowGray: GRAY_4, colGray: GRAY_4 };
}

/** Convert a 0-indexed (row, col) cell in Gray-code K-map layout to its minterm index. */
export function cellToMinterm(vars: KMapVars, row: number, col: number): number {
  const dim = kmapDimensions(vars);
  if (row < 0 || row >= dim.rows || col < 0 || col >= dim.cols) {
    throw new RangeError(`Cell (${row}, ${col}) out of range for ${vars}-variable K-map`);
  }
  const rVal = dim.rowGray[row]!;
  const cVal = dim.colGray[col]!;
  return (rVal << dim.colBits) | cVal;
}

/** Convert a minterm index (0 .. 2^vars - 1) to its (row, col) cell in Gray-code K-map layout. */
export function mintermToCell(vars: KMapVars, minterm: number): { row: number; col: number } {
  const max = 1 << vars;
  if (!Number.isInteger(minterm) || minterm < 0 || minterm >= max) {
    throw new RangeError(`Minterm ${minterm} out of range for ${vars}-variable K-map`);
  }
  const dim = kmapDimensions(vars);
  const colMask = (1 << dim.colBits) - 1;
  const rVal = minterm >> dim.colBits;
  const cVal = minterm & colMask;
  const row = dim.rowGray.indexOf(rVal);
  const col = dim.colGray.indexOf(cVal);
  return { row, col };
}

/** Return the full length-2^vars truth table (0, 1, or "X"). */
export function truthTable(vars: KMapVars, minterms: readonly number[], dontCares: readonly number[] = []): CellVal[] {
  const size = 1 << vars;
  const table: CellVal[] = new Array<CellVal>(size).fill(0);
  for (const d of dontCares) {
    if (Number.isInteger(d) && d >= 0 && d < size) table[d] = "X";
  }
  for (const m of minterms) {
    if (Number.isInteger(m) && m >= 0 && m < size) table[m] = 1;
  }
  return table;
}

/** Build the 2D Gray-code K-map grid of 0, 1, and "X" cells. */
export function buildKMapGrid(spec: KMapSpec): CellVal[][] {
  const dim = kmapDimensions(spec.vars);
  const table = truthTable(spec.vars, spec.minterms, spec.dontCares);
  const grid: CellVal[][] = [];
  for (let r = 0; r < dim.rows; r++) {
    const row: CellVal[] = [];
    for (let c = 0; c < dim.cols; c++) {
      row.push(table[cellToMinterm(spec.vars, r, c)]!);
    }
    grid.push(row);
  }
  return grid;
}

/** Return all indices where the output is strictly 0 (the maxterms of the function). */
export function mintermsToMaxterms(vars: KMapVars, minterms: readonly number[], dontCares: readonly number[] = []): number[] {
  const table = truthTable(vars, minterms, dontCares);
  const zeros: number[] = [];
  for (let i = 0; i < table.length; i++) {
    if (table[i] === 0) zeros.push(i);
  }
  return zeros;
}

/** Convert a minterm index to an implicant bit pattern of length `vars`. */
export function mintermToImplicant(vars: KMapVars, index: number): Implicant {
  const bits: BitPattern[] = [];
  for (let i = vars - 1; i >= 0; i--) {
    bits.push(((index >> i) & 1) === 1 ? "1" : "0");
  }
  return { bits };
}

export function implicantKey(imp: Implicant): string {
  return imp.bits.join("");
}

export function implicantSize(imp: Implicant): number {
  let dashes = 0;
  for (const b of imp.bits) if (b === "-") dashes += 1;
  return 1 << dashes;
}

export function literalCount(imp: Implicant): number {
  let count = 0;
  for (const b of imp.bits) if (b !== "-") count += 1;
  return count;
}

/** Return sorted list of all minterm indices covered by an implicant. */
export function implicantCells(imp: Implicant): number[] {
  let results = [0];
  for (const b of imp.bits) {
    const next: number[] = [];
    for (const acc of results) {
      if (b === "0") next.push(acc << 1);
      else if (b === "1") next.push((acc << 1) | 1);
      else {
        next.push(acc << 1);
        next.push((acc << 1) | 1);
      }
    }
    results = next;
  }
  return results.sort((a, b) => a - b);
}

/** Evaluate a single SOP implicant (AND product) on a truth-table row index. */
export function evalImplicant(imp: Implicant, index: number): boolean {
  const vars = imp.bits.length;
  for (let i = 0; i < vars; i++) {
    const bit = (index >> (vars - 1 - i)) & 1;
    const pat = imp.bits[i]!;
    if (pat === "1" && bit !== 1) return false;
    if (pat === "0" && bit !== 0) return false;
  }
  return true;
}

/** Evaluate an SOP expression (OR of implicants) on a truth-table row index. */
export function evalSop(implicants: readonly Implicant[], index: number): boolean {
  return implicants.some((imp) => evalImplicant(imp, index));
}

/**
 * Evaluate a POS clause (OR of literals) on a truth-table row index.
 * Follows standard maxterm convention: bit "0" means uncomplemented variable (false when input=0),
 * bit "1" means complemented variable (false when input=1), "-" means omitted.
 * Therefore the clause equals 0 iff `index` matches all non-"-" bits.
 */
export function evalPosClause(clause: Implicant, index: number): boolean {
  return !evalImplicant(clause, index);
}

/** Evaluate a POS expression (AND of clauses) on a truth-table row index. */
export function evalPos(clauses: readonly Implicant[], index: number): boolean {
  return clauses.every((clause) => evalPosClause(clause, index));
}

/** Check whether an implicant covers zero 0-cells in the given K-map spec. */
export function isValidImplicant(spec: KMapSpec, imp: Implicant): boolean {
  if (imp.bits.length !== spec.vars) return false;
  const table = truthTable(spec.vars, spec.minterms, spec.dontCares);
  return implicantCells(imp).every((idx) => table[idx] !== 0);
}

/**
 * Verify whether a set of minterm indices forms a single valid K-map power-of-2 group
 * (a Boolean subcube with no 0-cells). Returns the corresponding implicant if valid.
 */
export function validateGroupCells(
  spec: KMapSpec,
  cells: readonly number[],
): { valid: boolean; implicant: Implicant | null } {
  const unique = [...new Set(cells)].sort((a, b) => a - b);
  const n = unique.length;
  if (n === 0 || (n & (n - 1)) !== 0) return { valid: false, implicant: null };

  const max = 1 << spec.vars;
  for (const c of unique) {
    if (!Number.isInteger(c) || c < 0 || c >= max) return { valid: false, implicant: null };
  }

  const bits: BitPattern[] = [];
  for (let i = 0; i < spec.vars; i++) {
    const shift = spec.vars - 1 - i;
    let saw0 = false;
    let saw1 = false;
    for (const c of unique) {
      if (((c >> shift) & 1) === 1) saw1 = true;
      else saw0 = true;
    }
    bits.push(saw0 && saw1 ? "-" : saw1 ? "1" : "0");
  }

  const imp: Implicant = { bits };
  if (implicantSize(imp) !== n) return { valid: false, implicant: null };
  if (!isValidImplicant(spec, imp)) return { valid: false, implicant: null };
  return { valid: true, implicant: imp };
}

/** Combine two implicants that differ in exactly one non-dash bit position. */
function tryCombine(a: Implicant, b: Implicant): Implicant | null {
  if (a.bits.length !== b.bits.length) return null;
  let diffIdx = -1;
  for (let i = 0; i < a.bits.length; i++) {
    if (a.bits[i] !== b.bits[i]) {
      if (a.bits[i] === "-" || b.bits[i] === "-") return null;
      if (diffIdx !== -1) return null;
      diffIdx = i;
    }
  }
  if (diffIdx === -1) return null;
  const bits = [...a.bits];
  bits[diffIdx] = "-";
  return { bits };
}

/**
 * Exact Quine-McCluskey generator for all prime implicants of a 2-, 3-, or 4-variable K-map.
 * Excludes prime implicants that cover only don't-cares and zero required 1-cells.
 */
export function allPrimeImplicants(spec: KMapSpec): Implicant[] {
  const table = truthTable(spec.vars, spec.minterms, spec.dontCares);
  const reqOnes = new Set<number>();
  const initial = new Map<string, Implicant>();

  for (let i = 0; i < table.length; i++) {
    if (table[i] === 1) reqOnes.add(i);
    if (table[i] !== 0) {
      const imp = mintermToImplicant(spec.vars, i);
      initial.set(implicantKey(imp), imp);
    }
  }
  if (reqOnes.size === 0) return [];

  let current = [...initial.values()];
  const primes = new Map<string, Implicant>();

  while (current.length > 0) {
    const used = new Set<string>();
    const next = new Map<string, Implicant>();

    for (let i = 0; i < current.length; i++) {
      for (let j = i + 1; j < current.length; j++) {
        const merged = tryCombine(current[i]!, current[j]!);
        if (merged) {
          used.add(implicantKey(current[i]!));
          used.add(implicantKey(current[j]!));
          next.set(implicantKey(merged), merged);
        }
      }
    }

    for (const imp of current) {
      const k = implicantKey(imp);
      if (!used.has(k)) primes.set(k, imp);
    }
    current = [...next.values()];
  }

  return [...primes.values()]
    .filter((imp) => implicantCells(imp).some((c) => reqOnes.has(c)))
    .sort((a, b) => implicantSize(b) - implicantSize(a) || implicantKey(a).localeCompare(implicantKey(b)));
}

/** Return all essential prime implicants (each uniquely covers at least one required 1-cell). */
export function essentialPrimeImplicants(spec: KMapSpec): Implicant[] {
  const primes = allPrimeImplicants(spec);
  const reqOnes = [...new Set(spec.minterms)].filter((m) => m >= 0 && m < 1 << spec.vars);
  const essentialKeys = new Set<string>();

  for (const m of reqOnes) {
    const covering = primes.filter((p) => evalImplicant(p, m));
    if (covering.length === 1) {
      essentialKeys.add(implicantKey(covering[0]!));
    }
  }

  return primes.filter((p) => essentialKeys.has(implicantKey(p)));
}

/**
 * Exact minimum-cost SOP covers (minimizes number of terms first, then total literals).
 * Guaranteed exact for 2-, 3-, and 4-variable K-maps.
 */
export function minimalSopCovers(spec: KMapSpec): Implicant[][] {
  const reqOnes = [...new Set(spec.minterms)].filter((m) => m >= 0 && m < 1 << spec.vars).sort((a, b) => a - b);
  if (reqOnes.length === 0) return [[]];

  const primes = allPrimeImplicants(spec);
  const essentials = essentialPrimeImplicants(spec);
  const essentialSet = new Set(essentials.map(implicantKey));

  const coveredByEss = new Set<number>();
  for (const e of essentials) {
    for (const c of implicantCells(e)) coveredByEss.add(c);
  }
  const remaining = reqOnes.filter((m) => !coveredByEss.has(m));
  if (remaining.length === 0) return [essentials];

  const candidates = primes.filter(
    (p) => !essentialSet.has(implicantKey(p)) && remaining.some((m) => evalImplicant(p, m)),
  );

  let bestTerms = Infinity;
  let bestLiterals = Infinity;
  let bestCovers: Implicant[][] = [];

  const chosen: Implicant[] = [];

  function search(uncovered: number[], startIdx: number, litSoFar: number) {
    const totalTerms = essentials.length + chosen.length;
    if (totalTerms > bestTerms) return;
    if (totalTerms === bestTerms && litSoFar > bestLiterals) return;

    if (uncovered.length === 0) {
      if (totalTerms < bestTerms || (totalTerms === bestTerms && litSoFar < bestLiterals)) {
        bestTerms = totalTerms;
        bestLiterals = litSoFar;
        bestCovers = [[...essentials, ...chosen]];
      } else if (totalTerms === bestTerms && litSoFar === bestLiterals) {
        bestCovers.push([...essentials, ...chosen]);
      }
      return;
    }

    // Pick the uncovered minterm with the fewest covering candidates (MRV heuristic)
    let target = uncovered[0]!;
    let targetOptions: number[] = [];
    for (const m of uncovered) {
      const opts: number[] = [];
      for (let i = startIdx; i < candidates.length; i++) {
        if (evalImplicant(candidates[i]!, m)) opts.push(i);
      }
      if (opts.length === 0) return;
      if (targetOptions.length === 0 || opts.length < targetOptions.length) {
        target = m;
        targetOptions = opts;
      }
    }

    void target;
    for (const idx of targetOptions) {
      const cand = candidates[idx]!;
      chosen.push(cand);
      const nextUncovered = uncovered.filter((m) => !evalImplicant(cand, m));
      search(nextUncovered, startIdx, litSoFar + literalCount(cand));
      chosen.pop();
    }
  }

  const essLit = essentials.reduce((acc, p) => acc + literalCount(p), 0);
  search(remaining, 0, essLit);

  // Deduplicate covers by sorted implicant keys
  const dedup = new Map<string, Implicant[]>();
  for (const cover of bestCovers) {
    const sorted = [...cover].sort((a, b) => implicantKey(a).localeCompare(implicantKey(b)));
    const key = sorted.map(implicantKey).join("|");
    if (!dedup.has(key)) dedup.set(key, sorted);
  }
  return [...dedup.values()];
}

/** Return the largest valid power-of-2 group size that covers at least one required 1-cell. */
export function largestGroupSize(spec: KMapSpec): number {
  const primes = allPrimeImplicants(spec);
  if (primes.length === 0) return 0;
  return Math.max(...primes.map(implicantSize));
}

/** Verify whether an SOP expression agrees with the truth table on every specified (0 and 1) row. */
export function sopEquivalent(spec: KMapSpec, implicants: readonly Implicant[]): boolean {
  const table = truthTable(spec.vars, spec.minterms, spec.dontCares);
  for (let i = 0; i < table.length; i++) {
    const expected = table[i]!;
    if (expected === "X") continue;
    const actual = evalSop(implicants, i) ? 1 : 0;
    if (actual !== expected) return false;
  }
  return true;
}

/** Verify whether a POS expression agrees with the truth table on every specified (0 and 1) row. */
export function posEquivalent(spec: KMapSpec, clauses: readonly Implicant[]): boolean {
  const table = truthTable(spec.vars, spec.minterms, spec.dontCares);
  for (let i = 0; i < table.length; i++) {
    const expected = table[i]!;
    if (expected === "X") continue;
    const actual = evalPos(clauses, i) ? 1 : 0;
    if (actual !== expected) return false;
  }
  return true;
}

export function countSopMetrics(implicants: readonly Implicant[]): SopMetrics {
  const terms = implicants.length;
  const literals = implicants.reduce((acc, imp) => acc + literalCount(imp), 0);
  const andGates = implicants.filter((imp) => literalCount(imp) >= 2).length;
  const orGates = terms >= 2 ? 1 : 0;
  return { terms, literals, andGates, orGates };
}

export function formatImplicantSop(imp: Implicant, varNames?: readonly string[]): string {
  const names = varNames ?? defaultVarNames(imp.bits.length as KMapVars);
  const parts: string[] = [];
  for (let i = 0; i < imp.bits.length; i++) {
    if (imp.bits[i] === "1") parts.push(names[i]!);
    else if (imp.bits[i] === "0") parts.push(`${names[i]!}'`);
  }
  return parts.length === 0 ? "1" : parts.join("·");
}

export function formatSop(implicants: readonly Implicant[], varNames?: readonly string[]): string {
  if (implicants.length === 0) return "0";
  return implicants.map((imp) => formatImplicantSop(imp, varNames)).join(" + ");
}

export function formatMinterm(vars: KMapVars, index: number, varNames?: readonly string[]): string {
  return formatImplicantSop(mintermToImplicant(vars, index), varNames);
}

export function formatMaxterm(vars: KMapVars, index: number, varNames?: readonly string[]): string {
  const names = varNames ?? defaultVarNames(vars);
  const imp = mintermToImplicant(vars, index);
  const parts = imp.bits.map((b, i) => (b === "0" ? names[i]! : `${names[i]!}'`));
  return `(${parts.join(" + ")})`;
}

/**
 * Parse a human-written SOP string such as "B'·D' + C·D'" or "A + C + BD + B'D'"
 * into Implicant[] for independent truth-table verification.
 */
export function parseSopExpression(expr: string, varNames: readonly string[]): Implicant[] {
  const trimmed = expr.trim();
  if (trimmed === "0") return [];
  if (trimmed === "1") return [{ bits: varNames.map(() => "-") }];

  const terms = trimmed.split("+").map((t) => t.trim()).filter(Boolean);
  return terms.map((term) => {
    const bits: BitPattern[] = varNames.map(() => "-");
    const cleaned = term.replace(/[·*\s]/g, "");
    let pos = 0;
    while (pos < cleaned.length) {
      let matched = false;
      for (let i = 0; i < varNames.length; i++) {
        const name = varNames[i]!;
        if (cleaned.startsWith(name, pos)) {
          pos += name.length;
          const negated = cleaned[pos] === "'" || cleaned[pos] === "’";
          if (negated) pos += 1;
          bits[i] = negated ? "0" : "1";
          matched = true;
          break;
        }
      }
      if (!matched) {
        throw new Error(`Unexpected token in SOP term "${term}" at "${cleaned.slice(pos)}"`);
      }
    }
    return { bits };
  });
}
