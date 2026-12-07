export interface DiodeCircuitSpec {
  kind: "diode-circuit";
  mode: "series-diode" | "rectifier-rc" | "clipper" | "zener-reg";
  vsLabel: string;
  rLabel: string;
  diodeLabel: string;
  loadLabel: string;
  statusText?: string;
  highlight?: "source" | "resistor" | "diode" | "load";
}

const PAPER = "var(--paper)";
const PAPER_HI = "var(--paper-hi)";
const INK = "var(--ink)";
const INK_2 = "var(--ink-2)";
const INK_3 = "var(--ink-3)";
const RULE = "var(--rule)";
const ACCENT = "var(--accent)";
const ACCENT_INK = "var(--accent-ink)";
const ACCENT_SOFT = "var(--accent-soft)";
const OK = "var(--ok)";
const OK_INK = "var(--ok-ink)";
const PWR = "var(--k-pwr)";
const SIG = "var(--k-sig)";
const GND = "var(--k-gnd)";
const MONO = "var(--mono)";

const TOP_Y = 76;
const MID_Y = 127;
const BOT_Y = 178;
const SRC_X = 144;

const MODE_TITLES: Record<DiodeCircuitSpec["mode"], string> = {
  "series-diode": "SERIES DIODE",
  "rectifier-rc": "RECTIFIER + RC",
  clipper: "DIODE CLIPPER",
  "zener-reg": "ZENER REGULATOR",
};

function DcSource({
  x,
  y,
  label,
  active,
}: {
  x: number;
  y: number;
  label: string;
  active: boolean;
}) {
  const stroke = active ? ACCENT : PWR;
  const textFill = active ? ACCENT_INK : PWR;
  return (
    <g>
      {active ? (
        <circle cx={x} cy={y} r="24" fill={ACCENT_SOFT} stroke={ACCENT} strokeWidth="1.4" strokeDasharray="4 3" />
      ) : null}
      <circle cx={x} cy={y} r="18" fill={PAPER_HI} stroke={stroke} strokeWidth={active ? 2.4 : 2} />
      <path d={`M${x - 4} ${y - 6} H${x + 4} M${x} ${y - 10} V${y - 2}`} stroke={stroke} strokeWidth="1.6" strokeLinecap="round" />
      <line x1={x - 4} y1={y + 7} x2={x + 4} y2={y + 7} stroke={INK_3} strokeWidth="1.6" strokeLinecap="round" />
      <text x={x - 30} y={y + 4} textAnchor="end" fill={textFill} fontFamily={MONO} fontSize="11.5" fontWeight="600">
        {label}
      </text>
    </g>
  );
}

function AcSource({
  x,
  y,
  label,
  active,
}: {
  x: number;
  y: number;
  label: string;
  active: boolean;
}) {
  const stroke = active ? ACCENT : PWR;
  const textFill = active ? ACCENT_INK : PWR;
  return (
    <g>
      {active ? (
        <circle cx={x} cy={y} r="24" fill={ACCENT_SOFT} stroke={ACCENT} strokeWidth="1.4" strokeDasharray="4 3" />
      ) : null}
      <circle cx={x} cy={y} r="18" fill={PAPER_HI} stroke={stroke} strokeWidth={active ? 2.4 : 2} />
      <path
        d={`M ${x - 9} ${y} C ${x - 5} ${y - 8}, ${x - 2} ${y - 8}, ${x} ${y} C ${x + 2} ${y + 8}, ${x + 5} ${y + 8}, ${x + 9} ${y}`}
        fill="none"
        stroke={stroke}
        strokeWidth="1.9"
        strokeLinecap="round"
      />
      <text x={x - 30} y={y + 4} textAnchor="end" fill={textFill} fontFamily={MONO} fontSize="11.5" fontWeight="600">
        {label}
      </text>
    </g>
  );
}

