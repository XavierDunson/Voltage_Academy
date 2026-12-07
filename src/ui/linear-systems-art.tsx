import badgeSvg from "../../public/art/chapter-06/badge.svg?raw";
import rowMatrixSvg from "../../public/art/chapter-06/row-matrix.svg?raw";
import solvePairSvg from "../../public/art/chapter-06/solve-pair.svg?raw";
import twoLoopsSvg from "../../public/art/chapter-06/two-loops.svg?raw";
import twoNodesSvg from "../../public/art/chapter-06/two-nodes.svg?raw";
import twoSourcesSvg from "../../public/art/chapter-06/two-sources.svg?raw";
import type { ArtName } from "../course/types";
import { unitFor } from "./theme/units";

const NAMES = ["two-nodes", "two-loops", "solve-pair", "row-matrix", "two-sources"] as const;
export type LinearSystemsArtName = (typeof NAMES)[number];

const SOURCES: Record<LinearSystemsArtName, string> = {
  "two-nodes": twoNodesSvg,
  "two-loops": twoLoopsSvg,
  "solve-pair": solvePairSvg,
  "row-matrix": rowMatrixSvg,
  "two-sources": twoSourcesSvg,
};

export function isLinearSystemsArt(name: ArtName): name is LinearSystemsArtName {
  return (NAMES as readonly string[]).includes(name);
}

export function LinearSystemsArt({ name }: { name: LinearSystemsArtName }) {
  return (
    <div
      className="art-frame"
      data-art={name}
      data-unit={unitFor("linear-systems")}
      dangerouslySetInnerHTML={{ __html: SOURCES[name] }}
    />
  );
}

export function LinearSystemsBadge({ earned = true }: { earned?: boolean }) {
  return (
    <span
      className={earned ? "badge is-earned" : "badge is-locked"}
      data-unit={unitFor("linear-systems")}
      dangerouslySetInnerHTML={{ __html: badgeSvg }}
    />
  );
}
