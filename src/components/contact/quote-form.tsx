"use client";

import {
  Check,
  ChevronDown,
  CircleAlert,
  Mail,
  MessageCircle,
  PenLine,
  ShieldCheck,
} from "lucide-react";
import { useSearchParams } from "next/navigation";
import {
  useId,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
  type ReactNode,
  type Ref,
} from "react";
import { flushSync } from "react-dom";

import { buttonClass } from "@/components/ui/primitives";
import {
  completeSystems,
  enquiryNeeds,
  plantTypes,
  type EnquiryNeed,
  type PlantType,
} from "@/content/enquiry";
import { site } from "@/content/site";
import { cn } from "@/lib/cn";

import {
  blankEnquiry,
  contactFields,
  EMAIL,
  fieldClass,
  handOffHref,
  needOf,
  plantOf,
  validate,
  type Channel,
  type Enquiry,
  type EquipmentGroup,
  type HandOff,
} from "./enquiry-model";
import { EquipmentCombobox } from "./equipment-combobox";

const pad = (value: number) => String(value).padStart(2, "0");

/** Enter in an optional field mustn't send the enquiry before it's finished. */
const holdEnter = (event: KeyboardEvent<HTMLInputElement>) => {
  if (event.key === "Enter") event.preventDefault();
};

/**
 * The quote request: one card, four numbered parts (what's needed, the plant, the equipment, where
 * to reply), each a question beside its answer, then the send bar. There is no server behind it:
 * on send, the enquiry opens ready to go in WhatsApp or the visitor's email app, addressed to
 * Al-Anayat, and nothing leaves until they press send there.
 */
