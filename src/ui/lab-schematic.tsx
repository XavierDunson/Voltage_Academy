import { useId } from "react";
import type { SchematicSpec } from "../course/types";
import { formatQty } from "../lib/format";

const INK = "var(--ink)";
const ACCENT = "var(--accent)";
const ACCENT_INK = "var(--accent-ink)";
const PWR = "var(--k-pwr)";
const PAPER = "var(--paper-hi)";
const FAINT = "var(--ink-3)";
const MONO = "var(--mono)";
const SERIF = "var(--serif)";

export function isLabSchematic(kind: SchematicSpec["kind"]): boolean {
  return kind === "junction" || kind === "loop" || kind === "vsplit" || kind === "isplit" || kind === "strip";
}

export function LabSchematic({ spec }: { spec: SchematicSpec }) {
  const raw = useId().replace(/:/g, "");
  const marker = `arr-${raw}`;
  return (
    <figure className="schematic k5-schematic">
      <svg viewBox="0 0 640 230" role="img" aria-label={spec.note ?? "Circuit diagram"}>
        <defs>
          <marker id={marker} markerWidth="8" markerHeight="8" refX="7" refY="3" orient="auto">
            <path d="M0 0 L7 3 L0 6 Z" fill={ACCENT} />
          </marker>
        </defs>
        <rect width="640" height="230" rx="18" fill={PAPER} />
        {spec.kind === "junction" ? <Junction spec={spec} marker={marker} /> : null}
        {spec.kind === "loop" ? <Loop spec={spec} marker={marker} /> : null}
        {spec.kind === "vsplit" ? <VSplit spec={spec} /> : null}
        {spec.kind === "isplit" ? <ISplit spec={spec} marker={marker} /> : null}
        {spec.kind === "strip" ? <Strip spec={spec} marker={marker} /> : null}
      </svg>
    </figure>
  );
}

function Junction({ spec, marker }: { spec: SchematicSpec; marker: string }) {
  const spots = [
    { x1: 36, y1: 115, x2: 250, y2: 115, tx: 140, ty: 98 },
    { x1: 320, y1: 24, x2: 320, y2: 96, tx: 408, ty: 64 },
    { x1: 604, y1: 115, x2: 390, y2: 115, tx: 500, ty: 98 },
    { x1: 320, y1: 214, x2: 320, y2: 134, tx: 408, ty: 206 },
  ];
  const branches = spec.branches ?? [];
  return (
    <g>
      <circle cx="320" cy="115" r="7" fill={ACCENT} />
      {branches.map((branch, index) => {
        const spot = spots[index];
        if (!spot) return null;
        const into = branch.into;
        return (
          <g key={`${branch.label}-${index}`}>
            <line
              x1={into ? spot.x1 : spot.x2}
              y1={into ? spot.y1 : spot.y2}
              x2={into ? spot.x2 : spot.x1}
              y2={into ? spot.y2 : spot.y1}
              stroke={ACCENT}
              strokeWidth="2.4"
              markerEnd={`url(#${marker})`}
            />
            <text x={spot.tx} y={spot.ty} textAnchor="middle" fill={INK} fontSize="16" fontFamily={MONO}>
              {branch.label}
            </text>
          </g>
        );
      })}
    </g>
  );
}

function Loop({ spec, marker }: { spec: SchematicSpec; marker: string }) {
  return (
    <g stroke={INK} fill="none" strokeWidth="2">
      <path d="M90 150 H150" />
      <Cell x={48} y={150} />
      <text x="36" y="40" fill={INK} stroke="none" fontSize="14" fontFamily={MONO}>
        {formatQty(spec.volts, "V")} rise
      </text>
      {spec.resistors.map((resistor, index) => (
        <Zig key={resistor.label} x={150 + index * 150} y={78} label={`${resistor.label} drop`} />
      ))}
      <path d={`M${150 + spec.resistors.length * 150} 48 H560 V150 H90`} />
      <path d="M200 150 H520" stroke={ACCENT} strokeDasharray="6 5" markerEnd={`url(#${marker})`} />
      <text x="360" y="142" textAnchor="middle" fill={ACCENT_INK} stroke="none" fontSize="13" fontFamily={MONO}>
        walk this way
      </text>
      <text x="320" y="210" textAnchor="middle" fill={FAINT} stroke="none" fontSize="13" fontFamily={SERIF}>
        rises and drops around one loop
      </text>
    </g>
  );
}

