export interface PnJunctionSpec {
  kind: "pn-junction";
  mode: "doped-bar" | "equilibrium-pn" | "carrier-profile" | "boss-junction";
  pRegionLabel: string;
  nRegionLabel: string;
  junctionLabel: string;
  statusText?: string;
  highlight?: "p-side" | "n-side" | "depletion" | "bar";
}

const PAPER = "var(--paper)";
const PAPER_HI = "var(--paper-hi)";
const PAPER_LO = "var(--paper-lo)";
const INK = "var(--ink)";
const INK_2 = "var(--ink-2)";
const INK_3 = "var(--ink-3)";
const RULE = "var(--rule)";
const ACCENT = "var(--accent)";
const ACCENT_INK = "var(--accent-ink)";
const ACCENT_SOFT = "var(--accent-soft)";
const OK = "var(--ok)";
const OK_INK = "var(--ok-ink)";
const PWR = "var(--k-pwr)";
const SIG = "var(--k-sig)";
const CTL = "var(--k-ctl)";
const MONO = "var(--mono)";

function buildAriaLabel(spec: PnJunctionSpec): string {
  const modeDesc: Record<PnJunctionSpec["mode"], string> = {
    "doped-bar": "Doped semiconductor bar schematic",
    "equilibrium-pn": "Equilibrium p-n junction depletion diagram",
    "carrier-profile": "Semiconductor carrier concentration profile",
    "boss-junction": "Asymmetric p-plus to n step junction schematic",
  };
  const parts = [
    modeDesc[spec.mode],
    spec.pRegionLabel,
    spec.junctionLabel,
    spec.nRegionLabel,
    spec.statusText,
  ].filter(Boolean);
  return parts.join(", ");
}

function StatusFooter({ statusText }: { statusText?: string }) {
  if (!statusText) return null;
  return (
    <g>
      <rect x="64" y="182" width="432" height="24" rx="12" fill={PAPER} stroke={RULE} strokeWidth="1.1" />
      <text x="280" y="198" textAnchor="middle" fill={ACCENT_INK} fontSize="11" fontWeight="600" fontFamily={MONO}>
        {statusText}
      </text>
    </g>
  );
}

function DopedBarView({ spec }: { spec: PnJunctionSpec }) {
  const hiBar = spec.highlight === "bar";
  const hiP = spec.highlight === "p-side";
  const hiN = spec.highlight === "n-side";
  const hiDep = spec.highlight === "depletion";

  return (
    <g>
      <text x="24" y="24" fill={INK_3} fontSize="10.5" fontWeight="600" fontFamily={MONO} letterSpacing="0.06em">
        DOPED SILICON BAR
      </text>

      <text x="150" y="48" textAnchor="middle" fill={hiP ? ACCENT_INK : PWR} fontSize="11.5" fontWeight="600" fontFamily={MONO}>
        {spec.pRegionLabel}
      </text>
      <text x="410" y="48" textAnchor="middle" fill={hiN ? ACCENT_INK : SIG} fontSize="11.5" fontWeight="600" fontFamily={MONO}>
        {spec.nRegionLabel}
      </text>

      {/* Terminal leads & contacts */}
      <line x1="42" y1="96" x2="76" y2="96" stroke={INK} strokeWidth="2" />
      <circle cx="42" cy="96" r="4.5" fill={PWR} />
      <line x1="484" y1="96" x2="518" y2="96" stroke={INK} strokeWidth="2" />
      <circle cx="518" cy="96" r="4.5" fill={SIG} />

      <rect x="76" y="66" width="14" height="60" rx="3" fill={PAPER_LO} stroke={INK} strokeWidth="1.5" />
      <rect x="470" y="66" width="14" height="60" rx="3" fill={PAPER_LO} stroke={INK} strokeWidth="1.5" />

      {/* Semiconductor bar body */}
      <rect
        x="90"
        y="62"
        width="380"
        height="68"
        rx="6"
        fill={hiBar ? ACCENT_SOFT : PAPER}
        stroke={hiBar ? ACCENT : INK}
        strokeWidth={hiBar ? "2.4" : "1.8"}
      />

      {hiP ? <rect x="92" y="64" width="188" height="64" rx="4" fill={ACCENT_SOFT} stroke={ACCENT} strokeWidth="1.6" /> : null}
      {hiN ? <rect x="280" y="64" width="188" height="64" rx="4" fill={ACCENT_SOFT} stroke={ACCENT} strokeWidth="1.6" /> : null}
      {hiDep ? <rect x="224" y="64" width="112" height="64" rx="3" fill={ACCENT_SOFT} stroke={ACCENT} strokeWidth="1.6" /> : null}

      {/* Uniform carrier lattice dots + drift vector */}
      <g fill={SIG} opacity="0.75">
        <circle cx="132" cy="82" r="3.5" />
        <circle cx="206" cy="82" r="3.5" />
        <circle cx="280" cy="82" r="3.5" />
        <circle cx="354" cy="82" r="3.5" />
        <circle cx="428" cy="82" r="3.5" />
      </g>
      <g fill="none" stroke={PWR} strokeWidth="1.7">
        <circle cx="169" cy="112" r="4" />
        <circle cx="243" cy="112" r="4" />
        <circle cx="317" cy="112" r="4" />
        <circle cx="391" cy="112" r="4" />
      </g>

      {/* Center flow vector */}
      <line x1="196" y1="97" x2="360" y2="97" stroke={ACCENT} strokeWidth="2.2" strokeLinecap="round" />
      <path d="M352 92 L362 97 L352 102" fill="none" stroke={ACCENT} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />

      <text x="280" y="156" textAnchor="middle" fill={INK} fontSize="12" fontWeight="600" fontFamily={MONO}>
        {spec.junctionLabel}
      </text>

      <StatusFooter statusText={spec.statusText} />
    </g>
  );
}

