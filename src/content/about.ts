import { routes } from "./routes";
import { projects } from "./projects";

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

export type AirSampleKind = "lint" | "heat" | "dust" | "rubber";

export interface Sector {
  readonly slug: string;
  readonly name: string;
  readonly sample: AirSampleKind;
  readonly inAir: string;
  readonly systems: readonly string[];
  readonly body: string;
  readonly href: string;
  readonly cta: string;
}

const powerHouseProjects = projects.filter((project) =>
  project.scopes.includes("power-house"),
).length;

const inWords = (count: number) =>
  ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"][count] ??
  String(count);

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
