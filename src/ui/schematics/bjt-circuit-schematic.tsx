export interface BjtCircuitSpec {
  kind: "bjt-circuit";
  mode: "common-emitter" | "switch-load" | "divider-bias" | "driver-boss";
  vccLabel: string;
  biasLabel: string;
  rcLabel: string;
  reLabel?: string;
  statusText?: string;
  highlight?: "base" | "collector" | "emitter" | "load";
}

const INK = "var(--ink)";
const INK_3 = "var(--ink-3)";
const PAPER = "var(--paper)";
const PAPER_HI = "var(--paper-hi)";
const RULE = "var(--rule)";
const GRID = "var(--grid-line)";
const ACCENT = "var(--accent)";
const ACCENT_INK = "var(--accent-ink)";
const ACCENT_SOFT = "var(--accent-soft)";
const PWR = "var(--k-pwr)";
const SIG = "var(--k-sig)";
const ANA = "var(--k-ana)";
const OK_INK = "var(--ok-ink)";
const GND = "var(--k-gnd)";
const MONO = "var(--mono)";

const MODE_TITLES: Record<BjtCircuitSpec["mode"], string> = {
  "common-emitter": "COMMON-EMITTER",
  "switch-load": "NPN SWITCH",
  "divider-bias": "DIVIDER BIAS",
  "driver-boss": "2-STAGE DRIVER",
};

function splitLabel(text: string, maxChars = 20): string[] {
  if (text.length <= maxChars) return [text];
  const commaIdx = text.indexOf(", ");
  if (commaIdx > 0 && commaIdx < text.length - 2) {
    return [text.slice(0, commaIdx), text.slice(commaIdx + 2)];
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
  maxChars = 22,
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
      y={y - 12}
      textAnchor={anchor}
      fill={fill}
      fontFamily={MONO}
      fontSize={Math.max(9.5, fontSize - 0.5)}
      fontWeight={bold ? "600" : "500"}
    >
      <tspan x={x} dy="0">
        {lines[0]}
      </tspan>
      <tspan x={x} dy="13">
        {lines[1]}
      </tspan>
    </text>
  );
}

function ZigH({
  x,
  y,
  w = 56,
  accent = false,
}: {
  x: number;
  y: number;
  w?: number;
  accent?: boolean;
}) {
  const lead = (w - 36) / 2;
  const stroke = accent ? ACCENT : INK;
  return (
    <path
      d={`M${x} ${y} h${lead} l4 -7 7 14 7 -14 7 14 7 -14 4 7 h${lead}`}
      fill="none"
      stroke={stroke}
      strokeWidth={accent ? 2.3 : 1.9}
      strokeLinejoin="round"
      strokeLinecap="round"
    />
  );
}

function ZigV({
  x,
  y,
  h = 44,
  stroke = INK,
  accent = false,
}: {
  x: number;
  y: number;
  h?: number;
  stroke?: string;
  accent?: boolean;
}) {
  const lead = (h - 32) / 2;
  return (
    <path
      d={`M${x} ${y} v${lead} l6 3.2 -12 6.4 12 6.4 -12 6.4 12 6.4 -6 3.2 v${lead}`}
      fill="none"
      stroke={accent ? ACCENT : stroke}
      strokeWidth={accent ? 2.3 : 1.9}
      strokeLinejoin="round"
      strokeLinecap="round"
    />
  );
}

