import badgeSvg from "../../public/art/chapter-16/badge.svg?raw";
import bossRampDriverSvg from "../../public/art/chapter-16/boss-ramp-driver.svg?raw";
import capIndRatesSvg from "../../public/art/chapter-16/cap-ind-rates.svg?raw";
import powerRuleSvg from "../../public/art/chapter-16/power-rule.svg?raw";
import secantTangentSvg from "../../public/art/chapter-16/secant-tangent.svg?raw";
import sineCosineSlopeSvg from "../../public/art/chapter-16/sine-cosine-slope.svg?raw";
import { unitFor } from "./theme/units";

const NAMES = ["rates-secant", "rates-power", "rates-trig", "rates-cap-ind", "rates-boss"] as const;
export type RatesArtName = (typeof NAMES)[number];

const SOURCES: Record<RatesArtName, string> = {
  "rates-secant": secantTangentSvg,
  "rates-power": powerRuleSvg,
  "rates-trig": sineCosineSlopeSvg,
  "rates-cap-ind": capIndRatesSvg,
  "rates-boss": bossRampDriverSvg,
};

export function isRatesArt(name: string): name is RatesArtName {
  return (NAMES as readonly string[]).includes(name);
}

export function RatesArt({ name }: { name: RatesArtName }) {
  return (
    <div
      className="art-frame"
      data-art={name}
      data-unit={unitFor("rates")}
      dangerouslySetInnerHTML={{ __html: SOURCES[name] }}
    />
  );
}

export function RatesBadge({ earned = true }: { earned?: boolean }) {
  return (
    <span
      className={earned ? "badge is-earned" : "badge is-locked"}
      data-unit={unitFor("rates")}
      dangerouslySetInnerHTML={{ __html: badgeSvg }}
    />
  );
}