function ResistorH({
  x,
  y,
  label,
  active,
}: {
  x: number;
  y: number;
  label: string;
  active: boolean;
}) {
  const stroke = active ? ACCENT : INK;
  const fill = active ? ACCENT_INK : INK_2;
  return (
    <g transform={`translate(${x} ${y})`}>
      {active ? (
        <rect x="-4" y="-17" width="68" height="34" rx="8" fill={ACCENT_SOFT} stroke={ACCENT} strokeWidth="1.3" strokeDasharray="4 3" />
      ) : null}
      <path
        d="M0 0 h6 l5 -10 10 20 10 -20 10 20 10 -20 5 10 h4"
        fill="none"
        stroke={stroke}
        strokeWidth={active ? 2.4 : 2}
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <text x="30" y="-23" textAnchor="middle" fill={fill} fontFamily={MONO} fontSize="11.5" fontWeight="600">
        {label}
      </text>
    </g>
  );
}

function ResistorV({
  x,
  y,
  label,
  active,
  okTone = false,
}: {
  x: number;
  y: number;
  label: string;
  active: boolean;
  okTone?: boolean;
}) {
  const stroke = active ? ACCENT : okTone ? OK : INK;
  const fill = active ? ACCENT_INK : okTone ? OK_INK : INK_2;
  return (
    <g transform={`translate(${x} ${y})`}>
      {active ? (
        <rect x="-17" y="-2" width="34" height="66" rx="8" fill={ACCENT_SOFT} stroke={ACCENT} strokeWidth="1.3" strokeDasharray="4 3" />
      ) : null}
      <path
        d="M0 0 v6 l10 5 -20 10 20 10 -20 10 20 10 -10 5 v6"
        fill="none"
        stroke={stroke}
        strokeWidth={active ? 2.4 : 2}
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <text x="23" y="35" textAnchor="start" fill={fill} fontFamily={MONO} fontSize="11.5" fontWeight="600">
        {label}
      </text>
    </g>
  );
}

function DiodeH({
  x,
  y,
  label,
  labelPos,
  active,
}: {
  x: number;
  y: number;
  label: string;
  labelPos: "top" | "bottom";
  active: boolean;
}) {
  const stroke = active ? ACCENT : SIG;
  const textFill = active ? ACCENT_INK : SIG;
  return (
    <g transform={`translate(${x} ${y})`}>
      {active ? (
        <rect x="-8" y="-18" width="42" height="36" rx="8" fill={ACCENT_SOFT} stroke={ACCENT} strokeWidth="1.3" strokeDasharray="4 3" />
      ) : null}
      <polygon
        points="0,-12 0,12 22,0"
        fill={active ? ACCENT_SOFT : PAPER_HI}
        stroke={stroke}
        strokeWidth={active ? 2.4 : 2}
        strokeLinejoin="round"
      />
      <line x1="24" y1="-12" x2="24" y2="12" stroke={stroke} strokeWidth="2.5" strokeLinecap="round" />
      <line x1="24" y1="0" x2="28" y2="0" stroke={INK} strokeWidth="2" />
      <text
        x="12"
        y={labelPos === "top" ? -23 : 33}
        textAnchor="middle"
        fill={textFill}
        fontFamily={MONO}
        fontSize="11.5"
        fontWeight="600"
      >
        {label}
      </text>
    </g>
  );
}

