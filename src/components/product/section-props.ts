import type { CatalogueEntry } from "@/content/catalogue";
import type { Placement } from "@/content/systems";

export interface ProductSectionProps<P extends Placement | undefined = Placement | undefined> {
  entry: CatalogueEntry;
  placement: P;
}
