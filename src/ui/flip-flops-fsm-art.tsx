import badgeSvg from "../../public/art/chapter-15/badge.svg?raw";
import bossCrosswalkSvg from "../../public/art/chapter-15/boss-crosswalk.svg?raw";
import countersSvg from "../../public/art/chapter-15/counters.svg?raw";
import dffEdgeSvg from "../../public/art/chapter-15/dff-edge.svg?raw";
import fsmDiagramSvg from "../../public/art/chapter-15/fsm-diagram.svg?raw";
import latchesSvg from "../../public/art/chapter-15/latches.svg?raw";
import type { ArtName } from "../course/types";
import { unitFor } from "./theme/units";

const NAMES = ["ff-latches", "ff-edge", "ff-counters", "ff-fsm", "ff-boss"] as const;
export type FlipFlopsFsmArtName = (typeof NAMES)[number];

const SOURCES: Record<FlipFlopsFsmArtName, string> = {
  "ff-latches": latchesSvg,
  "ff-edge": dffEdgeSvg,
  "ff-counters": countersSvg,
  "ff-fsm": fsmDiagramSvg,
  "ff-boss": bossCrosswalkSvg,
};

export function isFlipFlopsFsmArt(name: ArtName): name is FlipFlopsFsmArtName {
  return (NAMES as readonly string[]).includes(name);
}

export function FlipFlopsFsmArt({ name }: { name: FlipFlopsFsmArtName }) {
  return (
    <div
      className="art-frame"
      data-art={name}
      data-unit={unitFor("flip-flops-fsm")}
      dangerouslySetInnerHTML={{ __html: SOURCES[name] }}
    />
  );
}

export function FlipFlopsFsmBadge({ earned = true }: { earned?: boolean }) {
  return (
    <span
      className={earned ? "badge is-earned" : "badge is-locked"}
      data-unit={unitFor("flip-flops-fsm")}
      dangerouslySetInnerHTML={{ __html: badgeSvg }}
    />
  );
}
