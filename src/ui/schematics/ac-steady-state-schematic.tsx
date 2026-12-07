import { formatQty } from "../../lib/format";

export interface AcNetSpec {
  topology: "series-rc" | "series-rl" | "series-rlc" | "parallel-rlc" | "divider";
  vsPeak: number;
  freqHz: number;
  rOhms: number;
  lMh?: number;
  cUf?: number;
  noteLabel?: string;
}

const INK = "var(--ink)";
const INK_3 = "var(--ink-3)";
const PAPER = "var(--paper)";
const PAPER_HI = "var(--paper-hi)";
const ACCENT = "var(--accent)";
const ACCENT_INK = "var(--accent-ink)";
const PWR = "var(--k-pwr)";
const SIG = "var(--k-sig)";
const MONO = "var(--mono)";

const TOP_Y = 82;
const BOT_Y = 188;
const SRC_Y = 135;

function AcSource({ x, y, vsPeak }: { x: number; y: number; vsPeak: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r="20" fill={PAPER_HI} stroke={PWR} strokeWidth="2.2" />
      <path
        d={`M ${x - 10} ${y} C ${x - 6} ${y - 9}, ${x - 2} ${y - 9}, ${x} ${y} C ${x + 2} ${y + 9}, ${x + 6} ${y + 9}, ${x + 10} ${y}`}
        fill="none"
        stroke={PWR}
        strokeWidth="2"
        strokeLinecap="round"
      />
      <text x={x - 15} y={y - 24} textAnchor="middle" fill={PWR} fontFamily={MONO} fontSize="11" fontWeight="600">
        +
      </text>
      <text x={x - 15} y={y + 32} textAnchor="middle" fill={INK_3} fontFamily={MONO} fontSize="11">
        −
      </text>
      <text x={x - 28} y={y - 3} textAnchor="end" fill={PWR} fontFamily={MONO} fontSize="12.5" fontWeight="600">
        Vs {formatQty(vsPeak, "V")}
      </text>
      <text x={x - 28} y={y + 13} textAnchor="end" fill={INK_3} fontFamily={MONO} fontSize="11">
        peak ∠0°
      </text>
    </g>
  );
}

function ResistorH({ x, y, ohms }: { x: number; y: number; ohms: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M0 0 h8 l6 -11 12 22 12 -22 12 22 6 -11 h8" fill="none" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
      <text x="32" y="-17" textAnchor="middle" fill={INK} fontFamily={MONO} fontSize="12" fontWeight="600">
        R {formatQty(ohms, "Ω")}
      </text>
    </g>
  );
}

function ResistorV({ x, y, ohms, align = "right" }: { x: number; y: number; ohms: number; align?: "left" | "right" }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M0 0 v8 l11 6 -22 12 22 12 -22 12 11 6 v8" fill="none" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
      <text
        x={align === "left" ? -18 : 18}
        y="36"
        textAnchor={align === "left" ? "end" : "start"}
        fill={INK}
        fontFamily={MONO}
        fontSize="12"
        fontWeight="600"
      >
        R {formatQty(ohms, "Ω")}
      </text>
    </g>
  );
}

function InductorH({ x, y, lMh }: { x: number; y: number; lMh: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path
        d="M0 0 h8 a6 6 0 0 1 12 0 a6 6 0 0 1 12 0 a6 6 0 0 1 12 0 a6 6 0 0 1 12 0 h8"
        fill="none"
        stroke={SIG}
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <text x="32" y="-17" textAnchor="middle" fill={SIG} fontFamily={MONO} fontSize="12" fontWeight="600">
        L {formatQty(lMh * 1e-3, "H")}
      </text>
    </g>
  );
}

function InductorV({ x, y, lMh, align = "right" }: { x: number; y: number; lMh: number; align?: "left" | "right" }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path
        d="M0 0 v8 a6 6 0 0 1 0 12 a6 6 0 0 1 0 12 a6 6 0 0 1 0 12 a6 6 0 0 1 0 12 v8"
        fill="none"
        stroke={SIG}
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <text
        x={align === "left" ? -16 : 18}
        y="36"
        textAnchor={align === "left" ? "end" : "start"}
        fill={SIG}
        fontFamily={MONO}
        fontSize="12"
        fontWeight="600"
      >
        L {formatQty(lMh * 1e-3, "H")}
      </text>
    </g>
  );
}

function CapacitorV({ x, y, cUf, align = "right" }: { x: number; y: number; cUf: number; align?: "left" | "right" }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <line x1="0" y1="0" x2="0" y2="27" stroke={INK} strokeWidth="2" strokeLinecap="round" />
      <line x1="-14" y1="27" x2="14" y2="27" stroke={ACCENT} strokeWidth="2.8" strokeLinecap="round" />
      <line x1="-14" y1="37" x2="14" y2="37" stroke={ACCENT} strokeWidth="2.8" strokeLinecap="round" />
      <line x1="0" y1="37" x2="0" y2="64" stroke={INK} strokeWidth="2" strokeLinecap="round" />
      <text
        x={align === "left" ? -20 : 20}
        y="36"
        textAnchor={align === "left" ? "end" : "start"}
        fill={ACCENT_INK}
        fontFamily={MONO}
        fontSize="12"
        fontWeight="600"
      >
        C {formatQty(cUf * 1e-6, "F")}
      </text>
    </g>
  );
}

