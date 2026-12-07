import { useId, useMemo, useRef, useState } from "react";
import { fieldAt, potentialAt, type PointCharge } from "../course/em/physics";

const W = 640;
const H = 400;
const PAD = 36;

function toSvg(x: number, y: number) {
  return {
    sx: PAD + ((x + 0.5) / 1) * (W - 2 * PAD),
    sy: PAD + ((0.5 - y) / 1) * (H - 2 * PAD),
  };
}

function fromSvg(sx: number, sy: number) {
  const x = ((sx - PAD) / (W - 2 * PAD)) * 1 - 0.5;
  const y = 0.5 - ((sy - PAD) / (H - 2 * PAD)) * 1;
  return {
    x: Math.min(0.46, Math.max(-0.46, x)),
    y: Math.min(0.42, Math.max(-0.42, y)),
  };
}

function formatField(n: number): string {
  const a = Math.abs(n);
  if (a >= 1e6) return `${(n / 1e6).toFixed(2)} MN/C`;
  if (a >= 1e3) return `${(n / 1e3).toFixed(1)} kN/C`;
  return `${n.toFixed(0)} N/C`;
}

function formatVolt(n: number): string {
  const a = Math.abs(n);
  if (a >= 1e6) return `${(n / 1e6).toFixed(2)} MV`;
  if (a >= 1e3) return `${(n / 1e3).toFixed(1)} kV`;
  return `${n.toFixed(0)} V`;
}

export function ChargeLab({ emphasize = "field" }: { emphasize?: "field" | "potential" }) {
  const svgRef = useRef<SVGSVGElement>(null);
  const markerId = useId().replace(/:/g, "");
  const [q1, setQ1] = useState(2);
  const [q2, setQ2] = useState(-2);
  const [c1, setC1] = useState({ x: -0.22, y: 0 });
  const [c2, setC2] = useState({ x: 0.22, y: 0 });
  const [probe, setProbe] = useState({ x: 0, y: 0.18 });
  const [drag, setDrag] = useState<"c1" | "c2" | "probe" | null>(null);

  const charges: PointCharge[] = useMemo(
    () => [
      { ...c1, q: q1 * 1e-6 },
      { ...c2, q: q2 * 1e-6 },
    ],
    [c1, c2, q1, q2],
  );

  const reading = fieldAt(charges, probe.x, probe.y);
  const volts = potentialAt(charges, probe.x, probe.y);
  const mag = Math.hypot(reading.x, reading.y);

  function pointerPos(event: React.PointerEvent) {
    const svg = svgRef.current;
    if (!svg) return null;
    const ctm = svg.getScreenCTM();
    if (!ctm) return null;
    const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(ctm.inverse());
    return fromSvg(point.x, point.y);
  }

  function move(event: React.PointerEvent) {
    if (!drag) return;
    const pos = pointerPos(event);
    if (!pos) return;
    if (drag === "c1") setC1(pos);
    else if (drag === "c2") setC2(pos);
    else setProbe(pos);
  }

  const arrows = [];
  for (let ix = -3; ix <= 3; ix++) {
    for (let iy = -2; iy <= 2; iy++) {
      const x = ix * 0.12;
      const y = iy * 0.12;
      const sample = fieldAt(charges, x, y);
      const size = Math.hypot(sample.x, sample.y);
      if (size < 1) continue;
      const tooClose = charges.some((c) => Math.hypot(c.x - x, c.y - y) < 0.07);
      if (tooClose) continue;
      const len = 10 + 16 * Math.min(1, Math.log10(size + 10) / 6);
      const ux = sample.x / size;
      const uy = sample.y / size;
      const start = toSvg(x, y);
      const end = toSvg(x + ux * (len / (W - 2 * PAD)), y + uy * (len / (H - 2 * PAD)));
      arrows.push({ start, end, key: `${ix}:${iy}` });
    }
  }

  const p1 = toSvg(c1.x, c1.y);
  const p2 = toSvg(c2.x, c2.y);
  const pp = toSvg(probe.x, probe.y);

  return (
    <section className="em-lab em-scope" data-unit="I" aria-label="Draggable charges and the field they make">
      <header className="em-lab-head">
        <p className="em-kicker">
          <span className="em-kicker-n">01</span> Field picture
        </p>
        <h2>{emphasize === "potential" ? "Potential is the number. The arrows are still the field." : "Drag a charge. The arrows follow."}</h2>
        <p>Same formulas as the problems: k = 9×10⁹. The probe reads the spot you park it on.</p>
      </header>
      <div className="em-controls">
        <label>
          Left charge ({q1} µC)
          <input type="range" min={-5} max={5} step={1} value={q1} onChange={(event) => setQ1(Number(event.target.value))} />
        </label>
        <label>
          Right charge ({q2} µC)
          <input type="range" min={-5} max={5} step={1} value={q2} onChange={(event) => setQ2(Number(event.target.value))} />
        </label>
      </div>
      <div className="em-stage">
      <svg
        ref={svgRef}
        viewBox={`0 0 ${W} ${H}`}
        className="em-svg"
        role="img"
        aria-label="Two draggable charges, field arrows, and a probe"
        onPointerMove={move}
        onPointerUp={() => setDrag(null)}
        onPointerLeave={() => setDrag(null)}
      >
        <rect className="em-sheet" width={W} height={H} />
        {arrows.map((arrow) => (
          <line
            key={arrow.key}
            x1={arrow.start.sx}
            y1={arrow.start.sy}
            x2={arrow.end.sx}
            y2={arrow.end.sy}
            className="em-ink"
            strokeWidth="1.4"
            markerEnd={`url(#${markerId})`}
          />
        ))}
        <defs>
          <marker id={markerId} markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
            <path className="em-fill-ink" d="M0 0 L6 3 L0 6 z" />
          </marker>
        </defs>
        <g
          onPointerDown={(event) => {
            svgRef.current?.setPointerCapture(event.pointerId);
            setDrag("c1");
          }}
          style={{ cursor: "grab" }}
        >
          <circle cx={p1.sx} cy={p1.sy} r="18" className={q1 >= 0 ? "em-fill-accent" : "em-fill-bad"} />
          <text className="em-fill-on" x={p1.sx} y={p1.sy + 4} textAnchor="middle" fontFamily="var(--mono)" fontSize="12">
            {q1 > 0 ? "+" : q1 < 0 ? "−" : "0"}
          </text>
        </g>
        <g
          onPointerDown={(event) => {
            svgRef.current?.setPointerCapture(event.pointerId);
            setDrag("c2");
          }}
          style={{ cursor: "grab" }}
        >
          <circle cx={p2.sx} cy={p2.sy} r="18" className={q2 >= 0 ? "em-fill-accent" : "em-fill-bad"} />
          <text className="em-fill-on" x={p2.sx} y={p2.sy + 4} textAnchor="middle" fontFamily="var(--mono)" fontSize="12">
            {q2 > 0 ? "+" : q2 < 0 ? "−" : "0"}
          </text>
        </g>
        <g
          onPointerDown={(event) => {
            svgRef.current?.setPointerCapture(event.pointerId);
            setDrag("probe");
          }}
          style={{ cursor: "grab" }}
        >
          <circle className="em-probe" cx={pp.sx} cy={pp.sy} r="8" />
        </g>
      </svg>
      </div>
      <dl className="em-readout">
        <div>
          <dt>Field at the probe</dt>
          <dd>{formatField(mag)}</dd>
        </div>
        <div>
          <dt>Potential at the probe</dt>
          <dd>{formatVolt(volts)}</dd>
        </div>
      </dl>
    </section>
  );
}