function EquilibriumPnView({ spec }: { spec: PnJunctionSpec }) {
  const hiP = spec.highlight === "p-side";
  const hiN = spec.highlight === "n-side";
  const hiDep = spec.highlight === "depletion";
  const hiBar = spec.highlight === "bar";

  return (
    <g>
      <text x="24" y="24" fill={INK_3} fontSize="10.5" fontWeight="600" fontFamily={MONO} letterSpacing="0.06em">
        EQUILIBRIUM P-N JUNCTION
      </text>

      <text x="135" y="48" textAnchor="middle" fill={hiP ? ACCENT_INK : PWR} fontSize="11.5" fontWeight="600" fontFamily={MONO}>
        {spec.pRegionLabel}
      </text>
      <text x="425" y="48" textAnchor="middle" fill={hiN ? ACCENT_INK : SIG} fontSize="11.5" fontWeight="600" fontFamily={MONO}>
        {spec.nRegionLabel}
      </text>

      {/* Main slab */}
      <rect
        x="56"
        y="60"
        width="448"
        height="74"
        rx="8"
        fill={PAPER}
        stroke={hiBar ? ACCENT : INK}
        strokeWidth={hiBar ? "2.4" : "1.8"}
      />
      <rect
        x="56"
        y="60"
        width="150"
        height="74"
        rx="8"
        fill={PWR}
        fillOpacity={hiP ? "0.14" : "0.06"}
        stroke={hiP ? ACCENT : "none"}
        strokeWidth={hiP ? "2" : "0"}
      />
      <rect
        x="354"
        y="60"
        width="150"
        height="74"
        rx="8"
        fill={SIG}
        fillOpacity={hiN ? "0.14" : "0.06"}
        stroke={hiN ? ACCENT : "none"}
        strokeWidth={hiN ? "2" : "0"}
      />
      <rect
        x="206"
        y="60"
        width="148"
        height="74"
        fill={ACCENT}
        fillOpacity={hiDep ? "0.18" : "0.09"}
        stroke={hiDep ? ACCENT : "none"}
        strokeWidth={hiDep ? "2" : "0"}
      />

      {/* Depletion edges and metallurgical junction */}
      <line x1="206" y1="58" x2="206" y2="148" stroke={RULE} strokeWidth="1.4" strokeDasharray="4 3" />
      <line x1="280" y1="56" x2="280" y2="112" stroke={INK} strokeWidth="1.5" strokeDasharray="4 3" />
      <line x1="280" y1="132" x2="280" y2="146" stroke={INK} strokeWidth="1.5" strokeDasharray="4 3" />
      <line x1="354" y1="58" x2="354" y2="148" stroke={RULE} strokeWidth="1.4" strokeDasharray="4 3" />

      {/* Mobile holes on neutral p-side */}
      <g fill={PAPER_HI} stroke={PWR} strokeWidth="1.8">
        <circle cx="92" cy="82" r="4.5" />
        <circle cx="132" cy="108" r="4.5" />
        <circle cx="172" cy="82" r="4.5" />
      </g>
      <text x="132" y="126" textAnchor="middle" fill={PWR} fontSize="9.5" fontFamily={MONO}>
        h⁺ majority
      </text>

      {/* Fixed acceptor ions (-) on p-side of depletion */}
      <g fontFamily={MONO} fontSize="11" fontWeight="700" textAnchor="middle">
        <rect x="216" y="70" width="16" height="16" rx="3" fill={PAPER_HI} stroke={PWR} strokeWidth="1.3" />
        <text x="224" y="81.5" fill={PWR}>−</text>
        <rect x="238" y="70" width="16" height="16" rx="3" fill={PAPER_HI} stroke={PWR} strokeWidth="1.3" />
        <text x="246" y="81.5" fill={PWR}>−</text>
        <rect x="260" y="70" width="16" height="16" rx="3" fill={PAPER_HI} stroke={PWR} strokeWidth="1.3" />
        <text x="268" y="81.5" fill={PWR}>−</text>
      </g>

      {/* Fixed donor ions (+) on n-side of depletion */}
      <g fontFamily={MONO} fontSize="11" fontWeight="700" textAnchor="middle">
        <rect x="284" y="70" width="16" height="16" rx="3" fill={PAPER_HI} stroke={SIG} strokeWidth="1.3" />
        <text x="292" y="81.5" fill={SIG}>+</text>
        <rect x="306" y="70" width="16" height="16" rx="3" fill={PAPER_HI} stroke={SIG} strokeWidth="1.3" />
        <text x="314" y="81.5" fill={SIG}>+</text>
        <rect x="328" y="70" width="16" height="16" rx="3" fill={PAPER_HI} stroke={SIG} strokeWidth="1.3" />
        <text x="336" y="81.5" fill={SIG}>+</text>
      </g>

      {/* Internal electric field vector E_bi (n -> p) */}
      <line x1="340" y1="106" x2="222" y2="106" stroke={ACCENT} strokeWidth="2.4" strokeLinecap="round" />
      <path d="M230 101 L220 106 L230 111" fill="none" stroke={ACCENT} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      <text x="280" y="126" textAnchor="middle" fill={ACCENT_INK} fontSize="10" fontWeight="600" fontFamily={MONO}>
        E_bi ←
      </text>

      {/* Mobile electrons on neutral n-side */}
      <g fill={SIG}>
        <circle cx="388" cy="108" r="4.5" />
        <circle cx="428" cy="82" r="4.5" />
        <circle cx="468" cy="108" r="4.5" />
      </g>
      <text x="428" y="126" textAnchor="middle" fill={SIG} fontSize="9.5" fontFamily={MONO}>
        e⁻ majority
      </text>

      {/* Depletion span bracket & junction label */}
      <path d="M206 142 V150 M206 146 H354 M354 142 V150" fill="none" stroke={ACCENT} strokeWidth="1.5" />
      <text x="280" y="164" textAnchor="middle" fill={ACCENT_INK} fontSize="11.5" fontWeight="600" fontFamily={MONO}>
        {spec.junctionLabel}
      </text>

      <StatusFooter statusText={spec.statusText} />
    </g>
  );
}

