"use client";

import { ErrorScreen } from "@/components/status/error-screen";

/** The contact page: if the form fails, every direct line is still on the screen. */
export default function ContactError({ error, retry }: { error: unknown; retry: () => void }) {
  return <ErrorScreen error={error} retry={retry} subject="The contact page" />;
}
