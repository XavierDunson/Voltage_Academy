import { AC_BOSS_BONUS, AC_FOOTER } from "../../course/chapters/ac";
import { AC_POWER_BOSS_BONUS, AC_POWER_FOOTER } from "../../course/chapters/ac-power";
import { AC_STEADY_BOSS_BONUS, AC_STEADY_FOOTER } from "../../course/chapters/ac-steady-state";
import { ACCUMULATION_BOSS_BONUS, ACCUMULATION_FOOTER } from "../../course/chapters/accumulation";
import { BITS_BOSS_BONUS, BITS_FOOTER } from "../../course/chapters/bits-numbers";
import { BJTS_BOSS_BONUS, BJTS_FOOTER } from "../../course/chapters/bjts";
import {
  DESIGN_MINI_PROJECT_BOSS_BONUS,
  DESIGN_MINI_PROJECT_FOOTER,
} from "../../course/chapters/design-mini-project";
import { DIODES_BOSS_BONUS, DIODES_FOOTER } from "../../course/chapters/diodes";
import { EQUIVALENTS_BOSS_BONUS, EQUIVALENTS_FOOTER } from "../../course/chapters/equivalents";
import { FLIP_FLOPS_BOSS_BONUS, FLIP_FLOPS_FOOTER } from "../../course/chapters/flip-flops-fsm";
import { KIRCHHOFF_BOSS_BONUS, KIRCHHOFF_FOOTER } from "../../course/chapters/kirchhoff";
import { LINEAR_SYSTEMS_BOSS_BONUS, LINEAR_SYSTEMS_FOOTER } from "../../course/chapters/linear-systems";
import { MOSFETS_BOSS_BONUS, MOSFETS_FOOTER } from "../../course/chapters/mosfets";
import { OP_AMPS_BOSS_BONUS, OP_AMPS_FOOTER } from "../../course/chapters/op-amps";
import { RATES_BOSS_BONUS, RATES_FOOTER } from "../../course/chapters/rates";
import { RLC_BOSS_BONUS, RLC_FOOTER } from "../../course/chapters/rlc-second-order";
import { SEMICONDUCTORS_BOSS_BONUS, SEMICONDUCTORS_FOOTER } from "../../course/chapters/semiconductors";
import { SMALL_SIGNAL_BOSS_BONUS, SMALL_SIGNAL_FOOTER } from "../../course/chapters/small-signal";
import { STORAGE_BOSS_BONUS, STORAGE_FOOTER } from "../../course/chapters/storage";
import { SUPERPOSITION_BOSS_BONUS, SUPERPOSITION_FOOTER } from "../../course/chapters/superposition";

export type UnitId = "A" | "B" | "C" | "D" | "E" | "F" | "G" | "H" | "I";

export const UNIT_META: Record<UnitId, { letter: UnitId; name: string }> = {
  A: { letter: "A", name: "Math foundations" },
  B: { letter: "B", name: "DC circuits" },
  C: { letter: "C", name: "Digital logic" },
  D: { letter: "D", name: "Calculus pit stops" },
  E: { letter: "E", name: "AC circuits" },
  F: { letter: "F", name: "Transients and RLC" },
  G: { letter: "G", name: "Electronics" },
  H: { letter: "H", name: "Signals and systems" },
  I: { letter: "I", name: "Electromagnetics" },
};

/** Chapter id → course unit. Unknown ids fall back to A. Do not store this on lesson data. */
const UNITS: Record<string, UnitId> = {
  units: "A",
  ohm: "B",
  power: "B",
  networks: "B",
  kirchhoff: "B",
  "linear-systems": "B",
  equivalents: "B",
  superposition: "B",
  storage: "F",
  ac: "E",
  phasors: "E",
  preview: "D",
  "flip-flops-fsm": "C",
  rates: "D",
  accumulation: "D",
  "op-amps": "B",
  "ac-steady-state": "E",
  "ac-power": "E",
  "bits-numbers": "C",
  "rlc-second-order": "F",
  "design-mini-project": "F",
  semiconductors: "G",
  diodes: "G",
  bjts: "G",
  mosfets: "G",
  "small-signal": "G",
  efields: "I",
  bfields: "I",
  faraday: "I",
};

