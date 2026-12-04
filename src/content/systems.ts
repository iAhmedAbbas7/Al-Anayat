import type { ProductSlug } from "./products";

export interface SystemStage {
  readonly title: string;
  readonly body: string;
  /** The lead product first: it takes the centre of the scene in the products film. */
  readonly products: readonly ProductSlug[];
}

export interface AirSystem {
  readonly id: string;
  readonly eyebrow: string;
  readonly title: string;
  /** Compact label for tight spaces (the film's scrubber on phones). */
  readonly shortTitle: string;
  readonly summary: string;
  readonly note: { readonly text: string; readonly icon: "loop" | "bale" | "control" };
  /** For a loop: the stage the air returns to after the last one. */
  readonly returnTo?: number;
  readonly stages: readonly SystemStage[];
}

/**
 * Where every catalogue product sits in a mill's air system. Each of the 31 products appears exactly
 * once across the three systems. Shared by the products film and each product's page.
 */
export const systems: readonly AirSystem[] = [
  {
    id: "climate-loop",
    eyebrow: "Air humidification",
    title: "The climate loop",
    shortTitle: "Climate",
    summary: "Conditions the air on the mill floor, then recovers it for reuse.",
    note: { text: "Filtered air returns to the washer", icon: "loop" },
    returnTo: 1,
    stages: [
      {
        title: "Draw & balance",
        body: "Low-leakage dampers set the mix of fresh and return air.",
        products: ["air-damper"],
      },
      {
        title: "Wash & condition",
        body: "Air washers cool and humidify the air, fed by pumped, filtered water.",
        products: ["air-washer", "housing-type-package-ac", "water-supply-pump", "rotary-water-filter", "air-tight-steel-doors"],
      },
      {
        title: "Supply",
        body: "High-efficiency fans push the conditioned air into the hall.",
        products: ["axial-fan", "carbon-hybrid-fibre-fan"],
      },
      {
        title: "Distribute",
        body: "Ducts, diffusers and baffles spread it evenly over the machines.",
        products: ["spinning-duct", "weaving-diffuser", "air-baffle-plate"],
      },
      {
        title: "Return & filter",
        body: "Floor grills draw lint-laden air back through rotary filters.",
        products: ["rotary-air-filter", "floor-suction-grill"],
      },
    ],
  },
  {
    id: "waste-line",
    eyebrow: "Waste collection",
    title: "The waste line",
    shortTitle: "Waste",
    summary: "Captures lint, fibre and dust at the machine and carries it away.",
    note: { text: "From the machine to the bale, in one line", icon: "bale" },
    stages: [
      {
        title: "Extract at the machine",
        body: "Fans built for each machine draw waste away at the source.",
        products: ["radial-fan-comber", "btf-fan", "radial-fan"],
      },
      {
        title: "Convey",
        body: "Transport fans carry fibre and dust through the ducting.",
        products: ["material-transport-fan", "high-capacity-transport-fan", "radial-fan-down-direction"],
      },
      {
        title: "Separate & filter",
        body: "Pre-filters, condensers and filter units separate fibre from dust.",
        products: ["fibre-separator-condenser", "pre-filter-top-suction", "housing-type-package-filter", "dust-collection-system"],
      },
      {
        title: "Compact & bale",
        body: "Loose waste is pressed into clean, compact bales.",
        products: ["hydraulic-bale-press", "fibre-compactor"],
      },
    ],
  },
  {
    id: "control-layer",
    eyebrow: "Controls & automation",
    title: "The control layer",
    shortTitle: "Control",
    summary: "Measures, decides and reports, so both systems hold their targets on their own.",
    note: { text: "Runs the climate loop and the waste line", icon: "control" },
    stages: [
      {
        title: "Sense",
        body: "Instruments measure temperature, humidity and pressure across the plant.",
        products: ["humidity-control", "electrical-instruments"],
      },
      {
        title: "Control",
        body: "Field controllers and electrical panels run fans, pumps and dampers to setpoint.",
        products: ["automation-panel", "electrical-panel"],
      },
      {
        title: "Monitor & connect",
        body: "Operators see the plant live on site, or online through AURA 5.0.",
        products: ["aura-5", "hmi"],
      },
    ],
  },
];

/** A product's place in the air system: which system, and which stage of it. */
export interface Placement {
  readonly system: AirSystem;
  readonly systemIndex: number;
  readonly stage: SystemStage;
  readonly stageIndex: number;
}

const placements = new Map<string, Placement>(
  systems.flatMap((system, systemIndex) =>
    system.stages.flatMap((stage, stageIndex) =>
      stage.products.map((slug) => [slug, { system, systemIndex, stage, stageIndex }] as const),
    ),
  ),
);

export function getPlacement(slug: string): Placement | undefined {
  return placements.get(slug);
}
