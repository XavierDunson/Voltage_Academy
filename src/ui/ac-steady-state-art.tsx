import acTheveninSvg from "../../public/art/chapter-20/ac-thevenin.svg?raw";
import badgeSvg from "../../public/art/chapter-20/badge.svg?raw";
import bossCrossoverSvg from "../../public/art/chapter-20/boss-crossover.svg?raw";
import impedanceElementsSvg from "../../public/art/chapter-20/impedance-elements.svg?raw";
import parallelAdmittanceSvg from "../../public/art/chapter-20/parallel-admittance.svg?raw";
import seriesPhasorSvg from "../../public/art/chapter-20/series-phasor.svg?raw";
import { isMappedChapter, unitFor, type UnitId } from "./theme/units";

const NAMES = ["ac-net-z", "ac-net-series", "ac-net-parallel", "ac-net-thevenin", "ac-net-boss"] as const;
export type AcSteadyStateArtName = (typeof NAMES)[number];

const SOURCES: Record<AcSteadyStateArtName, string> = {
  "ac-net-z": impedanceElementsSvg,
  "ac-net-series": seriesPhasorSvg,
  "ac-net-parallel": parallelAdmittanceSvg,
  "ac-net-thevenin": acTheveninSvg,
  "ac-net-boss": bossCrossoverSvg,
};

function acSteadyStateUnit(): UnitId {
  return isMappedChapter("ac-steady-state") ? unitFor("ac-steady-state") : "E";
}

export function isAcSteadyStateArt(name: string): name is AcSteadyStateArtName {
  return (NAMES as readonly string[]).includes(name);
}

export function AcSteadyStateArt({ name }: { name: AcSteadyStateArtName }) {
  return (
    <div
      className="art-frame"
      data-art={name}
      data-unit={acSteadyStateUnit()}
      dangerouslySetInnerHTML={{ __html: SOURCES[name] }}
    />
  );
}

export function AcSteadyStateBadge({ earned = true }: { earned?: boolean }) {
  return (
    <span
      className={earned ? "badge is-earned" : "badge is-locked"}
      data-unit={acSteadyStateUnit()}
      dangerouslySetInnerHTML={{ __html: badgeSvg }}
    />
  );
}
