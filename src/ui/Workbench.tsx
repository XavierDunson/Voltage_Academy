import { useState, type Dispatch, type SetStateAction } from "react";
import type { BenchMissionId } from "../course/types";
import { buildAndSolve, part, type BenchResult, type Part, type PartKind, type Wire } from "../lib/bench";
import { formatQty } from "../lib/format";
import { MISSIONS } from "../course/missions";

const COLS = 8;
const ROWS = 5;
const CELL = 74;
const OX = 18;
const OY = 18;

const PALETTE: { kind: PartKind; label: string; value: number }[] = [
  { kind: "battery", label: "Battery", value: 9 },
  { kind: "resistor", label: "Resistor", value: 1000 },
  { kind: "led", label: "LED", value: 0 },
  { kind: "switch", label: "Switch", value: 0 },
  { kind: "capacitor", label: "Capacitor", value: 100e-6 },
  { kind: "ammeter", label: "Ammeter", value: 0 },
  { kind: "voltmeter", label: "Voltmeter", value: 0 },
  { kind: "ground", label: "Ground", value: 0 },
];

export function Workbench({ missionId, onPass }: { missionId?: BenchMissionId; onPass?: () => void }) {
  const mission = missionId ? MISSIONS[missionId] : undefined;
  const [parts, setParts] = useState<Part[]>([]);
  const [wires, setWires] = useState<Wire[]>([]);
  const [tool, setTool] = useState<PartKind | "wire" | "erase">("battery");
  const [selected, setSelected] = useState<string | null>(null);
  const [pending, setPending] = useState<string | null>(null);
  const [result, setResult] = useState<BenchResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [passed, setPassed] = useState(false);
  const [seq, setSeq] = useState(1);

  const selectedPart = parts.find((item) => item.id === selected) ?? null;
  const width = OX * 2 + COLS * CELL;
  const height = OY * 2 + ROWS * CELL;

  function dirty() {
    setResult(null);
    setError(null);
    setNote(null);
  }

  function place(x: number, y: number) {
    if (tool === "wire" || tool === "erase") return;
    if (parts.some((item) => item.x === x && item.y === y)) return;
    const spec = PALETTE.find((item) => item.kind === tool)!;
    const id = `${tool.slice(0, 1)}${seq}`;
    setSeq((n) => n + 1);
    setParts((list) => [
      ...list,
      part({
        id,
        kind: tool,
        value: spec.value,
        x,
        y,
        closed: tool === "switch" ? false : true,
        vf: tool === "led" ? 2 : 0,
      }),
    ]);
    setSelected(id);
    dirty();
  }

  function tapPin(pin: string) {
    if (!pending) {
      setPending(pin);
      return;
    }
    if (pending === pin) {
      setPending(null);
      return;
    }
    setWires((list) => [...list, { id: `w${seq}`, a: pending, b: pin }]);
    setSeq((n) => n + 1);
    setPending(null);
    dirty();
  }

  function eraseAt(id: string) {
    setParts((list) => list.filter((item) => item.id !== id));
    setWires((list) => list.filter((wire) => !wire.a.startsWith(`${id}:`) && !wire.b.startsWith(`${id}:`)));
    setSelected(null);
    dirty();
  }

  function run(transient: boolean) {
    const r = parts.find((item) => item.kind === "resistor");
    const c = parts.find((item) => item.kind === "capacitor");
    const dt = r && c ? (r.value * c.value) / 40 : 0.025;
    const solved = buildAndSolve(parts, wires, transient ? { dt, steps: 80 } : undefined);
    if (!solved.ok) {
      setResult(null);
      setError(solved.error);
      return;
    }
    setError(null);
    setResult(solved);
    if (mission) {
      const verdict = mission.check(solved);
      setNote(verdict.message);
      if (verdict.ok && !passed) {
        setPassed(true);
        onPass?.();
      }
    }
  }

  const readings = result?.parts ?? [];

  return (
    <section className="bench">
      <header>
        <p className="kicker">Workbench</p>
        <h3>{mission ? "Mission" : "Open bench"}</h3>
        <p>{mission?.brief ?? "Place parts, click a pin then another pin to wire them, and press Run. Voltages are relative to the battery negative, or to a ground if you add one."}</p>
      </header>
      {mission && mission.parts.length > 0 ? (
        <button
          type="button"
          className="btn ghost"
          onClick={() => {
            setParts(mission.parts.map((item) => ({ ...item })));
            setWires(mission.wires.map((item) => ({ ...item })));
            dirty();
            setNote("Example placed. Press Run, then change a value and see what moves.");
          }}
        >
          Place the example circuit
        </button>
      ) : null}
      <div className="bench-layout">
        <div className="palette" role="toolbar" aria-label="Parts">
          {PALETTE.map((item) => (
            <button key={item.kind} type="button" className={tool === item.kind ? "on" : ""} onClick={() => setTool(item.kind)}>
              {item.label}
            </button>
          ))}
          <button type="button" className={tool === "wire" ? "on" : ""} onClick={() => setTool("wire")}>
            Wire
          </button>
          <button type="button" className={tool === "erase" ? "on" : ""} onClick={() => setTool("erase")}>
            Erase
          </button>
        </div>
        <svg
          className="bench-svg"
          viewBox={`0 0 ${width} ${height}`}
          role="img"
          aria-label="Circuit workbench"
        >
          <rect width={width} height={height} className="bench-bg" rx="16" />
          {Array.from({ length: ROWS }, (_, y) =>
            Array.from({ length: COLS }, (_, x) => (
              <rect
                key={`${x}-${y}`}
                x={OX + x * CELL + 6}
                y={OY + y * CELL + 6}
                width={CELL - 12}
                height={CELL - 12}
                className="cell"
                role="button"
                tabIndex={0}
                aria-label={`Bench cell ${x + 1}, ${y + 1}`}
                onClick={() => {
                  const occupant = parts.find((item) => item.x === x && item.y === y);
                  if (tool === "erase" && occupant) eraseAt(occupant.id);
                  else if (!occupant) place(x, y);
                  else setSelected(occupant.id);
                }}
                onKeyDown={(event) => {
                  if (event.key !== "Enter" && event.key !== " ") return;
                  event.preventDefault();
                  const occupant = parts.find((item) => item.x === x && item.y === y);
                  if (tool === "erase" && occupant) eraseAt(occupant.id);
                  else if (!occupant) place(x, y);
                  else setSelected(occupant.id);
                }}
              />
            )),
          )}
          {wires.map((wire, index) => {
            const a = pinPoint(parts, wire.a);
            const b = pinPoint(parts, wire.b);
            if (!a || !b) return null;
            const bow = (index % 2 === 0 ? 1 : -1) * (22 + Math.floor(index / 2) * 16);
            const sameRow = Math.abs(a.y - b.y) < 10;
            const d = sameRow
              ? `M ${a.x} ${a.y} L ${a.x} ${a.y + bow} L ${b.x} ${b.y + bow} L ${b.x} ${b.y}`
              : `M ${a.x} ${a.y} L ${(a.x + b.x) / 2} ${a.y} L ${(a.x + b.x) / 2} ${b.y} L ${b.x} ${b.y}`;
            return <path key={wire.id} d={d} className={result ? "wire live" : "wire"} />;
          })}
          {parts.map((item) => (
            <PartView
              key={item.id}
              part={item}
              selected={item.id === selected}
              pending={pending}
              reading={readings.find((row) => row.id === item.id)}
              onPin={tapPin}
              onSelect={() => setSelected(item.id)}
            />
          ))}
        </svg>
        <aside className="inspector">
          {selectedPart ? (
            <>
              <h4>{selectedPart.kind}</h4>
              {selectedPart.kind === "battery" ? (
                <label>
                  Volts
                  <input
                    type="number"
                    value={selectedPart.value}
                    onChange={(event) => update(setParts, selectedPart.id, { value: Number(event.target.value) }, dirty)}
                  />
                </label>
              ) : null}
              {selectedPart.kind === "resistor" ? (
                <label>
                  Ohms
                  <input
                    type="number"
                    min={1}
                    value={selectedPart.value}
                    onChange={(event) => update(setParts, selectedPart.id, { value: Number(event.target.value) }, dirty)}
                  />
                </label>
              ) : null}
              {selectedPart.kind === "capacitor" ? (
                <label>
                  Microfarads
                  <input
                    type="number"
                    min={0.001}
                    value={selectedPart.value * 1e6}
                    onChange={(event) => update(setParts, selectedPart.id, { value: Number(event.target.value) * 1e-6 }, dirty)}
                  />
                </label>
              ) : null}
              {selectedPart.kind === "led" ? (
                <label>
                  Forward drop (V)
                  <input
                    type="number"
                    step={0.1}
                    value={selectedPart.vf}
                    onChange={(event) => update(setParts, selectedPart.id, { vf: Number(event.target.value) }, dirty)}
                  />
                </label>
              ) : null}
              {selectedPart.kind === "switch" ? (
                <button type="button" className="btn" onClick={() => update(setParts, selectedPart.id, { closed: !selectedPart.closed }, dirty)}>
                  {selectedPart.closed ? "Switch is closed" : "Switch is open"}
                </button>
              ) : null}
              <button type="button" className="btn ghost" onClick={() => eraseAt(selectedPart.id)}>
                Remove part
              </button>
            </>
          ) : (
            <p>Select a part to set its value. Positive battery pin is the left or top terminal, marked with a plus when you hover the symbol.</p>
          )}
          <div className="run-row">
            <button type="button" className="btn primary" onClick={() => run(false)}>
              Run
            </button>
            <button type="button" className="btn" onClick={() => run(true)}>
              Watch the curve
            </button>
          </div>
          {error ? <p className="feedback">{error}</p> : null}
          {note ? <p className={passed ? "feedback good" : "feedback"}>{note}</p> : null}
          {result ? <Readout result={result} /> : null}
          {result?.samples ? <Curve samples={result.samples} /> : null}
        </aside>
      </div>
    </section>
  );
}

