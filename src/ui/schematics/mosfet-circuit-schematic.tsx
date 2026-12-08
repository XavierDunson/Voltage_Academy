export interface MosfetCircuitSpec {
  kind: "mosfet-circuit";
  mode: "nmos-bias" | "lowside-switch" | "cmos-inv" | "hbridge-boss";
  vddLabel: string;
  gateLabel: string;
  drainLabel: string;
  loadLabel?: string;
  statusText?: string;
  highlight?: "gate" | "drain" | "load" | "switch";
}

const INK = "var(--ink)";
const INK_2 = "var(--ink-2)";
const INK_3 = "var(--ink-3)";
const PAPER = "var(--paper)";
const PAPER_HI = "var(--paper-hi)";
const RULE = "var(--rule)";
const ACCENT = "var(--accent)";
const ACCENT_INK = "var(--accent-ink)";
const ACCENT_SOFT = "var(--accent-soft)";
const PWR = "var(--k-pwr)";
const SIG = "var(--k-sig)";
const GND = "var(--k-gnd)";
const MONO = "var(--mono)";

const MODE_TITLES: Record<MosfetCircuitSpec["mode"], string> = {
  "nmos-bias": "COMMON-SOURCE BIAS",
  "lowside-switch": "LOW-SIDE SWITCH",
  "cmos-inv": "CMOS INVERTER",
  "hbridge-boss": "H-BRIDGE STAGE",
};

function modeAriaLabel(spec: MosfetCircuitSpec): string {
  const parts = [
    MODE_TITLES[spec.mode].toLowerCase(),
    `supply ${spec.vddLabel}`,
    `gate ${spec.gateLabel}`,
    `output ${spec.drainLabel}`,
  ];
  if (spec.loadLabel) parts.push(`load ${spec.loadLabel}`);
  if (spec.statusText) parts.push(spec.statusText);
  return `MOSFET circuit schematic: ${parts.join(", ")}`;
}

