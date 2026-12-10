import { Container, SectionIntro } from "@/components/ui/primitives";
import { site } from "@/content/site";
import { encodeQr, inFinder, qrPath, qrVersion } from "@/lib/qr";

import { Switchboard, type DirectLine } from "./switchboard";

const PURPOSE: Readonly<Record<string, string>> = {
  Sales: "New systems and quotations",
  Projects: "Projects under way",
  Support: "After-sales service",
};

const email = site.emails[0].address;
const whatsappNumber = site.whatsapp.href.split("/").at(-1);

const LINES: readonly (DirectLine & { scanData: string })[] = [
  ...site.phones.map((phone) => {
    const chat = phone.href.endsWith(whatsappNumber ?? "");
    return {
      label: phone.label,
      purpose: PURPOSE[phone.label] ?? "",
      display: phone.display,
      href: phone.href,
      copy: phone.display,
      whatsapp: chat
        ? `${site.whatsapp.href}?text=${encodeURIComponent(`Hello ${site.shortName}, I'd like to talk to your sales team.`)}`
        : undefined,
      scanData: chat ? site.whatsapp.href : phone.href,
      scan: chat
        ? { opens: "WhatsApp", caption: `to message ${phone.label} on WhatsApp` }
        : { opens: "Phone", caption: `to call ${phone.label}` },
    };
  }),
  {
    label: "Email",
    purpose: "General enquiries and documents",
    display: email,
    href: `mailto:${email}`,
    copy: email,
    scanData: `mailto:${email}`,
    scan: { opens: "Email", caption: "to write to us" },
  },
];

const VERSION = Math.max(...LINES.map((line) => qrVersion(line.scanData)));
const CODES = LINES.map((line) => encodeQr(line.scanData, VERSION));
const QR = {
  size: CODES[0].size,
  layers: CODES.map((code) => qrPath(code, (x, y) => !inFinder(code.size, x, y))),
};

export function DirectLines() {
  return (
    <section
      id="direct-lines"
      aria-labelledby="direct-lines-title"
      className="bg-canvas py-20 sm:py-24 lg:py-28 pointer-coarse:content-auto"
    >
      <Container>
        <SectionIntro
          id="direct-lines-title"
          eyebrow="Direct lines"
          title="Straight through to the right desk."
          delay={0}
        >
          Three direct lines and an inbox: call the desk you need, or message Sales on WhatsApp.
          <span className="max-lg:hidden">
            {" "}
            At a computer, scan a line&rsquo;s code to reach it from your phone.
          </span>
        </SectionIntro>

        <Switchboard lines={LINES} qr={QR} />
      </Container>
    </section>
  );
}
