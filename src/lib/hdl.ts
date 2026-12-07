/**
 * Pure combinational building-block models and a safe Verilog-style `assign`
 * expression parser / truth-table evaluator for Chapter 14.
 */

export type Bit = 0 | 1;

export function toBit(value: number | boolean): Bit {
  return value ? 1 : 0;
}

/** 2:1 multiplexer: returns d1 when sel = 1, otherwise d0. */
export function mux2(d0: Bit, d1: Bit, sel: Bit): Bit {
  return sel === 1 ? d1 : d0;
}

/** 4:1 multiplexer with select bits (s1, s0) selecting index 2*s1 + s0. */
export function mux4(inputs: readonly [Bit, Bit, Bit, Bit], s1: Bit, s0: Bit): Bit {
  const index = (s1 << 1) | s0;
  return inputs[index]!;
}

/** General 2^n:1 multiplexer selected by integer index. */
export function muxN(inputs: readonly Bit[], selectIndex: number): Bit {
  if (inputs.length === 0) throw new RangeError("Multiplexer requires at least one input.");
  if (!Number.isInteger(selectIndex) || selectIndex < 0 || selectIndex >= inputs.length) {
    throw new RangeError(`Select index ${selectIndex} is out of range for ${inputs.length}:1 MUX.`);
  }
  return inputs[selectIndex]!;
}

/**
 * n-to-2^n active-high decoder with active-high enable.
 * When enable = 0, all outputs are 0.
 * When enable = 1, output[selectIndex] = 1 and all other outputs are 0.
 */
export function decoder(selectIndex: number, nInputs: number, enable: Bit = 1): Bit[] {
  if (!Number.isInteger(nInputs) || nInputs < 1 || nInputs > 8) {
    throw new RangeError(`Decoder input width must be an integer between 1 and 8 (got ${nInputs}).`);
  }
  const size = 1 << nInputs;
  if (!Number.isInteger(selectIndex) || selectIndex < 0 || selectIndex >= size) {
    throw new RangeError(`Decoder select ${selectIndex} is out of range for ${nInputs}-to-${size} decoder.`);
  }
  const outputs: Bit[] = new Array<Bit>(size).fill(0);
  if (enable === 1) {
    outputs[selectIndex] = 1;
  }
  return outputs;
}

/**
 * Priority encoder where the highest active input index wins.
 * For inputs [D0, D1, ..., D_{N-1}], returns valid = 1 and the winning index
 * when at least one input is 1; otherwise valid = 0 and code = 0.
 */
export function priorityEncoder(inputs: readonly Bit[]): { valid: Bit; code: number; bits: Bit[] } {
  const n = inputs.length;
  if (n < 2 || (n & (n - 1)) !== 0) {
    throw new RangeError(`Priority encoder input count must be a power of 2 >= 2 (got ${n}).`);
  }
  const width = Math.round(Math.log2(n));
  let winning = -1;
  for (let i = n - 1; i >= 0; i--) {
    if (inputs[i] === 1) {
      winning = i;
      break;
    }
  }
  const valid: Bit = winning >= 0 ? 1 : 0;
  const code = winning >= 0 ? winning : 0;
  const bits: Bit[] = [];
  for (let b = width - 1; b >= 0; b--) {
    bits.push(((code >> b) & 1) as Bit);
  }
  return { valid, code, bits };
}

/** Half adder: adds two 1-bit inputs a and b. */
export function halfAdder(a: Bit, b: Bit): { sum: Bit; carry: Bit } {
  return {
    sum: (a ^ b) as Bit,
    carry: (a & b) as Bit,
  };
}

/** Full adder: adds a, b, and carry-in cin. */
export function fullAdder(a: Bit, b: Bit, cin: Bit): { sum: Bit; cout: Bit } {
  const axorb = (a ^ b) as Bit;
  return {
    sum: (axorb ^ cin) as Bit,
    cout: ((a & b) | (cin & axorb)) as Bit,
  };
}

export interface RippleCarry4Result {
  /** Unsigned 4-bit sum (0..15). */
  sum: number;
  /** Sum bits ordered [S0, S1, S2, S3] (LSB to MSB). */
  bits: [Bit, Bit, Bit, Bit];
  /** Carry-out of the MSB stage (C4). */
  cout: Bit;
  /** Internal carries [C0=cin, C1, C2, C3, C4=cout]. */
  carries: [Bit, Bit, Bit, Bit, Bit];
  /** Two's-complement signed overflow flag: C3 XOR C4. */
  signedOverflow: Bit;
}

