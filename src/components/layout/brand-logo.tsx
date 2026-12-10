import Image, { type ImageProps } from "next/image";

import logo from "@/assets/images/brand/logo.webp";
import { site } from "@/content/site";

export function BrandLogo({
  className = "h-8 w-auto sm:h-9 lg:h-10",
  loading,
  decorative = false,
}: Pick<ImageProps, "className" | "loading"> & { decorative?: boolean }) {
  return (
    <Image
      src={logo}
      alt={decorative ? "" : site.name}
      sizes="16rem"
      loading={loading}
      className={className}
    />
  );
}