function VSplit({ spec }: { spec: SchematicSpec }) {
  const [top, bottom] = spec.resistors;
  return (
    <g>
      <Cell x={70} y={160} />
      <text x="48" y="48" fill={INK} fontSize="14" fontFamily={MONO}>
        {formatQty(spec.volts, "V")}
      </text>
      <path d="M110 160 H160 V40 H520 V160 H160" fill="none" stroke={INK} strokeWidth="2" />
      {top ? <Zig x={220} y={40} label={`${top.label} ${formatQty(top.ohms, "Ω")}`} /> : null}
      {bottom ? <Zig x={220} y={160} label={`${bottom.label} ${formatQty(bottom.ohms, "Ω")}`} /> : null}
      <path d="M470 40 V160" fill="none" stroke={ACCENT} strokeWidth="2" />
      <text x="530" y="108" fill={ACCENT_INK} fontSize="13" fontFamily={MONO}>
        Vout
      </text>
    </g>
  );
}

function ISplit({ spec, marker }: { spec: SchematicSpec; marker: string }) {
  return (
    <g>
      <Cell x={48} y={115} />
      <text x="28" y="36" fill={INK} fontSize="14" fontFamily={MONO}>
        {formatQty(spec.volts, "V")}
      </text>
      <path d="M90 115 H150 V48 H560 V182 H150 V115" fill="none" stroke={INK} strokeWidth="2" />
      {spec.resistors.map((resistor, index) => (
        <Zig key={resistor.label} x={250} y={48 + index * 134} label={`${resistor.label} ${formatQty(resistor.ohms, "Ω")}`} />
      ))}
      <path d="M150 115 H230" stroke={ACCENT} strokeWidth="2.4" markerEnd={`url(#${marker})`} />
      <text x="400" y="120" textAnchor="middle" fill={FAINT} fontSize="13" fontFamily={SERIF}>
        same voltage, currents add
      </text>
    </g>
  );
}

function Strip({ spec, marker }: { spec: SchematicSpec; marker: string }) {
  const [cord, ...loads] = spec.resistors;
  const rails = [52, 115, 178];
  return (
    <g>
      <Cell x={40} y={115} />
      <text x="24" y="36" fill={INK} fontSize="14" fontFamily={MONO}>
        {formatQty(spec.volts, "V")}
      </text>
      <path d="M78 115 H108" fill="none" stroke={INK} strokeWidth="2" />
      {cord ? <Zig x={108} y={115} label={`${cord.label} ${formatQty(cord.ohms, "Ω")}`} /> : null}
      <path d="M176 52 V178" fill="none" stroke={INK} strokeWidth="2" />
      <path d="M560 52 V178 H78 V115" fill="none" stroke={INK} strokeWidth="2" />
      <path d="M176 115 H250" stroke={ACCENT} strokeWidth="2.4" markerEnd={`url(#${marker})`} />
      {loads.map((load, index) => (
        <g key={load.label}>
          <path d={`M176 ${rails[index] ?? 115} H250`} fill="none" stroke={INK} strokeWidth="2" />
          <Zig x={250} y={rails[index] ?? 115} label={`${load.label} ${formatQty(load.ohms, "Ω")}`} />
          <path d={`M318 ${rails[index] ?? 115} H560`} fill="none" stroke={INK} strokeWidth="2" />
        </g>
      ))}
    </g>
  );
}

function Cell({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`} stroke={PWR} fill="none">
      <line x1="0" y1="-18" x2="0" y2="18" strokeWidth="3.2" />
      <line x1="12" y1="-10" x2="12" y2="10" strokeWidth="1.8" />
    </g>
  );
}

function Zig({ x, y, label }: { x: number; y: number; label: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M0 0 h8 l6 -11 12 22 12 -22 12 22 6 -11 h8" fill="none" stroke={INK} strokeWidth="2" />
      <text x="33" y="-16" textAnchor="middle" fill={FAINT} fontSize="12" fontFamily={MONO}>
        {label}
      </text>
    </g>
  );
}
