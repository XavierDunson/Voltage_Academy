import badgeSvg from "../../public/art/chapter-13/badge.svg?raw";
import bossSevensegSvg from "../../public/art/chapter-13/boss-sevenseg.svg?raw";
import dontCaresSvg from "../../public/art/chapter-13/dont-cares.svg?raw";
import kmap3varSvg from "../../public/art/chapter-13/kmap-3var.svg?raw";
import kmap4varSvg from "../../public/art/chapter-13/kmap-4var.svg?raw";
import kmapGridSvg from "../../public/art/chapter-13/kmap-grid.svg?raw";
import sopPosSvg from "../../public/art/chapter-13/sop-pos.svg?raw";
import type { ArtName } from "../course/types";
import { unitFor } from "./theme/units";

const NAMES = ["kmap-grid", "sop-pos", "kmap-3var", "kmap-4var", "dont-cares", "boss-sevenseg"] as const;
export type KmapsArtName = (typeof NAMES)[number];

const SOURCES: Record<KmapsArtName, string> = {
  "kmap-grid": kmapGridSvg,
  "sop-pos": sopPosSvg,
  "kmap-3var": kmap3varSvg,
  "kmap-4var": kmap4varSvg,
  "dont-cares": dontCaresSvg,
  "boss-sevenseg": bossSevensegSvg,
};

export function isKmapsArt(name: ArtName): name is KmapsArtName {
  return (NAMES as readonly string[]).includes(name);
}

export function KmapsArt({ name }: { name: KmapsArtName }) {
  return (
    <div
      className="art-frame"
      data-art={name}
      data-unit={unitFor("kmaps")}
      dangerouslySetInnerHTML={{ __html: SOURCES[name] }}
    />
  );
}

export function KmapsBadge({ earned = true }: { earned?: boolean }) {
  return (
    <span
      className={earned ? "badge is-earned" : "badge is-locked"}
      data-unit={unitFor("kmaps")}
      dangerouslySetInnerHTML={{ __html: badgeSvg }}
    />
  );
}
