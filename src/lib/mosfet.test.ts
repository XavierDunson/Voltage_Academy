import { describe, expect, it } from "vitest";
import { solveDC } from "./solver";
import {
  cmosInverterStatic,
  mosfetDrainBias,
  mosfetLowSideSwitch,
  mosfetRegionAndId,
} from "./mosfet";

describe("mosfetRegionAndId", () => {
  it("handles cutoff for vgs <= vth including negative vgs and exact threshold", () => {
    const below = mosfetRegionAndId(0.5, 5, 1.2, 2e-3);
    expect(below.region).toBe("cutoff");
    expect(below.vovV).toBeCloseTo(-0.7, 12);
    expect(below.idA).toBe(0);
    expect(below.rdsOnTriodeOhm).toBe(Infinity);

    const negGate = mosfetRegionAndId(-2, 0, 1.0, 5e-3);
    expect(negGate.region).toBe("cutoff");
    expect(negGate.vovV).toBeCloseTo(-3, 12);
    expect(Object.is(negGate.idA, 0)).toBe(true);
    expect(negGate.rdsOnTriodeOhm).toBe(Infinity);

    const atThreshold = mosfetRegionAndId(1.5, 3.3, 1.5, 4e-3);
    expect(atThreshold.region).toBe("cutoff");
    expect(Object.is(atThreshold.vovV, 0)).toBe(true);
    expect(Object.is(atThreshold.idA, 0)).toBe(true);
    expect(atThreshold.rdsOnTriodeOhm).toBe(Infinity);
  });

  it("computes triode current and deep-triode resistance for 0 <= vds < vov", () => {
    const zeroVds = mosfetRegionAndId(3.0, -0, 1.0, 2e-3);
    expect(zeroVds.region).toBe("triode");
    expect(zeroVds.vovV).toBeCloseTo(2.0, 12);
    expect(Object.is(zeroVds.idA, 0)).toBe(true);
    expect(zeroVds.rdsOnTriodeOhm).toBeCloseTo(250, 12);

    const triode = mosfetRegionAndId(3.0, 0.5, 1.0, 2e-3);
    // id = 2e-3 * (2 * 0.5 - 0.5 * 0.25) = 2e-3 * 0.875 = 1.75 mA
    expect(triode.region).toBe("triode");
    expect(triode.vovV).toBeCloseTo(2.0, 12);
    expect(triode.idA).toBeCloseTo(1.75e-3, 12);
    expect(triode.rdsOnTriodeOhm).toBeCloseTo(250, 12);

    // Small-Vds resistance Vds / Id approaches rdsOnTriodeOhm
    const deepTriode = mosfetRegionAndId(5.0, 1e-7, 1.0, 5e-3);
    expect(deepTriode.region).toBe("triode");
    expect(1e-7 / deepTriode.idA).toBeCloseTo(deepTriode.rdsOnTriodeOhm, 5);
  });

  it("computes saturation current for vds >= vov and preserves continuity at vds = vov", () => {
    const boundary = mosfetRegionAndId(3.0, 2.0, 1.0, 2e-3);
    expect(boundary.region).toBe("saturation");
    expect(boundary.vovV).toBeCloseTo(2.0, 12);
    expect(boundary.idA).toBeCloseTo(4e-3, 12);
    expect(boundary.rdsOnTriodeOhm).toBeCloseTo(250, 12);

    const deepSat = mosfetRegionAndId(3.0, 10.0, 1.0, 2e-3);
    expect(deepSat.region).toBe("saturation");
    expect(deepSat.idA).toBeCloseTo(boundary.idA, 12);

    // Quadratic scaling with overdrive voltage
    const doubledVov = mosfetRegionAndId(5.0, 10.0, 1.0, 2e-3);
    expect(doubledVov.idA).toBeCloseTo(4 * deepSat.idA, 12);

    // Continuity at vds = vov across several operating points
    const points = [
      { vgs: 2.2, vth: 0.7, kn: 1.5e-3 },
      { vgs: 3.3, vth: 1.0, kn: 8e-3 },
      { vgs: 5.0, vth: 1.8, kn: 5e-4 },
      { vgs: 10.0, vth: 2.5, kn: 2.5e-2 },
    ];
    for (const p of points) {
      const vov = p.vgs - p.vth;
      const eps = 1e-8;
      const left = mosfetRegionAndId(p.vgs, vov - eps, p.vth, p.kn);
      const exact = mosfetRegionAndId(p.vgs, vov, p.vth, p.kn);
      const right = mosfetRegionAndId(p.vgs, vov + eps, p.vth, p.kn);

      expect(left.region).toBe("triode");
      expect(exact.region).toBe("saturation");
      expect(right.region).toBe("saturation");
      expect(Math.abs(left.idA - exact.idA)).toBeLessThan(1e-12);
      expect(exact.idA).toBeCloseTo(right.idA, 12);
      expect(left.rdsOnTriodeOhm).toBeCloseTo(exact.rdsOnTriodeOhm, 12);
    }
  });

  it("rejects invalid domain arguments and non-finite inputs", () => {
    expect(() => mosfetRegionAndId(Number.NaN, 1, 1, 1e-3)).toThrow();
    expect(() => mosfetRegionAndId(2, Number.POSITIVE_INFINITY, 1, 1e-3)).toThrow();
    expect(() => mosfetRegionAndId(2, -0.01, 1, 1e-3)).toThrow();
    expect(() => mosfetRegionAndId(2, 1, 0, 1e-3)).toThrow();
    expect(() => mosfetRegionAndId(2, 1, -1, 1e-3)).toThrow();
    expect(() => mosfetRegionAndId(2, 1, Number.NaN, 1e-3)).toThrow();
    expect(() => mosfetRegionAndId(2, 1, 1, 0)).toThrow();
    expect(() => mosfetRegionAndId(2, 1, 1, -1e-3)).toThrow();
    expect(() => mosfetRegionAndId(2, 1, 1, Number.POSITIVE_INFINITY)).toThrow();
    expect(() => mosfetRegionAndId(1e200, 1, 1, 1e200)).toThrow();
  });
});

