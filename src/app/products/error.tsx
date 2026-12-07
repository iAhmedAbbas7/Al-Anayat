"use client";

import { ErrorScreen } from "@/components/status/error-screen";

/** The catalogue and every product page. Content modules stay out: this ships with each of them. */
export default function ProductsError({ error, retry }: { error: unknown; retry: () => void }) {
  return (
    <ErrorScreen
      error={error}
      retry={retry}
      subject="The catalogue"
      back={{ label: "Browse all products", href: "/products" }}
    />
  );
}
