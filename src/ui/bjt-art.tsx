import badgeSvg from "../../public/art/chapter-27/badge.svg?raw";
import bjtCurrentsSvg from "../../public/art/chapter-27/bjt-currents.svg?raw";
import bjtDividerBiasSvg from "../../public/art/chapter-27/bjt-divider-bias.svg?raw";
import bjtRegionsSvg from "../../public/art/chapter-27/bjt-regions.svg?raw";
import bjtSwitchSvg from "../../public/art/chapter-27/bjt-switch.svg?raw";
import bossDriverSvg from "../../public/art/chapter-27/boss-driver.svg?raw";
import { isMappedChapter, unitFor, type UnitId } from "./theme/units";

const NAMES = ["bjt-currents", "bjt-regions", "bjt-switch", "bjt-bias", "bjt-boss"] as const;
export type BjtArtName = (typeof NAMES)[number];

const SOURCES: Record<BjtArtName, string> = {
  "bjt-currents": bjtCurrentsSvg,
  "bjt-regions": bjtRegionsSvg,
  "bjt-switch": bjtSwitchSvg,
  "bjt-bias": bjtDividerBiasSvg,
  "bjt-boss": bossDriverSvg,
};

function bjtUnit(): UnitId {
  if (isMappedChapter("bjts")) return unitFor("bjts");
  if (isMappedChapter("bjt")) return unitFor("bjt");
  return "G";
}

export function isBjtArt(name: string): name is BjtArtName {
  return (NAMES as readonly string[]).includes(name);
}

export function BjtArt({ name }: { name: BjtArtName }) {
  return (
    <div
      className="art-frame"
      data-art={name}
      data-unit={bjtUnit()}
      dangerouslySetInnerHTML={{ __html: SOURCES[name] }}
    />
  );
}

export function BjtBadge({ earned = true }: { earned?: boolean }) {
  return (
    <span
      className={earned ? "badge is-earned" : "badge is-locked"}
      data-unit={bjtUnit()}
      dangerouslySetInnerHTML={{ __html: badgeSvg }}
    />
  );
}
