import { routes } from "@/content/navigation";
import { getProduct, type ProductSlug } from "@/content/products";
import { systems } from "@/content/systems";

import { SystemFilm, type FilmAct, type FilmProduct } from "./system-film";

function toFilmProduct(slug: ProductSlug): FilmProduct {
  const product = getProduct(slug);
  return {
    slug,
    name: product.name,
    href: routes.product(slug),
    image: product.image,
    boxed: product.imageTreatment === "boxed",
  };
}

/** Server half of "How it fits together": shapes plain, serialisable data for the film. */
export function SystemMap() {
  const acts: FilmAct[] = systems.map(({ stages, ...system }) => ({
    ...system,
    stages: stages.map(({ products, ...stage }) => ({ ...stage, products: products.map(toFilmProduct) })),
  }));
  return <SystemFilm acts={acts} />;
}
