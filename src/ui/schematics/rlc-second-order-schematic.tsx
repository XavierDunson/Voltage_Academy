import { formatQty } from "../../lib/format";

const INK = "var(--ink)";
const FAINT = "var(--ink-3)";
const RULE = "var(--rule)";
const PAPER = "var(--paper)";
const PAPER_HI = "var(--paper-hi)";
const ACCENT = "var(--accent)";
const ACCENT_INK = "var(--accent-ink)";
const SIG = "var(--k-sig)";
const PWR = "var(--k-pwr)";
const MONO = "var(--mono)";

export interface RlcResponseSpec {
  topology: "series" | "parallel";
  rOhms: number;
  lHenries: number;
  cFarads: number;
  regime: "overdamped" | "critical" | "underdamped";
  stepVolts?: number;
  noteLabel?: string;
}

function criticalStep(u: number): number {
  return 1 - (1 + u) * Math.exp(-u);
}

function overdampedStep(u: number, zeta: number): number {
  const s = Math.sqrt(Math.max(1e-12, zeta * zeta - 1));
  const r1 = zeta - s;
  const r2 = zeta + s;
  if (Math.abs(r2 - r1) < 1e-6) return criticalStep(u);
  return 1 - (r2 * Math.exp(-r1 * u) - r1 * Math.exp(-r2 * u)) / (r2 - r1);
}

function underdampedStep(u: number, zeta: number): number {
  const beta = Math.sqrt(Math.max(1e-12, 1 - zeta * zeta));
  return 1 - Math.exp(-zeta * u) * (Math.cos(beta * u) + (zeta / beta) * Math.sin(beta * u));
}

function SeriesSchematic({ spec }: { spec: RlcResponseSpec }) {
  const sourceLabel = spec.stepVolts !== undefined ? formatQty(spec.stepVolts, "V") : "Vstep";
  return (
    <g>
      <path
        d="M82 66 V106 M82 146 V182 H258 V130 M82 66 H104 M160 66 H176 M224 66 H258 V114"
        fill="none"
        stroke={INK}
        strokeWidth="2"
        strokeLinecap="round"
      />
      {/* Step source */}
      <g stroke={PWR} fill="none">
        <line x1="69" y1="108" x2="95" y2="108" strokeWidth="2.6" strokeLinecap="round" />
        <line x1="75" y1="118" x2="89" y2="118" strokeWidth="1.8" strokeLinecap="round" />
        <line x1="69" y1="128" x2="95" y2="128" strokeWidth="2.6" strokeLinecap="round" />
        <line x1="75" y1="138" x2="89" y2="138" strokeWidth="1.8" strokeLinecap="round" />
      </g>
      <text x="62" y="127" textAnchor="end" fill={PWR} fontSize="11.5" fontWeight="600" fontFamily={MONO}>
        {sourceLabel}
      </text>
      {/* Resistor R */}
      <path
        d="M104 66 h6 l5 -9 10 18 10 -18 10 18 5 -9 h6"
        fill="none"
        stroke={INK}
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <text x="132" y="48" textAnchor="middle" fill={INK} fontSize="11.5" fontFamily={MONO}>
        {`R ${formatQty(spec.rOhms, "Ω")}`}
      </text>
      {/* Inductor L */}
      <path
        d="M176 66 a6 6 0 0 1 12 0 a6 6 0 0 1 12 0 a6 6 0 0 1 12 0 a6 6 0 0 1 12 0"
        fill="none"
        stroke={SIG}
        strokeWidth="2.3"
        strokeLinecap="round"
      />
      <text x="200" y="90" textAnchor="middle" fill={SIG} fontSize="11.5" fontFamily={MONO}>
        {`L ${formatQty(spec.lHenries, "H")}`}
      </text>
      {/* Capacitor C */}
      <line x1="240" y1="114" x2="276" y2="114" stroke={ACCENT} strokeWidth="2.8" strokeLinecap="round" />
      <line x1="240" y1="130" x2="276" y2="130" stroke={ACCENT} strokeWidth="2.8" strokeLinecap="round" />
      <text x="232" y="126" textAnchor="end" fill={ACCENT_INK} fontSize="11.5" fontWeight="600" fontFamily={MONO}>
        {`C ${formatQty(spec.cFarads, "F")}`}
      </text>
      {/* Ground */}
      <g transform="translate(170 182)" stroke={INK} strokeWidth="1.8" strokeLinecap="round">
        <line x1="0" y1="0" x2="0" y2="8" />
        <line x1="-9" y1="8" x2="9" y2="8" />
        <line x1="-5" y1="13" x2="5" y2="13" />
        <line x1="-2" y1="18" x2="2" y2="18" />
      </g>
    </g>
  );
}

