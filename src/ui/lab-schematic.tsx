import { useId } from "react";
import type { LogicGateKind, LogicSchematicSpec, SchematicSpec, ScopeSpec } from "../course/types";
import { formatNum, formatQty } from "../lib/format";
import { buildKMapGrid, cellToMinterm, kmapDimensions } from "../lib/kmap";

const INK = "var(--ink)";
const ACCENT = "var(--accent)";
const ACCENT_INK = "var(--accent-ink)";
const ACCENT_SOFT = "var(--accent-soft)";
const PWR = "var(--k-pwr)";
const ANA = "var(--k-ana)";
const CTL = "var(--k-ctl)";
const HINT = "var(--hint)";
const HINT_SOFT = "var(--hint-soft)";
const PAPER = "var(--paper-hi)";
const PAPER_BASE = "var(--paper)";
const FAINT = "var(--ink-3)";
const MONO = "var(--mono)";
const SERIF = "var(--serif)";

const SIG = "var(--k-sig)";
const GND = "var(--k-gnd)";

export function isLabSchematic(kind: SchematicSpec["kind"]): boolean {
  return (
    kind === "junction" ||
    kind === "loop" ||
    kind === "vsplit" ||
    kind === "isplit" ||
    kind === "strip" ||
    kind === "two-nodes" ||
    kind === "two-loops" ||
    kind === "two-sources" ||
    kind === "thevenin-div" ||
    kind === "current-src" ||
    kind === "rc-loop" ||
    kind === "rl-loop" ||
    kind === "scope" ||
    kind === "kmap"
    kind === "logic-gates"
  );
}

export function LabSchematic({ spec }: { spec: SchematicSpec }) {
  const raw = useId().replace(/:/g, "");
  const marker = `arr-${raw}`;
  const markerSig = `arr-sig-${raw}`;
  const clipId = `scope-clip-${raw}`;
  const height = spec.kind === "scope" || spec.kind === "kmap" ? 276 : 230;
  return (
    <figure className="schematic k5-schematic">
      <svg viewBox={`0 0 640 ${height}`} role="img" aria-label={spec.note ?? "Circuit diagram"}>
        <defs>
          <marker id={marker} markerWidth="8" markerHeight="8" refX="7" refY="3" orient="auto">
            <path d="M0 0 L7 3 L0 6 Z" fill={ACCENT} />
          </marker>
          <marker id={markerSig} markerWidth="8" markerHeight="8" refX="7" refY="3" orient="auto">
            <path d="M0 0 L7 3 L0 6 Z" fill={SIG} />
          </marker>
        </defs>
        <rect width="640" height={height} rx="18" fill={PAPER} />
        {spec.kind === "junction" ? <Junction spec={spec} marker={marker} /> : null}
        {spec.kind === "loop" ? <Loop spec={spec} marker={marker} /> : null}
        {spec.kind === "vsplit" ? <VSplit spec={spec} /> : null}
        {spec.kind === "isplit" ? <ISplit spec={spec} marker={marker} /> : null}
        {spec.kind === "strip" ? <Strip spec={spec} marker={marker} /> : null}
        {spec.kind === "two-nodes" ? <TwoNodes spec={spec} /> : null}
        {spec.kind === "two-loops" ? <TwoLoops spec={spec} marker={marker} markerSig={markerSig} /> : null}
        {spec.kind === "two-sources" ? <TwoSources spec={spec} marker={marker} /> : null}
        {spec.kind === "thevenin-div" ? <TheveninDiv spec={spec} /> : null}
        {spec.kind === "current-src" ? <CurrentSrc spec={spec} /> : null}
        {spec.kind === "rc-loop" ? <RcLoop spec={spec} /> : null}
        {spec.kind === "rl-loop" ? <RlLoop spec={spec} /> : null}
        {spec.kind === "scope" && spec.scope ? <Scope scope={spec.scope} clipId={clipId} /> : null}
        {spec.kind === "kmap" && spec.kmap ? <KMapDiagram kmap={spec.kmap} /> : null}
        {spec.kind === "logic-gates" && spec.logic ? <LogicGates logic={spec.logic} /> : null}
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

function ZigV({ x, y, label, align = "right", accent = false }: { x: number; y: number; label: string; align?: "left" | "right"; accent?: boolean }) {
  const stroke = accent ? ACCENT : INK;
  const textFill = accent ? ACCENT_INK : FAINT;
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M0 0 v8 l11 6 -22 12 22 12 -22 12 11 6 v8" fill="none" stroke={stroke} strokeWidth={accent ? 2.4 : 2} strokeLinejoin="round" />
      <text
        x={align === "left" ? -18 : 18}
        y="36"
        textAnchor={align === "left" ? "end" : "start"}
        fill={textFill}
        fontSize="12"
        fontFamily={MONO}
      >
        {label}
      </text>
    </g>
  );
}

function CellV({ x, y, label, align = "left" }: { x: number; y: number; label: string; align?: "left" | "right" }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g stroke={PWR} fill="none">
        <line x1="-16" y1="-12" x2="16" y2="-12" strokeWidth="2.8" />
        <line x1="-9" y1="0" x2="9" y2="0" strokeWidth="1.8" />
        <line x1="-16" y1="10" x2="16" y2="10" strokeWidth="2.8" />
        <line x1="-9" y1="22" x2="9" y2="22" strokeWidth="1.8" />
      </g>
      <text x={align === "left" ? -24 : 24} y="8" textAnchor={align === "left" ? "end" : "start"} fill={PWR} fontSize="13" fontFamily={MONO}>
        {label}
      </text>
    </g>
  );
}

