import { formatNum, formatQty } from "../../lib/format";

export interface OpAmpSpec {
  topology: "buffer" | "inverting" | "noninverting" | "summing" | "difference";
  vinLabel: string;
  vin2Label?: string;
  rIn?: number;
  rF?: number;
  rG?: number;
  r1?: number;
  r2?: number;
  railV?: number;
}

const INK = "var(--ink)";
const ACCENT = "var(--accent)";
const ACCENT_INK = "var(--accent-ink)";
const PWR = "var(--k-pwr)";
const SIG = "var(--k-sig)";
const GND = "var(--k-gnd)";
const PAPER = "var(--paper-hi)";
const FAINT = "var(--ink-3)";
const MONO = "var(--mono)";

export function OpAmpSchematic({ spec }: { spec: OpAmpSpec }) {
  switch (spec.topology) {
    case "buffer":
      return <BufferOpAmp spec={spec} />;
    case "inverting":
      return <InvertingOpAmp spec={spec} />;
    case "noninverting":
      return <NonInvertingOpAmp spec={spec} />;
    case "summing":
      return <SummingOpAmp spec={spec} />;
    case "difference":
      return <DifferenceOpAmp spec={spec} />;
  }
}

function resistorText(name: string, ohms?: number): string {
  return ohms === undefined ? name : `${name} ${formatQty(ohms, "Ω")}`;
}

function OpAmpBody({
  cx,
  cy,
  invertOnTop,
  railV,
}: {
  cx: number;
  cy: number;
  invertOnTop: boolean;
  railV?: number;
}) {
  const xL = cx - 42;
  const xR = cx + 42;
  const yTop = cy - 40;
  const yBot = cy + 40;
  const yPinTop = cy - 20;
  const yPinBot = cy + 20;
  const xSign = xL + 13;

  return (
    <g>
      <polygon
        points={`${xL},${yTop} ${xL},${yBot} ${xR},${cy}`}
        fill={PAPER}
        stroke={INK}
        strokeWidth="2"
        strokeLinejoin="round"
      />
      {invertOnTop ? (
        <>
          <line x1={xSign - 4.5} y1={yPinTop} x2={xSign + 4.5} y2={yPinTop} stroke={INK} strokeWidth="2" strokeLinecap="round" />
          <path
            d={`M${xSign - 4.5} ${yPinBot} H${xSign + 4.5} M${xSign} ${yPinBot - 4.5} V${yPinBot + 4.5}`}
            stroke={ACCENT_INK}
            strokeWidth="2"
            strokeLinecap="round"
          />
        </>
      ) : (
        <>
          <path
            d={`M${xSign - 4.5} ${yPinTop} H${xSign + 4.5} M${xSign} ${yPinTop - 4.5} V${yPinTop + 4.5}`}
            stroke={ACCENT_INK}
            strokeWidth="2"
            strokeLinecap="round"
          />
          <line x1={xSign - 4.5} y1={yPinBot} x2={xSign + 4.5} y2={yPinBot} stroke={INK} strokeWidth="2" strokeLinecap="round" />
        </>
      )}
      {railV !== undefined ? (
        <g>
          <line x1={cx} y1={yPinTop} x2={cx} y2={yTop + 2} stroke={PWR} strokeWidth="1.6" />
          <text x={cx + 8} y={yTop + 4} fill={PWR} fontSize="11.5" fontWeight="600" fontFamily={MONO}>
            {`+${formatNum(railV)} V`}
          </text>
          <line x1={cx} y1={yPinBot} x2={cx} y2={yBot - 2} stroke={SIG} strokeWidth="1.6" />
          <text x={cx + 8} y={yBot + 4} fill={SIG} fontSize="11.5" fontWeight="600" fontFamily={MONO}>
            {`−${formatNum(railV)} V`}
          </text>
        </g>
      ) : null}
    </g>
  );
}

function ZigH({
  x,
  y,
  label,
  labelPos = "top",
  accent = false,
}: {
  x: number;
  y: number;
  label: string;
  labelPos?: "top" | "bottom";
  accent?: boolean;
}) {
  const stroke = accent ? ACCENT : INK;
  const fill = accent ? ACCENT_INK : FAINT;
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M0 0 h8 l6 -11 12 22 12 -22 12 22 6 -11 h8" fill="none" stroke={stroke} strokeWidth={accent ? 2.3 : 2} strokeLinejoin="round" />
      <text x="32" y={labelPos === "top" ? -16 : 24} textAnchor="middle" fill={fill} fontSize="12" fontWeight={accent ? "600" : "400"} fontFamily={MONO}>
        {label}
      </text>
    </g>
  );
}