export function QuoteForm({
  groups,
  prefill,
}: {
  groups: readonly EquipmentGroup[];
  prefill?: Partial<Enquiry>;
}) {
  const id = useId();
  const [enquiry, setEnquiry] = useState<Enquiry>(() => ({ ...blankEnquiry, ...prefill }));
  /** Errors show once a send has been tried, then update as the visitor types. */
  const [checked, setChecked] = useState(false);
  const [handOff, setHandOff] = useState<HandOff | null>(null);

  const card = useRef<HTMLDivElement>(null);
  const confirmation = useRef<HTMLHeadingElement>(null);

  const options = new Map(
    groups.flatMap((group) => group.options.map((option) => [option.value, option] as const)),
  );
  const problems = validate(enquiry);
  const errors = checked ? problems : {};
  const need = needOf(enquiry);
  const plant = plantOf(enquiry);

  const update = (patch: Partial<Enquiry>) => setEnquiry((current) => ({ ...current, ...patch }));

  /** Keeps the card's top in view when it changes height (the form and its confirmation). */
  const reveal = () => {
    if ((card.current?.getBoundingClientRect().top ?? 0) < 72) {
      card.current?.scrollIntoView({ block: "start" });
    }
  };

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const invalid = contactFields.find((field) => problems[field]);
    if (invalid) {
      flushSync(() => setChecked(true));
      document.getElementById(`${id}-${invalid}`)?.focus();
      return;
    }
    const { submitter } = event.nativeEvent as SubmitEvent;
    const channel: Channel =
      submitter instanceof HTMLButtonElement && submitter.value === "email" ? "email" : "whatsapp";
    const href = handOffHref(channel, enquiry, options);
    if (channel === "email") window.location.assign(href);
    else window.open(href, "_blank", "noopener,noreferrer");
    flushSync(() => setHandOff({ channel, href, at: new Date() }));
    confirmation.current?.focus({ preventScroll: true });
    reveal();
  };

  /** Back to the form, every answer kept; the chosen need takes focus. */
  const edit = () => {
    flushSync(() => setHandOff(null));
    document.getElementById(`${id}-need-${enquiry.need}`)?.focus({ preventScroll: true });
    reveal();
  };

  return (
    <div
      ref={card}
      className="relative scroll-mt-28 rounded-[2rem] border border-white/10 bg-[linear-gradient(180deg,rgb(13_26_41/0.8),rgb(8_17_28/0.92))] shadow-[0_40px_120px_-60px_rgb(0_0_0/0.9)]"
    >
      {/* A line of light along the top edge. */}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-x-10 -top-px h-px bg-[linear-gradient(90deg,transparent,rgb(63_176_226/0.75),transparent)]"
      />

      {handOff ? (
        <Confirmation ref={confirmation} handOff={handOff} onEdit={edit} />
      ) : (
        <form noValidate onSubmit={onSubmit} aria-label="Quote request">
          <Row index={1} titleId={`${id}-need-title`} title="What do you need?">
            <NeedSwitch
              id={`${id}-need`}
              labelledBy={`${id}-need-title`}
              value={enquiry.need}
              onChange={(value) => update({ need: value })}
            />
          </Row>

          <Row
            index={2}
            titleId={`${id}-plant-title`}
            title="Your plant"
            hintId={`${id}-plant-hint`}
            hint="Optional, but it helps our engineers come prepared."
          >
            <div
              role="group"
              aria-labelledby={`${id}-plant-title`}
              aria-describedby={`${id}-plant-hint`}
              className="grid grid-cols-1 gap-x-4 gap-y-5 sm:grid-cols-2"
            >
              <Field id={`${id}-plant`} label="Type of plant">
                <div className="relative">
                  <select
                    id={`${id}-plant`}
                    value={enquiry.plant ?? ""}
                    onChange={(event) =>
                      update({ plant: (event.target.value || null) as PlantType | null })
                    }
                    className={cn(
                      fieldClass,
                      // Flex centres the chosen type, as the browser's own select does.
                      "plant-select flex h-12 cursor-pointer items-center pr-11",
                      !enquiry.plant && "text-steel-500",
                    )}
                  >
                    {/* The prompt, not a choice: it stays out of the list. */}
                    <option value="" disabled hidden>
                      Select a type
                    </option>
                    {plantTypes.map((type) => (
                      <option key={type.value} value={type.value}>
                        {type.label}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    aria-hidden
                    className="pointer-events-none absolute top-1/2 right-4 size-4 -translate-y-1/2 text-steel-400"
                  />
                </div>
              </Field>
              <Field id={`${id}-city`} label="City">
                <input
                  id={`${id}-city`}
                  type="text"
                  autoComplete="address-level2"
                  value={enquiry.city}
                  onChange={(event) => update({ city: event.target.value })}
                  onKeyDown={holdEnter}
                  className={cn(fieldClass, "h-12")}
                />
              </Field>
              <Field id={`${id}-size`} label="Size" className="sm:col-span-2">
                <input
                  id={`${id}-size`}
                  type="text"
                  value={enquiry.size}
                  onChange={(event) => update({ size: event.target.value })}
                  onKeyDown={holdEnter}
                  placeholder={plant?.size ?? "Hall area, or machines"}
                  className={cn(fieldClass, "h-12")}
                />
              </Field>
            </div>
          </Row>

          <Row
            index={3}
            titleId={`${id}-equipment-title`}
            title={need.equipment}
            hintId={`${id}-equipment-hint`}
            hint="Optional. Choose any number, or leave it to our engineers."
          >
            <EquipmentCombobox
              id={`${id}-equipment`}
              labelledBy={`${id}-equipment-title`}
              describedBy={`${id}-equipment-hint`}
              groups={groups}
              selected={enquiry.equipment}
              onChange={(equipment) => update({ equipment })}
            />
          </Row>

          <Row
            index={4}
            titleId={`${id}-details-title`}
            title="Where should we reply?"
            hintId={`${id}-details-hint`}
            hint="Your name, company and a phone number are all we need."
          >
            <div
              role="group"
              aria-labelledby={`${id}-details-title`}
              aria-describedby={`${id}-details-hint`}
              className="grid grid-cols-1 gap-x-4 gap-y-5 sm:grid-cols-2"
            >
              <Field id={`${id}-name`} label="Your name" error={errors.name}>
                <input
                  id={`${id}-name`}
                  type="text"
                  autoComplete="name"
                  required
                  value={enquiry.name}
                  onChange={(event) => update({ name: event.target.value })}
                  {...invalid(`${id}-name`, errors.name)}
                  className={cn(fieldClass, "h-12")}
                />
              </Field>
              <Field id={`${id}-company`} label="Company or mill" error={errors.company}>
                <input
                  id={`${id}-company`}
                  type="text"
                  autoComplete="organization"
                  required
                  value={enquiry.company}
                  onChange={(event) => update({ company: event.target.value })}
                  {...invalid(`${id}-company`, errors.company)}
                  className={cn(fieldClass, "h-12")}
                />
              </Field>
              <Field id={`${id}-phone`} label="Phone" note="Ideally WhatsApp" error={errors.phone}>
                <input
                  id={`${id}-phone`}
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  required
                  placeholder="+92"
                  value={enquiry.phone}
                  onChange={(event) => update({ phone: event.target.value })}
                  {...invalid(`${id}-phone`, errors.phone)}
                  className={cn(fieldClass, "h-12")}
                />
              </Field>
              <Field id={`${id}-email`} label="Email" note="Optional" error={errors.email}>
                <input
                  id={`${id}-email`}
                  type="email"
                  autoComplete="email"
                  value={enquiry.email}
                  onChange={(event) => update({ email: event.target.value })}
                  {...invalid(`${id}-email`, errors.email)}
                  className={cn(fieldClass, "h-12")}
                />
              </Field>
              <Field
                id={`${id}-message`}
                label="Anything else"
                note="Optional"
                className="sm:col-span-2"
              >
                <textarea
                  id={`${id}-message`}
                  rows={3}
                  value={enquiry.message}
                  onChange={(event) => update({ message: event.target.value })}
                  placeholder="Halls, machinery, and the conditions you need to hold"
                  className={cn(fieldClass, "min-h-28 resize-y py-3 leading-relaxed")}
                />
              </Field>
            </div>
          </Row>

          <div className="flex flex-col-reverse gap-5 border-t border-white/8 px-6 py-6 sm:px-10 lg:flex-row lg:items-center lg:justify-between lg:px-12 lg:py-7">
            <p className="flex items-start gap-2.5 text-sm leading-relaxed text-pretty text-steel-400 lg:max-w-sm">
              <ShieldCheck aria-hidden className="mt-0.5 size-4 shrink-0 text-brand-300" />
              Nothing is sent until you press send in WhatsApp or your email app.
            </p>
            <div className="flex flex-col gap-3 sm:flex-row">
              <button type="submit" value="whatsapp" className={buttonClass("whatsapp", "lg")}>
                <MessageCircle aria-hidden className="size-4" />
                Send on WhatsApp
              </button>
              <button type="submit" value="email" className={buttonClass("outlineDark", "lg")}>
                <Mail aria-hidden className="size-4" />
                Send by email
              </button>
            </div>
          </div>
        </form>
      )}
    </div>
  );
}

/**
 * The form with the answers the address carries: from a product page (`product`), an industry
 * page or a sector (`industry`: a plant, or a whole system) or the energy audit offer (`topic`).
 * Reading the address makes this part render in the browser; the page prerenders the blank form.
 */
export function PrefilledQuoteForm({ groups }: { groups: readonly EquipmentGroup[] }) {
  const params = useSearchParams();
  const topic = params.get("topic");
  const industry = params.get("industry");

  const offered = (value: string | null | undefined): value is string =>
    typeof value === "string" &&
    groups.some((group) => group.options.some((option) => option.value === value));
  const need: EnquiryNeed | null =
    topic === "energy-audit" ? "survey" : topic === "support" ? "support" : null;
  const plant = plantTypes.find((item) => item.value === industry)?.value ?? null;
  const equipment = [
    params.get("product"),
    completeSystems.find((system) => system.industry === industry)?.value,
  ].filter(offered);

  const prefill: Partial<Enquiry> = {
    ...(need ? { need } : {}),
    ...(plant ? { plant } : {}),
    ...(equipment.length ? { equipment } : {}),
  };

  // A new address means new answers: start afresh.
  return <QuoteForm key={params.toString()} groups={groups} prefill={prefill} />;
}

/** Marks a field invalid and points it at its message. */
const invalid = (id: string, error: string | undefined) =>
  error ? { "aria-invalid": true, "aria-describedby": `${id}-error` } : {};

/** One part of the form: its number, question and note beside (on a phone, above) the answer. */
function Row({
  index,
  titleId,
  title,
  hint,
  hintId,
  children,
}: {
  index: number;
  titleId: string;
  title: string;
  hint?: string;
  hintId?: string;
  children: ReactNode;
}) {
  return (
    <div className="grid grid-cols-1 gap-x-10 gap-y-6 border-t border-white/7 px-6 py-9 first:border-t-0 sm:px-10 sm:py-10 lg:grid-cols-12 lg:px-12 lg:py-11">
      <div className="lg:col-span-4">
        <p aria-hidden className="font-mono text-[0.68rem] tracking-[0.16em] text-brand-300">
          {pad(index)}
          <span className="text-steel-600"> / 04</span>
        </p>
        <h3
          id={titleId}
          className="mt-3 font-display text-[clamp(1.3rem,1.15rem+0.5vw,1.6rem)] leading-tight font-semibold tracking-[-0.02em] text-balance text-white [font-stretch:106%]"
        >
          {title}
        </h3>
        {hint ? (
          <p
            id={hintId}
            className="mt-2.5 max-w-xs text-sm leading-relaxed text-pretty text-steel-400"
          >
            {hint}
          </p>
        ) : null}
      </div>
      <div className="min-w-0 lg:col-span-8">{children}</div>
    </div>
  );
}

/**
 * What's needed, as a switch: from a small tablet up, three segments with a pill that slides to the
 * choice (its meaning under it); on a phone, three rows, each with its meaning.
 */
function NeedSwitch({
  id,
  labelledBy,
  value,
  onChange,
}: {
  id: string;
  labelledBy: string;
  value: EnquiryNeed;
  onChange: (value: EnquiryNeed) => void;
}) {
  const index = Math.max(
    0,
    enquiryNeeds.findIndex((item) => item.value === value),
  );
  return (
    <div>
      <div
        role="radiogroup"
        aria-labelledby={labelledBy}
        aria-describedby={`${id}-hint`}
        className="relative grid grid-cols-1 gap-1 rounded-[1.375rem] border border-white/10 bg-white/3 p-1 sm:grid-cols-3 sm:gap-0 sm:rounded-full"
      >
        <span
          aria-hidden
          style={{ transform: `translateX(${index * 100}%)` }}
          className="absolute inset-y-1 left-1 hidden w-[calc((100%-0.5rem)/3)] rounded-full bg-white/12 shadow-[inset_0_0_0_1px_rgb(255_255_255/0.14),0_10px_24px_-12px_rgb(0_0_0/0.8)] transition-transform duration-500 ease-out-expo motion-reduce:transition-none sm:block"
        />
        {enquiryNeeds.map((item) => (
          <label
            key={item.value}
            className="group/need relative flex cursor-pointer items-center gap-3 rounded-[1.125rem] px-4 py-3.5 text-steel-400 transition-colors duration-300 hover:text-white has-checked:bg-white/10 has-checked:text-white has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand-400 sm:h-12 sm:justify-center sm:rounded-full sm:px-3 sm:py-0 sm:has-checked:bg-transparent"
          >
            <input
              type="radio"
              id={`${id}-${item.value}`}
              name={id}
              value={item.value}
              checked={value === item.value}
              onChange={() => onChange(item.value)}
              className="sr-only"
            />
            <span className="min-w-0 flex-1 sm:flex-none">
              <span className="block text-[0.95rem] font-medium whitespace-nowrap">
                {item.short}
              </span>
              <span className="mt-0.5 block text-sm leading-snug text-pretty text-steel-500 group-has-checked/need:text-steel-300 sm:hidden">
                {item.hint}
              </span>
            </span>
            <Check
              aria-hidden
              strokeWidth={2.6}
              className="size-4 shrink-0 text-brand-300 opacity-0 transition-opacity duration-300 group-has-checked/need:opacity-100 sm:hidden"
            />
          </label>
        ))}
      </div>
      <p
        id={`${id}-hint`}
        key={value}
        className="mt-3.5 animate-rise-in text-sm text-pretty text-steel-400 motion-reduce:animate-none max-sm:sr-only"
      >
        {enquiryNeeds[index].hint}
      </p>
    </div>
  );
}

function Field({
  id,
  label,
  note,
  error,
  className,
  children,
}: {
  id: string;
  label: string;
  /** A word beside the label: "Optional", or how the answer is best given. */
  note?: string;
  error?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={className}>
      <div className="mb-2 flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-sm font-medium text-steel-200">
          {label}
        </label>
        {note ? (
          <span className="truncate font-mono text-[0.6rem] tracking-[0.14em] text-steel-500 uppercase">
            {note}
          </span>
        ) : null}
      </div>
      {children}
      {error ? (
        <p id={`${id}-error`} className="mt-2 flex items-start gap-1.5 text-sm text-red-300">
          <CircleAlert aria-hidden className="mt-0.75 size-3.5 shrink-0" />
          {error}
        </p>
      ) : null}
    </div>
  );
}

function Confirmation({
  ref,
  handOff,
  onEdit,
}: {
  ref: Ref<HTMLHeadingElement>;
  handOff: HandOff;
  onEdit: () => void;
}) {
  const whatsapp = handOff.channel === "whatsapp";
  return (
    <div className="flex animate-rise-in flex-col items-center px-6 py-14 text-center motion-reduce:animate-none sm:px-10 sm:py-16 lg:py-20">
      <span className="flex size-16 items-center justify-center rounded-full bg-brand-500 text-white shadow-[0_0_0_10px_rgb(24_152_208/0.12),0_18px_40px_-12px_rgb(24_152_208/0.8)]">
        <Check aria-hidden className="size-7" strokeWidth={2.4} />
      </span>
      <h3
        ref={ref}
        tabIndex={-1}
        className="mt-9 font-display text-[clamp(1.75rem,1.3rem+1.4vw,2.5rem)] leading-[1.05] font-semibold tracking-[-0.03em] text-balance text-white [font-stretch:108%] outline-hidden"
      >
        Your enquiry is ready to send.
      </h3>
      <p className="mt-4 max-w-md text-pretty text-steel-300">
        {whatsapp
          ? "It's open in WhatsApp, addressed to our sales line. Press send there, and our team will get back to you."
          : `It's open in your email app, addressed to ${EMAIL}. Press send there, and our team will get back to you.`}
      </p>
      <div className="mt-9 flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
        <a
          href={handOff.href}
          {...(whatsapp ? { target: "_blank", rel: "noopener noreferrer" } : {})}
          className={buttonClass(whatsapp ? "whatsapp" : "primary", "lg")}
        >
          {whatsapp ? (
            <MessageCircle aria-hidden className="size-4" />
          ) : (
            <Mail aria-hidden className="size-4" />
          )}
          {whatsapp ? "Open WhatsApp again" : "Open email again"}
        </a>
        <button type="button" onClick={onEdit} className={buttonClass("outlineDark", "lg")}>
          <PenLine aria-hidden className="size-4" />
          Edit enquiry
        </button>
      </div>
      <p className="mt-10 w-full max-w-md border-t border-white/8 pt-6 text-sm text-pretty text-steel-400">
        Nothing opened? Call us on{" "}
        <a
          href={site.phones[0].href}
          className="font-medium whitespace-nowrap text-white underline-offset-4 hover:underline"
        >
          {site.phones[0].display}
        </a>
        .
      </p>
    </div>
  );
}
