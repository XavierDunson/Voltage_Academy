import badgeSvg from "../../public/art/chapter-18/badge.svg?raw";
import bossMixerSvg from "../../public/art/chapter-18/boss-mixer.svg?raw";
import linearitySvg from "../../public/art/chapter-18/linearity.svg?raw";
import mixedSourcesSvg from "../../public/art/chapter-18/mixed-sources.svg?raw";
import sourceTransformSvg from "../../public/art/chapter-18/source-transform.svg?raw";
import twoSourcesSvg from "../../public/art/chapter-18/two-sources.svg?raw";
import { isMappedChapter, unitFor } from "./theme/units";

const NAMES = [
  "sup-linearity",
  "sup-two-sources",
  "sup-mixed",
  "sup-transform",
  "sup-boss",
] as const;

export type SuperpositionArtName = (typeof NAMES)[number];

const SOURCES: Record<SuperpositionArtName, string> = {
  "sup-linearity": linearitySvg,
  "sup-two-sources": twoSourcesSvg,
  "sup-mixed": mixedSourcesSvg,
  "sup-transform": sourceTransformSvg,
  "sup-boss": bossMixerSvg,
};

function superpositionUnit() {
  return isMappedChapter("superposition") ? unitFor("superposition") : "B";
}

export function isSuperpositionArt(name: string): name is SuperpositionArtName {
  return (NAMES as readonly string[]).includes(name);
}

export function SuperpositionArt({ name }: { name: SuperpositionArtName }) {
  return (
    <div
      className="art-frame"
      data-art={name}
      data-unit={superpositionUnit()}
      dangerouslySetInnerHTML={{ __html: SOURCES[name] }}
    />
  );
}

export function SuperpositionBadge({ earned = true }: { earned?: boolean }) {
  return (
    <span
      className={earned ? "badge is-earned" : "badge is-locked"}
      data-unit={superpositionUnit()}
      dangerouslySetInnerHTML={{ __html: badgeSvg }}
    />
  );
}
