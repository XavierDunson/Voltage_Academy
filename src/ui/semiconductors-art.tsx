import badgeSvg from "../../public/art/chapter-25/badge.svg?raw";
import bossJunctionSvg from "../../public/art/chapter-25/boss-junction.svg?raw";
import crystalsBandsSvg from "../../public/art/chapter-25/crystals-bands.svg?raw";
import dopingNpSvg from "../../public/art/chapter-25/doping-np.svg?raw";
import driftDiffusionSvg from "../../public/art/chapter-25/drift-diffusion.svg?raw";
import pnJunctionSvg from "../../public/art/chapter-25/pn-junction.svg?raw";
import { isMappedChapter, unitFor } from "./theme/units";

const NAMES = [
  "semi-lattice",
  "semi-doping",
  "semi-drift",
  "semi-junction",
  "semi-boss",
] as const;

export type SemiconductorsArtName = (typeof NAMES)[number];

const SOURCES: Record<SemiconductorsArtName, string> = {
  "semi-lattice": crystalsBandsSvg,
  "semi-doping": dopingNpSvg,
  "semi-drift": driftDiffusionSvg,
  "semi-junction": pnJunctionSvg,
  "semi-boss": bossJunctionSvg,
};

function semiconductorsUnit() {
  return isMappedChapter("semiconductors") ? unitFor("semiconductors") : "G";
}

export function isSemiconductorsArt(name: string): name is SemiconductorsArtName {
  return (NAMES as readonly string[]).includes(name);
}

export function SemiconductorsArt({ name }: { name: SemiconductorsArtName }) {
  return (
    <div
      className="art-frame"
      data-art={name}
      data-unit={semiconductorsUnit()}
      dangerouslySetInnerHTML={{ __html: SOURCES[name] }}
    />
  );
}

export function SemiconductorsBadge({ earned = true }: { earned?: boolean }) {
  return (
    <span
      className={earned ? "badge is-earned" : "badge is-locked"}
      data-unit={semiconductorsUnit()}
      dangerouslySetInnerHTML={{ __html: badgeSvg }}
    />
  );
}
