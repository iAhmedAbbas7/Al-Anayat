import Image, { type StaticImageData } from "next/image";

import { opticalSize, type LogoSlot } from "@/lib/optical-size";

export function ClientLogo({
  logo,
  name,
  slot,
  decorative = false,
  className = "h-auto max-h-full w-auto max-w-full object-contain",
}: {
  logo: StaticImageData;
  name: string;
  slot: LogoSlot;
  decorative?: boolean;
  className?: string;
}) {
  const { width, height } = opticalSize(logo, slot);
  return (
    <Image
      src={logo}
      alt={decorative ? "" : name}
      width={width}
      height={height}
      sizes={`${width}px`}
      className={className}
    />
  );
}