function update(setParts: Dispatch<SetStateAction<Part[]>>, id: string, patch: Partial<Part>, dirty: () => void) {
  setParts((list) => list.map((item) => (item.id === id ? { ...item, ...patch } : item)));
  dirty();
}

function Readout({ result }: { result: BenchResult }) {
  return (
    <table className="readout">
      <thead>
        <tr>
          <th>Part</th>
          <th>Volts</th>
          <th>Amps</th>
          <th>Power</th>
        </tr>
      </thead>
      <tbody>
        {result.parts
          .filter((row) => row.kind !== "ground")
          .map((row) => (
            <tr key={row.id}>
              <td>
                {row.kind} {row.id}
              </td>
              <td>{formatQty(row.voltage, "V")}</td>
              <td>{formatQty(row.current, "A")}</td>
              <td>{row.kind === "resistor" || row.kind === "led" ? formatQty(row.power, "W") : "—"}</td>
            </tr>
          ))}
      </tbody>
    </table>
  );
}

function Curve({ samples }: { samples: NonNullable<BenchResult["samples"]> }) {
  const series = samples.map((sample) => ({ t: sample.t, v: Object.values(sample.capacitorVolts)[0] ?? 0 }));
  const maxT = series[series.length - 1]?.t || 1;
  const maxV = Math.max(1, ...series.map((point) => point.v));
  const d = series
    .map((point, index) => {
      const x = 20 + (point.t / maxT) * 240;
      const y = 110 - (point.v / maxV) * 90;
      return `${index === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(" ");
  return (
    <svg className="curve" viewBox="0 0 280 130" role="img" aria-label="Capacitor voltage versus time">
      <path d={d || "M20 110"} className="trace-hot" fill="none" />
      <text x="20" y="124" className="art-faint">
        0
      </text>
      <text x="200" y="124" className="art-faint">
        t
      </text>
    </svg>
  );
}

function PartView({
  part: item,
  selected,
  pending,
  reading,
  onPin,
  onSelect,
}: {
  part: Part;
  selected: boolean;
  pending: string | null;
  reading?: BenchResult["parts"][number];
  onPin: (pin: string) => void;
  onSelect: () => void;
}) {
  const center = { x: OX + item.x * CELL + CELL / 2, y: OY + item.y * CELL + CELL / 2 };
  const pins = item.kind === "ground" ? (["a"] as const) : (["a", "b"] as const);
  return (
    <g className={selected ? "part selected" : "part"} onClick={onSelect}>
      <Glyph part={item} cx={center.x} cy={center.y} />
      {pins.map((which) => {
        const id = `${item.id}:${which}`;
        const at = pinXY(item, which);
            return (
          <g key={id}>
            <circle
              cx={at.x}
              cy={at.y}
              r="16"
              className="pin-hit"
              role="button"
              tabIndex={0}
              aria-label={`Pin ${which} of ${item.kind} ${item.id}`}
              onClick={(event) => {
                event.stopPropagation();
                onPin(id);
              }}
              onKeyDown={(event) => {
                if (event.key !== "Enter" && event.key !== " ") return;
                event.preventDefault();
                event.stopPropagation();
                onPin(id);
              }}
            />
            <circle cx={at.x} cy={at.y} r="3.5" className={pending === id ? "pin hot" : "pin"} />
          </g>
        );
      })}
      {item.label ? (
        <text x={center.x} y={center.y - 30} textAnchor="middle" className="meter-label">
          {item.label}
        </text>
      ) : null}
      {reading && item.kind === "voltmeter" ? (
        <text x={center.x} y={center.y + 28} textAnchor="middle" className="meter-label">
          {formatQty(reading.voltage, "V")}
        </text>
      ) : reading && (item.kind === "ammeter" || Math.abs(reading.current) > 1e-7) ? (
        <text x={center.x} y={center.y + 28} textAnchor="middle" className="meter-label">
          {formatQty(reading.current, "A")}
        </text>
      ) : null}
    </g>
  );
}

function Glyph({ part: item, cx, cy }: { part: Part; cx: number; cy: number }) {
  const rot = item.rot === 90 ? 90 : 0;
  return (
    <g transform={`translate(${cx} ${cy}) rotate(${rot})`}>
      {item.kind === "battery" ? (
        <g className="trace">
          <line x1="-16" y1="-12" x2="-16" y2="12" strokeWidth="3" />
          <line x1="-6" y1="-7" x2="-6" y2="7" />
          <text x="-16" y="-16" textAnchor="middle" className="art-faint">
            +
          </text>
        </g>
      ) : null}
      {item.kind === "resistor" ? <path d="M-28 0 h8 l5 -10 10 20 10 -20 10 20 5 -10 h8" className="trace" fill="none" /> : null}
      {item.kind === "led" ? (
        <g className="trace">
          <polygon points="-8,-10 10,0 -8,10" fill="none" />
          <line x1="10" y1="-10" x2="10" y2="10" />
        </g>
      ) : null}
      {item.kind === "switch" ? (
        <g className="trace">
          <line x1="-18" y1="0" x2="-6" y2="0" />
          <line x1="-6" y1="0" x2="16" y2={item.closed ? 0 : -12} />
          <circle cx="16" cy="0" r="2" />
        </g>
      ) : null}
      {item.kind === "capacitor" ? (
        <g className="trace">
          <line x1="-6" y1="-12" x2="-6" y2="12" />
          <line x1="6" y1="-12" x2="6" y2="12" />
        </g>
      ) : null}
      {item.kind === "ammeter" || item.kind === "voltmeter" ? (
        <g className="trace">
          <circle cx="0" cy="0" r="14" fill="none" />
          <text y="4" textAnchor="middle" className="art-label">
            {item.kind === "ammeter" ? "A" : "V"}
          </text>
        </g>
      ) : null}
      {item.kind === "ground" ? (
        <g className="trace">
          <line x1="0" y1="-10" x2="0" y2="0" />
          <line x1="-12" y1="0" x2="12" y2="0" />
          <line x1="-7" y1="5" x2="7" y2="5" />
          <line x1="-3" y1="10" x2="3" y2="10" />
        </g>
      ) : null}
    </g>
  );
}

function pinXY(item: Part, which: "a" | "b") {
  const cx = OX + item.x * CELL + CELL / 2;
  const cy = OY + item.y * CELL + CELL / 2;
  const along = CELL * 0.34;
  if (item.rot === 90) return which === "a" ? { x: cx, y: cy - along } : { x: cx, y: cy + along };
  return which === "a" ? { x: cx - along, y: cy } : { x: cx + along, y: cy };
}

function pinPoint(parts: Part[], pin: string) {
  const [id, which] = pin.split(":") as [string, "a" | "b"];
  const item = parts.find((entry) => entry.id === id);
  if (!item || (which !== "a" && which !== "b")) return null;
  return pinXY(item, which);
}
