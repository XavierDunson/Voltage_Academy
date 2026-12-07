import type { Rng } from "../lib/rng";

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
  | "kmap-grid"
  | "sop-pos"
  | "kmap-3var"
  | "kmap-4var"
  | "dont-cares"
  | "boss-sevenseg";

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

export interface KMapLoopOverlay {
  /** 0-indexed Gray-order row indices covered by this loop. */
  rows: number[];
  /** 0-indexed Gray-order column indices covered by this loop. */
  cols: number[];
  /** Optional semantic color token for the loop stroke. */
  tone?: "accent" | "ana" | "ctl" | "pwr";
  /** Optional short label displayed in the right legend. */
  label?: string;
}

export interface KMapSchematicSpec {
  vars: 2 | 3 | 4;
  varNames: string[];
  minterms: number[];
  dontCares?: number[];
  title?: string;
  subtitle?: string;
  loops?: KMapLoopOverlay[];
  showIndices?: boolean;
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
    | "kmap";
  volts: number;
  volts2?: number;
  amps?: number;
  farads?: number;
  henries?: number;
  resistors: { label: string; ohms: number }[];
  branches?: SchematicBranch[];
  scope?: ScopeSpec;
  kmap?: KMapSchematicSpec;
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
export type ToolId = "triangle" | "unit" | "convert" | "demoivre" | "graph" | "sine" | "rc-preview";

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
