"use client";

import { ErrorScreen } from "@/components/status/error-screen";

export default function ContactError({ error, retry }: { error: unknown; retry: () => void }) {
  return <ErrorScreen error={error} retry={retry} subject="The contact page" />;
}
