import { Container, SectionHeading } from "@/components/ui/primitives";
import { site } from "@/content/site";
import { encodeQr, inFinder, qrPath, qrVersion } from "@/lib/qr";

import { Switchboard, type DirectLine } from "./switchboard";

/** What each line is for, by its label on the client's site. */
const PURPOSE: Readonly<Record<string, string>> = {
  Sales: "New systems and quotations",
  Projects: "Projects under way",
  Support: "After-sales service",
};

const email = site.emails[0].address;
const whatsappNumber = site.whatsapp.href.split("/").at(-1);

const LINES: readonly (DirectLine & { scanData: string })[] = [
  ...site.phones.map((phone) => {
    // The line that also takes WhatsApp is offered as a chat; the others as a call.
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

/** Every line's code, at one shared version so they share one size and swap in place. */
const VERSION = Math.max(...LINES.map((line) => qrVersion(line.scanData)));
const CODES = LINES.map((line) => encodeQr(line.scanData, VERSION));
const QR = {
  size: CODES[0].size,
  // The finders are drawn once, apart; each layer is the rest of one code.
  layers: CODES.map((code) => qrPath(code, (x, y) => !inFinder(code.size, x, y))),
};

/**
 * The direct lines, after the hero: every number large enough to read across a room, to call, copy
 * or (Sales) message. On a wide screen the line in hand runs into a panel showing its QR code, so a
 * visitor at a computer can scan it and reach us from their phone.
 */
export function DirectLines() {
  return (
    <section
      id="direct-lines"
      aria-labelledby="direct-lines-title"
      className="bg-canvas py-20 sm:py-24 lg:py-28"
    >
      <Container>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end lg:gap-10">
          <SectionHeading
            id="direct-lines-title"
            eyebrow="Direct lines"
            title="Straight through to the right desk."
            className="lg:col-span-7"
          />
          <p className="reveal max-w-xl type-lead text-pretty text-steel-700 lg:col-span-5 lg:pb-1.5">
            Three direct lines and an inbox: call the desk you need, or message Sales on WhatsApp.
            <span className="max-lg:hidden">
              {" "}
              At a computer, scan a line&rsquo;s code to reach it from your phone.
            </span>
          </p>
        </div>

        <Switchboard lines={LINES} qr={QR} />
      </Container>
    </section>
  );
}
