import { routes } from "@/content/routes";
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

export function SystemMap() {
  const acts: FilmAct[] = systems.map(({ stages, ...system }) => ({
    ...system,
    stages: stages.map(({ products, ...stage }) => ({
      ...stage,
      products: products.map(toFilmProduct),
    })),
  }));
  return <SystemFilm acts={acts} />;
}
