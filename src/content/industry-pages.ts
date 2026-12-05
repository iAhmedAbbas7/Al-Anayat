import type { ProductSlug } from "./products";
import type { IndustrySlug } from "./types";

/** The part of the mill drawing a job lights up. */
export type MillZone =
  | "condition"
  | "water"
  | "distribute"
  | "convey"
  | "extract"
  | "filter"
  | "bale"
  | "compact"
  | "control";

export interface IndustryJob {
  readonly zone: MillZone;
  /** One word, for the progress bars and labels. */
  readonly label: string;
  readonly title: string;
  readonly body: string;
  /** The lead product first: it stands for the job in the lead-equipment deck. */
  readonly products: readonly ProductSlug[];
}

export interface IndustryPage {
  readonly slug: IndustrySlug;
  readonly kicker: string;
  /** The H1 reads `title` then `highlight` (set in the brand gradient). */
  readonly title: string;
  readonly highlight: string;
  readonly lead: string;
  /**
   * The light statement section after the hero: `muted` then `statement` read as one heading over
   * the drawing of the process, whose departments are `stages`, in order. For the drawing's legend,
   * `air` names what its dotted lines are and `away` what its downward arrows take away.
   */
  readonly process: {
    readonly eyebrow: string;
    readonly muted: string;
    readonly statement: string;
    readonly body: string;
    readonly stages: readonly string[];
    readonly air: string;
    readonly away: string;
  };
  /** The scroll film through the mill; its title reads `title` then `highlight`, like the H1. */
  readonly film: {
    readonly eyebrow: string;
    readonly title: string;
    readonly highlight: string;
    readonly intro: string;
  };
  readonly jobs: readonly IndustryJob[];
}