function CarrierProfileView({ spec }: { spec: PnJunctionSpec }) {
  const hiP = spec.highlight === "p-side";
  const hiN = spec.highlight === "n-side";
  const hiDep = spec.highlight === "depletion";
  const hiBar = spec.highlight === "bar";

  return (
    <g>
      <text x="24" y="24" fill={INK_3} fontSize="10.5" fontWeight="600" fontFamily={MONO} letterSpacing="0.06em">
        CARRIER PROFILE (LOG SCALE)
      </text>

      <text x="150" y="40" textAnchor="middle" fill={hiP ? ACCENT_INK : PWR} fontSize="11" fontWeight="600" fontFamily={MONO}>
        {spec.pRegionLabel}
      </text>
      <text x="410" y="40" textAnchor="middle" fill={hiN ? ACCENT_INK : SIG} fontSize="11" fontWeight="600" fontFamily={MONO}>
        {spec.nRegionLabel}
      </text>

      {/* Plot box */}
      <rect
        x="72"
        y="48"
        width="416"
        height="104"
        rx="8"
        fill={PAPER}
        stroke={hiBar ? ACCENT : RULE}
        strokeWidth={hiBar ? "2" : "1.4"}
      />

      {hiP ? <rect x="72" y="48" width="152" height="104" rx="6" fill={ACCENT_SOFT} /> : null}
      {hiDep ? <rect x="224" y="48" width="112" height="104" fill={ACCENT_SOFT} /> : null}
      {hiN ? <rect x="336" y="48" width="152" height="104" rx="6" fill={ACCENT_SOFT} /> : null}

      {/* Depletion transition guides & intrinsic level */}
      <line x1="224" y1="48" x2="224" y2="152" stroke={RULE} strokeWidth="1.2" strokeDasharray="3 3" />
      <line x1="280" y1="48" x2="280" y2="152" stroke={INK_2} strokeWidth="1.3" strokeDasharray="4 3" />
      <line x1="336" y1="48" x2="336" y2="152" stroke={RULE} strokeWidth="1.2" strokeDasharray="3 3" />
      <line x1="72" y1="100" x2="488" y2="100" stroke={CTL} strokeWidth="1.2" strokeDasharray="4 3" />

      <text x="64" y="104" textAnchor="end" fill={INK_3} fontSize="10" fontWeight="600" fontFamily={MONO}>
        nᵢ
      </text>
      <text x="64" y="64" textAnchor="end" fill={INK_3} fontSize="9.5" fontFamily={MONO}>
        high
      </text>
      <text x="64" y="144" textAnchor="end" fill={INK_3} fontSize="9.5" fontFamily={MONO}>
        low
      </text>

      {/* Hole profile p(x) */}
      <path
        d="M78 62 H224 C264 62 296 138 336 138 H482"
        fill="none"
        stroke={PWR}
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <text x="98" y="77" fill={PWR} fontSize="10.5" fontWeight="600" fontFamily={MONO}>
        p(x)
      </text>

      {/* Electron profile n(x) */}
      <path
        d="M78 138 H224 C264 138 296 62 336 62 H482"
        fill="none"
        stroke={SIG}
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <text x="462" y="77" textAnchor="end" fill={SIG} fontSize="10.5" fontWeight="600" fontFamily={MONO}>
        n(x)
      </text>

      {/* Equilibrium product tag */}
      <circle cx="280" cy="100" r="3.8" fill={ACCENT} stroke={PAPER_HI} strokeWidth="1.2" />

      <text x="280" y="168" textAnchor="middle" fill={ACCENT_INK} fontSize="11.5" fontWeight="600" fontFamily={MONO}>
        {spec.junctionLabel}
      </text>

      <StatusFooter statusText={spec.statusText} />
    </g>
  );
}

