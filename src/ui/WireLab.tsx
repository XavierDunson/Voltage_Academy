import { useMemo, useState } from "react";
import { longWireField } from "../course/em/physics";

export function WireLab() {
  const [current, setCurrent] = useState(5);
  const [radiusCm, setRadiusCm] = useState(4);
  const radius = radiusCm / 100;
  const field = useMemo(() => (radius > 0 ? longWireField(current, radius) : 0), [current, radius]);
  const micro = field * 1e6;
  const out = current >= 0;

  const needles = Array.from({ length: 12 }, (_, i) => {
    const theta = (i / 12) * Math.PI * 2 + (out ? 0 : Math.PI);
    const tangent = theta + (out ? Math.PI / 2 : -Math.PI / 2);
    return { theta, tangent };
  });

  return (
    <section className="em-lab em-scope" data-unit="I" aria-label="Magnetic field of a long straight wire">
      <header className="em-lab-head">
        <p className="em-kicker">
          <span className="em-kicker-n">02</span> Wire picture
        </p>
        <h2>Thumb along the current. Fingers along the circles.</h2>
        <p>B = (2×10⁻⁷) I / r. Step back and it halves, it does not quarter.</p>
      </header>
      <div className="em-controls">
        <label>
          Current ({current} A, {out ? "toward you" : "away from you"})
          <input type="range" min={-10} max={10} step={1} value={current} onChange={(event) => setCurrent(Number(event.target.value))} />
        </label>
        <label>
          Distance ({radiusCm} cm)
          <input type="range" min={1} max={12} step={1} value={radiusCm} onChange={(event) => setRadiusCm(Number(event.target.value))} />
        </label>
      </div>
      <div className="em-stage">
      <svg viewBox="0 0 640 360" className="em-svg" role="img" aria-label="Field circles and compass ticks around a wire">
        <rect className="em-sheet" width="640" height="360" />
        <circle className="em-accent" cx="320" cy="180" r={40 + radiusCm * 10} />
        {needles.map((needle, index) => {
          const ring = 40 + radiusCm * 10;
          const x = 320 + ring * Math.cos(needle.theta);
          const y = 180 + ring * Math.sin(needle.theta);
          const x2 = x + 16 * Math.cos(needle.tangent);
          const y2 = y + 16 * Math.sin(needle.tangent);
          return <line key={index} className="em-bad" x1={x} y1={y} x2={x2} y2={y2} strokeWidth="2" />;
        })}
        <circle className="em-probe" cx="320" cy="180" r="26" />
        {out ? (
          <circle className="em-fill-accent" cx="320" cy="180" r="5" />
        ) : (
          <path className="em-bad" d="M312 172 l16 16 M328 172 l-16 16" strokeWidth="2" />
        )}
        <text className="em-label" x="36" y="40">
          {out ? "CURRENT TOWARD YOU" : "CURRENT AWAY FROM YOU"}
        </text>
      </svg>
      </div>
      <dl className="em-readout">
        <div>
          <dt>Field at {radiusCm} cm</dt>
          <dd>{micro.toFixed(1)} µT</dd>
        </div>
        <div>
          <dt>Compared with Earth's 50 µT</dt>
          <dd>
            {field <= 0 ? "no current" : micro < 50 ? `Earth is ${(50 / micro).toFixed(1)}× stronger` : `Cord is ${(micro / 50).toFixed(1)}× Earth`}
          </dd>
        </div>
      </dl>
    </section>
  );
}