/** Industry pages built so far. Every product slug must carry the industry in its own `industries` tags. */
export const industryPages = [
  {
    slug: "spinning",
    kicker: "From blow room to winding",
    title: "Air engineering for",
    highlight: "spinning mills.",
    lead: "Humidification, comber and card waste extraction, filtration, baling and automation, designed, manufactured and commissioned by Al-Anayat.",
    process: {
      eyebrow: "Fibre to yarn",
      muted: "From the first bale opened to the last cone wound,",
      statement: "the air is part of the process.",
      body: "Every department sheds its own dust and needs its own climate. Al-Anayat engineers the air for all of them, as one system.",
      stages: ["Blow room", "Carding", "Combing", "Drawing", "Roving", "Ring spinning", "Winding"],
      air: "Conditioned air",
      away: "Waste taken away at the machine",
    },
    film: {
      eyebrow: "Inside a spinning mill",
      title: "Follow the air through",
      highlight: "a spinning mill.",
      intro:
        "Five jobs keep a spinning mill's air clean, its climate steady and its waste under control. Scroll to see where each one happens, and the equipment that does it.",
    },
    jobs: [
      {
        zone: "condition",
        label: "Condition",
        title: "Condition the air",
        body: "The air washer cools and humidifies the supply air. FRP spinning ducts carry it over the frames, and diffusers spread it evenly through every department.",
        products: [
          "air-washer",
          "housing-type-package-ac",
          "rotary-water-filter",
          "air-damper",
          "air-tight-steel-doors",
          "spinning-duct",
          "weaving-diffuser",
          "air-baffle-plate",
        ],
      },
      {
        zone: "extract",
        label: "Extract",
        title: "Extract waste at the machine",
        body: "Fans built for the comber line and the cards pull fibre and dust away at the source, before it settles on the frames or the floor.",
        products: ["radial-fan-comber", "btf-fan", "radial-fan", "material-transport-fan"],
      },
      {
        zone: "filter",
        label: "Filter",
        title: "Filter and return",
        body: "Floor grills draw lint-laden air back to rotary drum filters, so it can be washed and used again. Separators and filter units clean the air that carries the waste.",
        products: [
          "rotary-air-filter",
          "floor-suction-grill",
          "fibre-separator-condenser",
          "housing-type-package-filter",
          "dust-collection-system",
        ],
      },
      {
        zone: "bale",
        label: "Bale",
        title: "Compact and bale",
        body: "The fibre compactor handles 80–150 kg of waste an hour, and the hydraulic press bales it for clean, compact collection.",
        products: ["hydraulic-bale-press", "fibre-compactor"],
      },
      {
        zone: "control",
        label: "Control",
        title: "Keep it on target",
        body: "Sensors read temperature, humidity and pressure across the mill. Panels and the HMI hold every system on target, and AURA 5.0 puts the plant online.",
        products: ["automation-panel", "humidity-control", "electrical-instruments", "electrical-panel", "hmi", "aura-5"],
      },
    ],
  },
  {
    slug: "weaving",
    kicker: "Air-jet and terry weaving",
    title: "Air engineering for",
    highlight: "weaving mills.",
    lead: "Humidification plants, weaving diffusers, rotary filtration and automatic control for air-jet and terry looms, designed, manufactured and commissioned by Al-Anayat.",
    process: {
      eyebrow: "Yarn to fabric",
      muted: "Air carries every pick across an air-jet loom.",
      statement: "The air around it matters just as much.",
      body: "Warp yarn holds its strength in moist, steady air, and every loom sheds lint. Al-Anayat conditions the hall and draws the lint away, as one system.",
      stages: ["Warping", "Sizing", "Drawing-in", "Weaving", "Inspection"],
      air: "Conditioned air",
      away: "Lint drawn away under the looms",
    },
    film: {
      eyebrow: "Inside a weaving mill",
      title: "Follow the air through",
      highlight: "a weaving mill.",
      intro:
        "Four jobs keep a weaving hall's air moist, clean and steady around every loom. Scroll to see where each one happens, and the equipment that does it.",
    },
    jobs: [
      {
        zone: "condition",
        label: "Condition",
        title: "Condition the air",
        body: "Dampers mix fresh air with clean return air, and the air washer cools and humidifies it. A rotary water filter keeps the washer's water clean, and air-tight steel doors seal the plant room.",
        products: ["air-washer", "rotary-water-filter", "air-damper", "air-tight-steel-doors"],
      },
      {
        zone: "distribute",
        label: "Distribute",
        title: "Spread it over the looms",
        body: "Ducts carry the conditioned air across the hall. Weaving diffusers, adjustable for volume and direction, and air baffle plates spread it evenly over every loom.",
        products: ["weaving-diffuser", "air-baffle-plate"],
      },
      {
        zone: "filter",
        label: "Filter",
        title: "Draw it back through the floor",
        body: "Floor suction grills at the looms pull the lint-laden air down into return trenches. Rotary air filters clean it, so it can go back through the washer.",
        products: ["rotary-air-filter", "floor-suction-grill"],
      },
      {
        zone: "control",
        label: "Control",
        title: "Keep it on target",
        body: "Sensors read temperature, humidity and pressure across the hall. PLC panels and the HMI hold the plant on target automatically, and AURA 5.0 puts it online.",
        products: ["humidity-control", "automation-panel", "hmi", "electrical-panel", "electrical-instruments", "aura-5"],
      },
    ],
  },
  {
    slug: "ginning",
    kicker: "From cotton yard to bale press",
    title: "Air engineering for",
    highlight: "ginning mills.",
    lead: "Cotton conveying, fibre separation, dust collection, waste compaction and control for cotton gins, designed, manufactured and commissioned by Al-Anayat.",
    process: {
      eyebrow: "Seed cotton to lint",
      muted: "In a gin, cotton travels from machine to machine on air.",
      statement: "So does all the dust it sheds.",
      body: "Every cleaner, gin stand and lint cleaner throws off dust, trash and short fibre. Al-Anayat moves the cotton, separates it from the air and collects the waste, as one system.",
      stages: ["Unloading", "Cleaning", "Ginning", "Lint cleaning", "Pressing"],
      air: "Air carrying the cotton",
      away: "Trash and dust drawn off at the cleaners",
    },
    film: {
      eyebrow: "Inside a ginning mill",
      title: "Follow the air through",
      highlight: "a ginning mill.",
      intro:
        "Five jobs carry cotton through a gin and keep its dust and waste under control. Scroll to see where each one happens, and the equipment that does it.",
    },
    jobs: [
      {
        zone: "convey",
        label: "Convey",
        title: "Carry the cotton on air",
        body: "Material transport fans draw seed cotton in from the yard and carry the ginned lint on through the lint cleaners. At the press, the fibre separator takes the cotton back out of the air.",
        products: ["material-transport-fan", "fibre-separator-condenser"],
      },
      {
        zone: "extract",
        label: "Extract",
        title: "Draw off the dust at every machine",
        body: "Cleaners, gin stands and lint cleaners all throw off dust, trash and short fibre. Fans matched to each machine draw it away at the source, and dampers balance the air in every line.",
        products: ["dust-collection-system", "btf-fan", "air-damper"],
      },
      {
        zone: "filter",
        label: "Filter",
        title: "Clean the air before it leaves",
        body: "The air that carried the cotton still holds fine dust. Package filter units and rotary air filters clean it before it goes back outside, and air-tight steel doors seal the filter room.",
        products: ["housing-type-package-filter", "rotary-air-filter", "air-tight-steel-doors"],
      },
      {
        zone: "compact",
        label: "Compact",
        title: "Compact the waste",
        body: "The fibre compactor separates the fibre waste the filters collect from its dust, and compacts it for collection at 80–150 kg an hour.",
        products: ["fibre-compactor"],
      },
      {
        zone: "control",
        label: "Control",
        title: "Keep every line on target",
        body: "Instruments measure pressure and differential pressure on every line. Electrical and automation panels run the fans, filters and compactor, and hold each line on target.",
        products: ["electrical-panel", "automation-panel", "electrical-instruments"],
      },
    ],
  },
  {
    slug: "air-humidification",
    kicker: "Temperature and humidity, held steady",
    title: "Air engineering for",
    highlight: "humidification.",
    lead: "Air washers, package A/C units, high-efficiency fans, water pumps and humidity control, designed, manufactured and commissioned by Al-Anayat.",
    process: {
      eyebrow: "Outside air to mill air",
      muted: "Outside, the weather changes by the hour.",
      statement: "On the mill floor, the air shouldn't.",
      body: "Water sprays in the air washer cool the air and add moisture. Al-Anayat builds the washer, the fans that carry its air and the controls that hold it on target, as one system.",
      stages: ["Intake", "Spray chamber", "Eliminator", "Supply fan", "Mill floor"],
      air: "Air through the plant",
      away: "Spray water back to the tank",
    },
    film: {
      eyebrow: "Inside a humidification plant",
      title: "Follow the air through",
      highlight: "a humidification plant.",
      intro:
        "Four jobs hold a mill's temperature and humidity steady. Scroll to see where each one happens, and the equipment that does it.",
    },
    jobs: [
      {
        zone: "condition",
        label: "Wash",
        title: "Wash and humidify the air",
        body: "Air drawn into the air washer passes banks of water sprays that cool it and add moisture, and the eliminator catches the droplets it carries. For conditioned air without civil work, the housing-type package A/C puts it all in a prefabricated housing.",
        products: ["air-washer", "housing-type-package-ac"],
      },
      {
        zone: "water",
        label: "Pump",
        title: "Keep the sprays fed",
        body: "The water supply pump draws water from the washer's tank and drives it up the spray headers to the nozzles. What the air does not take up falls back into the tank and goes round again.",
        products: ["water-supply-pump"],
      },
      {
        zone: "distribute",
        label: "Supply",
        title: "Move the air on less power",
        body: "Axial fans with aerodynamic aluminium blades push the washed air through the duct to the floor and draw the used air out, at lower power. Carbon hybrid fibre impellers hold their efficiency as pressure changes, and run quieter.",
        products: ["axial-fan", "carbon-hybrid-fibre-fan"],
      },
      {
        zone: "control",
        label: "Control",
        title: "Hold it on target",
        body: "Temperature and RH sensors and differential pressure switches report from the floor and the plant. The HMI gives operators a live overview, and AURA 5.0 adds online access, automatic air-change control and data comparisons.",
        products: ["hmi", "humidity-control", "aura-5"],
      },
    ],
  },
  {
    slug: "waste-collection",
    kicker: "From every machine to the compactor",
    title: "Air engineering for",
    highlight: "waste collection.",
    lead: "Transport and radial fans, pre-filters, package filters, fibre separators and compactors, designed, manufactured and commissioned by Al-Anayat.",
    process: {
      eyebrow: "Loose fly to compact waste",
      muted: "Every machine in a mill sheds fly and waste.",
      statement: "Catch it at the source, and the mill stays clean.",
      body: "Al-Anayat draws the waste away at the machine, takes it out of the air and compacts it for collection, as one system.",
      stages: ["Spinning frames", "Waste line", "Pre-filter", "Fine filter", "Compactor"],
      air: "Air carrying the waste",
      away: "Waste dropped out of the air",
    },
    film: {
      eyebrow: "Inside a waste collection system",
      title: "Follow the air through",
      highlight: "a waste collection system.",
      intro:
        "Four jobs carry a mill's waste from the machine to the compactor. Scroll to see where each one happens, and the equipment that does it.",
    },
    jobs: [
      {
        zone: "extract",
        label: "Extract",
        title: "Catch it at every machine",
        body: "Pneumafil suction at every ring frame takes broken ends away as they break. The high-capacity material transport fan gives the Pneumafil line its high-pressure airflow, and radial fans, including a down-discharge version, come with the motor and power matched to each duty.",
        products: ["high-capacity-transport-fan", "radial-fan", "radial-fan-down-direction"],
      },
      {
        zone: "filter",
        label: "Filter",
        title: "Take it out of the air",
        body: "The pre-filter's rotating filter takes out the coarse waste first, in sizes including Ø1300, Ø2000 and Ø2500. The housing-type package filter separates the rest in a prefabricated, galvanized unit that needs no civil work.",
        products: ["housing-type-package-filter", "pre-filter-top-suction"],
      },
      {
        zone: "convey",
        label: "Convey",
        title: "Carry it to the compactor",
        body: "Top suction lifts the caught waste off the pre-filter and along the fibre line to the fibre separator, which takes cotton and synthetic fibre out of the air and passes it on in tuft form, with high efficiency.",
        products: ["fibre-separator-condenser"],
      },
      {
        zone: "compact",
        label: "Compact",
        title: "Compact it for collection",
        body: "The fibre compactor separates and cleans the dust and fibre waste and compacts it for collection, with a capacity of 80–150 kg of waste an hour.",
        products: ["fibre-compactor"],
      },
    ],
  },
] as const satisfies readonly IndustryPage[];

const pageIndex = new Map<string, IndustryPage>(industryPages.map((page) => [page.slug, page]));

export function getIndustryPage(slug: string): IndustryPage | undefined {
  return pageIndex.get(slug);
}
