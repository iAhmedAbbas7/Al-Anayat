import { routes } from "@/content/routes";
import { site } from "@/content/site";
import { absoluteUrl } from "@/lib/metadata";

type JsonLdValue = string | number | boolean | null | readonly JsonLdValue[] | JsonLdNode;

export interface JsonLdNode {
  readonly [key: string]: JsonLdValue;
}

interface Crumb {
  readonly name: string;
  readonly path: string;
}

interface PageSummary {
  readonly title: string;
  readonly description: string;
}

type PageType = "WebPage" | "CollectionPage" | "AboutPage" | "ContactPage" | "ItemPage";

const organizationId = `${site.url}/#organization`;
const websiteId = `${site.url}/#website`;

export const organization = { "@id": organizationId } as const;

export function JsonLd({ data }: { data: JsonLdNode }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}

export function itemList(items: readonly Crumb[]): JsonLdNode {
  return {
    "@type": "ItemList",
    numberOfItems: items.length,
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      url: absoluteUrl(item.path),
    })),
  };
}

export function webPageGraph(
  type: PageType,
  { title, description }: PageSummary,
  trail: readonly Crumb[],
  details: JsonLdNode = {},
): JsonLdNode {
  const path = trail.at(-1)?.path ?? routes.home;
  const id = `${site.url}${path}`;
  const crumbs = [{ name: "Home", path: routes.home }, ...trail];
  const page: JsonLdNode = {
    "@type": type,
    "@id": `${id}#webpage`,
    url: absoluteUrl(path),
    name: title,
    description,
    inLanguage: "en",
    isPartOf: { "@id": websiteId },
    ...(trail.length > 0 ? { breadcrumb: { "@id": `${id}#breadcrumb` } } : {}),
    ...details,
  };
  const breadcrumb: JsonLdNode = {
    "@type": "BreadcrumbList",
    "@id": `${id}#breadcrumb`,
    itemListElement: crumbs.map((crumb, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: crumb.name,
      item: absoluteUrl(crumb.path),
    })),
  };
  return {
    "@context": "https://schema.org",
    "@graph": trail.length > 0 ? [page, breadcrumb] : [page],
  };
}

export function OrganizationJsonLd() {
  const [headOffice, ...branches] = site.offices;
  return (
    <JsonLd
      data={{
        "@context": "https://schema.org",
        "@graph": [
          {
            "@type": "Organization",
            "@id": organizationId,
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
              streetAddress: headOffice.street,
              addressLocality: headOffice.city,
              addressRegion: headOffice.region,
              addressCountry: "PK",
            },
            location: branches.map((office) => ({
              "@type": "Place",
              name: `${site.shortName} ${office.name}`,
              address: {
                "@type": "PostalAddress",
                streetAddress: office.street,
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
            "@id": websiteId,
            url: site.url,
            name: site.name,
            publisher: organization,
            inLanguage: "en",
          },
        ],
      }}
    />
  );
}
