import { LinkArrow } from "@/components/ui/link-arrow";
import { ButtonLink, Container, SectionHeading } from "@/components/ui/primitives";
import { site } from "@/content/site";
import { cn } from "@/lib/cn";
import { twoDigits } from "@/lib/format";

type Office = (typeof site.offices)[number];

function distance(a: Office["coordinates"], b: Office["coordinates"]) {
  const rad = (degrees: number) => (degrees * Math.PI) / 180;
  const h =
    Math.sin(rad(b.lat - a.lat) / 2) ** 2 +
    Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(rad(b.lon - a.lon) / 2) ** 2;
  return Math.round((2 * 6371 * Math.asin(Math.sqrt(h))) / 10) * 10;
}

const coordinates = ({ lat, lon }: Office["coordinates"]) =>
  `${Math.abs(lat).toFixed(2)}° ${lat < 0 ? "S" : "N"}, ${Math.abs(lon).toFixed(2)}° ${lon < 0 ? "W" : "E"}`;

export function Offices() {
  const [head, branch] = site.offices;
  const km = `≈ ${distance(head.coordinates, branch.coordinates)} km`;

  return (
    <section
      aria-labelledby="offices-title"
      className="bg-white py-20 sm:py-24 lg:py-28 pointer-coarse:content-auto"
    >
      <Container>
        <SectionHeading id="offices-title" eyebrow="Offices" title="Where to find us." />

        <div className="reveal relative mt-12 overflow-hidden rounded-4xl border border-line bg-canvas p-6 sm:p-10 lg:mt-16 lg:p-14">
          <div
            aria-hidden
            className="absolute inset-0 bg-grid-light mask-[radial-gradient(ellipse_60%_80%_at_50%_45%,black,transparent)]"
          />
          <div className="relative grid grid-cols-1 md:grid-cols-2 md:gap-x-10 lg:grid-cols-[auto_minmax(8rem,1fr)_auto] lg:grid-rows-[auto_auto_auto] lg:gap-y-5">
            <OfficeCard office={head} index={0} />

            <div className="relative mb-10 hidden items-center md:col-span-2 md:row-start-1 md:flex lg:col-span-1 lg:col-start-2 lg:row-start-2 lg:mb-0">
              <span aria-hidden className="office-node" />
              <span aria-hidden className="office-flow h-0.5 flex-1" />
              <span aria-hidden className="office-node" />
              <span className="absolute top-1/2 left-1/2 -translate-1/2 rounded-full border border-line bg-white px-3.5 py-1.5 font-mono text-[0.68rem] tracking-[0.12em] whitespace-nowrap text-ink-900 shadow-[0_8px_20px_-12px_rgb(5_10_18/0.35)]">
                {km}
              </span>
            </div>
            <div className="flex items-center gap-5 py-8 md:hidden">
              <span aria-hidden className="office-flow-down ml-1.75 h-20 w-0.5" />
              <span className="font-mono text-[0.68rem] tracking-[0.12em] text-steel-600">
                {km}
              </span>
            </div>

            <OfficeCard office={branch} index={1} end />
          </div>
        </div>
      </Container>
    </section>
  );
}

function OfficeCard({
  office,
  index,
  end = false,
}: {
  office: Office;
  index: number;
  end?: boolean;
}) {
  return (
    <article
      className={cn(
        "flex flex-col md:row-start-2 lg:row-span-3 lg:row-start-1 lg:grid lg:grid-rows-subgrid",
        end
          ? "md:items-end md:text-right lg:col-start-3 lg:items-stretch lg:justify-items-end"
          : "lg:col-start-1",
      )}
    >
      <p className="flex items-center gap-3 font-mono text-[0.66rem] tracking-[0.16em] text-steel-600 uppercase lg:self-end">
        <span aria-hidden className="office-node md:hidden" />
        <span>
          <span className="text-brand-700">{twoDigits(index + 1)}</span>
          <span className="ml-2.5">{office.name}</span>
        </span>
      </p>
      <h3 className="mt-4 font-display text-[clamp(2.75rem,1.4rem+3.6vw,5rem)] leading-none font-semibold tracking-[-0.045em] text-ink-950 font-stretch-112% lg:mt-0">
        {office.city}
      </h3>
      <div
        className={cn(
          "mt-5 flex flex-col items-start md:flex-1 lg:mt-0 lg:h-full",
          end && "md:items-end",
        )}
      >
        <p className="text-steel-600">{office.region}, Pakistan</p>
        <address className="mt-4 max-w-64 leading-relaxed text-balance text-ink-900 not-italic">
          {office.street}
        </address>
        <p className="mt-3 font-mono text-[0.7rem] tracking-[0.08em] text-steel-600">
          {coordinates(office.coordinates)}
        </p>
        <div className="pt-7 md:mt-auto">
          <ButtonLink href={office.mapUrl} variant="outlineLight">
            Get directions
            <LinkArrow direction="out" />
          </ButtonLink>
        </div>
      </div>
    </article>
  );
}
