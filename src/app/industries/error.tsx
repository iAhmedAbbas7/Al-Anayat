"use client";

import { ErrorScreen } from "@/components/status/error-screen";

/** The industries overview and every industry page. Content modules stay out: this ships with each. */
export default function IndustriesError({ error, retry }: { error: unknown; retry: () => void }) {
  return (
    <ErrorScreen
      error={error}
      retry={retry}
      subject="This industry page"
      back={{ label: "See all industries", href: "/industries" }}
    />
  );
}
