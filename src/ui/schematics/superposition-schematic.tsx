import { formatQty } from "../../lib/format";

export interface SuperpositionMixSpec {
  volts: number;
  amps: number;
  rLeft: number;
  rMid: number;
  rRight?: number;
  targetLabel?: string;
}

const INK = "var(--ink)";
const ACCENT = "var(--accent)";
const ACCENT_INK = "var(--accent-ink)";
const PWR = "var(--k-pwr)";
const PAPER = "var(--paper-hi)";
const FAINT = "var(--ink-3)";
const MONO = "var(--mono)";
const SIG = "var(--k-sig)";

export function SuperpositionMixSchematic({ spec }: { spec: SuperpositionMixSpec }) {
  const hasRight = spec.rRight !== undefined;
  const vnX = hasRight ? 292 : 320;
  const rRightX = 418;
  const srcX = 528;
  const isCurrentTarget = Boolean(spec.targetLabel && /^I/i.test(spec.targetLabel));
  const nodeLabel = isCurrentTarget ? "Vn" : (spec.targetLabel ?? "Vn");

  return (
    <g>
      {/* Outer rails */}
      <path
        d={`M100 58 V106 M100 140 V192 H${srcX} V148 M${srcX} 100 V58 H212 M100 58 H148`}
        fill="none"
        stroke={INK}
        strokeWidth="2"
        strokeLinecap="round"
      />
      {/* Left voltage source */}
      <CellV x={100} y={118} label={formatQty(spec.volts, "V")} />
      {/* Series resistor rLeft */}
      <Zig x={148} y={58} label={`Rleft ${formatQty(spec.rLeft, "Ω")}`} />
      {/* Center shunt resistor rMid to ground */}
      <path d={`M${vnX} 58 V94 M${vnX} 158 V192`} fill="none" stroke={ACCENT} strokeWidth="2.4" />
      <ZigV x={vnX} y={94} label={`Rmid ${formatQty(spec.rMid, "Ω")}`} align="left" accent />
      {isCurrentTarget ? (
        <g>
          <path
            d={`M${vnX + 20} 102 V146 M${vnX + 15} 138 L${vnX + 20} 148 L${vnX + 25} 138`}
            fill="none"
            stroke={ACCENT}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <text x={vnX + 30} y="130" textAnchor="start" fill={ACCENT_INK} fontSize="12" fontWeight="600" fontFamily={MONO}>
            {spec.targetLabel}
          </text>
        </g>
      ) : null}
      {/* Optional parallel branch rRight to ground */}
      {hasRight && spec.rRight !== undefined ? (
        <g>
          <path d={`M${rRightX} 58 V94 M${rRightX} 158 V192`} fill="none" stroke={INK} strokeWidth="2" />
          <ZigV x={rRightX} y={94} label={`RL ${formatQty(spec.rRight, "Ω")}`} align="left" />
          <circle cx={rRightX} cy="58" r="4.5" fill={INK} />
        </g>
      ) : null}
      {/* Center node Vn */}
      <circle cx={vnX} cy="58" r="6" fill={ACCENT} stroke={PAPER} strokeWidth="1.8" />
      <text x={vnX} y="34" textAnchor="middle" fill={ACCENT_INK} fontSize="13" fontWeight="600" fontFamily={MONO}>
        {nodeLabel}
      </text>
      {/* Right current source (upward arrow into top rail / Vn) */}
      <circle cx={srcX} cy="124" r="24" fill={PAPER} stroke={SIG} strokeWidth="2.2" />
      <path
        d={`M${srcX} 138 V110 M${srcX - 7} 118 L${srcX} 108 L${srcX + 7} 118`}
        fill="none"
        stroke={SIG}
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <text x={srcX + 32} y="128" textAnchor="start" fill={SIG} fontSize="13" fontFamily={MONO}>
        {formatQty(spec.amps, "A")}
      </text>
      <Ground x={vnX} y={192} />
    </g>
  );
}

function CellV({ x, y, label }: { x: number; y: number; label: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g stroke={PWR} fill="none">
        <line x1="-16" y1="-12" x2="16" y2="-12" strokeWidth="2.8" />
        <line x1="-9" y1="0" x2="9" y2="0" strokeWidth="1.8" />
        <line x1="-16" y1="10" x2="16" y2="10" strokeWidth="2.8" />
        <line x1="-9" y1="22" x2="9" y2="22" strokeWidth="1.8" />
      </g>
      <text x="-24" y="8" textAnchor="end" fill={PWR} fontSize="13" fontFamily={MONO}>
        {label}
      </text>
    </g>
  );
}

function Zig({ x, y, label }: { x: number; y: number; label: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M0 0 h8 l6 -11 12 22 12 -22 12 22 6 -11 h8" fill="none" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
      <text x="33" y="-16" textAnchor="middle" fill={FAINT} fontSize="12" fontFamily={MONO}>
        {label}
      </text>
    </g>
  );
}

function ZigV({ x, y, label, align = "left", accent = false }: { x: number; y: number; label: string; align?: "left" | "right"; accent?: boolean }) {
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

function Ground({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`} stroke={INK} strokeWidth="2" strokeLinecap="round">
      <line x1="0" y1="0" x2="0" y2="10" />
      <line x1="-10" y1="10" x2="10" y2="10" />
      <line x1="-6" y1="15" x2="6" y2="15" />
      <line x1="-2" y1="20" x2="2" y2="20" />
    </g>
  );
}