/** 4-bit ripple-carry adder built by chaining four full adders. */
export function rippleCarryAdder4(a: number, b: number, cin: Bit = 0): RippleCarry4Result {
  if (!Number.isInteger(a) || a < 0 || a > 15 || !Number.isInteger(b) || b < 0 || b > 15) {
    throw new RangeError(`4-bit adder inputs must be integers in 0..15 (got a=${a}, b=${b}).`);
  }
  const bits: Bit[] = [];
  const carries: Bit[] = [cin];
  let carry: Bit = cin;
  for (let i = 0; i < 4; i++) {
    const ai = ((a >> i) & 1) as Bit;
    const bi = ((b >> i) & 1) as Bit;
    const stage = fullAdder(ai, bi, carry);
    bits.push(stage.sum);
    carry = stage.cout;
    carries.push(carry);
  }
  const sum = bits[0]! | (bits[1]! << 1) | (bits[2]! << 2) | (bits[3]! << 3);
  const signedOverflow = (carries[3]! ^ carries[4]!) as Bit;
  return {
    sum,
    bits: [bits[0]!, bits[1]!, bits[2]!, bits[3]!],
    cout: carries[4]!,
    carries: [carries[0]!, carries[1]!, carries[2]!, carries[3]!, carries[4]!],
    signedOverflow,
  };
}

export interface MiniAlu4Result {
  addSum: number;
  cout: Bit;
  andOut: number;
  y: number;
  statusIndex: number;
  statusLines: Bit[];
}

/**
 * 4-bit mini-ALU slice combining:
 *  - a 4-bit ripple-carry adder (A + B + Cin),
 *  - a 4-bit-wide 2:1 output MUX (op = 0 -> adder sum, op = 1 -> bitwise A & B),
 *  - a 2-to-4 status decoder driven by (S1, S0) = (Cout, op) with EN = 1.
 */
export function miniAluSlice4(a: number, b: number, cin: Bit, op: Bit): MiniAlu4Result {
  const added = rippleCarryAdder4(a, b, cin);
  const andOut = a & b;
  let y = 0;
  for (let i = 0; i < 4; i++) {
    const sBit = added.bits[i]!;
    const andBit = ((andOut >> i) & 1) as Bit;
    const yBit = mux2(sBit, andBit, op);
    y |= yBit << i;
  }
  const statusIndex = (added.cout << 1) | op;
  const statusLines = decoder(statusIndex, 2, 1);
  return {
    addSum: added.sum,
    cout: added.cout,
    andOut,
    y,
    statusIndex,
    statusLines,
  };
}

/* ---------- Tiny safe Verilog-style combinational `assign` parser ---------- */

export type HdlExpr =
  | { kind: "lit"; value: Bit }
  | { kind: "var"; name: string }
  | { kind: "not"; operand: HdlExpr }
  | { kind: "bin"; op: "&" | "|" | "^"; left: HdlExpr; right: HdlExpr }
  | { kind: "ternary"; cond: HdlExpr; thenExpr: HdlExpr; elseExpr: HdlExpr };

export type ParseHdlResult =
  | { ok: true; lhs: string; vars: string[]; ast: HdlExpr }
  | { ok: false; error: string };

type HdlToken =
  | { t: "lit"; v: Bit }
  | { t: "id"; v: string }
  | { t: "&" | "|" | "^" | "~" | "?" | ":" | "(" | ")" | "=" | ";" };

