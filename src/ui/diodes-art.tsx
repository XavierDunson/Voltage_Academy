import badgeSvg from "../../public/art/chapter-26/badge.svg?raw";
import bossSupplySvg from "../../public/art/chapter-26/boss-supply.svg?raw";
import idealConstDropSvg from "../../public/art/chapter-26/ideal-const-drop.svg?raw";
import rectifiersSvg from "../../public/art/chapter-26/rectifiers.svg?raw";
import shockleyLoadlineSvg from "../../public/art/chapter-26/shockley-loadline.svg?raw";
import zenerClipperSvg from "../../public/art/chapter-26/zener-clipper.svg?raw";
import { isMappedChapter, unitFor, type UnitId } from "./theme/units";

const NAMES = [
  "diode-drop",
  "diode-shockley",
  "diode-rectifier",
  "diode-zener",
  "diode-boss",
] as const;

export type DiodesArtName = (typeof NAMES)[number];

const SOURCES: Record<DiodesArtName, string> = {
  "diode-drop": idealConstDropSvg,
  "diode-shockley": shockleyLoadlineSvg,
  "diode-rectifier": rectifiersSvg,
  "diode-zener": zenerClipperSvg,
  "diode-boss": bossSupplySvg,
};

function diodesUnit(): UnitId {
  return isMappedChapter("diodes") ? unitFor("diodes") : "G";
}

export function isDiodesArt(name: string): name is DiodesArtName {
  return (NAMES as readonly string[]).includes(name);
}

export function DiodesArt({ name }: { name: DiodesArtName }) {
  return (
    <div
      className="art-frame"
      data-art={name}
      data-unit={diodesUnit()}
      dangerouslySetInnerHTML={{ __html: SOURCES[name] }}
    />
  );
}

export function DiodesBadge({ earned = true }: { earned?: boolean }) {
  return (
    <span
      className={earned ? "badge is-earned" : "badge is-locked"}
      data-unit={diodesUnit()}
      dangerouslySetInnerHTML={{ __html: badgeSvg }}
    />
  );
}
