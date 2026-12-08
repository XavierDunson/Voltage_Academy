import badgeSvg from "../../public/art/chapter-28/badge.svg?raw";
import bossHbridgeSvg from "../../public/art/chapter-28/boss-hbridge.svg?raw";
import cmosInverterSvg from "../../public/art/chapter-28/cmos-inverter.svg?raw";
import mosfetBiasSvg from "../../public/art/chapter-28/mosfet-bias.svg?raw";
import mosfetRegionsSvg from "../../public/art/chapter-28/mosfet-regions.svg?raw";
import mosfetSwitchSvg from "../../public/art/chapter-28/mosfet-switch.svg?raw";
import { isMappedChapter, unitFor, type UnitId } from "./theme/units";

const NAMES = [
  "mosfet-regions",
  "mosfet-bias",
  "mosfet-switch",
  "mosfet-cmos",
  "mosfet-boss",
] as const;

export type MosfetArtName = (typeof NAMES)[number];

const SOURCES: Record<MosfetArtName, string> = {
  "mosfet-regions": mosfetRegionsSvg,
  "mosfet-bias": mosfetBiasSvg,
  "mosfet-switch": mosfetSwitchSvg,
  "mosfet-cmos": cmosInverterSvg,
  "mosfet-boss": bossHbridgeSvg,
};

function mosfetUnit(): UnitId {
  if (isMappedChapter("mosfets")) return unitFor("mosfets");
  if (isMappedChapter("mosfet")) return unitFor("mosfet");
  return "G";
}

export function isMosfetArt(name: string): name is MosfetArtName {
  return (NAMES as readonly string[]).includes(name);
}

export function MosfetArt({ name }: { name: MosfetArtName }) {
  return (
    <div
      className="art-frame"
      data-art={name}
      data-unit={mosfetUnit()}
      dangerouslySetInnerHTML={{ __html: SOURCES[name] }}
    />
  );
}

export function MosfetBadge({ earned = true }: { earned?: boolean }) {
  return (
    <span
      className={earned ? "badge is-earned" : "badge is-locked"}
      data-unit={mosfetUnit()}
      dangerouslySetInnerHTML={{ __html: badgeSvg }}
    />
  );
}
