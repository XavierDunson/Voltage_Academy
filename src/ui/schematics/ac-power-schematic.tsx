import { formatNum, formatQty } from "../../lib/format";

const INK = "var(--ink)";
const FAINT = "var(--ink-3)";
const RULE = "var(--rule)";
const RULE_SOFT = "var(--rule-soft)";
const PAPER = "var(--paper-hi)";
const ACCENT = "var(--accent)";
const ACCENT_INK = "var(--accent-ink)";
const SIG = "var(--k-sig)";
const PWR = "var(--k-pwr)";
const CTL = "var(--k-ctl)";
const MONO = "var(--mono)";

export interface PowerTriangleSpec {
  pWatts: number;
  qVar: number;
  pfLabel?: string;
  correctedQVar?: number;
  title?: string;
  pLabel?: string;
  qLabel?: string;
  sLabel?: string;
  angleLabel?: string;
  correctedQLabel?: string;
  correctedSLabel?: string;
}

const LEFT_BASE = 84;
const MAX_BASE_W = 304;
const RIGHT_MARGIN = 592;

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

function formatPower(value: number, unit: string, signed = false): string {
  if (!Number.isFinite(value)) return "—";
  if (Math.abs(value) < 1e-12) return `0 ${unit}`;
  const prefix = value < 0 ? "−" : signed ? "+" : "";
  return `${prefix}${formatQty(Math.abs(value), unit)}`;
}