function Ground({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`} stroke={GND} strokeWidth="1.9" strokeLinecap="round">
      <line x1="-10" y1="0" x2="10" y2="0" />
      <line x1="-6" y1="5" x2="6" y2="5" />
      <line x1="-2" y1="10" x2="2" y2="10" />
    </g>
  );
}

function NpnSymbol({
  cx,
  cy,
  r = 18,
  baseHighlight = false,
  collectorHighlight = false,
  emitterHighlight = false,
}: {
  cx: number;
  cy: number;
  r?: number;
  baseHighlight?: boolean;
  collectorHighlight?: boolean;
  emitterHighlight?: boolean;
}) {
  const bx = cx - Math.round(r * 0.45);
  const legX = cx + Math.round(r * 0.45);
  const topY = cy - r;
  const botY = cy + r;
  const colKneeY = cy - Math.round(r * 0.68);
  const emitKneeY = cy + Math.round(r * 0.68);
  const sy0 = cy + Math.round(r * 0.25);
  const dx = legX - bx;
  const dy = emitKneeY - sy0;
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len;
  const uy = dy / len;
  const tipX = legX - ux * 1;
  const tipY = emitKneeY - uy * 1;
  const backX = tipX - ux * 7.5;
  const backY = tipY - uy * 7.5;
  const px = -uy * 3.6;
  const py = ux * 3.6;

  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill={PAPER} stroke={INK} strokeWidth="1.7" />
      <line
        x1={bx}
        y1={cy - Math.round(r * 0.56)}
        x2={bx}
        y2={cy + Math.round(r * 0.56)}
        stroke={baseHighlight ? ACCENT : INK}
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      <path
        d={`M${bx} ${cy - Math.round(r * 0.25)} L${legX} ${colKneeY} V${topY}`}
        fill="none"
        stroke={collectorHighlight ? ACCENT : INK}
        strokeWidth={collectorHighlight ? 2.2 : 1.9}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d={`M${bx} ${sy0} L${legX} ${emitKneeY} V${botY}`}
        fill="none"
        stroke={emitterHighlight ? ACCENT : INK}
        strokeWidth={emitterHighlight ? 2.2 : 1.9}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <polygon
        points={`${tipX.toFixed(1)},${tipY.toFixed(1)} ${(backX + px).toFixed(1)},${(backY + py).toFixed(1)} ${(backX - px).toFixed(1)},${(backY - py).toFixed(1)}`}
        fill={emitterHighlight ? ACCENT : INK}
      />
    </g>
  );
}

function CommonEmitterView({ spec }: { spec: BjtCircuitSpec }) {
  const hiBase = spec.highlight === "base";
  const hiCol = spec.highlight === "collector" || spec.highlight === "load";
  const hiEmit = spec.highlight === "emitter";
  const qx = 280;
  const qy = 136;
  const r = 19;
  const legX = qx + Math.round(r * 0.45); // 289
  const bx = qx - Math.round(r * 0.45); // 271

  return (
    <g>
      {/* +VCC rail */}
      <line x1="230" y1="48" x2="354" y2="48" stroke={PWR} strokeWidth="2" strokeLinecap="round" />
      <circle cx={legX} cy="48" r="3.6" fill={PWR} />
      <text x="364" y="52" textAnchor="start" fill={PWR} fontFamily={MONO} fontSize="11" fontWeight="600">
        {spec.vccLabel}
      </text>

      {/* Collector RC */}
      <line x1={legX} y1="48" x2={legX} y2="54" stroke={hiCol ? ACCENT : INK} strokeWidth="1.9" />
      <ZigV x={legX} y={54} h={44} accent={hiCol} />
      <line x1={legX} y1="98" x2={legX} y2={qy - r} stroke={hiCol ? ACCENT : INK} strokeWidth={hiCol ? 2.2 : 1.9} />
      <StackedLabel
        x={legX + 18}
        y={79}
        text={spec.rcLabel}
        fill={hiCol ? ACCENT_INK : INK}
        anchor="start"
        fontSize={11}
        bold={hiCol}
      />

      {/* Output Vout tap */}
      <circle cx={legX} cy="108" r="3.6" fill={hiCol ? ACCENT : INK} />
      <line x1={legX} y1="108" x2="366" y2="108" stroke={hiCol ? ACCENT : INK} strokeWidth="1.8" />
      <circle cx="366" cy="108" r="3.6" fill={PAPER_HI} stroke={ACCENT} strokeWidth="2" />
      <text x="376" y="112" textAnchor="start" fill={ACCENT_INK} fontFamily={MONO} fontSize="11" fontWeight="600">
        Vout
      </text>

      {/* Base input loop */}
      <circle cx="88" cy={qy} r="4" fill={hiBase ? ACCENT : SIG} />
      <line x1="88" y1={qy} x2="128" y2={qy} stroke={hiBase ? ACCENT : INK} strokeWidth={hiBase ? 2.2 : 1.9} />
      <ZigH x={128} y={qy} w={56} accent={hiBase} />
      <line x1="184" y1={qy} x2={bx} y2={qy} stroke={hiBase ? ACCENT : INK} strokeWidth={hiBase ? 2.2 : 1.9} />
      <path
        d={`M204 ${qy - 12} H236 M230 ${qy - 15.5} L237 ${qy - 12} L230 ${qy - 8.5}`}
        fill="none"
        stroke={SIG}
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <text x="220" y={qy - 19} textAnchor="middle" fill={SIG} fontFamily={MONO} fontSize="10" fontWeight="600">
        IB
      </text>
      <StackedLabel
        x={156}
        y={104}
        text={spec.biasLabel}
        fill={hiBase ? ACCENT_INK : INK}
        anchor="middle"
        fontSize={11}
        bold={hiBase}
        maxChars={20}
      />

      {/* NPN Q1 */}
      <NpnSymbol cx={qx} cy={qy} r={r} baseHighlight={hiBase} collectorHighlight={hiCol} emitterHighlight={hiEmit} />
      <text x={qx - 26} y={qy + 26} textAnchor="end" fill={INK_3} fontFamily={MONO} fontSize="10" fontWeight="600">
        Q1
      </text>

      {/* Emitter branch */}
      {spec.reLabel ? (
        <g>
          <line x1={legX} y1={qy + r} x2={legX} y2="158" stroke={hiEmit ? ACCENT : ANA} strokeWidth="1.9" />
          <ZigV x={legX} y={158} h={38} stroke={ANA} accent={hiEmit} />
          <line x1={legX} y1="196" x2={legX} y2="200" stroke={hiEmit ? ACCENT : INK} strokeWidth="1.9" />
          <StackedLabel
            x={legX + 18}
            y={181}
            text={spec.reLabel}
            fill={hiEmit ? ACCENT_INK : OK_INK}
            anchor="start"
            fontSize={11}
            bold={hiEmit}
          />
          <Ground x={legX} y={200} />
        </g>
      ) : (
        <g>
          <line x1={legX} y1={qy + r} x2={legX} y2="198" stroke={hiEmit ? ACCENT : INK} strokeWidth={hiEmit ? 2.2 : 1.9} />
          <Ground x={legX} y={198} />
        </g>
      )}
    </g>
  );
}

function SwitchLoadView({ spec }: { spec: BjtCircuitSpec }) {
  const hiBase = spec.highlight === "base";
  const hiCol = spec.highlight === "collector" || spec.highlight === "load";
  const hiEmit = spec.highlight === "emitter";
  const qx = 290;
  const qy = 138;
  const r = 19;
  const legX = qx + Math.round(r * 0.45); // 299
  const bx = qx - Math.round(r * 0.45); // 281

  return (
    <g>
      {/* +VCC rail */}
      <line x1="242" y1="46" x2="364" y2="46" stroke={PWR} strokeWidth="2" strokeLinecap="round" />
      <circle cx={legX} cy="46" r="3.6" fill={PWR} />
      <text x="374" y="50" textAnchor="start" fill={PWR} fontFamily={MONO} fontSize="11" fontWeight="600">
        {spec.vccLabel}
      </text>

      {/* Collector load (resistor + LED indicator) */}
      <line x1={legX} y1="46" x2={legX} y2="52" stroke={hiCol ? ACCENT : INK} strokeWidth="1.9" />
      <ZigV x={legX} y={52} h={36} accent={hiCol} />
      <line x1={legX} y1="88" x2={legX} y2="94" stroke={hiCol ? ACCENT : INK} strokeWidth="1.9" />
      <polygon
        points={`${legX - 8},94 ${legX + 8},94 ${legX},106`}
        fill={hiCol ? ACCENT_SOFT : PAPER}
        stroke={hiCol ? ACCENT : INK}
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <line x1={legX - 8} y1="106" x2={legX + 8} y2="106" stroke={hiCol ? ACCENT : INK} strokeWidth="2" strokeLinecap="round" />
      <path d={`M${legX + 12} 98 L${legX + 19} 92 M${legX + 14} 103 L${legX + 21} 97`} fill="none" stroke={ACCENT} strokeWidth="1.4" strokeLinecap="round" />
      <line x1={legX} y1="106" x2={legX} y2={qy - r} stroke={hiCol ? ACCENT : INK} strokeWidth={hiCol ? 2.2 : 1.9} />
      <StackedLabel
        x={legX + 28}
        y={79}
        text={spec.rcLabel}
        fill={hiCol ? ACCENT_INK : INK}
        anchor="start"
        fontSize={11}
        bold={hiCol}
      />

      {/* MCU Logic input block */}
      <rect x="44" y="122" width="56" height="32" rx="7" fill={PAPER} stroke={hiBase ? ACCENT : SIG} strokeWidth="1.7" />
      <text x="72" y="142" textAnchor="middle" fill={hiBase ? ACCENT_INK : SIG} fontFamily={MONO} fontSize="10.5" fontWeight="600">
        LOGIC
      </text>
      <line x1="100" y1={qy} x2="134" y2={qy} stroke={hiBase ? ACCENT : INK} strokeWidth={hiBase ? 2.2 : 1.9} />
      <ZigH x={134} y={qy} w={56} accent={hiBase} />
      <line x1="190" y1={qy} x2={bx} y2={qy} stroke={hiBase ? ACCENT : INK} strokeWidth={hiBase ? 2.2 : 1.9} />
      <path
        d={`M210 ${qy - 12} H242 M236 ${qy - 15.5} L243 ${qy - 12} L236 ${qy - 8.5}`}
        fill="none"
        stroke={SIG}
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <text x="226" y={qy - 19} textAnchor="middle" fill={SIG} fontFamily={MONO} fontSize="10" fontWeight="600">
        IB
      </text>
      <StackedLabel
        x={156}
        y={104}
        text={spec.biasLabel}
        fill={hiBase ? ACCENT_INK : INK}
        anchor="middle"
        fontSize={11}
        bold={hiBase}
        maxChars={20}
      />

      {/* NPN Q1 */}
      <NpnSymbol cx={qx} cy={qy} r={r} baseHighlight={hiBase} collectorHighlight={hiCol} emitterHighlight={hiEmit} />
      <text x={qx - 26} y={qy + 26} textAnchor="end" fill={INK_3} fontFamily={MONO} fontSize="10" fontWeight="600">
        Q1
      </text>

      {/* Emitter branch */}
      {spec.reLabel ? (
        <g>
          <line x1={legX} y1={qy + r} x2={legX} y2="160" stroke={hiEmit ? ACCENT : ANA} strokeWidth="1.9" />
          <ZigV x={legX} y={160} h={36} stroke={ANA} accent={hiEmit} />
          <line x1={legX} y1="196" x2={legX} y2="200" stroke={hiEmit ? ACCENT : INK} strokeWidth="1.9" />
          <StackedLabel
            x={legX + 20}
            y={182}
            text={spec.reLabel}
            fill={hiEmit ? ACCENT_INK : OK_INK}
            anchor="start"
            fontSize={11}
            bold={hiEmit}
          />
          <Ground x={legX} y={200} />
        </g>
      ) : (
        <g>
          <line x1={legX} y1={qy + r} x2={legX} y2="198" stroke={hiEmit ? ACCENT : INK} strokeWidth={hiEmit ? 2.2 : 1.9} />
          <Ground x={legX} y={198} />
        </g>
      )}
    </g>
  );
}

function DividerBiasView({ spec }: { spec: BjtCircuitSpec }) {
  const hiBase = spec.highlight === "base";
  const hiCol = spec.highlight === "collector" || spec.highlight === "load";
  const hiEmit = spec.highlight === "emitter";
  const divX = 216;
  const qx = 326;
  const qy = 122;
  const r = 18;
  const legX = qx + Math.round(r * 0.45); // 334
  const bx = qx - Math.round(r * 0.45); // 318

  return (
    <g>
      {/* +VCC bus and GND bus */}
      <line x1="202" y1="46" x2="362" y2="46" stroke={PWR} strokeWidth="2" strokeLinecap="round" />
      <circle cx={legX} cy="46" r="3.6" fill={PWR} />
      <text x="372" y="50" textAnchor="start" fill={PWR} fontFamily={MONO} fontSize="11" fontWeight="600">
        {spec.vccLabel}
      </text>

      <line x1="202" y1="196" x2="362" y2="196" stroke={INK} strokeWidth="2" strokeLinecap="round" />
      <line x1="275" y1="196" x2="275" y2="201" stroke={GND} strokeWidth="1.9" />
      <Ground x={275} y={201} />

      {/* Left bias callout card */}
      <rect
        x="18"
        y="94"
        width="166"
        height="54"
        rx="10"
        fill={PAPER}
        stroke={hiBase ? ACCENT : RULE}
        strokeWidth={hiBase ? 1.6 : 1.2}
      />
      <text x="101" y="110" textAnchor="middle" fill={hiBase ? ACCENT_INK : INK_3} fontFamily={MONO} fontSize="9.5" fontWeight="600">
        BASE DIVIDER
      </text>
      <StackedLabel
        x={101}
        y={131}
        text={spec.biasLabel}
        fill={hiBase ? ACCENT_INK : INK}
        anchor="middle"
        fontSize={10.5}
        bold={hiBase}
        maxChars={22}
      />
      <line x1="184" y1={qy} x2="208" y2={qy} stroke={hiBase ? ACCENT : RULE} strokeWidth="1.4" strokeDasharray="3 3" />

      {/* Divider R1 & R2 at divX = 216 */}
      <line x1={divX} y1="46" x2={divX} y2="56" stroke={hiBase ? ACCENT : INK} strokeWidth="1.9" />
      <ZigV x={divX} y={56} h={44} accent={hiBase} />
      <text x={divX + 16} y="82" textAnchor="start" fill={hiBase ? ACCENT_INK : INK} fontFamily={MONO} fontSize="10.5" fontWeight="600">
        R1
      </text>
      <line x1={divX} y1="100" x2={divX} y2="142" stroke={hiBase ? ACCENT : INK} strokeWidth="1.9" />
      <ZigV x={divX} y={142} h={44} accent={hiBase} />
      <text x={divX + 16} y="168" textAnchor="start" fill={hiBase ? ACCENT_INK : INK} fontFamily={MONO} fontSize="10.5" fontWeight="600">
        R2
      </text>
      <line x1={divX} y1="186" x2={divX} y2="196" stroke={hiBase ? ACCENT : INK} strokeWidth="1.9" />

      {/* Base node VB -> Q1 base */}
      <circle cx={divX} cy={qy} r="4.5" fill={hiBase ? ACCENT : SIG} stroke={PAPER_HI} strokeWidth="1.4" />
      <line x1={divX} y1={qy} x2={bx} y2={qy} stroke={hiBase ? ACCENT : INK} strokeWidth={hiBase ? 2.2 : 1.9} />
      <text x={divX + 16} y={qy - 8} textAnchor="start" fill={hiBase ? ACCENT_INK : SIG} fontFamily={MONO} fontSize="10" fontWeight="600">
        VB
      </text>

      {/* Collector RC */}
      <line x1={legX} y1="46" x2={legX} y2="54" stroke={hiCol ? ACCENT : INK} strokeWidth="1.9" />
      <ZigV x={legX} y={54} h={40} accent={hiCol} />
      <line x1={legX} y1="94" x2={legX} y2={qy - r} stroke={hiCol ? ACCENT : INK} strokeWidth={hiCol ? 2.2 : 1.9} />
      <StackedLabel
        x={legX + 18}
        y={76}
        text={spec.rcLabel}
        fill={hiCol ? ACCENT_INK : INK}
        anchor="start"
        fontSize={11}
        bold={hiCol}
      />

      {/* Output tap */}
      <circle cx={legX} cy="100" r="3.4" fill={hiCol ? ACCENT : INK} />
      <line x1={legX} y1="100" x2="386" y2="100" stroke={hiCol ? ACCENT : INK} strokeWidth="1.8" />
      <circle cx="386" cy="100" r="3.4" fill={PAPER_HI} stroke={ACCENT} strokeWidth="2" />
      <text x="396" y="104" textAnchor="start" fill={ACCENT_INK} fontFamily={MONO} fontSize="10.5" fontWeight="600">
        Vout
      </text>

      {/* Q1 NPN */}
      <NpnSymbol cx={qx} cy={qy} r={r} baseHighlight={hiBase} collectorHighlight={hiCol} emitterHighlight={hiEmit} />

      {/* Emitter RE stabilization */}
      <line x1={legX} y1={qy + r} x2={legX} y2="146" stroke={hiEmit ? ACCENT : ANA} strokeWidth="1.9" />
      <circle cx={legX} cy="144" r="3.4" fill={hiEmit ? ACCENT : ANA} />
      <ZigV x={legX} y={146} h={40} stroke={ANA} accent={hiEmit} />
      <line x1={legX} y1="186" x2={legX} y2="196" stroke={hiEmit ? ACCENT : INK} strokeWidth="1.9" />
      <StackedLabel
        x={legX + 18}
        y={170}
        text={spec.reLabel ?? "RE"}
        fill={hiEmit ? ACCENT_INK : OK_INK}
        anchor="start"
        fontSize={11}
        bold={hiEmit}
      />
    </g>
  );
}

function DriverBossView({ spec }: { spec: BjtCircuitSpec }) {
  const hiBase = spec.highlight === "base";
  const hiCol = spec.highlight === "collector" || spec.highlight === "load";
  const hiEmit = spec.highlight === "emitter";
  const q1x = 204;
  const q1y = 132;
  const q2x = 348;
  const q2y = 132;
  const r = 16;
  const leg1 = q1x + Math.round(r * 0.45); // 211
  const b1 = q1x - Math.round(r * 0.45); // 197
  const leg2 = q2x + Math.round(r * 0.45); // 355
  const b2 = q2x - Math.round(r * 0.45); // 341

  return (
    <g>
      {/* Top +VCC bus and bottom GND bus */}
      <line x1="196" y1="46" x2="394" y2="46" stroke={PWR} strokeWidth="2" strokeLinecap="round" />
      <circle cx={leg2} cy="46" r="3.6" fill={PWR} />
      <text x="404" y="50" textAnchor="start" fill={PWR} fontFamily={MONO} fontSize="11" fontWeight="600">
        {spec.vccLabel}
      </text>

      <line x1="196" y1="196" x2="394" y2="196" stroke={INK} strokeWidth="2" strokeLinecap="round" />
      <line x1="286" y1="196" x2="286" y2="201" stroke={GND} strokeWidth="1.9" />
      <Ground x={286} y={201} />

      {/* Stage 1 input drive */}
      <rect x="26" y="116" width="46" height="32" rx="7" fill={PAPER} stroke={hiBase ? ACCENT : SIG} strokeWidth="1.6" />
      <text x="49" y="136" textAnchor="middle" fill={hiBase ? ACCENT_INK : SIG} fontFamily={MONO} fontSize="10" fontWeight="600">
        IN
      </text>
      <line x1="72" y1={q1y} x2="94" y2={q1y} stroke={hiBase ? ACCENT : INK} strokeWidth={hiBase ? 2.2 : 1.9} />
      <ZigH x={94} y={q1y} w={52} accent={hiBase} />
      <line x1="146" y1={q1y} x2={b1} y2={q1y} stroke={hiBase ? ACCENT : INK} strokeWidth={hiBase ? 2.2 : 1.9} />
      <StackedLabel
        x={114}
        y={102}
        text={spec.biasLabel}
        fill={hiBase ? ACCENT_INK : INK}
        anchor="middle"
        fontSize={10.5}
        bold={hiBase}
        maxChars={20}
      />

      {/* Stage 1 collector RC1 & Q1 */}
      <line x1={leg1} y1="46" x2={leg1} y2="52" stroke={INK} strokeWidth="1.9" />
      <ZigV x={leg1} y={52} h={42} />
      <text x={leg1 - 15} y="76" textAnchor="end" fill={INK_3} fontFamily={MONO} fontSize="10" fontWeight="600">
        RC1
      </text>
      <line x1={leg1} y1="94" x2={leg1} y2={q1y - r} stroke={INK} strokeWidth="1.9" />
      <NpnSymbol cx={q1x} cy={q1y} r={r} baseHighlight={hiBase} />
      <text x={q1x - 20} y={q1y + 24} textAnchor="end" fill={SIG} fontFamily={MONO} fontSize="10" fontWeight="600">
        Q1
      </text>
      <line x1={leg1} y1={q1y + r} x2={leg1} y2="196" stroke={INK} strokeWidth="1.9" />

      {/* Inter-stage coupling path */}
      <circle cx={leg1} cy="108" r="3.5" fill={ACCENT} />
      <path d={`M${leg1} 108 H246 V${q2y} H260`} fill="none" stroke={ACCENT} strokeWidth="2" strokeLinejoin="round" />
      <ZigH x={260} y={q2y} w={50} accent />
      <line x1="310" y1={q2y} x2={b2} y2={q2y} stroke={ACCENT} strokeWidth="2" />
      <text x="285" y={q2y - 16} textAnchor="middle" fill={ACCENT_INK} fontFamily={MONO} fontSize="10" fontWeight="600">
        RB2
      </text>

      {/* Stage 2 collector load & Q2 */}
      <line x1={leg2} y1="46" x2={leg2} y2="52" stroke={hiCol ? ACCENT : INK} strokeWidth="1.9" />
      <ZigV x={leg2} y={52} h={42} accent={hiCol} />
      <line x1={leg2} y1="94" x2={leg2} y2={q2y - r} stroke={hiCol ? ACCENT : INK} strokeWidth={hiCol ? 2.2 : 1.9} />
      <StackedLabel
        x={leg2 + 18}
        y={76}
        text={spec.rcLabel}
        fill={hiCol ? ACCENT_INK : INK}
        anchor="start"
        fontSize={10.5}
        bold={hiCol}
      />

      <circle cx={leg2} cy="106" r="3.4" fill={ACCENT} />
      <line x1={leg2} y1="106" x2="404" y2="106" stroke={ACCENT} strokeWidth="1.9" />
      <circle cx="404" cy="106" r="3.4" fill={PAPER_HI} stroke={ACCENT} strokeWidth="2" />
      <text x="414" y="110" textAnchor="start" fill={ACCENT_INK} fontFamily={MONO} fontSize="10.5" fontWeight="600">
        Vout
      </text>

      <NpnSymbol cx={q2x} cy={q2y} r={r} collectorHighlight={hiCol} emitterHighlight={hiEmit} />
      <text x={q2x - 20} y={q2y + 24} textAnchor="end" fill={ACCENT_INK} fontFamily={MONO} fontSize="10" fontWeight="600">
        Q2
      </text>

      {/* Stage 2 emitter branch */}
      {spec.reLabel ? (
        <g>
          <line x1={leg2} y1={q2y + r} x2={leg2} y2="152" stroke={hiEmit ? ACCENT : ANA} strokeWidth="1.9" />
          <ZigV x={leg2} y={152} h={36} stroke={ANA} accent={hiEmit} />
          <line x1={leg2} y1="188" x2={leg2} y2="196" stroke={hiEmit ? ACCENT : INK} strokeWidth="1.9" />
          <StackedLabel
            x={leg2 + 18}
            y={173}
            text={spec.reLabel}
            fill={hiEmit ? ACCENT_INK : OK_INK}
            anchor="start"
            fontSize={10.5}
            bold={hiEmit}
          />
        </g>
      ) : (
        <line x1={leg2} y1={q2y + r} x2={leg2} y2="196" stroke={hiEmit ? ACCENT : INK} strokeWidth={hiEmit ? 2.2 : 1.9} />
      )}
    </g>
  );
}

export function BjtCircuitSchematic({ spec }: { spec: BjtCircuitSpec }) {
  const modeTitle = MODE_TITLES[spec.mode];
  const ariaParts = [
    `${modeTitle.toLowerCase()} BJT circuit`,
    `supply ${spec.vccLabel}`,
    `bias ${spec.biasLabel}`,
    `collector ${spec.rcLabel}`,
    spec.reLabel ? `emitter ${spec.reLabel}` : null,
    spec.statusText ?? null,
  ].filter(Boolean);

  const statusWidth = spec.statusText
    ? Math.min(350, Math.max(96, spec.statusText.length * 6.5 + 24))
    : 0;

  return (
    <svg
      viewBox="0 0 560 220"
      role="img"
      aria-label={ariaParts.join(", ")}
      className="lab-sch"
      data-unit="G"
    >
      <rect width="560" height="220" rx="16" fill={PAPER_HI} />
      <g stroke={GRID} strokeWidth="1" fill="none">
        <path d="M40 55 H520 M40 110 H520 M40 165 H520 M140 18 V202 M280 18 V202 M420 18 V202" />
      </g>

      {/* Mode pill */}
      <rect x="16" y="10" width="132" height="22" rx="11" fill={PAPER} stroke={ACCENT} strokeWidth="1.3" />
      <text x="82" y="24.5" textAnchor="middle" fill={ACCENT_INK} fontFamily={MONO} fontSize="10" fontWeight="600">
        {modeTitle}
      </text>

      {/* Optional status pill */}
      {spec.statusText ? (
        <g>
          <rect
            x={544 - statusWidth}
            y="10"
            width={statusWidth}
            height="22"
            rx="11"
            fill={ACCENT_SOFT}
            stroke={ACCENT}
            strokeWidth="1.2"
          />
          <text x={544 - statusWidth / 2} y="24.5" textAnchor="middle" fill={ACCENT_INK} fontFamily={MONO} fontSize="10" fontWeight="600">
            {spec.statusText}
          </text>
        </g>
      ) : null}

      {spec.mode === "common-emitter" ? <CommonEmitterView spec={spec} /> : null}
      {spec.mode === "switch-load" ? <SwitchLoadView spec={spec} /> : null}
      {spec.mode === "divider-bias" ? <DividerBiasView spec={spec} /> : null}
      {spec.mode === "driver-boss" ? <DriverBossView spec={spec} /> : null}
    </svg>
  );
}
