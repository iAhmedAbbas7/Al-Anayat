import type { StaticImageData } from "next/image";

import { enquiryNeeds, plantTypes, type EnquiryNeed, type PlantType } from "@/content/enquiry";
import { site } from "@/content/site";

/** One thing an enquiry can be about: a whole system, or a product from the catalogue. */
export interface EquipmentOption {
  readonly value: string;
  readonly label: string;
  /** Catalogue reference ("01.03"); whole systems have none. */
  readonly code?: string;
  /** The product's render; whole systems have none. */
  readonly image?: StaticImageData;
  /** Renders that ship with their own background fill their thumbnail. */
  readonly boxed?: boolean;
}

export interface EquipmentGroup {
  readonly label: string;
  readonly options: readonly EquipmentOption[];
}

export interface Enquiry {
  readonly need: EnquiryNeed;
  readonly plant: PlantType | null;
  readonly city: string;
  readonly size: string;
  /** Option values, in the order chosen. */
  readonly equipment: readonly string[];
  readonly name: string;
  readonly company: string;
  readonly phone: string;
  readonly email: string;
  readonly message: string;
}

export const blankEnquiry: Enquiry = {
  need: "quote",
  plant: null,
  city: "",
  size: "",
  equipment: [],
  name: "",
  company: "",
  phone: "",
  email: "",
  message: "",
};

/** The details checked before sending, in the order the form asks for them. */
export const contactFields = ["name", "company", "phone", "email"] as const;
export type ContactField = (typeof contactFields)[number];
export type EnquiryErrors = Partial<Record<ContactField, string>>;

export type Channel = "whatsapp" | "email";

/** An enquiry handed to WhatsApp or the email app. */
export interface HandOff {
  readonly channel: Channel;
  readonly href: string;
  readonly at: Date;
}

export const EMAIL = site.emails[0].address;

/** Name, company and a phone number are needed to reply; an email address is checked if given. */
export function validate(enquiry: Enquiry): EnquiryErrors {
  const errors: EnquiryErrors = {};
  if (enquiry.name.trim().length < 2) errors.name = "Enter your name.";
  if (enquiry.company.trim().length < 2) errors.company = "Enter your company or mill.";
  if (enquiry.phone.replace(/\D/g, "").length < 7) {
    errors.phone = "Enter a number we can reach you on.";
  }
  const email = enquiry.email.trim();
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = "Check the email address.";
  return errors;
}

export const needOf = (enquiry: Enquiry) =>
  enquiryNeeds.find((need) => need.value === enquiry.need) ?? enquiryNeeds[0];

export const plantOf = (enquiry: Enquiry) =>
  plantTypes.find((plant) => plant.value === enquiry.plant);

/** Who the enquiry is from, for its subject line. */
export const senderOf = (enquiry: Enquiry) => enquiry.company.trim() || enquiry.name.trim();

/** The enquiry as a message: what's needed, every answer given, then the visitor's own words. */
export function compose(enquiry: Enquiry, options: ReadonlyMap<string, EquipmentOption>) {
  const need = needOf(enquiry);
  const equipment = enquiry.equipment.flatMap((value) => options.get(value)?.label ?? []);
  const answers: readonly (readonly [string, string | undefined])[] = [
    ["Name", enquiry.name],
    ["Company", enquiry.company],
    ["Phone", enquiry.phone],
    ["Email", enquiry.email],
    ["Plant", plantOf(enquiry)?.label],
    ["City", enquiry.city],
    ["Size", enquiry.size],
    ["Interested in", equipment.join(", ")],
  ];
  const lines = [
    `Hello ${site.shortName}, ${need.opener}`,
    "",
    ...answers.flatMap(([label, value]) => (value?.trim() ? [`${label}: ${value.trim()}`] : [])),
  ];
  const message = enquiry.message.trim();
  if (message) lines.push("", message);
  const sender = senderOf(enquiry);
  return { lines, subject: sender ? `${need.subject}: ${sender}` : need.subject };
}

/** The address that opens the enquiry, ready to send, in WhatsApp or the visitor's email app. */
export function handOffHref(
  channel: Channel,
  enquiry: Enquiry,
  options: ReadonlyMap<string, EquipmentOption>,
) {
  const { lines, subject } = compose(enquiry, options);
  return channel === "email"
    ? `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join("\r\n"))}`
    : `${site.whatsapp.href}?text=${encodeURIComponent(lines.join("\n"))}`;
}

/** The dark text field of the quote form and its equipment search; 16px so phones don't zoom. */
export const fieldClass =
  "block w-full rounded-xl border border-white/12 bg-white/[0.04] px-4 text-base text-white outline-hidden transition-[border-color,background-color,box-shadow] duration-200 placeholder:text-steel-500 hover:border-white/25 focus:border-brand-400 focus:bg-white/[0.06] focus:ring-4 focus:ring-brand-400/15 aria-invalid:border-red-400/80 aria-invalid:focus:ring-red-400/15";
