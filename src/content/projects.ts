import type { ClientSlug } from "./clients";
import type { Project, ProjectScope, Testimonial } from "./types";

/** A reference project whose client slug (when present) must match a known client logo. */
export type ProjectEntry = Project & { readonly clientSlug?: ClientSlug };

/** What each kind of work is called wherever a project's scope is listed. */
export const scopeLabels: Record<ProjectScope, string> = {
  humidification: "Humidification",
  "energy-saving-fans": "Energy-saving fans",
  filtration: "Filtration",
  "power-house": "Power house",
  "ac-upgrade": "A/C upgrade",
  automation: "PLC automation",
};

/**
 * Reference projects exactly as published on the client's "Typical Case" page (grammar normalised).
 * Entries without a logo on the original page carry no client slug.
 */
export const projects: readonly ProjectEntry[] = [
  {
    clientSlug: "mekotex",
    clientName: "Mekotex",
    location: "Karachi",
    summary: "Five air humidification plants for 250 looms, with filtration plant and power house",
    scopes: ["humidification", "filtration", "power-house"],
    plants: 5,
    looms: 250,
  },
  {
    clientSlug: "zaman-textile",
    clientName: "Zaman Textile Mills",
    location: "Karachi",
    summary: "Seven PLC-controlled air humidification plants, with filtration plant and power house",
    scopes: ["humidification", "automation", "filtration", "power-house"],
    plants: 7,
    plcControlled: true,
  },
  {
    clientSlug: "gul-ahmed",
    clientName: "Gul Ahmed",
    location: "Karachi",
    summary: "Carbon Hybrid Fibre fans, filtration plant and A/C upgrade",
    scopes: ["energy-saving-fans", "filtration", "ac-upgrade"],
  },
  {
    clientSlug: "adamjee",
    clientName: "Adamjee Textile Mills",
    location: "Nooriabad",
    summary: "PLC-controlled automatic humidification plant for 60 Picanol air-jet looms",
    scopes: ["humidification", "automation"],
    looms: 60,
    plcControlled: true,
    loomPlatform: "Picanol air-jet",
  },
  {
    clientSlug: "alkaram",
    clientName: "Alkaram Textile",
    location: "Karachi",
    summary: "Energy-saving FRP fans and Luwa-type filtration system",
    scopes: ["energy-saving-fans", "filtration"],
  },
  {
    clientSlug: "mirtex",
    clientName: "Mirtex International",
    location: "SITE-2, Karachi",
    summary: "PLC-controlled automatic humidification plant for Itema R9500 terry looms",
    scopes: ["humidification", "automation"],
    plcControlled: true,
    loomPlatform: "Itema R9500 terry",
  },
  {
    clientSlug: "zaman-textile",
    clientName: "Zaman Textile Mills",
    location: "Kotri",
    summary: "Four air humidification plants, with filtration plant and power house",
    scopes: ["humidification", "filtration", "power-house"],
    plants: 4,
  },
  {
    clientSlug: "mekotex",
    clientName: "Mekotex",
    location: "Kotri",
    summary: "Two air humidification plants, with filtration plant and power house",
    scopes: ["humidification", "filtration", "power-house"],
    plants: 2,
  },
  {
    clientSlug: "orient-textile",
    clientName: "Orient Textile Mills",
    location: "Karachi",
    summary: "Energy-saving Carbon Hybrid Fibre fans and power-house ventilation",
    scopes: ["energy-saving-fans", "power-house"],
  },
  {
    clientSlug: "sadiq-towel",
    clientName: "Sadiq Towel",
    location: "SITE-2, Karachi",
    summary: "PLC-controlled automatic humidification plant for 40 Toyota air-jet looms",
    scopes: ["humidification", "automation"],
    looms: 40,
    plcControlled: true,
    loomPlatform: "Toyota air-jet",
  },
  {
    clientSlug: "wintex",
    clientName: "Wintex",
    location: "SITE, Karachi",
    summary: "PLC-controlled automatic humidification plant for 38 air-jet looms",
    scopes: ["humidification", "automation"],
    looms: 38,
    plcControlled: true,
    loomPlatform: "Air-jet",
  },
  {
    clientSlug: "international-textile",
    clientName: "International Textile Ltd",
    location: "Karachi",
    summary: "Automatic humidification plant for 36 Toyota air-jet terry looms",
    scopes: ["humidification"],
    looms: 36,
    loomPlatform: "Toyota air-jet terry",
  },
  {
    clientSlug: "anjum",
    clientName: "Anjum Textile Mills",
    location: "Faisalabad",
    summary: "PLC-controlled automatic humidification plant for 24 air-jet terry looms",
    scopes: ["humidification", "automation"],
    looms: 24,
    plcControlled: true,
    loomPlatform: "Air-jet terry",
  },
  {
    clientName: "Undisclosed weaving mill",
    location: "Nooriabad",
    summary: "PLC-controlled automatic humidification plant for 84 Picanol air-jet looms",
    scopes: ["humidification", "automation"],
    looms: 84,
    plcControlled: true,
    loomPlatform: "Picanol air-jet",
  },
  {
    clientName: "Zaff Textile Mills",
    location: "Nooriabad",
    summary: "PLC-controlled automatic humidification plant for Picanol air-jet looms",
    scopes: ["humidification", "automation"],
    plcControlled: true,
    loomPlatform: "Picanol air-jet",
  },
  {
    clientSlug: "hajra",
    clientName: "Hajra Textile",
    location: "Karachi",
    summary: "Semi-automatic humidification plant for 24 Toyota air-jet terry looms",
    scopes: ["humidification"],
    looms: 24,
    loomPlatform: "Toyota air-jet terry",
  },
  {
    clientSlug: "acme",
    clientName: "Acme",
    location: "Karachi",
    summary: "PLC-controlled automatic humidification plant",
    scopes: ["humidification", "automation"],
    plcControlled: true,
  },
  {
    clientSlug: "tex-world",
    clientName: "Tex World Bath Fashion",
    location: "Karachi",
    summary: "Automatic humidification plant for Vamatex terry looms",
    scopes: ["humidification"],
    loomPlatform: "Vamatex terry",
  },
  {
    clientSlug: "new-zeenat",
    clientName: "New Zeenat Textile Mills",
    location: "Karachi",
    summary: "Semi-automatic humidification plant for Vamatex terry looms",
    scopes: ["humidification"],
    loomPlatform: "Vamatex terry",
  },
  {
    clientSlug: "tulip-towel",
    clientName: "Tulip Towel Industry",
    location: "Karachi",
    summary: "Semi-automatic humidification plant for Vamatex terry looms",
    scopes: ["humidification"],
    loomPlatform: "Vamatex terry",
  },
  {
    clientSlug: "marffani",
    clientName: "Marffani Denim Mills",
    location: "Karachi",
    summary: "Energy-saving Carbon Hybrid Fibre fans, A/C upgrade and carding filtration plant",
    scopes: ["energy-saving-fans", "ac-upgrade", "filtration"],
  },
  {
    clientSlug: "premium",
    clientName: "Premium Textile",
    location: "Nooriabad",
    summary: "Energy-saving Carbon Hybrid Fibre fans, carding filtration and power-house ventilation",
    scopes: ["energy-saving-fans", "filtration", "power-house"],
  },
  {
    clientSlug: "al-rahim",
    clientName: "Al-Rahim Textile Industries",
    location: "Nooriabad",
    summary: "Energy-saving Carbon Hybrid Fibre fans and power-house ventilation system",
    scopes: ["energy-saving-fans", "power-house"],
  },
  {
    clientSlug: "zahra-textile",
    clientName: "Zahra Textile",
    location: "Nooriabad",
    summary: "Energy-saving Carbon Hybrid Fibre fans and power-house ventilation system",
    scopes: ["energy-saving-fans", "power-house"],
  },
  {
    clientName: "Undisclosed spinning mill",
    location: "Nooriabad",
    summary: "Energy-saving Carbon Hybrid Fibre fans with carding filtration system",
    scopes: ["energy-saving-fans", "filtration"],
  },
  {
    clientName: "Undisclosed weaving mill",
    location: "Karachi",
    summary: "Automatic humidification plant and energy-saving Carbon Hybrid Fibre fans",
    scopes: ["humidification", "energy-saving-fans"],
  },
  {
    clientName: "Undisclosed terry mill",
    location: "Karachi",
    summary: "Semi-automatic humidification plant for Toyota air-jet terry looms",
    scopes: ["humidification"],
    loomPlatform: "Toyota air-jet terry",
  },
  {
    clientName: "Undisclosed weaving mill",
    location: "Karachi",
    summary: "Automatic humidification plant",
    scopes: ["humidification"],
  },
  ...(
    [
      ["gul-ahmed", "Gul Ahmed", "Karachi"],
      ["al-razzaq", "Al-Razzak Textile Industries", "Karachi"],
      ["saya-weaving", "Saya Weaving Mills", "Karachi"],
      ["redco", "Redco Textiles", "Pakistan"],
      ["artistic-milliners", "Artistic Milliners", "Karachi"],
      ["artistic-denim", "Artistic Denim Mills", "Karachi"],
      ["hantex", "Hantex Denim Mill", "Karachi"],
      ["union-fabrics", "Union Fabrics", "Karachi"],
      ["united-towel", "United Towel Exporters", "Karachi"],
      ["feroze-1888", "Feroze1888 Mills", "Karachi"],
    ] as const
  ).map(
    ([clientSlug, clientName, location]): ProjectEntry => ({
      clientSlug,
      clientName,
      location,
      summary: "Energy-saving Carbon Hybrid Fibre fans",
      scopes: ["energy-saving-fans"],
    }),
  ),
];