describe("mosfetDrainBias", () => {
  it("solves cutoff when vgs <= vth", () => {
    const cut = mosfetDrainBias(5, 0.75, 1000, 1.0, 2e-3);
    expect(cut).toEqual({
      region: "cutoff",
      vovV: -0.25,
      idA: 0,
      vdsV: 5,
      pMosfetW: 0,
    });

    const atVth = mosfetDrainBias(12, 1.5, 2200, 1.5, 4e-3);
    expect(atVth.region).toBe("cutoff");
    expect(Object.is(atVth.vovV, 0)).toBe(true);
    expect(Object.is(atVth.idA, 0)).toBe(true);
    expect(atVth.vdsV).toBe(12);
    expect(Object.is(atVth.pMosfetW, 0)).toBe(true);
  });

  it("solves saturation including the exact saturation-triode boundary", () => {
    // vov = 2 V, idSat = 0.5 * 1e-3 * 4 = 2 mA, vds = 10 - 2mA * 2k = 6 V >= 2 V
    const sat = mosfetDrainBias(10, 3, 2000, 1, 1e-3);
    expect(sat.region).toBe("saturation");
    expect(sat.vovV).toBeCloseTo(2, 12);
    expect(sat.idA).toBeCloseTo(2e-3, 12);
    expect(sat.vdsV).toBeCloseTo(6, 12);
    expect(sat.pMosfetW).toBeCloseTo(12e-3, 12);

    // Exact boundary: vdd = 5, vov = 2, idSat = 2 mA, rd = 1500 => vds = 2 V = vov
    const edge = mosfetDrainBias(5, 3, 1500, 1, 1e-3);
    expect(edge.region).toBe("saturation");
    expect(edge.idA).toBeCloseTo(2e-3, 12);
    expect(edge.vdsV).toBeCloseTo(2, 12);
    expect(edge.pMosfetW).toBeCloseTo(4e-3, 12);
  });

  it("solves triode quadratic and satisfies KVL and square-law identities to < 1e-12", () => {
    // Analytic example: vdd = 5, vgs = 5, vth = 1 (vov = 4), rd = 1000, kn = 1e-3
    // 0.5*vds^2 - 5*vds + 5 = 0 => vds = 5 - sqrt(15)
    const triode = mosfetDrainBias(5, 5, 1000, 1, 1e-3);
    const expectedVds = 5 - Math.sqrt(15);
    const expectedId = (5 - expectedVds) / 1000;
    expect(triode.region).toBe("triode");
    expect(triode.vovV).toBeCloseTo(4, 12);
    expect(triode.vdsV).toBeCloseTo(expectedVds, 12);
    expect(triode.idA).toBeCloseTo(expectedId, 12);
    expect(triode.pMosfetW).toBeCloseTo(expectedId * expectedVds, 12);

    const sweep = [
      // Saturation cases
      { vdd: 12, vgs: 2.5, rd: 1000, vth: 1.0, kn: 1e-3 },
      { vdd: 24, vgs: 5.0, rd: 500, vth: 1.5, kn: 2e-3 },
      // Triode across small, moderate, and large rd * kn * vov
      { vdd: 5, vgs: 5.0, rd: 1000, vth: 1.0, kn: 1e-3 },
      { vdd: 3.3, vgs: 3.3, rd: 4700, vth: 0.8, kn: 5e-3 },
      { vdd: 10, vgs: 8.0, rd: 2200, vth: 2.0, kn: 1.5e-2 },
      { vdd: 5, vgs: 10.0, rd: 1e-4, vth: 1.0, kn: 1e-5 }, // ultra-small rd * kn * vov
      { vdd: 12, vgs: 4.0, rd: 1e6, vth: 1.0, kn: 1.0 }, // very large rd * kn * vov
      { vdd: 5, vgs: 3.0, rd: 1500.001, vth: 1.0, kn: 1e-3 }, // just past saturation boundary
    ];

    for (const c of sweep) {
      const bias = mosfetDrainBias(c.vdd, c.vgs, c.rd, c.vth, c.kn);
      expect(bias.region).not.toBe("cutoff");
      expect(bias.vdsV).toBeGreaterThan(0);
      expect(bias.vdsV).toBeLessThan(c.vdd);

      // KVL: Vdd - Id * Rd - Vds = 0
      const kvlResidual = Math.abs(c.vdd - bias.idA * c.rd - bias.vdsV);
      expect(kvlResidual).toBeLessThan(1e-12);

      // Square-law identity via mosfetRegionAndId at solved vdsV
      const regionCheck = mosfetRegionAndId(c.vgs, bias.vdsV, c.vth, c.kn);
      expect(regionCheck.region).toBe(bias.region);
      expect(Math.abs(bias.idA - regionCheck.idA)).toBeLessThan(1e-12);

      if (bias.region === "triode") {
        expect(bias.vdsV).toBeLessThan(bias.vovV);
        const triodeLawId = c.kn * (bias.vovV * bias.vdsV - 0.5 * bias.vdsV * bias.vdsV);
        expect(Math.abs(bias.idA - triodeLawId)).toBeLessThan(1e-12);
      } else {
        expect(bias.vdsV).toBeGreaterThanOrEqual(bias.vovV);
        const satLawId = 0.5 * c.kn * bias.vovV * bias.vovV;
        expect(Math.abs(bias.idA - satLawId)).toBeLessThan(1e-12);
      }

      // Power conservation: Vdd * Id = Id^2 * Rd + Id * Vds
      const powerResidual = Math.abs(c.vdd * bias.idA - (bias.idA * bias.idA * c.rd + bias.pMosfetW));
      expect(powerResidual).toBeLessThan(1e-12);
    }

    // Continuity across saturation -> triode boundary as rd increases past critical Rd
    const vdd = 5;
    const vgs = 3;
    const vth = 1;
    const kn = 1e-3;
    const rdCrit = 1500;
    const justSat = mosfetDrainBias(vdd, vgs, rdCrit, vth, kn);
    const justTriode = mosfetDrainBias(vdd, vgs, rdCrit + 1e-6, vth, kn);
    expect(justSat.region).toBe("saturation");
    expect(justTriode.region).toBe("triode");
    expect(Math.abs(justTriode.vdsV - justSat.vdsV)).toBeLessThan(1e-8);
    expect(Math.abs(justTriode.idA - justSat.idA)).toBeLessThan(1e-11);
  });

  it("rejects invalid domain arguments and non-finite inputs", () => {
    expect(() => mosfetDrainBias(0, 3, 1000, 1, 1e-3)).toThrow();
    expect(() => mosfetDrainBias(-5, 3, 1000, 1, 1e-3)).toThrow();
    expect(() => mosfetDrainBias(Number.NaN, 3, 1000, 1, 1e-3)).toThrow();
    expect(() => mosfetDrainBias(5, Number.POSITIVE_INFINITY, 1000, 1, 1e-3)).toThrow();
    expect(() => mosfetDrainBias(5, 3, 0, 1, 1e-3)).toThrow();
    expect(() => mosfetDrainBias(5, 3, -100, 1, 1e-3)).toThrow();
    expect(() => mosfetDrainBias(5, 3, 1000, 0, 1e-3)).toThrow();
    expect(() => mosfetDrainBias(5, 3, 1000, -1, 1e-3)).toThrow();
    expect(() => mosfetDrainBias(5, 3, 1000, 1, 0)).toThrow();
    expect(() => mosfetDrainBias(5, 3, 1000, 1, -1e-3)).toThrow();
    expect(() => mosfetDrainBias(5, 1e200, 1e200, 1, 1e200)).toThrow();
  });
});