function ParallelSchematic({ spec }: { spec: RlcResponseSpec }) {
  const driveLabel = spec.stepVolts !== undefined ? `${formatQty(spec.stepVolts, "V")} step` : "Istep";
  return (
    <g>
      {/* Top and bottom rails */}
      <path d="M64 70 H254 M64 180 H254" fill="none" stroke={INK} strokeWidth="2" strokeLinecap="round" />
      {/* Source branch */}
      <path d="M64 70 V109 M64 141 V180" fill="none" stroke={INK} strokeWidth="2" />
      <circle cx="64" cy="125" r="16" fill={PAPER_HI} stroke={SIG} strokeWidth="2" />
      <path d="M64 135 V115 M59 121 L64 113 L69 121" fill="none" stroke={SIG} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <text x="64" y="200" textAnchor="middle" fill={PWR} fontSize="11" fontWeight="600" fontFamily={MONO}>
        {driveLabel}
      </text>
      {/* Resistor branch */}
      <path d="M124 70 V92 M124 158 V180" fill="none" stroke={INK} strokeWidth="2" />
      <path
        d="M124 92 v6 l9 5 -18 10 18 10 -18 10 18 10 -9 5 v10"
        fill="none"
        stroke={INK}
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <circle cx="124" cy="70" r="3" fill={INK} />
      <circle cx="124" cy="180" r="3" fill={INK} />
      <text x="124" y="54" textAnchor="middle" fill={INK} fontSize="11.5" fontFamily={MONO}>
        {`R ${formatQty(spec.rOhms, "Ω")}`}
      </text>
      {/* Inductor branch */}
      <path d="M188 70 V98 M188 154 V180" fill="none" stroke={INK} strokeWidth="2" />
      <path
        d="M188 98 a7 7 0 0 1 0 14 a7 7 0 0 1 0 14 a7 7 0 0 1 0 14 a7 7 0 0 1 0 14"
        fill="none"
        stroke={SIG}
        strokeWidth="2.3"
        strokeLinecap="round"
      />
      <circle cx="188" cy="70" r="3" fill={INK} />
      <circle cx="188" cy="180" r="3" fill={INK} />
      <text x="188" y="200" textAnchor="middle" fill={SIG} fontSize="11.5" fontFamily={MONO}>
        {`L ${formatQty(spec.lHenries, "H")}`}
      </text>
      {/* Capacitor branch */}
      <path d="M254 70 V117 M254 133 V180" fill="none" stroke={INK} strokeWidth="2" />
      <line x1="238" y1="117" x2="270" y2="117" stroke={ACCENT} strokeWidth="2.8" strokeLinecap="round" />
      <line x1="238" y1="133" x2="270" y2="133" stroke={ACCENT} strokeWidth="2.8" strokeLinecap="round" />
      <text x="254" y="54" textAnchor="middle" fill={ACCENT_INK} fontSize="11.5" fontWeight="600" fontFamily={MONO}>
        {`C ${formatQty(spec.cFarads, "F")}`}
      </text>
      {/* Ground */}
      <g transform="translate(124 180)" stroke={INK} strokeWidth="1.8" strokeLinecap="round">
        <line x1="0" y1="0" x2="0" y2="8" />
        <line x1="-9" y1="8" x2="9" y2="8" />
        <line x1="-5" y1="13" x2="5" y2="13" />
        <line x1="-2" y1="18" x2="2" y2="18" />
      </g>
    </g>
  );
}

