import { CHAPTERS } from "../course/catalog";
import type { ArtName } from "../course/types";
import { AcArt, AcBadge, isAcArt, type AcArtName } from "./ac-art";
import { AcPowerArt, AcPowerBadge, isAcPowerArt, type AcPowerArtName } from "./ac-power-art";
import {
  AcSteadyStateArt,
  AcSteadyStateBadge,
  isAcSteadyStateArt,
  type AcSteadyStateArtName,
} from "./ac-steady-state-art";
import { AccumulationArt, AccumulationBadge, isAccumulationArt, type AccumulationArtName } from "./accumulation-art";
import { BitsNumbersArt, BitsNumbersBadge, isBitsNumbersArt, type BitsNumbersArtName } from "./bits-numbers-art";
import { BjtArt, BjtBadge, isBjtArt, type BjtArtName } from "./bjt-art";
import {
  DesignProjectArt,
  DesignProjectBadge,
  isDesignProjectArt,
  type DesignProjectArtName,
} from "./design-project-art";
import { DiodesArt, DiodesBadge, isDiodesArt, type DiodesArtName } from "./diodes-art";
import { EmBadge, emLabel, emScene, isEmArt, type EmArtName } from "./em-art";
import { isEquivalentsArt, EquivalentsArt, EquivalentsBadge, type EquivalentsArtName } from "./equivalents-art";
import { isFlipFlopsFsmArt, FlipFlopsFsmArt, FlipFlopsFsmBadge, type FlipFlopsFsmArtName } from "./flip-flops-fsm-art";
import { isKirchhoffArt, KirchhoffArt, KirchhoffBadge, type KirchhoffArtName } from "./kirchhoff-art";
import { isLinearSystemsArt, LinearSystemsArt, LinearSystemsBadge, type LinearSystemsArtName } from "./linear-systems-art";
import { isMosfetArt, MosfetArt, MosfetBadge, type MosfetArtName } from "./mosfet-art";
import { isOpAmpsArt, OpAmpsArt, OpAmpsBadge, type OpAmpsArtName } from "./op-amps-art";
import { isRatesArt, RatesArt, RatesBadge, type RatesArtName } from "./rates-art";
import {
  isRlcSecondOrderArt,
  RlcSecondOrderArt,
  RlcSecondOrderBadge,
  type RlcSecondOrderArtName,
} from "./rlc-second-order-art";
import {
  isSemiconductorsArt,
  SemiconductorsArt,
  SemiconductorsBadge,
  type SemiconductorsArtName,
} from "./semiconductors-art";
import {
  isSmallSignalArt,
  SmallSignalArt,
  SmallSignalBadge,
  type SmallSignalArtName,
} from "./small-signal-art";
import { isStorageArt, StorageArt, StorageBadge, type StorageArtName } from "./storage-art";
import {
  isSuperpositionArt,
  SuperpositionArt,
  SuperpositionBadge,
  type SuperpositionArtName,
} from "./superposition-art";

type ClassicArt = Exclude<
  ArtName,
  | KirchhoffArtName
  | EmArtName
  | LinearSystemsArtName
  | EquivalentsArtName
  | StorageArtName
  | AcArtName
  | FlipFlopsFsmArtName
  | RatesArtName
  | AccumulationArtName
  | SuperpositionArtName
  | OpAmpsArtName
  | AcSteadyStateArtName
  | AcPowerArtName
  | BitsNumbersArtName
  | RlcSecondOrderArtName
  | DesignProjectArtName
  | SemiconductorsArtName
  | DiodesArtName
  | BjtArtName
  | MosfetArtName
  | SmallSignalArtName
>;

