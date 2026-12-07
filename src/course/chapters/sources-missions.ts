import { part, type BenchResult, type Part, type Wire } from "../../lib/bench";
import type { Mission } from "../missions";

function near(got: number, expected: number, rel = 0.08): boolean {
  return Math.abs(got - expected) <= Math.max(0.002, Math.abs(expected) * rel);
}

function reading(result: BenchResult, id: string) {
  return result.parts.find((row) => row.id === id);
}

export interface ProbeCircuit {
  id: string;
  parts: Part[];
  wires: Wire[];
}

function circuit(id: string, parts: Part[], wires: Wire[]): ProbeCircuit {
  return { id, parts, wires };
}

/** Fixed circuits the lessons predict. Tests solve these same parts. */
export const SOURCE_PROBES = {
  balance: circuit(
    "balance-probe",
    [
      part({ id: "bat", kind: "battery", value: 12, x: 0, y: 2, label: "12 V" }),
      part({ id: "probe", kind: "ammeter", value: 0, x: 2, y: 2, label: "probe" }),
      part({ id: "r1", kind: "resistor", value: 100, x: 4, y: 1, label: "100 Ω" }),
      part({ id: "r2", kind: "resistor", value: 200, x: 6, y: 1, label: "200 Ω" }),
    ],
    [
      { id: "1", a: "bat:a", b: "probe:a" },
      { id: "2", a: "probe:b", b: "r1:a" },
      { id: "3", a: "r1:b", b: "r2:a" },
      { id: "4", a: "r2:b", b: "bat:b" },
    ],
  ),
  vcvs: circuit(
    "vcvs-probe",
    [
      part({ id: "bat", kind: "battery", value: 12, x: 0, y: 2, label: "12 V" }),
      part({ id: "r", kind: "resistor", value: 100, x: 3, y: 1, label: "100 Ω" }),
      part({ id: "d", kind: "vcvs", value: 0, gain: 2, control: "r", x: 6, y: 1, label: "μ = 2" }),
      part({ id: "probe", kind: "voltmeter", value: 0, x: 3, y: 3, label: "lamp" }),
    ],
    [
      { id: "1", a: "bat:a", b: "r:a" },
      { id: "2", a: "r:b", b: "d:a" },
      { id: "3", a: "d:b", b: "bat:b" },
      { id: "4", a: "probe:a", b: "r:a" },
      { id: "5", a: "probe:b", b: "r:b" },
    ],
  ),
  cccs: circuit(
    "cccs-probe",
    [
      part({ id: "bat", kind: "battery", value: 12, x: 0, y: 1, label: "12 V" }),
      part({ id: "rs", kind: "resistor", value: 1000, x: 3, y: 1, label: "1 kΩ" }),
      part({ id: "d", kind: "cccs", value: 0, gain: 5, control: "rs", x: 3, y: 3, label: "β = 5" }),
      part({ id: "probe", kind: "ammeter", value: 0, x: 5, y: 3, label: "probe" }),
      part({ id: "rl", kind: "resistor", value: 200, x: 7, y: 3, label: "200 Ω" }),
    ],
    [
      { id: "1", a: "bat:a", b: "rs:a" },
      { id: "2", a: "rs:b", b: "bat:b" },
      { id: "3", a: "d:b", b: "probe:a" },
      { id: "4", a: "probe:b", b: "rl:a" },
      { id: "5", a: "rl:b", b: "d:a" },
      { id: "6", a: "d:a", b: "bat:b" },
    ],
  ),
  desk: circuit(
    "desk-boss",
    [
      part({ id: "bat", kind: "battery", value: 10, x: 0, y: 2, label: "10 V" }),
      part({ id: "r", kind: "resistor", value: 100, x: 3, y: 1, label: "lamp" }),
      part({ id: "d", kind: "vcvs", value: 0, gain: 3, control: "r", x: 6, y: 1, label: "gain 3" }),
      part({ id: "probe", kind: "voltmeter", value: 0, x: 3, y: 3, label: "probe" }),
    ],
    [
      { id: "1", a: "bat:a", b: "r:a" },
      { id: "2", a: "r:b", b: "d:a" },
      { id: "3", a: "d:b", b: "bat:b" },
      { id: "4", a: "probe:a", b: "r:a" },
      { id: "5", a: "probe:b", b: "r:b" },
    ],
  ),
};

