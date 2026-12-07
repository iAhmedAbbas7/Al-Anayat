import { routes } from "./navigation";
import { projects } from "./projects";

/**
 * The about page's words: the client's own company profile, vision and mission (from its current
 * site), edited for the web. Nothing here goes beyond what the client publishes; the figures shown
 * beside it are derived from the catalogue and the published reference list.
 */

/** The four disciplines the company specialises in, in the client's order. */
export const disciplines = [
  "Air conditioning",
  "Automated heating",
  "Ventilation",
  "Waste collection",
] as const;

export const profile = {
  paragraphs: [
    "Al-Anayat is an engineering and manufacturing company specialising in air conditioning, automated heating, ventilation and waste collection systems, for every kind of industry: textile mills, power houses, paper mills and tyre manufacturers.",
    "In business since 2000, we have a long record of reliable, high-quality systems, each custom designed for its plant and the environment it has to fit. They're cost-effective and flexible enough to match any requirement, which makes us a natural partner for any company modernising its air conditioning and waste collection.",
  ],
} as const;

export const vision =
  "To be the leader in air conditioning, automated heating, ventilation and waste collection systems for the textile, power, paper and tyre industries, through innovation, sustainability and customised solutions.";

/** What the vision commits the company to, each in the client's words. */
export const commitments = [
  {
    title: "Innovation",
    body: "We work on the technologies to come, such as energy-saving components that reduce electricity consumption.",
  },
  {
    title: "Sustainability",
    body: "New, environmentally friendly technologies with minimal impact on the environment, working towards lower carbon dioxide emissions and water consumption.",
  },
  {
    title: "Customised solutions",
    body: "Products and services custom designed to meet each customer's needs, and to fit any environment.",
  },
] as const;

/** What a sector puts into its air: each drawn as a different sample. */
export type AirSampleKind = "lint" | "heat" | "dust" | "rubber";

export interface Sector {
  readonly slug: string;
  readonly name: string;
  readonly sample: AirSampleKind;
  /** What the air carries there. */
  readonly inAir: string;
  /** The systems fitted there. */
  readonly systems: readonly string[];
  readonly body: string;
  readonly href: string;
  readonly cta: string;
}

const powerHouseProjects = projects.filter((project) =>
  project.scopes.includes("power-house"),
).length;

/** A small count in words, as prose writes it ("eight of the projects"); larger ones stay figures. */
const inWords = (count: number) =>
  ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"][count] ??
  String(count);

/**
 * The industries the company serves (its profile names all four), with what each puts into its air.
 * Paper and tyre mills: the client recommends waste collection there, as it removes dust and rubber
 * particles. Power houses: the reference list counts the power-house ventilation it has delivered.
 */
export const sectors: readonly Sector[] = [
  {
    slug: "textile",
    name: "Textile mills",
    sample: "lint",
    inAir: "Lint, fibre and dust",
    systems: ["Humidification", "Waste collection", "Filtration"],
    body: "Ginning, spinning and weaving. Humidification holds temperature and humidity steady on the mill floor, and waste collection captures lint and dust at the source.",
    href: routes.industries,
    cta: "Explore the textile industries",
  },
  {
    slug: "power-house",
    name: "Power houses",
    sample: "heat",
    inAir: "Heat",
    systems: ["Ventilation"],
    body: `Ventilation for the power houses that keep a mill running, delivered at ${inWords(powerHouseProjects)} of the projects on our reference list.`,
    href: routes.industryQuote("power-house"),
    cta: "Request a quote",
  },
  {
    slug: "paper-mill",
    name: "Paper mills",
    sample: "dust",
    inAir: "Dust",
    systems: ["Waste collection"],
    body: "Waste collection systems that remove dust and other contaminants from the air.",
    href: routes.industryQuote("paper-mill"),
    cta: "Request a quote",
  },
  {
    slug: "tyre",
    name: "Tyre manufacturing",
    sample: "rubber",
    inAir: "Rubber particles",
    systems: ["Waste collection"],
    body: "Waste collection systems that remove rubber particles and other contaminants from the air.",
    href: routes.industryQuote("tyre"),
    cta: "Request a quote",
  },
];