function CurrentArrow({ x1, x2, y, label }: { x1: number; x2: number; y: number; label: string }) {
  const tipX = x2;
  const dir = x2 >= x1 ? 1 : -1;
  return (
    <g>
      <line x1={x1} y1={y} x2={tipX - dir * 7} y2={y} stroke={ACCENT} strokeWidth="2.2" strokeLinecap="round" />
      <polygon
        points={`${tipX},${y} ${tipX - dir * 8},${y - 4.2} ${tipX - dir * 8},${y + 4.2}`}
        fill={ACCENT}
      />
      <text x={(x1 + x2) / 2} y={y - 9} textAnchor="middle" fill={ACCENT_INK} fontFamily={MONO} fontSize="11" fontWeight="600">
        {label}
      </text>
    </g>
  );
}

function Ground({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`} stroke={INK} strokeWidth="2" strokeLinecap="round">
      <line x1="0" y1="0" x2="0" y2="9" />
      <line x1="-10" y1="9" x2="10" y2="9" />
      <line x1="-6" y1="14" x2="6" y2="14" />
      <line x1="-2" y1="19" x2="2" y2="19" />
    </g>
  );
}

function SeriesLoop({ spec }: { spec: AcNetSpec }) {
  const srcX = 132;
  const rightX = 486;
  const hasRlc = spec.topology === "series-rlc";
  const isRl = spec.topology === "series-rl";
  const lMh = spec.lMh ?? 0;
  const cUf = spec.cUf ?? 0;

  return (
    <g>
      <path
        d={`M${srcX} ${TOP_Y} V${SRC_Y - 20} M${srcX} ${SRC_Y + 20} V${BOT_Y} H${rightX} V${TOP_Y + 85} M${rightX} ${TOP_Y + 21} V${TOP_Y}`}
        fill="none"
        stroke={INK}
        strokeWidth="2"
        strokeLinecap="round"
      />
      <AcSource x={srcX} y={SRC_Y} vsPeak={spec.vsPeak} />
      {hasRlc ? (
        <>
          <path d={`M${srcX} ${TOP_Y} H206 M270 ${TOP_Y} H336 M400 ${TOP_Y} H${rightX}`} fill="none" stroke={INK} strokeWidth="2" strokeLinecap="round" />
          <ResistorH x={206} y={TOP_Y} ohms={spec.rOhms} />
          <InductorH x={336} y={TOP_Y} lMh={lMh} />
          <CapacitorV x={rightX} y={TOP_Y + 21} cUf={cUf} align="right" />
        </>
      ) : (
        <>
          <path d={`M${srcX} ${TOP_Y} H248 M312 ${TOP_Y} H${rightX}`} fill="none" stroke={INK} strokeWidth="2" strokeLinecap="round" />
          <ResistorH x={248} y={TOP_Y} ohms={spec.rOhms} />
          {isRl ? (
            <InductorV x={rightX} y={TOP_Y + 21} lMh={lMh} align="right" />
          ) : (
            <CapacitorV x={rightX} y={TOP_Y + 21} cUf={cUf} align="right" />
          )}
        </>
      )}
      <CurrentArrow x1={164} x2={200} y={TOP_Y + 22} label="I" />
      <Ground x={308} y={BOT_Y} />
    </g>
  );
}

function ParallelRlc({ spec }: { spec: AcNetSpec }) {
  const srcX = 124;
  const rX = 246;
  const lX = 374;
  const cX = 500;
  const compY = TOP_Y + 21;

  return (
    <g>
      <path
        d={`M${srcX} ${TOP_Y} V${SRC_Y - 20} M${srcX} ${SRC_Y + 20} V${BOT_Y} H${cX} M${srcX} ${TOP_Y} H${cX}`}
        fill="none"
        stroke={INK}
        strokeWidth="2"
        strokeLinecap="round"
      />
      <AcSource x={srcX} y={SRC_Y} vsPeak={spec.vsPeak} />
      <CurrentArrow x1={164} x2={208} y={TOP_Y + 22} label="I_tot" />

      {/* R branch */}
      <path d={`M${rX} ${TOP_Y} V${compY} M${rX} ${compY + 64} V${BOT_Y}`} fill="none" stroke={INK} strokeWidth="2" />
      <circle cx={rX} cy={TOP_Y} r="4" fill={INK} />
      <circle cx={rX} cy={BOT_Y} r="3.5" fill={INK} />
      <ResistorV x={rX} y={compY} ohms={spec.rOhms} align="right" />

      {/* L branch */}
      <path d={`M${lX} ${TOP_Y} V${compY} M${lX} ${compY + 64} V${BOT_Y}`} fill="none" stroke={INK} strokeWidth="2" />
      <circle cx={lX} cy={TOP_Y} r="4" fill={INK} />
      <circle cx={lX} cy={BOT_Y} r="3.5" fill={INK} />
      <InductorV x={lX} y={compY} lMh={spec.lMh ?? 0} align="right" />

      {/* C branch */}
      <path d={`M${cX} ${TOP_Y} V${compY} M${cX} ${compY + 64} V${BOT_Y}`} fill="none" stroke={INK} strokeWidth="2" />
      <CapacitorV x={cX} y={compY} cUf={spec.cUf ?? 0} align="right" />

      <Ground x={310} y={BOT_Y} />
    </g>
  );
}

function DividerNet({ spec }: { spec: AcNetSpec }) {
  const srcX = 124;
  const hasL = spec.lMh !== undefined;
  const hasC = spec.cUf !== undefined;
  const bothReact = hasL && hasC;
  const nodeX = bothReact ? 382 : 362;
  const termX = 512;
  const compY = TOP_Y + 21;

  return (
    <g>
      <path
        d={`M${srcX} ${TOP_Y} V${SRC_Y - 20} M${srcX} ${SRC_Y + 20} V${BOT_Y} H${termX - 6}`}
        fill="none"
        stroke={INK}
        strokeWidth="2"
        strokeLinecap="round"
      />
      <AcSource x={srcX} y={SRC_Y} vsPeak={spec.vsPeak} />

      {bothReact ? (
        <>
          <path
            d={`M${srcX} ${TOP_Y} H176 M240 ${TOP_Y} H268 M332 ${TOP_Y} H${termX - 6}`}
            fill="none"
            stroke={INK}
            strokeWidth="2"
            strokeLinecap="round"
          />
          <ResistorH x={176} y={TOP_Y} ohms={spec.rOhms} />
          <InductorH x={268} y={TOP_Y} lMh={spec.lMh ?? 0} />
        </>
      ) : (
        <>
          <path
            d={`M${srcX} ${TOP_Y} H208 M272 ${TOP_Y} H${termX - 6}`}
            fill="none"
            stroke={INK}
            strokeWidth="2"
            strokeLinecap="round"
          />
          <ResistorH x={208} y={TOP_Y} ohms={spec.rOhms} />
        </>
      )}

      {/* Shunt branch at divider node */}
      <circle cx={nodeX} cy={TOP_Y} r="4" fill={INK} />
      <circle cx={nodeX} cy={BOT_Y} r="3.5" fill={INK} />
      <path d={`M${nodeX} ${TOP_Y} V${compY} M${nodeX} ${compY + 64} V${BOT_Y}`} fill="none" stroke={INK} strokeWidth="2" />
      {hasC ? (
        <CapacitorV x={nodeX} y={compY} cUf={spec.cUf ?? 0} align="left" />
      ) : hasL ? (
        <InductorV x={nodeX} y={compY} lMh={spec.lMh ?? 0} align="left" />
      ) : (
        <ResistorV x={nodeX} y={compY} ohms={spec.rOhms} align="left" />
      )}

      {/* Open output terminals a, b */}
      <circle cx={termX} cy={TOP_Y} r="5.5" fill={PAPER_HI} stroke={ACCENT} strokeWidth="2.2" />
      <circle cx={termX} cy={BOT_Y} r="5.5" fill={PAPER_HI} stroke={ACCENT} strokeWidth="2.2" />
      <text x={termX} y={TOP_Y - 14} textAnchor="middle" fill={ACCENT_INK} fontFamily={MONO} fontSize="12.5" fontWeight="600">
        a
      </text>
      <text x={termX} y={BOT_Y + 20} textAnchor="middle" fill={ACCENT_INK} fontFamily={MONO} fontSize="12.5" fontWeight="600">
        b
      </text>
      <line x1={termX} y1={TOP_Y + 10} x2={termX} y2={BOT_Y - 10} stroke={ACCENT} strokeWidth="1.6" strokeDasharray="4 4" />
      <text x={termX + 14} y={SRC_Y + 4} textAnchor="start" fill={ACCENT_INK} fontFamily={MONO} fontSize="11.5" fontWeight="600">
        Vth / Vout
      </text>

      <Ground x={236} y={BOT_Y} />
    </g>
  );
}

export function AcNetSchematic({ spec }: { spec: AcNetSpec }) {
  const freqText = `f = ${formatQty(spec.freqHz, "Hz")}`;
  const badgeW = Math.max(88, freqText.length * 7.4 + 20);

  return (
    <g>
      {/* Frequency badge */}
      <rect x="46" y="14" width={badgeW} height="22" rx="11" fill={PAPER} stroke={ACCENT} strokeWidth="1.4" />
      <text x={46 + badgeW / 2} y="29" textAnchor="middle" fill={ACCENT_INK} fontFamily={MONO} fontSize="11.5" fontWeight="600">
        {freqText}
      </text>

      {/* Optional context label */}
      {spec.noteLabel ? (
        <text x="594" y="29" textAnchor="end" fill={INK_3} fontFamily={MONO} fontSize="11.5">
          {spec.noteLabel}
        </text>
      ) : null}

      {spec.topology === "parallel-rlc" ? (
        <ParallelRlc spec={spec} />
      ) : spec.topology === "divider" ? (
        <DividerNet spec={spec} />
      ) : (
        <SeriesLoop spec={spec} />
      )}
    </g>
  );
}
