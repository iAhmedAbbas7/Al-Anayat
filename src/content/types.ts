import type { StaticImageData } from "next/image";

/** Industries / applications the catalogue is organised by (mirrors the original site's filter tabs). */
export type IndustrySlug =
  | "air-humidification"
  | "waste-collection"
  | "weaving"
  | "spinning"
  | "ginning";

/** Engineering families used to group products independent of the industry they serve. */
export type ProductFamilySlug = "air-handling" | "fans" | "filtration" | "controls";

export interface Spec {
  readonly label: string;
  readonly value: string;
}

export interface Product {
  readonly slug: string;
  readonly name: string;
  /** One-line value statement used on cards. */
  readonly summary: string;
  /** Longer copy for detail views. */
  readonly description: string;
  /** Short factual bullets taken from the client's own product copy. */
  readonly highlights: readonly string[];
  /** Hard specifications published by the client. Only real values — never invented. */
  readonly specs: readonly Spec[];
  readonly family: ProductFamilySlug;
  readonly industries: readonly IndustrySlug[];
  readonly image: StaticImageData;
  readonly imageAlt: string;
  /**
   * `cutout` renders have transparent backgrounds and can sit on any stage.
   * `boxed` renders ship with their own background and need a framed, rounded container.
   */
  readonly imageTreatment: "cutout" | "boxed";
  /**
   * Largest width (CSS px) the source image can be displayed at without visible softness.
   * Low-resolution sources (e.g. the 207px Carbon Hybrid Fibre Fan) must be shown small.
   */
  readonly maxDisplayWidth: number;
}

export interface ProductFamily {
  readonly slug: ProductFamilySlug;
  readonly name: string;
  /** Compact label for chips and tight navigation. */
  readonly shortName: string;
  readonly summary: string;
}

export interface Industry {
  readonly slug: IndustrySlug;
  readonly name: string;
  readonly shortName: string;
  readonly summary: string;
  /** Representative product (by slug) used as the visual for this industry. */
  readonly heroProduct: string;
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
  /** Client slug when a logo exists; otherwise only `clientName` is used. */
  readonly clientSlug?: string;
  readonly clientName: string;
  readonly location: string;
  readonly summary: string;
  readonly scopes: readonly ProjectScope[];
  /** Number of looms served, when the client published it. */
  readonly looms?: number;
  /** Number of humidification plants delivered, when published. */
  readonly plants?: number;
  readonly plcControlled?: boolean;
  /** Loom platform the plant was engineered for, when published. */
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
