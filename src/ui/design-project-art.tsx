import badgeSvg from "../../public/art/chapter-24/badge.svg?raw";
import bossInterfaceSvg from "../../public/art/chapter-24/boss-interface.svg?raw";
import ledDriverSvg from "../../public/art/chapter-24/led-driver.svg?raw";
import rcFilterSvg from "../../public/art/chapter-24/rc-filter.svg?raw";
import requirementsBudgetSvg from "../../public/art/chapter-24/requirements-budget.svg?raw";
import toleranceBoundsSvg from "../../public/art/chapter-24/tolerance-bounds.svg?raw";
import { isMappedChapter, unitFor, type UnitId } from "./theme/units";

const NAMES = [
  "design-budget",
  "design-led",
  "design-rc",
  "design-tolerance",
  "design-boss",
] as const;

export type DesignProjectArtName = (typeof NAMES)[number];

const SOURCES: Record<DesignProjectArtName, string> = {
  "design-budget": requirementsBudgetSvg,
  "design-led": ledDriverSvg,
  "design-rc": rcFilterSvg,
  "design-tolerance": toleranceBoundsSvg,
  "design-boss": bossInterfaceSvg,
};

function designProjectUnit(): UnitId {
  if (isMappedChapter("design-mini-project")) return unitFor("design-mini-project");
  if (isMappedChapter("design-project")) return unitFor("design-project");
  if (isMappedChapter("model-it")) return unitFor("model-it");
  return "F";
}

export function isDesignProjectArt(name: string): name is DesignProjectArtName {
  return (NAMES as readonly string[]).includes(name);
}

export function DesignProjectArt({ name }: { name: DesignProjectArtName }) {
  return (
    <div
      className="art-frame"
      data-art={name}
      data-unit={designProjectUnit()}
      dangerouslySetInnerHTML={{ __html: SOURCES[name] }}
    />
  );
}

export function DesignProjectBadge({ earned = true }: { earned?: boolean }) {
  return (
    <span
      className={earned ? "badge is-earned" : "badge is-locked"}
      data-unit={designProjectUnit()}
      dangerouslySetInnerHTML={{ __html: badgeSvg }}
    />
  );
}