function DiodeV({
  x,
  y,
  label,
  active,
  zener = false,
}: {
  x: number;
  y: number;
  label: string;
  active: boolean;
  zener?: boolean;
}) {
  const stroke = active ? ACCENT : SIG;
  const textFill = active ? ACCENT_INK : SIG;
  return (
    <g transform={`translate(${x} ${y})`}>
      {active ? (
        <rect x="-20" y="-10" width="40" height="48" rx="8" fill={ACCENT_SOFT} stroke={ACCENT} strokeWidth="1.3" strokeDasharray="4 3" />
      ) : null}
      {zener ? (
        <>
          {/* Zener pointing UP (cathode with wings at top) */}
          <polygon
            points="-12,26 12,26 0,4"
            fill={active ? ACCENT_SOFT : PAPER_HI}
            stroke={stroke}
            strokeWidth={active ? 2.4 : 2}
            strokeLinejoin="round"
          />
          <path d="M-15 -2 L-11 2 H11 L15 6" fill="none" stroke={stroke} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        </>
      ) : (
        <>
          {/* Clipper diode pointing DOWN (anode at top, cathode at bottom) */}
          <polygon
            points="-12,2 12,2 0,24"
            fill={active ? ACCENT_SOFT : PAPER_HI}
            stroke={stroke}
            strokeWidth={active ? 2.4 : 2}
            strokeLinejoin="round"
          />
          <line x1="-12" y1="26" x2="12" y2="26" stroke={stroke} strokeWidth="2.4" strokeLinecap="round" />
        </>
      )}
      <text x="-25" y="18" textAnchor="end" fill={textFill} fontFamily={MONO} fontSize="11.5" fontWeight="600">
        {label}
      </text>
    </g>
  );
}

function CapacitorV({
  x,
  y,
  label,
  active,
}: {
  x: number;
  y: number;
  label: string;
  active: boolean;
}) {
  const stroke = active ? ACCENT : SIG;
  const textFill = active ? ACCENT_INK : SIG;
  return (
    <g transform={`translate(${x} ${y})`}>
      {active ? (
        <rect x="-19" y="18" width="38" height="28" rx="8" fill={ACCENT_SOFT} stroke={ACCENT} strokeWidth="1.3" strokeDasharray="4 3" />
      ) : null}
      <line x1="0" y1="0" x2="0" y2="27" stroke={INK} strokeWidth="2" />
      <line x1="-13" y1="27" x2="13" y2="27" stroke={stroke} strokeWidth="2.8" strokeLinecap="round" />
      <line x1="-13" y1="36" x2="13" y2="36" stroke={stroke} strokeWidth="2.8" strokeLinecap="round" />
      <line x1="0" y1="36" x2="0" y2="62" stroke={INK} strokeWidth="2" />
      <text x="-25" y="36" textAnchor="end" fill={textFill} fontFamily={MONO} fontSize="11.5" fontWeight="600">
        {label}
      </text>
    </g>
  );
}

