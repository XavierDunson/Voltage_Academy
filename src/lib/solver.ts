/**
 * Modified nodal analysis for DC circuits, plus a backward-Euler companion
 * model for capacitors. Voltage-source current is the current supplied by the
 * source, out of the positive terminal and into the circuit.
 */

export type Element =
  | { id: string; kind: "R"; a: string; b: string; ohms: number }
  | { id: string; kind: "V"; plus: string; minus: string; volts: number }
  | { id: string; kind: "I"; from: string; to: string; amps: number }
  | { id: string; kind: "S"; a: string; b: string; closed: boolean }
  | { id: string; kind: "C"; a: string; b: string; farads: number; volts0?: number };

export interface Circuit {
  ground: string;
  elements: Element[];
}

export interface SolvedCircuit {
  ok: true;
  nodes: Record<string, number>;
  /** Element current. Resistors and closed switches: a → b. Sources: out of +. Capacitors: a → b. */
  currents: Record<string, number>;
}

export interface SolveFailure {
  ok: false;
  error: string;
}

export type SolveResult = SolvedCircuit | SolveFailure;

export interface TransientSample {
  t: number;
  nodes: Record<string, number>;
  currents: Record<string, number>;
  capacitorVolts: Record<string, number>;
}

const SWITCH_OHMS = 1e-4;

export function solveDC(circuit: Circuit): SolveResult {
  return solveSystem(circuit, new Map());
}

export function simulateTransient(
  circuit: Circuit,
  dt: number,
  steps: number,
): { ok: true; samples: TransientSample[] } | SolveFailure {
  if (!(dt > 0) || !Number.isFinite(dt)) return { ok: false, error: "Time step has to be a positive number." };
  if (!Number.isInteger(steps) || steps < 1) return { ok: false, error: "Need at least one time step." };
  const caps = circuit.elements.filter((e): e is Extract<Element, { kind: "C" }> => e.kind === "C");
  for (const c of caps) {
    if (!(c.farads > 0)) return { ok: false, error: `Capacitor ${c.id} needs a positive capacitance.` };
  }
  const volts = new Map<string, number>();
  for (const c of caps) volts.set(c.id, c.volts0 ?? 0);
  const samples: TransientSample[] = [];
  for (let s = 1; s <= steps; s++) {
    const companions = new Map<string, { g: number; iFromBtoA: number }>();
    for (const c of caps) {
      const g = c.farads / dt;
      const vOld = volts.get(c.id) ?? 0;
      companions.set(c.id, { g, iFromBtoA: g * vOld });
    }
    const solved = solveSystem(circuit, companions);
    if (!solved.ok) return solved;
    const capNow: Record<string, number> = {};
    for (const c of caps) {
      const v = (solved.nodes[c.a] ?? 0) - (solved.nodes[c.b] ?? 0);
      volts.set(c.id, v);
      capNow[c.id] = v;
    }
    samples.push({ t: s * dt, nodes: solved.nodes, currents: solved.currents, capacitorVolts: capNow });
  }
  return { ok: true, samples };
}

/** Series RC, charging from 0 toward `vs` through `r`. */
export function rcChargeVoltage(vs: number, r: number, c: number, t: number): number {
  return vs * (1 - Math.exp(-t / (r * c)));
}

export function rcChargeCurrent(vs: number, r: number, c: number, t: number): number {
  return (vs / r) * Math.exp(-t / (r * c));
}

/** Parallel or series RC discharging from `v0` with no source. */
export function rcDischargeVoltage(v0: number, r: number, c: number, t: number): number {
  return v0 * Math.exp(-t / (r * c));
}