describe("mosfetLowSideSwitch", () => {
  it("computes load current, on-state drop, power dissipation, and efficiency including rdsOn = 0", () => {
    const sw = mosfetLowSideSwitch(12, 4, 1);
    expect(sw.iLoadA).toBeCloseTo(2.4, 12);
    expect(sw.vdsOnV).toBeCloseTo(2.4, 12);
    expect(sw.pMosfetW).toBeCloseTo(5.76, 12);
    expect(sw.pLoadW).toBeCloseTo(23.04, 12);
    expect(sw.efficiencyPct).toBeCloseTo(80, 12);

    const ideal = mosfetLowSideSwitch(24, 12, -0);
    expect(ideal.iLoadA).toBeCloseTo(2, 12);
    expect(Object.is(ideal.vdsOnV, 0)).toBe(true);
    expect(Object.is(ideal.pMosfetW, 0)).toBe(true);
    expect(ideal.pLoadW).toBeCloseTo(48, 12);
    expect(ideal.efficiencyPct).toBeCloseTo(100, 12);
  });

  it("cross-checks against solveDC across power-MOSFET and resistive-load cases", () => {
    const cases = [
      { vdd: 12, rLoad: 4, rdsOn: 0.05 },
      { vdd: 24, rLoad: 120, rdsOn: 0.4 },
      { vdd: 5, rLoad: 100, rdsOn: 10 },
      { vdd: 48, rLoad: 16, rdsOn: 0.12 },
    ];

    for (const c of cases) {
      const got = mosfetLowSideSwitch(c.vdd, c.rLoad, c.rdsOn);
      const solved = solveDC({
        ground: "gnd",
        elements: [
          { id: "vdd", kind: "V", plus: "vdd", minus: "gnd", volts: c.vdd },
          { id: "rLoad", kind: "R", a: "vdd", b: "drain", ohms: c.rLoad },
          { id: "rdsOn", kind: "R", a: "drain", b: "gnd", ohms: c.rdsOn },
        ],
      });

      expect(solved.ok).toBe(true);
      if (!solved.ok) throw new Error(solved.error);

      const drainV = solved.nodes.drain!;
      const iLoop = solved.currents.rLoad!;
      expect(got.iLoadA).toBeCloseTo(iLoop, 10);
      expect(got.iLoadA).toBeCloseTo(solved.currents.rdsOn!, 10);
      expect(got.vdsOnV).toBeCloseTo(drainV, 10);
      expect(got.pLoadW).toBeCloseTo(iLoop * (c.vdd - drainV), 10);
      expect(got.pMosfetW).toBeCloseTo(iLoop * drainV, 10);
      expect(got.pLoadW + got.pMosfetW).toBeCloseTo(c.vdd * solved.currents.vdd!, 10);
      expect(got.efficiencyPct).toBeCloseTo(((c.vdd - drainV) / c.vdd) * 100, 10);
    }

    // Closed ideal switch element in solveDC (1e-4 ohm switch model)
    const closedSwitchSolved = solveDC({
      ground: "gnd",
      elements: [
        { id: "vdd", kind: "V", plus: "vdd", minus: "gnd", volts: 12 },
        { id: "rLoad", kind: "R", a: "vdd", b: "drain", ohms: 6 },
        { id: "fet", kind: "S", a: "drain", b: "gnd", closed: true },
      ],
    });
    expect(closedSwitchSolved.ok).toBe(true);
    if (!closedSwitchSolved.ok) throw new Error(closedSwitchSolved.error);
    const matchingSwitch = mosfetLowSideSwitch(12, 6, 1e-4);
    expect(matchingSwitch.iLoadA).toBeCloseTo(closedSwitchSolved.currents.rLoad!, 10);
    expect(matchingSwitch.vdsOnV).toBeCloseTo(closedSwitchSolved.nodes.drain!, 10);
  });

  it("rejects invalid arguments, non-finite values, and numeric overflow", () => {
    expect(() => mosfetLowSideSwitch(0, 10, 0.1)).toThrow();
    expect(() => mosfetLowSideSwitch(-12, 10, 0.1)).toThrow();
    expect(() => mosfetLowSideSwitch(12, 0, 0.1)).toThrow();
    expect(() => mosfetLowSideSwitch(12, -10, 0.1)).toThrow();
    expect(() => mosfetLowSideSwitch(12, 10, -0.01)).toThrow();
    expect(() => mosfetLowSideSwitch(Number.NaN, 10, 0.1)).toThrow();
    expect(() => mosfetLowSideSwitch(12, Number.POSITIVE_INFINITY, 0.1)).toThrow();
    expect(() => mosfetLowSideSwitch(12, 10, Number.POSITIVE_INFINITY)).toThrow();
    expect(() => mosfetLowSideSwitch(1e308, 1, 0)).toThrow();
  });
});

