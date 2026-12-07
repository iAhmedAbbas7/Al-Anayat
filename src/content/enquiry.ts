/**
 * How an enquiry runs, and what the quote form asks. Imported by the form (a Client Component), so
 * it stays free of the product and industry modules.
 */

/** From first message to proposal (the contact page and the closing call to action). */
export const enquirySteps = [
  {
    title: "Share your requirements",
    body: "Your halls, machinery and the climate you need to hold.",
  },
  {
    title: "Site survey & energy audit",
    body: "Our engineers measure where energy and air quality are lost.",
  },
  { title: "Detailed proposal", body: "A custom-engineered system with a clear scope." },
] as const;

/**
 * What the visitor needs: the form's first question (`short` on its switch, `hint` under it), how
 * their message opens, and how the equipment question is put for it.
 */
export const enquiryNeeds = [
  {
    value: "quote",
    label: "Quotation",
    short: "Quotation",
    hint: "Price a system or a product.",
    subject: "Quotation request",
    opener: "I'd like to request a quotation.",
    equipment: "What should we price?",
  },
  {
    value: "survey",
    label: "Site survey & energy audit",
    short: "Energy audit",
    hint: "A site survey and energy audit: our engineers measure where energy is lost.",
    subject: "Site survey & energy audit",
    opener: "I'd like to book a site survey and energy audit.",
    equipment: "Anything in particular to look at?",
  },
  {
    value: "support",
    label: "After-sales support",
    short: "Support",
    hint: "After-sales service for a system you already have.",
    subject: "Support request",
    opener: "I need support with an existing system.",
    equipment: "Which equipment needs attention?",
  },
] as const;

export type EnquiryNeed = (typeof enquiryNeeds)[number]["value"];

/**
 * The visitor's plant, and how its size is usually told. Textile values match the industry slugs,
 * so an industry page can preselect.
 */
export const plantTypes = [
  { value: "ginning", label: "Cotton ginning", size: "Gins, or hall area" },
  { value: "spinning", label: "Spinning mill", size: "Spindles, or hall area" },
  { value: "weaving", label: "Weaving mill", size: "Looms, or hall area" },
  { value: "power-house", label: "Power house", size: "Hall area" },
  { value: "paper-mill", label: "Paper mill", size: "Hall area" },
  { value: "tyre", label: "Tyre plant", size: "Hall area" },
  { value: "other", label: "Other", size: "Hall area, or machines" },
] as const;

export type PlantType = (typeof plantTypes)[number]["value"];

/** Whole systems, offered before single products; `industry` is the system's industry page. */
export const completeSystems = [
  {
    value: "system:air-humidification",
    label: "Air humidification plant",
    industry: "air-humidification",
  },
  {
    value: "system:waste-collection",
    label: "Waste collection system",
    industry: "waste-collection",
  },
] as const;
