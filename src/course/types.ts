import type { Rng } from "../lib/rng";
import type { PowerTriangleSpec } from "../ui/schematics/ac-power-schematic";
import type { AcNetSpec } from "../ui/schematics/ac-steady-state-schematic";
import type { AreaCurveSpec } from "../ui/schematics/accumulation-schematic";
import type { BitGridSpec } from "../ui/schematics/bits-numbers-schematic";
import type { BjtCircuitSpec } from "../ui/schematics/bjt-circuit-schematic";
import type { DesignSpecSpec } from "../ui/schematics/design-spec-schematic";
import type { DiodeCircuitSpec } from "../ui/schematics/diode-circuit-schematic";
import type { MosfetCircuitSpec } from "../ui/schematics/mosfet-circuit-schematic";
import type { OpAmpSpec } from "../ui/schematics/op-amps-schematic";
import type { PnJunctionSpec } from "../ui/schematics/pn-junction-schematic";
import type { SlopeWaveSpec } from "../ui/schematics/rates-schematic";
import type { RlcResponseSpec } from "../ui/schematics/rlc-second-order-schematic";
import type { SmallSignalSpec } from "../ui/schematics/small-signal-schematic";
import type { SuperpositionMixSpec } from "../ui/schematics/superposition-schematic";

export type ArtName =
  | "prefixes"
  | "electrons"
  | "voltage"
  | "pipe"
  | "ohm"
  | "heat"
  | "series"
  | "parallel"
  | "combo"
  | "divider"
  | "kvl"
  | "thevenin"
  | "rc"
  | "sine"
  | "phasor"
  | "devices"
  | "triangle"
  | "junction"
  | "loopwalk"
  | "splitv"
  | "spliti"
  | "twolaws"
  | "strip"
  | "efield"
  | "coulomb"
  | "plates"
  | "bfield"
  | "wire"
  | "solenoid"
  | "faraday"
  | "flux"
  | "maxwell"
  | "two-nodes"
  | "two-loops"
  | "solve-pair"
  | "row-matrix"
  | "two-sources"
  | "eq-original"
  | "eq-voc"
  | "eq-rth"
  | "eq-blackbox"
  | "cap-charge"
  | "rc-discharge"
  | "rl-curve"
  | "rc-boss"
  | "ac-phase"
  | "ac-peak"
  | "ac-scope"
  | "ff-latches"
  | "ff-edge"
  | "ff-counters"
  | "ff-fsm"
  | "ff-boss"
  | "rates-secant"
  | "rates-power"
  | "rates-trig"
  | "rates-cap-ind"
  | "rates-boss"
  | "acc-area"
  | "acc-ftc"
  | "acc-exp-ln"
  | "acc-energy"
  | "acc-boss"
  | "sup-linearity"
  | "sup-two-sources"
  | "sup-mixed"
  | "sup-transform"
  | "sup-boss"
  | "oa-golden"
  | "oa-inverting"
  | "oa-noninverting"
  | "oa-summing"
  | "oa-boss"
  | "ac-net-z"
  | "ac-net-series"
  | "ac-net-parallel"
  | "ac-net-thevenin"
  | "ac-net-boss"
  | "acp-instant"
  | "acp-complex"
  | "acp-triangle"
  | "acp-correction"
  | "acp-boss"
  | "bits-binary"
  | "bits-hex"
  | "bits-twos"
  | "bits-overflow"
  | "bits-boss"
  | "rlc-damping"
  | "rlc-cases"
  | "rlc-ringing"
  | "rlc-step"
  | "rlc-boss"
  | "design-budget"
  | "design-led"
  | "design-rc"
  | "design-tolerance"
  | "design-boss"
  | "semi-lattice"
  | "semi-doping"
  | "semi-drift"
  | "semi-junction"
  | "semi-boss"
  | "diode-drop"
  | "diode-shockley"
  | "diode-rectifier"
  | "diode-zener"
  | "diode-boss"
  | "bjt-currents"
  | "bjt-regions"
  | "bjt-switch"
  | "bjt-bias"
  | "bjt-boss"
  | "mosfet-regions"
  | "mosfet-bias"
  | "mosfet-switch"
  | "mosfet-cmos"
  | "mosfet-boss"
  | "ss-bias"
  | "ss-hybrid-pi"
  | "ss-gain"
  | "ss-loading"
  | "ss-boss";

export type EmViz = "charges" | "potential" | "wire" | "generator";

export interface SchematicBranch {
  label: string;
  into: boolean;
}