function Ground({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`} stroke={GND} strokeWidth="2" strokeLinecap="round">
      <line x1="0" y1="0" x2="0" y2="8" />
      <line x1="-10" y1="8" x2="10" y2="8" />
      <line x1="-6" y1="13" x2="6" y2="13" />
      <line x1="-2" y1="18" x2="2" y2="18" />
    </g>
  );
}

function SeriesDiode({ spec }: { spec: DiodeCircuitSpec }) {
  const resX = 194;
  const dioX = 308;
  const loadX = 404;
  return (
    <g>
      <path
        d={`M${SRC_X} ${TOP_Y} V${MID_Y - 18} M${SRC_X} ${MID_Y + 18} V${BOT_Y} H${loadX} V${MID_Y + 31} M${loadX} ${TOP_Y} V${MID_Y - 31}`}
        fill="none"
        stroke={INK}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d={`M${SRC_X} ${TOP_Y} H${resX} M${resX + 60} ${TOP_Y} H${dioX} M${dioX + 28} ${TOP_Y} H${loadX}`}
        fill="none"
        stroke={INK}
        strokeWidth="2"
        strokeLinecap="round"
      />
      <DcSource x={SRC_X} y={MID_Y} label={spec.vsLabel} active={spec.highlight === "source"} />
      <ResistorH x={resX} y={TOP_Y} label={spec.rLabel} active={spec.highlight === "resistor"} />
      <DiodeH x={dioX} y={TOP_Y} label={spec.diodeLabel} labelPos="bottom" active={spec.highlight === "diode"} />
      <ResistorV x={loadX} y={MID_Y - 31} label={spec.loadLabel} active={spec.highlight === "load"} okTone />
      <Ground x={274} y={BOT_Y} />
    </g>
  );
}

function RectifierRc({ spec }: { spec: DiodeCircuitSpec }) {
  const dioX = 212;
  const capX = 330;
  const loadX = 404;
  const compTop = MID_Y - 31;
  return (
    <g>
      <path
        d={`M${SRC_X} ${TOP_Y} V${MID_Y - 18} M${SRC_X} ${MID_Y + 18} V${BOT_Y} H${loadX} M${SRC_X} ${TOP_Y} H${dioX} M${dioX + 28} ${TOP_Y} H${loadX}`}
        fill="none"
        stroke={INK}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <AcSource x={SRC_X} y={MID_Y} label={spec.vsLabel} active={spec.highlight === "source"} />
      <DiodeH x={dioX} y={TOP_Y} label={spec.diodeLabel} labelPos="top" active={spec.highlight === "diode"} />

      {/* Smoothing capacitor C */}
      <circle cx={capX} cy={TOP_Y} r="3.8" fill={INK} />
      <circle cx={capX} cy={BOT_Y} r="3.5" fill={INK} />
      <path d={`M${capX} ${TOP_Y} V${compTop} M${capX} ${compTop + 62} V${BOT_Y}`} fill="none" stroke={INK} strokeWidth="2" />
      <CapacitorV x={capX} y={compTop} label={spec.loadLabel} active={spec.highlight === "load"} />

      {/* Load resistor R */}
      <path d={`M${loadX} ${TOP_Y} V${compTop} M${loadX} ${compTop + 62} V${BOT_Y}`} fill="none" stroke={INK} strokeWidth="2" />
      <ResistorV x={loadX} y={compTop} label={spec.rLabel} active={spec.highlight === "resistor"} okTone />

      <Ground x={274} y={BOT_Y} />
    </g>
  );
}

function Clipper({ spec }: { spec: DiodeCircuitSpec }) {
  const resX = 194;
  const shuntX = 334;
  const outX = 404;
  return (
    <g>
      <path
        d={`M${SRC_X} ${TOP_Y} V${MID_Y - 18} M${SRC_X} ${MID_Y + 18} V${BOT_Y} H${outX - 5} M${SRC_X} ${TOP_Y} H${resX} M${resX + 60} ${TOP_Y} H${outX - 5}`}
        fill="none"
        stroke={INK}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <AcSource x={SRC_X} y={MID_Y} label={spec.vsLabel} active={spec.highlight === "source"} />
      <ResistorH x={resX} y={TOP_Y} label={spec.rLabel} active={spec.highlight === "resistor"} />

      {/* Shunt clipper diode */}
      <circle cx={shuntX} cy={TOP_Y} r="3.8" fill={INK} />
      <circle cx={shuntX} cy={BOT_Y} r="3.5" fill={INK} />
      <path d={`M${shuntX} ${TOP_Y} V${MID_Y - 12} M${shuntX} ${MID_Y + 14} V${BOT_Y}`} fill="none" stroke={INK} strokeWidth="2" />
      <DiodeV x={shuntX} y={MID_Y - 14} label={spec.diodeLabel} active={spec.highlight === "diode"} />

      {/* Output load terminals */}
      <circle
        cx={outX}
        cy={TOP_Y}
        r="5"
        fill={spec.highlight === "load" ? ACCENT_SOFT : PAPER_HI}
        stroke={spec.highlight === "load" ? ACCENT : OK}
        strokeWidth="2.2"
      />
      <circle
        cx={outX}
        cy={BOT_Y}
        r="5"
        fill={spec.highlight === "load" ? ACCENT_SOFT : PAPER_HI}
        stroke={spec.highlight === "load" ? ACCENT : OK}
        strokeWidth="2.2"
      />
      <line
        x1={outX}
        y1={TOP_Y + 8}
        x2={outX}
        y2={BOT_Y - 8}
        stroke={spec.highlight === "load" ? ACCENT : OK}
        strokeWidth="1.6"
        strokeDasharray="4 4"
      />
      <text
        x={outX + 18}
        y={MID_Y + 4}
        textAnchor="start"
        fill={spec.highlight === "load" ? ACCENT_INK : OK_INK}
        fontFamily={MONO}
        fontSize="11.5"
        fontWeight="600"
      >
        {spec.loadLabel}
      </text>

      <Ground x={264} y={BOT_Y} />
    </g>
  );
}

function ZenerReg({ spec }: { spec: DiodeCircuitSpec }) {
  const resX = 194;
  const shuntX = 334;
  const loadX = 404;
  return (
    <g>
      <path
        d={`M${SRC_X} ${TOP_Y} V${MID_Y - 18} M${SRC_X} ${MID_Y + 18} V${BOT_Y} H${loadX} M${SRC_X} ${TOP_Y} H${resX} M${resX + 60} ${TOP_Y} H${loadX}`}
        fill="none"
        stroke={INK}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <DcSource x={SRC_X} y={MID_Y} label={spec.vsLabel} active={spec.highlight === "source"} />
      <ResistorH x={resX} y={TOP_Y} label={spec.rLabel} active={spec.highlight === "resistor"} />

      {/* Shunt Zener diode */}
      <circle cx={shuntX} cy={TOP_Y} r="3.8" fill={INK} />
      <circle cx={shuntX} cy={BOT_Y} r="3.5" fill={INK} />
      <path d={`M${shuntX} ${TOP_Y} V${MID_Y - 12} M${shuntX} ${MID_Y + 12} V${BOT_Y}`} fill="none" stroke={INK} strokeWidth="2" />
      <DiodeV x={shuntX} y={MID_Y - 14} label={spec.diodeLabel} active={spec.highlight === "diode"} zener />

      {/* Regulated load resistor */}
      <path d={`M${loadX} ${TOP_Y} V${MID_Y - 31} M${loadX} ${MID_Y + 31} V${BOT_Y}`} fill="none" stroke={INK} strokeWidth="2" />
      <ResistorV x={loadX} y={MID_Y - 31} label={spec.loadLabel} active={spec.highlight === "load"} okTone />

      <Ground x={shuntX} y={BOT_Y} />
    </g>
  );
}

export function DiodeCircuitSchematic({ spec }: { spec: DiodeCircuitSpec }) {
  const title = MODE_TITLES[spec.mode];
  const pillW = Math.max(106, title.length * 7.1 + 18);
  const statusText = spec.statusText?.trim();
  const statusW = statusText ? Math.max(88, statusText.length * 6.8 + 18) : 0;
  const ariaLabel = `${title}: ${spec.vsLabel}, ${spec.rLabel}, ${spec.diodeLabel}, ${spec.loadLabel}${statusText ? `, ${statusText}` : ""}`;

  return (
    <svg viewBox="0 0 560 220" role="img" aria-label={ariaLabel} className="lab-sch">
      <rect width="560" height="220" rx="16" fill={PAPER_HI} stroke={RULE} strokeWidth="1" />

      {/* Top mode badge */}
      <rect x="16" y="10" width={pillW} height="22" rx="11" fill={PAPER} stroke={ACCENT} strokeWidth="1.3" />
      <text x={16 + pillW / 2} y="25" textAnchor="middle" fill={ACCENT_INK} fontFamily={MONO} fontSize="11" fontWeight="600">
        {title}
      </text>

      {/* Optional status pill */}
      {statusText ? (
        <g>
          <rect x={544 - statusW} y="10" width={statusW} height="22" rx="11" fill={ACCENT_SOFT} stroke={ACCENT} strokeWidth="1.2" />
          <text x={544 - statusW / 2} y="25" textAnchor="middle" fill={ACCENT_INK} fontFamily={MONO} fontSize="10.5" fontWeight="600">
            {statusText}
          </text>
        </g>
      ) : null}

      {spec.mode === "series-diode" ? <SeriesDiode spec={spec} /> : null}
      {spec.mode === "rectifier-rc" ? <RectifierRc spec={spec} /> : null}
      {spec.mode === "clipper" ? <Clipper spec={spec} /> : null}
      {spec.mode === "zener-reg" ? <ZenerReg spec={spec} /> : null}
    </svg>
  );
}
