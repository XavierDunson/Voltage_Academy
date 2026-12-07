/**
 * Pure Boolean algebra & combinational logic helpers for Chapter 12.
 * Supports standard gates, Boolean expression parsing/evaluation,
 * truth tables, De Morgan / algebraic equivalence checking, and
 * multi-gate combinational circuit evaluation.
 */

export type Bit = 0 | 1;

export type GateType = "NOT" | "BUF" | "AND" | "OR" | "NAND" | "NOR" | "XOR" | "XNOR";

export function toBit(value: boolean | number): Bit {
  return value ? 1 : 0;
}

/** Evaluate a single logic gate on 1 or more input bits. */
export function evalGate(gate: GateType, inputs: readonly Bit[]): Bit {
  if (inputs.length === 0) throw new Error(`Gate ${gate} requires at least one input.`);
  switch (gate) {
    case "BUF":
      if (inputs.length !== 1) throw new Error("BUF gate expects exactly 1 input.");
      return inputs[0]!;
    case "NOT":
      if (inputs.length !== 1) throw new Error("NOT gate expects exactly 1 input.");
      return inputs[0] === 1 ? 0 : 1;
    case "AND":
      return inputs.every((b) => b === 1) ? 1 : 0;
    case "OR":
      return inputs.some((b) => b === 1) ? 1 : 0;
    case "NAND":
      return inputs.every((b) => b === 1) ? 0 : 1;
    case "NOR":
      return inputs.some((b) => b === 1) ? 0 : 1;
    case "XOR": {
      let parity = 0;
      for (const b of inputs) parity ^= b;
      return toBit(parity);
    }
    case "XNOR": {
      let parity = 0;
      for (const b of inputs) parity ^= b;
      return parity === 0 ? 1 : 0;
    }
  }
}

type BoolToken =
  | { kind: "lit"; value: Bit }
  | { kind: "var"; name: string }
  | { kind: "not_pre" }
  | { kind: "not_post" }
  | { kind: "and" }
  | { kind: "or" }
  | { kind: "xor" }
  | { kind: "lparen" }
  | { kind: "rparen" };

function tokenizeBool(input: string): BoolToken[] {
  const raw: BoolToken[] = [];
  for (let i = 0; i < input.length; i++) {
    const ch = input[i]!;
    if (ch === " " || ch === "\t" || ch === "\n") continue;
    if (ch === "0") raw.push({ kind: "lit", value: 0 });
    else if (ch === "1") raw.push({ kind: "lit", value: 1 });
    else if (/[A-Za-z]/.test(ch)) raw.push({ kind: "var", name: ch });
    else if (ch === "!" || ch === "~" || ch === "¬") raw.push({ kind: "not_pre" });
    else if (ch === "'" || ch === "′" || ch === "’") raw.push({ kind: "not_post" });
    else if (ch === "*" || ch === "·" || ch === "&" || ch === "∧") raw.push({ kind: "and" });
    else if (ch === "+" || ch === "|" || ch === "∨") raw.push({ kind: "or" });
    else if (ch === "^" || ch === "⊕") raw.push({ kind: "xor" });
    else if (ch === "(") raw.push({ kind: "lparen" });
    else if (ch === ")") raw.push({ kind: "rparen" });
    else throw new Error(`Unexpected symbol "${ch}" in Boolean expression.`);
  }

  // Insert implicit AND where adjacent atoms/groups are juxtaposed (e.g., AB, A'B, A(B+C), (A)(B)).
  const tokens: BoolToken[] = [];
  for (let i = 0; i < raw.length; i++) {
    const cur = raw[i]!;
    tokens.push(cur);
    if (i + 1 < raw.length) {
      const next = raw[i + 1]!;
      const leftAtom = cur.kind === "lit" || cur.kind === "var" || cur.kind === "rparen" || cur.kind === "not_post";
      const rightAtom = next.kind === "lit" || next.kind === "var" || next.kind === "lparen" || next.kind === "not_pre";
      if (leftAtom && rightAtom) tokens.push({ kind: "and" });
    }
  }
  return tokens;
}

/**
 * Evaluate a Boolean expression string against a variable assignment.
 * Precedence: () > postfix '/prefix ! > AND (*, ·, implicit) > XOR (^, ⊕) > OR (+).
 */
