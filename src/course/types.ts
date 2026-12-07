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
  | "sign"
  | "balance"
  | "listenv"
  | "listeni"
  | "twoline"
  | "desk"
  | "efield"
  | "coulomb"
  | "plates"
  | "bfield"
  | "wire"
  | "solenoid"
  | "faraday"
  | "flux"
  | "maxwell";

export type EmViz = "charges" | "potential" | "wire" | "generator";

export interface SchematicBranch {
  label: string;
  into: boolean;
}

export interface SchematicSpec {
  kind: "series" | "parallel" | "combo" | "junction" | "loop" | "vsplit" | "isplit" | "strip" | "dependent";
  volts: number;
  resistors: { label: string; ohms: number }[];
  branches?: SchematicBranch[];
  note?: string;
  /** Which diamond is drawn when kind is "dependent". */
  source?: "VCVS" | "VCCS" | "CCVS" | "CCCS";
  /** Gain printed beside the diamond: μ, gm, rm, or β. */
  gain?: number;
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

export type BenchMissionId =
  | "ohm"
  | "target-current"
  | "heat"
  | "combo"
  | "rc"
  | "kcl-probe"
  | "kvl-probe"
  | "divider-probe"
  | "current-probe"
  | "node-probe"
  | "strip-boss"
  | "balance-probe"
  | "vcvs-probe"
  | "cccs-probe"
  | "desk-boss";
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
  /**
   * Show me stays shut until one attempt, and opening it voids the problem's XP.
   * Not a theme field. The lesson screen reads it instead of checking the chapter id.
   */
  tutorGate?: boolean;
  /** Extra boss XP, paid once, and only after a step solved without Show me. */
  bossBonus?: number;
  /** Companion line under the lesson. Learner-visible. */
  footer?: string;
  lessons: Lesson[];
}
