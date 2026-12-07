import { describe, expect, it } from "vitest";
import {
  rcChargeCurrent,
  rcChargeVoltage,
  rcDischargeVoltage,
  simulateTransient,
  solveDC,
  type Circuit,
} from "./solver";

function expectNear(got: number | undefined, expected: number, digits = 6) {
  expect(got).toBeCloseTo(expected, digits);
}

describe("solveDC", () => {
  it("solves a single resistor on a voltage source", () => {
    const circuit: Circuit = {
      ground: "0",
      elements: [
        { id: "v", kind: "V", plus: "p", minus: "0", volts: 10 },
        { id: "r", kind: "R", a: "p", b: "0", ohms: 100 },
      ],
    };
    const solved = solveDC(circuit);
    expect(solved.ok).toBe(true);
    if (!solved.ok) return;
    expectNear(solved.nodes.p, 10);
    expectNear(solved.currents.r, 0.1);
    expectNear(solved.currents.v, 0.1);
  });

  it("splits voltage in series and current in parallel", () => {
    const series: Circuit = {
      ground: "0",
      elements: [
        { id: "v", kind: "V", plus: "top", minus: "0", volts: 12 },
        { id: "r1", kind: "R", a: "top", b: "mid", ohms: 100 },
        { id: "r2", kind: "R", a: "mid", b: "0", ohms: 200 },
      ],
    };
    const s = solveDC(series);
    expect(s.ok).toBe(true);
    if (!s.ok) return;
    expectNear(s.currents.r1, 0.04);
    expectNear(s.nodes.mid, 8);

    const parallel: Circuit = {
      ground: "0",
      elements: [
        { id: "v", kind: "V", plus: "top", minus: "0", volts: 10 },
        { id: "a", kind: "R", a: "top", b: "0", ohms: 100 },
        { id: "b", kind: "R", a: "top", b: "0", ohms: 100 },
      ],
    };
    const p = solveDC(parallel);
    expect(p.ok).toBe(true);
    if (!p.ok) return;
    expectNear(p.currents.a, 0.1);
    expectNear(p.currents.b, 0.1);
    expectNear(p.currents.v, 0.2);
  });

  it("solves a series resistor feeding two parallel resistors", () => {
    const circuit: Circuit = {
      ground: "0",
      elements: [
        { id: "v", kind: "V", plus: "top", minus: "0", volts: 12 },
        { id: "r1", kind: "R", a: "top", b: "mid", ohms: 100 },
        { id: "r2", kind: "R", a: "mid", b: "0", ohms: 200 },
        { id: "r3", kind: "R", a: "mid", b: "0", ohms: 200 },
      ],
    };
    const solved = solveDC(circuit);
    expect(solved.ok).toBe(true);
    if (!solved.ok) return;
    expectNear(solved.currents.r1, 0.06);
    expectNear(solved.nodes.mid, 6);
    expectNear(solved.currents.r2, 0.03);
    expectNear(solved.currents.r3, 0.03);
  });

  it("honors an ideal current source and an open or closed switch", () => {
    const current: Circuit = {
      ground: "0",
      elements: [
        { id: "i", kind: "I", from: "0", to: "n", amps: 0.02 },
        { id: "r", kind: "R", a: "n", b: "0", ohms: 500 },
      ],
    };
    const c = solveDC(current);
    expect(c.ok).toBe(true);
    if (!c.ok) return;
    expectNear(c.nodes.n, 10);

    const open: Circuit = {
      ground: "0",
      elements: [
        { id: "v", kind: "V", plus: "p", minus: "0", volts: 9 },
        { id: "s", kind: "S", a: "p", b: "m", closed: false },
        { id: "r", kind: "R", a: "m", b: "0", ohms: 100 },
      ],
    };
    const o = solveDC(open);
    expect(o.ok).toBe(true);
    if (!o.ok) return;
    expectNear(o.currents.r, 0, 8);

    const closed: Circuit = {
      ground: "0",
      elements: [
        { id: "v", kind: "V", plus: "p", minus: "0", volts: 9 },
        { id: "s", kind: "S", a: "p", b: "m", closed: true },
        { id: "r", kind: "R", a: "m", b: "0", ohms: 100 },
      ],
    };
    const cl = solveDC(closed);
    expect(cl.ok).toBe(true);
    if (!cl.ok) return;
    expect(cl.currents.r).toBeCloseTo(0.09, 3);
  });

  it("reports a floating network instead of inventing voltages", () => {
    const floating = solveDC({
      ground: "0",
      elements: [{ id: "r", kind: "R", a: "a", b: "b", ohms: 10 }],
    });
    expect(floating.ok).toBe(false);
  });
});

describe("RC transients", () => {
  it("matches the charging exponential within a few percent", () => {
    const r = 10_000;
    const c = 100e-6;
    const vs = 5;
    const tau = r * c;
    const dt = tau / 200;
    const steps = 200;
    const sim = simulateTransient(
      {
        ground: "0",
        elements: [
          { id: "v", kind: "V", plus: "src", minus: "0", volts: vs },
          { id: "r", kind: "R", a: "src", b: "mid", ohms: r },
          { id: "c", kind: "C", a: "mid", b: "0", farads: c, volts0: 0 },
        ],
      },
      dt,
      steps,
    );
    expect(sim.ok).toBe(true);
    if (!sim.ok) return;
    const last = sim.samples[sim.samples.length - 1]!;
    expect(last.t).toBeCloseTo(tau);
    const analytic = rcChargeVoltage(vs, r, c, tau);
    expect(last.capacitorVolts.c).toBeCloseTo(analytic, 1);
    expect(last.currents.r).toBeCloseTo(rcChargeCurrent(vs, r, c, tau), 2);
    expect(analytic).toBeCloseTo(vs * (1 - Math.exp(-1)), 6);
  });

  it("matches a discharge curve", () => {
    const r = 1000;
    const c = 1e-3;
    const v0 = 5;
    const dt = 0.0005;
    const steps = 200;
    const t = dt * steps;
    const sim = simulateTransient(
      {
        ground: "0",
        elements: [
          { id: "r", kind: "R", a: "n", b: "0", ohms: r },
          { id: "c", kind: "C", a: "n", b: "0", farads: c, volts0: v0 },
        ],
      },
      dt,
      steps,
    );
    expect(sim.ok).toBe(true);
    if (!sim.ok) return;
    const last = sim.samples[sim.samples.length - 1]!;
    expect(last.nodes.n).toBeCloseTo(rcDischargeVoltage(v0, r, c, t), 2);
  });
});