describe("cmosInverterStatic", () => {
  it("transitions cleanly from logic-HIGH output through both-conducting midpoint to logic-LOW output", () => {
    const vdd = 5.0;
    const vtn = 1.0;
    const vtpMag = 1.25;

    // Input LOW (0 <= vin <= vtn): NMOS cutoff, PMOS conducting, Vout = Vdd
    for (const vin of [-0, 0.5, vtn]) {
      const res = cmosInverterStatic(vdd, vin, vtn, vtpMag);
      expect(res).toEqual({
        nmosState: "cutoff",
        pmosState: "conducting",
        voutIdealV: vdd,
      });
    }

    // Transition window (vtn < vin < vdd - vtpMag): both conducting, Vout = Vdd / 2
    for (const vin of [1.01, 2.5, 3.74]) {
      const res = cmosInverterStatic(vdd, vin, vtn, vtpMag);
      expect(res).toEqual({
        nmosState: "conducting",
        pmosState: "conducting",
        voutIdealV: vdd / 2,
      });
    }

    // Input HIGH (vin >= vdd - vtpMag): NMOS conducting, PMOS cutoff, Vout = 0
    for (const vin of [vdd - vtpMag, 4.4, vdd]) {
      const res = cmosInverterStatic(vdd, vin, vtn, vtpMag);
      expect(res.nmosState).toBe("conducting");
      expect(res.pmosState).toBe("cutoff");
      expect(Object.is(res.voutIdealV, 0)).toBe(true);
    }
  });

  it("handles 3.3 V asymmetric thresholds and rejects out-of-range or overlapping-cutoff inputs", () => {
    const mid = cmosInverterStatic(3.3, 1.65, 0.7, 0.9);
    expect(mid.nmosState).toBe("conducting");
    expect(mid.pmosState).toBe("conducting");
    expect(mid.voutIdealV).toBeCloseTo(1.65, 12);

    expect(() => cmosInverterStatic(0, 0, 0.5, 0.5)).toThrow();
    expect(() => cmosInverterStatic(-5, 0, 0.5, 0.5)).toThrow();
    expect(() => cmosInverterStatic(5, -0.01, 1, 1)).toThrow();
    expect(() => cmosInverterStatic(5, 5.01, 1, 1)).toThrow();
    expect(() => cmosInverterStatic(5, 2, 0, 1)).toThrow();
    expect(() => cmosInverterStatic(5, 2, 1, 0)).toThrow();
    expect(() => cmosInverterStatic(5, 2, 2.5, 2.5)).toThrow();
    expect(() => cmosInverterStatic(5, 2, 3.0, 2.5)).toThrow();
    expect(() => cmosInverterStatic(Number.NaN, 1, 1, 1)).toThrow();
    expect(() => cmosInverterStatic(5, Number.NaN, 1, 1)).toThrow();
    expect(() => cmosInverterStatic(5, 1, Number.POSITIVE_INFINITY, 1)).toThrow();
  });
});