export function unitFor(chapterId: string): UnitId {
  return UNITS[chapterId] ?? "A";
}

export function isMappedChapter(chapterId: string): boolean {
  return Object.prototype.hasOwnProperty.call(UNITS, chapterId);
}

export interface LessonAside {
  lead: string;
  links: { to: string; label: string }[];
}

/** Presentation that belongs to a chapter but is not lesson content. */
export interface ChapterPresentation {
  gateSolution: boolean;
  bossBonus?: number;
  footer?: string;
  badgeTitle?: string;
  bossNote?: string;
  asides?: Record<string, LessonAside>;
}

const PRESENTATION: Record<string, ChapterPresentation> = {
  kirchhoff: {
    gateSolution: true,
    bossBonus: KIRCHHOFF_BOSS_BONUS,
    footer: KIRCHHOFF_FOOTER,
    badgeTitle: "Kirchhoff's Keeper",
    bossNote: "The strip agrees with the probe. Boss bonus added and Kirchhoff's Keeper unlocked.",
    asides: {
      kcl: {
        lead: "Already practiced, and not repeated here:",
        links: [
          { to: "/learn/networks/series", label: "series, one current" },
          { to: "/learn/networks/parallel", label: "parallel, one voltage" },
          { to: "/learn/networks/combo", label: "combinations" },
        ],
      },
    },
  },
  "linear-systems": {
    gateSolution: false,
    bossBonus: LINEAR_SYSTEMS_BOSS_BONUS,
    footer: LINEAR_SYSTEMS_FOOTER,
    badgeTitle: "Systems Solver",
    bossNote: "Both two-source networks solved. Boss bonus added and Systems Solver unlocked.",
    asides: {
      "two-node-kcl": {
        lead: "Built on Chapter 5, and not repeated from scratch here:",
        links: [
          { to: "/learn/kirchhoff/kcl", label: "single-junction KCL" },
          { to: "/learn/kirchhoff/both-laws", label: "one unknown node voltage" },
        ],
      },
      "shared-resistor-loops": {
        lead: "Uses the loop-walking sign rules from:",
        links: [{ to: "/learn/kirchhoff/kvl", label: "walking one loop with KVL" }],
      },
    },
  },
  equivalents: {
    gateSolution: false,
    bossBonus: EQUIVALENTS_BOSS_BONUS,
    footer: EQUIVALENTS_FOOTER,
    badgeTitle: "Black-Box Solver",
    bossNote: "Both black boxes solved from terminal readings alone. Boss bonus added and Black-Box Solver unlocked.",
    asides: {
      "voc-open-circuit": {
        lead: "Uses the divider and loop tools from earlier chapters:",
        links: [
          { to: "/learn/kirchhoff/voltage-divider", label: "voltage divider" },
          { to: "/learn/kirchhoff/kvl", label: "walking one loop with KVL" },
        ],
      },
      "norton-source-transform": {
        lead: "Revisits the two-battery network from:",
        links: [
          { to: "/learn/kirchhoff/current-divider", label: "current divider" },
          { to: "/learn/linear-systems/boss-two-sources", label: "two-source systems" },
        ],
      },
    },
  },
  storage: {
    gateSolution: false,
    bossBonus: STORAGE_BOSS_BONUS,
    footer: STORAGE_FOOTER,
    badgeTitle: "Time Constant",
    bossNote: "Both charging targets solved and checked. Boss bonus added and Time Constant unlocked.",
    asides: {
      "rc-play": {
        lead: "Builds on KVL and series resistance from earlier chapters:",
        links: [
          { to: "/learn/kirchhoff/kvl", label: "walking one loop with KVL" },
          { to: "/learn/equivalents/rth-sources-off", label: "Thévenin resistance" },
        ],
      },
      "inductors-rl": {
        lead: "Uses the same steady-state Ohm's-law limit from:",
        links: [{ to: "/learn/ohm/ohms-law", label: "Ohm's law" }],
      },
    },
  },
  ac: {
    gateSolution: false,
    bossBonus: AC_BOSS_BONUS,
    footer: AC_FOOTER,
    badgeTitle: "Scope Reader",
    bossNote: "Both oscilloscope traces decoded. Boss bonus added and Scope Reader unlocked.",
    asides: {
      "phase-shift": {
        lead: "Builds directly on the two interactive tools earlier in this chapter:",
        links: [
          { to: "/learn/ac/unit-circle", label: "unit circle coordinates" },
          { to: "/learn/ac/sine-wave", label: "frequency, period, and RMS" },
        ],
      },
      "average-peak": {
        lead: "Uses the resistor power law from earlier:",
        links: [{ to: "/learn/power/three-forms", label: "P = V²/R in a resistor" }],
      },
    },
  },
  "flip-flops-fsm": {
    gateSolution: true,
    bossBonus: FLIP_FLOPS_BOSS_BONUS,
    footer: FLIP_FLOPS_FOOTER,
    badgeTitle: "State Keeper",
    bossNote: "State register, Moore outputs, and timing budget all verified. Boss bonus added and State Keeper unlocked.",
    asides: {
      "edge-triggered-dff": {
        lead: "Built directly on the gated D latch from:",
        links: [{ to: "/learn/flip-flops-fsm/latches-memory", label: "SR and D latches" }],
      },
      "fsm-design": {
        lead: "Uses the flip-flop sizing and clocking rules from:",
        links: [
          { to: "/learn/flip-flops-fsm/edge-triggered-dff", label: "edge-triggered timing" },
          { to: "/learn/flip-flops-fsm/t-jk-counters", label: "T/JK counters and log₂ sizing" },
        ],
      },
    },
  },
  rates: {
    gateSolution: true,
    bossBonus: RATES_BOSS_BONUS,
    footer: RATES_FOOTER,
    badgeTitle: "Slope Finder",
    bossNote: "All piecewise ramps, inductor slopes, and sinusoidal rates solved. Boss bonus added and Slope Finder unlocked.",
    asides: {
      "trig-exp-rates": {
        lead: "Builds on sine waves and exponential decay from earlier chapters:",
        links: [
          { to: "/learn/ac/sine-wave", label: "sine frequency and ω = 2πf" },
          { to: "/learn/storage/discharge-and-time", label: "exponential decay and τ" },
        ],
      },
      "cap-ind-rates": {
        lead: "Turns the rate laws introduced conceptually in:",
        links: [{ to: "/learn/storage/capacitor-charge", label: "charge and current in a capacitor" }],
      },
    },
  },
  accumulation: {
    gateSolution: true,
    bossBonus: ACCUMULATION_BOSS_BONUS,
    footer: ACCUMULATION_FOOTER,
    badgeTitle: "Area Builder",
    bossNote: "Pulse-charging budget, capacitor energy, and decay timing solved. Boss bonus added and Area Builder unlocked.",
    asides: {
      "area-is-total": {
        lead: "Builds on current and capacitor basics from:",
        links: [
          { to: "/learn/ohm/charge", label: "current as charge per second" },
          { to: "/learn/storage/capacitor-charge", label: "what a capacitor stores" },
        ],
      },
      "exp-and-ln": {
        lead: "Extends the RC exponential curves from:",
        links: [{ to: "/learn/storage/discharge-and-time", label: "discharge and solving for time" }],
      },
    },
  },
  superposition: {
    gateSolution: true,
    bossBonus: SUPERPOSITION_BOSS_BONUS,
    footer: SUPERPOSITION_FOOTER,
    badgeTitle: "Linear Splitter",
    bossNote: "Both supplies split, current summed, and true load power verified. Boss bonus added and Linear Splitter unlocked.",
    asides: {
      "linearity-scaling": {
        lead: "Contrasts Ohm's-law linearity with quadratic resistor heating from:",
        links: [{ to: "/learn/power/three-forms", label: "P = I²R in a resistor" }],
      },
      "superposition-two-sources": {
        lead: "Solves the same two-battery topology introduced in:",
        links: [
          { to: "/learn/kirchhoff/voltage-divider", label: "voltage divider" },
          { to: "/learn/linear-systems/boss-two-sources", label: "two-source systems" },
        ],
      },
      "source-transformation": {
        lead: "Uses the Thévenin and Norton equivalence pair from:",
        links: [
          { to: "/learn/equivalents/rth-sources-off", label: "sources-off resistance" },
          { to: "/learn/equivalents/norton-source-transform", label: "Norton twins" },
        ],
      },
    },
  },
  "op-amps": {
    gateSolution: true,
    bossBonus: OP_AMPS_BOSS_BONUS,
    footer: OP_AMPS_FOOTER,
    badgeTitle: "Feedback Crafter",
    bossNote: "Bridge difference gain, cascade amplification, feedback current, and rail limits all verified. Boss bonus added and Feedback Crafter unlocked.",
    asides: {
      "ideal-op-amp-rules": {
        lead: "Built on the divider and parallel rules from:",
        links: [
          { to: "/learn/networks/parallel", label: "parallel resistors" },
          { to: "/learn/kirchhoff/voltage-divider", label: "voltage divider" },
        ],
      },
      "inverting-amp": {
        lead: "Applies node KCL and Ohm's law from:",
        links: [
          { to: "/learn/kirchhoff/kcl", label: "KCL at one junction" },
          { to: "/learn/ohm/ohms-law", label: "Ohm's law" },
        ],
      },
      "non-inverting-amp": {
        lead: "Reuses the feedback divider idea alongside:",
        links: [
          { to: "/learn/op-amps/ideal-op-amp-rules", label: "golden rules & buffer" },
          { to: "/learn/kirchhoff/voltage-divider", label: "voltage divider" },
        ],
      },
      "summing-and-diff": {
        lead: "Combines virtual-ground summing and divider balance from:",
        links: [
          { to: "/learn/op-amps/inverting-amp", label: "inverting amplifier" },
          { to: "/learn/op-amps/non-inverting-amp", label: "non-inverting amplifier" },
        ],
      },
    },
  },
  "ac-steady-state": {
    gateSolution: true,
    bossBonus: AC_STEADY_BOSS_BONUS,
    footer: AC_STEADY_FOOTER,
    badgeTitle: "Phasor Analyst",
    bossNote: "Both AC crossover stages solved from reactances to |Z|, ∠Z, |I|, and |Vc|. Boss bonus added and Phasor Analyst unlocked.",
    asides: {
      "impedance-elements": {
        lead: "Builds on sine frequency and energy-storage laws from earlier chapters:",
        links: [
          { to: "/learn/ac/sine-wave", label: "frequency, period, and ω = 2πf" },
          { to: "/learn/storage/capacitor-charge", label: "capacitors and i = C dv/dt" },
        ],
      },
      "series-rlc-phasor": {
        lead: "Combines complex arrows and loop walking from:",
        links: [
          { to: "/learn/phasors/convert", label: "rectangular and polar forms" },
          { to: "/learn/kirchhoff/kvl", label: "walking one loop with KVL" },
        ],
      },
      "parallel-admittance": {
        lead: "Extends parallel conductance and node current sums from:",
        links: [
          { to: "/learn/networks/parallel", label: "parallel branches" },
          { to: "/learn/kirchhoff/kcl", label: "KCL at one junction" },
        ],
      },
      "ac-nodal-thevenin": {
        lead: "Applies complex arithmetic to the divider and Thévenin rules from:",
        links: [
          { to: "/learn/kirchhoff/voltage-divider", label: "voltage divider" },
          { to: "/learn/equivalents/rth-sources-off", label: "sources-off Thévenin equivalents" },
        ],
      },
    },
  },
  "ac-power": {
    gateSolution: true,
    bossBonus: AC_POWER_BOSS_BONUS,
    footer: AC_POWER_FOOTER,
    badgeTitle: "Power Factor",
    bossNote: "Feeder reactive demand cancelled, capacitor bank sized, and reduced line current verified. Boss bonus added and Power Factor unlocked.",
    asides: {
      "instantaneous-average-power": {
        lead: "Builds on sine phase shift and RMS heating value from:",
        links: [
          { to: "/learn/ac/phase-shift", label: "phase as a head start" },
          { to: "/learn/ac/average-peak", label: "average, peak, and RMS" },
        ],
      },
      "power-factor-triangle": {
        lead: "Uses the right-triangle and phasor geometry from:",
        links: [
          { to: "/learn/ac/unit-circle", label: "unit circle coordinates" },
          { to: "/learn/ac-power/rms-complex-power", label: "complex power S = P + jQ" },
        ],
      },
      "pf-correction": {
        lead: "Extends DC maximum power transfer into AC impedance:",
        links: [
          { to: "/learn/equivalents/voc-open-circuit", label: "Thévenin equivalents" },
          { to: "/learn/ac-power/power-factor-triangle", label: "power factor & triangle" },
        ],
      },
    },
  },
  "bits-numbers": {
    gateSolution: true,
    bossBonus: BITS_BOSS_BONUS,
    footer: BITS_FOOTER,
    badgeTitle: "Bit Wrangler",
    bossNote: "Both telemetry registers decoded across unsigned, signed two's complement, hex nibbles, and offset overflow. Boss bonus added and Bit Wrangler unlocked.",
    asides: {
      "hexadecimal-nibbles": {
        lead: "Builds on unsigned binary weights and powers of two from:",
        links: [{ to: "/learn/bits-numbers/binary-place-values", label: "binary place values" }],
      },
      "signed-twos-complement": {
        lead: "Uses binary weights and nibble grouping from:",
        links: [
          { to: "/learn/bits-numbers/binary-place-values", label: "binary place values" },
          { to: "/learn/bits-numbers/hexadecimal-nibbles", label: "hexadecimal nibbles" },
        ],
      },
      "binary-arithmetic-overflow": {
        lead: "Combines unsigned limits and signed MSB rules from:",
        links: [
          { to: "/learn/bits-numbers/binary-place-values", label: "n-bit unsigned limits" },
          { to: "/learn/bits-numbers/signed-twos-complement", label: "two's complement" },
        ],
      },
    },
  },
  "rlc-second-order": {
    gateSolution: true,
    bossBonus: RLC_BOSS_BONUS,
    footer: RLC_FOOTER,
    badgeTitle: "Damping Tuner",
    bossNote:
      "Natural frequency, critical resistance, underdamped ringing, and step response verified. Boss bonus added and Damping Tuner unlocked.",
    asides: {
      "resonant-frequency-alpha": {
        lead: "Builds on first-order RC and RL transients and angular frequency from:",
        links: [
          { to: "/learn/storage/rc-play", label: "first-order RC curves" },
          { to: "/learn/storage/inductors-rl", label: "inductors and RL transients" },
          { to: "/learn/ac/sine-wave", label: "frequency and ω = 2πf" },
        ],
      },
      "natural-vs-step-rlc": {
        lead: "Combines capacitor and inductor rate laws with loop and junction checks from:",
        links: [
          { to: "/learn/rates/cap-ind-rates", label: "i = C dv/dt and v = L di/dt" },
          { to: "/learn/kirchhoff/kcl", label: "KCL at one junction" },
          { to: "/learn/kirchhoff/kvl", label: "walking one loop with KVL" },
        ],
      },
    },
  },
  "design-mini-project": {
    gateSolution: true,
    bossBonus: DESIGN_MINI_PROJECT_BOSS_BONUS,
    footer: DESIGN_MINI_PROJECT_FOOTER,
    badgeTitle: "Bench Designer",
    bossNote:
      "Tolerance-safe ADC divider, Thévenin RC cutoff, E12 selection, and worst-case current verified. Boss bonus added and Bench Designer unlocked.",
    asides: {
      "requirements-budget": {
        lead: "Applies DC rail power and parallel current addition from:",
        links: [
          { to: "/learn/power/why-power", label: "P = VI power law" },
          { to: "/learn/kirchhoff/kcl", label: "KCL branch sums" },
        ],
      },
      "led-driver-design": {
        lead: "Builds on loop KVL drops and resistor heating from:",
        links: [
          { to: "/learn/kirchhoff/kvl", label: "walking one loop with KVL" },
          { to: "/learn/power/three-forms", label: "P = V²/R in a resistor" },
        ],
      },
      "rc-filter-sizing": {
        lead: "Uses the RC time constant and sinusoidal cutoff tools from:",
        links: [
          { to: "/learn/storage/rc-play", label: "time constant τ = RC" },
          { to: "/learn/ac/sine-wave", label: "frequency and ω = 2πf" },
        ],
      },
      "tolerance-worst-case": {
        lead: "Pushes the classic two-resistor divider to its extremes:",
        links: [
          { to: "/learn/kirchhoff/voltage-divider", label: "voltage divider" },
          { to: "/learn/equivalents/rth-sources-off", label: "Thévenin resistance" },
        ],
      },
    },
  },
  semiconductors: {
    gateSolution: true,
    bossBonus: SEMICONDUCTORS_BOSS_BONUS,
    footer: SEMICONDUCTORS_FOOTER,
    badgeTitle: "Carrier Guide",
    bossNote: "Doped ballast bar, built-in barrier, and depletion penetration all verified. Boss bonus added and Carrier Guide unlocked.",
    asides: {
      "doping-n-p-type": {
        lead: "Uses scientific-notation powers of ten from:",
        links: [
          { to: "/learn/units/scientific", label: "scientific notation" },
          { to: "/learn/semiconductors/crystals-covalent-bands", label: "intrinsic silicon carriers" },
        ],
      },
      "drift-diffusion": {
        lead: "Connects carrier drift directly to current and resistance from:",
        links: [
          { to: "/learn/ohm/charge", label: "current as charge per second" },
          { to: "/learn/ohm/ohms-law", label: "Ohm's law" },
        ],
      },
      "pn-junction-equilibrium": {
        lead: "Uses natural logs and mass-action carrier densities from:",
        links: [
          { to: "/learn/accumulation/exp-and-ln", label: "e^x and natural log ln" },
          { to: "/learn/semiconductors/doping-n-p-type", label: "mass-action doping" },
        ],
      },
    },
  },
  diodes: {
    gateSolution: true,
    bossBonus: DIODES_BOSS_BONUS,
    footer: DIODES_FOOTER,
    badgeTitle: "Rectifier Pro",
    bossNote: "Bridge peak, ripple valley, and worst-case Zener regulation verified. Boss bonus added and Rectifier Pro unlocked.",
    asides: {
      "ideal-and-const-drop": {
        lead: "Built directly on the pn-junction barrier and Ohm's law from:",
        links: [
          { to: "/learn/semiconductors/pn-junction-equilibrium", label: "p-n junction built-in barrier" },
          { to: "/learn/ohm/ohms-law", label: "Ohm's law" },
        ],
      },
      "shockley-load-line": {
        lead: "Uses thermal voltage and natural logarithms from:",
        links: [
          { to: "/learn/accumulation/exp-and-ln", label: "e^x and natural log ln" },
          { to: "/learn/kirchhoff/kvl", label: "walking one loop with KVL" },
        ],
      },
      "half-full-rectifiers": {
        lead: "Applies sinusoidal peak values and capacitor discharge from:",
        links: [
          { to: "/learn/ac/average-peak", label: "average, peak, and RMS" },
          { to: "/learn/storage/capacitor-charge", label: "capacitors & Q = CV" },
        ],
      },
      "clippers-clampers-zener": {
        lead: "Reuses Thévenin voltage dividers and KCL from:",
        links: [
          { to: "/learn/equivalents/voc-open-circuit", label: "Thévenin open-circuit voltage" },
          { to: "/learn/kirchhoff/kcl", label: "KCL at one junction" },
        ],
      },
    },
  },
  bjts: {
    gateSolution: true,
    bossBonus: BJTS_BOSS_BONUS,
    footer: BJTS_FOOTER,
    badgeTitle: "Current Valve",
    bossNote: "Relay coil switch overdrive and divider-biased pre-driver Q-point verified. Boss bonus added and Current Valve unlocked.",
    asides: {
      "operating-regions": {
        lead: "Builds on KVL loops and BJT current gain from:",
        links: [
          { to: "/learn/kirchhoff/kvl", label: "walking one loop with KVL" },
          { to: "/learn/bjts/bjt-currents-beta", label: "collector and base currents" },
        ],
      },
      "bjt-as-switch": {
        lead: "Applies the saturation limits and Ohm's law from:",
        links: [
          { to: "/learn/bjts/operating-regions", label: "cutoff, active, and saturation" },
          { to: "/learn/ohm/ohms-law", label: "Ohm's law" },
        ],
      },
      "voltage-divider-bias": {
        lead: "Uses Thévenin equivalents and divider scaling from:",
        links: [
          { to: "/learn/kirchhoff/voltage-divider", label: "voltage divider" },
          { to: "/learn/equivalents/voc-open-circuit", label: "Thévenin equivalents" },
        ],
      },
    },
  },
  mosfets: {
    gateSolution: true,
    bossBonus: MOSFETS_BOSS_BONUS,
    footer: MOSFETS_FOOTER,
    badgeTitle: "Gate Driver",
    bossNote: "CMOS gate stage, low-side power switch conduction loss, and active pre-driver saturation bias verified. Boss bonus added and Gate Driver unlocked.",
    asides: {
      "quadratic-ids-biasing": {
        lead: "Builds on KVL loops and MOSFET operating regions from:",
        links: [
          { to: "/learn/kirchhoff/kvl", label: "walking one loop with KVL" },
          { to: "/learn/mosfets/mosfet-cutoff-triode-sat", label: "cutoff, triode, and saturation" },
        ],
      },
      "mosfet-lowside-switch": {
        lead: "Applies series loop resistance, I²R heating, and low-side switching from:",
        links: [
          { to: "/learn/networks/series", label: "series, one current" },
          { to: "/learn/power/three-forms", label: "P = I²R in a resistor" },
          { to: "/learn/bjts/bjt-as-switch", label: "BJT low-side switches" },
        ],
      },
      "cmos-inverter-link": {
        lead: "Pairs NMOS and PMOS switching thresholds alongside:",
        links: [
          { to: "/learn/mosfets/mosfet-cutoff-triode-sat", label: "cutoff vs. triode regions" },
          { to: "/learn/mosfets/mosfet-lowside-switch", label: "low-side switching" },
        ],
      },
    },
  },
  "small-signal": {
    gateSolution: true,
    bossBonus: SMALL_SIGNAL_BOSS_BONUS,
    footer: SMALL_SIGNAL_FOOTER,
    badgeTitle: "Gain Architect",
    bossNote: "Stage 1 hybrid-π extraction, Stage 2 MOSFET parameters, and all three cascade loading dividers verified. Boss bonus added and Gain Architect unlocked.",
    asides: {
      "bias-to-small-signal": {
        lead: "Uses tangent slopes, superposition source-zeroing, and BJT Q-points from:",
        links: [
          { to: "/learn/rates/average-to-instant", label: "tangent slope at a point" },
          { to: "/learn/superposition/linearity-scaling", label: "superposition and linearity" },
          { to: "/learn/bjts/voltage-divider-bias", label: "BJT Q-point biasing" },
        ],
      },
      "hybrid-pi-gm-ro": {
        lead: "Extends BJT current gain and small-signal Q-point linearization from:",
        links: [
          { to: "/learn/bjts/bjt-currents-beta", label: "collector and base gain β" },
          { to: "/learn/small-signal/bias-to-small-signal", label: "Q-point linearization and gm" },
        ],
      },
      "common-emitter-source-gain": {
        lead: "Combines parallel collector paths and AC source-zeroing from:",
        links: [
          { to: "/learn/networks/parallel", label: "parallel resistors" },
          { to: "/learn/equivalents/rth-sources-off", label: "sources-off output resistance" },
          { to: "/learn/small-signal/hybrid-pi-gm-ro", label: "hybrid-π gm, rπ, and r0" },
        ],
      },
      "rin-rout-loading": {
        lead: "Uses input/output voltage dividers and buffer isolation from:",
        links: [
          { to: "/learn/kirchhoff/voltage-divider", label: "voltage divider" },
          { to: "/learn/op-amps/ideal-op-amp-rules", label: "high-Rin loading isolation" },
          { to: "/learn/small-signal/common-emitter-source-gain", label: "CE and CS voltage gain" },
        ],
      },
    },
  },
};

export function presentationFor(chapterId: string): ChapterPresentation | undefined {
  return PRESENTATION[chapterId];
}
