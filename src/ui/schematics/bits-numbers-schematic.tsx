export interface BitGridSpec {
  title: string;
  bits: (0 | 1)[];
  signed?: boolean;
  highlightMask?: boolean[];
  caption?: string;
}

const TRAY_X = 34;
const TRAY_Y = 46;
const TRAY_W = 572;
const TRAY_H = 136;
const INNER_W = 520;
const CENTER_X = 320;
const BOX_H = 46;
const BOX_Y = 96;

function formatPlaceWeight(power: number, negate: boolean, compact: boolean): string {
  const prefix = negate ? "−" : "";
  if (compact && power >= 10) {
    return `${prefix}2^${power}`;
  }
  return `${prefix}${2 ** power}`;
}

export function BitGridSchematic({ spec }: { spec: BitGridSpec }) {
  const bits = spec.bits;
  const n = bits.length;

  if (n === 0) {
    return (
      <g>
        <text x="36" y="31" textAnchor="start" fill="var(--ink)" fontFamily="var(--mono)" fontSize="12.5" fontWeight="600">
          {spec.title}
        </text>
        <rect x={TRAY_X} y={TRAY_Y} width={TRAY_W} height={TRAY_H} rx="14" fill="var(--paper)" stroke="var(--rule)" strokeWidth="1.3" />
        <text x={CENTER_X} y="118" textAnchor="middle" fill="var(--ink-3)" fontFamily="var(--mono)" fontSize="12">
          (no bits)
        </text>
        {spec.caption ? (
          <text x={CENTER_X} y="208" textAnchor="middle" fill="var(--ink)" fontFamily="var(--mono)" fontSize="11.5">
            {spec.caption}
          </text>
        ) : null}
      </g>
    );
  }

  const gap = n <= 8 ? 10 : n <= 12 ? 7 : 5;
  const nibbleExtra = n <= 8 ? 12 : n <= 12 ? 9 : 6;

  // Compute nibble gap positions counting from LSB (rightmost bit is index n - 1)
  const gapAfter: number[] = [];
  let totalGapW = 0;
  for (let i = 0; i < n - 1; i++) {
    const bitsRight = n - 1 - i;
    const isNibble = bitsRight % 4 === 0;
    const stepGap = isNibble ? gap + nibbleExtra : gap;
    gapAfter.push(stepGap);
    totalGapW += stepGap;
  }

  const boxW = Math.max(18, Math.min(54, Math.floor((INNER_W - totalGapW) / n)));
  const totalW = n * boxW + totalGapW;
  const startX = CENTER_X - totalW / 2;

  const boxes: {
    index: number;
    bit: 0 | 1;
    x: number;
    cx: number;
    power: number;
    isMsb: boolean;
    isLsb: boolean;
    isSignedMsb: boolean;
    highlighted: boolean;
    nibbleBoundaryX?: number;
  }[] = [];

  const hasMask = spec.highlightMask !== undefined;
  let curX = startX;
  for (let i = 0; i < n; i++) {
    const bit = bits[i]!;
    const cx = curX + boxW / 2;
    const power = n - 1 - i;
    const isMsb = i === 0;
    const isLsb = i === n - 1;
    const isSignedMsb = isMsb && Boolean(spec.signed);
    const highlighted = hasMask ? Boolean(spec.highlightMask?.[i]) : bit === 1;
    const stepGap = gapAfter[i];
    const bitsRight = n - 1 - i;
    const nibbleBoundaryX = stepGap !== undefined && bitsRight % 4 === 0 ? curX + boxW + stepGap / 2 : undefined;

    boxes.push({
      index: i,
      bit,
      x: curX,
      cx,
      power,
      isMsb,
      isLsb,
      isSignedMsb,
      highlighted,
      nibbleBoundaryX,
    });

    if (stepGap !== undefined) {
      curX += boxW + stepGap;
    }
  }

  const compactWeights = boxW < 34;
  const weightFontSize = boxW < 30 ? 8.5 : boxW < 40 ? 9.5 : 11;
  const bitFontSize = boxW < 30 ? 13.5 : boxW < 40 ? 15.5 : 18;
  const idxFontSize = boxW < 34 ? 8.5 : 9.5;
  const showModeTag = spec.title.length <= 50;

  return (
    <g>
      {/* Header row */}
      <text x="36" y="31" textAnchor="start" fill="var(--ink)" fontFamily="var(--mono)" fontSize="12.5" fontWeight="600">
        {spec.title}
      </text>
      {showModeTag ? (
        <text x="604" y="31" textAnchor="end" fill="var(--ink-3)" fontFamily="var(--mono)" fontSize="10.5">
          {`${n}-BIT · ${spec.signed ? "SIGNED" : "UNSIGNED"}`}
        </text>
      ) : null}

      {/* Register tray */}
      <rect x={TRAY_X} y={TRAY_Y} width={TRAY_W} height={TRAY_H} rx="14" fill="var(--paper)" stroke="var(--rule)" strokeWidth="1.3" />

      {/* MSB / LSB endpoints */}
      {n === 1 ? (
        <text x={boxes[0]!.cx} y="65" textAnchor="middle" fill="var(--ink-3)" fontFamily="var(--mono)" fontSize="9.5" fontWeight="600">
          {spec.signed ? "SIGN" : "LSB"}
        </text>
      ) : (
        <>
          <text
            x={boxes[0]!.cx}
            y="65"
            textAnchor="middle"
            fill={spec.signed ? "var(--k-pwr)" : "var(--ink-3)"}
            fontFamily="var(--mono)"
            fontSize="9.5"
            fontWeight="600"
          >
            MSB
          </text>
          <text x={boxes[n - 1]!.cx} y="65" textAnchor="middle" fill="var(--ink-3)" fontFamily="var(--mono)" fontSize="9.5" fontWeight="600">
            LSB
          </text>
        </>
      )}

      {/* Nibble boundary hairlines */}
      {boxes.map((b) =>
        b.nibbleBoundaryX !== undefined ? (
          <line
            key={`nib-${b.index}`}
            x1={b.nibbleBoundaryX}
            y1="74"
            x2={b.nibbleBoundaryX}
            y2="168"
            stroke="var(--rule)"
            strokeWidth="1.2"
            strokeDasharray="3 3"
          />
        ) : null,
      )}

      {/* Place weights, bit boxes, and bit index labels */}
      {boxes.map((b) => {
        const weightLabel = formatPlaceWeight(b.power, b.isSignedMsb, compactWeights);
        const weightColor = b.isSignedMsb ? "var(--k-pwr)" : b.highlighted ? "var(--accent-ink)" : "var(--ink-3)";
        const boxFill = b.highlighted ? "var(--accent-soft)" : "var(--paper-hi)";
        const boxStroke = b.highlighted ? "var(--accent)" : b.bit === 1 ? "var(--ink)" : "var(--rule)";
        const boxStrokeW = b.highlighted ? "2" : b.bit === 1 ? "1.6" : "1.3";
        const digitColor = b.highlighted ? "var(--accent-ink)" : b.bit === 1 ? "var(--ink)" : "var(--ink-3)";

        return (
          <g key={`bit-${b.index}`}>
            <text
              x={b.cx}
              y="86"
              textAnchor="middle"
              fill={weightColor}
              fontFamily="var(--mono)"
              fontSize={weightFontSize}
              fontWeight={b.isSignedMsb || b.highlighted ? "600" : "400"}
            >
              {weightLabel}
            </text>

            <rect
              x={b.x}
              y={BOX_Y}
              width={boxW}
              height={BOX_H}
              rx={boxW < 32 ? 6 : 8}
              fill={boxFill}
              stroke={boxStroke}
              strokeWidth={boxStrokeW}
            />

            <text
              x={b.cx}
              y={BOX_Y + BOX_H / 2 + bitFontSize * 0.35}
              textAnchor="middle"
              fill={digitColor}
              fontFamily="var(--mono)"
              fontSize={bitFontSize}
              fontWeight={b.highlighted || b.bit === 1 ? "600" : "500"}
            >
              {b.bit}
            </text>

            <text
              x={b.cx}
              y={BOX_Y + BOX_H + 19}
              textAnchor="middle"
              fill="var(--ink-3)"
              fontFamily="var(--mono)"
              fontSize={idxFontSize}
            >
              {boxW < 34 ? `${b.power}` : `b${b.power}`}
            </text>
          </g>
        );
      })}

      {/* Optional caption */}
      {spec.caption ? (
        <text x={CENTER_X} y="208" textAnchor="middle" fill="var(--ink)" fontFamily="var(--mono)" fontSize="11.5">
          {spec.caption}
        </text>
      ) : null}
    </g>
  );
}
