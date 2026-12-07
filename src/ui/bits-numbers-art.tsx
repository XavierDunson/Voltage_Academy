import badgeSvg from "../../public/art/chapter-22/badge.svg?raw";
import binaryWeightsSvg from "../../public/art/chapter-22/binary-weights.svg?raw";
import bossRegisterSvg from "../../public/art/chapter-22/boss-register.svg?raw";
import hexNibblesSvg from "../../public/art/chapter-22/hex-nibbles.svg?raw";
import overflowWheelSvg from "../../public/art/chapter-22/overflow-wheel.svg?raw";
import twosComplementSvg from "../../public/art/chapter-22/twos-complement.svg?raw";
import { isMappedChapter, unitFor, type UnitId } from "./theme/units";

const NAMES = ["bits-binary", "bits-hex", "bits-twos", "bits-overflow", "bits-boss"] as const;
export type BitsNumbersArtName = (typeof NAMES)[number];

const SOURCES: Record<BitsNumbersArtName, string> = {
  "bits-binary": binaryWeightsSvg,
  "bits-hex": hexNibblesSvg,
  "bits-twos": twosComplementSvg,
  "bits-overflow": overflowWheelSvg,
  "bits-boss": bossRegisterSvg,
};

function bitsNumbersUnit(): UnitId {
  return isMappedChapter("bits-numbers") ? unitFor("bits-numbers") : "C";
}

export function isBitsNumbersArt(name: string): name is BitsNumbersArtName {
  return (NAMES as readonly string[]).includes(name);
}

export function BitsNumbersArt({ name }: { name: BitsNumbersArtName }) {
  return (
    <div
      className="art-frame"
      data-art={name}
      data-unit={bitsNumbersUnit()}
      dangerouslySetInnerHTML={{ __html: SOURCES[name] }}
    />
  );
}

export function BitsNumbersBadge({ earned = true }: { earned?: boolean }) {
  return (
    <span
      className={earned ? "badge is-earned" : "badge is-locked"}
      data-unit={bitsNumbersUnit()}
      dangerouslySetInnerHTML={{ __html: badgeSvg }}
    />
  );
}
