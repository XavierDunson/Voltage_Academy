import { formatNum } from "../../lib/format";

const INK = "var(--ink)";
const FAINT = "var(--ink-3)";
const RULE = "var(--rule)";
const BG = "var(--paper)";
const PAPER = "var(--paper-hi)";
const ACCENT = "var(--accent)";
const ACCENT_INK = "var(--accent-ink)";
const MONO = "var(--mono)";

export interface SlopeWaveSpec {
  points: [number, number][];
  yLabel: string;
  highlightSegment?: number;
  partLabel?: string;
}

interface Pt {
  index: number;
  t: number;
  val: number;
  x: number;
  y: number;
}

function pointToSegDist(px: number, py: number, ax: number, ay: number, bx: number, by: number): number {
  const dx = bx - ax;
  const dy = by - ay;
  const lenSq = dx * dx + dy * dy;
  if (lenSq === 0) return Math.hypot(px - ax, py - ay);
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / lenSq));
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
}

export function SlopeWaveSchematic({ spec }: { spec: SlopeWaveSpec }) {
  const gx = 78;
  const gy = 34;
  const gw = 508;
  const gh = 152;
  const padX = 28;
  const padTop = 24;
  const padBot = 22;
  const plotLeft = gx + padX;
  const plotRight = gx + gw - padX;
  const plotW = plotRight - plotLeft;
  const plotTop = gy + padTop;
  const plotBot = gy + gh - padBot;
  const plotH = plotBot - plotTop;

  const pts = spec.points;
  const tVals = pts.map(([t]) => t);
  const yVals = pts.map(([, v]) => v);

  const rawTMin = tVals.length ? Math.min(...tVals) : 0;
  const rawTMax = tVals.length ? Math.max(...tVals) : 1;
  const tSpan = rawTMax - rawTMin || 1;

  const rawYMin = yVals.length ? Math.min(...yVals) : 0;
  const rawYMax = yVals.length ? Math.max(...yVals) : 1;
  const includeZero =
    (rawYMin >= 0 && rawYMin <= rawYMax * 0.65) ||
    (rawYMax <= 0 && Math.abs(rawYMax) <= Math.abs(rawYMin) * 0.65) ||
    rawYMin === rawYMax;

  let yMin = includeZero ? Math.min(0, rawYMin) : rawYMin;
  let yMax = includeZero ? Math.max(0, rawYMax) : rawYMax;
  if (yMax === yMin) {
    yMin -= 1;
    yMax += 1;
  }
  const ySpan = yMax - yMin;

  const mapX = (t: number) => (pts.length <= 1 ? (plotLeft + plotRight) / 2 : plotLeft + ((t - rawTMin) / tSpan) * plotW);
  const mapY = (v: number) => plotBot - ((v - yMin) / ySpan) * plotH;

  const mapped: Pt[] = pts.map(([t, val], index) => ({
    index,
    t,
    val,
    x: mapX(t),
    y: mapY(val),
  }));

  const hi =
    spec.highlightSegment !== undefined &&
    Number.isInteger(spec.highlightSegment) &&
    spec.highlightSegment >= 0 &&
    spec.highlightSegment < mapped.length - 1
      ? spec.highlightSegment
      : undefined;

  // Horizontal grid lines
  const hRows = [0, 0.25, 0.5, 0.75, 1];
  const zeroY = yMin <= 0 && yMax >= 0 ? mapY(0) : null;

  // Y-axis ticks (max, 0 or midpoint, min), filtered to prevent crowding
  const rawYTicks = yMin < 0 && yMax > 0 ? [yMax, 0, yMin] : [yMax, (yMin + yMax) / 2, yMin];
  const yTicks: { val: number; y: number; isZero: boolean }[] = [];
  for (const val of rawYTicks) {
    const y = mapY(val);
    if (yTicks.some((existing) => Math.abs(existing.y - y) < 16)) continue;
    yTicks.push({ val, y, isZero: Math.abs(val) < 1e-9 });
  }

  // Unique vertical guides and X-axis tick labels
  const uniqueTs: { t: number; x: number }[] = [];
  for (const p of mapped) {
    if (!uniqueTs.some((u) => Math.abs(u.t - p.t) < 1e-9)) {
      uniqueTs.push({ t: p.t, x: p.x });
    }
  }
  const xTicks: { t: number; x: number }[] = [];
  for (let i = 0; i < uniqueTs.length; i++) {
    const cur = uniqueTs[i]!;
    const isLast = i === uniqueTs.length - 1;
    const prev = xTicks.at(-1);
    if (prev && Math.abs(cur.x - prev.x) < 30) {
      if (isLast) xTicks[xTicks.length - 1] = cur;
      continue;
    }
    xTicks.push(cur);
  }

  // Clearance-based placement for point coordinate labels so labels stay inside the box and clear of segments
  const pointLabels: {
    x: number;
    y: number;
    anchor: "start" | "middle" | "end";
    text: string;
    active: boolean;
    xMin: number;
    xMax: number;
    cy: number;
  }[] = [];

  for (let i = 0; i < mapped.length; i++) {
    const p = mapped[i]!;
    const active = hi !== undefined && (i === hi || i === hi + 1);
    const text = `(${formatNum(p.t)}, ${formatNum(p.val)})`;
    const width = Math.max(36, text.length * 6.4);

    const candidates: { anchor: "start" | "middle" | "end"; dx: number; dy: number }[] = [
      { anchor: "middle", dx: 0, dy: -10 },
      { anchor: "middle", dx: 0, dy: 16 },
      { anchor: "start", dx: 7, dy: -10 },
      { anchor: "start", dx: 7, dy: 15 },
      { anchor: "end", dx: -7, dy: -10 },
      { anchor: "end", dx: -7, dy: 15 },
    ];

    let best = candidates[0]!;
    let bestScore = -Infinity;

    for (const cand of candidates) {
      const lx = p.x + cand.dx;
      const ly = p.y + cand.dy;
      const cy = ly - 3.5;
      const xMin = cand.anchor === "start" ? lx : cand.anchor === "end" ? lx - width : lx - width / 2;
      const xMax = xMin + width;

      // Reject or heavily penalize escaping the plot box
      if (xMin < gx + 4 || xMax > gx + gw - 4 || cy - 6 < gy + 3 || cy + 6 > gy + gh - 3) {
        continue;
      }

      // Measure minimum clearance from all plotted segments across 3 horizontal samples of the label box
      let minSegDist = Infinity;
      const sampleXs = [xMin + 3, (xMin + xMax) / 2, xMax - 3];
      for (let s = 0; s < mapped.length - 1; s++) {
        const a = mapped[s]!;
        const b = mapped[s + 1]!;
        for (const sx of sampleXs) {
          const d = pointToSegDist(sx, cy, a.x, a.y, b.x, b.y);
          if (d < minSegDist) minSegDist = d;
        }
      }

      // Check clearance from vertex dots
      for (const dot of mapped) {
        for (const sx of sampleXs) {
          const d = Math.hypot(sx - dot.x, cy - dot.y);
          if (d < minSegDist) minSegDist = d;
        }
      }

      // Penalize overlapping any previously placed label
      let overlapPenalty = 0;
      for (const prev of pointLabels) {
        const xOverlap = Math.min(xMax, prev.xMax) - Math.max(xMin, prev.xMin);
        const yOverlap = 13 - Math.abs(cy - prev.cy);
        if (xOverlap > -4 && yOverlap > 0) overlapPenalty += 80;
      }

      const preferCentered = cand.anchor === "middle" ? 0.5 : 0;
      const score = Math.min(minSegDist, 24) - overlapPenalty + preferCentered;
      if (score > bestScore) {
        bestScore = score;
        best = cand;
      }
    }

    const lx = p.x + best.dx;
    const ly = p.y + best.dy;
    const xMin = best.anchor === "start" ? lx : best.anchor === "end" ? lx - width : lx - width / 2;
    pointLabels.push({
      x: lx,
      y: ly,
      anchor: best.anchor,
      text,
      active,
      xMin,
      xMax: xMin + width,
      cy: ly - 3.5,
    });
  }

  const hiStart = hi !== undefined ? mapped[hi] : undefined;
  const hiEnd = hi !== undefined ? mapped[hi + 1] : undefined;
  const polylinePoints = mapped.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");

  return (
    <g>
      {/* Header labels */}
      <text x={gx} y="22" fill={INK} fontSize="12" fontWeight="600" fontFamily={MONO}>
        {spec.yLabel}
      </text>
      {spec.partLabel ? (
        <text x={gx + gw} y="22" textAnchor="end" fill={ACCENT_INK} fontSize="12" fontWeight="600" fontFamily={MONO}>
          {spec.partLabel}
        </text>
      ) : null}

      {/* Gridded plot frame */}
      <rect x={gx} y={gy} width={gw} height={gh} rx="8" fill={BG} stroke={INK} strokeOpacity="0.4" strokeWidth="1.3" />

      {/* Horizontal grid lines */}
      <g stroke={INK} strokeOpacity="0.12" strokeWidth="1">
        {hRows.map((frac, idx) => {
          const y = plotTop + frac * plotH;
          return <line key={`hg-${idx}`} x1={gx} y1={y} x2={gx + gw} y2={y} />;
        })}
      </g>

      {/* Vertical breakpoint grid guides */}
      <g stroke={RULE} strokeWidth="1" strokeDasharray="3 3">
        {uniqueTs.map((u, idx) => (
          <line key={`vg-${idx}`} x1={u.x} y1={gy} x2={u.x} y2={gy + gh} />
        ))}
      </g>

      {/* Zero reference axis when 0 is within range */}
      {zeroY !== null ? (
        <line x1={gx} y1={zeroY} x2={gx + gw} y2={zeroY} stroke={INK} strokeOpacity="0.46" strokeWidth="1.4" />
      ) : null}

      {/* Y-axis ticks & labels */}
      {yTicks.map((tick, idx) => (
        <g key={`yt-${idx}`}>
          <line x1={gx - 4} y1={tick.y} x2={gx} y2={tick.y} stroke={INK} strokeOpacity="0.45" strokeWidth="1.2" />
          <text
            x={gx - 10}
            y={tick.y + 4}
            textAnchor="end"
            fill={tick.isZero ? INK : FAINT}
            fontWeight={tick.isZero ? "600" : "400"}
            fontSize="11"
            fontFamily={MONO}
          >
            {formatNum(tick.val)}
          </text>
        </g>
      ))}

      {/* X-axis ticks & labels */}
      {xTicks.map((tick, idx) => (
        <g key={`xt-${idx}`}>
          <line x1={tick.x} y1={gy + gh} x2={tick.x} y2={gy + gh + 4} stroke={INK} strokeOpacity="0.45" strokeWidth="1.2" />
          <text x={tick.x} y={gy + gh + 17} textAnchor="middle" fill={FAINT} fontSize="11" fontFamily={MONO}>
            {formatNum(tick.t)}
          </text>
        </g>
      ))}
      <text x={gx + gw} y={gy + gh + 34} textAnchor="end" fill={FAINT} fontSize="11" fontFamily={MONO}>
        time (ms)
      </text>

      {/* Optional slope triangle guide on highlighted segment */}
      {hiStart && hiEnd && Math.abs(hiEnd.x - hiStart.x) > 16 && Math.abs(hiEnd.y - hiStart.y) > 8 ? (
        <path
          d={`M${hiStart.x.toFixed(1)} ${hiStart.y.toFixed(1)} H${hiEnd.x.toFixed(1)} V${hiEnd.y.toFixed(1)}`}
          fill="none"
          stroke={ACCENT}
          strokeOpacity="0.55"
          strokeWidth="1.5"
          strokeDasharray="4 3"
        />
      ) : null}

      {/* Piecewise polyline */}
      {mapped.length >= 2 ? (
        <polyline
          points={polylinePoints}
          fill="none"
          stroke={INK}
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ) : null}

      {/* Highlighted segment */}
      {hiStart && hiEnd ? (
        <line
          x1={hiStart.x}
          y1={hiStart.y}
          x2={hiEnd.x}
          y2={hiEnd.y}
          stroke={ACCENT}
          strokeWidth="3.2"
          strokeLinecap="round"
        />
      ) : null}

      {/* Breakpoint dots */}
      {mapped.map((p) => {
        const active = hi !== undefined && (p.index === hi || p.index === hi + 1);
        return (
          <circle
            key={`pt-${p.index}`}
            cx={p.x}
            cy={p.y}
            r={active ? 4.8 : 3.8}
            fill={PAPER}
            stroke={active ? ACCENT : INK}
            strokeWidth={active ? 2.4 : 1.8}
          />
        );
      })}

      {/* Point coordinate labels */}
      {pointLabels.map((lbl, idx) => (
        <text
          key={`lbl-${idx}`}
          x={lbl.x}
          y={lbl.y}
          textAnchor={lbl.anchor}
          fill={lbl.active ? ACCENT_INK : INK}
          fontSize="10.5"
          fontWeight={lbl.active ? "600" : "500"}
          fontFamily={MONO}
        >
          {lbl.text}
        </text>
      ))}
    </g>
  );
}