/**
 * Aggregate figures derived from the published reference list. They are lower bounds — the client's
 * own list covers its main customers only — and are labelled as such wherever they are shown.
 */
export function getProjectStats() {
  const humidificationProjects = projects.filter((project) =>
    project.scopes.includes("humidification"),
  );
  return {
    projects: projects.length,
    humidificationPlants: humidificationProjects.reduce(
      (total, project) => total + (project.plants ?? 1),
      0,
    ),
    loomsServed: projects.reduce((total, project) => total + (project.looms ?? 0), 0),
    plcControlledPlants: projects.filter((project) => project.plcControlled).length,
  } as const;
}

export type TestimonialEntry = Testimonial & { readonly clientSlug: ClientSlug };

export const testimonials: readonly TestimonialEntry[] = [
  {
    quote:
      "Al-Anayat Engineering has been serving its prestigious clients with vast experience in energy audits.",
    author: "Mr. Arif Sial",
    role: "CEO",
    company: "Alkaram Textile",
    clientSlug: "alkaram",
  },
  {
    quote:
      "Al-Anayat completes its projects in a very efficient manner. They do their best for their clients.",
    author: "Saith Jameel Sb",
    role: "CEO",
    company: "Zaman Textile Mills",
    clientSlug: "zaman-textile",
  },
  {
    quote: "Al-Anayat is one of the great companies — a good environment and cooperative staff.",
    author: "A.J. Bhutto Sb",
    role: "CEO",
    company: "Gul Ahmed",
    clientSlug: "gul-ahmed",
  },
];
