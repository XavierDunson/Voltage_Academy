import junctionSvg from "../../public/art/chapter-05/junction.svg?raw";
import loopSvg from "../../public/art/chapter-05/loopwalk.svg?raw";
import splitvSvg from "../../public/art/chapter-05/splitv.svg?raw";
import splitiSvg from "../../public/art/chapter-05/spliti.svg?raw";
import twolawsSvg from "../../public/art/chapter-05/twolaws.svg?raw";
import stripSvg from "../../public/art/chapter-05/strip.svg?raw";
import badgeSvg from "../../public/art/chapter-05/badge.svg?raw";
import type { ArtName } from "../course/types";
import { unitFor } from "./theme/units";

const NAMES = ["junction", "loopwalk", "splitv", "spliti", "twolaws", "strip"] as const;
export type KirchhoffArtName = (typeof NAMES)[number];

const SOURCES: Record<KirchhoffArtName, string> = {
  junction: junctionSvg,
  loopwalk: loopSvg,
  splitv: splitvSvg,
  spliti: splitiSvg,
  twolaws: twolawsSvg,
  strip: stripSvg,
};

export function isKirchhoffArt(name: ArtName): name is KirchhoffArtName {
  return (NAMES as readonly string[]).includes(name);
}

export function KirchhoffArt({ name }: { name: KirchhoffArtName }) {
  return (
    <div
      className="art-frame k5-art"
      data-art={name}
      data-unit={unitFor("kirchhoff")}
      dangerouslySetInnerHTML={{ __html: SOURCES[name] }}
    />
  );
}

export function KirchhoffBadge() {
  return (
    <span
      className="badge k5-badge"
      data-unit={unitFor("kirchhoff")}
      dangerouslySetInnerHTML={{ __html: badgeSvg }}
    />
  );
}
