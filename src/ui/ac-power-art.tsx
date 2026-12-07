import badgeSvg from "../../public/art/chapter-21/badge.svg?raw";
import bossFeederSvg from "../../public/art/chapter-21/boss-feeder.svg?raw";
import complexPowerSvg from "../../public/art/chapter-21/complex-power.svg?raw";
import instantaneousPowerSvg from "../../public/art/chapter-21/instantaneous-power.svg?raw";
import pfCorrectionSvg from "../../public/art/chapter-21/pf-correction.svg?raw";
import powerTriangleSvg from "../../public/art/chapter-21/power-triangle.svg?raw";
import { isMappedChapter, unitFor, type UnitId } from "./theme/units";

const NAMES = ["acp-instant", "acp-complex", "acp-triangle", "acp-correction", "acp-boss"] as const;
export type AcPowerArtName = (typeof NAMES)[number];

const SOURCES: Record<AcPowerArtName, string> = {
  "acp-instant": instantaneousPowerSvg,
  "acp-complex": complexPowerSvg,
  "acp-triangle": powerTriangleSvg,
  "acp-correction": pfCorrectionSvg,
  "acp-boss": bossFeederSvg,
};

function acPowerUnit(): UnitId {
  return isMappedChapter("ac-power") ? unitFor("ac-power") : "E";
}

export function isAcPowerArt(name: string): name is AcPowerArtName {
  return (NAMES as readonly string[]).includes(name);
}

export function AcPowerArt({ name }: { name: AcPowerArtName }) {
  return (
    <div
      className="art-frame"
      data-art={name}
      data-unit={acPowerUnit()}
      dangerouslySetInnerHTML={{ __html: SOURCES[name] }}
    />
  );
}

export function AcPowerBadge({ earned = true }: { earned?: boolean }) {
  return (
    <span
      className={earned ? "badge is-earned" : "badge is-locked"}
      data-unit={acPowerUnit()}
      dangerouslySetInnerHTML={{ __html: badgeSvg }}
    />
  );
}
