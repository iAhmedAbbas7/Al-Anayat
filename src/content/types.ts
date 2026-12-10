import type { StaticImageData } from "next/image";

import type { ProductSlug } from "./products";

export type IndustrySlug =
  "air-humidification" | "waste-collection" | "weaving" | "spinning" | "ginning";

export type ProductFamilySlug = "air-handling" | "fans" | "filtration" | "controls";

export interface HeroCopy {
  readonly kicker: string;
  readonly headline: string;
  readonly highlight: string;
  readonly lead: string;
}

export interface Spec {
  readonly label: string;
  readonly value: string;
}

export interface Product {
  readonly slug: string;
  readonly name: string;
  readonly summary: string;
  readonly description: string;
  readonly highlights: readonly string[];
  readonly specs: readonly Spec[];
  readonly family: ProductFamilySlug;
  readonly industries: readonly IndustrySlug[];
  readonly image: StaticImageData;
  readonly imageAlt: string;
  readonly imageTreatment: "cutout" | "boxed";
  readonly maxDisplayWidth: number;
}

export interface ProductFamily {
  readonly slug: ProductFamilySlug;
  readonly name: string;
  readonly shortName: string;
  readonly summary: string;
}

export interface Industry {
  readonly slug: IndustrySlug;
  readonly name: string;
  readonly shortName: string;
  readonly summary: string;
  readonly heroProduct: ProductSlug;
}

export interface Client {
  readonly slug: string;
  readonly name: string;
  readonly logo: StaticImageData;
}

export type ProjectScope =
  | "humidification"
  | "energy-saving-fans"
  | "filtration"
  | "power-house"
  | "ac-upgrade"
  | "automation";

export interface Project {
  readonly clientSlug?: string;
  readonly clientName: string;
  readonly location: string;
  readonly summary: string;
  readonly scopes: readonly ProjectScope[];
  readonly looms?: number;
  readonly plants?: number;
  readonly plcControlled?: boolean;
  readonly loomPlatform?: string;
}

export interface Testimonial {
  readonly quote: string;
  readonly author: string;
  readonly role: string;
  readonly company: string;
  readonly clientSlug: string;
}

export interface NavLink {
  readonly label: string;
  readonly href: string;
  readonly description?: string;
}
