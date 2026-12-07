import { part, type BenchResult, type Part, type Wire } from "../../lib/bench";
import type { Mission } from "../missions";

function near(got: number, expected: number, rel = 0.08): boolean {
  return Math.abs(got - expected) <= Math.max(0.002, Math.abs(expected) * rel);
}

function reading(result: BenchResult, id: string) {
  return result.parts.find((row) => row.id === id);
}

function requireSolved(result: BenchResult, id: string, expected: number, what: "current" | "voltage", hint: string) {
  const row = reading(result, id);
  const value = row ? Math.abs(what === "current" ? row.current : row.voltage) : 0;
  if (!row || value < 1e-6 || !near(value, expected)) {
    const shown = row ? (what === "current" ? `${(value * 1000).toFixed(2)} mA` : `${value.toFixed(3)} V`) : "nothing";
    return { ok: false as const, message: `${hint} The ${what === "current" ? "probe" : "meter"} is showing ${shown}.` };
  }
  return null;
}

export interface ProbeCircuit {
  id: string;
  parts: Part[];
  wires: Wire[];
}

function circuit(id: string, parts: Part[], wires: Wire[]): ProbeCircuit {
  return { id, parts, wires };
}

/** Fixed circuits the lessons predict, then meter. Tests use the same parts. */
export const PROBE_CIRCUITS = {
  kcl: circuit(
    "kcl-probe",
    [
      part({ id: "bat", kind: "battery", value: 12, x: 0, y: 2, label: "12 V" }),
      part({ id: "probe", kind: "ammeter", value: 0, x: 2, y: 0, label: "probe" }),
      part({ id: "r1", kind: "resistor", value: 1000, x: 4, y: 0, label: "1 kΩ" }),
      part({ id: "r2", kind: "resistor", value: 2000, x: 4, y: 2, label: "2 kΩ" }),
      part({ id: "r3", kind: "resistor", value: 2000, x: 4, y: 4, label: "2 kΩ" }),
    ],
    [
      { id: "1", a: "bat:a", b: "probe:a" },
      { id: "2", a: "probe:b", b: "r1:a" },
      { id: "3", a: "r1:b", b: "bat:b" },
      { id: "4", a: "bat:a", b: "r2:a" },
      { id: "5", a: "r2:b", b: "bat:b" },
      { id: "6", a: "bat:a", b: "r3:a" },
      { id: "7", a: "r3:b", b: "bat:b" },
    ],
  ),
  kvl: circuit(
    "kvl-probe",
    [
      part({ id: "bat", kind: "battery", value: 12, x: 0, y: 2, label: "12 V" }),
      part({ id: "r1", kind: "resistor", value: 100, x: 2, y: 1, label: "100 Ω" }),
      part({ id: "r2", kind: "resistor", value: 200, x: 5, y: 1, label: "200 Ω" }),
      part({ id: "probe", kind: "voltmeter", value: 0, x: 5, y: 3, label: "probe" }),
    ],
    [
      { id: "1", a: "bat:a", b: "r1:a" },
      { id: "2", a: "r1:b", b: "r2:a" },
      { id: "3", a: "r2:b", b: "bat:b" },
      { id: "4", a: "probe:a", b: "r2:a" },
      { id: "5", a: "probe:b", b: "r2:b" },
    ],
  ),
  divider: circuit(
    "divider-probe",
    [
      part({ id: "bat", kind: "battery", value: 9, x: 0, y: 2, label: "9 V" }),
      part({ id: "r1", kind: "resistor", value: 2000, x: 2, y: 1, label: "2 kΩ" }),
      part({ id: "r2", kind: "resistor", value: 1000, x: 5, y: 1, label: "1 kΩ" }),
      part({ id: "probe", kind: "voltmeter", value: 0, x: 5, y: 3, label: "Vout" }),
    ],
    [
      { id: "1", a: "bat:a", b: "r1:a" },
      { id: "2", a: "r1:b", b: "r2:a" },
      { id: "3", a: "r2:b", b: "bat:b" },
      { id: "4", a: "probe:a", b: "r2:a" },
      { id: "5", a: "probe:b", b: "r2:b" },
    ],
  ),
  current: circuit(
    "current-probe",
    [
      part({ id: "bat", kind: "battery", value: 12, x: 0, y: 2, label: "12 V" }),
      part({ id: "probe", kind: "ammeter", value: 0, x: 2, y: 1, label: "probe" }),
      part({ id: "r1", kind: "resistor", value: 1000, x: 5, y: 1, label: "1 kΩ" }),
      part({ id: "r2", kind: "resistor", value: 2000, x: 5, y: 3, label: "2 kΩ" }),
    ],
    [
      { id: "1", a: "bat:a", b: "probe:a" },
      { id: "2", a: "probe:b", b: "r1:a" },
      { id: "3", a: "r1:b", b: "bat:b" },
      { id: "4", a: "bat:a", b: "r2:a" },
      { id: "5", a: "r2:b", b: "bat:b" },
    ],
  ),
  node: circuit(
    "node-probe",
    [
      part({ id: "bat", kind: "battery", value: 12, x: 0, y: 2, label: "12 V" }),
      part({ id: "cord", kind: "resistor", value: 10, x: 2, y: 2, label: "cord 10 Ω" }),
      part({ id: "lamp", kind: "resistor", value: 30, x: 5, y: 0, label: "lamp 30 Ω" }),
      part({ id: "charger", kind: "resistor", value: 60, x: 5, y: 3, label: "60 Ω" }),
      part({ id: "probe", kind: "voltmeter", value: 0, x: 6, y: 0, label: "node" }),
    ],
    [
      { id: "1", a: "bat:a", b: "cord:a" },
      { id: "2", a: "cord:b", b: "lamp:a" },
      { id: "3", a: "cord:b", b: "charger:a" },
      { id: "4", a: "lamp:b", b: "bat:b" },
      { id: "5", a: "charger:b", b: "bat:b" },
      { id: "6", a: "probe:a", b: "lamp:a" },
      { id: "7", a: "probe:b", b: "lamp:b" },
    ],
  ),
  strip: circuit(
    "strip-boss",
    [
      part({ id: "bat", kind: "battery", value: 12, x: 0, y: 2, label: "brick 12 V" }),
      part({ id: "probe", kind: "ammeter", value: 0, x: 2, y: 2, label: "cord current" }),
      part({ id: "cord", kind: "resistor", value: 10, x: 4, y: 1, label: "cord 10 Ω" }),
      part({ id: "lamp", kind: "resistor", value: 30, x: 6, y: 0, label: "lamp 30 Ω" }),
      part({ id: "charger", kind: "resistor", value: 60, x: 6, y: 2, label: "charger 60 Ω" }),
      part({ id: "lights", kind: "resistor", value: 60, x: 6, y: 4, label: "lights 60 Ω" }),
    ],
    [
      { id: "1", a: "bat:a", b: "probe:a" },
      { id: "2", a: "probe:b", b: "cord:a" },
      { id: "3", a: "cord:b", b: "lamp:a" },
      { id: "4", a: "cord:b", b: "charger:a" },
      { id: "5", a: "cord:b", b: "lights:a" },
      { id: "6", a: "lamp:b", b: "bat:b" },
      { id: "7", a: "charger:b", b: "bat:b" },
      { id: "8", a: "lights:b", b: "bat:b" },
    ],
  ),
};

