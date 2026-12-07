import badgeSvg from "../../public/art/chapter-10/badge.svg?raw";
import bossImpedanceSvg from "../../public/art/chapter-10/boss-impedance.svg?raw";
import impedancePartsSvg from "../../public/art/chapter-10/impedance-parts.svg?raw";
import phasorArrowSvg from "../../public/art/chapter-10/phasor-arrow.svg?raw";
import seriesRcAcSvg from "../../public/art/chapter-10/series-rc-ac.svg?raw";
import type { ArtName } from "../course/types";
import { unitFor } from "./theme/units";

const NAMES = ["phasor", "impedance-parts", "series-rc-ac", "boss-impedance"] as const;
export type PhasorsArtName = (typeof NAMES)[number];

const SOURCES: Record<PhasorsArtName, string> = {
  phasor: phasorArrowSvg,
  "impedance-parts": impedancePartsSvg,
  "series-rc-ac": seriesRcAcSvg,
  "boss-impedance": bossImpedanceSvg,
};

export function isPhasorsArt(name: ArtName): name is PhasorsArtName {
  return (NAMES as readonly string[]).includes(name);
}

export function PhasorsArt({ name }: { name: PhasorsArtName }) {
  return (
    <div
      className="art-frame"
      data-art={name}
      data-unit={unitFor("phasors")}
      dangerouslySetInnerHTML={{ __html: SOURCES[name] }}
    />
  );
}

export function PhasorsBadge({ earned = true }: { earned?: boolean }) {
  return (
    <span
      className={earned ? "badge is-earned" : "badge is-locked"}
      data-unit={unitFor("phasors")}
      dangerouslySetInnerHTML={{ __html: badgeSvg }}
    />
  );
}
