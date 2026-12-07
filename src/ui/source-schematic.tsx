import type { SchematicSpec } from "../course/types";
import { formatQty } from "../lib/format";

const INK = "var(--ink)";
const ACCENT = "var(--accent)";
const PAPER = "var(--paper-hi)";
const FAINT = "var(--ink-3)";
const MONO = "var(--mono)";

/** Diamond for a dependent source. Numbers come from the problem, so this stays in code. */
export function SourceSchematic({ spec }: { spec: SchematicSpec }) {
  const label = spec.note ?? "Dependent source";
  return (
    <figure className="schematic">
      <svg viewBox="0 0 640 220" role="img" aria-label={label}>
        <rect width="640" height="220" rx="18" fill={PAPER} />
        {spec.source === "VCCS" && spec.resistors.length > 1 ? <Node spec={spec} /> : null}
        {spec.source === "CCCS" ? <Copied spec={spec} /> : null}
        {spec.source === "VCVS" || spec.source === "CCVS" ? <Loop spec={spec} /> : null}
        {spec.source === "VCCS" && spec.resistors.length === 1 ? <Fed spec={spec} /> : null}
      </svg>
    </figure>
  );
}

function Loop({ spec }: { spec: SchematicSpec }) {
  const resistor = spec.resistors[0];
  const gain = spec.source === "CCVS" ? `${formatQty(spec.gain ?? 0, "Ω")} · i` : `× ${trim(spec.gain ?? 0)}`;
  return (
    <g fill="none" stroke={INK} strokeWidth="2">
      <Cell x={70} y={120} />
      <text x="70" y="78" textAnchor="middle" fill={INK} fontFamily={MONO} fontSize="14" stroke="none">
        {formatQty(spec.volts, "V")}
      </text>
      <path d="M96 120 H150" />
      <Zig x={150} y={120} />
      <text x="210" y="100" textAnchor="middle" fill={FAINT} fontFamily={MONO} fontSize="13" stroke="none">
        {resistor ? `${resistor.label} ${formatQty(resistor.ohms, "Ω")}` : ""}
      </text>
      <path d="M270 120 H330" />
      <Diamond x={390} y={120} name={spec.source ?? "VCVS"} detail={gain} />
      <path d="M450 120 H560 V48 H70 V96" />
    </g>
  );
}

function Fed({ spec }: { spec: SchematicSpec }) {
  const load = spec.resistors[0];
  return (
    <g fill="none" stroke={INK} strokeWidth="2">
      <Cell x={80} y={70} />
      <text x="80" y="36" textAnchor="middle" fill={INK} fontFamily={MONO} fontSize="14" stroke="none">
        {formatQty(spec.volts, "V")}
      </text>
      <path d="M80 96 V150 H250" />
      <Diamond x={310} y={150} name="VCCS" detail={`${trim(spec.gain ?? 0)} S`} />
      <path d="M370 150 H430" />
      <Zig x={430} y={150} />
      <text x="490" y="128" textAnchor="middle" fill={FAINT} fontFamily={MONO} fontSize="13" stroke="none">
        {load ? `${load.label} ${formatQty(load.ohms, "Ω")}` : ""}
      </text>
      <path d="M550 150 H590 V70 H106" />
      <text x="180" y="132" fill={ACCENT} fontFamily={MONO} fontSize="13" stroke="none">
        listens to the battery
      </text>
    </g>
  );
}

function Copied({ spec }: { spec: SchematicSpec }) {
  const [sense, load] = spec.resistors;
  return (
    <g fill="none" stroke={INK} strokeWidth="2">
      <Cell x={64} y={78} />
      <text x="64" y="40" textAnchor="middle" fill={INK} fontFamily={MONO} fontSize="14" stroke="none">
        {formatQty(spec.volts, "V")}
      </text>
      <path d="M90 78 H140" />
      <Zig x={140} y={78} />
      <text x="200" y="58" textAnchor="middle" fill={FAINT} fontFamily={MONO} fontSize="13" stroke="none">
        {sense ? `${sense.label} ${formatQty(sense.ohms, "Ω")}` : ""}
      </text>
      <path d="M260 78 H300 V170 H64 V104" />
      <Diamond x={390} y={150} name="CCCS" detail={`× ${trim(spec.gain ?? 0)}`} />
      <path d="M450 150 H490" />
      <Zig x={490} y={150} />
      <text x="548" y="128" textAnchor="middle" fill={FAINT} fontFamily={MONO} fontSize="13" stroke="none">
        {load ? `${load.label} ${formatQty(load.ohms, "Ω")}` : ""}
      </text>
      <path d="M300 170 H330" stroke={ACCENT} />
    </g>
  );
}

function Node({ spec }: { spec: SchematicSpec }) {
  const [top, bottom] = spec.resistors;
  return (
    <g fill="none" stroke={INK} strokeWidth="2">
      <Cell x={70} y={120} />
      <text x="70" y="78" textAnchor="middle" fill={INK} fontFamily={MONO} fontSize="14" stroke="none">
        {formatQty(spec.volts, "V")}
      </text>
      <path d="M96 120 H140" />
      <Zig x={140} y={120} />
      <text x="200" y="100" textAnchor="middle" fill={FAINT} fontFamily={MONO} fontSize="13" stroke="none">
        {top ? formatQty(top.ohms, "Ω") : ""}
      </text>
      <path d="M260 120 H320" />
      <circle cx="320" cy="120" r="5" fill={ACCENT} stroke="none" />
      <path d="M320 120 V150" />
      <Zig x={300} y={186} />
      <text x="250" y="176" fill={FAINT} fontFamily={MONO} fontSize="13" stroke="none">
        {bottom ? formatQty(bottom.ohms, "Ω") : ""}
      </text>
      <path d="M360 186 H70 V146" />
      <Diamond x={470} y={120} name="VCCS" detail={`${trim(spec.gain ?? 0)} S`} />
      <path d="M320 120 H410" stroke={ACCENT} />
      <text x="390" y="78" textAnchor="middle" fill={FAINT} fontFamily={MONO} fontSize="13" stroke="none">
        v
      </text>
    </g>
  );
}

function Cell({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <line x1="0" y1="-16" x2="0" y2="16" strokeWidth="3" />
      <line x1="12" y1="-9" x2="12" y2="9" />
    </g>
  );
}

function Zig({ x, y }: { x: number; y: number }) {
  return <path d={`M${x} ${y} h12 l8 -12 16 24 16 -24 16 24 8 -12 h12`} />;
}

function Diamond({ x, y, name, detail }: { x: number; y: number; name: string; detail: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <polygon points="0,-28 36,0 0,28 -36,0" fill="var(--paper-hi)" />
      <text y="4" textAnchor="middle" fill={INK} fontFamily={MONO} fontSize="13" stroke="none">
        {name}
      </text>
      <text y="-36" textAnchor="middle" fill={FAINT} fontFamily={MONO} fontSize="13" stroke="none">
        {detail}
      </text>
    </g>
  );
}

function trim(value: number): string {
  if (!Number.isFinite(value)) return "";
  const abs = Math.abs(value);
  if (abs !== 0 && (abs < 0.01 || abs >= 1000)) return value.toExponential(2).replace("+", "");
  return String(Number(value.toPrecision(4)));
}
