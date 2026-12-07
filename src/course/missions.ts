import { KIRCHHOFF_MISSIONS } from "./chapters/kirchhoff-missions";
import { SOURCE_MISSIONS } from "./chapters/sources-missions";
import { buildAndSolve, part, type BenchResult, type Part, type Wire } from "../lib/bench";

export interface Mission {
  id: string;
  brief: string;
  parts: Part[];
  wires: Wire[];
  check: (result: BenchResult) => { ok: boolean; message: string };
}

function near(got: number, expected: number, rel = 0.08): boolean {
  return Math.abs(got - expected) <= Math.max(0.002, Math.abs(expected) * rel);
}

export const MISSIONS: Record<string, Mission> = {
  ohm: {
    id: "ohm",
    brief: "Place one battery set to 9 V and one resistor set to 1500 Ω. Wire them into a single loop: battery positive to one end of the resistor, the other end back to battery negative. Press Run.",
    parts: [part({ id: "bat", kind: "battery", value: 9, x: 1, y: 1 }), part({ id: "r", kind: "resistor", value: 1500, x: 4, y: 1 })],
    wires: [
      { id: "w1", a: "bat:a", b: "r:a" },
      { id: "w2", a: "r:b", b: "bat:b" },
    ],
    check(result) {
      const batteries = result.parts.filter((p) => p.kind === "battery");
      const resistors = result.parts.filter((p) => p.kind === "resistor");
      if (batteries.length !== 1 || resistors.length !== 1) {
        return { ok: false, message: "This one wants a single battery and a single resistor. Extra parts are fine later." };
      }
      const battery = batteries[0]!;
      const resistor = resistors[0]!;
      if (!near(Math.abs(battery.voltage), 9, 0.03)) {
        return { ok: false, message: `The battery is reading ${battery.voltage.toFixed(2)} V across its terminals. Set it to 9 V in the inspector.` };
      }
      if (Math.abs(resistor.current) < 1e-6) {
        return { ok: false, message: "No current is flowing. The loop isn't closed. Each resistor pin needs a wire to a battery pin." };
      }
      const implied = Math.abs(resistor.voltage / resistor.current);
      if (!near(implied, 1500, 0.05)) {
        return {
          ok: false,
          message: `The resistor is behaving like ${implied.toFixed(0)} Ω. Set it to 1500 Ω (that's 1.5 kΩ).`,
        };
      }
      return { ok: true, message: `Run agrees: about ${(resistor.current * 1000).toFixed(2)} mA. The meter and Ohm's law are the same fact.` };
    },
  },
  "target-current": {
    id: "target-current",
    brief: "One battery, one resistor, nothing else in the loop. Choose the values so the current is between 15 mA and 25 mA. A 9 V battery with something near 450 Ω is one answer, not the only one.",
    parts: [],
    wires: [],
    check(result) {
      const batteries = result.parts.filter((p) => p.kind === "battery");
      const resistors = result.parts.filter((p) => p.kind === "resistor");
      if (batteries.length !== 1 || resistors.length < 1) {
        return { ok: false, message: "Use one battery and at least one resistor, wired so current actually flows." };
      }
      const current = Math.abs(batteries[0]!.current);
      const mA = current * 1000;
      if (current < 1e-6) return { ok: false, message: "The loop is open. Wire both ends." };
      if (mA < 15 || mA > 25) {
        return {
          ok: false,
          message: `Current is ${mA.toFixed(2)} mA. The window is 15 to 25 mA. If the battery stays put, raise R to lower the current, or the other way around.`,
        };
      }
      return { ok: true, message: `${mA.toFixed(2)} mA sits in the window. That's a resistor chosen on purpose, not a resistor that happened to be in the drawer.` };
    },
  },
  heat: {
    id: "heat",
    brief: "Put a 12 V battery across a 220 Ω resistor, as a single loop. Run it, and read the power. Then you can trust the joules in the problem beside it.",
    parts: [part({ id: "bat", kind: "battery", value: 12, x: 1, y: 1 }), part({ id: "r", kind: "resistor", value: 220, x: 4, y: 1 })],
    wires: [
      { id: "w1", a: "bat:a", b: "r:a" },
      { id: "w2", a: "r:b", b: "bat:b" },
    ],
    check(result) {
      const resistor = result.parts.find((p) => p.kind === "resistor");
      if (!resistor || Math.abs(resistor.current) < 1e-6) {
        return { ok: false, message: "No resistor current yet. Close the loop and press Run." };
      }
      const expected = (12 * 12) / 220;
      if (!near(resistor.power, expected, 0.12)) {
        return {
          ok: false,
          message: `Power is ${resistor.power.toFixed(3)} W. For 12 V on 220 Ω it should be near ${(expected * 1000).toFixed(0)} mW. Check both values.`,
        };
      }
      return { ok: true, message: `About ${(resistor.power * 1000).toFixed(0)} mW, all of it heat. Leave it running in your head for a minute and the energy problem is just this number times 60.` };
    },
  },
  combo: {
    id: "combo",
    brief: "Build the boss circuit: 12 V battery, 100 Ω in series, then 200 Ω in parallel with 200 Ω. The two 200 Ω resistors must both connect to the free end of the 100 Ω and both return to battery negative. Run. The pair should sit near 6 V.",
    parts: [
      part({ id: "bat", kind: "battery", value: 12, x: 0, y: 2 }),
      part({ id: "rs", kind: "resistor", value: 100, x: 2, y: 1 }),
      part({ id: "ra", kind: "resistor", value: 200, x: 5, y: 0 }),
      part({ id: "rb", kind: "resistor", value: 200, x: 5, y: 3 }),
    ],
    wires: [
      { id: "1", a: "bat:a", b: "rs:a" },
      { id: "2", a: "rs:b", b: "ra:a" },
      { id: "3", a: "rs:b", b: "rb:a" },
      { id: "4", a: "ra:b", b: "bat:b" },
      { id: "5", a: "rb:b", b: "bat:b" },
    ],
    check(result) {
      const hundred = result.parts.filter((p) => p.kind === "resistor" && near(Math.abs(p.voltage * p.current) > 0 ? Math.abs(p.voltage / p.current) : 0, 100, 0.08));
      const pairVolts = result.parts.filter((p) => p.kind === "resistor" && near(Math.abs(p.voltage), 6, 0.12));
      if (hundred.length < 1 || pairVolts.length < 2) {
        return {
          ok: false,
          message: "Not the reduction yet. You want about 60 mA through the 100 Ω resistor and about 6 V across each 200 Ω branch. Load the preset if the wiring is the thing in the way, then change one value and watch it break.",
        };
      }
      return { ok: true, message: "6 V on the pair, just like the paper version. The bench didn't use a new law. It used the same two." };
    },
  },
  rc: {
    id: "rc",
    brief: "A 5 V battery, a 10 kΩ resistor, and a 100 µF capacitor in series. Press Watch the curve. One time constant is 1 second, and the capacitor should be near 3.16 V there.",
    parts: [
      part({ id: "bat", kind: "battery", value: 5, x: 0, y: 2 }),
      part({ id: "r", kind: "resistor", value: 10000, x: 3, y: 1 }),
      part({ id: "c", kind: "capacitor", value: 100e-6, x: 5, y: 2 }),
    ],
    wires: [
      { id: "1", a: "bat:a", b: "r:a" },
      { id: "2", a: "r:b", b: "c:a" },
      { id: "3", a: "c:b", b: "bat:b" },
    ],
    check(result) {
      const samples = result.samples;
      if (!samples?.length) {
        return { ok: false, message: "DC Run treats a capacitor as an open circuit, which is the steady state. Press Watch the curve to integrate the transient." };
      }
      const atTau = samples.reduce((best, s) => (Math.abs(s.t - 1) < Math.abs(best.t - 1) ? s : best), samples[0]!);
      const vc = atTau.capacitorVolts.c ?? Object.values(atTau.capacitorVolts)[0] ?? 0;
      if (!near(vc, 5 * (1 - Math.exp(-1)), 0.08)) {
        return { ok: false, message: `At t ≈ ${atTau.t.toFixed(2)} s the capacitor is at ${vc.toFixed(2)} V. With 10 kΩ and 100 µF it should be near 3.16 V. Check the part values.` };
      }
      return { ok: true, message: `At one time constant the capacitor is at ${vc.toFixed(2)} V. That's the 63% you can get from 1 − e⁻¹ without a solver.` };
    },
  },
  ...KIRCHHOFF_MISSIONS,
  ...SOURCE_MISSIONS,
};

export function presetResult(mission: Mission): BenchResult | { ok: false; error: string } {
  return buildAndSolve(mission.parts, mission.wires, mission.id === "rc" ? { dt: 1 / 40, steps: 80 } : undefined);
}
