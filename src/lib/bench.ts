/**
 * Turns parts on the workbench into a circuit the nodal solver understands.
 * An LED is a forward drop plus a small series resistance. If the current
 * would rather run backward, the LED is treated as open and the circuit is solved again.
 */
import { simulateTransient, solveDC, type Circuit, type Element, type TransientSample } from "./solver";

export type PartKind =
  | "battery"
  | "resistor"
  | "led"
  | "switch"
  | "capacitor"
  | "ammeter"
  | "voltmeter"
  | "ground"
  | "vcvs"
  | "vccs"
  | "ccvs"
  | "cccs";

export interface Part {
  id: string;
  kind: PartKind;
  x: number;
  y: number;
  rot: 0 | 90;
  /** Volts, ohms, or farads, depending on the part. */
  value: number;
  closed: boolean;
  /** LED forward drop. Ignored for other parts. */
  vf: number;
  /** Short name drawn on the bench, such as "lamp" or "probe". */
  label?: string;
  /**
   * Dependent-source gain. VCVS: volts per volt. VCCS: siemens.
   * CCVS: ohms. CCCS: amps per amp.
   */
  gain?: number;
  /** Id of the part a dependent source listens to. Voltage is pin a minus pin b. Current is a → b. */
  control?: string;
}

export interface Wire {
  id: string;
  a: string;
  b: string;
}

export interface PartReading {
  id: string;
  kind: PartKind;
  voltage: number;
  current: number;
  power: number;
}

export interface BenchResult {
  ok: true;
  nodes: Record<string, number>;
  parts: PartReading[];
  pinVolts: Record<string, number>;
  samples?: TransientSample[];
}

export interface BenchFailure {
  ok: false;
  error: string;
}

const METER_OHMS = 1e-4;
const LED_SERIES = 15;

export function pinIds(part: Part): string[] {
  return part.kind === "ground" ? [`${part.id}:a`] : [`${part.id}:a`, `${part.id}:b`];
}

function dependentElement(item: Part, parts: Part[], nodeOf: (pin: string) => string): Element | { error: string } {
  const gain = item.gain ?? 0;
  if (!Number.isFinite(gain)) return { error: `${item.id} needs a finite gain.` };
  const control = parts.find((other) => other.id === item.control);
  if (!control) return { error: `${item.label ?? item.id} needs a part to listen to.` };
  const a = nodeOf(`${item.id}:a`);
  const b = nodeOf(`${item.id}:b`);
  if (item.kind === "vcvs" || item.kind === "vccs") {
    const cp = nodeOf(`${control.id}:a`);
    const cm = control.kind === "ground" ? "0" : nodeOf(`${control.id}:b`);
    if (item.kind === "vcvs") return { id: item.id, kind: "VCVS", plus: a, minus: b, cp, cm, gain };
    return { id: item.id, kind: "VCCS", from: a, to: b, cp, cm, gain };
  }
  if (
    control.kind !== "resistor" &&
    control.kind !== "battery" &&
    control.kind !== "ammeter" &&
    control.kind !== "vcvs" &&
    control.kind !== "ccvs"
  ) {
    return { error: `${item.label ?? item.id} has to listen to a resistor or a voltage source.` };
  }
  if (item.kind === "ccvs") return { id: item.id, kind: "CCVS", plus: a, minus: b, sense: control.id, gain };
  return { id: item.id, kind: "CCCS", from: a, to: b, sense: control.id, gain };
}

export function buildAndSolve(parts: Part[], wires: Wire[], transient?: { dt: number; steps: number }): BenchResult | BenchFailure {
  const prepared = prepare(parts, wires);
  if (!prepared.ok) return prepared;
  const leds = parts.filter((p) => p.kind === "led");
  let conducting = new Set<string>();
  const first = solvePrepared(prepared, parts, conducting);
  if (first.ok) {
    for (const led of leds) {
      const va = first.pinVolts[`${led.id}:a`] ?? 0;
      const vb = first.pinVolts[`${led.id}:b`] ?? 0;
      if (va - vb > led.vf - 1e-4) conducting.add(led.id);
    }
  } else {
    conducting = new Set(leds.map((l) => l.id));
  }
  let solved = solvePrepared(prepared, parts, conducting, transient);
  if (!solved.ok) return solved;
  const reverse = [...conducting].filter((id) => {
    const reading = solved.ok ? solved.parts.find((p) => p.id === id) : undefined;
    return reading !== undefined && reading.current < -1e-5;
  });
  if (reverse.length) {
    for (const id of reverse) conducting.delete(id);
    solved = solvePrepared(prepared, parts, conducting, transient);
  }
  return solved;
}

interface Prepared {
  ok: true;
  parent: Map<string, string>;
  ground: string;
  pins: string[];
}

