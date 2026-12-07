/**
 * Modified nodal analysis for DC circuits, plus a backward-Euler companion
 * model for capacitors. Voltage-source current is the current supplied by the
 * source, out of the positive terminal and into the circuit.
 *
 * Dependent sources use the same current direction. A VCVS or CCVS current is
 * out of `plus`. A VCCS or CCCS current flows from `from` to `to`.
 * Current-controlled sources listen to a resistor (current a → b) or to a
 * voltage source's branch current.
 */

export type Element =
  | { id: string; kind: "R"; a: string; b: string; ohms: number }
  | { id: string; kind: "V"; plus: string; minus: string; volts: number }
  | { id: string; kind: "I"; from: string; to: string; amps: number }
  | { id: string; kind: "S"; a: string; b: string; closed: boolean }
  | { id: string; kind: "C"; a: string; b: string; farads: number; volts0?: number }
  | { id: string; kind: "VCVS"; plus: string; minus: string; cp: string; cm: string; gain: number }
  | { id: string; kind: "VCCS"; from: string; to: string; cp: string; cm: string; gain: number }
  | { id: string; kind: "CCVS"; plus: string; minus: string; sense: string; gain: number }
  | { id: string; kind: "CCCS"; from: string; to: string; sense: string; gain: number };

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

type VoltageBranch = Extract<Element, { kind: "V" | "VCVS" | "CCVS" }>;

function isVoltageBranch(e: Element): e is VoltageBranch {
  return e.kind === "V" || e.kind === "VCVS" || e.kind === "CCVS";
}

function elementNodes(e: Element): string[] {
  switch (e.kind) {
    case "R":
    case "S":
    case "C":
      return [e.a, e.b];
    case "V":
    case "CCVS":
      return [e.plus, e.minus];
    case "VCVS":
      return [e.plus, e.minus, e.cp, e.cm];
    case "I":
    case "CCCS":
      return [e.from, e.to];
    case "VCCS":
      return [e.from, e.to, e.cp, e.cm];
  }
}

/** Current scale*(v_cp − v_cm) leaves `from` and enters `to`. Moved onto the left-hand side. */
function stampControlledCurrent(
  A: number[][],
  index: Map<string, number>,
  from: string,
  to: string,
  cp: string,
  cm: string,
  scale: number,
) {
  const iFrom = index.get(from);
  const iTo = index.get(to);
  const icp = index.get(cp);
  const icm = index.get(cm);
  if (iFrom !== undefined) {
    if (icp !== undefined) A[iFrom]![icp]! += scale;
    if (icm !== undefined) A[iFrom]![icm]! -= scale;
  }
  if (iTo !== undefined) {
    if (icp !== undefined) A[iTo]![icp]! -= scale;
    if (icm !== undefined) A[iTo]![icm]! += scale;
  }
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
    if (
      (e.kind === "VCVS" || e.kind === "VCCS" || e.kind === "CCVS" || e.kind === "CCCS") &&
      !Number.isFinite(e.gain)
    ) {
      return { ok: false, error: "A dependent source gain isn't a real number." };
    }
    if (e.kind === "CCVS" || e.kind === "CCCS") {
      if (e.sense === e.id) return { ok: false, error: `${e.id} can't listen to its own current.` };
      const sense = circuit.elements.find((item) => item.id === e.sense);
      if (!sense) return { ok: false, error: `${e.id} listens to a part that isn't in the circuit.` };
      if (!isVoltageBranch(sense) && sense.kind !== "R") {
        return { ok: false, error: `${e.id} has to listen to a resistor or a voltage source.` };
      }
    }
  }

  const nodeNames = new Set<string>();
  for (const e of circuit.elements) {
    for (const name of elementNodes(e)) nodeNames.add(name);
  }
  if (!nodeNames.has(circuit.ground)) {
    return { ok: false, error: "The ground node isn't connected to anything." };
  }
  nodeNames.delete(circuit.ground);
  const index = new Map<string, number>();
  let n = 0;
  for (const name of nodeNames) index.set(name, n++);
  const branches = circuit.elements.filter(isVoltageBranch);
  const branchColumn = new Map<string, number>();
  branches.forEach((e, s) => branchColumn.set(e.id, n + s));
  const size = n + branches.length;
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
    } else if (e.kind === "VCCS") {
      stampControlledCurrent(A, index, e.from, e.to, e.cp, e.cm, e.gain);
    } else if (e.kind === "CCCS") {
      const sense = circuit.elements.find((item) => item.id === e.sense);
      if (sense?.kind === "R") {
        stampControlledCurrent(A, index, e.from, e.to, sense.a, sense.b, e.gain / sense.ohms);
      } else if (sense && branchColumn.has(sense.id)) {
        const column = branchColumn.get(sense.id)!;
        const iFrom = index.get(e.from);
        const iTo = index.get(e.to);
        if (iFrom !== undefined) A[iFrom]![column]! += e.gain;
        if (iTo !== undefined) A[iTo]![column]! -= e.gain;
      }
    }
  }

  branches.forEach((e, s) => {
    const iv = n + s;
    const ip = index.get(e.plus);
    const im = index.get(e.minus);
    if (ip !== undefined) A[ip]![iv]! -= 1;
    if (im !== undefined) A[im]![iv]! += 1;
    if (ip !== undefined) A[iv]![ip]! += 1;
    if (im !== undefined) A[iv]![im]! -= 1;
    if (e.kind === "V") {
      b[iv] = e.volts;
      return;
    }
    if (e.kind === "VCVS") {
      const icp = index.get(e.cp);
      const icm = index.get(e.cm);
      if (icp !== undefined) A[iv]![icp]! -= e.gain;
      if (icm !== undefined) A[iv]![icm]! += e.gain;
      b[iv] = 0;
      return;
    }
    const sense = circuit.elements.find((item) => item.id === e.sense);
    if (sense?.kind === "R") {
      const scale = e.gain / sense.ohms;
      const ia = index.get(sense.a);
      const ib = index.get(sense.b);
      if (ia !== undefined) A[iv]![ia]! -= scale;
      if (ib !== undefined) A[iv]![ib]! += scale;
    } else if (sense && branchColumn.has(sense.id)) {
      A[iv]![branchColumn.get(sense.id)!]! -= e.gain;
    }
    b[iv] = 0;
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
    } else if (e.kind === "VCCS") {
      currents[e.id] = e.gain * ((nodes[e.cp] ?? 0) - (nodes[e.cm] ?? 0));
    } else if (e.kind === "CCCS") {
      const sense = circuit.elements.find((item) => item.id === e.sense);
      if (sense?.kind === "R") {
        currents[e.id] = (e.gain * ((nodes[sense.a] ?? 0) - (nodes[sense.b] ?? 0))) / sense.ohms;
      }
    }
  }
  branches.forEach((e, s) => {
    currents[e.id] = x[n + s] ?? 0;
  });
  for (const e of circuit.elements) {
    if (e.kind !== "CCCS") continue;
    const sense = circuit.elements.find((item) => item.id === e.sense);
    if (sense && isVoltageBranch(sense)) currents[e.id] = e.gain * (currents[sense.id] ?? 0);
  }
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
