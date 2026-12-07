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
    kind === "ac-series-rc" ||
    kind === "ac-series-rl"
  );
}

export function LabSchematic({ spec }: { spec: SchematicSpec }) {
  const raw = useId().replace(/:/g, "");
  const marker = `arr-${raw}`;
  const markerSig = `arr-sig-${raw}`;
  return (
    <figure className="schematic k5-schematic">
      <svg viewBox="0 0 640 230" role="img" aria-label={spec.note ?? "Circuit diagram"}>
        <defs>
          <marker id={marker} markerWidth="8" markerHeight="8" refX="7" refY="3" orient="auto">
            <path d="M0 0 L7 3 L0 6 Z" fill={ACCENT} />
          </marker>
          <marker id={markerSig} markerWidth="8" markerHeight="8" refX="7" refY="3" orient="auto">
            <path d="M0 0 L7 3 L0 6 Z" fill={SIG} />
          </marker>
        </defs>
        <rect width="640" height="230" rx="18" fill={PAPER} />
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
        {spec.kind === "ac-series-rc" ? <AcSeriesRC spec={spec} marker={marker} /> : null}
        {spec.kind === "ac-series-rl" ? <AcSeriesRL spec={spec} marker={marker} /> : null}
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

function AcSource({ x, y, volts, freqHz }: { x: number; y: number; volts: number; freqHz?: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle cx="0" cy="0" r="24" fill={PAPER} stroke={PWR} strokeWidth="2.2" />
      <path d="M-13 0 c4 -11 9 -11 13 0 c4 11 9 11 13 0" fill="none" stroke={PWR} strokeWidth="2" strokeLinecap="round" />
      <text x="-32" y={freqHz ? -4 : 4} textAnchor="end" fill={PWR} fontSize="13" fontFamily={MONO}>
        {formatQty(volts, "V")} ∠0°
      </text>
      {freqHz ? (
        <text x="-32" y="14" textAnchor="end" fill={FAINT} fontSize="12" fontFamily={MONO}>
          f = {formatQty(freqHz, "Hz")}
        </text>
      ) : null}
    </g>
  );
}

function AcSeriesRC({ spec, marker }: { spec: SchematicSpec; marker: string }) {
  const [r] = spec.resistors;
  const capText = spec.capLabel
    ? `C = ${spec.capLabel}`
    : spec.reactanceOhms !== undefined
      ? `Xc = ${formatQty(spec.reactanceOhms, "Ω")}`
      : "C";
  return (
    <g>
      <path d="M168 58 V98 M168 146 V186 H456 V132 M456 112 V58 H310 M168 58 H246" fill="none" stroke={INK} strokeWidth="2" />
      <AcSource x={168} y={122} volts={spec.volts} freqHz={spec.freqHz} />
      {r ? <Zig x={246} y={58} label={`${r.label} = ${formatQty(r.ohms, "Ω")}`} /> : null}
      <path d="M352 58 H410" fill="none" stroke={ACCENT} strokeWidth="2.4" markerEnd={`url(#${marker})`} />
      <text x="380" y="44" textAnchor="middle" fill={ACCENT_INK} fontSize="13" fontFamily={MONO}>
        I ∠ φI
      </text>
      <line x1="436" y1="112" x2="476" y2="112" stroke={ACCENT} strokeWidth="2.8" strokeLinecap="round" />
      <line x1="436" y1="132" x2="476" y2="132" stroke={ACCENT} strokeWidth="2.8" strokeLinecap="round" />
      <text x="488" y="120" fill={ACCENT_INK} fontSize="13" fontFamily={MONO}>
        {capText}
      </text>
      <text x="488" y="138" fill={FAINT} fontSize="11.5" fontFamily={MONO}>
        Z = R − jXc
      </text>
      <Ground x={312} y={186} />
    </g>
  );
}

function AcSeriesRL({ spec, marker }: { spec: SchematicSpec; marker: string }) {
  const [r] = spec.resistors;
  const indText = spec.indLabel
    ? `L = ${spec.indLabel}`
    : spec.reactanceOhms !== undefined
      ? `XL = ${formatQty(spec.reactanceOhms, "Ω")}`
      : "L";
  return (
    <g>
      <path d="M168 58 V98 M168 146 V186 H456 V154 M456 90 V58 H310 M168 58 H246" fill="none" stroke={INK} strokeWidth="2" />
      <AcSource x={168} y={122} volts={spec.volts} freqHz={spec.freqHz} />
      {r ? <Zig x={246} y={58} label={`${r.label} = ${formatQty(r.ohms, "Ω")}`} /> : null}
      <path d="M352 58 H410" fill="none" stroke={ACCENT} strokeWidth="2.4" markerEnd={`url(#${marker})`} />
      <text x="380" y="44" textAnchor="middle" fill={ACCENT_INK} fontSize="13" fontFamily={MONO}>
        I ∠ φI
      </text>
      <path
        d="M456 90 c12 0 12 16 0 16 c12 0 12 16 0 16 c12 0 12 16 0 16 c12 0 12 16 0 16"
        fill="none"
        stroke={SIG}
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <text x="480" y="120" fill={SIG} fontSize="13" fontFamily={MONO}>
        {indText}
      </text>
      <text x="480" y="138" fill={FAINT} fontSize="11.5" fontFamily={MONO}>
        Z = R + jXL
      </text>
      <Ground x={312} y={186} />
    </g>
  );
}
