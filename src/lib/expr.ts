/**
 * Small math expression evaluator, ported in spirit from Xavier's unit_circle_polar `expr.rs`.
 * Supports + - * / ^, parentheses, implicit multiplication, π, √, and the usual functions.
 * Trig functions take radians, matching the Rust tool.
 */

const PI = Math.PI;

type Token =
  | { t: "n"; v: number }
  | { t: "id"; v: string }
  | { t: "+" | "-" | "*" | "/" | "^" | "(" | ")" | "sqrt" };

/** Substitute `{ident}` variables, longest name first, then evaluate. */
export function evalWithVars(expr: string, vars: Record<string, number>): number {
  const keys = Object.keys(vars).sort((a, b) => b.length - a.length);
  let source = expr;
  for (const key of keys) {
    source = source.replace(new RegExp(`\\b${key}\\b`, "g"), `(${Number(vars[key])})`);
  }
  return evalMath(source);
}

export function evalMath(input: string, variable?: { name: string; value: number }): number {
  const tokens = tokenize(input.trim(), variable);
  let pos = 0;
  const value = parseExpression(tokens, () => pos, (n) => {
    pos = n;
  });
  if (pos < tokens.length) {
    throw new Error("There's extra junk at the end of that expression.");
  }
  if (!Number.isFinite(value)) {
    throw new Error("That expression isn't a finite number.");
  }
  return value;
}

function tokenize(s: string, variable?: { name: string; value: number }): Token[] {
  if (!s) throw new Error("Enter a number or expression.");
  const chars = [...s];
  const raw: Token[] = [];
  const varName = variable?.name.toLowerCase() ?? "theta";
  let i = 0;
  while (i < chars.length) {
    const c = chars[i]!;
    if (c === " " || c === "\t") {
      i++;
      continue;
    }
    if (c === "+") raw.push({ t: "+" }), i++;
    else if (c === "-" || c === "−") raw.push({ t: "-" }), i++;
    else if (c === "*" || c === "×" || c === "·") raw.push({ t: "*" }), i++;
    else if (c === "/" || c === "÷") raw.push({ t: "/" }), i++;
    else if (c === "^") raw.push({ t: "^" }), i++;
    else if (c === "(") raw.push({ t: "(" }), i++;
    else if (c === ")") raw.push({ t: ")" }), i++;
    else if (c === "√") raw.push({ t: "sqrt" }), i++;
    else if (c === "π" || c === "Π") raw.push({ t: "n", v: PI }), i++;
    else if (c === "θ" || c === "Θ") raw.push({ t: "n", v: variable?.value ?? 0 }), i++;
    else if ((c >= "0" && c <= "9") || c === ".") {
      const start = i;
      i++;
      while (i < chars.length && /[0-9.]/.test(chars[i]!)) i++;
      if (
        i < chars.length &&
        (chars[i] === "e" || chars[i] === "E") &&
        i + 1 < chars.length &&
        /[0-9+\-]/.test(chars[i + 1]!)
      ) {
        i++;
        if (chars[i] === "+" || chars[i] === "-") i++;
        const expStart = i;
        while (i < chars.length && /[0-9]/.test(chars[i]!)) i++;
        if (i === expStart) throw new Error("That number doesn't parse.");
      }
      const num = Number(chars.slice(start, i).join(""));
      if (!Number.isFinite(num)) throw new Error("That number doesn't parse.");
      raw.push({ t: "n", v: num });
    } else if (/[A-Za-z]/.test(c)) {
      const start = i;
      i++;
      while (i < chars.length && /[A-Za-z]/.test(chars[i]!)) i++;
      const word = chars.slice(start, i).join("");
      const lower = word.toLowerCase();
      if (lower === varName || lower === "theta" || (variable && lower === "t" && varName === "t")) {
        raw.push({ t: "n", v: variable?.value ?? 0 });
      } else if (lower === "pi") raw.push({ t: "n", v: PI });
      else if (lower === "tau") raw.push({ t: "n", v: 2 * PI });
      else if (lower === "e" && (i >= chars.length || chars[i] !== "(")) raw.push({ t: "n", v: Math.E });
      else if (lower === "sqrt") raw.push({ t: "sqrt" });
      else raw.push({ t: "id", v: lower });
    } else {
      throw new Error(`I don't know the symbol “${c}”.`);
    }
  }

  const tokens: Token[] = [];
  for (let j = 0; j < raw.length; j++) {
    tokens.push(raw[j]!);
    if (j + 1 < raw.length) {
      const cur = raw[j]!;
      const nxt = raw[j + 1]!;
      const left = cur.t === "n" || cur.t === ")";
      const right = nxt.t === "n" || nxt.t === "sqrt" || nxt.t === "(" || nxt.t === "id";
      if (left && right) tokens.push({ t: "*" });
    }
  }
  return tokens;
}

