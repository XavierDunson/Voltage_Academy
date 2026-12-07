import type { ReactNode } from "react";
import type { ArtName } from "../course/types";

/** Placeholder scenes. Colors come from [data-unit="I"] tokens. Swap a scene when the final drawing arrives. */

export const EM_ART = ["efield", "coulomb", "plates", "bfield", "wire", "solenoid", "faraday", "flux", "maxwell"] as const;
export type EmArtName = (typeof EM_ART)[number];

export function isEmArt(name: string): name is EmArtName {
  return (EM_ART as readonly string[]).includes(name);
}

function Sheet() {
  return (
    <g>
      <rect className="em-sheet" width="640" height="280" rx="18" />
      {Array.from({ length: 31 }, (_, i) => (
        <line key={`v${i}`} className="em-grid" x1={16 + i * 20} y1="14" x2={16 + i * 20} y2="266" />
      ))}
      {Array.from({ length: 13 }, (_, i) => (
        <line key={`h${i}`} className="em-grid" x1="16" y1={14 + i * 20} x2="624" y2={14 + i * 20} />
      ))}
    </g>
  );
}

function Mark({ n, x, y, label }: { n: string; x: number; y: number; label: string }) {
  return (
    <g>
      <circle className="em-chip" cx={x} cy={y} r="11" />
      <text className="em-chip-num" x={x} y={y + 4} textAnchor="middle">
        {n}
      </text>
      <line className="em-leader" x1={x + 14} y1={y} x2={x + 36} y2={y} />
      <circle className="em-dot" cx={x + 40} cy={y} r="3.5" />
      <text className="em-label" x={x + 48} y={y + 4}>
        {label}
      </text>
    </g>
  );
}

function Plus({ cx, cy }: { cx: number; cy: number }) {
  return (
    <g>
      <circle className="em-fill-accent" cx={cx} cy={cy} r="18" />
      <path className="em-on" d={`M${cx} ${cy - 7} v14 M${cx - 7} ${cy} h14`} />
    </g>
  );
}

function Minus({ cx, cy }: { cx: number; cy: number }) {
  return (
    <g>
      <circle className="em-fill-bad" cx={cx} cy={cy} r="18" />
      <path className="em-on" d={`M${cx - 7} ${cy} h14`} />
    </g>
  );
}

export function emLabel(name: ArtName): string {
  switch (name) {
    case "efield":
      return "Field lines leaving a positive charge and ending on a negative charge";
    case "coulomb":
      return "Two like charges pushing apart along the line between them";
    case "plates":
      return "A uniform field between a pair of plates";
    case "bfield":
      return "Circular magnetic field around a wire";
    case "wire":
      return "A long straight wire and a short length of wire in its field";
    case "solenoid":
      return "A coil with a uniform field inside";
    case "faraday":
      return "A magnet moving toward a coil";
    case "flux":
      return "A loop tilted in a magnetic field";
    case "maxwell":
      return "Four cards, one for each of Maxwell's laws";
    default:
      return "";
  }
}

