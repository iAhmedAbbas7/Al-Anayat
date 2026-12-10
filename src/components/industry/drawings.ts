import type { IndustrySlug } from "@/content/types";

import { ginningMill } from "./ginning-mill";
import { humidificationMill } from "./humidification-mill";
import type { MillDrawing } from "./mill";
import { spinningMill } from "./spinning-mill";
import { wasteMill } from "./waste-mill";
import { weavingMill } from "./weaving-mill";

export const millDrawings: Record<IndustrySlug, MillDrawing> = {
  spinning: spinningMill,
  weaving: weavingMill,
  ginning: ginningMill,
  "air-humidification": humidificationMill,
  "waste-collection": wasteMill,
};
