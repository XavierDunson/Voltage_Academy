import { formatNum } from "../../lib/format";

export type AreaCurvePoint = [number, number] | { t: number; y: number };

export interface AreaCurveSpec {
  points: AreaCurvePoint[];
  yLabel: string;
  areaLabel?: string;
  partLabel?: string;
}

const LEFT = 86;
const RIGHT = 582;
const TOP = 42;
const BOTTOM = 186;
const PLOT_W = RIGHT - LEFT;
const PLOT_H = BOTTOM - TOP;

function toTuple(point: AreaCurvePoint): [number, number] {
  return Array.isArray(point) ? point : [point.t, point.y];
}

function interpolateY(points: [number, number][], targetX: number): number {
  if (points.length === 0) return 0;
  if (points.length === 1 || targetX <= points[0]![0]) return points[0]![1];
  for (let i = 1; i < points.length; i++) {
    const [x0, y0] = points[i - 1]!;
    const [x1, y1] = points[i]!;
    if (targetX <= x1) {
      if (x1 === x0) return (y0 + y1) / 2;
      const t = (targetX - x0) / (x1 - x0);
      return y0 + t * (y1 - y0);
    }
  }
  return points[points.length - 1]![1];
}

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

export function AreaCurveSchematic({ spec }: { spec: AreaCurveSpec }) {
  const pts = spec.points
    .map(toTuple)
    .filter(([x, y]) => Number.isFinite(x) && Number.isFinite(y));

  if (pts.length === 0) {
    return (
      <g>
        <line x1={LEFT - 4} y1={BOTTOM} x2={RIGHT + 12} y2={BOTTOM} stroke="var(--ink)" strokeOpacity="0.68" strokeWidth="1.6" />
        <line x1={LEFT} y1={TOP - 6} x2={LEFT} y2={BOTTOM + 4} stroke="var(--ink)" strokeOpacity="0.58" strokeWidth="1.5" />
        <text x={LEFT} y="24" textAnchor="start" fill="var(--ink)" fontFamily="var(--mono)" fontSize="12" fontWeight="600">
          {spec.yLabel}
        </text>
        {spec.partLabel ? (
          <text x={RIGHT} y="24" textAnchor="end" fill="var(--ink-3)" fontFamily="var(--mono)" fontSize="11.5">
            {spec.partLabel}
          </text>
        ) : null}
      </g>
    );
  }

  const xs = pts.map(([x]) => x);
  const ys = pts.map(([, y]) => y);
  const xMin = Math.min(...xs);
  const xMax = Math.max(...xs);
  const yDataMin = Math.min(...ys);
  const yDataMax = Math.max(...ys);

  let domXMin = xMin;
  let domXMax = xMax;
  if (xMax === xMin) {
    domXMin = xMin > 0 ? 0 : xMin - 1;
    domXMax = xMax + 1;
  } else if (xMin >= 0 && xMin <= xMax - xMin) {
    domXMin = 0;
  }

  const rawYMin = Math.min(0, yDataMin);
  const rawYMax = Math.max(0, yDataMax);
  const domYMin = rawYMin === 0 && rawYMax === 0 ? 0 : rawYMin < 0 ? rawYMin * 1.12 : 0;
  const domYMax = rawYMin === 0 && rawYMax === 0 ? 1 : rawYMax > 0 ? rawYMax * 1.12 : 0;

  const xSpan = domXMax - domXMin || 1;
  const ySpan = domYMax - domYMin || 1;

  const mapX = (x: number) => LEFT + ((x - domXMin) / xSpan) * PLOT_W;
  const mapY = (y: number) => BOTTOM - ((y - domYMin) / ySpan) * PLOT_H;
  const yZero = mapY(0);

  const firstPt = pts[0]!;
  const lastPt = pts[pts.length - 1]!;

  const tracePoints = pts.map(([x, y]) => `${mapX(x).toFixed(1)},${mapY(y).toFixed(1)}`).join(" ");

  // Split curve at y=0 crossings so positive and negative lobes shade without self-intersecting
  const lobePolygons: string[] = [];
  if (pts.length >= 2) {
    let curLobe: [number, number][] = [pts[0]!];
    for (let i = 1; i < pts.length; i++) {
      const [x0, y0] = pts[i - 1]!;
      const [x1, y1] = pts[i]!;
      if ((y0 > 0 && y1 < 0) || (y0 < 0 && y1 > 0)) {
        const t = y0 / (y0 - y1);
        const xCross = x0 + t * (x1 - x0);
        curLobe.push([xCross, 0]);
        lobePolygons.push(
          [
            [mapX(curLobe[0]![0]), yZero],
            ...curLobe.map(([x, y]): [number, number] => [mapX(x), mapY(y)]),
            [mapX(xCross), yZero],
          ]
            .map(([px, py]) => `${px.toFixed(1)},${py.toFixed(1)}`)
            .join(" "),
        );
        curLobe = [[xCross, 0], [x1, y1]];
      } else {
        curLobe.push([x1, y1]);
      }
    }
    if (curLobe.length >= 2) {
      lobePolygons.push(
        [
          [mapX(curLobe[0]![0]), yZero],
          ...curLobe.map(([x, y]): [number, number] => [mapX(x), mapY(y)]),
          [mapX(curLobe[curLobe.length - 1]![0]), yZero],
        ]
          .map(([px, py]) => `${px.toFixed(1)},${py.toFixed(1)}`)
          .join(" "),
      );
    }
  }

  const xTickValues: number[] = [];
  const baseSteps = [0, 0.25, 0.5, 0.75, 1];
  const endpointVals = [firstPt[0], lastPt[0]].filter((v, idx, arr) => arr.indexOf(v) === idx);
  for (const val of endpointVals) xTickValues.push(val);
  for (const frac of baseSteps) {
    const candidate = domXMin + frac * xSpan;
    const cx = mapX(candidate);
    const tooClose = xTickValues.some((existing) => Math.abs(mapX(existing) - cx) < 38);
    if (!tooClose) xTickValues.push(candidate);
  }
  xTickValues.sort((a, b) => a - b);

  const yTickCandidates = [0];
  if (yDataMax > 0) yTickCandidates.push(0.5 * yDataMax, yDataMax);
  if (yDataMin < 0) yTickCandidates.push(0.5 * yDataMin, yDataMin);
  const yTickValues: number[] = [];
  for (const val of yTickCandidates) {
    const py = mapY(val);
    if (!yTickValues.some((existing) => Math.abs(mapY(existing) - py) < 16)) {
      yTickValues.push(val);
    }
  }

  // Area-weighted horizontal centroid so areaLabel rests in the roomiest region of the shaded shape
  let weightSum = 0;
  let weightedX = 0;
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1]!;
    const [x1, y1] = pts[i]!;
    const w = Math.abs(x1 - x0) * ((Math.abs(y0) + Math.abs(y1)) / 2);
    weightSum += w;
    weightedX += w * ((x0 + x1) / 2);
  }
  const midDataX = weightSum > 0 ? weightedX / weightSum : (firstPt[0] + lastPt[0]) / 2;
  const midCurveY = mapY(interpolateY(pts, midDataX));
  const areaLabelX = clamp(mapX(midDataX), LEFT + 64, RIGHT - 64);
  const areaLabelY = clamp((yZero + midCurveY) / 2, TOP + 16, BOTTOM - 14);
  const pillW = spec.areaLabel ? Math.max(58, spec.areaLabel.length * 7.2 + 18) : 0;

  return (
    <g>
      {/* Subtle coordinate grid */}
      <g stroke="var(--rule-soft)" strokeWidth="1">
        {xTickValues.map((val, idx) => {
          const px = mapX(val);
          if (Math.abs(px - LEFT) < 1) return null;
          return <line key={`gx-${idx}`} x1={px} y1={TOP} x2={px} y2={BOTTOM} />;
        })}
        {yTickValues.map((val, idx) => {
          const py = mapY(val);
          if (Math.abs(py - yZero) < 1) return null;
          return <line key={`gy-${idx}`} x1={LEFT} y1={py} x2={RIGHT} y2={py} />;
        })}
      </g>

      {/* Shaded area under the curve */}
      {lobePolygons.map((poly, idx) => (
        <polygon key={`lobe-${idx}`} points={poly} fill="var(--accent-soft)" />
      ))}

      {/* Vertical dashed boundary drops at start and end */}
      {Math.abs(firstPt[1]) > 0 ? (
        <line
          x1={mapX(firstPt[0])}
          y1={mapY(firstPt[1])}
          x2={mapX(firstPt[0])}
          y2={yZero}
          stroke="var(--accent)"
          strokeOpacity="0.55"
          strokeWidth="1.4"
          strokeDasharray="4 3"
        />
      ) : null}
      {pts.length >= 2 && Math.abs(lastPt[1]) > 0 ? (
        <line
          x1={mapX(lastPt[0])}
          y1={mapY(lastPt[1])}
          x2={mapX(lastPt[0])}
          y2={yZero}
          stroke="var(--accent)"
          strokeOpacity="0.55"
          strokeWidth="1.4"
          strokeDasharray="4 3"
        />
      ) : null}

      {/* Baseline and y-axis */}
      <line x1={LEFT - 4} y1={yZero} x2={RIGHT + 12} y2={yZero} stroke="var(--ink)" strokeOpacity="0.68" strokeWidth="1.6" strokeLinecap="round" />
      <line x1={LEFT} y1={TOP - 6} x2={LEFT} y2={BOTTOM + 4} stroke="var(--ink)" strokeOpacity="0.58" strokeWidth="1.5" strokeLinecap="round" />

      {/* Coordinate ticks and numeric labels */}
      {xTickValues.map((val, idx) => {
        const px = mapX(val);
        return (
          <g key={`xt-${idx}`}>
            <line x1={px} y1={yZero - 3.5} x2={px} y2={yZero + 3.5} stroke="var(--ink)" strokeOpacity="0.55" strokeWidth="1.2" />
            <text x={px} y={BOTTOM + 18} textAnchor="middle" fill="var(--ink-3)" fontFamily="var(--mono)" fontSize="10.5">
              {formatNum(val)}
            </text>
          </g>
        );
      })}
      {yTickValues.map((val, idx) => {
        const py = mapY(val);
        return (
          <g key={`yt-${idx}`}>
            <line x1={LEFT - 3.5} y1={py} x2={LEFT + 3.5} y2={py} stroke="var(--ink)" strokeOpacity="0.55" strokeWidth="1.2" />
            <text x={LEFT - 9} y={py + 3.5} textAnchor="end" fill={val === 0 ? "var(--ink)" : "var(--ink-3)"} fontFamily="var(--mono)" fontSize="10.5">
              {formatNum(val)}
            </text>
          </g>
        );
      })}

      {/* Trace polyline and vertex markers */}
      {pts.length >= 2 ? (
        <polyline points={tracePoints} fill="none" stroke="var(--accent)" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
      ) : null}
      {(pts.length <= 10 ? pts : [firstPt, lastPt]).map(([x, y], idx) => (
        <circle
          key={`pt-${idx}`}
          cx={mapX(x)}
          cy={mapY(y)}
          r={pts.length === 1 ? 4.5 : 3.4}
          fill="var(--paper-hi)"
          stroke="var(--accent)"
          strokeWidth="2"
        />
      ))}

      {/* Labels: yLabel, partLabel, areaLabel */}
      <text x={LEFT} y="24" textAnchor="start" fill="var(--ink)" fontFamily="var(--mono)" fontSize="12" fontWeight="600">
        {spec.yLabel}
      </text>
      {spec.partLabel ? (
        <text x={RIGHT} y="24" textAnchor="end" fill="var(--ink-3)" fontFamily="var(--mono)" fontSize="11.5">
          {spec.partLabel}
        </text>
      ) : null}
      {spec.areaLabel ? (
        <g>
          <rect
            x={areaLabelX - pillW / 2}
            y={areaLabelY - 11}
            width={pillW}
            height="22"
            rx="6"
            fill="var(--paper-hi)"
            fillOpacity="0.92"
            stroke="var(--accent)"
            strokeOpacity="0.35"
          />
          <text x={areaLabelX} y={areaLabelY + 4} textAnchor="middle" fill="var(--accent-ink)" fontFamily="var(--mono)" fontSize="11.5" fontWeight="600">
            {spec.areaLabel}
          </text>
        </g>
      ) : null}
    </g>
  );
}
