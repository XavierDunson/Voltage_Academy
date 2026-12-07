import type { SchematicSpec } from "../course/types";
import { formatQty } from "../lib/format";
import { Battery, Resistor } from "./art";
import { isLabSchematic, LabSchematic } from "./lab-schematic";
import { SourceSchematic } from "./source-schematic";

export function Schematic({ spec }: { spec: SchematicSpec }) {
  if (spec.kind === "dependent") return <SourceSchematic spec={spec} />;
  if (isLabSchematic(spec.kind)) return <LabSchematic spec={spec} />;
  return (
    <figure className="schematic">
      <svg viewBox="0 0 640 220" role="img" aria-label="Circuit diagram for this problem">
        <rect width="640" height="220" className="art-bg" />
        {spec.kind === "series" ? <Series spec={spec} /> : null}
        {spec.kind === "parallel" ? <Parallel spec={spec} /> : null}
        {spec.kind === "combo" ? <Combo spec={spec} /> : null}
      </svg>
    </figure>
  );
}

function Series({ spec }: { spec: SchematicSpec }) {
  const n = spec.resistors.length;
  return (
    <g>
      <Battery x={36} y={120} />
      <text x="28" y="40" className="art-label">
        {formatQty(spec.volts, "V")}
      </text>
      <path d={`M70 120 H90 ${n ? "" : ""}`} className="trace" />
      {spec.resistors.map((r, i) => (
        <g key={r.label}>
          <Resistor x={90 + i * 150} y={120} label={`${r.label} ${formatQty(r.ohms, "Ω")}`} />
        </g>
      ))}
      <path d={`M${90 + n * 150} 120 H610 V40 H70 V120`} className="trace" />
    </g>
  );
}

function Parallel({ spec }: { spec: SchematicSpec }) {
  return (
    <g>
      <Battery x={40} y={110} />
      <text x="28" y="36" className="art-label">
        {formatQty(spec.volts, "V")}
      </text>
      <path d="M80 110 H150 V50 H560 V170 H150 V110" className="trace" />
      {spec.resistors.map((r, i) => (
        <Resistor key={r.label} x={220} y={50 + i * 120} label={`${r.label} ${formatQty(r.ohms, "Ω")}`} />
      ))}
    </g>
  );
}

function Combo({ spec }: { spec: SchematicSpec }) {
  const [series, ...pair] = spec.resistors;
  return (
    <g>
      <Battery x={28} y={120} />
      <text x="20" y="36" className="art-label">
        {formatQty(spec.volts, "V")}
      </text>
      <path d="M70 120 H90" className="trace" />
      {series ? <Resistor x={90} y={120} label={`${series.label} ${formatQty(series.ohms, "Ω")}`} /> : null}
      <path d="M220 120 H270 V48 H560 V190 H270 V120" className="trace" />
      {pair.map((r, i) => (
        <Resistor key={r.label} x={300} y={48 + i * 142} label={`${r.label} ${formatQty(r.ohms, "Ω")}`} />
      ))}
      <text x="470" y="120" textAnchor="middle" className="art-faint">
        combine these first
      </text>
    </g>
  );
}
