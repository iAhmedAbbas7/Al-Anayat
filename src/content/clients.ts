import acme from "@/assets/images/clients/acme.webp";
import adamjee from "@/assets/images/clients/adamjee.webp";
import alRahim from "@/assets/images/clients/al-rahim.webp";
import alRazzaq from "@/assets/images/clients/al-razzaq.webp";
import alkaram from "@/assets/images/clients/alkaram.webp";
import anjum from "@/assets/images/clients/anjum.webp";
import artisticDenim from "@/assets/images/clients/artistic-denim.webp";
import artisticMilliners from "@/assets/images/clients/artistic-milliners.webp";
import feroze1888 from "@/assets/images/clients/feroze-1888.webp";
import gulAhmed from "@/assets/images/clients/gul-ahmed.webp";
import hajra from "@/assets/images/clients/hajra.webp";
import hantex from "@/assets/images/clients/hantex.webp";
import internationalTextile from "@/assets/images/clients/international-textile.webp";
import marffani from "@/assets/images/clients/marffani.webp";
import mekotex from "@/assets/images/clients/mekotex.webp";
import mirtex from "@/assets/images/clients/mirtex.webp";
import newZeenat from "@/assets/images/clients/new-zeenat.webp";
import orientTextile from "@/assets/images/clients/orient-textile.webp";
import premium from "@/assets/images/clients/premium.webp";
import redco from "@/assets/images/clients/redco.webp";
import sadiqTowel from "@/assets/images/clients/sadiq-towel.webp";
import sayaWeaving from "@/assets/images/clients/saya-weaving.webp";
import texWorld from "@/assets/images/clients/tex-world.webp";
import tulipTowel from "@/assets/images/clients/tulip-towel.webp";
import unionFabrics from "@/assets/images/clients/union-fabrics.webp";
import unitedTowel from "@/assets/images/clients/united-towel.webp";
import wintex from "@/assets/images/clients/wintex.webp";
import zahraTextile from "@/assets/images/clients/zahra-textile.webp";
import zamanTextile from "@/assets/images/clients/zaman-textile.webp";

import type { Client } from "./types";

/**
 * Client logos published on the client's "Typical Case" page. Logos are shown as supplied; several are
 * JPEGs with white backgrounds, so they must always sit on light tiles.
 * Names marked CONFIRM were inferred from the logo artwork and should be verified with the client.
 */
export const clients = [
  { slug: "gul-ahmed", name: "Gul Ahmed", logo: gulAhmed },
  { slug: "alkaram", name: "Alkaram Textile", logo: alkaram },
  { slug: "zaman-textile", name: "Zaman Textile Mills", logo: zamanTextile },
  { slug: "orient-textile", name: "Orient Textile Mills", logo: orientTextile },
  { slug: "mekotex", name: "Mekotex", logo: mekotex },
  { slug: "adamjee", name: "Adamjee Textile Mills", logo: adamjee },
  { slug: "feroze-1888", name: "Feroze1888 Mills", logo: feroze1888 },
  { slug: "artistic-denim", name: "Artistic Denim Mills", logo: artisticDenim },
  { slug: "al-rahim", name: "Al-Rahim Textile Industries", logo: alRahim },
  { slug: "al-razzaq", name: "Al-Razzak Textile Industries", logo: alRazzaq },
  { slug: "anjum", name: "Anjum Textile Mills", logo: anjum },
  { slug: "mirtex", name: "Mirtex International", logo: mirtex },
  { slug: "hantex", name: "Hantex Denim Mill", logo: hantex },
  { slug: "international-textile", name: "International Textile Ltd", logo: internationalTextile },
  { slug: "marffani", name: "Marffani Denim Mills", logo: marffani },
  { slug: "saya-weaving", name: "Saya Weaving Mills", logo: sayaWeaving },
  { slug: "redco", name: "Redco Textiles", logo: redco },
  { slug: "sadiq-towel", name: "Sadiq Towel", logo: sadiqTowel },
  { slug: "tex-world", name: "Tex World Bath Fashion", logo: texWorld },
  { slug: "union-fabrics", name: "Union Fabrics", logo: unionFabrics },
  { slug: "united-towel", name: "United Towel Exporters", logo: unitedTowel },
  { slug: "tulip-towel", name: "Tulip Towel Industry", logo: tulipTowel },
  { slug: "wintex", name: "Wintex", logo: wintex },
  { slug: "zahra-textile", name: "Zahra Textile", logo: zahraTextile },
  { slug: "new-zeenat", name: "New Zeenat Textile Mills", logo: newZeenat },
  { slug: "acme", name: "Acme", logo: acme },
  /** CONFIRM name. */
  { slug: "artistic-milliners", name: "Artistic Milliners", logo: artisticMilliners },
  /** CONFIRM name. */
  { slug: "premium", name: "Premium Textile", logo: premium },
  /** CONFIRM name. */
  { slug: "hajra", name: "Hajra Textile", logo: hajra },
] as const satisfies readonly Client[];

export type ClientSlug = (typeof clients)[number]["slug"];

const clientIndex = new Map<string, Client>(clients.map((client) => [client.slug, client]));

export function getClient(slug: ClientSlug): Client {
  const client = clientIndex.get(slug);
  if (!client) throw new Error(`Unknown client slug: ${slug}`);
  return client;
}