export interface ScopeSpec {
  /** Primary wave peak amplitude in volts. */
  amp: number;
  /** Vertical scale in volts per division (3 divisions above and below center). */
  vPerDiv: number;
  /** Period of one full cycle in milliseconds. */
  periodMs: number;
  /** Horizontal timebase in milliseconds per division (8 divisions across, t = 0 at column 2). */
  msPerDiv: number;
  /** Signed phase angle φ in degrees for v(t) = A sin(2π t / T + φ). */
  phaseDeg: number;
  /** Optional reference 0° sine wave amplitude in volts (drawn dashed when present). */
  refAmp?: number;
  /** Optional short label for the primary trace. */
  waveLabel?: string;
  /** Optional short label for the reference trace. */
  refLabel?: string;
}

export interface SchematicSpec {
  kind:
    | "series"
    | "parallel"
    | "combo"
    | "junction"
    | "loop"
    | "vsplit"
    | "isplit"
    | "strip"
    | "two-nodes"
    | "two-loops"
    | "two-sources"
    | "thevenin-div"
    | "current-src"
    | "rc-loop"
    | "rl-loop"
    | "scope"
    | "slope-wave"
    | "area-curve"
    | "superposition-mix"
    | "opamp"
    | "ac-net"
    | "power-triangle"
    | "bit-grid"
    | "rlc-response"
    | "design-spec"
    | "pn-junction"
    | "diode-circuit"
    | "bjt-circuit"
    | "mosfet-circuit"
    | "small-signal-pi";
  volts: number;
  volts2?: number;
  amps?: number;
  farads?: number;
  henries?: number;
  resistors: { label: string; ohms: number }[];
  branches?: SchematicBranch[];
  scope?: ScopeSpec;
  slopeWave?: SlopeWaveSpec;
  areaCurve?: AreaCurveSpec;
  superpositionMix?: SuperpositionMixSpec;
  opAmp?: OpAmpSpec;
  acNet?: AcNetSpec;
  powerTriangle?: PowerTriangleSpec;
  bitGrid?: BitGridSpec;
  rlcResponse?: RlcResponseSpec;
  designSpec?: DesignSpecSpec;
  pnJunction?: PnJunctionSpec;
  diodeCircuit?: DiodeCircuitSpec;
  bjtCircuit?: BjtCircuitSpec;
  mosfetCircuit?: MosfetCircuitSpec;
  smallSignal?: SmallSignalSpec;
  note?: string;
}

export interface NumStep {
  kind: "number";
  id: string;
  prompt: string;
  unit: string;
  hints: [string, string, string];
  solution: string;
  /** Expression in the generated variables, evaluated for the accepted value. */
  expect: string;
  /** Optional absolute tolerance passed to the grader. Omit to use the shared default. */
  abs?: number;
  mistakes?: { value: string; message: string }[];
}

export interface ChoiceStep {
  kind: "choice";
  id: string;
  prompt: string;
  choices: { id: string; label: string }[];
  correct: string;
  hints: [string, string, string];
  solution: string;
  wrong: Record<string, string>;
}

export type Step = NumStep | ChoiceStep;

export interface Problem {
  id: string;
  title: string;
  intro: string;
  generate: (rng: Rng) => Record<string, number>;
  schematic?: (vars: Record<string, number>) => SchematicSpec;
  steps: Step[];
}

export interface Block {
  type: "p" | "callout" | "math" | "art";
  text?: string;
  tex?: string;
  title?: string;
  art?: ArtName;
}

export type BenchMissionId = "ohm" | "target-current" | "heat" | "combo" | "rc" | "kcl-probe" | "kvl-probe" | "divider-probe" | "current-probe" | "node-probe" | "strip-boss";
export type ToolId = "triangle" | "unit" | "convert" | "demoivre" | "graph" | "sine" | "rc-preview" | "fsm";

export interface Lesson {
  id: string;
  title: string;
  minutes: number;
  summary: string;
  kind: "play" | "outline";
  boss?: boolean;
  /** Math tools and the RC preview stay open beside class, before the DC path is finished. */
  earlyAccess?: boolean;
  blocks?: Block[];
  problems?: Problem[];
  tool?: ToolId;
  bench?: BenchMissionId;
  /** Interactive field picture. Used in place of the circuit bench for the field chapters. */
  viz?: EmViz;
  objectives?: string[];
}

export interface Chapter {
  id: string;
  number: number;
  title: string;
  blurb: string;
  college: string;
  topics: string[];
  art: ArtName;
  /** Short name on the badge awarded by the boss. */
  badge?: string;
  lessons: Lesson[];
}
