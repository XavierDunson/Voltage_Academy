import badgeSvg from "../../public/art/chapter-23/badge.svg?raw";
import bossGateDriverSvg from "../../public/art/chapter-23/boss-gate-driver.svg?raw";
import characteristicRootsSvg from "../../public/art/chapter-23/characteristic-roots.svg?raw";
import dampingRegimesSvg from "../../public/art/chapter-23/damping-regimes.svg?raw";
import rlcStepContinuitySvg from "../../public/art/chapter-23/rlc-step-continuity.svg?raw";
import underdampedRingingSvg from "../../public/art/chapter-23/underdamped-ringing.svg?raw";
import { isMappedChapter, unitFor, type UnitId } from "./theme/units";

const NAMES = ["rlc-damping", "rlc-cases", "rlc-ringing", "rlc-step", "rlc-boss"] as const;
export type RlcSecondOrderArtName = (typeof NAMES)[number];

const SOURCES: Record<RlcSecondOrderArtName, string> = {
  "rlc-damping": dampingRegimesSvg,
  "rlc-cases": characteristicRootsSvg,
  "rlc-ringing": underdampedRingingSvg,
  "rlc-step": rlcStepContinuitySvg,
  "rlc-boss": bossGateDriverSvg,
};

function rlcSecondOrderUnit(): UnitId {
  return isMappedChapter("rlc-second-order") ? unitFor("rlc-second-order") : "F";
}

export function isRlcSecondOrderArt(name: string): name is RlcSecondOrderArtName {
  return (NAMES as readonly string[]).includes(name);
}

export function RlcSecondOrderArt({ name }: { name: RlcSecondOrderArtName }) {
  return (
    <div
      className="art-frame"
      data-art={name}
      data-unit={rlcSecondOrderUnit()}
      dangerouslySetInnerHTML={{ __html: SOURCES[name] }}
    />
  );
}

export function RlcSecondOrderBadge({ earned = true }: { earned?: boolean }) {
  return (
    <span
      className={earned ? "badge is-earned" : "badge is-locked"}
      data-unit={rlcSecondOrderUnit()}
      dangerouslySetInnerHTML={{ __html: badgeSvg }}
    />
  );
}
