import { useMemo, useState, type PointerEvent } from "react";
import { complex, formatPolar, formatRect, nthRoots, power } from "../lib/complex";
import {
  cartesianToPolar,
  equivalentPolar,
  locationLabel,
  matchSpecialAngle,
  normalizeAngle,
  POLAR_PRESETS,
  polarToCartesian,
  samplePolar,
  SPECIAL_ANGLES,
} from "../lib/trig";
import type { ToolId } from "../course/types";

export function CircleTools({ mode, onSolved }: { mode: ToolId; onSolved?: () => void }) {
  if (mode === "convert") return <Converter />;
  if (mode === "demoivre") return <DeMoivre onSolved={onSolved} />;
  if (mode === "graph") return <Grapher />;
  if (mode === "sine") return <SineBench />;
  return <Explorer onSolved={onSolved} />;
}

function Explorer({ onSolved }: { onSolved?: () => void }) {
  const [theta, setTheta] = useState(Math.PI / 6);
  const [lock, setLock] = useState(true);
  const [freeR, setFreeR] = useState(1);
  const [snap, setSnap] = useState(true);
  const special = snap ? matchSpecialAngle(theta) : null;
  const shown = special ? special.radians : normalizeAngle(theta);
  const r = lock ? 1 : freeR;
  const { x, y } = polarToCartesian(r, shown);
  const cosText = special && lock ? special.cos : x.toFixed(4);
  const sinText = special && lock ? special.sin : y.toFixed(4);
  const tanText = special && lock ? special.tan : Math.abs(x) < 1e-8 ? "Undefined" : (y / x).toFixed(4);

  function drag(event: PointerEvent<SVGSVGElement>) {
    const svg = event.currentTarget;
    const rect = svg.getBoundingClientRect();
    const px = ((event.clientX - rect.left) / rect.width) * 320 - 160;
    const py = 160 - ((event.clientY - rect.top) / rect.height) * 320;
    const next = Math.atan2(py, px);
    const radius = Math.hypot(px, py) / 90;
    if (!lock) setFreeR(Math.max(0.15, Math.min(2.4, radius)));
    if (event.shiftKey) setSnap(false);
    setTheta(normalizeAngle(next));
    onSolved?.();
  }

  return (
    <section className="tool">
      <header className="tool-head">
        <div>
          <p className="kicker">Unit circle</p>
          <h3>Drag the point. Shift skips the snap.</h3>
        </div>
        <label className="check">
          <input type="checkbox" checked={lock} onChange={(event) => setLock(event.target.checked)} />
          Lock r = 1
        </label>
      </header>
      <div className="tool-split">
        <svg
          viewBox="0 0 320 320"
          className="circle-svg"
          tabIndex={0}
          role="slider"
          aria-label="Unit circle angle"
          aria-valuemin={0}
          aria-valuemax={360}
          aria-valuenow={Math.round((shown * 180) / Math.PI)}
          onPointerDown={drag}
          onPointerMove={(event) => event.buttons === 1 && drag(event)}
          onKeyDown={(event) => {
            const step = ((event.shiftKey ? 15 : 1) * Math.PI) / 180;
            if (event.key === "ArrowRight" || event.key === "ArrowUp") setTheta((value) => normalizeAngle(value + step));
            else if (event.key === "ArrowLeft" || event.key === "ArrowDown") setTheta((value) => normalizeAngle(value - step));
            else return;
            event.preventDefault();
            onSolved?.();
          }}
        >
          <circle cx="160" cy="160" r="90" className="trace" fill="none" />
          <line x1="40" y1="160" x2="280" y2="160" className="trace-dim" />
          <line x1="160" y1="40" x2="160" y2="280" className="trace-dim" />
          {SPECIAL_ANGLES.map((angle) => {
            const p = polarToCartesian(90, angle.radians);
            return <circle key={angle.deg} cx={160 + p.x} cy={160 - p.y} r="2.2" className="node" />;
          })}
          <line x1="160" y1="160" x2={160 + x * 90} y2={160 - y * 90} className="trace-hot" />
          <line x1={160 + x * 90} y1="160" x2={160 + x * 90} y2={160 - y * 90} className="trace" strokeDasharray="3 3" />
          <line x1="160" y1="160" x2={160 + x * 90} y2="160" className="trace" />
          <circle cx={160 + x * 90} cy={160 - y * 90} r="6" className="node-hot" />
        </svg>
        <dl className="readouts">
          <div>
            <dt>Angle</dt>
            <dd>
              {special ? special.radLabel : `${((shown * 180) / Math.PI).toFixed(1)}°`} · {locationLabel(r, shown)}
            </dd>
          </div>
          <div>
            <dt>cos θ</dt>
            <dd>{cosText}</dd>
          </div>
          <div>
            <dt>sin θ</dt>
            <dd>{sinText}</dd>
          </div>
          <div>
            <dt>tan θ</dt>
            <dd>{tanText}</dd>
          </div>
          <div>
            <dt>Point</dt>
            <dd>
              ({x.toFixed(3)}, {y.toFixed(3)})
            </dd>
          </div>
        </dl>
      </div>
      <p className="hint-note">x is cosine, y is sine. The wave in the AC chapter is just this y-coordinate as the angle keeps going.</p>
    </section>
  );
}