function Ground({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`} stroke={GND} strokeWidth="1.9" strokeLinecap="round">
      <line x1="0" y1="0" x2="0" y2="8" />
      <line x1="-10" y1="8" x2="10" y2="8" />
      <line x1="-6" y1="13" x2="6" y2="13" />
      <line x1="-2" y1="18" x2="2" y2="18" />
    </g>
  );
}

function ResistorV({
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
  const textFill = active ? ACCENT_INK : INK;
  return (
    <g transform={`translate(${x} ${y})`}>
      <path
        d="M0 0 v6 l8 4 -16 8 16 8 -16 8 8 4 v6"
        fill="none"
        stroke={stroke}
        strokeWidth={active ? 2.4 : 1.9}
        strokeLinejoin="round"
      />
      <text
        x="16"
        y="26"
        textAnchor="start"
        fill={textFill}
        fontSize="11.5"
        fontWeight="600"
        fontFamily={MONO}
      >
        {label}
      </text>
    </g>
  );
}

function NmosSymbol({
  x,
  y,
  gateActive,
  deviceActive,
}: {
  x: number;
  y: number;
  gateActive: boolean;
  deviceActive: boolean;
}) {
  const gateColor = gateActive || deviceActive ? ACCENT : SIG;
  const chanColor = deviceActive ? ACCENT_INK : INK;
  const wireColor = deviceActive ? ACCENT : INK;
  return (
    <g transform={`translate(${x} ${y})`}>
      <line x1="-26" y1="-15" x2="-26" y2="15" stroke={gateColor} strokeWidth="2.2" strokeLinecap="round" />
      <line x1="-54" y1="8" x2="-26" y2="8" stroke={gateColor} strokeWidth={gateActive ? 2.4 : 1.9} strokeLinecap="round" />
      {/* Three-dash enhancement channel */}
      <line x1="-18" y1="-16" x2="-18" y2="-8" stroke={chanColor} strokeWidth="2.4" strokeLinecap="round" />
      <line x1="-18" y1="-4" x2="-18" y2="4" stroke={chanColor} strokeWidth="2.4" strokeLinecap="round" />
      <line x1="-18" y1="8" x2="-18" y2="16" stroke={chanColor} strokeWidth="2.4" strokeLinecap="round" />
      {/* Drain, body arrow, and source */}
      <path d="M-18 -12 H8 V-26" fill="none" stroke={wireColor} strokeWidth={deviceActive ? 2.3 : 1.9} strokeLinejoin="round" />
      <path d="M-18 0 H8 V12" fill="none" stroke={INK_2} strokeWidth="1.5" strokeLinejoin="round" />
      <polygon points="-16,0 -9,-3.5 -9,3.5" fill={deviceActive ? ACCENT_INK : INK} />
      <path d="M-18 12 H8 V28" fill="none" stroke={wireColor} strokeWidth={deviceActive ? 2.3 : 1.9} strokeLinejoin="round" />
    </g>
  );
}

function PmosSymbol({
  x,
  y,
  gateActive,
  deviceActive,
  dim = false,
}: {
  x: number;
  y: number;
  gateActive: boolean;
  deviceActive: boolean;
  dim?: boolean;
}) {
  const gateColor = dim ? INK_3 : gateActive || deviceActive ? ACCENT : PWR;
  const chanColor = dim ? INK_3 : deviceActive ? ACCENT_INK : PWR;
  const wireColor = dim ? INK_3 : deviceActive ? ACCENT : PWR;
  return (
    <g transform={`translate(${x} ${y})`}>
      <line x1="-26" y1="-13" x2="-26" y2="13" stroke={gateColor} strokeWidth="2" strokeLinecap="round" />
      <circle cx="-33" cy="0" r="3.4" fill={PAPER_HI} stroke={gateColor} strokeWidth="1.6" />
      <line x1="-18" y1="-14" x2="-18" y2="-7" stroke={chanColor} strokeWidth="2.2" strokeLinecap="round" />
      <line x1="-18" y1="-3" x2="-18" y2="4" stroke={chanColor} strokeWidth="2.2" strokeLinecap="round" />
      <line x1="-18" y1="8" x2="-18" y2="15" stroke={chanColor} strokeWidth="2.2" strokeLinecap="round" />
      <path d="M-18 -10.5 H8 V-22" fill="none" stroke={wireColor} strokeWidth={deviceActive ? 2.2 : 1.8} strokeLinejoin="round" />
      <path d="M-18 0.5 H8" fill="none" stroke={wireColor} strokeWidth="1.4" strokeLinejoin="round" />
      <polygon points="6,0.5 -1,-3 -1,4" fill={chanColor} />
      <path d="M-18 11.5 H8 V22" fill="none" stroke={wireColor} strokeWidth={deviceActive ? 2.2 : 1.8} strokeLinejoin="round" />
    </g>
  );
}

function NmosBiasView({ spec }: { spec: MosfetCircuitSpec }) {
  const hl = spec.highlight;
  const xD = 304;
  return (
    <g>
      {/* Top VDD supply */}
      <circle cx={xD} cy="52" r="4" fill={PWR} />
      <text x={xD + 12} y="56" textAnchor="start" fill={PWR} fontSize="12" fontWeight="600" fontFamily={MONO}>
        {spec.vddLabel}
      </text>
      <line x1={xD} y1="52" x2={xD} y2="62" stroke={INK} strokeWidth="1.9" />

      {/* Drain load resistor */}
      <ResistorV x={xD} y={62} label={spec.loadLabel ?? "RD"} active={hl === "load"} />
      <line x1={xD} y1="106" x2={xD} y2="122" stroke={hl === "drain" ? ACCENT : INK} strokeWidth={hl === "drain" ? 2.4 : 1.9} />

      {/* Drain current arrow */}
      <line x1={xD - 18} y1="102" x2={xD - 18} y2="117" stroke={hl === "drain" ? ACCENT : SIG} strokeWidth="1.8" strokeLinecap="round" />
      <polygon points={`${xD - 22},115 ${xD - 14},115 ${xD - 18},121`} fill={hl === "drain" ? ACCENT : SIG} />

      {/* Drain node & output readout */}
      <circle cx={xD} cy="118" r="4" fill={hl === "drain" ? ACCENT : INK} />
      <line x1={xD} y1="118" x2="366" y2="118" stroke={hl === "drain" ? ACCENT : INK} strokeWidth={hl === "drain" ? 2.4 : 1.8} />
      <circle cx="366" cy="118" r="3.4" fill={hl === "drain" ? ACCENT : PWR} />
      <text x="376" y="122" textAnchor="start" fill={hl === "drain" ? ACCENT_INK : PWR} fontSize="12" fontWeight="600" fontFamily={MONO}>
        {spec.drainLabel}
      </text>

      {/* Gate input */}
      <circle cx="176" cy="156" r="3.8" fill={hl === "gate" ? ACCENT : SIG} />
      <line x1="176" y1="156" x2="250" y2="156" stroke={hl === "gate" ? ACCENT : SIG} strokeWidth={hl === "gate" ? 2.4 : 1.9} />
      <text x="164" y="160" textAnchor="end" fill={hl === "gate" ? ACCENT_INK : SIG} fontSize="12" fontWeight="600" fontFamily={MONO}>
        {spec.gateLabel}
      </text>
      <text x="218" y="146" textAnchor="middle" fill={INK_3} fontSize="9.5" fontFamily={MONO}>
        IG = 0
      </text>

      <NmosSymbol x={xD - 8} y={148} gateActive={hl === "gate"} deviceActive={hl === "switch"} />
      <Ground x={xD} y={176} />
    </g>
  );
}

function LowsideSwitchView({ spec }: { spec: MosfetCircuitSpec }) {
  const hl = spec.highlight;
  const xD = 304;
  return (
    <g>
      <circle cx={xD} cy="52" r="4" fill={PWR} />
      <text x={xD + 12} y="56" textAnchor="start" fill={PWR} fontSize="12" fontWeight="600" fontFamily={MONO}>
        {spec.vddLabel}
      </text>
      <line x1={xD} y1="52" x2={xD} y2="64" stroke={INK} strokeWidth="1.9" />

      {/* Switched load block */}
      <rect
        x={xD - 28}
        y="64"
        width="56"
        height="34"
        rx="8"
        fill={hl === "load" ? ACCENT_SOFT : PAPER}
        stroke={hl === "load" ? ACCENT : INK}
        strokeWidth={hl === "load" ? 2.2 : 1.7}
      />
      <text x={xD} y="85" textAnchor="middle" fill={hl === "load" ? ACCENT_INK : INK} fontSize="10.5" fontWeight="600" fontFamily={MONO}>
        LOAD
      </text>
      {spec.loadLabel ? (
        <text x={xD + 38} y="85" textAnchor="start" fill={hl === "load" ? ACCENT_INK : INK} fontSize="12" fontWeight="600" fontFamily={MONO}>
          {spec.loadLabel}
        </text>
      ) : null}

      <line x1={xD} y1="98" x2={xD} y2="122" stroke={hl === "drain" ? ACCENT : INK} strokeWidth={hl === "drain" ? 2.4 : 1.9} />
      <line x1={xD - 18} y1="101" x2={xD - 18} y2="115" stroke={hl === "drain" ? ACCENT : SIG} strokeWidth="1.8" strokeLinecap="round" />
      <polygon points={`${xD - 22},113 ${xD - 14},113 ${xD - 18},119`} fill={hl === "drain" ? ACCENT : SIG} />

      <circle cx={xD} cy="118" r="4" fill={hl === "drain" ? ACCENT : INK} />
      <line x1={xD} y1="118" x2="366" y2="118" stroke={hl === "drain" ? ACCENT : INK} strokeWidth={hl === "drain" ? 2.4 : 1.8} />
      <circle cx="366" cy="118" r="3.4" fill={hl === "drain" ? ACCENT : PWR} />
      <text x="376" y="122" textAnchor="start" fill={hl === "drain" ? ACCENT_INK : PWR} fontSize="12" fontWeight="600" fontFamily={MONO}>
        {spec.drainLabel}
      </text>

      {/* Gate resistor + drive */}
      <circle cx="176" cy="156" r="3.8" fill={hl === "gate" ? ACCENT : SIG} />
      <line x1="176" y1="156" x2="196" y2="156" stroke={hl === "gate" ? ACCENT : SIG} strokeWidth={hl === "gate" ? 2.4 : 1.9} />
      <path
        d="M196 156 h5 l3 -5 5 10 5 -10 5 10 3 -5 h28"
        fill="none"
        stroke={hl === "gate" ? ACCENT : INK}
        strokeWidth={hl === "gate" ? 2.2 : 1.7}
        strokeLinejoin="round"
      />
      <text x="164" y="160" textAnchor="end" fill={hl === "gate" ? ACCENT_INK : SIG} fontSize="12" fontWeight="600" fontFamily={MONO}>
        {spec.gateLabel}
      </text>
      <text x="212" y="144" textAnchor="middle" fill={INK_3} fontSize="9.5" fontFamily={MONO}>
        RG · IG ≈ 0
      </text>

      <NmosSymbol x={xD - 8} y={148} gateActive={hl === "gate"} deviceActive={hl === "switch"} />
      <rect
        x="342"
        y="148"
        width="68"
        height="22"
        rx="6"
        fill={hl === "switch" ? ACCENT_SOFT : PAPER}
        stroke={hl === "switch" ? ACCENT : RULE}
        strokeWidth="1.2"
      />
      <text x="376" y="163" textAnchor="middle" fill={hl === "switch" ? ACCENT_INK : INK_3} fontSize="10" fontWeight="600" fontFamily={MONO}>
        RDS(on)
      </text>
      <Ground x={xD} y={176} />
    </g>
  );
}

function CmosInvView({ spec }: { spec: MosfetCircuitSpec }) {
  const hl = spec.highlight;
  const xM = 286;
  return (
    <g>
      {/* Top VDD */}
      <circle cx={xM} cy="50" r="4" fill={PWR} />
      <text x={xM + 12} y="54" textAnchor="start" fill={PWR} fontSize="12" fontWeight="600" fontFamily={MONO}>
        {spec.vddLabel}
      </text>

      <PmosSymbol x={xM - 8} y={84} gateActive={hl === "gate"} deviceActive={hl === "switch"} />
      <text x={xM + 16} y="88" textAnchor="start" fill={hl === "switch" ? ACCENT_INK : PWR} fontSize="10.5" fontWeight="600" fontFamily={MONO}>
        PMOS
      </text>

      {/* Mid output Vout */}
      <line x1={xM} y1="106" x2={xM} y2="132" stroke={INK} strokeWidth="1.9" />
      <circle cx={xM} cy="120" r="4" fill={hl === "drain" ? ACCENT : INK} />
      <line x1={xM} y1="120" x2="366" y2="120" stroke={hl === "drain" ? ACCENT : INK} strokeWidth={hl === "drain" ? 2.4 : 1.9} />
      <circle cx="366" cy="120" r="3.6" fill={hl === "drain" ? ACCENT : ACCENT_INK} />
      <text x="376" y="124" textAnchor="start" fill={hl === "drain" ? ACCENT_INK : INK} fontSize="12" fontWeight="600" fontFamily={MONO}>
        {spec.drainLabel}
      </text>

      {spec.loadLabel ? (
        <g>
          <circle cx="342" cy="120" r="3.2" fill={hl === "load" ? ACCENT : INK} />
          <line x1="342" y1="120" x2="342" y2="146" stroke={hl === "load" ? ACCENT : INK} strokeWidth="1.7" />
          <line x1="330" y1="146" x2="354" y2="146" stroke={hl === "load" ? ACCENT : SIG} strokeWidth="2.4" strokeLinecap="round" />
          <line x1="330" y1="154" x2="354" y2="154" stroke={hl === "load" ? ACCENT : SIG} strokeWidth="2.4" strokeLinecap="round" />
          <line x1="342" y1="154" x2="342" y2="184" stroke={hl === "load" ? ACCENT : INK} strokeWidth="1.7" />
          <text x="362" y="154" textAnchor="start" fill={hl === "load" ? ACCENT_INK : SIG} fontSize="11.5" fontWeight="600" fontFamily={MONO}>
            {spec.loadLabel}
          </text>
          <Ground x={342} y={184} />
        </g>
      ) : null}

      <NmosSymbol x={xM - 8} y={158} gateActive={hl === "gate"} deviceActive={hl === "switch"} />
      <text x={xM + 16} y="162" textAnchor="start" fill={hl === "switch" ? ACCENT_INK : SIG} fontSize="10.5" fontWeight="600" fontFamily={MONO}>
        NMOS
      </text>

      {/* Shared gate input Vin */}
      <circle cx="176" cy="120" r="3.8" fill={hl === "gate" ? ACCENT : SIG} />
      <line x1="176" y1="120" x2="218" y2="120" stroke={hl === "gate" ? ACCENT : SIG} strokeWidth={hl === "gate" ? 2.4 : 1.9} />
      <circle cx="218" cy="120" r="3" fill={hl === "gate" ? ACCENT : SIG} />
      <path
        d="M241 84 H218 V166 H252"
        fill="none"
        stroke={hl === "gate" ? ACCENT : SIG}
        strokeWidth={hl === "gate" ? 2.3 : 1.8}
        strokeLinejoin="round"
      />
      <text x="164" y="124" textAnchor="end" fill={hl === "gate" ? ACCENT_INK : SIG} fontSize="12" fontWeight="600" fontFamily={MONO}>
        {spec.gateLabel}
      </text>

      <Ground x={xM} y={186} />
    </g>
  );
}

function HbridgeBossView({ spec }: { spec: MosfetCircuitSpec }) {
  const hl = spec.highlight;
  const xL = 192;
  const xR = 304;
  const xMid = 248;
  const gateColor = hl === "gate" ? ACCENT : SIG;
  const activeColor = ACCENT;

  return (
    <g>
      {/* Top VDD & Bottom GND rails */}
      <line x1={xL - 18} y1="54" x2={xR + 18} y2="54" stroke={PWR} strokeWidth="2" strokeLinecap="round" />
      <circle cx={xL - 18} cy="54" r="3.5" fill={PWR} />
      <text x={xL - 26} y="58" textAnchor="end" fill={PWR} fontSize="11.5" fontWeight="600" fontFamily={MONO}>
        {spec.vddLabel}
      </text>
      <line x1={xL - 18} y1="186" x2={xR + 18} y2="186" stroke={GND} strokeWidth="1.9" strokeLinecap="round" />
      <Ground x={xMid} y={186} />

      {/* Left gate driver */}
      <rect x="116" y="106" width="44" height="28" rx="7" fill={hl === "gate" ? ACCENT_SOFT : PAPER} stroke={gateColor} strokeWidth="1.5" />
      <text x="138" y="124" textAnchor="middle" fill={hl === "gate" ? ACCENT_INK : SIG} fontSize="10" fontWeight="600" fontFamily={MONO}>
        DRV
      </text>
      <text x="108" y="124" textAnchor="end" fill={hl === "gate" ? ACCENT_INK : SIG} fontSize="11.5" fontWeight="600" fontFamily={MONO}>
        {spec.gateLabel}
      </text>
      <path d={`M160 120 H168 V84 H172 M168 120 V156 H172`} fill="none" stroke={gateColor} strokeWidth="1.6" strokeLinejoin="round" />

      {/* Left leg: Q1 (PMOS ON) */}
      <line x1={xL} y1="54" x2={xL} y2="72" stroke={activeColor} strokeWidth="2.1" />
      <line x1={xL - 16} y1="73" x2={xL - 16} y2="95" stroke={activeColor} strokeWidth="2" strokeLinecap="round" />
      <circle cx={xL - 20} cy="84" r="2.8" fill={PAPER_HI} stroke={activeColor} strokeWidth="1.4" />
      <path d={`M${xL - 11} 72 v5 m0 4 v5 m0 4 v5`} stroke={ACCENT_INK} strokeWidth="2" strokeLinecap="round" />
      <path d={`M${xL - 11} 74 H${xL} M${xL - 11} 94 H${xL} V120`} fill="none" stroke={activeColor} strokeWidth="2.1" strokeLinejoin="round" />
      <text x={xL + 9} y="78" textAnchor="start" fill={ACCENT_INK} fontSize="9.5" fontWeight="600" fontFamily={MONO}>
        Q1
      </text>

      {/* Left leg: Q3 (NMOS OFF, dimmed) */}
      <line x1={xL} y1="120" x2={xL} y2="144" stroke={INK_3} strokeWidth="1.4" />
      <g opacity="0.55">
        <line x1={xL - 16} y1="145" x2={xL - 16} y2="167" stroke={INK_3} strokeWidth="1.8" strokeLinecap="round" />
        <path d={`M${xL - 11} 144 v5 m0 4 v5 m0 4 v5`} stroke={INK_3} strokeWidth="1.7" strokeLinecap="round" />
        <path d={`M${xL - 11} 146 H${xL} M${xL - 11} 166 H${xL} V186`} fill="none" stroke={INK_3} strokeWidth="1.5" strokeLinejoin="round" />
      </g>
      <text x={xL + 9} y="172" textAnchor="start" fill={INK_3} fontSize="9" fontFamily={MONO}>
        Q3
      </text>

      {/* Right leg: Q2 (PMOS OFF, mirrored facing right) */}
      <line x1={xR} y1="54" x2={xR} y2="72" stroke={INK_3} strokeWidth="1.4" />
      <g opacity="0.55">
        <line x1={xR + 16} y1="73" x2={xR + 16} y2="95" stroke={INK_3} strokeWidth="1.8" strokeLinecap="round" />
        <circle cx={xR + 20} cy="84" r="2.8" fill={PAPER_HI} stroke={INK_3} strokeWidth="1.4" />
        <path d={`M${xR + 11} 72 v5 m0 4 v5 m0 4 v5`} stroke={INK_3} strokeWidth="1.7" strokeLinecap="round" />
        <path d={`M${xR + 11} 74 H${xR} M${xR + 11} 94 H${xR} V120`} fill="none" stroke={INK_3} strokeWidth="1.5" strokeLinejoin="round" />
      </g>
      <text x={xR - 9} y="78" textAnchor="end" fill={INK_3} fontSize="9" fontFamily={MONO}>
        Q2
      </text>

      {/* Right leg: Q4 (NMOS ON, mirrored facing right) */}
      <line x1={xR} y1="120" x2={xR} y2="144" stroke={activeColor} strokeWidth="2.1" />
      <line x1={xR + 16} y1="145" x2={xR + 16} y2="167" stroke={activeColor} strokeWidth="2" strokeLinecap="round" />
      <line x1={xR + 16} y1="156" x2={xR + 28} y2="156" stroke={gateColor} strokeWidth="1.8" strokeLinecap="round" />
      <circle cx={xR + 28} cy="156" r="2.6" fill={gateColor} />
      <path d={`M${xR + 11} 144 v5 m0 4 v5 m0 4 v5`} stroke={ACCENT_INK} strokeWidth="2" strokeLinecap="round" />
      <path d={`M${xR + 11} 146 H${xR} M${xR + 11} 166 H${xR} V186`} fill="none" stroke={activeColor} strokeWidth="2.1" strokeLinejoin="round" />
      <text x={xR - 9} y="172" textAnchor="end" fill={ACCENT_INK} fontSize="9.5" fontWeight="600" fontFamily={MONO}>
        Q4
      </text>

      {/* Center bridge motor/coil load */}
      <circle cx={xL} cy="120" r="3.6" fill={activeColor} />
      <circle cx={xR} cy="120" r="3.6" fill={activeColor} />
      <line x1={xL} y1="120" x2={xMid - 27} y2="120" stroke={activeColor} strokeWidth="2.2" />
      <rect
        x={xMid - 27}
        y="105"
        width="54"
        height="30"
        rx="8"
        fill={hl === "load" ? ACCENT_SOFT : PAPER}
        stroke={hl === "load" ? ACCENT : INK}
        strokeWidth={hl === "load" ? 2.2 : 1.7}
      />
      <text x={xMid} y="124" textAnchor="middle" fill={hl === "load" ? ACCENT_INK : INK} fontSize="10.5" fontWeight="600" fontFamily={MONO}>
        COIL
      </text>
      <line x1={xMid + 27} y1="120" x2={xR} y2="120" stroke={activeColor} strokeWidth="2.2" />

      {spec.loadLabel ? (
        <text x={xMid} y="96" textAnchor="middle" fill={hl === "load" ? ACCENT_INK : INK_2} fontSize="10.5" fontWeight="600" fontFamily={MONO}>
          {spec.loadLabel}
        </text>
      ) : null}

      {/* Output / loss readout on right with generous margin */}
      <line x1={xR + 12} y1="120" x2="342" y2="120" stroke={hl === "drain" ? ACCENT : SIG} strokeWidth="2" strokeLinecap="round" />
      <polygon points="340,116.5 347,120 340,123.5" fill={hl === "drain" ? ACCENT : SIG} />
      <text x="354" y="124" textAnchor="start" fill={hl === "drain" ? ACCENT_INK : PWR} fontSize="11.5" fontWeight="600" fontFamily={MONO}>
        {spec.drainLabel}
      </text>
    </g>
  );
}

export function MosfetCircuitSchematic({ spec }: { spec: MosfetCircuitSpec }) {
  const modeTitle = MODE_TITLES[spec.mode];
  const modeW = Math.max(108, modeTitle.length * 7.2 + 22);
  const statusW = spec.statusText ? Math.max(90, spec.statusText.length * 7 + 22) : 0;

  return (
    <svg viewBox="0 0 560 220" role="img" aria-label={modeAriaLabel(spec)} className="lab-sch">
      <rect width="560" height="220" rx="18" fill={PAPER_HI} />
      <g stroke={RULE} strokeOpacity="0.45" fill="none" strokeWidth="0.9">
        <path d="M24 55 H536 M24 110 H536 M24 165 H536 M140 16 V204 M280 16 V204 M420 16 V204" />
      </g>

      {/* Mode badge top-left */}
      <rect x="18" y="12" width={modeW} height="22" rx="11" fill={PAPER} stroke={RULE} strokeWidth="1.2" />
      <text x={18 + modeW / 2} y="27" textAnchor="middle" fill={INK_3} fontSize="10.5" fontWeight="600" fontFamily={MONO}>
        {modeTitle}
      </text>

      {/* Optional status pill top-right */}
      {spec.statusText ? (
        <g>
          <rect
            x={542 - statusW}
            y="12"
            width={statusW}
            height="22"
            rx="11"
            fill={ACCENT_SOFT}
            stroke={ACCENT}
            strokeWidth="1.3"
          />
          <text
            x={542 - statusW / 2}
            y="27"
            textAnchor="middle"
            fill={ACCENT_INK}
            fontSize="10.5"
            fontWeight="600"
            fontFamily={MONO}
          >
            {spec.statusText}
          </text>
        </g>
      ) : null}

      {spec.mode === "nmos-bias" ? <NmosBiasView spec={spec} /> : null}
      {spec.mode === "lowside-switch" ? <LowsideSwitchView spec={spec} /> : null}
      {spec.mode === "cmos-inv" ? <CmosInvView spec={spec} /> : null}
      {spec.mode === "hbridge-boss" ? <HbridgeBossView spec={spec} /> : null}
    </svg>
  );
}
