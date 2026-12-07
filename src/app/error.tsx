"use client";

import { ErrorScreen } from "@/components/status/error-screen";

/** Any page without a boundary of its own (and errors a section's boundary passes up). */
export default function RootError({ error, retry }: { error: unknown; retry: () => void }) {
  return <ErrorScreen error={error} retry={retry} />;
}