export function emScene(name: ArtName): ReactNode | null {
  switch (name) {
    case "efield":
      return (
        <g>
          <Sheet />
          <Mark n="01" x={36} y={40} label="FIELD LINES" />
          <path className="em-accent" d="M210 150 C 280 78, 360 78, 430 150" />
          <path className="em-accent" d="M210 150 C 280 112, 360 112, 430 150" />
          <path className="em-accent" d="M210 150 C 280 188, 360 188, 430 150" />
          <path className="em-accent" d="M210 150 C 280 222, 360 222, 430 150" />
          <Plus cx={188} cy={150} />
          <Minus cx={452} cy={150} />
        </g>
      );
    case "coulomb":
      return (
        <g>
          <Sheet />
          <Mark n="01" x={36} y={40} label="LIKE CHARGES" />
          <line className="em-ink" x1="220" y1="156" x2="400" y2="156" />
          <path className="em-fill-bad" d="M248 156 l16 -6 v12 z" />
          <path className="em-fill-bad" d="M392 156 l-16 -6 v12 z" />
          <Plus cx={176} cy={156} />
          <Plus cx={444} cy={156} />
          <text className="em-label" x="250" y="128">
            F = k q q / r²
          </text>
        </g>
      );
    case "plates":
      return (
        <g>
          <Sheet />
          <Mark n="01" x={36} y={40} label="UNIFORM FIELD" />
          <line className="em-accent" x1="190" y1="78" x2="190" y2="214" strokeWidth="6" />
          <line className="em-bad" x1="450" y1="78" x2="450" y2="214" strokeWidth="6" />
          {[108, 146, 184].map((y) => (
            <path key={y} className="em-ink" d={`M214 ${y} h200`} />
          ))}
          {[108, 146, 184].map((y) => (
            <path key={`h${y}`} className="em-fill-ink" d={`M400 ${y} l-11 -5.5 v11 z`} />
          ))}
          <text className="em-label" x="250" y="248">
            E = V / d
          </text>
        </g>
      );
    case "bfield":
      return (
        <g>
          <Sheet />
          <Mark n="01" x={36} y={40} label="AROUND THE WIRE" />
          <circle className="em-ink" cx="320" cy="156" r="16" />
          <circle className="em-fill-accent" cx="320" cy="156" r="4" />
          <circle className="em-accent" cx="320" cy="156" r="52" />
          <circle className="em-accent" cx="320" cy="156" r="92" strokeOpacity="0.55" />
          <path className="em-fill-accent" d="M372 156 l-8 -9 14 2 z" />
          <path className="em-fill-accent" d="M412 156 l-8 -9 14 2 z" />
        </g>
      );
    case "wire":
      return (
        <g>
          <Sheet />
          <Mark n="01" x={36} y={40} label="LONG WIRE" />
          <line className="em-ink" x1="230" y1="48" x2="230" y2="246" strokeWidth="2" />
          <circle className="em-accent" cx="340" cy="150" r="26" />
          <circle className="em-accent" cx="410" cy="150" r="48" strokeOpacity="0.6" />
          <path className="em-bad" d="M360 150 h78" strokeWidth="4" />
          <text className="em-label" x="330" y="236">
            B falls as 1/r
          </text>
        </g>
      );
    case "solenoid":
      return (
        <g>
          <Sheet />
          <Mark n="01" x={36} y={40} label="INSIDE THE COIL" />
          {Array.from({ length: 9 }, (_, i) => (
            <ellipse key={i} className="em-ink" cx={150 + i * 42} cy="156" rx="14" ry="46" />
          ))}
          <path className="em-accent" d="M168 156 h300" />
          <path className="em-fill-accent" d="M456 156 l-12 -6 v12 z" />
          <text className="em-label" x="250" y="248">
            B = μ₀ n I
          </text>
        </g>
      );
    case "faraday":
      return (
        <g>
          <Sheet />
          <Mark n="01" x={36} y={40} label="CHANGING FLUX" />
          <rect className="em-ink" x="390" y="78" width="64" height="128" rx="28" />
          <rect className="em-ink" x="406" y="78" width="32" height="128" rx="16" />
          <rect className="em-fill-bad" x="150" y="112" width="130" height="32" rx="8" />
          <rect className="em-fill-accent" x="150" y="144" width="130" height="32" rx="8" />
          <path className="em-ink" d="M286 144 h78" />
          <path className="em-fill-ink" d="M352 144 l-10 -6 v12 z" />
          <text className="em-label" x="168" y="104">
            N
          </text>
          <text className="em-label" x="168" y="210">
            S
          </text>
        </g>
      );
    case "flux":
      return (
        <g>
          <Sheet />
          <Mark n="01" x={36} y={40} label="FLUX" />
          {[88, 124, 160, 196].map((y) => (
            <path key={y} className="em-accent" d={`M70 ${y} h210`} />
          ))}
          <path className="em-ink" d="M360 196 L520 78 L558 108 L398 226 Z" />
          <text className="em-label" x="360" y="252">
            Φ = B A cos θ
          </text>
        </g>
      );
    case "maxwell":
      return (
        <g>
          <Sheet />
          <Mark n="01" x={36} y={36} label="FOUR FACTS" />
          {[
            ["1", "charges", "source E"],
            ["2", "B lines", "close"],
            ["3", "changing B", "makes E"],
            ["4", "changing E", "makes B"],
          ].map((item, i) => (
            <g key={item[0]} transform={`translate(${48 + i * 148} 78)`}>
              <rect className="em-card" width="132" height="150" rx="18" />
              <circle className="em-chip" cx="28" cy="28" r="12" />
              <text className="em-chip-num" x="28" y="32" textAnchor="middle">
                {item[0]}
              </text>
              <text className="em-label" x="16" y="78">
                {item[1]}
              </text>
              <text className="em-label" x="16" y="98">
                {item[2]}
              </text>
            </g>
          ))}
        </g>
      );
    default:
      return null;
  }
}

const BADGE_NAME: Record<string, string> = {
  efields: "Field Walker badge",
  bfields: "Compass Hand badge",
  faraday: "Flux Keeper badge",
};

export function EmBadge({ id }: { id: string }) {
  return (
    <span className="em-badge-wrap" data-unit="I">
      <svg className="badge" viewBox="0 0 72 72" role="img" aria-label={BADGE_NAME[id] ?? "Chapter badge"}>
        <circle className="medal-ring" cx="36" cy="36" r="30" />
        <circle className="medal-face" cx="36" cy="36" r="24" />
        {id === "bfields" ? (
          <g>
            <circle className="em-ink" cx="36" cy="38" r="10" />
            <path className="em-bad" d="M36 28 v14" strokeWidth="2" />
            <path className="em-fill-bad" d="M36 26 l-3.2 6 h6.4 z" />
          </g>
        ) : null}
        {id === "faraday" ? (
          <g>
            <rect className="em-ink" x="30" y="24" width="8" height="26" rx="4" />
            <path className="em-accent" d="M40 30 h12 M40 37 h12 M40 44 h12" />
          </g>
        ) : null}
        {id !== "bfields" && id !== "faraday" ? (
          <g>
            <path className="em-accent" d="M24 40c6-12 18-12 24 0" />
            <path className="em-accent" d="M22 40c8-5 20-5 28 0" />
            <circle className="em-fill-accent" cx="22" cy="40" r="2.5" />
          </g>
        ) : null}
      </svg>
    </span>
  );
}
