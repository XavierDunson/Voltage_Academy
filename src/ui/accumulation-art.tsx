import antiderivativeFtcSvg from "../../public/art/chapter-17/antiderivative-ftc.svg?raw";
import areaUnderRateSvg from "../../public/art/chapter-17/area-under-rate.svg?raw";
import badgeSvg from "../../public/art/chapter-17/badge.svg?raw";
import bossPulseBudgetSvg from "../../public/art/chapter-17/boss-pulse-budget.svg?raw";
import chargeEnergySvg from "../../public/art/chapter-17/charge-energy.svg?raw";
import expLnMirrorSvg from "../../public/art/chapter-17/exp-ln-mirror.svg?raw";
import { isMappedChapter, unitFor, type UnitId } from "./theme/units";

const NAMES = ["acc-area", "acc-ftc", "acc-exp-ln", "acc-energy", "acc-boss"] as const;
export type AccumulationArtName = (typeof NAMES)[number];

const SOURCES: Record<AccumulationArtName, string> = {
  "acc-area": areaUnderRateSvg,
  "acc-ftc": antiderivativeFtcSvg,
  "acc-exp-ln": expLnMirrorSvg,
  "acc-energy": chargeEnergySvg,
  "acc-boss": bossPulseBudgetSvg,
};

function accumulationUnit(): UnitId {
  return isMappedChapter("accumulation") ? unitFor("accumulation") : "D";
}

export function isAccumulationArt(name: string): name is AccumulationArtName {
  return (NAMES as readonly string[]).includes(name);
}

export function AccumulationArt({ name }: { name: AccumulationArtName }) {
  return (
    <div
      className="art-frame"
      data-art={name}
      data-unit={accumulationUnit()}
      dangerouslySetInnerHTML={{ __html: SOURCES[name] }}
    />
  );
}

export function AccumulationBadge({ earned = true }: { earned?: boolean }) {
  return (
    <span
      className={earned ? "badge is-earned" : "badge is-locked"}
      data-unit={accumulationUnit()}
      dangerouslySetInnerHTML={{ __html: badgeSvg }}
    />
  );
}
