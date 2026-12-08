export interface SmallSignalSpec {
  kind: "small-signal-pi";
  mode: "hybrid-pi" | "ce-stage" | "loading-model" | "two-stage";
  gmLabel: string;
  rInLabel: string;
  rOutLabel: string;
  loadLabel: string;
  statusText?: string;
  highlight?: "input" | "gm" | "output" | "load";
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
const OK_INK = "var(--ok-ink)";
const PWR = "var(--k-pwr)";
const SIG = "var(--k-sig)";
const GND = "var(--k-gnd)";
const MONO = "var(--mono)";

const MODE_TITLES: Record<SmallSignalSpec["mode"], string> = {
  "hybrid-pi": "HYBRID-π MODEL",
  "ce-stage": "CE / CS STAGE",
  "loading-model": "TWO-PORT LOADING",
  "two-stage": "TWO-STAGE CASCADE",
};

function modeAriaLabel(spec: SmallSignalSpec): string {
  const parts = [
    MODE_TITLES[spec.mode].toLowerCase(),
    `input ${spec.rInLabel}`,
    `transconductance ${spec.gmLabel}`,
    `output ${spec.rOutLabel}`,
    `load ${spec.loadLabel}`,
  ];
  if (spec.statusText) parts.push(spec.statusText);
  return `Small-signal schematic: ${parts.join(", ")}`;
}

function splitLabel(text: string, maxChars = 14): string[] {
  if (text.length <= maxChars) return [text];
  const parIdx = text.indexOf(" || ");
  if (parIdx > 0 && parIdx < text.length - 4) {
    return [text.slice(0, parIdx), `‖ ${text.slice(parIdx + 4)}`];
  }
  const commaIdx = text.indexOf(", ");
  if (commaIdx > 0 && commaIdx < text.length - 2) {
    return [text.slice(0, commaIdx), text.slice(commaIdx + 2)];
  }
  const midDotIdx = text.indexOf(" · ");
  if (midDotIdx > 0 && midDotIdx < text.length - 3) {
    return [text.slice(0, midDotIdx), text.slice(midDotIdx + 3)];
  }
  const slashIdx = text.indexOf(" / ");
  if (slashIdx > 0 && slashIdx < text.length - 3) {
    return [text.slice(0, slashIdx), text.slice(slashIdx + 3)];
  }
  const mid = Math.floor(text.length / 2);
  let split = text.lastIndexOf(" ", mid);
  if (split <= 0) split = text.indexOf(" ", mid);
  if (split > 0) return [text.slice(0, split), text.slice(split + 1)];
  return [text];
}

function StackedLabel({
  x,
  y,
  text,
  fill,
  anchor = "middle",
  fontSize = 11,
  bold = false,
  maxChars = 14,
}: {
  x: number;
  y: number;
  text: string;
  fill: string;
  anchor?: "start" | "middle" | "end";
  fontSize?: number;
  bold?: boolean;
  maxChars?: number;
}) {
  const lines = splitLabel(text, maxChars);
  if (lines.length === 1) {
    return (
      <text
        x={x}
        y={y}
        textAnchor={anchor}
        fill={fill}
        fontFamily={MONO}
        fontSize={fontSize}
        fontWeight={bold ? "600" : "500"}
      >
        {lines[0]}
      </text>
    );
  }
  return (
    <text
      x={x}
      y={y - 6}
      textAnchor={anchor}
      fill={fill}
      fontFamily={MONO}
      fontSize={Math.max(9.5, fontSize - 0.8)}
      fontWeight={bold ? "600" : "500"}
    >
      <tspan x={x} dy="0">
        {lines[0]}
      </tspan>
      <tspan x={x} dy="12.5">
        {lines[1]}
      </tspan>
    </text>
  );
}

function Ground({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`} stroke={GND} strokeWidth="1.8" strokeLinecap="round">
      <line x1="0" y1="0" x2="0" y2="7" />
      <line x1="-10" y1="7" x2="10" y2="7" />
      <line x1="-6" y1="12" x2="6" y2="12" />
      <line x1="-2" y1="17" x2="2" y2="17" />
    </g>
  );
}

function ZigV({
  x,
  y,
  h = 52,
  stroke = INK,
  active = false,
}: {
  x: number;
  y: number;
  h?: number;
  stroke?: string;
  active?: boolean;
}) {
  const lead = (h - 32) / 2;
  const col = active ? ACCENT : stroke;
  return (
    <path
      d={`M${x} ${y} v${lead} l6 4 -12 6 12 6 -12 6 12 6 -6 4 v${lead}`}
      fill="none"
      stroke={col}
      strokeWidth={active ? 2.3 : 1.8}
      strokeLinejoin="round"
      strokeLinecap="round"
    />
  );
}

function ZigH({
  x,
  y,
  w = 50,
  stroke = INK,
  active = false,
}: {
  x: number;
  y: number;
  w?: number;
  stroke?: string;
  active?: boolean;
}) {
  const lead = (w - 32) / 2;
  const col = active ? ACCENT : stroke;
  return (
    <path
      d={`M${x} ${y} h${lead} l4 -6 6 12 6 -12 6 12 6 -12 4 6 h${lead}`}
      fill="none"
      stroke={col}
      strokeWidth={active ? 2.3 : 1.8}
      strokeLinejoin="round"
      strokeLinecap="round"
    />
  );
}

function DependentCurrentSource({
  cx,
  cy,
  active,
}: {
  cx: number;
  cy: number;
  active: boolean;
}) {
  const col = active ? ACCENT : PWR;
  return (
    <g>
      <polygon
        points={`${cx},${cy - 22} ${cx + 18},${cy} ${cx},${cy + 22} ${cx - 18},${cy}`}
        fill={active ? ACCENT_SOFT : PAPER}
        stroke={col}
        strokeWidth={active ? 2.3 : 1.9}
        strokeLinejoin="round"
      />
      <line x1={cx} y1={cy - 10} x2={cx} y2={cy + 8} stroke={col} strokeWidth="1.9" strokeLinecap="round" />
      <polygon points={`${cx - 3.8},${cy + 6} ${cx + 3.8},${cy + 6} ${cx},${cy + 13}`} fill={col} />
    </g>
  );
}

function HybridPiView({ spec }: { spec: SmallSignalSpec }) {
  const hl = spec.highlight;
  const hiIn = hl === "input";
  const hiGm = hl === "gm";
  const hiOut = hl === "output";
  const hiLoad = hl === "load";
  const topY = 82;
  const botY = 184;
  const xIn = 112;
  const xGm = 248;
  const xOut = 366;
  const xLoad = 446;

  return (
    <g>
      {/* Common E/S ground bus */}
      <line x1="62" y1={botY} x2={xLoad} y2={botY} stroke={INK} strokeWidth="2" strokeLinecap="round" />
      <Ground x={248} y={botY} />

      {/* Input terminal & wire */}
      <circle cx="62" cy={topY} r="3.6" fill={hiIn ? ACCENT : SIG} />
      <text x="53" y={topY + 4} textAnchor="end" fill={hiIn ? ACCENT_INK : SIG} fontSize="11" fontWeight="600" fontFamily={MONO}>
        vin
      </text>
      <line x1="62" y1={topY} x2={xIn} y2={topY} stroke={hiIn ? ACCENT : SIG} strokeWidth={hiIn ? 2.3 : 1.9} />

      {/* Polarity markers */}
      <text x="90" y="108" textAnchor="end" fill={hiIn ? ACCENT_INK : SIG} fontSize="10.5" fontWeight="600" fontFamily={MONO}>
        +
      </text>
      <text x="90" y="136" textAnchor="end" fill={hiIn ? ACCENT_INK : SIG} fontSize="10.5" fontWeight="600" fontFamily={MONO}>
        vπ
      </text>
      <text x="90" y="166" textAnchor="end" fill={hiIn ? ACCENT_INK : SIG} fontSize="10.5" fontWeight="600" fontFamily={MONO}>
        −
      </text>

      {/* Input branch (r_pi / Rin) */}
      <circle cx={xIn} cy={topY} r="3.4" fill={hiIn ? ACCENT : SIG} />
      <line x1={xIn} y1={topY} x2={xIn} y2="106" stroke={hiIn ? ACCENT : SIG} strokeWidth={hiIn ? 2.2 : 1.8} />
      <ZigV x={xIn} y={106} h={52} stroke={SIG} active={hiIn} />
      <line x1={xIn} y1="158" x2={xIn} y2={botY} stroke={hiIn ? ACCENT : SIG} strokeWidth={hiIn ? 2.2 : 1.8} />
      <StackedLabel
        x={xIn + 15}
        y={136}
        text={spec.rInLabel}
        fill={hiIn ? ACCENT_INK : SIG}
        anchor="start"
        fontSize={11}
        bold={hiIn}
        maxChars={13}
      />

      {/* Dependent current source gm * v_pi */}
      <line x1={xGm} y1={topY} x2={xGm} y2="111" stroke={hiGm ? ACCENT : PWR} strokeWidth={hiGm ? 2.2 : 1.9} />
      <DependentCurrentSource cx={xGm} cy={133} active={hiGm} />
      <line x1={xGm} y1="155" x2={xGm} y2={botY} stroke={hiGm ? ACCENT : PWR} strokeWidth={hiGm ? 2.2 : 1.9} />
      <StackedLabel
        x={xGm}
        y={68}
        text={spec.gmLabel}
        fill={hiGm ? ACCENT_INK : PWR}
        anchor="middle"
        fontSize={11}
        bold
        maxChars={18}
      />

      {/* Top collector/drain rail */}
      <line x1={xGm} y1={topY} x2="504" y2={topY} stroke={INK} strokeWidth="2" />
      <circle cx={xGm} cy={topY} r="3.4" fill={hiGm ? ACCENT : PWR} />

      {/* Output resistance ro */}
      <circle cx={xOut} cy={topY} r="3.4" fill={hiOut ? ACCENT : INK} />
      <line x1={xOut} y1={topY} x2={xOut} y2="106" stroke={hiOut ? ACCENT : INK} strokeWidth={hiOut ? 2.2 : 1.8} />
      <ZigV x={xOut} y={106} h={52} stroke={INK} active={hiOut} />
      <line x1={xOut} y1="158" x2={xOut} y2={botY} stroke={hiOut ? ACCENT : INK} strokeWidth={hiOut ? 2.2 : 1.8} />
      <StackedLabel
        x={xOut - 15}
        y={136}
        text={spec.rOutLabel}
        fill={hiOut ? ACCENT_INK : INK}
        anchor="end"
        fontSize={10.5}
        bold={hiOut}
        maxChars={11}
      />

      {/* Load resistance RL */}
      <circle cx={xLoad} cy={topY} r="3.4" fill={hiLoad ? ACCENT : OK_INK} />
      <line x1={xLoad} y1={topY} x2={xLoad} y2="106" stroke={hiLoad ? ACCENT : OK_INK} strokeWidth={hiLoad ? 2.2 : 1.8} />
      <ZigV x={xLoad} y={106} h={52} stroke={OK_INK} active={hiLoad} />
      <line x1={xLoad} y1="158" x2={xLoad} y2={botY} stroke={hiLoad ? ACCENT : OK_INK} strokeWidth={hiLoad ? 2.2 : 1.8} />
      <StackedLabel
        x={xLoad + 14}
        y={136}
        text={spec.loadLabel}
        fill={hiLoad ? ACCENT_INK : OK_INK}
        anchor="start"
        fontSize={10.5}
        bold={hiLoad}
        maxChars={11}
      />

      {/* vout terminal */}
      <circle cx="504" cy={topY} r="3.8" fill={hiLoad || hiOut ? ACCENT : ACCENT_INK} />
      <text x="513" y={topY + 4} textAnchor="start" fill={ACCENT_INK} fontSize="11" fontWeight="600" fontFamily={MONO}>
        vout
      </text>
    </g>
  );
}

function CeStageView({ spec }: { spec: SmallSignalSpec }) {
  const hl = spec.highlight;
  const hiIn = hl === "input";
  const hiGm = hl === "gm";
  const hiOut = hl === "output";
  const hiLoad = hl === "load";
  const topY = 82;
  const botY = 184;
  const xSrc = 56;
  const xIn = 114;
  const xGm = 248;
  const xOut = 366;
  const xLoad = 446;

  return (
    <g>
      {/* Common ground bus */}
      <line x1={xSrc} y1={botY} x2={xLoad} y2={botY} stroke={INK} strokeWidth="2" strokeLinecap="round" />
      <Ground x={248} y={botY} />

      {/* AC source vin */}
      <circle cx={xSrc} cy="133" r="13" fill={PAPER} stroke={hiIn ? ACCENT : SIG} strokeWidth="1.9" />
      <path d={`M${xSrc - 7} 133 Q${xSrc - 3.5} 127 ${xSrc} 133 T${xSrc + 7} 133`} fill="none" stroke={hiIn ? ACCENT : SIG} strokeWidth="1.6" strokeLinecap="round" />
      <text x={xSrc - 18} y="137" textAnchor="end" fill={hiIn ? ACCENT_INK : SIG} fontSize="10.5" fontWeight="600" fontFamily={MONO}>
        vin
      </text>
      <line x1={xSrc} y1="120" x2={xSrc} y2={topY} stroke={hiIn ? ACCENT : SIG} strokeWidth="1.8" />
      <line x1={xSrc} y1="146" x2={xSrc} y2={botY} stroke={INK} strokeWidth="1.8" />
      <line x1={xSrc} y1={topY} x2={xIn} y2={topY} stroke={hiIn ? ACCENT : SIG} strokeWidth={hiIn ? 2.3 : 1.9} />

      {/* Input resistance (r_pi / Rin) */}
      <circle cx={xIn} cy={topY} r="3.4" fill={hiIn ? ACCENT : SIG} />
      <line x1={xIn} y1={topY} x2={xIn} y2="106" stroke={hiIn ? ACCENT : SIG} strokeWidth={hiIn ? 2.2 : 1.8} />
      <ZigV x={xIn} y={106} h={52} stroke={SIG} active={hiIn} />
      <line x1={xIn} y1="158" x2={xIn} y2={botY} stroke={hiIn ? ACCENT : SIG} strokeWidth={hiIn ? 2.2 : 1.8} />
      <StackedLabel
        x={xIn + 15}
        y={136}
        text={spec.rInLabel}
        fill={hiIn ? ACCENT_INK : SIG}
        anchor="start"
        fontSize={11}
        bold={hiIn}
        maxChars={13}
      />

      {/* Controlled current source gm*vin */}
      <line x1={xGm} y1={topY} x2={xGm} y2="111" stroke={hiGm ? ACCENT : PWR} strokeWidth={hiGm ? 2.2 : 1.9} />
      <DependentCurrentSource cx={xGm} cy={133} active={hiGm} />
      <line x1={xGm} y1="155" x2={xGm} y2={botY} stroke={hiGm ? ACCENT : PWR} strokeWidth={hiGm ? 2.2 : 1.9} />
      <StackedLabel
        x={xGm - 12}
        y={68}
        text={spec.gmLabel}
        fill={hiGm ? ACCENT_INK : PWR}
        anchor="middle"
        fontSize={11}
        bold
        maxChars={18}
      />

      {/* Output rail + pull arrow indicating 180-deg inversion */}
      <line x1={xGm} y1={topY} x2="504" y2={topY} stroke={INK} strokeWidth="2" />
      <circle cx={xGm} cy={topY} r="3.4" fill={hiGm ? ACCENT : PWR} />
      <line x1="336" y1={topY - 10} x2="314" y2={topY - 10} stroke={ACCENT} strokeWidth="1.7" strokeLinecap="round" />
      <polygon points="316,68.5 308,72 316,75.5" fill={ACCENT} />
      <text x="342" y={topY - 7} textAnchor="start" fill={ACCENT_INK} fontSize="9.5" fontWeight="600" fontFamily={MONO}>
        −ic
      </text>

      {/* Output branch RC || ro */}
      <circle cx={xOut} cy={topY} r="3.4" fill={hiOut ? ACCENT : INK} />
      <line x1={xOut} y1={topY} x2={xOut} y2="106" stroke={hiOut ? ACCENT : INK} strokeWidth={hiOut ? 2.2 : 1.8} />
      <ZigV x={xOut} y={106} h={52} stroke={INK} active={hiOut} />
      <line x1={xOut} y1="158" x2={xOut} y2={botY} stroke={hiOut ? ACCENT : INK} strokeWidth={hiOut ? 2.2 : 1.8} />
      <StackedLabel
        x={xOut - 15}
        y={136}
        text={spec.rOutLabel}
        fill={hiOut ? ACCENT_INK : INK}
        anchor="end"
        fontSize={10.5}
        bold={hiOut}
        maxChars={11}
      />

      {/* Load branch RL */}
      <circle cx={xLoad} cy={topY} r="3.4" fill={hiLoad ? ACCENT : OK_INK} />
      <line x1={xLoad} y1={topY} x2={xLoad} y2="106" stroke={hiLoad ? ACCENT : OK_INK} strokeWidth={hiLoad ? 2.2 : 1.8} />
      <ZigV x={xLoad} y={106} h={52} stroke={OK_INK} active={hiLoad} />
      <line x1={xLoad} y1="158" x2={xLoad} y2={botY} stroke={hiLoad ? ACCENT : OK_INK} strokeWidth={hiLoad ? 2.2 : 1.8} />
      <StackedLabel
        x={xLoad + 14}
        y={136}
        text={spec.loadLabel}
        fill={hiLoad ? ACCENT_INK : OK_INK}
        anchor="start"
        fontSize={10.5}
        bold={hiLoad}
        maxChars={11}
      />

      {/* Inverted output indicator & vout terminal */}
      <circle cx="504" cy={topY} r="3.8" fill={hiLoad || hiOut ? ACCENT : ACCENT_INK} />
      <text x="513" y={topY + 4} textAnchor="start" fill={ACCENT_INK} fontSize="11" fontWeight="600" fontFamily={MONO}>
        vout
      </text>
      <path d="M510 100 Q516 110 522 100 T534 100" fill="none" stroke={ACCENT} strokeWidth="1.8" strokeLinecap="round" />
      <text x="522" y="116" textAnchor="middle" fill={INK_3} fontSize="9" fontFamily={MONO}>
        180°
      </text>
    </g>
  );
}

function LoadingModelView({ spec }: { spec: SmallSignalSpec }) {
  const hl = spec.highlight;
  const hiIn = hl === "input";
  const hiGm = hl === "gm";
  const hiOut = hl === "output";
  const hiLoad = hl === "load";
  const topY = 104;
  const botY = 180;

  return (
    <g>
      {/* Common ground bus */}
      <line x1="56" y1={botY} x2="452" y2={botY} stroke={INK} strokeWidth="2" strokeLinecap="round" />
      <Ground x={278} y={botY} />

      {/* Signal source vsig + Rsig divider */}
      <circle cx="56" cy="142" r="13" fill={PAPER} stroke={PWR} strokeWidth="1.9" />
      <path d="M49 142 Q52.5 136 56 142 T63 142" fill="none" stroke={PWR} strokeWidth="1.6" strokeLinecap="round" />
      <text x="38" y="146" textAnchor="end" fill={PWR} fontSize="10.5" fontWeight="600" fontFamily={MONO}>
        vsig
      </text>
      <line x1="56" y1="129" x2="56" y2={topY} stroke={PWR} strokeWidth="1.8" />
      <line x1="56" y1="155" x2="56" y2={botY} stroke={INK} strokeWidth="1.8" />
      <line x1="56" y1={topY} x2="78" y2={topY} stroke={hiIn ? ACCENT : PWR} strokeWidth="1.8" />
      <ZigH x={78} y={topY} w={50} stroke={PWR} active={hiIn} />
      <line x1="128" y1={topY} x2="152" y2={topY} stroke={hiIn ? ACCENT : SIG} strokeWidth="1.9" />
      <text x="103" y={topY - 13} textAnchor="middle" fill={hiIn ? ACCENT_INK : PWR} fontSize="10.5" fontWeight="600" fontFamily={MONO}>
        Rsig
      </text>

      {/* Two-port amplifier enclosure */}
      <rect
        x="152"
        y="46"
        width="254"
        height="127"
        rx="12"
        fill={PAPER}
        stroke={ACCENT}
        strokeWidth="1.5"
        strokeDasharray="5 3"
      />
      <text x="279" y="61" textAnchor="middle" fill={INK_3} fontSize="9.5" fontWeight="600" fontFamily={MONO}>
        TWO-PORT AMPLIFIER
      </text>

      {/* Input port vin & Rin */}
      <circle cx="152" cy={topY} r="3.8" fill={hiIn ? ACCENT : SIG} />
      <text x="145" y={topY - 12} textAnchor="end" fill={hiIn ? ACCENT_INK : SIG} fontSize="10" fontWeight="600" fontFamily={MONO}>
        vin
      </text>
      <line x1="152" y1={topY} x2="184" y2={topY} stroke={hiIn ? ACCENT : SIG} strokeWidth={hiIn ? 2.2 : 1.9} />
      <line x1="184" y1={topY} x2="184" y2="116" stroke={hiIn ? ACCENT : SIG} strokeWidth={hiIn ? 2.2 : 1.8} />
      <ZigV x={184} y={116} h={48} stroke={SIG} active={hiIn} />
      <line x1="184" y1="164" x2="184" y2={botY} stroke={hiIn ? ACCENT : SIG} strokeWidth={hiIn ? 2.2 : 1.8} />
      <StackedLabel
        x={198}
        y={142}
        text={spec.rInLabel}
        fill={hiIn ? ACCENT_INK : SIG}
        anchor="start"
        fontSize={10.5}
        bold={hiIn}
        maxChars={10}
      />

      {/* Dependent source (gm / Av0) */}
      <line x1="302" y1={botY} x2="302" y2="160" stroke={hiGm ? ACCENT : PWR} strokeWidth="1.9" />
      <polygon
        points="302,126 318,143 302,160 286,143"
        fill={hiGm ? ACCENT_SOFT : PAPER_HI}
        stroke={hiGm ? ACCENT : PWR}
        strokeWidth={hiGm ? 2.3 : 1.9}
        strokeLinejoin="round"
      />
      <text x="302" y="140" textAnchor="middle" fill={hiGm ? ACCENT_INK : PWR} fontSize="9.5" fontWeight="600" fontFamily={MONO}>
        +
      </text>
      <text x="302" y="151" textAnchor="middle" fill={hiGm ? ACCENT_INK : PWR} fontSize="9.5" fontWeight="600" fontFamily={MONO}>
        −
      </text>
      <line x1="302" y1="126" x2="302" y2={topY} stroke={hiGm ? ACCENT : PWR} strokeWidth="1.9" />
      <StackedLabel
        x={302}
        y={84}
        text={spec.gmLabel}
        fill={hiGm ? ACCENT_INK : PWR}
        anchor="middle"
        fontSize={10.5}
        bold
        maxChars={17}
      />

      {/* Series output resistance Rout */}
      <line x1="302" y1={topY} x2="330" y2={topY} stroke={hiOut ? ACCENT : INK} strokeWidth="1.9" />
      <ZigH x={330} y={topY} w={50} stroke={INK} active={hiOut} />
      <line x1="380" y1={topY} x2="406" y2={topY} stroke={hiOut ? ACCENT : INK} strokeWidth="1.9" />
      <StackedLabel
        x={355}
        y={130}
        text={spec.rOutLabel}
        fill={hiOut ? ACCENT_INK : INK}
        anchor="middle"
        fontSize={10.5}
        bold={hiOut}
        maxChars={11}
      />

      {/* Output port & load resistor RL */}
      <circle cx="406" cy={topY} r="3.8" fill={hiOut || hiLoad ? ACCENT : ACCENT_INK} />
      <line x1="406" y1={topY} x2="498" y2={topY} stroke={INK} strokeWidth="1.9" />
      <circle cx="452" cy={topY} r="3.4" fill={hiLoad ? ACCENT : OK_INK} />
      <line x1="452" y1={topY} x2="452" y2="116" stroke={hiLoad ? ACCENT : OK_INK} strokeWidth={hiLoad ? 2.2 : 1.8} />
      <ZigV x={452} y={116} h={48} stroke={OK_INK} active={hiLoad} />
      <line x1="452" y1="164" x2="452" y2={botY} stroke={hiLoad ? ACCENT : OK_INK} strokeWidth={hiLoad ? 2.2 : 1.8} />
      <StackedLabel
        x={468}
        y={142}
        text={spec.loadLabel}
        fill={hiLoad ? ACCENT_INK : OK_INK}
        anchor="start"
        fontSize={10.5}
        bold={hiLoad}
        maxChars={11}
      />

      <circle cx="498" cy={topY} r="3.8" fill={ACCENT} />
      <text x="507" y={topY + 4} textAnchor="start" fill={ACCENT_INK} fontSize="11" fontWeight="600" fontFamily={MONO}>
        vout
      </text>
    </g>
  );
}

function TwoStageView({ spec }: { spec: SmallSignalSpec }) {
  const hl = spec.highlight;
  const hiIn = hl === "input";
  const hiGm = hl === "gm";
  const hiOut = hl === "output";
  const hiLoad = hl === "load";
  const topY = 108;
  const botY = 176;

  return (
    <g>
      {/* Common ground bus */}
      <line x1="46" y1={botY} x2="456" y2={botY} stroke={INK} strokeWidth="1.9" strokeLinecap="round" />
      <Ground x={262} y={botY} />

      {/* Input source vsig + Rsig */}
      <circle cx="46" cy="142" r="11" fill={PAPER} stroke={PWR} strokeWidth="1.8" />
      <path d="M40 142 Q43 137 46 142 T52 142" fill="none" stroke={PWR} strokeWidth="1.5" strokeLinecap="round" />
      <text x="31" y="146" textAnchor="end" fill={PWR} fontSize="10" fontWeight="600" fontFamily={MONO}>
        vsig
      </text>
      <line x1="46" y1="131" x2="46" y2={topY} stroke={PWR} strokeWidth="1.7" />
      <line x1="46" y1="153" x2="46" y2={botY} stroke={INK} strokeWidth="1.7" />
      <line x1="46" y1={topY} x2="64" y2={topY} stroke={hiIn ? ACCENT : PWR} strokeWidth="1.8" />
      <ZigH x={64} y={topY} w={44} stroke={PWR} active={hiIn} />
      <line x1="108" y1={topY} x2="124" y2={topY} stroke={hiIn ? ACCENT : SIG} strokeWidth="1.9" />
      <text x="86" y={topY - 12} textAnchor="middle" fill={hiIn ? ACCENT_INK : PWR} fontSize="10" fontWeight="600" fontFamily={MONO}>
        Rsig
      </text>
      <circle cx="116" cy={topY} r="3.2" fill={hiIn ? ACCENT : SIG} />

      {/* Stage 1 block */}
      <rect
        x="124"
        y="64"
        width="126"
        height="94"
        rx="10"
        fill={hiIn || hiGm ? ACCENT_SOFT : PAPER}
        stroke={hiIn || hiGm ? ACCENT : SIG}
        strokeWidth={hiIn || hiGm ? 2 : 1.5}
      />
      <text x="187" y="81" textAnchor="middle" fill={hiIn || hiGm ? ACCENT_INK : SIG} fontSize="10" fontWeight="600" fontFamily={MONO}>
        STAGE 1
      </text>
      <line x1="136" y1="88" x2="238" y2="88" stroke={RULE} strokeWidth="1" />
      <StackedLabel
        x={187}
        y={109}
        text={spec.rInLabel}
        fill={hiIn ? ACCENT_INK : INK}
        anchor="middle"
        fontSize={10.5}
        bold={hiIn}
        maxChars={16}
      />
      <StackedLabel
        x={187}
        y={137}
        text={spec.gmLabel}
        fill={hiGm ? ACCENT_INK : INK_2}
        anchor="middle"
        fontSize={10.5}
        bold={hiGm}
        maxChars={16}
      />
      <line x1="187" y1="158" x2="187" y2={botY} stroke={INK} strokeWidth="1.7" />

      {/* Interstage coupling */}
      <line x1="250" y1={topY} x2="286" y2={topY} stroke={ACCENT} strokeWidth="2.1" />
      <circle cx="268" cy={topY} r="3.4" fill={ACCENT} />
      <text x="268" y={topY - 10} textAnchor="middle" fill={ACCENT_INK} fontSize="9.5" fontWeight="600" fontFamily={MONO}>
        v1
      </text>

      {/* Stage 2 block */}
      <rect
        x="286"
        y="64"
        width="126"
        height="94"
        rx="10"
        fill={hiOut ? ACCENT_SOFT : PAPER}
        stroke={hiOut ? ACCENT : ACCENT_INK}
        strokeWidth={hiOut ? 2 : 1.5}
      />
      <text x="349" y="81" textAnchor="middle" fill={ACCENT_INK} fontSize="10" fontWeight="600" fontFamily={MONO}>
        STAGE 2
      </text>
      <line x1="298" y1="88" x2="400" y2="88" stroke={RULE} strokeWidth="1" />
      <StackedLabel
        x={349}
        y={114}
        text={spec.rOutLabel}
        fill={hiOut ? ACCENT_INK : INK}
        anchor="middle"
        fontSize={10.5}
        bold={hiOut}
        maxChars={16}
      />
      <text x="349" y="143" textAnchor="middle" fill={INK_3} fontSize="9" fontFamily={MONO}>
        Rout1 → Rin2
      </text>
      <line x1="349" y1="158" x2="349" y2={botY} stroke={INK} strokeWidth="1.7" />

      {/* Output load RL */}
      <line x1="412" y1={topY} x2="500" y2={topY} stroke={INK} strokeWidth="1.9" />
      <circle cx="456" cy={topY} r="3.4" fill={hiLoad ? ACCENT : OK_INK} />
      <line x1="456" y1={topY} x2="456" y2="118" stroke={hiLoad ? ACCENT : OK_INK} strokeWidth={hiLoad ? 2.2 : 1.8} />
      <ZigV x={456} y={118} h={46} stroke={OK_INK} active={hiLoad} />
      <line x1="456" y1="164" x2="456" y2={botY} stroke={hiLoad ? ACCENT : OK_INK} strokeWidth={hiLoad ? 2.2 : 1.8} />
      <StackedLabel
        x={472}
        y={144}
        text={spec.loadLabel}
        fill={hiLoad ? ACCENT_INK : OK_INK}
        anchor="start"
        fontSize={10.5}
        bold={hiLoad}
        maxChars={11}
      />

      <circle cx="500" cy={topY} r="3.8" fill={ACCENT} />
      <text x="509" y={topY + 4} textAnchor="start" fill={ACCENT_INK} fontSize="11" fontWeight="600" fontFamily={MONO}>
        vout
      </text>

      {/* Bottom 3-divider reminder */}
      <text x="280" y="209" textAnchor="middle" fill={INK_3} fontSize="9.5" fontFamily={MONO}>
        dividers: Rsig|Rin1 · Rout1|Rin2 · Rout2|RL
      </text>
    </g>
  );
}

export function SmallSignalSchematic({ spec }: { spec: SmallSignalSpec }) {
  const modeTitle = MODE_TITLES[spec.mode];
  const modeW = Math.max(108, modeTitle.length * 7.2 + 22);
  const statusLen = spec.statusText ? spec.statusText.length : 0;
  const statusFont = statusLen > 34 ? 9.5 : 10.5;
  const statusW = spec.statusText ? Math.min(365, Math.max(90, statusLen * (statusFont * 0.66) + 20)) : 0;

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
            y="26.5"
            textAnchor="middle"
            fill={ACCENT_INK}
            fontSize={statusFont}
            fontWeight="600"
            fontFamily={MONO}
          >
            {spec.statusText}
          </text>
        </g>
      ) : null}

      {spec.mode === "hybrid-pi" ? <HybridPiView spec={spec} /> : null}
      {spec.mode === "ce-stage" ? <CeStageView spec={spec} /> : null}
      {spec.mode === "loading-model" ? <LoadingModelView spec={spec} /> : null}
      {spec.mode === "two-stage" ? <TwoStageView spec={spec} /> : null}
    </svg>
  );
}
