import badgeSvg from "../../public/art/chapter-11/badge.svg?raw";
import devicesOverviewSvg from "../../public/art/chapter-11/devices-overview.svg?raw";
import diodeCurveSvg from "../../public/art/chapter-11/diode-curve.svg?raw";
import logicGatesSvg from "../../public/art/chapter-11/logic-gates.svg?raw";
import ratesRampsSvg from "../../public/art/chapter-11/rates-ramps.svg?raw";
import transistorOpampSvg from "../../public/art/chapter-11/transistor-opamp.svg?raw";
import type { ArtName } from "../course/types";
import { unitFor } from "./theme/units";

const NAMES = ["devices", "rates-ramps", "diode-curve", "transistor-opamp", "logic-gates"] as const;
export type PreviewArtName = (typeof NAMES)[number];

const SOURCES: Record<PreviewArtName, string> = {
  devices: devicesOverviewSvg,
  "rates-ramps": ratesRampsSvg,
  "diode-curve": diodeCurveSvg,
  "transistor-opamp": transistorOpampSvg,
  "logic-gates": logicGatesSvg,
};

export function isPreviewArt(name: ArtName): name is PreviewArtName {
  return (NAMES as readonly string[]).includes(name);
}

export function PreviewArt({ name }: { name: PreviewArtName }) {
  return (
    <div
      className="art-frame"
      data-art={name}
      data-unit={unitFor("preview")}
      dangerouslySetInnerHTML={{ __html: SOURCES[name] }}
    />
  );
}

export function PreviewBadge({ earned = true }: { earned?: boolean }) {
  return (
    <span
      className={earned ? "badge is-earned" : "badge is-locked"}
      data-unit={unitFor("preview")}
      dangerouslySetInnerHTML={{ __html: badgeSvg }}
    />
  );
}