function parseExpression(tokens: Token[], get: () => number, set: (n: number) => void): number {
  let left = parseTerm(tokens, get, set);
  while (get() < tokens.length) {
    const tok = tokens[get()]!;
    if (tok.t === "+") {
      set(get() + 1);
      left += parseTerm(tokens, get, set);
    } else if (tok.t === "-") {
      set(get() + 1);
      left -= parseTerm(tokens, get, set);
    } else break;
  }
  return left;
}

function parseTerm(tokens: Token[], get: () => number, set: (n: number) => void): number {
  let left = parseFactor(tokens, get, set);
  while (get() < tokens.length) {
    const tok = tokens[get()]!;
    if (tok.t === "*") {
      set(get() + 1);
      left *= parseFactor(tokens, get, set);
    } else if (tok.t === "/") {
      set(get() + 1);
      const right = parseFactor(tokens, get, set);
      if (Math.abs(right) < 1e-15) throw new Error("Division by zero.");
      left /= right;
    } else break;
  }
  return left;
}

function parseFactor(tokens: Token[], get: () => number, set: (n: number) => void): number {
  const left = parseUnary(tokens, get, set);
  if (get() < tokens.length && tokens[get()]!.t === "^") {
    set(get() + 1);
    const right = parseFactor(tokens, get, set);
    return left ** right;
  }
  return left;
}

function parseUnary(tokens: Token[], get: () => number, set: (n: number) => void): number {
  if (get() >= tokens.length) throw new Error("That expression ends early.");
  const tok = tokens[get()]!;
  if (tok.t === "+") {
    set(get() + 1);
    return parseUnary(tokens, get, set);
  }
  if (tok.t === "-") {
    set(get() + 1);
    return -parseUnary(tokens, get, set);
  }
  if (tok.t === "sqrt") {
    set(get() + 1);
    const v = parseUnary(tokens, get, set);
    if (v < 0) throw new Error("Square root of a negative number.");
    return Math.sqrt(v);
  }
  return parsePrimary(tokens, get, set);
}

function parsePrimary(tokens: Token[], get: () => number, set: (n: number) => void): number {
  if (get() >= tokens.length) throw new Error("That expression ends early.");
  const tok = tokens[get()]!;
  if (tok.t === "n") {
    set(get() + 1);
    return tok.v;
  }
  if (tok.t === "id") {
    const name = tok.v;
    set(get() + 1);
    if (get() >= tokens.length || tokens[get()]!.t !== "(") {
      throw new Error(`“${name}” needs parentheses, like ${name}(…).`);
    }
    set(get() + 1);
    const arg = parseExpression(tokens, get, set);
    if (get() >= tokens.length || tokens[get()]!.t !== ")") {
      throw new Error(`Missing ) after ${name}.`);
    }
    set(get() + 1);
    return applyFn(name, arg);
  }
  if (tok.t === "(") {
    set(get() + 1);
    const v = parseExpression(tokens, get, set);
    if (get() >= tokens.length || tokens[get()]!.t !== ")") throw new Error("Missing ).");
    set(get() + 1);
    return v;
  }
  throw new Error("That expression doesn't parse.");
}

function applyFn(name: string, arg: number): number {
  switch (name) {
    case "sin":
      return Math.sin(arg);
    case "cos":
      return Math.cos(arg);
    case "tan":
      return Math.tan(arg);
    case "sec":
      return 1 / Math.cos(arg);
    case "csc":
      return 1 / Math.sin(arg);
    case "cot":
      return Math.cos(arg) / Math.sin(arg);
    case "asin":
    case "arcsin":
      return Math.asin(arg);
    case "acos":
    case "arccos":
      return Math.acos(arg);
    case "atan":
    case "arctan":
      return Math.atan(arg);
    case "abs":
      return Math.abs(arg);
    case "ln":
      if (arg <= 0) throw new Error("ln needs a positive input.");
      return Math.log(arg);
    case "log":
      if (arg <= 0) throw new Error("log needs a positive input.");
      return Math.log10(arg);
    case "exp":
      return Math.exp(arg);
    case "sqrt":
      if (arg < 0) throw new Error("Square root of a negative number.");
      return Math.sqrt(arg);
    default:
      throw new Error(`Unknown function “${name}”.`);
  }
}