function Ground({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`} stroke={GND} strokeWidth="2" strokeLinecap="round">
      <line x1="0" y1="0" x2="0" y2="10" />
      <line x1="-10" y1="10" x2="10" y2="10" />
      <line x1="-6" y1="15" x2="6" y2="15" />
      <line x1="-2" y1="20" x2="2" y2="20" />
    </g>
  );
}

function TwoNodes({ spec }: { spec: SchematicSpec }) {
  const [r1, ra, r2, rb] = spec.resistors;
  return (
    <g>
      <path d="M96 58 V106 M96 140 V192 H524" fill="none" stroke={INK} strokeWidth="2" />
      <CellV x={96} y={118} label={formatQty(spec.volts, "V")} />
      <path d="M96 58 H144" fill="none" stroke={INK} strokeWidth="2" />
      {r1 ? <Zig x={144} y={58} label={`${r1.label} ${formatQty(r1.ohms, "Ω")}`} /> : null}
      <path d="M208 58 H274 H352" fill="none" stroke={INK} strokeWidth="2" />
      {r2 ? <Zig x={352} y={58} label={`${r2.label} ${formatQty(r2.ohms, "Ω")}`} /> : null}
      <path d="M416 58 H496" fill="none" stroke={INK} strokeWidth="2" />
      <path d="M274 58 V94 M274 158 V192" fill="none" stroke={INK} strokeWidth="2" />
      {ra ? <ZigV x={274} y={94} label={`${ra.label} ${formatQty(ra.ohms, "Ω")}`} align="left" /> : null}
      <path d="M496 58 V94 M496 158 V192" fill="none" stroke={INK} strokeWidth="2" />
      {rb ? <ZigV x={496} y={94} label={`${rb.label} ${formatQty(rb.ohms, "Ω")}`} align="right" /> : null}
      <circle cx="274" cy="58" r="6" fill={ACCENT} />
      <circle cx="496" cy="58" r="6" fill={ACCENT} />
      <text x="274" y="34" textAnchor="middle" fill={ACCENT_INK} fontSize="13" fontFamily={MONO}>
        V1
      </text>
      <text x="496" y="34" textAnchor="middle" fill={ACCENT_INK} fontSize="13" fontFamily={MONO}>
        V2
      </text>
      <Ground x={386} y={192} />
    </g>
  );
}

function TwoLoops({ spec, marker, markerSig }: { spec: SchematicSpec; marker: string; markerSig: string }) {
  const [r1, rm, r2, r3] = spec.resistors;
  return (
    <g>
      <path d="M104 56 V106 M104 140 V192 H536 V158 M536 94 V56 H450 M104 56 H162 M226 56 H386" fill="none" stroke={INK} strokeWidth="2" />
      <CellV x={104} y={118} label={formatQty(spec.volts, "V")} />
      {r1 ? <Zig x={162} y={56} label={`${r1.label} ${formatQty(r1.ohms, "Ω")}`} /> : null}
      <path d="M320 56 V94 M320 158 V192" fill="none" stroke={ACCENT} strokeWidth="2.4" />
      {rm ? <ZigV x={320} y={94} label={`${rm.label} ${formatQty(rm.ohms, "Ω")}`} align="right" accent /> : null}
      {r3 ? (
        <>
          {r2 ? <Zig x={386} y={56} label={`${r2.label} ${formatQty(r2.ohms, "Ω")}`} /> : null}
          <ZigV x={536} y={94} label={`${r3.label} ${formatQty(r3.ohms, "Ω")}`} align="right" />
        </>
      ) : (
        <>
          <path d="M386 56 H536" fill="none" stroke={INK} strokeWidth="2" />
          {r2 ? <ZigV x={536} y={94} label={`${r2.label} ${formatQty(r2.ohms, "Ω")}`} align="right" /> : null}
        </>
      )}
      <path d="M178 106 A32 32 0 1 1 178 144" fill="none" stroke={ACCENT} strokeWidth="1.8" strokeDasharray="5 4" markerEnd={`url(#${marker})`} />
      <text x="206" y="130" textAnchor="middle" fill={ACCENT_INK} fontSize="13" fontFamily={MONO}>
        I1
      </text>
      <path d="M412 106 A32 32 0 1 1 412 144" fill="none" stroke={SIG} strokeWidth="1.8" strokeDasharray="5 4" markerEnd={`url(#${markerSig})`} />
      <text x="440" y="130" textAnchor="middle" fill={SIG} fontSize="13" fontFamily={MONO}>
        I2
      </text>
    </g>
  );
}

function TwoSources({ spec, marker }: { spec: SchematicSpec; marker: string }) {
  const [r1, rm, r2] = spec.resistors;
  const rightIntoNode = spec.branches?.[1]?.into ?? false;
  const rightLabel = spec.branches?.[1]?.label ?? "I2";
  return (
    <g>
      <path d="M104 60 V106 M104 140 V192 H536 V140 M536 106 V60 H450 M104 60 H164 M228 60 H386" fill="none" stroke={INK} strokeWidth="2" />
      <CellV x={104} y={118} label={formatQty(spec.volts, "V")} align="left" />
      <CellV x={536} y={118} label={formatQty(spec.volts2 ?? 0, "V")} align="right" />
      {r1 ? <Zig x={164} y={60} label={`${r1.label} ${formatQty(r1.ohms, "Ω")}`} /> : null}
      {r2 ? <Zig x={386} y={60} label={`${r2.label} ${formatQty(r2.ohms, "Ω")}`} /> : null}
      <path d="M320 60 V94 M320 158 V192" fill="none" stroke={ACCENT} strokeWidth="2.4" />
      {rm ? <ZigV x={320} y={94} label={`${rm.label} ${formatQty(rm.ohms, "Ω")}`} align="right" accent /> : null}
      <circle cx="320" cy="60" r="6" fill={ACCENT} />
      <text x="320" y="34" textAnchor="middle" fill={ACCENT_INK} fontSize="13" fontFamily={MONO}>
        Vn
      </text>
      <path d="M136 86 H184" fill="none" stroke={ACCENT} strokeWidth="2" markerEnd={`url(#${marker})`} />
      <text x="158" y="102" textAnchor="middle" fill={ACCENT_INK} fontSize="12" fontFamily={MONO}>
        I1
      </text>
      <path d={rightIntoNode ? "M500 86 H452" : "M452 86 H500"} fill="none" stroke={SIG} strokeWidth="2" />
      <path
        d={rightIntoNode ? "M460 82 L451 86 L460 90" : "M492 82 L501 86 L492 90"}
        fill="none"
        stroke={SIG}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <text x="476" y="102" textAnchor="middle" fill={SIG} fontSize="12" fontFamily={MONO}>
        {rightLabel}
      </text>
      <Ground x={320} y={192} />
    </g>
  );
}

function TheveninDiv({ spec }: { spec: SchematicSpec }) {
  const [r1, r2, r3, rl] = spec.resistors;
  return (
    <g>
      <path d="M96 58 V106 M96 140 V192 H444" fill="none" stroke={INK} strokeWidth="2" />
      <CellV x={96} y={118} label={formatQty(spec.volts, "V")} />
      <path d="M96 58 H144" fill="none" stroke={INK} strokeWidth="2" />
      {r1 ? <Zig x={144} y={58} label={`${r1.label} ${formatQty(r1.ohms, "Ω")}`} /> : null}
      <path d="M208 58 H274 H324" fill="none" stroke={INK} strokeWidth="2" />
      <circle cx="274" cy="58" r="4.5" fill={INK} />
      <path d="M274 58 V94 M274 158 V192" fill="none" stroke={INK} strokeWidth="2" />
      {r2 ? <ZigV x={274} y={94} label={`${r2.label} ${formatQty(r2.ohms, "Ω")}`} align="left" /> : null}
      {r3 ? <Zig x={324} y={58} label={`${r3.label} ${formatQty(r3.ohms, "Ω")}`} /> : null}
      <path d="M388 58 H444" fill="none" stroke={INK} strokeWidth="2" />
      <circle cx="450" cy="58" r="5.5" fill={PAPER} stroke={ACCENT} strokeWidth="2.2" />
      <circle cx="450" cy="192" r="5.5" fill={PAPER} stroke={ACCENT} strokeWidth="2.2" />
      <text x="450" y="42" textAnchor="middle" fill={ACCENT_INK} fontSize="13" fontFamily={MONO}>
        a
      </text>
      <text x="450" y="212" textAnchor="middle" fill={ACCENT_INK} fontSize="13" fontFamily={MONO}>
        b
      </text>
      {rl ? (
        <g>
          <path d="M456 58 H536 V94 M536 158 V192 H456" fill="none" stroke={ACCENT} strokeWidth="2" strokeDasharray="5 4" />
          <ZigV x={536} y={94} label={`${rl.label} ${formatQty(rl.ohms, "Ω")}`} align="right" accent />
        </g>
      ) : null}
      <Ground x={274} y={192} />
    </g>
  );
}

function CurrentSrc({ spec }: { spec: SchematicSpec }) {
  const [r1, r2, r3] = spec.resistors;
  return (
    <g>
      <path d="M104 58 V100 M104 148 V192 H524" fill="none" stroke={INK} strokeWidth="2" />
      <circle cx="104" cy="124" r="24" fill={PAPER} stroke={SIG} strokeWidth="2.2" />
      <path d="M104 138 V110 M97 118 L104 108 L111 118" fill="none" stroke={SIG} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      <text x="72" y="128" textAnchor="end" fill={SIG} fontSize="13" fontFamily={MONO}>
        {formatQty(spec.amps ?? 0, "A")}
      </text>
      <path d="M104 58 H248 H312" fill="none" stroke={INK} strokeWidth="2" />
      <circle cx="248" cy="58" r="4.5" fill={INK} />
      <path d="M248 58 V94 M248 158 V192" fill="none" stroke={INK} strokeWidth="2" />
      {r1 ? <ZigV x={248} y={94} label={`${r1.label} ${formatQty(r1.ohms, "Ω")}`} align="left" /> : null}
      {r2 ? <Zig x={312} y={58} label={`${r2.label} ${formatQty(r2.ohms, "Ω")}`} /> : null}
      <path d="M376 58 H448 H518" fill="none" stroke={INK} strokeWidth="2" />
      <circle cx="448" cy="58" r="4.5" fill={INK} />
      <path d="M448 58 V94 M448 158 V192" fill="none" stroke={INK} strokeWidth="2" />
      {r3 ? <ZigV x={448} y={94} label={`${r3.label} ${formatQty(r3.ohms, "Ω")}`} align="left" /> : null}
      <circle cx="524" cy="58" r="5.5" fill={PAPER} stroke={ACCENT} strokeWidth="2.2" />
      <circle cx="524" cy="192" r="5.5" fill={PAPER} stroke={ACCENT} strokeWidth="2.2" />
      <text x="540" y="62" fill={ACCENT_INK} fontSize="13" fontFamily={MONO}>
        a
      </text>
      <text x="540" y="196" fill={ACCENT_INK} fontSize="13" fontFamily={MONO}>
        b
      </text>
      <Ground x={248} y={192} />
    </g>
  );
}

function RcLoop({ spec }: { spec: SchematicSpec }) {
  const [res] = spec.resistors;
  const charging = spec.volts > 0;
  const v0 = spec.volts2 ?? 0;
  return (
    <g>
      {charging ? (
        <>
          <path d="M132 58 V106 M132 140 V190 H492 V136 M132 58 H274 M338 58 H492 V114" fill="none" stroke={INK} strokeWidth="2" strokeLinecap="round" />
          <CellV x={132} y={118} label={formatQty(spec.volts, "V")} />
        </>
      ) : (
        <>
          <path d="M164 58 V190 H492 V136 M164 58 H274 M338 58 H492 V114" fill="none" stroke={INK} strokeWidth="2" strokeLinecap="round" />
          <text x="150" y="128" textAnchor="end" fill={FAINT} fontSize="12" fontFamily={MONO}>
            discharging
          </text>
        </>
      )}
      {res ? <Zig x={274} y={58} label={`${res.label} ${formatQty(res.ohms, "Ω")}`} /> : null}
      <line x1="470" y1="114" x2="514" y2="114" stroke={ACCENT} strokeWidth="3" strokeLinecap="round" />
      <line x1="470" y1="136" x2="514" y2="136" stroke={ACCENT} strokeWidth="3" strokeLinecap="round" />
      <text x="524" y="122" fill={ACCENT_INK} fontSize="13" fontFamily={MONO}>
        {`C ${formatQty(spec.farads ?? 0, "F")}`}
      </text>
      <text x="524" y="140" fill={FAINT} fontSize="11.5" fontFamily={MONO}>
        {charging ? "starts at 0 V" : `starts at ${formatQty(v0, "V")}`}
      </text>
      <Ground x={312} y={190} />
    </g>
  );
}

function RlLoop({ spec }: { spec: SchematicSpec }) {
  const [res] = spec.resistors;
  return (
    <g>
      <path d="M132 58 V106 M132 140 V190 H492 V158 M132 58 H274 M338 58 H492 V94" fill="none" stroke={INK} strokeWidth="2" strokeLinecap="round" />
      <CellV x={132} y={118} label={formatQty(spec.volts, "V")} />
      {res ? <Zig x={274} y={58} label={`${res.label} ${formatQty(res.ohms, "Ω")}`} /> : null}
      <path
        d="M492 94 a8 8 0 0 1 0 16 a8 8 0 0 1 0 16 a8 8 0 0 1 0 16 a8 8 0 0 1 0 16"
        fill="none"
        stroke={ACCENT}
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <text x="514" y="124" fill={ACCENT_INK} fontSize="13" fontFamily={MONO}>
        {`L ${formatQty(spec.henries ?? 0, "H")}`}
      </text>
      <text x="514" y="142" fill={FAINT} fontSize="11.5" fontFamily={MONO}>
        starts at 0 A
      </text>
      <Ground x={312} y={190} />
    </g>
  );
}

function Scope({ scope, clipId }: { scope: ScopeSpec; clipId: string }) {
  const gx = 72;
  const gy = 44;
  const cols = 8;
  const rows = 6;
  const dx = 66;
  const dy = 30;
  const gw = cols * dx;
  const gh = rows * dy;
  const cy = gy + (rows / 2) * dy;
  const originCol = 2;
  const x0 = gx + originCol * dx;
  const samples = 240;

  const wavePath = (amp: number, phaseDeg: number) => {
    const phi = (phaseDeg * Math.PI) / 180;
    const pts: string[] = [];
    for (let i = 0; i <= samples; i++) {
      const x = gx + (i / samples) * gw;
      const tMs = ((x - x0) / dx) * scope.msPerDiv;
      const v = amp * Math.sin((2 * Math.PI * tMs) / scope.periodMs + phi);
      const y = cy - (v / scope.vPerDiv) * dy;
      pts.push(`${i === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    return pts.join(" ");
  };

  // Primary trace upward zero-crossing closest to t = 0
  const tCrossMs = -(scope.phaseDeg / 360) * scope.periodMs;
  const xCross = x0 + (tCrossMs / scope.msPerDiv) * dx;
  const showCross = xCross >= gx + 2 && xCross <= gx + gw - 2;

  const vTicks = Array.from({ length: rows + 1 }, (_, r) => {
    const divs = rows / 2 - r;
    const volts = divs * scope.vPerDiv;
    const label = volts === 0 ? "0 V" : `${volts > 0 ? "+" : "−"}${formatNum(Math.abs(volts))}`;
    return { y: gy + r * dy, label, isZero: divs === 0 };
  });

  const tTicks = Array.from({ length: cols + 1 }, (_, c) => {
    const divs = c - originCol;
    const ms = divs * scope.msPerDiv;
    const label = ms === 0 ? "0" : `${ms > 0 ? "+" : "−"}${formatNum(Math.abs(ms))}`;
    return { x: gx + c * dx, label, isZero: divs === 0 };
  });

  return (
    <g>
      <defs>
        <clipPath id={clipId}>
          <rect x={gx} y={gy} width={gw} height={gh} />
        </clipPath>
      </defs>
      {/* Top bezel readouts */}
      <text x={gx} y="27" fill={ACCENT_INK} fontSize="12" fontWeight="600" fontFamily={MONO}>
        {scope.waveLabel ?? "CH1"}: {formatNum(scope.vPerDiv)} V/div
      </text>
      <text x={gx + gw / 2} y="27" textAnchor="middle" fill={INK} fontSize="12" fontWeight="600" fontFamily={MONO}>
        {formatNum(scope.msPerDiv)} ms/div
      </text>
      {scope.refAmp !== undefined ? (
        <text x={gx + gw} y="27" textAnchor="end" fill={SIG} fontSize="11.5" fontFamily={MONO}>
          {scope.refLabel ?? "REF"} (dashed, 0°)
        </text>
      ) : null}
      {/* Graticule frame */}
      <rect x={gx} y={gy} width={gw} height={gh} rx="6" fill="var(--paper)" stroke={INK} strokeOpacity="0.45" strokeWidth="1.4" />
      {/* Grid lines */}
      <g stroke={INK} strokeOpacity="0.15" strokeWidth="1">
        {Array.from({ length: cols - 1 }, (_, i) => {
          const x = gx + (i + 1) * dx;
          return <line key={`vc-${i}`} x1={x} y1={gy} x2={x} y2={gy + gh} />;
        })}
        {Array.from({ length: rows - 1 }, (_, i) => {
          const y = gy + (i + 1) * dy;
          return <line key={`hr-${i}`} x1={gx} y1={y} x2={gx + gw} y2={y} />;
        })}
      </g>
      {/* Half-division ticks along center axes for exact 0.5 div readings */}
      <g stroke={INK} strokeOpacity="0.42" strokeWidth="1.1">
        {Array.from({ length: cols * 2 - 1 }, (_, i) => {
          const x = gx + ((i + 1) * dx) / 2;
          return <line key={`ht-${i}`} x1={x} y1={cy - 4} x2={x} y2={cy + 4} />;
        })}
        {Array.from({ length: rows * 2 - 1 }, (_, i) => {
          const y = gy + ((i + 1) * dy) / 2;
          return <line key={`vt-${i}`} x1={x0 - 4} y1={y} x2={x0 + 4} y2={y} />;
        })}
      </g>
      {/* Major axes (0 V and t = 0) */}
      <line x1={gx} y1={cy} x2={gx + gw} y2={cy} stroke={INK} strokeOpacity="0.52" strokeWidth="1.5" />
      <line x1={x0} y1={gy} x2={x0} y2={gy + gh} stroke={INK} strokeOpacity="0.52" strokeWidth="1.5" />
      {/* Clipped waveforms */}
      <g clipPath={`url(#${clipId})`}>
        {scope.refAmp !== undefined ? (
          <path d={wavePath(scope.refAmp, 0)} fill="none" stroke={SIG} strokeWidth="1.9" strokeDasharray="6 4" />
        ) : null}
        <path d={wavePath(scope.amp, scope.phaseDeg)} fill="none" stroke={ACCENT} strokeWidth="2.5" strokeLinecap="round" />
      </g>
      {/* Upward zero-crossing markers */}
      {scope.refAmp !== undefined ? <circle cx={x0} cy={cy} r="3.6" fill={SIG} /> : null}
      {showCross ? <circle cx={xCross} cy={cy} r="4.6" fill={PAPER} stroke={ACCENT} strokeWidth="2.2" /> : null}
      {/* Vertical axis labels */}
      {vTicks.map((tick, index) => (
        <text
          key={`vl-${index}`}
          x={gx - 10}
          y={tick.y + 4}
          textAnchor="end"
          fill={tick.isZero ? INK : FAINT}
          fontWeight={tick.isZero ? "600" : "400"}
          fontSize="11"
          fontFamily={MONO}
        >
          {tick.label}
        </text>
      ))}
      {/* Horizontal axis labels */}
      {tTicks.map((tick, index) => (
        <text
          key={`tl-${index}`}
          x={tick.x}
          y={gy + gh + 18}
          textAnchor="middle"
          fill={tick.isZero ? INK : FAINT}
          fontWeight={tick.isZero ? "600" : "400"}
          fontSize="11"
          fontFamily={MONO}
        >
          {tick.label}
        </text>
      ))}
      <text x={x0} y={gy + gh + 36} textAnchor="middle" fill={INK} fontSize="11" fontFamily={MONO}>
        t = 0
      </text>
      <text x={gx + gw} y={gy + gh + 36} textAnchor="end" fill={FAINT} fontSize="11" fontFamily={MONO}>
        time (ms)
      </text>
    </g>
  );
}

function grayLabels(bits: number): string[] {
  return bits === 1 ? ["0", "1"] : ["00", "01", "11", "10"];
}

function loopStroke(tone: KMapLoopOverlay["tone"]): string {
  switch (tone) {
    case "ana":
      return ANA;
    case "ctl":
      return CTL;
    case "pwr":
      return PWR;
    default:
      return ACCENT;
  }
}

/** Group sorted indices into contiguous runs, recognizing wrap-around [0, n-1] for length-4 axes. */
function axisSpans(indices: readonly number[], axisLen: number): { start: number; len: number; wrapLeft: boolean; wrapRight: boolean }[] {
  const uniq = [...new Set(indices)].sort((a, b) => a - b);
  if (uniq.length === 0) return [];
  if (uniq.length === axisLen) return [{ start: 0, len: axisLen, wrapLeft: false, wrapRight: false }];
  // Wrap-around on a 4-element axis: [0, 3]
  if (axisLen === 4 && uniq.length === 2 && uniq[0] === 0 && uniq[1] === 3) {
    return [
      { start: 0, len: 1, wrapLeft: true, wrapRight: false },
      { start: 3, len: 1, wrapLeft: false, wrapRight: true },
    ];
  }
  return [{ start: uniq[0]!, len: uniq.length, wrapLeft: false, wrapRight: false }];
}

function KMapDiagram({ kmap }: { kmap: KMapSchematicSpec }) {
  const dim = kmapDimensions(kmap.vars);
  const grid = buildKMapGrid(kmap);
  const rowLabels = grayLabels(dim.rowBits);
  const colLabels = grayLabels(dim.colBits);
  const rowVarTitle = kmap.varNames.slice(0, dim.rowBits).join("");
  const colVarTitle = kmap.varNames.slice(dim.rowBits).join("");
  const showIndices = kmap.showIndices !== false;
  const hasDontCares = (kmap.dontCares?.length ?? 0) > 0;

  const cw = kmap.vars === 4 ? 76 : kmap.vars === 3 ? 84 : 96;
  const ch = kmap.vars === 4 ? 42 : 62;
  const gw = dim.cols * cw;
  const gh = dim.rows * ch;
  const gx = Math.round((640 - gw) / 2) + 14;
  const gy = kmap.vars === 4 ? 72 : 90;

  return (
    <g>
      {/* Top bezel readouts */}
      {kmap.title ? (
        <text x="36" y="27" fill={ACCENT_INK} fontSize="12" fontWeight="600" fontFamily={MONO}>
          {kmap.title}
        </text>
      ) : null}
      <text x="604" y="27" textAnchor="end" fill={FAINT} fontSize="11.5" fontFamily={MONO}>
        {kmap.subtitle ?? (kmap.vars >= 3 ? "Gray order: 00 · 01 · 11 · 10" : "2-variable K-map")}
      </text>

      {/* Diagonal axis split at top-left corner of grid */}
      <line x1={gx - 42} y1={gy - 26} x2={gx} y2={gy} stroke={INK} strokeOpacity="0.6" strokeWidth="1.3" />
      <text x={gx - 12} y={gy - 16} textAnchor="middle" fill={INK} fontSize="11.5" fontWeight="600" fontFamily={MONO}>
        {colVarTitle}
      </text>
      <text x={gx - 34} y={gy - 3} textAnchor="middle" fill={INK} fontSize="11.5" fontWeight="600" fontFamily={MONO}>
        {rowVarTitle}
      </text>

      {/* Column Gray headers */}
      {colLabels.map((lbl, c) => (
        <text
          key={`ch-${c}`}
          x={gx + c * cw + cw / 2}
          y={gy - 10}
          textAnchor="middle"
          fill={INK}
          fontSize="12.5"
          fontWeight="600"
          fontFamily={MONO}
        >
          {lbl}
        </text>
      ))}

      {/* Row Gray headers */}
      {rowLabels.map((lbl, r) => (
        <text
          key={`rh-${r}`}
          x={gx - 12}
          y={gy + r * ch + ch / 2 + 4}
          textAnchor="end"
          fill={INK}
          fontSize="12.5"
          fontWeight="600"
          fontFamily={MONO}
        >
          {lbl}
        </text>
      ))}

      {/* Grid base and cell highlights */}
      <rect x={gx} y={gy} width={gw} height={gh} rx="6" fill={PAPER_BASE} stroke={INK} strokeOpacity="0.65" strokeWidth="1.6" />
      {grid.map((row, r) =>
        row.map((cell, c) => {
          const x = gx + c * cw;
          const y = gy + r * ch;
          const fill = cell === 1 ? ACCENT_SOFT : cell === "X" ? HINT_SOFT : PAPER;
          return <rect key={`bg-${r}-${c}`} x={x + 1} y={y + 1} width={cw - 2} height={ch - 2} fill={fill} />;
        }),
      )}

      {/* Internal grid hairlines */}
      <g stroke={INK} strokeOpacity="0.22" strokeWidth="1">
        {Array.from({ length: dim.cols - 1 }, (_, i) => {
          const x = gx + (i + 1) * cw;
          return <line key={`vc-${i}`} x1={x} y1={gy} x2={x} y2={gy + gh} />;
        })}
        {Array.from({ length: dim.rows - 1 }, (_, i) => {
          const y = gy + (i + 1) * ch;
          return <line key={`hr-${i}`} x1={gx} y1={y} x2={gx + gw} y2={y} />;
        })}
      </g>

      {/* Optional loop overlays (contiguous, edge-wrap, and 4-corner wrap) */}
      {(kmap.loops ?? []).map((loop, idx) => {
        const stroke = loopStroke(loop.tone);
        const rSpans = axisSpans(loop.rows, dim.rows);
        const cSpans = axisSpans(loop.cols, dim.cols);
        const pad = 5 + (idx % 3) * 2;
        return (
          <g key={`loop-${idx}`} fill="none" stroke={stroke} strokeWidth="2.2" strokeDasharray={idx > 0 ? "5 3" : undefined}>
            {rSpans.map((rs, ri) =>
              cSpans.map((cs, ci) => {
                const x1 = cs.wrapLeft ? gx : gx + cs.start * cw + pad;
                const x2 = cs.wrapRight ? gx + gw : gx + (cs.start + cs.len) * cw - pad;
                const y1 = rs.wrapLeft ? gy : gy + rs.start * ch + pad;
                const y2 = rs.wrapRight ? gy + gh : gy + (rs.start + rs.len) * ch - pad;
                const openAny = cs.wrapLeft || cs.wrapRight || rs.wrapLeft || rs.wrapRight;
                if (!openAny) {
                  return <rect key={`lp-${ri}-${ci}`} x={x1} y={y1} width={x2 - x1} height={y2 - y1} rx="8" />;
                }
                // Draw only the interior sides for wrapped rectangles so open edges signal wrap-around
                const segs: string[] = [];
                if (!rs.wrapLeft) segs.push(`M${x1} ${y1} H${x2}`);
                if (!rs.wrapRight) segs.push(`M${x1} ${y2} H${x2}`);
                if (!cs.wrapLeft) segs.push(`M${x1} ${y1} V${y2}`);
                if (!cs.wrapRight) segs.push(`M${x2} ${y1} V${y2}`);
                return <path key={`lp-${ri}-${ci}`} d={segs.join(" ")} strokeLinecap="round" strokeLinejoin="round" />;
              }),
            )}
function LogicGateSymbol({
  x,
  y,
  gate,
  invertInputs,
  tag,
}: {
  x: number;
  y: number;
  gate: LogicGateKind;
  invertInputs?: boolean[];
  tag?: string;
}) {
  const hasBubbleOut = gate === "NOT" || gate === "NAND" || gate === "NOR" || gate === "XNOR";
  const isCurved = gate === "OR" || gate === "NOR" || gate === "XOR" || gate === "XNOR";
  const isXor = gate === "XOR" || gate === "XNOR";
  const isNot = gate === "NOT";
  const bodyW = isNot ? 42 : 56;
  const bubbleOutX = x + bodyW + 4.5;

  const pinYs = isNot ? [y] : [y - 11, y + 11];
  const leftBodyX = isCurved ? x + 7 : x;

  return (
    <g>
      {isXor ? (
        <path
          d={`M${x - 7} ${y - 22} Q${x + 5} ${y} ${x - 7} ${y + 22}`}
          fill="none"
          stroke={ACCENT}
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      ) : null}
      {isNot ? (
        <polygon
          points={`${x},${y - 18} ${x},${y + 18} ${x + bodyW},${y}`}
          fill={PAPER}
          stroke={INK}
          strokeWidth="2"
          strokeLinejoin="round"
        />
      ) : isCurved ? (
        <path
          d={`M${x} ${y - 22} Q${x + 12} ${y} ${x} ${y + 22} H${x + 24} Q${x + 44} ${y + 22} ${x + bodyW} ${y} Q${x + 44} ${y - 22} ${x + 24} ${y - 22} Z`}
          fill={PAPER}
          stroke={INK}
          strokeWidth="2"
          strokeLinejoin="round"
        />
      ) : (
        <path
          d={`M${x} ${y - 22} H${x + 34} A22 22 0 0 1 ${x + 34} ${y + 22} H${x} Z`}
          fill={PAPER}
          stroke={INK}
          strokeWidth="2"
          strokeLinejoin="round"
        />
      )}
      {pinYs.map((py, idx) =>
        invertInputs?.[idx] ? (
          <circle key={idx} cx={leftBodyX - 5} cy={py} r="4.5" fill={PAPER} stroke={ACCENT} strokeWidth="2.2" />
        ) : null,
      )}
      {hasBubbleOut ? <circle cx={bubbleOutX} cy={y} r="4.5" fill={PAPER} stroke={ACCENT} strokeWidth="2.2" /> : null}
      <text x={x + bodyW / 2 - (isNot ? 6 : 2)} y={y + 4} textAnchor="middle" fill={FAINT} fontSize="10" fontWeight="600" fontFamily={MONO}>
        {tag ?? gate}
      </text>
    </g>
  );
}

function LogicGates({ logic }: { logic: LogicSchematicSpec }) {
  const inputCount = logic.inputs.length;
  const inputYs = inputCount === 2 ? [76, 144] : [57, 110, 163];
  const hasStage2 = Boolean(logic.stage2);
  const stage1Count = logic.stage1.length;

  const s1X = hasStage2 ? 236 : 292;
  const s1Ys =
    stage1Count === 1
      ? [hasStage2 && inputCount === 3 ? 78 : 110]
      : [68, 152];
  const s2X = 434;
  const s2Y = 110;

  const inputPos = new Map<string, { y: number; value?: 0 | 1; trunkX: number }>();
  logic.inputs.forEach((inp, idx) => {
    inputPos.set(inp.name, { y: inputYs[idx] ?? 110, value: inp.value, trunkX: 128 + idx * 24 });
  });

  const gateOutTip = (x: number, gate: LogicGateKind) => {
    const bodyW = gate === "NOT" ? 42 : 56;
    const hasBubble = gate === "NOT" || gate === "NAND" || gate === "NOR" || gate === "XNOR";
    return x + bodyW + (hasBubble ? 9 : 0);
  };

  const gatePinX = (x: number, gate: LogicGateKind, inverted?: boolean) => {
    const isCurved = gate === "OR" || gate === "NOR" || gate === "XOR" || gate === "XNOR";
    const isXor = gate === "XOR" || gate === "XNOR";
    const base = isCurved ? x + 6 : x;
    if (inverted) return base - 9.5;
    if (isXor) return x - 4;
    return base;
  };

  const s1Pos = new Map<string, { outX: number; y: number }>();
  logic.stage1.forEach((g, idx) => {
    s1Pos.set(g.id, { outX: gateOutTip(s1X, g.gate), y: s1Ys[idx] ?? 110 });
  });

  // Count fanout per primary input to place junction dots cleanly.
  const fanout = new Map<string, number>();
  for (const g of logic.stage1) {
    for (const src of g.inputs) fanout.set(src, (fanout.get(src) ?? 0) + 1);
  }
  if (logic.stage2) {
    for (const src of logic.stage2.inputs) fanout.set(src, (fanout.get(src) ?? 0) + 1);
  }

  return (
    <g>
      {/* Left input labels + stub wires */}
      {logic.inputs.map((inp, idx) => {
        const y = inputYs[idx] ?? 110;
        const isHigh = inp.value === 1;
        const label = inp.value === undefined ? inp.name : `${inp.name} = ${inp.value}`;
        const stroke = isHigh ? ACCENT : INK;
        const trunkX = 128 + idx * 24;
        return (
          <g key={inp.name}>
            <text
              x="98"
              y={y + 4}
              textAnchor="end"
              fill={isHigh ? ACCENT_INK : INK}
              fontSize="13"
              fontWeight="600"
              fontFamily={MONO}
            >
              {label}
            </text>
            <line x1="106" y1={y} x2={trunkX} y2={y} stroke={stroke} strokeWidth={isHigh ? 2.2 : 1.8} />
            {(fanout.get(inp.name) ?? 0) > 1 ? <circle cx={trunkX} cy={y} r="3.4" fill={stroke} /> : null}
          </g>
        );
      })}

      {/* Stage 1 input wires */}
      {logic.stage1.map((g, gIdx) => {
        const gy = s1Ys[gIdx] ?? 110;
        const pinYs = g.gate === "NOT" ? [gy] : [gy - 11, gy + 11];
        return (
          <g key={`wires-${g.id}`}>
            {g.inputs.map((src, pinIdx) => {
              const info = inputPos.get(src);
              if (!info) return null;
              const py = pinYs[pinIdx] ?? gy;
              const px = gatePinX(s1X, g.gate, g.invertInputs?.[pinIdx]);
              const isHigh = info.value === 1;
              const stroke = isHigh ? ACCENT : INK;
              return (
                <path
                  key={`${g.id}-${pinIdx}`}
                  d={`M${info.trunkX} ${info.y} V${py} H${px}`}
                  fill="none"
                  stroke={stroke}
                  strokeWidth={isHigh ? 2.1 : 1.7}
                  strokeLinejoin="round"
                />
              );
            })}
          </g>
        );
      })}

      {/* Cell values and corner minterm indices */}
      {grid.map((row, r) =>
        row.map((cell, c) => {
          const x = gx + c * cw;
          const y = gy + r * ch;
          const mIdx = cellToMinterm(kmap.vars, r, c);
          const textColor = cell === 1 ? ACCENT_INK : cell === "X" ? HINT : FAINT;
          const weight = cell === 0 ? "400" : "600";
          const size = kmap.vars === 4 ? "17" : "20";
          return (
            <g key={`val-${r}-${c}`}>
              {showIndices ? (
                <text x={x + 6} y={y + 13} fill={FAINT} fontSize="9.5" fontFamily={MONO} opacity="0.78">
                  {mIdx}
                </text>
              ) : null}
              <text
                x={x + cw / 2}
                y={y + ch / 2 + (kmap.vars === 4 ? 6 : 7)}
                textAnchor="middle"
                fill={textColor}
                fontSize={size}
                fontWeight={weight}
                fontFamily={MONO}
              >
                {String(cell)}
              </text>
            </g>
          );
        }),
      )}

      {/* Bottom caption / legend */}
      <text x="320" y="262" textAnchor="middle" fill={FAINT} fontSize="11.5" fontFamily={MONO}>
        {hasDontCares
          ? "1 = HIGH   ·   0 = LOW   ·   X = don't-care (optional helper)   ·   corner numbers = minterm index"
          : "1 = HIGH   ·   0 = LOW   ·   corner numbers = minterm index"}
      </text>
      {/* Stage 1 gates + outputs */}
      {logic.stage1.map((g, gIdx) => {
        const gy = s1Ys[gIdx] ?? 110;
        const outX = gateOutTip(s1X, g.gate);
        const endX = hasStage2 ? outX + 26 : 510;
        return (
          <g key={g.id}>
            <LogicGateSymbol x={s1X} y={gy} gate={g.gate} invertInputs={g.invertInputs} />
            {!hasStage2 ? (
              <>
                <line x1={outX} y1={gy} x2={endX} y2={gy} stroke={ACCENT} strokeWidth="2.4" />
                <circle cx={endX} cy={gy} r="4.2" fill={ACCENT} />
                <text x={endX + 12} y={gy + 4} fill={ACCENT_INK} fontSize="13" fontWeight="600" fontFamily={MONO}>
                  {g.outLabel ?? logic.outputLabel ?? "Y"}
                </text>
              </>
            ) : g.outLabel ? (
              <text x={outX + 18} y={gy - 10} textAnchor="middle" fill={ACCENT_INK} fontSize="12" fontWeight="600" fontFamily={MONO}>
                {g.outLabel}
              </text>
            ) : null}
          </g>
        );
      })}

      {/* Stage 2 wires & gate */}
      {logic.stage2 ? (
        <g>
          {logic.stage2.inputs.map((src, pinIdx) => {
            const pinYs = logic.stage2!.gate === "NOT" ? [s2Y] : [s2Y - 11, s2Y + 11];
            const py = pinYs[pinIdx] ?? s2Y;
            const px = gatePinX(s2X, logic.stage2!.gate, logic.stage2!.invertInputs?.[pinIdx]);
            const fromGate = s1Pos.get(src);
            if (fromGate) {
              const midX = 368 + pinIdx * 14;
              return (
                <path
                  key={`s2-${pinIdx}`}
                  d={`M${fromGate.outX} ${fromGate.y} H${midX} V${py} H${px}`}
                  fill="none"
                  stroke={pinIdx === 0 ? ACCENT : SIG}
                  strokeWidth="2.2"
                  strokeLinejoin="round"
                />
              );
            }
            const fromInput = inputPos.get(src);
            if (fromInput) {
              const isHigh = fromInput.value === 1;
              return (
                <path
                  key={`s2-in-${pinIdx}`}
                  d={`M${fromInput.trunkX} ${fromInput.y} H380 V${py} H${px}`}
                  fill="none"
                  stroke={isHigh ? ACCENT : INK}
                  strokeWidth={isHigh ? 2.1 : 1.7}
                  strokeLinejoin="round"
                />
              );
            }
            return null;
          })}
          <LogicGateSymbol x={s2X} y={s2Y} gate={logic.stage2.gate} invertInputs={logic.stage2.invertInputs} />
          <line
            x1={gateOutTip(s2X, logic.stage2.gate)}
            y1={s2Y}
            x2={552}
            y2={s2Y}
            stroke={ACCENT}
            strokeWidth="2.5"
          />
          <circle cx="552" cy={s2Y} r="4.5" fill={ACCENT} />
          <text x="564" y={s2Y + 4} fill={ACCENT_INK} fontSize="13.5" fontWeight="600" fontFamily={MONO}>
            {logic.outputLabel ?? logic.stage2.outLabel ?? "Y"}
          </text>
        </g>
      ) : null}

      {logic.caption ? (
        <text x="320" y="214" textAnchor="middle" fill={FAINT} fontSize="13" fontFamily={SERIF}>
          {logic.caption}
        </text>
      ) : null}
    </g>
  );
}