export function Logo({ size = 28 }: { size?: number }) {
  return (
    <svg className="logo" width={size} height={size} viewBox="0 0 48 48" aria-hidden>
      <circle cx="24" cy="24" r="20" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <path d="M26 11 L17 26 h8 l-3 12 12-16 h-8 Z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}

/** Original bench drawing for the home stage. Not a chapter illustration. */
export function HeroBench() {
  return (
    <svg viewBox="0 0 640 420" role="img" aria-label="A battery, two resistors, and an LED on a paper grid, with current moving around the loop">
      <rect width="640" height="420" fill="none" />
      <path d="M80 250 H250 V90 H470 V310 H80 Z" className="trace" />
      <g transform="translate(70 250)" className="trace">
        <line x1="0" y1="-22" x2="0" y2="22" strokeWidth="3" />
        <line x1="12" y1="-12" x2="12" y2="12" />
      </g>
      <path d="M150 250 h16 l8 -14 16 28 16 -28 16 28 8 -14 h16" className="trace" />
      <path d="M360 90 h16 l8 -14 16 28 16 -28 16 28 8 -14 h16" className="trace" transform="rotate(90 400 90)" />
      <g transform="translate(470 200)" className="trace-hot">
        <polygon points="-12,-14 14,0 -12,14" fill="none" />
        <line x1="14" y1="-14" x2="14" y2="14" />
      </g>
      <circle r="5" className="hero-dot" />
    </svg>
  );
}

/** Numbered chip, a leader, and a dot. New chapters can label a part with this. */
export function ArtCallout({ n, x, y, labelX, labelY }: { n: string; x: number; y: number; labelX: number; labelY: number }) {
  return (
    <g className="art-callout">
      <line x1={labelX} y1={labelY} x2={x} y2={y} className="art-leader" />
      <circle cx={x} cy={y} r="3.5" className="art-callout-dot" />
      <circle cx={labelX} cy={labelY} r="12" className="art-chip" />
      <text x={labelX} y={labelY + 4} textAnchor="middle" className="art-chip-num">
        {n}
      </text>
    </g>
  );
}

export function Art({ name }: { name: ArtName }) {
  if (isKirchhoffArt(name)) return <KirchhoffArt name={name} />;
  if (isLinearSystemsArt(name)) return <LinearSystemsArt name={name} />;
  if (isEquivalentsArt(name)) return <EquivalentsArt name={name} />;
  if (isStorageArt(name)) return <StorageArt name={name} />;
  if (isAcArt(name)) return <AcArt name={name} />;
  if (isFlipFlopsFsmArt(name)) return <FlipFlopsFsmArt name={name} />;
  if (isRatesArt(name)) return <RatesArt name={name} />;
  if (isAccumulationArt(name)) return <AccumulationArt name={name} />;
  if (isSuperpositionArt(name)) return <SuperpositionArt name={name} />;
  if (isOpAmpsArt(name)) return <OpAmpsArt name={name} />;
  if (isAcSteadyStateArt(name)) return <AcSteadyStateArt name={name} />;
  if (isAcPowerArt(name)) return <AcPowerArt name={name} />;
  if (isBitsNumbersArt(name)) return <BitsNumbersArt name={name} />;
  if (isRlcSecondOrderArt(name)) return <RlcSecondOrderArt name={name} />;
  if (isDesignProjectArt(name)) return <DesignProjectArt name={name} />;
  if (isSemiconductorsArt(name)) return <SemiconductorsArt name={name} />;
  if (isDiodesArt(name)) return <DiodesArt name={name} />;
  if (isBjtArt(name)) return <BjtArt name={name} />;
  if (isMosfetArt(name)) return <MosfetArt name={name} />;
  if (isSmallSignalArt(name)) return <SmallSignalArt name={name} />;
  if (isEmArt(name)) {
    return (
      <div className="art-frame" data-unit="I" data-art={name}>
        <svg viewBox="0 0 640 280" role="img" aria-label={emLabel(name)}>
          {emScene(name)}
        </svg>
      </div>
    );
  }
  return (
    <div className="art-frame" data-art={name}>
      <svg viewBox="0 0 640 280" role="img" aria-label={label(name)}>
        <Background />
        {scene(name)}
      </svg>
    </div>
  );
}

function label(name: ClassicArt): string {
  switch (name) {
    case "prefixes":
      return "A scale of powers of ten from micro to mega";
    case "electrons":
      return "Charges drifting past a point, which is current";
    case "voltage":
      return "A battery raising the energy of each coulomb";
    case "pipe":
      return "A narrowed pipe beside the real Ohm's law statement";
    case "ohm":
      return "A single loop of a battery and a resistor";
    case "heat":
      return "A resistor turning electrical energy into heat";
    case "series":
      return "Three resistors in one loop";
    case "parallel":
      return "Two resistors sharing both nodes";
    case "combo":
      return "A series resistor feeding a parallel pair";
    case "divider":
      return "A two-resistor divider";
    case "kvl":
      return "A loop with arrows for voltage drops";
    case "phasor":
      return "A phasor arrow and its rectangular components";
    case "devices":
      return "A diode, a transistor, and a logic gate sketched as symbols";
    case "triangle":
      return "An oblique triangle with sides and opposite angles";
  }
}

function Background() {
  const lines = [];
  for (let x = 20; x < 640; x += 20) lines.push(<line key={`v${x}`} x1={x} y1="0" x2={x} y2="280" className="grid-line" />);
  for (let y = 20; y < 280; y += 20) lines.push(<line key={`h${y}`} x1="0" y1={y} x2="640" y2={y} className="grid-line" />);
  return (
    <g>
      <rect width="640" height="280" className="art-bg" />
      {lines}
    </g>
  );
}

function scene(name: ClassicArt) {
  switch (name) {
    case "prefixes":
      return (
        <g>
          {["µ", "m", "1", "k", "M"].map((tick, i) => (
            <g key={tick} transform={`translate(${80 + i * 110} 150)`}>
              <line x1="0" y1="0" x2="90" y2="0" className="trace" />
              <circle cx="0" cy="0" r={8 + i} className={i === 2 ? "node-hot" : "node"} />
              <text y="36" textAnchor="middle" className="art-label">
                {tick}
              </text>
              <text y="-22" textAnchor="middle" className="art-faint">
                {["10⁻⁶", "10⁻³", "10⁰", "10³", "10⁶"][i]}
              </text>
            </g>
          ))}
        </g>
      );
    case "electrons":
      return (
        <g>
          <path d="M40 150 H600" className="trace" />
          {[70, 120, 180, 250, 330, 420, 500, 560].map((x, i) => (
            <circle key={x} cx={x} cy={150} r="7" className={i % 2 ? "node-hot electron" : "node electron"} style={{ animationDelay: `${i * 0.15}s` }} />
          ))}
          <text x="320" y="210" textAnchor="middle" className="art-label">
            charge past this point, per second
          </text>
          <path d="M300 110 v40 M292 142 l8 12 8-12" className="trace" />
        </g>
      );
    case "voltage":
      return (
        <g>
          <Battery x={90} y={150} />
          <path d="M150 150 H520" className="trace" />
          <text x="340" y="120" textAnchor="middle" className="art-label">
            9 J for each coulomb
          </text>
          <text x="340" y="200" textAnchor="middle" className="art-faint">
            that ratio is 9 volts
          </text>
        </g>
      );
    case "pipe":
      return (
        <g>
          <path d="M40 120 H180 C220 120 230 90 280 90 H400 C450 90 460 140 500 140 H610" className="pipe" fill="none" />
          <path d="M40 180 H180 C220 180 230 200 280 200 H400 C450 200 460 170 500 170 H610" className="pipe" fill="none" />
          <text x="320" y="250" textAnchor="middle" className="art-faint">
            a sketch. The law is still V = IR
          </text>
        </g>
      );
    case "ohm":
      return (
        <g>
          <Battery x={80} y={160} />
          <path d="M140 160 H230" className="trace" />
          <Resistor x={230} y={160} />
          <path d="M360 160 H520 V70 H140 V160" className="trace" />
          <text x="295" y="140" textAnchor="middle" className="art-label">
            I = V / R
          </text>
        </g>
      );
    case "heat":
      return (
        <g>
          <Resistor x={250} y={150} />
          {[0, 1, 2, 3, 4].map((i) => (
            <path key={i} d={`M${270 + i * 18} 110 q6 -18 12 0`} className="heat" />
          ))}
          <text x="320" y="230" textAnchor="middle" className="art-label">
            P = I²R, all of it heat
          </text>
        </g>
      );
    case "series":
      return (
        <g>
          <Battery x={50} y={170} />
          <path d="M110 170 H160" className="trace" />
          <Resistor x={160} y={170} label="R1" />
          <Resistor x={300} y={170} label="R2" />
          <Resistor x={440} y={170} label="R3" />
          <path d="M570 170 H600 V60 H110 V170" className="trace" />
        </g>
      );
    case "parallel":
      return (
        <g>
          <Battery x={60} y={150} />
          <path d="M120 150 H200 V70 H520 V230 H200 V150" className="trace" />
          <Resistor x={250} y={70} label="R1" />
          <Resistor x={250} y={230} label="R2" />
        </g>
      );
    case "combo":
      return (
        <g>
          <Battery x={40} y={150} />
          <path d="M100 150 H150" className="trace" />
          <Resistor x={150} y={150} label="Rs" />
          <path d="M280 150 H340 V70 H540 V230 H340 V150" className="trace" />
          <Resistor x={360} y={70} label="Ra" />
          <Resistor x={360} y={230} label="Rb" />
          <text x="450" y="150" textAnchor="middle" className="art-faint">
            pair first
          </text>
        </g>
      );
    case "divider":
      return (
        <g>
          <Battery x={70} y={180} />
          <path d="M130 180 H200 V80 H480 V180 H200" className="trace" />
          <Resistor x={230} y={80} label="R1" />
          <path d="M400 80 V180" className="trace-dim" />
          <Resistor x={230} y={180} label="R2" />
          <text x="500" y="130" className="art-label">
            Vout
          </text>
        </g>
      );
    case "kvl":
      return (
        <g>
          <rect x="140" y="50" width="360" height="170" rx="16" className="trace" fill="none" />
          <text x="320" y="145" textAnchor="middle" className="art-label">
            ΣV = 0 around the loop
          </text>
        </g>
      );
    case "phasor":
      return (
        <g>
          <line x1="120" y1="200" x2="420" y2="200" className="trace-dim" />
          <line x1="120" y1="200" x2="120" y2="40" className="trace-dim" />
          <line x1="120" y1="200" x2="360" y2="80" className="trace-hot" />
          <line x1="360" y1="80" x2="360" y2="200" className="trace" strokeDasharray="4 4" />
          <line x1="120" y1="200" x2="360" y2="200" className="trace" />
          <text x="240" y="230" textAnchor="middle" className="art-faint">
            a + bi
          </text>
        </g>
      );
    case "devices":
      return (
        <g>
          <path d="M80 150 h40 l20 -28 v56 l20 -28 h40" className="trace" fill="none" />
          <text x="140" y="210" textAnchor="middle" className="art-faint">
            diode
          </text>
          <path d="M300 90 v120 M300 130 h50 M300 110 l40 -20 M300 150 l40 20" className="trace" fill="none" />
          <text x="330" y="230" textAnchor="middle" className="art-faint">
            transistor
          </text>
          <path d="M470 110 h40 l30 40 l-30 40 h-40 v-80" className="trace" fill="none" />
          <text x="510" y="230" textAnchor="middle" className="art-faint">
            gate
          </text>
        </g>
      );
    case "triangle":
      return (
        <g>
          <path d="M120 210 L420 210 L250 60 Z" className="trace" fill="none" />
          <text x="270" y="200" textAnchor="middle" className="art-label">
            c
          </text>
          <text x="160" y="130" className="art-label">
            b
          </text>
          <text x="350" y="130" className="art-label">
            a
          </text>
          <text x="140" y="230" className="art-faint">
            A
          </text>
          <text x="430" y="230" className="art-faint">
            B
          </text>
          <text x="250" y="48" textAnchor="middle" className="art-faint">
            C
          </text>
        </g>
      );
  }
}

export function Battery({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`} className="trace">
      <line x1="0" y1="-22" x2="0" y2="22" strokeWidth="3" />
      <line x1="14" y1="-12" x2="14" y2="12" strokeWidth="1.6" />
    </g>
  );
}

export function Resistor({ x, y, label }: { x: number; y: number; label?: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M0 0 h16 l8 -14 16 28 16 -28 16 28 16 -28 8 14 h16" className="trace" fill="none" />
      {label ? (
        <text x="56" y="-22" textAnchor="middle" className="art-faint">
          {label}
        </text>
      ) : null}
    </g>
  );
}

export function Badge({ id, earned = true }: { id: string; earned?: boolean }) {
  if (id === "kirchhoff") return <KirchhoffBadge />;
  if (id === "linear-systems") return <LinearSystemsBadge earned={earned} />;
  if (id === "equivalents") return <EquivalentsBadge earned={earned} />;
  if (id === "storage") return <StorageBadge earned={earned} />;
  if (id === "ac") return <AcBadge earned={earned} />;
  if (id === "flip-flops-fsm") return <FlipFlopsFsmBadge earned={earned} />;
  if (id === "rates") return <RatesBadge earned={earned} />;
  if (id === "accumulation") return <AccumulationBadge earned={earned} />;
  if (id === "superposition") return <SuperpositionBadge earned={earned} />;
  if (id === "op-amps") return <OpAmpsBadge earned={earned} />;
  if (id === "ac-steady-state") return <AcSteadyStateBadge earned={earned} />;
  if (id === "ac-power") return <AcPowerBadge earned={earned} />;
  if (id === "bits-numbers") return <BitsNumbersBadge earned={earned} />;
  if (id === "rlc-second-order") return <RlcSecondOrderBadge earned={earned} />;
  if (id === "design-mini-project") return <DesignProjectBadge earned={earned} />;
  if (id === "semiconductors") return <SemiconductorsBadge earned={earned} />;
  if (id === "diodes") return <DiodesBadge earned={earned} />;
  if (id === "bjts") return <BjtBadge earned={earned} />;
  if (id === "mosfets") return <MosfetBadge earned={earned} />;
  if (id === "small-signal") return <SmallSignalBadge earned={earned} />;
  if (id === "efields" || id === "bfields" || id === "faraday") return <EmBadge id={id} />;
  const chapter = CHAPTERS.find((item) => item.id === id);
  const numeral = String(chapter?.number ?? "").padStart(2, "0");
  return (
    <svg className={earned ? "badge is-earned" : "badge is-locked"} viewBox="0 0 72 72" role="img" aria-label={earned ? `Chapter ${numeral} badge` : `Chapter ${numeral} badge, locked`}>
      <circle cx="36" cy="36" r="30" className="badge-ring" />
      <circle cx="36" cy="36" r="22" className="badge-core" />
      <circle cx="36" cy="36" r="22" className="badge-rim" />
      <text x="36" y="42" textAnchor="middle" className="badge-glyph">
        {numeral}
      </text>
      {earned ? null : <path d="M30 34 v-4 a6 6 0 0 1 12 0 v4" fill="none" stroke="currentColor" strokeWidth="1.6" />}
    </svg>
  );
}
