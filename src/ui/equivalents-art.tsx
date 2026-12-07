import badgeSvg from "../../public/art/chapter-07/badge.svg?raw";
import blackBoxSvg from "../../public/art/chapter-07/black-box.svg?raw";
import loadRemovedSvg from "../../public/art/chapter-07/load-removed.svg?raw";
import originalCircuitSvg from "../../public/art/chapter-07/original-circuit.svg?raw";
import sourcesOffSvg from "../../public/art/chapter-07/sources-off.svg?raw";
import theveninNortonSvg from "../../public/art/chapter-07/thevenin-norton.svg?raw";
import type { ArtName } from "../course/types";
import { unitFor } from "./theme/units";

const NAMES = ["thevenin", "eq-original", "eq-voc", "eq-rth", "eq-blackbox"] as const;
export type EquivalentsArtName = (typeof NAMES)[number];

const SOURCES: Record<EquivalentsArtName, string> = {
  thevenin: theveninNortonSvg,
  "eq-original": originalCircuitSvg,
  "eq-voc": loadRemovedSvg,
  "eq-rth": sourcesOffSvg,
  "eq-blackbox": blackBoxSvg,
};

export function isEquivalentsArt(name: ArtName): name is EquivalentsArtName {
  return (NAMES as readonly string[]).includes(name);
}

export function EquivalentsArt({ name }: { name: EquivalentsArtName }) {
  return (
    <div
      className="art-frame"
      data-art={name}
      data-unit={unitFor("equivalents")}
      dangerouslySetInnerHTML={{ __html: SOURCES[name] }}
    />
  );
}

export function EquivalentsBadge({ earned = true }: { earned?: boolean }) {
  return (
    <span
      className={earned ? "badge is-earned" : "badge is-locked"}
      data-unit={unitFor("equivalents")}
      dangerouslySetInnerHTML={{ __html: badgeSvg }}
    />
  );
}
