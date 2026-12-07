import badgeSvg from "../../public/art/chapter-06/badge.svg?raw";
import balanceSvg from "../../public/art/chapter-06/balance.svg?raw";
import deskSvg from "../../public/art/chapter-06/desk.svg?raw";
import listeniSvg from "../../public/art/chapter-06/listeni.svg?raw";
import listenvSvg from "../../public/art/chapter-06/listenv.svg?raw";
import signSvg from "../../public/art/chapter-06/sign.svg?raw";
import twolineSvg from "../../public/art/chapter-06/twoline.svg?raw";
import type { ArtName } from "../course/types";
import { unitFor } from "./theme/units";

const NAMES = ["sign", "balance", "listenv", "listeni", "twoline", "desk"] as const;
export type SourceArtName = (typeof NAMES)[number];

const SOURCES: Record<SourceArtName, string> = {
  sign: signSvg,
  balance: balanceSvg,
  listenv: listenvSvg,
  listeni: listeniSvg,
  twoline: twolineSvg,
  desk: deskSvg,
};

export function isSourceArt(name: ArtName): name is SourceArtName {
  return (NAMES as readonly string[]).includes(name);
}

export function SourceArt({ name }: { name: SourceArtName }) {
  return (
    <div
      className="art-frame"
      data-art={name}
      data-unit={unitFor("sources")}
      dangerouslySetInnerHTML={{ __html: SOURCES[name] }}
    />
  );
}

export function SourceBadge() {
  return (
    <span
      className="badge"
      data-unit={unitFor("sources")}
      dangerouslySetInnerHTML={{ __html: badgeSvg }}
    />
  );
}