export function PowerTriangleSchematic({ spec }: { spec: PowerTriangleSpec }) {
  const safeP = Number.isFinite(spec.pWatts) ? Math.max(0, spec.pWatts) : 0;
  const safeQ = Number.isFinite(spec.qVar) ? spec.qVar : 0;
  const hasCorr = spec.correctedQVar !== undefined && Number.isFinite(spec.correctedQVar);
  const corrQ = hasCorr ? spec.correctedQVar! : 0;

  const sMag = Math.hypot(safeP, safeQ);
  const sCorrMag = hasCorr ? Math.hypot(safeP, corrQ) : sMag;
  const pf = sMag > 1e-12 ? safeP / sMag : 1;
  const thetaDeg = sMag > 1e-12 ? Math.atan2(safeQ, safeP) * (180 / Math.PI) : 0;

  const qUp = Math.max(0, safeQ, hasCorr ? corrQ : 0);
  const qDown = Math.max(0, -safeQ, hasCorr ? -corrQ : 0);
  const qSpan = qUp + qDown;

  let y0 = 140;
  let availH = 130;
  if (qSpan > 1e-12) {
    if (qDown === 0) {
      y0 = 186;
      availH = 130;
    } else if (qUp === 0) {
      y0 = 64;
      availH = 130;
    } else {
      availH = 134;
      y0 = 56 + (qUp / qSpan) * availH;
    }
  }

  let w = 0;
  let hQ = 0;
  let hCorr = 0;

  if (safeP > 1e-12 && qSpan > 1e-12) {
    const isoScale = Math.min(MAX_BASE_W / safeP, availH / qSpan);
    w = safeP * isoScale;
    hQ = safeQ * isoScale;
    hCorr = corrQ * isoScale;
    if (w < 76) w = 76;
    if (Math.abs(safeQ) > 1e-12 && Math.abs(hQ) < 20) {
      hQ = Math.sign(safeQ) * 20;
    }
    if (hasCorr && Math.abs(corrQ) > 1e-12 && Math.abs(hCorr) < 14) {
      hCorr = Math.sign(corrQ) * 14;
    }
  } else if (safeP <= 1e-12 && qSpan > 1e-12) {
    const scale = availH / qSpan;
    hQ = safeQ * scale;
    hCorr = corrQ * scale;
  } else if (safeP > 1e-12) {
    w = 276;
  }

  const x0 = Math.round(LEFT_BASE + (MAX_BASE_W - w) * 0.22);
  const tipX = Math.round(x0 + w);
  const yQ = y0 - hQ;
  const yCorr = y0 - hCorr;

  const qColor = safeQ >= 0 ? SIG : CTL;
  const qTextColor = safeQ >= 0 ? SIG : INK;
  const isMixedSign = qUp > 0 && qDown > 0;
  const pLabelBelow = qDown <= qUp;
  const pLabelY = pLabelBelow ? y0 + 18 : y0 - 12;
  const pLabelX = isMixedSign ? x0 + w * 0.65 : (x0 + tipX) / 2;

  const hypLen = Math.hypot(tipX - x0, yQ - y0);
  const showAngle = w >= 24 && Math.abs(yQ - y0) >= 10;
  const rad = Math.atan2(y0 - yQ, tipX - x0);
  const arcR = showAngle ? clamp(Math.min(hypLen * 0.24, w * 0.42), 18, 38) : 0;
  const arcEndX = x0 + arcR * Math.cos(rad);
  const arcEndY = y0 - arcR * Math.sin(rad);

  const showCorrAngle = hasCorr && w >= 24 && Math.abs(yCorr - y0) >= 10;
  const radCorr = Math.atan2(y0 - yCorr, tipX - x0);
  const arcRCorr = showCorrAngle ? Math.max(12, arcR * 0.68) : 0;
  const arcCorrEndX = x0 + arcRCorr * Math.cos(radCorr);
  const arcCorrEndY = y0 - arcRCorr * Math.sin(radCorr);

  const showRightAngle = w >= 16 && Math.abs(yQ - y0) >= 16;
  const sqSize = showRightAngle ? clamp(Math.min(w * 0.18, Math.abs(yQ - y0) * 0.24), 7, 12) : 0;
  const sqSignY = yQ < y0 ? -1 : 1;

  // Angle label placement clear of horizontal base and hypotenuse(s)
  const thetaOutside = hasCorr || Math.abs(rad) < 0.52;
  const thetaAnchor = thetaOutside ? "end" : "start";
  const thetaLblX = thetaOutside ? arcEndX - 4 : x0 + (arcR + 14) * Math.cos(rad * 0.45);
  const thetaLblY = thetaOutside ? (rad >= 0 ? arcEndY - 6 : arcEndY + 15) : y0 - (arcR + 14) * Math.sin(rad * 0.45) + 4;

  // Hypotenuse |S| label outward from midpoint (or left of vertical leg when P = 0)
  const midX = (x0 + tipX) / 2;
  const midY = (y0 + yQ) / 2;
  const sAnchor = w === 0 || midX >= 132 ? "end" : "start";
  const sOffsetX = w === 0 ? -12 : midX >= 132 ? -10 : 10;
  const sOffsetY = w === 0 ? 4 : yQ <= y0 ? -10 : 16;
  const sLblX = clamp(midX + sOffsetX, 24, RIGHT_MARGIN - 20);
  const sLblY = clamp(midY + sOffsetY, 54, 214);

  // Reduction bracket visibility
  const showDeltaQ = hasCorr && Math.abs(yCorr - yQ) >= 16;
  const qLabelX = tipX + (showDeltaQ ? 26 : 12);

  // Place Q and Q' labels to the right of the vertical leg with guaranteed vertical separation
  let qLblY = Math.abs(yQ - y0) >= 8 ? (y0 + yQ) / 2 + 4 : y0 - 10;
  let qCorrLblY = (y0 + yCorr) / 2 + 4;
  if (hasCorr) {
    const qIdeal = yQ <= yCorr ? (yQ <= y0 ? yQ + 14 : (y0 + yQ) / 2 + 4) : (yQ >= y0 ? yQ - 8 : (y0 + yQ) / 2 + 4);
    const corrIdeal = yCorr < yQ ? (yCorr <= y0 ? yCorr + 14 : (y0 + yCorr) / 2 + 4) : (yCorr >= y0 ? yCorr - 8 : (y0 + yCorr) / 2 + 4);
    qLblY = qIdeal;
    qCorrLblY = corrIdeal;
    if (Math.abs(qCorrLblY - qLblY) < 20) {
      if (yQ <= yCorr) {
        qLblY = clamp(qLblY, 58, 190);
        qCorrLblY = clamp(qLblY + 20, 78, 212);
      } else {
        qCorrLblY = clamp(qCorrLblY, 58, 190);
        qLblY = clamp(qCorrLblY + 20, 78, 212);
      }
    }
  }
  qLblY = clamp(qLblY, 58, 212);
  qCorrLblY = clamp(qCorrLblY, 58, 212);

  const pfDirection = Math.abs(safeQ) < 1e-12 ? "unity" : safeQ > 0 ? "lag" : "lead";
  const headerRight = spec.pfLabel ?? `PF = ${formatNum(pf, 3)} (${pfDirection})`;
  const qTag = Math.abs(safeQ) < 1e-12 ? "" : safeQ > 0 ? " (lag)" : " (lead)";
  const pText = spec.pLabel ?? (w > 0 ? `P = ${formatPower(safeP, "W")}` : "P = 0 W");
  const sText = spec.sLabel ?? `|S| = ${formatPower(sMag, "VA")}`;
  const qText = spec.qLabel ?? (hasCorr ? `Q = ${formatPower(safeQ, "var", true)}` : `Q = ${formatPower(safeQ, "var", true)}${qTag}`);
  const thetaText = spec.angleLabel ?? `θ=${formatNum(thetaDeg, 1)}°`;
  const corrQText = spec.correctedQLabel ?? `Q′ = ${formatPower(corrQ, "var", true)}`;
  const corrSText = spec.correctedSLabel ?? `|S′| = ${formatPower(sCorrMag, "VA")}`;

  return (
    <g>
      {/* Subtle coordinate guides */}
      <g stroke={RULE_SOFT} strokeWidth="1">
        <line x1="56" y1={y0} x2={RIGHT_MARGIN} y2={y0} />
        <line x1={x0} y1="38" x2={x0} y2="212" />
        <line x1={tipX} y1="38" x2={tipX} y2="212" />
      </g>

      {/* Header row */}
      <text x="56" y="24" textAnchor="start" fill={INK} fontFamily={MONO} fontSize="12" fontWeight="600">
        {spec.title ?? "POWER TRIANGLE"}
      </text>
      <text x={RIGHT_MARGIN} y="24" textAnchor="end" fill={ACCENT_INK} fontFamily={MONO} fontSize="11.5" fontWeight="600">
        {headerRight}
      </text>

      {/* Shaded triangle interiors */}
      {w > 0 && Math.abs(yQ - y0) > 1 ? (
        <polygon
          points={`${x0},${y0} ${tipX},${y0} ${tipX},${yQ}`}
          fill={hasCorr ? SIG : ACCENT}
          fillOpacity={hasCorr ? "0.09" : "0.12"}
        />
      ) : null}
      {hasCorr && w > 0 && Math.abs(yCorr - y0) > 1 ? (
        <polygon points={`${x0},${y0} ${tipX},${y0} ${tipX},${yCorr}`} fill={ACCENT} fillOpacity="0.14" />
      ) : null}

      {/* Baseline guide */}
      <line x1={x0 - 18} y1={y0} x2={tipX + 24} y2={y0} stroke={RULE} strokeWidth="1.2" />

      {/* Right-angle marker */}
      {showRightAngle ? (
        <path
          d={`M${tipX - sqSize} ${y0} V${y0 + sqSignY * sqSize} H${tipX}`}
          fill="none"
          stroke={FAINT}
          strokeWidth="1.3"
        />
      ) : null}

      {/* Angle arc(s) */}
      {showAngle ? (
        <g>
          <path
            d={`M${(x0 + arcR).toFixed(1)} ${y0.toFixed(1)} A${arcR.toFixed(1)} ${arcR.toFixed(1)} 0 0 ${rad > 0 ? 0 : 1} ${arcEndX.toFixed(1)} ${arcEndY.toFixed(1)}`}
            fill="none"
            stroke={hasCorr ? SIG : ACCENT}
            strokeWidth="1.8"
          />
          <text
            x={thetaLblX}
            y={thetaLblY}
            textAnchor={thetaAnchor}
            fill={hasCorr ? SIG : ACCENT_INK}
            stroke={PAPER}
            strokeWidth="3"
            paintOrder="stroke"
            fontFamily={MONO}
            fontSize="11"
            fontWeight="600"
          >
            {thetaText}
          </text>
        </g>
      ) : null}
      {showCorrAngle ? (
        <path
          d={`M${(x0 + arcRCorr).toFixed(1)} ${y0.toFixed(1)} A${arcRCorr.toFixed(1)} ${arcRCorr.toFixed(1)} 0 0 ${radCorr > 0 ? 0 : 1} ${arcCorrEndX.toFixed(1)} ${arcCorrEndY.toFixed(1)}`}
          fill="none"
          stroke={ACCENT}
          strokeWidth="1.6"
          strokeDasharray="3 2"
        />
      ) : null}

      {/* Primary Q vertical leg */}
      {Math.abs(yQ - y0) > 0.5 ? (
        <line x1={tipX} y1={y0} x2={tipX} y2={yQ} stroke={qColor} strokeWidth="2.4" strokeLinecap="round" />
      ) : null}

      {/* Primary |S| hypotenuse */}
      {w > 0 || Math.abs(yQ - y0) > 0.5 ? (
        <line
          x1={x0}
          y1={y0}
          x2={tipX}
          y2={yQ}
          stroke={hasCorr ? SIG : ACCENT}
          strokeWidth={hasCorr ? "2.1" : "2.7"}
          strokeLinecap="round"
        />
      ) : null}

      {/* Real power P horizontal base */}
      {w > 0 ? (
        <line x1={x0} y1={y0} x2={tipX} y2={y0} stroke={INK} strokeWidth="2.5" strokeLinecap="round" />
      ) : null}

      {/* Optional dashed corrected triangle */}
      {hasCorr ? (
        <g>
          {Math.abs(yCorr - y0) > 0.5 ? (
            <line
              x1={tipX}
              y1={y0}
              x2={tipX}
              y2={yCorr}
              stroke={ACCENT}
              strokeWidth="2.6"
              strokeDasharray="5 3"
              strokeLinecap="round"
            />
          ) : null}
          <line
            x1={x0}
            y1={y0}
            x2={tipX}
            y2={yCorr}
            stroke={ACCENT}
            strokeWidth="2.6"
            strokeDasharray="6 4"
            strokeLinecap="round"
          />
          <circle cx={tipX} cy={yCorr} r="4.2" fill={ACCENT} stroke={PAPER} strokeWidth="1.5" />
          {showDeltaQ ? (
            <g>
              <line
                x1={tipX + 12}
                y1={yQ}
                x2={tipX + 12}
                y2={yCorr + (yCorr > yQ ? -5 : 5)}
                stroke={PWR}
                strokeWidth="1.8"
              />
              <polygon
                points={
                  yCorr > yQ
                    ? `${tipX + 8.5},${yCorr - 6} ${tipX + 15.5},${yCorr - 6} ${tipX + 12},${yCorr}`
                    : `${tipX + 8.5},${yCorr + 6} ${tipX + 15.5},${yCorr + 6} ${tipX + 12},${yCorr}`
                }
                fill={PWR}
              />
            </g>
          ) : null}
        </g>
      ) : null}

      {/* Primary endpoint dot */}
      <circle
        cx={tipX}
        cy={yQ}
        r={hasCorr ? 3.8 : 4.4}
        fill={hasCorr ? PAPER : ACCENT}
        stroke={hasCorr ? SIG : PAPER}
        strokeWidth={hasCorr ? 2 : 1.5}
      />

      {/* Clean mono labels */}
      {w > 0 ? (
        <text
          x={pLabelX}
          y={pLabelY}
          textAnchor="middle"
          fill={INK}
          stroke={PAPER}
          strokeWidth="3.5"
          paintOrder="stroke"
          fontFamily={MONO}
          fontSize="11.5"
          fontWeight="600"
        >
          {pText}
        </text>
      ) : (
        <text x={x0} y={y0 + 18} textAnchor="middle" fill={INK} fontFamily={MONO} fontSize="11" fontWeight="600">
          {pText}
        </text>
      )}

      {Math.abs(yQ - y0) > 1 ? (
        <text
          x={sLblX}
          y={sLblY}
          textAnchor={sAnchor}
          fill={hasCorr ? SIG : ACCENT_INK}
          stroke={PAPER}
          strokeWidth="3"
          paintOrder="stroke"
          fontFamily={MONO}
          fontSize="11.5"
          fontWeight="600"
        >
          {sText}
        </text>
      ) : null}

      <text
        x={qLabelX}
        y={qLblY}
        textAnchor="start"
        fill={qTextColor}
        stroke={PAPER}
        strokeWidth="3"
        paintOrder="stroke"
        fontFamily={MONO}
        fontSize="11.5"
        fontWeight="600"
      >
        {qText}
      </text>

      {hasCorr ? (
        <g>
          <text
            x={qLabelX}
            y={qCorrLblY}
            textAnchor="start"
            fill={ACCENT_INK}
            stroke={PAPER}
            strokeWidth="3"
            paintOrder="stroke"
            fontFamily={MONO}
            fontSize="11.5"
            fontWeight="600"
          >
            {corrQText}
          </text>
          <text x={RIGHT_MARGIN} y="42" textAnchor="end" fill={INK} fontFamily={MONO} fontSize="11" fontWeight="600">
            {corrSText}
          </text>
        </g>
      ) : null}
    </g>
  );
}