function BossJunctionView({ spec }: { spec: PnJunctionSpec }) {
  const hiP = spec.highlight === "p-side";
  const hiN = spec.highlight === "n-side";
  const hiDep = spec.highlight === "depletion";
  const hiBar = spec.highlight === "bar";

  return (
    <g>
      <text x="24" y="24" fill={INK_3} fontSize="10.5" fontWeight="600" fontFamily={MONO} letterSpacing="0.06em">
        CALIBRATED STEP JUNCTION · p⁺−n
      </text>

      <text x="132" y="44" textAnchor="middle" fill={hiP ? ACCENT_INK : PWR} fontSize="11.5" fontWeight="600" fontFamily={MONO}>
        {spec.pRegionLabel}
      </text>
      <text x="430" y="44" textAnchor="middle" fill={hiN ? ACCENT_INK : SIG} fontSize="11.5" fontWeight="600" fontFamily={MONO}>
        {spec.nRegionLabel}
      </text>

      {/* Asymmetric step-junction slab: narrow xp (176..196), wide xn (196..388) */}
      <rect
        x="56"
        y="54"
        width="448"
        height="64"
        rx="8"
        fill={PAPER}
        stroke={hiBar ? ACCENT : INK}
        strokeWidth={hiBar ? "2.4" : "1.8"}
      />
      <rect
        x="56"
        y="54"
        width="120"
        height="64"
        rx="8"
        fill={PWR}
        fillOpacity={hiP ? "0.16" : "0.08"}
        stroke={hiP ? ACCENT : "none"}
        strokeWidth={hiP ? "2" : "0"}
      />
      <rect
        x="176"
        y="54"
        width="212"
        height="64"
        fill={ACCENT}
        fillOpacity={hiDep ? "0.18" : "0.09"}
        stroke={hiDep ? ACCENT : "none"}
        strokeWidth={hiDep ? "2" : "0"}
      />
      <rect
        x="388"
        y="54"
        width="116"
        height="64"
        rx="8"
        fill={SIG}
        fillOpacity={hiN ? "0.16" : "0.06"}
        stroke={hiN ? ACCENT : "none"}
        strokeWidth={hiN ? "2" : "0"}
      />

      {/* Asymmetric depletion lines */}
      <line x1="176" y1="54" x2="176" y2="132" stroke={PWR} strokeWidth="1.4" strokeDasharray="3 3" />
      <line x1="196" y1="52" x2="196" y2="136" stroke={INK} strokeWidth="1.6" strokeDasharray="4 3" />
      <line x1="388" y1="54" x2="388" y2="132" stroke={SIG} strokeWidth="1.4" strokeDasharray="3 3" />

      {/* Dense p+ region */}
      <text x="116" y="84" textAnchor="middle" fill={PWR} fontSize="11.5" fontWeight="700" fontFamily={MONO}>
        p⁺ (high N_A)
      </text>
      <text x="116" y="102" textAnchor="middle" fill={INK_3} fontSize="9.5" fontFamily={MONO}>
        narrow xₚ
      </text>

      {/* Narrow xp acceptor ions */}
      <g fill={PWR} fontFamily={MONO} fontSize="10.5" fontWeight="700" textAnchor="middle">
        <text x="186" y="72">−</text>
        <text x="186" y="89">−</text>
        <text x="186" y="106">−</text>
      </g>

      {/* Wide xn donor ions */}
      <g fill={SIG} fontFamily={MONO} fontSize="11" fontWeight="700" textAnchor="middle">
        <text x="224" y="82">+</text>
        <text x="266" y="82">+</text>
        <text x="308" y="82">+</text>
        <text x="350" y="82">+</text>
      </g>
      <line x1="364" y1="100" x2="212" y2="100" stroke={ACCENT} strokeWidth="2.1" strokeLinecap="round" />
      <path d="M220 96 L210 100 L220 104" fill="none" stroke={ACCENT} strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />

      {/* Lightly doped n region */}
      <text x="446" y="84" textAnchor="middle" fill={SIG} fontSize="11.5" fontWeight="600" fontFamily={MONO}>
        n (low N_D)
      </text>
      <text x="446" y="102" textAnchor="middle" fill={INK_3} fontSize="9.5" fontFamily={MONO}>
        wide xₙ
      </text>

      {/* Dimension ticks & charge balance readout */}
      <line x1="176" y1="130" x2="196" y2="130" stroke={PWR} strokeWidth="2" />
      <text x="168" y="133" textAnchor="end" fill={PWR} fontSize="10" fontWeight="600" fontFamily={MONO}>
        xₚ
      </text>
      <line x1="198" y1="130" x2="386" y2="130" stroke={SIG} strokeWidth="2" />
      <path d="M204 127 L197 130 L204 133 M380 127 L387 130 L380 133" fill="none" stroke={SIG} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <text x="292" y="143" textAnchor="middle" fill={SIG} fontSize="10" fontWeight="600" fontFamily={MONO}>
        xₙ ≫ xₚ
      </text>

      {/* Calibrated indicator pill */}
      <circle cx="436" cy="20" r="4" fill={OK} />
      <text x="536" y="24" textAnchor="end" fill={OK_INK} fontSize="10" fontWeight="600" fontFamily={MONO}>
        N_A·xₚ = N_D·xₙ
      </text>

      <text x="280" y="166" textAnchor="middle" fill={ACCENT_INK} fontSize="11.5" fontWeight="600" fontFamily={MONO}>
        {spec.junctionLabel}
      </text>

      <StatusFooter statusText={spec.statusText} />
    </g>
  );
}

export function PnJunctionSchematic({ spec }: { spec: PnJunctionSpec }) {
  return (
    <svg viewBox="0 0 560 220" role="img" aria-label={buildAriaLabel(spec)} className="lab-sch">
      <rect width="560" height="220" rx="16" fill={PAPER_HI} stroke={RULE} strokeWidth="1.2" />
      <g stroke={INK} strokeOpacity="0.05" fill="none">
        <path d="M28 56 H532 M28 110 H532 M28 164 H532 M140 20 V200 M280 20 V200 M420 20 V200" />
      </g>
      {spec.mode === "doped-bar" ? <DopedBarView spec={spec} /> : null}
      {spec.mode === "equilibrium-pn" ? <EquilibriumPnView spec={spec} /> : null}
      {spec.mode === "carrier-profile" ? <CarrierProfileView spec={spec} /> : null}
      {spec.mode === "boss-junction" ? <BossJunctionView spec={spec} /> : null}
    </svg>
  );
}