function ZigV({
  x,
  y,
  label,
  align = "right",
  accent = false,
}: {
  x: number;
  y: number;
  label: string;
  align?: "left" | "right";
  accent?: boolean;
}) {
  const stroke = accent ? ACCENT : INK;
  const fill = accent ? ACCENT_INK : FAINT;
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M0 0 v6 l9 5 -18 10 18 10 -18 10 9 5 v4" fill="none" stroke={stroke} strokeWidth={accent ? 2.3 : 2} strokeLinejoin="round" />
      <text
        x={align === "left" ? -15 : 15}
        y="30"
        textAnchor={align === "left" ? "end" : "start"}
        fill={fill}
        fontSize="12"
        fontWeight={accent ? "600" : "400"}
        fontFamily={MONO}
      >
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

function BufferOpAmp({ spec }: { spec: OpAmpSpec }) {
  const cx = 330;
  const cy = 114;
  const hasDivider = spec.r1 !== undefined && spec.r2 !== undefined;
  const hasLoad = spec.rIn !== undefined;

  return (
    <g>
      {hasDivider ? (
        <g>
          <circle cx="126" cy="28" r="4.5" fill={PWR} />
          <text x="114" y="32" textAnchor="end" fill={PWR} fontSize="13" fontWeight="600" fontFamily={MONO}>
            Vs
          </text>
          <line x1="126" y1="28" x2="126" y2="38" stroke={INK} strokeWidth="2" />
          <ZigV x={126} y={38} label={resistorText("R1", spec.r1)} align="left" />
          <line x1="126" y1="88" x2="126" y2="102" stroke={INK} strokeWidth="2" />
          <circle cx="126" cy={cy - 20} r="4.5" fill={ACCENT} />
          <ZigV x={126} y={102} label={resistorText("R2", spec.r2)} align="left" />
          <line x1="126" y1="152" x2="126" y2="164" stroke={INK} strokeWidth="2" />
          <Ground x={126} y={164} />
          <line x1="126" y1={cy - 20} x2={cx - 42} y2={cy - 20} stroke={INK} strokeWidth="2" />
          <text x="206" y={cy - 30} textAnchor="middle" fill={PWR} fontSize="12" fontWeight="600" fontFamily={MONO}>
            {spec.vinLabel}
          </text>
        </g>
      ) : (
        <g>
          <circle cx="126" cy={cy - 20} r="4.5" fill={PWR} />
          <text x="116" y={cy - 16} textAnchor="end" fill={PWR} fontSize="13" fontWeight="600" fontFamily={MONO}>
            {spec.vinLabel}
          </text>
          <line x1="126" y1={cy - 20} x2={cx - 42} y2={cy - 20} stroke={INK} strokeWidth="2" />
        </g>
      )}

      <OpAmpBody cx={cx} cy={cy} invertOnTop={false} railV={spec.railV} />

      <line x1={cx + 42} y1={cy} x2="546" y2={cy} stroke={INK} strokeWidth="2" />
      <circle cx="420" cy={cy} r="4.5" fill={ACCENT} />
      <circle cx="546" cy={cy} r="4.5" fill={ACCENT} />
      <text x="556" y={cy + 4} fill={ACCENT_INK} fontSize="13" fontWeight="600" fontFamily={MONO}>
        Vout
      </text>

      {hasLoad ? (
        <g>
          <circle cx="486" cy={cy} r="4.2" fill={INK} />
          <line x1="486" y1={cy} x2="486" y2="122" stroke={INK} strokeWidth="2" />
          <ZigV x={486} y={122} label={resistorText("RL", spec.rIn)} align="right" />
          <Ground x={486} y={172} />
        </g>
      ) : null}

      <path
        d={`M420 ${cy} V184 H254 V${cy + 20} H${cx - 42}`}
        fill="none"
        stroke={ACCENT}
        strokeWidth="2.3"
        strokeLinejoin="round"
      />
      <text x="337" y="205" textAnchor="middle" fill={ACCENT_INK} fontSize="12" fontWeight="600" fontFamily={MONO}>
        unity feedback (V− = Vout)
      </text>
    </g>
  );
}

function InvertingOpAmp({ spec }: { spec: OpAmpSpec }) {
  const cx = 370;
  const cy = 114;
  const rInVal = spec.rIn ?? spec.r1;
  return (
    <g>
      <circle cx="104" cy={cy - 20} r="4.5" fill={PWR} />
      <text x="94" y={cy - 16} textAnchor="end" fill={PWR} fontSize="13" fontWeight="600" fontFamily={MONO}>
        {spec.vinLabel}
      </text>
      <line x1="104" y1={cy - 20} x2="152" y2={cy - 20} stroke={INK} strokeWidth="2" />
      <ZigH x={152} y={cy - 20} label={resistorText("Rin", rInVal)} />
      <line x1="216" y1={cy - 20} x2={cx - 42} y2={cy - 20} stroke={INK} strokeWidth="2" />

      <path d={`M${cx - 42} ${cy + 20} H296 V176`} fill="none" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
      <Ground x={296} y={176} />

      <OpAmpBody cx={cx} cy={cy} invertOnTop railV={spec.railV} />

      <circle cx="272" cy={cy - 20} r="5" fill={ACCENT} stroke={PAPER} strokeWidth="1.5" />
      <path d={`M272 ${cy - 20} V42 H338`} fill="none" stroke={ACCENT} strokeWidth="2.3" strokeLinejoin="round" />
      <ZigH x={338} y={42} label={resistorText("Rf", spec.rF)} accent />
      <path d={`M402 42 H462 V${cy}`} fill="none" stroke={ACCENT} strokeWidth="2.3" strokeLinejoin="round" />

      <line x1={cx + 42} y1={cy} x2="534" y2={cy} stroke={INK} strokeWidth="2" />
      <circle cx="462" cy={cy} r="4.5" fill={ACCENT} />
      <circle cx="534" cy={cy} r="4.5" fill={ACCENT} />
      <text x="544" y={cy + 4} fill={ACCENT_INK} fontSize="13" fontWeight="600" fontFamily={MONO}>
        Vout
      </text>
    </g>
  );
}

function NonInvertingOpAmp({ spec }: { spec: OpAmpSpec }) {
  const cx = 350;
  const cy = 114;
  return (
    <g>
      <circle cx="118" cy={cy - 20} r="4.5" fill={PWR} />
      <text x="108" y={cy - 16} textAnchor="end" fill={PWR} fontSize="13" fontWeight="600" fontFamily={MONO}>
        {spec.vinLabel}
      </text>
      <line x1="118" y1={cy - 20} x2={cx - 42} y2={cy - 20} stroke={INK} strokeWidth="2" />

      <path d={`M126 172 V${cy + 20} H156`} fill="none" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
      <Ground x={126} y={172} />
      <ZigH x={156} y={cy + 20} label={resistorText("Rg", spec.rG)} labelPos="bottom" />
      <line x1="220" y1={cy + 20} x2={cx - 42} y2={cy + 20} stroke={INK} strokeWidth="2" />

      <OpAmpBody cx={cx} cy={cy} invertOnTop={false} railV={spec.railV} />

      <circle cx="256" cy={cy + 20} r="5" fill={ACCENT} stroke={PAPER} strokeWidth="1.5" />
      <path d={`M256 ${cy + 20} V186 H318`} fill="none" stroke={ACCENT} strokeWidth="2.3" strokeLinejoin="round" />
      <ZigH x={318} y={186} label={resistorText("Rf", spec.rF)} labelPos="bottom" accent />
      <path d={`M382 186 H448 V${cy}`} fill="none" stroke={ACCENT} strokeWidth="2.3" strokeLinejoin="round" />

      <line x1={cx + 42} y1={cy} x2="524" y2={cy} stroke={INK} strokeWidth="2" />
      <circle cx="448" cy={cy} r="4.5" fill={ACCENT} />
      <circle cx="524" cy={cy} r="4.5" fill={ACCENT} />
      <text x="534" y={cy + 4} fill={ACCENT_INK} fontSize="13" fontWeight="600" fontFamily={MONO}>
        Vout
      </text>
    </g>
  );
}

function SummingOpAmp({ spec }: { spec: OpAmpSpec }) {
  const cx = 400;
  const cy = 114;
  const r1Val = spec.r1 ?? spec.rIn;
  return (
    <g>
      {/* Branch 1 */}
      <circle cx="106" cy="70" r="4.5" fill={PWR} />
      <text x="96" y="74" textAnchor="end" fill={PWR} fontSize="13" fontWeight="600" fontFamily={MONO}>
        {spec.vinLabel}
      </text>
      <line x1="106" y1="70" x2="152" y2="70" stroke={INK} strokeWidth="2" />
      <ZigH x={152} y={70} label={resistorText("R1", r1Val)} />
      <path d={`M216 70 H294 V${cy - 20}`} fill="none" stroke={INK} strokeWidth="2" strokeLinejoin="round" />

      {/* Branch 2 */}
      <circle cx="106" cy="130" r="4.5" fill={SIG} />
      <text x="96" y="134" textAnchor="end" fill={SIG} fontSize="13" fontWeight="600" fontFamily={MONO}>
        {spec.vin2Label ?? "Vin2"}
      </text>
      <line x1="106" y1="130" x2="152" y2="130" stroke={INK} strokeWidth="2" />
      <ZigH x={152} y={130} label={resistorText("R2", spec.r2)} labelPos="bottom" />
      <path d={`M216 130 H294 V${cy - 20}`} fill="none" stroke={INK} strokeWidth="2" strokeLinejoin="round" />

      <line x1="294" y1={cy - 20} x2={cx - 42} y2={cy - 20} stroke={INK} strokeWidth="2" />

      <path d={`M${cx - 42} ${cy + 20} H332 V176`} fill="none" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
      <Ground x={332} y={176} />

      <OpAmpBody cx={cx} cy={cy} invertOnTop railV={spec.railV} />

      <circle cx="294" cy={cy - 20} r="5" fill={ACCENT} stroke={PAPER} strokeWidth="1.5" />
      <path d={`M294 ${cy - 20} V42 H368`} fill="none" stroke={ACCENT} strokeWidth="2.3" strokeLinejoin="round" />
      <ZigH x={368} y={42} label={resistorText("Rf", spec.rF)} accent />
      <path d={`M432 42 H492 V${cy}`} fill="none" stroke={ACCENT} strokeWidth="2.3" strokeLinejoin="round" />

      <line x1={cx + 42} y1={cy} x2="550" y2={cy} stroke={INK} strokeWidth="2" />
      <circle cx="492" cy={cy} r="4.5" fill={ACCENT} />
      <circle cx="550" cy={cy} r="4.5" fill={ACCENT} />
      <text x="560" y={cy + 4} fill={ACCENT_INK} fontSize="13" fontWeight="600" fontFamily={MONO}>
        Vout
      </text>
    </g>
  );
}

function DifferenceOpAmp({ spec }: { spec: OpAmpSpec }) {
  const cx = 400;
  const cy = 114;
  const r1Val = spec.r1 ?? spec.rIn;
  const plusInputLabel = spec.r2 !== undefined ? resistorText("R2", spec.r2) : r1Val !== undefined ? resistorText("R1", r1Val) : "R2";
  const plusGroundLabel = spec.rG !== undefined ? resistorText("Rg", spec.rG) : spec.rF !== undefined ? resistorText("Rf", spec.rF) : "Rg";
  return (
    <g>
      {/* Inverting input V1 -> R1 -> minus */}
      <circle cx="104" cy={cy - 20} r="4.5" fill={PWR} />
      <text x="94" y={cy - 16} textAnchor="end" fill={PWR} fontSize="13" fontWeight="600" fontFamily={MONO}>
        {spec.vinLabel}
      </text>
      <line x1="104" y1={cy - 20} x2="146" y2={cy - 20} stroke={INK} strokeWidth="2" />
      <ZigH x={146} y={cy - 20} label={resistorText("R1", r1Val)} />
      <line x1="210" y1={cy - 20} x2={cx - 42} y2={cy - 20} stroke={INK} strokeWidth="2" />

      {/* Non-inverting input V2 -> R2/R1 -> plus, with Rg/Rf to ground */}
      <circle cx="104" cy={cy + 20} r="4.5" fill={SIG} />
      <text x="94" y={cy + 24} textAnchor="end" fill={SIG} fontSize="13" fontWeight="600" fontFamily={MONO}>
        {spec.vin2Label ?? "Vin2"}
      </text>
      <line x1="104" y1={cy + 20} x2="146" y2={cy + 20} stroke={INK} strokeWidth="2" />
      <ZigH x={146} y={cy + 20} label={plusInputLabel} labelPos="bottom" />
      <line x1="210" y1={cy + 20} x2={cx - 42} y2={cy + 20} stroke={INK} strokeWidth="2" />

      <circle cx="284" cy={cy + 20} r="4.2" fill={SIG} />
      <ZigV x={284} y={cy + 20} label={plusGroundLabel} align="right" />
      <Ground x={284} y={184} />

      <OpAmpBody cx={cx} cy={cy} invertOnTop railV={spec.railV} />

      <circle cx="284" cy={cy - 20} r="5" fill={ACCENT} stroke={PAPER} strokeWidth="1.5" />
      <path d={`M284 ${cy - 20} V42 H368`} fill="none" stroke={ACCENT} strokeWidth="2.3" strokeLinejoin="round" />
      <ZigH x={368} y={42} label={resistorText("Rf", spec.rF)} accent />
      <path d={`M432 42 H492 V${cy}`} fill="none" stroke={ACCENT} strokeWidth="2.3" strokeLinejoin="round" />

      <line x1={cx + 42} y1={cy} x2="550" y2={cy} stroke={INK} strokeWidth="2" />
      <circle cx="492" cy={cy} r="4.5" fill={ACCENT} />
      <circle cx="550" cy={cy} r="4.5" fill={ACCENT} />
      <text x="560" y={cy + 4} fill={ACCENT_INK} fontSize="13" fontWeight="600" fontFamily={MONO}>
        Vout
      </text>
    </g>
  );
}
