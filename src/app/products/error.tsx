"use client";

import { ErrorScreen } from "@/components/status/error-screen";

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
