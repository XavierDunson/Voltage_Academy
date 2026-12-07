export interface DesignSpecSpec {
  kind: "design-spec";
  mode: "led-budget" | "rc-stage" | "worst-case" | "sensor-boss";
  vinLabel: string;
  rLabel: string;
  loadLabel: string;
  targetLabel: string;
  statusText?: string;
  highlight?: "source" | "series" | "load" | "margin";
}

const PAPER = "var(--paper)";
const PAPER_HI = "var(--paper-hi)";
const PAPER_LO = "var(--paper-lo)";
const INK = "var(--ink)";
const INK_2 = "var(--ink-2)";
const INK_3 = "var(--ink-3)";
const RULE = "var(--rule)";
const RULE_SOFT = "var(--rule-soft)";
const ACCENT = "var(--accent)";
const ACCENT_INK = "var(--accent-ink)";
const ACCENT_SOFT = "var(--accent-soft)";
const OK = "var(--ok)";
const OK_INK = "var(--ok-ink)";
const OK_SOFT = "var(--ok-soft)";
const HINT = "var(--hint)";
const HINT_BAR = "var(--hint-bar)";
const BAD = "var(--bad)";
const BAD_INK = "var(--bad-ink)";
const PWR = "var(--k-pwr)";
const SIG = "var(--k-sig)";
const GND = "var(--k-gnd)";
const MONO = "var(--mono)";

const MODE_TITLES: Record<DesignSpecSpec["mode"], string> = {
  "led-budget": "LED DRIVER · SERIES BUDGET",
  "rc-stage": "RC FILTER · SMOOTHING STAGE",
  "worst-case": "WORST-CASE · ±TOL BOUNDS",
  "sensor-boss": "SENSOR INTERFACE · ADC GUARD",
};

const TARGET_TITLES: Record<DesignSpecSpec["mode"], string> = {
  "led-budget": "CURRENT WINDOW",
  "rc-stage": "RIPPLE & τ BUDGET",
  "worst-case": "TOLERANCE RAILS",
  "sensor-boss": "ADC GUARD WINDOW",
};

export function DesignSpecSchematic({ spec }: { spec: DesignSpecSpec }) {
  const hiSource = spec.highlight === "source";
  const hiSeries = spec.highlight === "series";
  const hiLoad = spec.highlight === "load";
  const hiMargin = spec.highlight === "margin";

  const ariaLabel = [
    MODE_TITLES[spec.mode].toLowerCase(),
    `source ${spec.vinLabel}`,
    `series ${spec.rLabel}`,
    `load ${spec.loadLabel}`,
    `target ${spec.targetLabel}`,
    spec.statusText ? `status ${spec.statusText}` : "",
  ]
    .filter(Boolean)
    .join(", ");

  return (
    <svg viewBox="0 0 560 220" className="lab-sch" role="img" aria-label={ariaLabel}>
      <rect width="560" height="220" rx="18" fill={PAPER_HI} />
      {/* Top header strip */}
      <text x="24" y="25" fill={INK_3} fontSize="10" fontWeight="600" fontFamily={MONO}>
        {MODE_TITLES[spec.mode]}
      </text>
      {spec.statusText ? (
        <g>
          <rect
            x="362"
            y="10"
            width="176"
            height="20"
            rx="10"
            fill={hiMargin ? ACCENT_SOFT : OK_SOFT}
            stroke={hiMargin ? ACCENT : OK}
            strokeWidth="1.2"
          />
          <text
            x="450"
            y="23.5"
            textAnchor="middle"
            fill={hiMargin ? ACCENT_INK : OK_INK}
            fontSize="9.5"
            fontWeight="600"
            fontFamily={MONO}
          >
            {spec.statusText}
          </text>
        </g>
      ) : null}
      <line x1="22" y1="36" x2="538" y2="36" stroke={RULE_SOFT} strokeWidth="1.1" />

      {/* Highlight halos for active stage */}
      {hiSource ? (
        <rect x="20" y="48" width="114" height="156" rx="12" fill={ACCENT_SOFT} stroke={ACCENT} strokeWidth="1.8" />
      ) : null}
      {hiSeries ? (
        <rect x="144" y="48" width="128" height="72" rx="12" fill={ACCENT_SOFT} stroke={ACCENT} strokeWidth="1.8" />
      ) : null}
      {hiLoad ? (
        <rect x="278" y="48" width="108" height="162" rx="12" fill={ACCENT_SOFT} stroke={ACCENT} strokeWidth="1.8" />
      ) : null}

      {/* Connecting bus wires */}
      <path
        d="M77 94 H170 M244 94 H396 M77 166 H332"
        fill="none"
        stroke={INK}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {spec.mode === "sensor-boss" ? (
        <circle cx="312" cy="94" r="4.2" fill={hiLoad || hiMargin ? ACCENT : INK} />
      ) : (
        <circle cx="332" cy="94" r="4.5" fill={hiLoad || hiMargin ? ACCENT : INK} />
      )}

      {/* Source stage */}
      <SourceBlock mode={spec.mode} label={spec.vinLabel} active={hiSource} />

      {/* Series resistor stage */}
      <SeriesBlock label={spec.rLabel} active={hiSeries} />

      {/* Shunt / Load stage */}
      <LoadBlock mode={spec.mode} label={spec.loadLabel} active={hiLoad} />

      {/* Ground symbol on shared return rail */}
      <Ground x={206} y={166} />

      {/* Right target / margin verification panel */}
      <TargetCard
        mode={spec.mode}
        targetLabel={spec.targetLabel}
        active={hiMargin}
      />
    </svg>
  );
}

