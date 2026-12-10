import { ArrowLeft, MessageCircle } from "lucide-react";

import { StatusScreen } from "@/components/status/status-screen";
import { ButtonLink } from "@/components/ui/primitives";
import { routes } from "@/content/routes";
import { productFamilies, products } from "@/content/products";
import { site } from "@/content/site";

const WHATSAPP = `${site.whatsapp.href}?text=${encodeURIComponent(
  "Hello Al-Anayat, I'm looking for a product I couldn't find on your website.",
)}`;

export default function ProductNotFound() {
  return (
    <StatusScreen
      id="product-not-found"
      eyebrow="Product not found"
      title="That product"
      highlight="isn't in our catalogue."
      lead="It may have been renamed or moved. Browse the range by family, or describe what you need and our engineers will point you to it."
      actions={
        <>
          <ButtonLink href={routes.products} size="lg">
            <ArrowLeft aria-hidden className="size-4" />
            Browse all {products.length} products
          </ButtonLink>
          <ButtonLink href={WHATSAPP} variant="outlineDark" size="lg">
            <MessageCircle aria-hidden className="size-4 text-whatsapp-400" />
            Ask on WhatsApp
          </ButtonLink>
        </>
      }
      links={productFamilies.map((family) => ({
        label: family.name,
        description: family.summary,
        href: routes.productFamily(family.slug),
      }))}
      linksLabel="Product families"
      drawing="missing"
      sheet={{ number: "AA-404", title: "Product page", status: "Missing" }}
    />
  );
}
