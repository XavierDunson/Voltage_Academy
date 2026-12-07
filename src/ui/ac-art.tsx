import badgeSvg from "../../public/art/chapter-09/badge.svg?raw";
import peakRmsSvg from "../../public/art/chapter-09/peak-rms.svg?raw";
import phaseShiftSvg from "../../public/art/chapter-09/phase-shift.svg?raw";
import scopeReadSvg from "../../public/art/chapter-09/scope-read.svg?raw";
import unitSineSvg from "../../public/art/chapter-09/unit-sine.svg?raw";
import type { ArtName } from "../course/types";
import { unitFor } from "./theme/units";

const NAMES = ["sine", "ac-phase", "ac-peak", "ac-scope"] as const;
export type AcArtName = (typeof NAMES)[number];

const SOURCES: Record<AcArtName, string> = {
  sine: unitSineSvg,
  "ac-phase": phaseShiftSvg,
  "ac-peak": peakRmsSvg,
  "ac-scope": scopeReadSvg,
};

export function isAcArt(name: ArtName): name is AcArtName {
  return (NAMES as readonly string[]).includes(name);
}

export function AcArt({ name }: { name: AcArtName }) {
  return (
    <div
      className="art-frame"
      data-art={name}
      data-unit={unitFor("ac")}
      dangerouslySetInnerHTML={{ __html: SOURCES[name] }}
    />
  );
}

export function AcBadge({ earned = true }: { earned?: boolean }) {
  return (
    <span
      className={earned ? "badge is-earned" : "badge is-locked"}
      data-unit={unitFor("ac")}
      dangerouslySetInnerHTML={{ __html: badgeSvg }}
    />
  );
}