export const SOURCE_MISSIONS: Record<string, Mission> = {
  "balance-probe": {
    brief:
      "Place the example: 12 V, an ammeter, then 100 Ω in series with 200 Ω. Run. The ammeter is the current you just predicted. The two resistors should share 0.48 W, and the pack should be delivering that same amount.",
    ...SOURCE_PROBES.balance,
    check(result) {
      const probe = reading(result, "probe");
      const current = Math.abs(probe?.current ?? 0);
      if (!probe || !near(current, 0.04)) {
        return {
          ok: false,
          message: `The series current should be near 40 mA. The meter is showing ${probe ? `${(current * 1000).toFixed(1)} mA` : "nothing"}.`,
        };
      }
      const heat = result.parts.filter((row) => row.kind === "resistor").reduce((sum, row) => sum + row.power, 0);
      if (!near(heat, 0.48, 0.12)) {
        return { ok: false, message: "The current is close, but the resistor heat should add to about 0.48 W. Check both resistances." };
      }
      return { ok: true, message: "40 mA, and 0.48 W of heat. The pack delivers that same 0.48 W, so the signed absorbed sum is zero." };
    },
  },
  "vcvs-probe": {
    brief:
      "Place the example: 12 V, a 100 Ω resistor, and a VCVS of gain 2 that listens to that resistor. The diamond's plus faces the resistor. The voltmeter is across the resistor only. Run.",
    ...SOURCE_PROBES.vcvs,
    check(result) {
      const probe = reading(result, "probe");
      const voltage = Math.abs(probe?.voltage ?? 0);
      if (!probe || !near(voltage, 4, 0.08)) {
        return {
          ok: false,
          message: `The resistor should sit near 4 V, with the diamond holding the other 8 V. The meter shows ${probe ? `${voltage.toFixed(2)} V` : "nothing"}.`,
        };
      }
      const diamond = reading(result, "d");
      if (!diamond || !near(Math.abs(diamond.voltage), 8, 0.08)) {
        return { ok: false, message: "The resistor voltage is close, but the diamond should be near 8 V. The gain is 2, so the diamond is twice the resistor." };
      }
      return { ok: true, message: "4 V on the resistor, 8 V on the diamond. 4 + 8 = 12. The gain listened to the resistor and KVL still closed." };
    },
  },
  "cccs-probe": {
    brief:
      "Place the example: 12 V across a 1 kΩ sense resistor, and a CCCS of gain 5 that copies that current into a 200 Ω load. The ammeter is in the load, not in the sense branch. Run.",
    ...SOURCE_PROBES.cccs,
    check(result) {
      const probe = reading(result, "probe");
      const current = Math.abs(probe?.current ?? 0);
      if (!probe || !near(current, 0.06)) {
        return {
          ok: false,
          message: `The load should carry near 60 mA, five times the 12 mA sense current. The meter shows ${probe ? `${(current * 1000).toFixed(1)} mA` : "nothing"}.`,
        };
      }
      const load = reading(result, "rl");
      if (!load || !near(Math.abs(load.voltage), 12, 0.08)) {
        return { ok: false, message: "The load current is close, but 60 mA through 200 Ω should be near 12 V across the load." };
      }
      return { ok: true, message: "60 mA in the load, 12 V across it. The sense branch is still just 12 mA. The diamond did the multiplying." };
    },
  },
  "desk-boss": {
    brief:
      "The practice amp: a 10 V brick, the 100 Ω lamp, and a VCVS of gain 3 that listens to the lamp. The diamond's plus faces the lamp. The voltmeter is across the lamp only. Run. It should match the lamp voltage from the paper solution.",
    ...SOURCE_PROBES.desk,
    check(result) {
      const probe = reading(result, "probe");
      const voltage = Math.abs(probe?.voltage ?? 0);
      if (!probe || !near(voltage, 2.5, 0.08)) {
        return {
          ok: false,
          message: `The lamp should sit near 2.5 V. The meter shows ${probe ? `${voltage.toFixed(2)} V` : "nothing"}. Gain 3 means the diamond holds three times the lamp.`,
        };
      }
      const lamp = reading(result, "r");
      if (!lamp || !near(lamp.power, 0.0625, 0.12)) {
        return { ok: false, message: "The voltage is close, but the lamp should absorb about 62.5 mW. Check that the resistor is 100 Ω." };
      }
      const delivered = result.parts.find((row) => row.kind === "battery");
      const absorbed = result.parts
        .filter((row) => row.kind === "resistor" || row.kind === "vcvs")
        .reduce((sum, row) => sum + row.power, 0);
      const sourceAbsorbed = delivered ? -delivered.voltage * delivered.current : NaN;
      if (!near(absorbed + sourceAbsorbed, 0, 0.15) && Math.abs(absorbed + sourceAbsorbed) > 0.02) {
        return { ok: false, message: "The lamp voltage is right, but the absorbed powers are not canceling. The brick, the lamp, and the diamond have to sum to zero." };
      }
      return { ok: true, message: "2.5 V on the lamp, about 62.5 mW of heat. The diamond holds 7.5 V. The signed powers close." };
    },
  },
};
