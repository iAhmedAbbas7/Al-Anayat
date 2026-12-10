import { products } from "./products";
import { projects } from "./projects";
import { site } from "./site";
import type { HeroCopy } from "./types";

interface PageCopy extends HeroCopy {
  readonly title: string;
  readonly description: string;
}

export const pages = {
  home: {
    title: `${site.name} — Air Humidification & Waste Collection for Textile Mills`,
    description: site.description,
    kicker: site.tagline,
    headline: "Precision air engineering",
    highlight: "for textile mills.",
    lead: "Air humidification plants, waste collection systems and energy-efficient industrial fans — designed, manufactured and commissioned by Al-Anayat for spinning, weaving and ginning mills.",
  },
  products: {
    title: "Products: Air Washers, Fans & Filtration",
    description: `Explore all ${products.length} Al-Anayat products: air washers and humidification plants, industrial fans, filtration and waste collection systems, and HVAC controls, engineered in Pakistan for textile mills.`,
    kicker: "Product catalogue",
    headline: "From the air washer",
    highlight: "to the bale press.",
    lead: "Every component of a mill's air and waste systems, designed, manufactured and commissioned by Al-Anayat.",
  },
  industries: {
    title: "Industries: Air Engineering for Textile Mills",
    description:
      "Air engineering for ginning, spinning and weaving mills, from humidification plants to waste collection, designed and manufactured in Pakistan by Al-Anayat.",
    kicker: "Industries we serve",
    headline: "Air engineering for",
    highlight: "textile mills.",
    lead: "Humidification, waste collection, filtration and control for ginning, spinning and weaving mills, designed, manufactured and commissioned by Al-Anayat.",
  },
  projects: {
    title: "Reference projects",
    description: `All ${projects.length} projects on Al-Anayat's reference list: humidification plants, filtration, power-house ventilation and energy-saving fans for textile mills in Karachi, Kotri, Nooriabad and Faisalabad.`,
    kicker: "Reference projects",
    headline: `${projects.length} projects,`,
    highlight: "mill by mill.",
    lead: "Humidification plants, filtration, power-house ventilation and energy-saving fans for some of Pakistan's leading textile mills, from Karachi to Faisalabad.",
  },
  about: {
    title: "About us",
    description:
      "Since 2000, Al-Anayat has designed and manufactured air conditioning, automated heating, ventilation and waste collection systems for textile mills, power houses, paper mills and tyre plants.",
    kicker: "About Al-Anayat",
    headline: "Engineering the air",
    highlight: "for every kind of industry.",
    lead: "An engineering and manufacturing company from Okara, building the air systems of textile mills, power houses, paper mills and tyre plants since 2000.",
  },
  contact: {
    title: "Contact: Request a Quote",
    description:
      "Request a quotation, book a site survey and energy audit, or reach Al-Anayat's engineers directly by phone, WhatsApp or email. Offices in Okara and Karachi.",
    kicker: "Contact & quotations",
    headline: "Tell us about your mill",
    highlight: "and the air it needs.",
    lead: "Your halls, your machinery, the climate you need to hold. Our engineers will survey the site, find where energy is lost and propose a system built for it.",
  },
} as const satisfies Record<string, PageCopy>;

export const detailDescription = (summary: string) =>
  `${summary} Designed and manufactured in Pakistan by ${site.name}.`;
