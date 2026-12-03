import { site } from "@/content/site";

type JsonLdValue = string | number | boolean | null | JsonLdValue[] | { [key: string]: JsonLdValue };

/** Serialises structured data safely: `<` is escaped so the payload can never close the script tag. */
export function JsonLd({ data }: { data: Record<string, JsonLdValue> }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\u003c") }}
    />
  );
}

/** Organization + WebSite graph describing Al-Anayat for search engines and AI crawlers. */
export function OrganizationJsonLd() {
  const [headOffice, ...branches] = site.offices;
  return (
    <JsonLd
      data={{
        "@context": "https://schema.org",
        "@graph": [
          {
            "@type": "Organization",
            "@id": `${site.url}/#organization`,
            name: site.name,
            legalName: site.legalName,
            alternateName: [site.shortName, site.groupName],
            slogan: site.tagline,
            url: site.url,
            logo: `${site.url}/icon.png`,
            description: site.description,
            foundingDate: String(site.foundingYear),
            email: site.emails[0].address,
            telephone: site.phones[0].href.replace("tel:", ""),
            address: {
              "@type": "PostalAddress",
              streetAddress: "Main G.T. Road, Chungi No. 6",
              addressLocality: headOffice.city,
              addressRegion: headOffice.region,
              addressCountry: "PK",
            },
            location: branches.map((office) => ({
              "@type": "Place",
              name: `${site.shortName} ${office.name}`,
              address: {
                "@type": "PostalAddress",
                streetAddress: "A/10 Muslim Surti Society, near CP 2, Malir Cantt",
                addressLocality: office.city,
                addressRegion: office.region,
                addressCountry: "PK",
              },
            })),
            contactPoint: site.phones.map((phone) => ({
              "@type": "ContactPoint",
              telephone: phone.href.replace("tel:", ""),
              contactType: phone.label === "Sales" ? "sales" : "customer support",
              areaServed: "PK",
              availableLanguage: ["en", "ur"],
            })),
            knowsAbout: [
              "Air humidification plants",
              "Industrial air washers",
              "Textile waste collection systems",
              "Industrial fans",
              "HVAC automation",
            ],
          },
          {
            "@type": "WebSite",
            "@id": `${site.url}/#website`,
            url: site.url,
            name: site.name,
            publisher: { "@id": `${site.url}/#organization` },
            inLanguage: "en",
          },
        ],
      }}
    />
  );
}