function Converter() {
  const [x, setX] = useState(-3);
  const [y, setY] = useState(4);
  const polar = cartesianToPolar(x, y);
  const forms = equivalentPolar(polar.r, polar.theta);
  return (
    <section className="tool">
      <header className="tool-head">
        <div>
          <p className="kicker">Rectangular ↔ polar</p>
          <h3>Four names for one point</h3>
        </div>
      </header>
      <div className="tool-controls">
        <label>
          x
          <input type="number" value={x} onChange={(event) => setX(Number(event.target.value))} />
        </label>
        <label>
          y
          <input type="number" value={y} onChange={(event) => setY(Number(event.target.value))} />
        </label>
      </div>
      <p>
        r = {polar.r.toFixed(4)}, θ = {((polar.theta * 180) / Math.PI).toFixed(2)}° · {locationLabel(polar.r, polar.theta)}
      </p>
      <p className="hint-note">Negative r is the same point as positive r on the opposite ray. A calculator that only returns tan⁻¹(y/x) will drop you in the wrong quadrant whenever x is negative.</p>
      <ul className="forms">
        {forms.map((form) => (
          <li key={`${form.r}:${form.deg.toFixed(2)}`}>
            ({form.r.toFixed(2)}, {form.deg.toFixed(1)}°) — {form.note}
          </li>
        ))}
      </ul>
      <Plane x={x} y={y} />
    </section>
  );
}

function DeMoivre({ onSolved }: { onSolved?: () => void }) {
  const [re, setRe] = useState(1);
  const [im, setIm] = useState(1);
  const [n, setN] = useState(4);
  const z = complex(re, im);
  const powered = useMemo(() => power(z, n), [re, im, n]);
  const roots = useMemo(() => nthRoots(z, Math.max(1, Math.min(8, Math.round(n)))), [re, im, n]);
  return (
    <section className="tool">
      <header className="tool-head">
        <div>
          <p className="kicker">De Moivre</p>
          <h3>Powers multiply the angle. Roots share it evenly.</h3>
        </div>
      </header>
      <div className="tool-controls">
        <label>
          Real
          <input type="number" value={re} onChange={(event) => setRe(Number(event.target.value))} />
        </label>
        <label>
          Imaginary
          <input type="number" value={im} onChange={(event) => setIm(Number(event.target.value))} />
        </label>
        <label>
          n
          <input type="number" min={1} max={8} value={n} onChange={(event) => setN(Number(event.target.value))} />
        </label>
      </div>
      <p>
        z = {formatRect(z)} = {formatPolar(z)}
      </p>
      <p>
        z^{n} = {formatRect(powered)} = {formatPolar(powered)}
      </p>
      <Plane x={powered.re} y={powered.im} points={roots.map((root) => root.value)} />
      <ol className="forms">
        {roots.map((root) => (
          <li key={root.k}>
            k = {root.k}: {formatRect(root.value)} at {((root.theta * 180) / Math.PI).toFixed(1)}°
          </li>
        ))}
      </ol>
      <button type="button" className="btn" onClick={() => onSolved?.()}>
        I can see why the roots sit on a regular polygon
      </button>
    </section>
  );
}

