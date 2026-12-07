import badgeSvg from "../../public/art/chapter-12/badge.svg?raw";
import booleanLawsSvg from "../../public/art/chapter-12/boolean-laws.svg?raw";
import bossInterlockSvg from "../../public/art/chapter-12/boss-interlock.svg?raw";
import demorganSvg from "../../public/art/chapter-12/demorgan.svg?raw";
import gateCircuitSvg from "../../public/art/chapter-12/gate-circuit.svg?raw";
import logicGatesSvg from "../../public/art/chapter-12/logic-gates.svg?raw";
import type { ArtName } from "../course/types";
import { unitFor } from "./theme/units";

const NAMES = ["logic-gates", "boolean-laws", "demorgan", "gate-circuit", "boss-interlock"] as const;
export type BooleanGatesArtName = (typeof NAMES)[number];

const SOURCES: Record<BooleanGatesArtName, string> = {
  "logic-gates": logicGatesSvg,
  "boolean-laws": booleanLawsSvg,
  demorgan: demorganSvg,
  "gate-circuit": gateCircuitSvg,
  "boss-interlock": bossInterlockSvg,
};

export function isBooleanGatesArt(name: ArtName): name is BooleanGatesArtName {
  return (NAMES as readonly string[]).includes(name);
}

export function BooleanGatesArt({ name }: { name: BooleanGatesArtName }) {
  return (
    <div
      className="art-frame"
      data-art={name}
      data-unit={unitFor("boolean-gates")}
      dangerouslySetInnerHTML={{ __html: SOURCES[name] }}
    />
  );
}

export function BooleanGatesBadge({ earned = true }: { earned?: boolean }) {
  return (
    <span
      className={earned ? "badge is-earned" : "badge is-locked"}
      data-unit={unitFor("boolean-gates")}
      dangerouslySetInnerHTML={{ __html: badgeSvg }}
    />
  );
}
