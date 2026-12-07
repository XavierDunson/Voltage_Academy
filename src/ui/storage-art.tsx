import badgeSvg from "../../public/art/chapter-08/badge.svg?raw";
import bossTargetTimeSvg from "../../public/art/chapter-08/boss-target-time.svg?raw";
import capChargeSvg from "../../public/art/chapter-08/cap-charge.svg?raw";
import rcCurveSvg from "../../public/art/chapter-08/rc-curve.svg?raw";
import rcDischargeSvg from "../../public/art/chapter-08/rc-discharge.svg?raw";
import rlCurveSvg from "../../public/art/chapter-08/rl-curve.svg?raw";
import type { ArtName } from "../course/types";
import { unitFor } from "./theme/units";

const NAMES = ["rc", "cap-charge", "rc-discharge", "rl-curve", "rc-boss"] as const;
export type StorageArtName = (typeof NAMES)[number];

const SOURCES: Record<StorageArtName, string> = {
  rc: rcCurveSvg,
  "cap-charge": capChargeSvg,
  "rc-discharge": rcDischargeSvg,
  "rl-curve": rlCurveSvg,
  "rc-boss": bossTargetTimeSvg,
};

export function isStorageArt(name: ArtName): name is StorageArtName {
  return (NAMES as readonly string[]).includes(name);
}

export function StorageArt({ name }: { name: StorageArtName }) {
  return (
    <div
      className="art-frame"
      data-art={name}
      data-unit={unitFor("storage")}
      dangerouslySetInnerHTML={{ __html: SOURCES[name] }}
    />
  );
}

export function StorageBadge({ earned = true }: { earned?: boolean }) {
  return (
    <span
      className={earned ? "badge is-earned" : "badge is-locked"}
      data-unit={unitFor("storage")}
      dangerouslySetInnerHTML={{ __html: badgeSvg }}
    />
  );
}
