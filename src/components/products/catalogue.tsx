import { catalogue } from "@/content/catalogue";
import { industries } from "@/content/industries";
import { site } from "@/content/site";

import { toCardData } from "./card-data";
import { CatalogueBrowser, type CatalogueFamily, type CatalogueProduct } from "./catalogue-browser";

/** Server half of the catalogue: shapes plain, serialisable data for the interactive browser. */
export function Catalogue() {
  const families: CatalogueFamily[] = catalogue.map(({ family: { slug, name, shortName, summary } }) => ({
    slug,
    name,
    shortName,
    summary,
  }));

  const items: CatalogueProduct[] = catalogue.flatMap((chapter) =>
    chapter.entries.map((entry) => ({
      ...toCardData(entry),
      family: entry.product.family,
      industries: entry.product.industries,
    })),
  );

  return (
    <section aria-label="Product catalogue" className="bg-canvas pb-16 sm:pb-20 lg:pb-24">
      <CatalogueBrowser
        families={families}
        products={items}
        applications={industries.map(({ slug, shortName }) => ({ slug, label: shortName }))}
        help={{ label: site.phones[0].display, href: site.phones[0].href }}
      />
    </section>
  );
}