function prepare(parts: Part[], wires: Wire[]): Prepared | BenchFailure {
  const pins: string[] = [];
  for (const part of parts) pins.push(...pinIds(part));
  const pinSet = new Set(pins);
  const parent = new Map<string, string>();
  for (const pin of pins) parent.set(pin, pin);
  const find = (p: string): string => {
    let root = p;
    while (parent.get(root) !== root) root = parent.get(root)!;
    let cur = p;
    while (cur !== root) {
      const next = parent.get(cur)!;
      parent.set(cur, root);
      cur = next;
    }
    return root;
  };
  const union = (a: string, b: string) => {
    const ra = find(a);
    const rb = find(b);
    if (ra !== rb) parent.set(ra, rb);
  };
  for (const wire of wires) {
    if (!pinSet.has(wire.a) || !pinSet.has(wire.b)) {
      return { ok: false, error: "A wire is attached to a pin that isn't there." };
    }
    if (wire.a !== wire.b) union(wire.a, wire.b);
  }
  const grounds = parts.filter((p) => p.kind === "ground");
  const batteries = parts.filter((p) => p.kind === "battery");
  if (!grounds.length && !batteries.length) {
    return { ok: false, error: "Add a battery or a ground so the bench has a 0 V reference." };
  }
  const groundPin = grounds[0] ? `${grounds[0].id}:a` : `${batteries[0]!.id}:b`;
  for (const g of grounds) union(`${g.id}:a`, groundPin);
  return { ok: true, parent, ground: find(groundPin), pins };
}

function solvePrepared(
  prepared: Prepared,
  parts: Part[],
  conductingLeds: Set<string>,
  transient?: { dt: number; steps: number },
): BenchResult | BenchFailure {
  const find = (p: string): string => {
    let root = p;
    while (prepared.parent.get(root) !== root) root = prepared.parent.get(root)!;
    return root;
  };
  const nodeOf = (pin: string) => (find(pin) === prepared.ground ? "0" : find(pin));
  const elements: Element[] = [];
  for (const part of parts) {
    const a = nodeOf(`${part.id}:a`);
    const b = part.kind === "ground" ? "0" : nodeOf(`${part.id}:b`);
    if (part.kind === "battery") {
      elements.push({ id: part.id, kind: "V", plus: a, minus: b, volts: part.value });
    } else if (part.kind === "resistor") {
      if (!(part.value > 0)) return { ok: false, error: `${part.id} needs a resistance above 0 Ω.` };
      elements.push({ id: part.id, kind: "R", a, b, ohms: part.value });
    } else if (part.kind === "switch") {
      elements.push({ id: part.id, kind: "S", a, b, closed: part.closed });
    } else if (part.kind === "ammeter") {
      elements.push({ id: part.id, kind: "R", a, b, ohms: METER_OHMS });
    } else if (part.kind === "capacitor") {
      if (!(part.value > 0)) return { ok: false, error: "Set the capacitance above 0 F." };
      elements.push({ id: part.id, kind: "C", a, b, farads: part.value, volts0: 0 });
    } else if (part.kind === "led" && conductingLeds.has(part.id)) {
      const mid = `${part.id}:mid`;
      elements.push({ id: `${part.id}:r`, kind: "R", a, b: mid, ohms: LED_SERIES });
      elements.push({ id: `${part.id}:vf`, kind: "V", plus: mid, minus: b, volts: part.vf });
    } else if (part.kind === "vcvs" || part.kind === "vccs" || part.kind === "ccvs" || part.kind === "cccs") {
      const built = dependentElement(part, parts, nodeOf);
      if ("error" in built) return { ok: false, error: built.error };
      elements.push(built);
    }
  }
  const circuit: Circuit = { ground: "0", elements };
  const dc = solveDC(circuit);
  if (!dc.ok) return { ok: false, error: dc.error };

  let samples: TransientSample[] | undefined;
  if (transient && parts.some((p) => p.kind === "capacitor")) {
    const sim = simulateTransient(circuit, transient.dt, transient.steps);
    if (!sim.ok) return { ok: false, error: sim.error };
    samples = sim.samples;
  }

  const pinVolts: Record<string, number> = {};
  for (const pin of prepared.pins) pinVolts[pin] = dc.nodes[nodeOf(pin)] ?? 0;

  const readings: PartReading[] = parts.map((part) => {
    const va = pinVolts[`${part.id}:a`] ?? 0;
    const vb = part.kind === "ground" ? 0 : (pinVolts[`${part.id}:b`] ?? 0);
    const voltage = va - vb;
    let current = dc.currents[part.id] ?? 0;
    if (part.kind === "led") {
      current = conductingLeds.has(part.id) ? (dc.currents[`${part.id}:r`] ?? 0) : 0;
    }
    if (part.kind === "battery") current = dc.currents[part.id] ?? 0;
    if (part.kind === "voltmeter" || part.kind === "ground" || part.kind === "capacitor") current = dc.currents[part.id] ?? 0;
    const power =
      part.kind === "resistor" || part.kind === "led"
        ? Math.abs(current) * Math.abs(current) * (part.kind === "led" ? LED_SERIES : part.value) +
          (part.kind === "led" ? Math.abs(current) * part.vf : 0)
        : part.kind === "vcvs" || part.kind === "ccvs"
          ? -voltage * current
          : voltage * current;
    return { id: part.id, kind: part.kind, voltage, current, power };
  });
  return { ok: true, nodes: dc.nodes, parts: readings, pinVolts, samples };
}

export function part(partial: Pick<Part, "id" | "kind" | "value"> & Partial<Part>): Part {
  return {
    x: 0,
    y: 0,
    rot: 0,
    closed: true,
    vf: partial.kind === "led" ? 2 : 0,
    ...partial,
  };
}
