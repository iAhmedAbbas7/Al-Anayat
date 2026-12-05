import type { ComponentType } from "react";

import type { industryPages } from "@/content/industry-pages";

import { GinningCotton } from "./ginning-cotton";
import { GinningMill, ginningMill } from "./ginning-mill";
import { HumidificationAir } from "./humidification-air";
import { HumidificationMill, humidificationMill } from "./humidification-mill";
import type { MillDrawing } from "./mill";
import { SpinningMill, spinningMill } from "./spinning-mill";
import { SpinningThread } from "./spinning-thread";
import { WasteFly } from "./waste-fly";
import { WasteMill, wasteMill } from "./waste-mill";
import { WeavingCloth } from "./weaving-cloth";
import { WeavingMill, weavingMill } from "./weaving-mill";

/**
 * Each built industry page's drawings: the material on its way through the mill (`Process`, 1600 ×
 * 340 drawing units, shown in the page's process section and on the industries overview), and the
 * mill section its film walks through.
 */
export const industryDrawings: Record<
  (typeof industryPages)[number]["slug"],
  { Process: ComponentType; Mill: ComponentType; mill: MillDrawing }
> = {
  spinning: { Process: SpinningThread, Mill: SpinningMill, mill: spinningMill },
  weaving: { Process: WeavingCloth, Mill: WeavingMill, mill: weavingMill },
  ginning: { Process: GinningCotton, Mill: GinningMill, mill: ginningMill },
  "air-humidification": { Process: HumidificationAir, Mill: HumidificationMill, mill: humidificationMill },
  "waste-collection": { Process: WasteFly, Mill: WasteMill, mill: wasteMill },
};
