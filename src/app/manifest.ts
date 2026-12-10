import type { MetadataRoute } from "next";

import { routes } from "@/content/routes";
import { site } from "@/content/site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: site.name,
    short_name: site.shortName,
    description: site.description,
    start_url: routes.home,
    scope: routes.home,
    display: "standalone",
    background_color: "#050a12",
    theme_color: "#050a12",
    categories: ["business"],
    icons: [
      { src: "/icon.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/apple-icon.png", sizes: "180x180", type: "image/png", purpose: "any" },
    ],
  };
}