function Grapher() {
  const [index, setIndex] = useState(0);
  const preset = POLAR_PRESETS[index]!;
  const pts = useMemo(() => samplePolar(preset.expr, preset.thetaMin, preset.thetaMax), [preset]);
  const max = Math.max(1, ...pts.map((p) => Math.hypot(p.x, p.y)));
  const d = pts
    .map((p, i) => {
      const x = 160 + (p.x / max) * 120;
      const y = 160 - (p.y / max) * 120;
      return `${i === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(" ");
  return (
    <section className="tool">
      <header className="tool-head">
        <div>
          <p className="kicker">r as a function of θ</p>
          <h3>{preset.name}</h3>
        </div>
      </header>
      <div className="choices">
        {POLAR_PRESETS.map((item, i) => (
          <button key={item.name} type="button" className={i === index ? "choice on" : "choice"} onClick={() => setIndex(i)}>
            {item.name}
          </button>
        ))}
      </div>
      <p className="hint-note">r(θ) = {preset.expr}. The drawing is x = r cos θ, y = r sin θ.</p>
      <svg viewBox="0 0 320 320" className="circle-svg">
        <line x1="20" y1="160" x2="300" y2="160" className="trace-dim" />
        <line x1="160" y1="20" x2="160" y2="300" className="trace-dim" />
        <path d={d} className="trace-hot" fill="none" />
      </svg>
    </section>
  );
}

function SineBench() {
  const [theta, setTheta] = useState(0.8);
  const [amp, setAmp] = useState(1);
  const y = amp * Math.sin(theta);
  const wave = Array.from({ length: 80 }, (_, i) => {
    const t = (i / 79) * Math.PI * 2;
    return { x: 20 + (i / 79) * 280, y: 80 - amp * Math.sin(t) * 50 };
  });
  const d = wave.map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ");
  const cursorX = 20 + (normalizeAngle(theta) / (Math.PI * 2)) * 280;
  return (
    <section className="tool">
      <header className="tool-head">
        <div>
          <p className="kicker">From the circle to the wave</p>
          <h3>The sine is the height, walked forward in time.</h3>
        </div>
      </header>
      <label>
        Angle, degrees
        <input type="range" min={0} max={360} value={(normalizeAngle(theta) * 180) / Math.PI} onChange={(event) => setTheta((Number(event.target.value) * Math.PI) / 180)} />
      </label>
      <label>
        Amplitude
        <input type="range" min={0.2} max={1.6} step={0.1} value={amp} onChange={(event) => setAmp(Number(event.target.value))} />
      </label>
      <svg viewBox="0 0 320 170" className="circle-svg">
        <path d={d} className="trace" fill="none" />
        <circle cx={cursorX} cy={80 - y * 50} r="5" className="node-hot" />
        <text x="16" y="20" className="art-faint">
          v = A sin θ
        </text>
      </svg>
      <p>
        Right now the height is {y.toFixed(3)}. A household sine uses the same shape at 60 laps per second. RMS, the heating value, is the peak divided by √2, not the average. The average of a full cycle is zero.
      </p>
    </section>
  );
}

function Plane({ x = 0, y = 0, points = [] }: { x?: number; y?: number; points?: { re: number; im: number }[]; highlight?: { x: number; y: number } }) {
  const all = [...points.map((p) => ({ x: p.re, y: p.im })), { x, y }];
  const max = Math.max(1.2, ...all.map((p) => Math.hypot(p.x, p.y)));
  const sx = (px: number) => 160 + (px / max) * 120;
  const sy = (py: number) => 160 - (py / max) * 120;
  return (
    <svg viewBox="0 0 320 320" className="circle-svg">
      <line x1="20" y1="160" x2="300" y2="160" className="trace-dim" />
      <line x1="160" y1="20" x2="160" y2="300" className="trace-dim" />
      {points.map((p, i) => (
        <g key={i}>
          <line x1="160" y1="160" x2={sx(p.re)} y2={sy(p.im)} className="trace" />
          <circle cx={sx(p.re)} cy={sy(p.im)} r="4" className="node" />
        </g>
      ))}
      <line x1="160" y1="160" x2={sx(x)} y2={sy(y)} className="trace-hot" />
      <circle cx={sx(x)} cy={sy(y)} r="5" className="node-hot" />
    </svg>
  );
}
