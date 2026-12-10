import type { Industry, IndustrySlug } from "./types";

export const industries = [
  {
    slug: "spinning",
    name: "Spinning",
    shortName: "Spinning",
    summary:
      "Complete air engineering for spinning mills — humidification, comber and card waste extraction, filtration, baling and automation.",
    heroProduct: "radial-fan-comber",
  },
  {
    slug: "weaving",
    name: "Weaving",
    shortName: "Weaving",
    summary:
      "Humidification plants, diffusers and rotary filtration engineered for air-jet and terry weaving halls.",
    heroProduct: "rotary-air-filter",
  },
  {
    slug: "ginning",
    name: "Ginning",
    shortName: "Ginning",
    summary:
      "Fibre separation, compaction and dust collection built for the heavy waste loads of cotton ginning.",
    heroProduct: "fibre-separator-condenser",
  },
  {
    slug: "air-humidification",
    name: "Air Humidification",
    shortName: "Humidification",
    summary:
      "Air washers, package A/C units and high-efficiency fans that hold temperature and humidity steady on the mill floor.",
    heroProduct: "air-washer",
  },
  {
    slug: "waste-collection",
    name: "Waste Collection",
    shortName: "Waste Collection",
    summary:
      "Radial and transport fans, fibre separators, compactors and pre-filters that capture lint and fibre waste at the source.",
    heroProduct: "fibre-compactor",
  },
] as const satisfies readonly Industry[];

const industryIndex = new Map<IndustrySlug, Industry>(
  industries.map((industry) => [industry.slug, industry]),
);

export function getIndustry(slug: IndustrySlug): Industry {
  const industry = industryIndex.get(slug);
  if (!industry) throw new Error(`Unknown industry slug: ${slug}`);
  return industry;
}

const JOURNEY: readonly string[] = [
  "ginning",
  "spinning",
  "weaving",
  "air-humidification",
  "waste-collection",
];

export function journeyRank(slug: string): number {
  const index = JOURNEY.indexOf(slug);
  return index < 0 ? JOURNEY.length : index;
}

export const otherSectors = ["Power houses", "Paper mills", "Tyre manufacturing"] as const;
