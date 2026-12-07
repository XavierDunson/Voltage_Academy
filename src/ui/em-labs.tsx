import type { EmViz } from "../course/types";
import { ChargeLab } from "./ChargeLab";
import { GeneratorLab } from "./GeneratorLab";
import { WireLab } from "./WireLab";

export function EmLab({ viz }: { viz: EmViz }) {
  if (viz === "charges") return <ChargeLab emphasize="field" />;
  if (viz === "potential") return <ChargeLab emphasize="potential" />;
  if (viz === "wire") return <WireLab />;
  return <GeneratorLab />;
}
