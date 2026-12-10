import type { ReactNode } from "react";

import { JsonLd, type JsonLdNode } from "@/components/seo/json-ld";
import { ViewportObserver } from "@/components/ui/viewport-observer";

export function PageShell({ graph, children }: { graph: JsonLdNode; children: ReactNode }) {
  return (
    <>
      <JsonLd data={graph} />
      {children}
      <ViewportObserver />
    </>
  );
}
