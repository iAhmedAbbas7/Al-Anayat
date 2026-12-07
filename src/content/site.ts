/**
 * Company facts. Everything here is taken from the client's current website (alanayat.com).
 * Items marked CONFIRM should be verified with the client before launch.
 */
export const site = {
  name: "Al-Anayat Air Engineering",
  legalName: "Al-Anayat Engineering & Manufacturing",
  groupName: "Al-Anayat Group",
  shortName: "Al-Anayat",
  tagline: "Air We Care",
  url: "https://www.alanayat.com",
  foundingYear: 2000,
  description:
    "Al-Anayat Air Engineering designs and manufactures air humidification plants, ventilation, waste collection and filtration systems and industrial fans for textile, power house, paper and tyre industries — since 2000.",
  phones: [
    { label: "Sales", display: "+92 333 733 3352", href: "tel:+923337333352" },
    { label: "Projects", display: "+92 333 444 9345", href: "tel:+923334449345" },
    { label: "Support", display: "+92 300 425 3263", href: "tel:+923004253263" },
  ],
  /** CONFIRM: the primary sales line is assumed to be WhatsApp-enabled. */
  whatsapp: {
    display: "+92 333 733 3352",
    href: "https://wa.me/923337333352",
  },
  emails: [
    { label: "General enquiries", address: "info@alanayat.com" },
    { label: "Alternate", address: "al_anayat@yahoo.com" },
  ],
  offices: [
    {
      name: "Head Office",
      city: "Okara",
      region: "Punjab",
      street: "Main G.T. Road, Chungi No. 6",
      address: "Main G.T. Road, Chungi No. 6, Okara, Punjab, Pakistan",
      /** The city's coordinates (for distances), not the office's exact position. */
      coordinates: { lat: 30.8138, lon: 73.4534 },
      mapUrl:
        "https://www.google.com/maps/search/?api=1&query=Main+G.T.+Road+Chungi+No.+6+Okara+Pakistan",
    },
    {
      name: "Karachi Office",
      city: "Karachi",
      region: "Sindh",
      street: "A/10 Muslim Surti Society, near CP 2, Malir Cantt",
      address: "A/10 Muslim Surti Society, near CP 2, Malir Cantt, Karachi, Pakistan",
      coordinates: { lat: 24.8607, lon: 67.0011 },
      mapUrl:
        "https://www.google.com/maps/search/?api=1&query=Muslim+Surti+Society+Malir+Cantt+Karachi",
    },
  ],
} as const;

export type Site = typeof site;

/** Years in operation, computed from a fixed reference year so the value is stable at build time. */
export function yearsInOperation(referenceYear: number): number {
  return referenceYear - site.foundingYear;
}
