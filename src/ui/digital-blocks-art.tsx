import badgeSvg from "../../public/art/chapter-14/badge.svg?raw";
import bossAluSvg from "../../public/art/chapter-14/boss-alu.svg?raw";
import decoderBlockSvg from "../../public/art/chapter-14/decoder-block.svg?raw";
import fullAdderSvg from "../../public/art/chapter-14/full-adder.svg?raw";
import hdlFpgaSvg from "../../public/art/chapter-14/hdl-fpga.svg?raw";
import muxBlockSvg from "../../public/art/chapter-14/mux-block.svg?raw";
import type { ArtName } from "../course/types";
import { unitFor } from "./theme/units";

const NAMES = ["digital-mux", "digital-decoder", "digital-adder", "digital-hdl", "digital-boss"] as const;
export type DigitalBlocksArtName = (typeof NAMES)[number];

const SOURCES: Record<DigitalBlocksArtName, string> = {
  "digital-mux": muxBlockSvg,
  "digital-decoder": decoderBlockSvg,
  "digital-adder": fullAdderSvg,
  "digital-hdl": hdlFpgaSvg,
  "digital-boss": bossAluSvg,
};

export function isDigitalBlocksArt(name: ArtName): name is DigitalBlocksArtName {
  return (NAMES as readonly string[]).includes(name);
}

export function DigitalBlocksArt({ name }: { name: DigitalBlocksArtName }) {
  return (
    <div
      className="art-frame"
      data-art={name}
      data-unit={unitFor("digital-blocks")}
      dangerouslySetInnerHTML={{ __html: SOURCES[name] }}
    />
  );
}

export function DigitalBlocksBadge({ earned = true }: { earned?: boolean }) {
  return (
    <span
      className={earned ? "badge is-earned" : "badge is-locked"}
      data-unit={unitFor("digital-blocks")}
      dangerouslySetInnerHTML={{ __html: badgeSvg }}
    />
  );
}
