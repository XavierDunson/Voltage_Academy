import badgeSvg from "../../public/art/chapter-19/badge.svg?raw";
import bossSensorSvg from "../../public/art/chapter-19/boss-sensor.svg?raw";
import goldenRulesSvg from "../../public/art/chapter-19/golden-rules.svg?raw";
import invertingAmpSvg from "../../public/art/chapter-19/inverting-amp.svg?raw";
import noninvertingAmpSvg from "../../public/art/chapter-19/noninverting-amp.svg?raw";
import summingDiffSvg from "../../public/art/chapter-19/summing-diff.svg?raw";
import { unitFor } from "./theme/units";

const NAMES = ["oa-golden", "oa-inverting", "oa-noninverting", "oa-summing", "oa-boss"] as const;
export type OpAmpsArtName = (typeof NAMES)[number];

const SOURCES: Record<OpAmpsArtName, string> = {
  "oa-golden": goldenRulesSvg,
  "oa-inverting": invertingAmpSvg,
  "oa-noninverting": noninvertingAmpSvg,
  "oa-summing": summingDiffSvg,
  "oa-boss": bossSensorSvg,
};

export function isOpAmpsArt(name: string): name is OpAmpsArtName {
  return (NAMES as readonly string[]).includes(name);
}

export function OpAmpsArt({ name }: { name: OpAmpsArtName }) {
  return (
    <div
      className="art-frame"
      data-art={name}
      data-unit={unitFor("op-amps")}
      dangerouslySetInnerHTML={{ __html: SOURCES[name] }}
    />
  );
}

export function OpAmpsBadge({ earned = true }: { earned?: boolean }) {
  return (
    <span
      className={earned ? "badge is-earned" : "badge is-locked"}
      data-unit={unitFor("op-amps")}
      dangerouslySetInnerHTML={{ __html: badgeSvg }}
    />
  );
}