export function evalBoolExpr(expr: string, env: Record<string, Bit>): Bit {
  const tokens = tokenizeBool(expr);
  if (tokens.length === 0) throw new Error("Empty Boolean expression.");
  let pos = 0;

  function peek(): BoolToken | undefined {
    return tokens[pos];
  }

  function parseOr(): Bit {
    let val = parseXor();
    while (peek()?.kind === "or") {
      pos++;
      const rhs = parseXor();
      val = val === 1 || rhs === 1 ? 1 : 0;
    }
    return val;
  }

  function parseXor(): Bit {
    let val = parseAnd();
    while (peek()?.kind === "xor") {
      pos++;
      const rhs = parseAnd();
      val = val !== rhs ? 1 : 0;
    }
    return val;
  }

  function parseAnd(): Bit {
    let val = parseUnary();
    while (peek()?.kind === "and") {
      pos++;
      const rhs = parseUnary();
      val = val === 1 && rhs === 1 ? 1 : 0;
    }
    return val;
  }

  function parseUnary(): Bit {
    if (peek()?.kind === "not_pre") {
      pos++;
      return parseUnary() === 1 ? 0 : 1;
    }
    return parsePostfix();
  }

  function parsePostfix(): Bit {
    let val = parsePrimary();
    while (peek()?.kind === "not_post") {
      pos++;
      val = val === 1 ? 0 : 1;
    }
    return val;
  }

  function parsePrimary(): Bit {
    const tok = peek();
    if (!tok) throw new Error("Unexpected end of Boolean expression.");
    if (tok.kind === "lit") {
      pos++;
      return tok.value;
    }
    if (tok.kind === "var") {
      pos++;
      const bit = env[tok.name];
      if (bit === undefined) throw new Error(`Unknown Boolean variable "${tok.name}".`);
      return bit;
    }
    if (tok.kind === "lparen") {
      pos++;
      const val = parseOr();
      if (peek()?.kind !== "rparen") throw new Error("Missing closing parenthesis in Boolean expression.");
      pos++;
      return val;
    }
    throw new Error(`Unexpected token "${tok.kind}" in Boolean expression.`);
  }

  const result = parseOr();
  if (pos < tokens.length) throw new Error("Unexpected trailing tokens in Boolean expression.");
  return result;
}

export interface TruthRow {
  index: number;
  inputs: Record<string, Bit>;
  output: Bit;
}

/** Generate all 2^n truth-table rows in standard binary counting order (MSB = vars[0]). */
export function truthTable(vars: readonly string[], fn: (env: Record<string, Bit>) => Bit): TruthRow[] {
  const n = vars.length;
  const total = 1 << n;
  const rows: TruthRow[] = [];
  for (let index = 0; index < total; index++) {
    const inputs: Record<string, Bit> = {};
    for (let bitPos = 0; bitPos < n; bitPos++) {
      const name = vars[bitPos]!;
      const shift = n - 1 - bitPos;
      inputs[name] = ((index >> shift) & 1) as Bit;
    }
    rows.push({ index, inputs, output: fn(inputs) });
  }
  return rows;
}

/** Generate the truth table of a Boolean expression over the ordered variables `vars`. */
export function exprTruthTable(vars: readonly string[], expr: string): TruthRow[] {
  return truthTable(vars, (env) => evalBoolExpr(expr, env));
}

/** Count how many rows in a truth table output 1. */
export function countOnes(rows: readonly TruthRow[]): number {
  let count = 0;
  for (const row of rows) {
    if (row.output === 1) count++;
  }
  return count;
}

/** Return the row indices (minterm numbers) where output === 1. */
export function minterms(rows: readonly TruthRow[]): number[] {
  return rows.filter((r) => r.output === 1).map((r) => r.index);
}

/** Exhaustively verify whether two Boolean expressions have identical truth tables over `vars`. */
export function areEquivalent(vars: readonly string[], exprA: string, exprB: string): boolean {
  const tableA = exprTruthTable(vars, exprA);
  const tableB = exprTruthTable(vars, exprB);
  return tableA.every((row, i) => row.output === tableB[i]!.output);
}

export interface GateNode {
  id: string;
  gate: GateType;
  /** Input wire names (circuit input names or earlier gate IDs). */
  inputs: readonly string[];
  /** Optional per-input inversion bubbles applied before the gate body (De Morgan bubble pushing). */
  invertInputs?: readonly boolean[];
}

export interface GateCircuit {
  inputs: readonly string[];
  /** Gates listed in topological (stage-by-stage) order. */
  gates: readonly GateNode[];
  /** Wire ID of the final output. */
  output: string;
}

/** Evaluate a combinational gate circuit for a given input assignment, returning output and every wire's bit. */
export function evalCircuit(circuit: GateCircuit, env: Record<string, Bit>): { output: Bit; wires: Record<string, Bit> } {
  const wires: Record<string, Bit> = {};
  for (const name of circuit.inputs) {
    const bit = env[name];
    if (bit === undefined) throw new Error(`Missing circuit input "${name}".`);
    wires[name] = bit;
  }
  for (const node of circuit.gates) {
    const gateInputs: Bit[] = node.inputs.map((wireName, idx) => {
      const val = wires[wireName];
      if (val === undefined) throw new Error(`Wire "${wireName}" referenced before it is driven (in gate "${node.id}").`);
      const inv = node.invertInputs?.[idx] ?? false;
      return inv ? (val === 1 ? 0 : 1) : val;
    });
    wires[node.id] = evalGate(node.gate, gateInputs);
  }
  const output = wires[circuit.output];
  if (output === undefined) throw new Error(`Circuit output wire "${circuit.output}" not found.`);
  return { output, wires };
}

/** Generate the full truth table for a combinational gate circuit. */
export function circuitTruthTable(circuit: GateCircuit): TruthRow[] {
  return truthTable(circuit.inputs, (env) => evalCircuit(circuit, env).output);
}