function SourceBlock({
  mode,
  label,
  active,
}: {
  mode: DesignSpecSpec["mode"];
  label: string;
  active: boolean;
}) {
  const stroke = active ? ACCENT : PWR;
  const textColor = active ? ACCENT_INK : PWR;

  if (mode === "sensor-boss") {
    return (
      <g>
        <text x="77" y="66" textAnchor="middle" fill={textColor} fontSize="11" fontWeight="600" fontFamily={MONO}>
          {label}
        </text>
        <line x1="77" y1="94" x2="77" y2="108" stroke={INK} strokeWidth="2" />
        <line x1="77" y1="152" x2="77" y2="166" stroke={INK} strokeWidth="2" />
        <circle cx="77" cy="130" r="22" fill={PAPER_LO} stroke={stroke} strokeWidth={active ? 2.2 : 1.8} />
        <path
          d="M64 133 C69 122 73 122 77 130 C81 138 85 138 90 127"
          fill="none"
          stroke={stroke}
          strokeWidth="1.9"
          strokeLinecap="round"
        />
        <text x="77" y="186" textAnchor="middle" fill={INK_3} fontSize="9.5" fontFamily={MONO}>
          SENSOR
        </text>
      </g>
    );
  }

  return (
    <g>
      <text x="77" y="66" textAnchor="middle" fill={textColor} fontSize="11" fontWeight="600" fontFamily={MONO}>
        {label}
      </text>
      <line x1="77" y1="94" x2="77" y2="112" stroke={INK} strokeWidth="2" />
      <line x1="77" y1="148" x2="77" y2="166" stroke={INK} strokeWidth="2" />
      <g stroke={stroke} fill="none">
        <line x1="63" y1="112" x2="91" y2="112" strokeWidth="2.8" />
        <line x1="70" y1="124" x2="84" y2="124" strokeWidth="1.8" />
        <line x1="63" y1="136" x2="91" y2="136" strokeWidth="2.8" />
        <line x1="70" y1="148" x2="84" y2="148" strokeWidth="1.8" />
      </g>
      <circle cx="77" cy="94" r="3.8" fill={stroke} />
      {mode === "rc-stage" ? (
        <path
          d="M40 120 l4 -6 l4 12 l4 -12 l4 12 l4 -6"
          fill="none"
          stroke={SIG}
          strokeWidth="1.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ) : null}
    </g>
  );
}

function SeriesBlock({ label, active }: { label: string; active: boolean }) {
  const stroke = active ? ACCENT : INK;
  const textFill = active ? ACCENT_INK : INK;

  return (
    <g>
      <text x="207" y="66" textAnchor="middle" fill={textFill} fontSize="11" fontWeight="600" fontFamily={MONO}>
        {label}
      </text>
      <path
        d="M170 94 h12 l5 -9 10 18 10 -18 10 18 10 -18 5 9 h12"
        fill="none"
        stroke={stroke}
        strokeWidth={active ? 2.4 : 2}
        strokeLinejoin="round"
      />
    </g>
  );
}

function LoadBlock({
  mode,
  label,
  active,
}: {
  mode: DesignSpecSpec["mode"];
  label: string;
  active: boolean;
}) {
  const stroke = active ? ACCENT : INK;
  const textFill = active ? ACCENT_INK : INK_2;

  if (mode === "led-budget") {
    return (
      <g>
        <line x1="332" y1="94" x2="332" y2="116" stroke={INK} strokeWidth="2" />
        <line x1="332" y1="142" x2="332" y2="166" stroke={INK} strokeWidth="2" />
        <polygon
          points="318,116 346,116 332,140"
          fill={active ? ACCENT_SOFT : PAPER}
          stroke={active ? ACCENT : PWR}
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <line x1="318" y1="140" x2="346" y2="140" stroke={active ? ACCENT : PWR} strokeWidth="2.3" strokeLinecap="round" />
        <path d="M350 120 l8 -8 m-4 0 h4 v4" fill="none" stroke={active ? ACCENT : PWR} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M354 130 l8 -8 m-4 0 h4 v4" fill="none" stroke={active ? ACCENT : PWR} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        <text x="332" y="196" textAnchor="middle" fill={textFill} fontSize={label.length > 14 ? "9.5" : "10.5"} fontWeight="600" fontFamily={MONO}>
          {label}
        </text>
      </g>
    );
  }

  if (mode === "rc-stage") {
    const capStroke = active ? ACCENT : SIG;
    return (
      <g>
        <line x1="332" y1="94" x2="332" y2="122" stroke={capStroke} strokeWidth="2.2" />
        <line x1="316" y1="122" x2="348" y2="122" stroke={capStroke} strokeWidth="2.8" strokeLinecap="round" />
        <line x1="316" y1="134" x2="348" y2="134" stroke={capStroke} strokeWidth="2.8" strokeLinecap="round" />
        <line x1="332" y1="134" x2="332" y2="166" stroke={INK} strokeWidth="2" />
        <text x="332" y="196" textAnchor="middle" fill={active ? ACCENT_INK : SIG} fontSize={label.length > 14 ? "9.5" : "10.5"} fontWeight="600" fontFamily={MONO}>
          {label}
        </text>
      </g>
    );
  }

  if (mode === "sensor-boss") {
    return (
      <g>
        {/* Parallel divider shunt resistor and filter capacitor */}
        <line x1="312" y1="94" x2="312" y2="104" stroke={INK} strokeWidth="1.8" />
        <path d="M312 104 v5 l7 4 -14 8 14 8 -14 8 7 4 v25" fill="none" stroke={stroke} strokeWidth={active ? 2.2 : 1.9} strokeLinejoin="round" />
        <circle cx="354" cy="94" r="3.8" fill={active ? ACCENT : SIG} />
        <line x1="354" y1="94" x2="354" y2="122" stroke={active ? ACCENT : SIG} strokeWidth="2" />
        <line x1="342" y1="122" x2="366" y2="122" stroke={active ? ACCENT : SIG} strokeWidth="2.5" strokeLinecap="round" />
        <line x1="342" y1="132" x2="366" y2="132" stroke={active ? ACCENT : SIG} strokeWidth="2.5" strokeLinecap="round" />
        <line x1="354" y1="132" x2="354" y2="166" stroke={INK} strokeWidth="1.8" />
        <line x1="312" y1="166" x2="354" y2="166" stroke={INK} strokeWidth="2" />
        <text x="332" y="196" textAnchor="middle" fill={textFill} fontSize={label.length > 14 ? "9.5" : "10.5"} fontWeight="600" fontFamily={MONO}>
          {label}
        </text>
      </g>
    );
  }

  // worst-case divider bottom resistor
  return (
    <g>
      <line x1="332" y1="94" x2="332" y2="104" stroke={INK} strokeWidth="2" />
      <path
        d="M332 104 v5 l8 4 -16 8 16 8 -16 8 8 4 v25"
        fill="none"
        stroke={stroke}
        strokeWidth={active ? 2.4 : 2}
        strokeLinejoin="round"
      />
      <text x="332" y="196" textAnchor="middle" fill={textFill} fontSize={label.length > 14 ? "9.5" : "10.5"} fontWeight="600" fontFamily={MONO}>
        {label}
      </text>
    </g>
  );
}

function TargetCard({
  mode,
  targetLabel,
  active,
}: {
  mode: DesignSpecSpec["mode"];
  targetLabel: string;
  active: boolean;
}) {
  const adcMatch = targetLabel.match(/(\d+(?:\.\d+)?)\s*V/i);
  const adcMaxLabel = adcMatch ? `${adcMatch[1]} V MAX` : "ADC MAX";

  return (
    <g>
      <rect
        x="396"
        y="48"
        width="142"
        height="156"
        rx="14"
        fill={active ? ACCENT_SOFT : PAPER_LO}
        stroke={active ? ACCENT : RULE}
        strokeWidth={active ? 1.8 : 1.3}
      />
      <circle cx="396" cy="94" r="4.2" fill={active ? ACCENT : INK} />
      <text x="467" y="68" textAnchor="middle" fill={active ? ACCENT_INK : INK_3} fontSize="9.5" fontWeight="600" fontFamily={MONO}>
        {TARGET_TITLES[mode]}
      </text>

      {mode === "led-budget" ? (
        <g>
          <rect x="414" y="88" width="106" height="22" rx="6" fill={PAPER_HI} stroke={RULE} strokeWidth="1" />
          <rect x="434" y="90" width="66" height="18" rx="4" fill={OK_SOFT} />
          <line x1="467" y1="84" x2="467" y2="114" stroke={active ? ACCENT : OK} strokeWidth="2" />
          <circle cx="467" cy="99" r="4" fill={PAPER_HI} stroke={active ? ACCENT : OK} strokeWidth="2" />
          <text x="422" y="126" fontSize="8.5" fontFamily={MONO} fill={INK_3}>min</text>
          <text x="467" y="126" textAnchor="middle" fontSize="8.5" fontWeight="600" fontFamily={MONO} fill={OK_INK}>target</text>
          <text x="512" y="126" textAnchor="end" fontSize="8.5" fontFamily={MONO} fill={INK_3}>max</text>
        </g>
      ) : null}

      {mode === "rc-stage" ? (
        <g>
          <rect x="414" y="84" width="106" height="54" rx="7" fill={PAPER_HI} stroke={RULE} strokeWidth="1" />
          <path d="M422 122 H512" stroke={RULE} strokeWidth="1" />
          <path d="M422 95 H434 V107 H446 V95 H458 V107 H470 V95 H482 V107" fill="none" stroke={SIG} strokeOpacity="0.6" strokeWidth="1.2" strokeDasharray="2 2" />
          <path d="M422 122 C436 108 450 103 470 101 L508 100" fill="none" stroke={active ? ACCENT : INK} strokeWidth="2" strokeLinecap="round" />
          <line x1="444" y1="106" x2="444" y2="122" stroke={ACCENT} strokeWidth="1.2" strokeDasharray="2 2" />
          <text x="444" y="133" textAnchor="middle" fontSize="8.5" fontWeight="600" fontFamily={MONO} fill={ACCENT_INK}>τ</text>
        </g>
      ) : null}

      {mode === "worst-case" ? (
        <g>
          <rect x="414" y="84" width="106" height="48" rx="7" fill={PAPER_HI} stroke={RULE} strokeWidth="1" />
          <line x1="422" y1="92" x2="512" y2="92" stroke={BAD} strokeWidth="1.2" strokeDasharray="3 2" />
          <rect x="424" y="99" width="86" height="18" rx="3" fill={OK_SOFT} />
          <line x1="424" y1="99" x2="510" y2="99" stroke={HINT_BAR} strokeWidth="1.6" />
          <line x1="424" y1="108" x2="510" y2="108" stroke={active ? ACCENT : INK} strokeWidth="2.1" />
          <line x1="424" y1="117" x2="510" y2="117" stroke={SIG} strokeWidth="1.6" />
          <line x1="422" y1="124" x2="512" y2="124" stroke={BAD} strokeWidth="1.2" strokeDasharray="3 2" />
          <text x="467" y="143" textAnchor="middle" fontSize="8.5" fontFamily={MONO} fill={HINT}>Vlo ≤ Vnom ≤ Vhi</text>
        </g>
      ) : null}

      {mode === "sensor-boss" ? (
        <g>
          <rect x="414" y="84" width="106" height="48" rx="7" fill={PAPER_HI} stroke={RULE} strokeWidth="1" />
          <line x1="422" y1="92" x2="512" y2="92" stroke={BAD} strokeWidth="1.3" strokeDasharray="3 2" />
          <text x="510" y="102" textAnchor="end" fontSize="8" fontWeight="600" fontFamily={MONO} fill={BAD_INK}>{adcMaxLabel}</text>
          <rect x="426" y="98" width="28" height="26" rx="4" fill={OK_SOFT} stroke={OK} strokeWidth="1.2" />
          <circle cx="440" cy="103" r="3" fill={active ? ACCENT : OK} />
          <text x="460" y="116" fontSize="8.5" fontWeight="600" fontFamily={MONO} fill={OK_INK}>SAFE SPAN</text>
          <line x1="422" y1="124" x2="512" y2="124" stroke={GND} strokeWidth="1.2" />
        </g>
      ) : null}

      <rect x="404" y="154" width="126" height="34" rx="8" fill={PAPER_HI} stroke={active ? ACCENT : OK} strokeWidth="1.2" />
      <text
        x="467"
        y="175"
        textAnchor="middle"
        fill={active ? ACCENT_INK : INK}
        fontSize={targetLabel.length > 14 ? "9.5" : "10.5"}
        fontWeight="600"
        fontFamily={MONO}
      >
        {targetLabel}
      </text>
    </g>
  );
}

function Ground({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`} stroke={GND} strokeWidth="1.8" strokeLinecap="round">
      <line x1="0" y1="0" x2="0" y2="8" />
      <line x1="-10" y1="8" x2="10" y2="8" />
      <line x1="-6" y1="13" x2="6" y2="13" />
      <line x1="-2" y1="18" x2="2" y2="18" />
    </g>
  );
}
