import badgeSvg from "../../public/art/chapter-29/badge.svg?raw";
import bossTwostageSvg from "../../public/art/chapter-29/boss-twostage.svg?raw";
import ceCsGainSvg from "../../public/art/chapter-29/ce-cs-gain.svg?raw";
import dcToAcModelSvg from "../../public/art/chapter-29/dc-to-ac-model.svg?raw";
import hybridPiSvg from "../../public/art/chapter-29/hybrid-pi.svg?raw";
import loadingRinRoutSvg from "../../public/art/chapter-29/loading-rin-rout.svg?raw";
import { isMappedChapter, unitFor, type UnitId } from "./theme/units";

const NAMES = [
  "ss-bias",
  "ss-hybrid-pi",
  "ss-gain",
  "ss-loading",
  "ss-boss",
] as const;

export type SmallSignalArtName = (typeof NAMES)[number];

const SOURCES: Record<SmallSignalArtName, string> = {
  "ss-bias": dcToAcModelSvg,
  "ss-hybrid-pi": hybridPiSvg,
  "ss-gain": ceCsGainSvg,
  "ss-loading": loadingRinRoutSvg,
  "ss-boss": bossTwostageSvg,
};

function smallSignalUnit(): UnitId {
  if (isMappedChapter("small-signal")) return unitFor("small-signal");
  if (isMappedChapter("small-signal-amplifiers")) return unitFor("small-signal-amplifiers");
  if (isMappedChapter("small-signal-amps")) return unitFor("small-signal-amps");
  return "G";
}

export function isSmallSignalArt(name: string): name is SmallSignalArtName {
  return (NAMES as readonly string[]).includes(name);
}

export function SmallSignalArt({ name }: { name: SmallSignalArtName }) {
  return (
    <div
      className="art-frame"
      data-art={name}
      data-unit={smallSignalUnit()}
      dangerouslySetInnerHTML={{ __html: SOURCES[name] }}
    />
  );
}

export function SmallSignalBadge({ earned = true }: { earned?: boolean }) {
  return (
    <span
      className={earned ? "badge is-earned" : "badge is-locked"}
      data-unit={smallSignalUnit()}
      dangerouslySetInnerHTML={{ __html: badgeSvg }}
    />
  );
}