export const KIRCHHOFF_MISSIONS: Record<string, Mission> = {
  "kcl-probe": {
    brief:
      "Place the example: 12 V, a 1 kΩ branch with the ammeter in it, and two 2 kΩ branches beside it. Run. The ammeter is the probe for the prediction you just made. The junction has to add up.",
    ...PROBE_CIRCUITS.kcl,
    check(result) {
      const miss = requireSolved(result, "probe", 0.012, "current", "The 1 kΩ branch should be near 12 mA.");
      if (miss) return miss;
      const battery = result.parts.find((row) => row.kind === "battery");
      if (!battery || !near(Math.abs(battery.current), 0.024)) {
        return { ok: false, message: "The branch probe is close, but the battery current should be near 24 mA: 12 + 6 + 6. Check that both 2 kΩ branches are actually across the battery." };
      }
      return { ok: true, message: "12 mA on the probe, 24 mA out of the battery. The two 2 kΩ branches take 6 mA each. Nothing is left sitting on the node." };
    },
  },
  "kvl-probe": {
    brief:
      "Place the example: 12 V, 100 Ω, then 200 Ω, and a voltmeter across only the 200 Ω. Run and read the probe. The loop has to come back to where it started.",
    ...PROBE_CIRCUITS.kvl,
    check(result) {
      const miss = requireSolved(result, "probe", 8, "voltage", "Across the 200 Ω resistor the probe should read near 8 V.");
      if (miss) return miss;
      return { ok: true, message: "8 V on the 200 Ω, so the 100 Ω is holding the other 4 V. 4 + 8 = 12. The walk closes." };
    },
  },
  "divider-probe": {
    brief:
      "Place the example: 9 V, 2 kΩ on top, 1 kΩ on the bottom, voltmeter across the 1 kΩ only. Run. That meter is Vout.",
    ...PROBE_CIRCUITS.divider,
    check(result) {
      const miss = requireSolved(result, "probe", 3, "voltage", "Vout across the bottom 1 kΩ should be near 3 V, one third of 9 V.");
      if (miss) return miss;
      return { ok: true, message: "3 V on the bottom resistor. The top one has the other 6 V. Same current, voltages in the ratio of the resistances." };
    },
  },
  "current-probe": {
    brief:
      "Place the example: 12 V across 1 kΩ in parallel with 2 kΩ, ammeter in the 1 kΩ branch only. Run and read the probe.",
    ...PROBE_CIRCUITS.current,
    check(result) {
      const miss = requireSolved(result, "probe", 0.012, "current", "The 1 kΩ branch should carry near 12 mA, twice the 2 kΩ branch.");
      if (miss) return miss;
      return { ok: true, message: "12 mA through the easier branch. The 2 kΩ takes 6 mA, and 18 mA leaves the battery. Smaller resistance, larger share." };
    },
  },
  "node-probe": {
    brief:
      "Place the example: 12 V, a 10 Ω cord, then a 30 Ω lamp in parallel with 60 Ω. The voltmeter is across the lamp, which is the node after the cord. Run.",
    ...PROBE_CIRCUITS.node,
    check(result) {
      const miss = requireSolved(result, "probe", 8, "voltage", "The node after the cord should sit near 8 V, not the full 12 V.");
      if (miss) return miss;
      return { ok: true, message: "8 V at the junction. The cord ate the other 4 V. KCL at that node and one voltmeter are the same fact." };
    },
  },
  "strip-boss": {
    brief:
      "The dorm strip: 12 V brick, ammeter, then the 10 Ω cord, then the lamp (30 Ω), the charger (60 Ω), and the fairy lights (60 Ω) all on the far side of the cord. Place the example and Run. The ammeter should agree with the cord current you found on paper.",
    ...PROBE_CIRCUITS.strip,
    check(result) {
      const miss = requireSolved(result, "probe", 0.48, "current", "The cord current should be near 0.48 A (480 mA).");
      if (miss) return miss;
      const lamp = reading(result, "lamp");
      if (!lamp || !near(Math.abs(lamp.voltage), 7.2)) {
        return {
          ok: false,
          message: `The cord current is in the right neighborhood, but the lamp should sit near 7.2 V, not ${lamp ? Math.abs(lamp.voltage).toFixed(2) : "an open"} V. The three loads have to share the node after the cord.`,
        };
      }
      return { ok: true, message: "0.48 A in the cord, 7.2 V on the strip. The lamp takes 0.24 A and each 60 Ω load takes 0.12 A. The paper and the probe are the same circuit." };
    },
  },
};