export function RlcResponseSchematic({ spec }: { spec: RlcResponseSpec }) {
  const r = Math.max(1e-9, spec.rOhms);
  const l = Math.max(1e-12, spec.lHenries);
  const c = Math.max(1e-15, spec.cFarads);

  const omega0 = 1 / Math.sqrt(l * c);
  const alpha = spec.topology === "series" ? r / (2 * l) : 1 / (2 * r * c);
  const rawZeta = alpha / omega0;

  let evalZeta = rawZeta;
  if (spec.regime === "underdamped" && evalZeta >= 0.999) {
    evalZeta = 0.35;
  } else if (spec.regime === "overdamped" && evalZeta <= 1.001) {
    evalZeta = 1.8;
  } else if (spec.regime === "critical") {
    evalZeta = 1;
  }

  let uMax = 8;
  if (spec.regime === "overdamped") {
    const r1 = evalZeta - Math.sqrt(evalZeta * evalZeta - 1);
    uMax = Math.min(15, Math.max(8, 3.6 / Math.max(r1, 0.2)));
  } else if (spec.regime === "underdamped") {
    const beta = Math.sqrt(1 - evalZeta * evalZeta);
    uMax = Math.min(16, Math.max(9, Math.min(3.8 / Math.max(evalZeta, 0.25), (2.3 * 2 * Math.PI) / beta)));
  }

  const yPeak =
    spec.regime === "underdamped"
      ? 1 + Math.exp((-Math.PI * evalZeta) / Math.sqrt(1 - evalZeta * evalZeta))
      : 1;
  const yMax = spec.regime === "underdamped" ? Math.max(1.25, yPeak * 1.12) : 1.16;

  const boxX = 304;
  const boxY = 36;
  const boxW = 312;
  const boxH = 146;
  const plotLeft = 346;
  const plotRight = 602;
  const plotTop = 50;
  const plotBot = 166;
  const plotW = plotRight - plotLeft;
  const plotH = plotBot - plotTop;

  const mapX = (u: number) => plotLeft + (u / uMax) * plotW;
  const mapY = (val: number) => plotBot - (val / yMax) * plotH;

  const samples = 110;
  const critPts: string[] = [];
  const regimePts: string[] = [];

  for (let i = 0; i <= samples; i++) {
    const u = (i / samples) * uMax;
    const x = mapX(u);
    const yc = mapY(criticalStep(u));
    const yVal =
      spec.regime === "overdamped"
        ? overdampedStep(u, evalZeta)
        : spec.regime === "underdamped"
          ? underdampedStep(u, evalZeta)
          : criticalStep(u);
    const yr = mapY(yVal);
    const prefix = i === 0 ? "M" : "L";
    critPts.push(`${prefix}${x.toFixed(1)} ${yc.toFixed(1)}`);
    regimePts.push(`${prefix}${x.toFixed(1)} ${yr.toFixed(1)}`);
  }

  const targetY = mapY(1);
  const halfY = mapY(0.5);
  const hasVolts = spec.stepVolts !== undefined && spec.stepVolts > 0;
  const targetLabel = hasVolts ? formatQty(spec.stepVolts!, "V") : "1";
  const tEnd = uMax / omega0;

  return (
    <g>
      {/* Left header & schematic */}
      <text x="24" y="26" fill={INK} fontSize="11.5" fontWeight="600" fontFamily={MONO}>
        {spec.topology === "series" ? "SERIES RLC" : "PARALLEL RLC"}
      </text>
      {spec.topology === "series" ? <SeriesSchematic spec={spec} /> : <ParallelSchematic spec={spec} />}

      {/* Right header & step-response comparison plot */}
      <text x={boxX} y="26" fill={INK} fontSize="11.5" fontWeight="600" fontFamily={MONO}>
        STEP RESPONSE
      </text>
      {spec.noteLabel ? (
        <text x={boxX + boxW} y="26" textAnchor="end" fill={ACCENT_INK} fontSize="11" fontWeight="600" fontFamily={MONO}>
          {spec.noteLabel}
        </text>
      ) : null}

      <rect x={boxX} y={boxY} width={boxW} height={boxH} rx="10" fill={PAPER} stroke={RULE} strokeWidth="1.2" />

      {/* Horizontal reference guides */}
      <line x1={plotLeft} y1={halfY} x2={plotRight} y2={halfY} stroke={INK} strokeOpacity="0.1" strokeWidth="1" />
      <line
        x1={plotLeft}
        y1={targetY}
        x2={plotRight}
        y2={targetY}
        stroke={PWR}
        strokeOpacity="0.7"
        strokeWidth="1.4"
        strokeDasharray="4 3"
      />

      {/* Axes */}
      <line x1={plotLeft} y1={plotTop - 4} x2={plotLeft} y2={plotBot} stroke={INK} strokeOpacity="0.6" strokeWidth="1.5" strokeLinecap="round" />
      <line x1={plotLeft} y1={plotBot} x2={plotRight + 4} y2={plotBot} stroke={INK} strokeOpacity="0.6" strokeWidth="1.5" strokeLinecap="round" />

      {/* Y labels */}
      <text x={plotLeft - 6} y={targetY + 3.5} textAnchor="end" fill={PWR} fontSize="10" fontWeight="600" fontFamily={MONO}>
        {targetLabel}
      </text>
      <text x={plotLeft - 6} y={plotBot + 3.5} textAnchor="end" fill={FAINT} fontSize="10" fontFamily={MONO}>
        0
      </text>

      {/* Dashed critical damping curve vs solid accent regime curve */}
      <path d={critPts.join(" ")} fill="none" stroke={SIG} strokeWidth="1.8" strokeDasharray="5 4" />
      <path
        d={regimePts.join(" ")}
        fill="none"
        stroke={ACCENT}
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Time axis labels */}
      <text x={plotLeft} y={boxY + boxH + 14} textAnchor="middle" fill={FAINT} fontSize="10" fontFamily={MONO}>
        0
      </text>
      <text x={(plotLeft + plotRight) / 2} y={boxY + boxH + 14} textAnchor="middle" fill={FAINT} fontSize="10" fontFamily={MONO}>
        time t
      </text>
      <text x={plotRight} y={boxY + boxH + 14} textAnchor="end" fill={FAINT} fontSize="10" fontFamily={MONO}>
        {formatQty(tEnd, "s")}
      </text>

      {/* Curve legend */}
      <line x1="312" y1="212" x2="332" y2="212" stroke={ACCENT} strokeWidth="2.5" strokeLinecap="round" />
      <text x="338" y="216" fill={ACCENT_INK} fontSize="10.5" fontWeight="600" fontFamily={MONO}>
        circuit response
      </text>
      <line x1="464" y1="212" x2="484" y2="212" stroke={SIG} strokeWidth="1.8" strokeDasharray="5 4" />
      <text x="490" y="216" fill={SIG} fontSize="10.5" fontFamily={MONO}>
        critical reference
      </text>
    </g>
  );
}