function tokenizeHdl(source: string): HdlToken[] {
  const cleaned = source.replace(/\/\/[^\n]*/g, "").trim();
  if (!cleaned) throw new Error("Enter a Verilog-style expression such as assign y = sel ? d1 : d0;.");

  const tokens: HdlToken[] = [];
  let i = 0;
  while (i < cleaned.length) {
    const c = cleaned[i]!;
    if (/\s/.test(c)) {
      i++;
      continue;
    }
    if (c === "&" || c === "|" || c === "^" || c === "~" || c === "?" || c === ":" || c === "(" || c === ")" || c === "=" || c === ";") {
      tokens.push({ t: c });
      i++;
      continue;
    }
    if (c === "!") {
      tokens.push({ t: "~" });
      i++;
      continue;
    }
    // Verilog 1-bit binary literal: 1'b0 or 1'b1
    if (c === "1" && cleaned.slice(i, i + 4).toLowerCase() === "1'b0") {
      tokens.push({ t: "lit", v: 0 });
      i += 4;
      continue;
    }
    if (c === "1" && cleaned.slice(i, i + 4).toLowerCase() === "1'b1") {
      tokens.push({ t: "lit", v: 1 });
      i += 4;
      continue;
    }
    if (c === "0" || c === "1") {
      const next = cleaned[i + 1];
      if (next && /[0-9A-Za-z_']/.test(next)) {
        throw new Error(`Only 1-bit literals (0, 1, 1'b0, 1'b1) are supported here.`);
      }
      tokens.push({ t: "lit", v: c === "1" ? 1 : 0 });
      i++;
      continue;
    }
    if (/[A-Za-z_]/.test(c)) {
      let j = i + 1;
      while (j < cleaned.length && /[A-Za-z0-9_]/.test(cleaned[j]!)) j++;
      tokens.push({ t: "id", v: cleaned.slice(i, j) });
      i = j;
      continue;
    }
    throw new Error(`Unexpected symbol "${c}". Use &, |, ^, ~, ? :, parentheses, 0/1, and wire names.`);
  }
  return tokens;
}

export function parseHdl(source: string): ParseHdlResult {
  try {
    const tokens = tokenizeHdl(source);
    let pos = 0;
    let lhs = "y";

    // Optional `assign <lhs> =` prefix
    const first = tokens[pos];
    if (first && first.t === "id" && first.v === "assign") {
      pos++;
      const target = tokens[pos];
      if (!target || target.t !== "id") {
        return { ok: false, error: 'Expected an output wire name after "assign", such as assign y = ...;' };
      }
      lhs = target.v;
      pos++;
      if (tokens[pos]?.t !== "=") {
        return { ok: false, error: `Expected "=" after "assign ${lhs}".` };
      }
      pos++;
    } else if (first && first.t === "id" && tokens[pos + 1]?.t === "=") {
      lhs = first.v;
      pos += 2;
    }

    const vars: string[] = [];
    const seen = new Set<string>();

    const peek = () => tokens[pos];
    const consume = () => tokens[pos++];

    function parseTernary(): HdlExpr {
      const cond = parseOr();
      if (peek()?.t === "?") {
        consume();
        const thenExpr = parseTernary();
        if (peek()?.t !== ":") {
          throw new Error('Missing ":" in ternary expression (sel ? d1 : d0).');
        }
        consume();
        const elseExpr = parseTernary();
        return { kind: "ternary", cond, thenExpr, elseExpr };
      }
      return cond;
    }

    function parseOr(): HdlExpr {
      let left = parseXor();
      while (peek()?.t === "|") {
        consume();
        const right = parseXor();
        left = { kind: "bin", op: "|", left, right };
      }
      return left;
    }

    function parseXor(): HdlExpr {
      let left = parseAnd();
      while (peek()?.t === "^") {
        consume();
        const right = parseAnd();
        left = { kind: "bin", op: "^", left, right };
      }
      return left;
    }

    function parseAnd(): HdlExpr {
      let left = parseUnary();
      while (peek()?.t === "&") {
        consume();
        const right = parseUnary();
        left = { kind: "bin", op: "&", left, right };
      }
      return left;
    }

    function parseUnary(): HdlExpr {
      if (peek()?.t === "~") {
        consume();
        return { kind: "not", operand: parseUnary() };
      }
      return parsePrimary();
    }

    function parsePrimary(): HdlExpr {
      const tok = peek();
      if (!tok) throw new Error("Expression ended before an operand appeared.");
      if (tok.t === "lit") {
        consume();
        return { kind: "lit", value: tok.v };
      }
      if (tok.t === "id") {
        consume();
        if (tok.v === "assign") {
          throw new Error('Put "assign" only at the start of the statement.');
        }
        if (!seen.has(tok.v)) {
          seen.add(tok.v);
          vars.push(tok.v);
        }
        return { kind: "var", name: tok.v };
      }
      if (tok.t === "(") {
        consume();
        const inner = parseTernary();
        if (peek()?.t !== ")") throw new Error('Missing closing ")".');
        consume();
        return inner;
      }
      throw new Error(`Unexpected token "${tok.t}" where a wire name, 0/1, ~, or "(" was expected.`);
    }

    const ast = parseTernary();
    if (peek()?.t === ";") consume();
    if (pos < tokens.length) {
      const extra = tokens[pos]!;
      const label = extra.t === "id" ? extra.v : extra.t === "lit" ? String(extra.v) : extra.t;
      return { ok: false, error: `Unexpected extra token "${label}" near the end of the line.` };
    }

    return { ok: true, lhs, vars, ast };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Could not parse HDL expression." };
  }
}

export function evalHdl(ast: HdlExpr, env: Record<string, Bit>): Bit {
  switch (ast.kind) {
    case "lit":
      return ast.value;
    case "var":
      return env[ast.name] ?? 0;
    case "not":
      return evalHdl(ast.operand, env) === 1 ? 0 : 1;
    case "bin": {
      const l = evalHdl(ast.left, env);
      const r = evalHdl(ast.right, env);
      if (ast.op === "&") return (l & r) as Bit;
      if (ast.op === "|") return (l | r) as Bit;
      return (l ^ r) as Bit;
    }
    case "ternary":
      return evalHdl(ast.cond, env) === 1 ? evalHdl(ast.thenExpr, env) : evalHdl(ast.elseExpr, env);
  }
}

export interface TruthRow {
  index: number;
  inputs: Record<string, Bit>;
  output: Bit;
}

export type TruthTableResult =
  | { ok: true; lhs: string; vars: string[]; rows: TruthRow[]; minterms: number[] }
  | { ok: false; error: string };

export function truthTable(source: string, varOrder?: readonly string[], maxVars = 5): TruthTableResult {
  const parsed = parseHdl(source);
  if (!parsed.ok) return parsed;

  const vars = varOrder ? [...varOrder] : [...parsed.vars];
  for (const name of parsed.vars) {
    if (!vars.includes(name)) vars.push(name);
  }
  if (vars.length > maxVars) {
    return {
      ok: false,
      error: `Use at most ${maxVars} input wires in the sandbox truth table (found ${vars.length}).`,
    };
  }

  const total = 1 << vars.length;
  const rows: TruthRow[] = [];
  const minterms: number[] = [];
  for (let idx = 0; idx < total; idx++) {
    const inputs: Record<string, Bit> = {};
    for (let i = 0; i < vars.length; i++) {
      const shift = vars.length - 1 - i;
      inputs[vars[i]!] = ((idx >> shift) & 1) as Bit;
    }
    const output = evalHdl(parsed.ast, inputs);
    rows.push({ index: idx, inputs, output });
    if (output === 1) minterms.push(idx);
  }
  return { ok: true, lhs: parsed.lhs, vars, rows, minterms };
}

/** Returns true iff two combinational HDL expressions have identical truth tables. */
export function hdlEquivalent(exprA: string, exprB: string, varOrder?: readonly string[]): boolean {
  const a = parseHdl(exprA);
  const b = parseHdl(exprB);
  if (!a.ok || !b.ok) return false;
  const vars = varOrder ? [...varOrder] : [...new Set([...a.vars, ...b.vars])];
  const total = 1 << vars.length;
  for (let idx = 0; idx < total; idx++) {
    const env: Record<string, Bit> = {};
    for (let i = 0; i < vars.length; i++) {
      env[vars[i]!] = ((idx >> (vars.length - 1 - i)) & 1) as Bit;
    }
    if (evalHdl(a.ast, env) !== evalHdl(b.ast, env)) return false;
  }
  return true;
}

export interface HdlPreset {
  id: string;
  label: string;
  code: string;
  note: string;
}

export const HDL_PRESETS: readonly HdlPreset[] = [
  {
    id: "mux2",
    label: "2:1 MUX",
    code: "assign y = sel ? d1 : d0;",
    note: "When sel = 1, y follows d1; when sel = 0, y follows d0.",
  },
  {
    id: "fa-sum",
    label: "Full-Adder Sum",
    code: "assign sum = a ^ b ^ cin;",
    note: "Odd parity of the three input bits produces the sum bit.",
  },
  {
    id: "fa-cout",
    label: "Full-Adder Cout",
    code: "assign cout = (a & b) | (cin & (a ^ b));",
    note: "Carry-out goes HIGH whenever at least two of a, b, cin are 1.",
  },
  {
    id: "dec-y2",
    label: "Decoder Y2",
    code: "assign y2 = en & s1 & ~s0;",
    note: "Active only when enabled and select bits equal binary 10 (index 2).",
  },
  {
    id: "alu-bit",
    label: "Mini-ALU Bit",
    code: "assign y = op ? (a & b) : s;",
    note: "Opcode op = 0 picks adder sum s; op = 1 picks bitwise a & b.",
  },
];