function solveSystem(
  circuit: Circuit,
  companions: Map<string, { g: number; iFromBtoA: number }>,
): SolveResult {
  for (const e of circuit.elements) {
    if (e.kind === "R" && !(e.ohms > 0)) {
      return { ok: false, error: "A resistor has to be a positive number of ohms." };
    }
    if (e.kind === "V" && !Number.isFinite(e.volts)) {
      return { ok: false, error: "A source voltage isn't a real number." };
    }
  }

  const nodeNames = new Set<string>();
  for (const e of circuit.elements) {
    if (e.kind === "R" || e.kind === "S" || e.kind === "C") {
      nodeNames.add(e.a);
      nodeNames.add(e.b);
    } else if (e.kind === "V") {
      nodeNames.add(e.plus);
      nodeNames.add(e.minus);
    } else {
      nodeNames.add(e.from);
      nodeNames.add(e.to);
    }
  }
  if (!nodeNames.has(circuit.ground)) {
    return { ok: false, error: "The ground node isn't connected to anything." };
  }
  nodeNames.delete(circuit.ground);
  const index = new Map<string, number>();
  let n = 0;
  for (const name of nodeNames) index.set(name, n++);
  const sources = circuit.elements.filter((e): e is Extract<Element, { kind: "V" }> => e.kind === "V");
  const size = n + sources.length;
  if (size === 0) return { ok: false, error: "There's nothing to solve yet." };

  const A = Array.from({ length: size }, () => Array<number>(size).fill(0));
  const b = Array<number>(size).fill(0);

  const stampG = (a: string, bNode: string, g: number) => {
    const ia = index.get(a);
    const ib = index.get(bNode);
    if (ia !== undefined) {
      A[ia]![ia]! += g;
      if (ib !== undefined) A[ia]![ib]! -= g;
    }
    if (ib !== undefined) {
      A[ib]![ib]! += g;
      if (ia !== undefined) A[ib]![ia]! -= g;
    }
  };

  for (const e of circuit.elements) {
    if (e.kind === "R") stampG(e.a, e.b, 1 / e.ohms);
    else if (e.kind === "S" && e.closed) stampG(e.a, e.b, 1 / SWITCH_OHMS);
    else if (e.kind === "C") {
      const comp = companions.get(e.id);
      if (comp) {
        stampG(e.a, e.b, comp.g);
        const ia = index.get(e.a);
        const ib = index.get(e.b);
        if (ia !== undefined) b[ia]! += comp.iFromBtoA;
        if (ib !== undefined) b[ib]! -= comp.iFromBtoA;
      }
    } else if (e.kind === "I") {
      const iFrom = index.get(e.from);
      const iTo = index.get(e.to);
      if (iFrom !== undefined) b[iFrom]! -= e.amps;
      if (iTo !== undefined) b[iTo]! += e.amps;
    }
  }

  sources.forEach((e, s) => {
    const iv = n + s;
    const ip = index.get(e.plus);
    const im = index.get(e.minus);
    if (ip !== undefined) A[ip]![iv]! -= 1;
    if (im !== undefined) A[im]![iv]! += 1;
    if (ip !== undefined) A[iv]![ip]! += 1;
    if (im !== undefined) A[iv]![im]! -= 1;
    b[iv] = e.volts;
  });

  const x = solveLinear(A, b);
  if (!x) {
    return {
      ok: false,
      error:
        "This circuit doesn't have a unique solution. Look for a missing ground, an open loop, or two voltage sources in a fight.",
    };
  }

  const nodes: Record<string, number> = { [circuit.ground]: 0 };
  for (const [name, i] of index) nodes[name] = x[i] ?? 0;
  const currents: Record<string, number> = {};
  for (const e of circuit.elements) {
    if (e.kind === "R") currents[e.id] = ((nodes[e.a] ?? 0) - (nodes[e.b] ?? 0)) / e.ohms;
    else if (e.kind === "S") {
      currents[e.id] = e.closed ? ((nodes[e.a] ?? 0) - (nodes[e.b] ?? 0)) / SWITCH_OHMS : 0;
    } else if (e.kind === "I") currents[e.id] = e.amps;
    else if (e.kind === "C") {
      const comp = companions.get(e.id);
      const v = (nodes[e.a] ?? 0) - (nodes[e.b] ?? 0);
      currents[e.id] = comp ? comp.g * (v - comp.iFromBtoA / comp.g) : 0;
    }
  }
  sources.forEach((e, s) => {
    currents[e.id] = x[n + s] ?? 0;
  });
  return { ok: true, nodes, currents };
}

function solveLinear(matrix: number[][], rhs: number[]): number[] | null {
  const n = rhs.length;
  const M = matrix.map((row, i) => [...row, rhs[i] ?? 0]);
  for (let col = 0; col < n; col++) {
    let piv = col;
    for (let r = col + 1; r < n; r++) {
      if (Math.abs(M[r]![col]!) > Math.abs(M[piv]![col]!)) piv = r;
    }
    if (Math.abs(M[piv]![col]!) < 1e-10) return null;
    if (piv !== col) {
      const tmp = M[col]!;
      M[col] = M[piv]!;
      M[piv] = tmp;
    }
    const div = M[col]![col]!;
    for (let j = col; j <= n; j++) M[col]![j]! /= div;
    for (let r = 0; r < n; r++) {
      if (r === col) continue;
      const f = M[r]![col]!;
      if (f === 0) continue;
      for (let j = col; j <= n; j++) M[r]![j]! -= f * M[col]![j]!;
    }
  }
  return M.map((row) => row[n] ?? 0);
}
