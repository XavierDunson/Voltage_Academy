import { useEffect, useState } from "react";
import { flux, generatorEmf, generatorPeak } from "../course/em/physics";

export function GeneratorLab() {
  const [angle, setAngle] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [turns, setTurns] = useState(100);
  const [field, setField] = useState(0.2);
  const [hertz, setHertz] = useState(10);
  const area = 0.01;
  const theta = (angle * Math.PI) / 180;
  const phi = flux(field, area, theta) * turns;
  const emf = generatorEmf(turns, field, area, hertz, theta);
  const peak = generatorPeak(turns, field, area, hertz);

  useEffect(() => {
    if (!playing) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    let last = performance.now();
    const step = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      setAngle((value) => (value + hertz * 360 * dt) % 360);
      frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [playing, hertz]);

  const fluxPath = chart((deg) => Math.cos((deg * Math.PI) / 180));
  const emfPath = chart((deg) => Math.sin((deg * Math.PI) / 180));
  const cursor = 36 + (angle / 360) * 250;

  return (
    <section className="em-lab em-scope" data-unit="I" aria-label="A coil spinning in a magnetic field">
      <header className="em-lab-head">
        <p className="em-kicker">
          <span className="em-kicker-n">03</span> Generator picture
        </p>
        <h2>Flux is the cosine. Voltage is the sine.</h2>
        <p>Face-on is 0°. The voltage peaks when the coil is edge-on and the flux is whipping through zero.</p>
      </header>
      <div className="em-controls">
        <label>
          Turns ({turns})
          <input type="range" min={20} max={200} step={10} value={turns} onChange={(event) => setTurns(Number(event.target.value))} />
        </label>
        <label>
          Field ({field.toFixed(2)} T)
          <input type="range" min={0.05} max={0.5} step={0.05} value={field} onChange={(event) => setField(Number(event.target.value))} />
        </label>
        <label>
          Spin ({hertz} Hz)
          <input type="range" min={1} max={20} step={1} value={hertz} onChange={(event) => setHertz(Number(event.target.value))} />
        </label>
        <label>
          Angle ({Math.round(angle)}°)
          <input type="range" min={0} max={360} step={1} value={angle} onChange={(event) => setAngle(Number(event.target.value))} />
        </label>
        <button type="button" className="em-btn em-btn-accent" onClick={() => setPlaying((value) => !value)}>
          {playing ? "Stop" : "Spin"}
        </button>
      </div>
      <div className="em-split">
        <svg viewBox="0 0 320 240" className="em-svg" role="img" aria-label="A coil rotating against field lines">
          <rect className="em-sheet" width="320" height="240" rx="18" />
          {[40, 80, 120, 160].map((y) => (
            <line key={y} className="em-accent" x1="30" y1={y} x2="130" y2={y} strokeWidth="1.4" />
          ))}
          <g transform={`translate(210 120) rotate(${angle})`}>
            <rect className="em-ink" x="-18" y="-52" width="36" height="104" rx="16" />
            <rect className="em-ink" x="-8" y="-52" width="16" height="104" rx="8" />
          </g>
          <text className="em-label" x="24" y="214">
            {angle < 20 || angle > 340 ? "FACE-ON" : angle > 70 && angle < 110 ? "EDGE-ON" : "TILTED"}
          </text>
        </svg>
        <svg viewBox="0 0 320 240" className="em-svg" aria-hidden>
          <rect className="em-sheet" width="320" height="240" rx="18" />
          <line className="em-dim" x1="36" y1="120" x2="300" y2="120" />
          <path className="em-accent" d={fluxPath} />
          <path className="em-bad" d={emfPath} strokeWidth="2" />
          <line className="em-dim" x1={cursor} y1="28" x2={cursor} y2="200" strokeDasharray="3 3" />
          <text className="em-chip-num" x="40" y="28">
            flux
          </text>
          <text className="em-bad-ink" x="90" y="28">
            emf
          </text>
        </svg>
      </div>
      <dl className="em-readout">
        <div>
          <dt>Flux linkage</dt>
          <dd>{phi.toFixed(3)} Wb·turns</dd>
        </div>
        <div>
          <dt>Emf right now</dt>
          <dd>{emf.toFixed(2)} V</dd>
        </div>
        <div>
          <dt>Peak emf</dt>
          <dd>{peak.toFixed(2)} V</dd>
        </div>
      </dl>
    </section>
  );
}

function chart(fn: (deg: number) => number): string {
  let d = "";
  for (let deg = 0; deg <= 360; deg += 6) {
    const x = 36 + (deg / 360) * 250;
    const y = 120 - fn(deg) * 70;
    d += `${deg === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)} `;
  }
  return d;
}
