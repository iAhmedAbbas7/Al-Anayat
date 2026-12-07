"use client";

import { Check, ChevronDown, Droplets, Recycle, Search, X, type LucideIcon } from "lucide-react";
import Image from "next/image";
import { useRef, useState, type KeyboardEvent } from "react";
import { flushSync } from "react-dom";

import { cn } from "@/lib/cn";

import { fieldClass, type EquipmentGroup, type EquipmentOption } from "./enquiry-model";

/** Whole systems have no single render: an icon stands in. */
const SYSTEM_ICONS: Readonly<Record<string, LucideIcon>> = {
  "system:air-humidification": Droplets,
  "system:waste-collection": Recycle,
};

/** Lower case, without accents. */
const fold = (text: string) =>
  text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "");

/** Letters, digits and spaces only: "A/C" reads as "ac", "02.01" as "0201". */
const bare = (text: string) => text.replace(/[^a-z0-9\s]/g, "");

/**
 * Whether a word of a search appears in the text: as typed when it has punctuation ("02.01",
 * "a/c"), otherwise regardless of the text's punctuation ("0201", "ac").
 */
const contains = (text: string, term: string) =>
  bare(term) === term ? bare(text).includes(term) : text.includes(term);

/**
 * The groups and options matching a search: every word must appear in the name, family or code.
 * A code is one word, so "02.01" finds 02.01 alone, not every code with a 02 and a 01 in it.
 */
function search(groups: readonly EquipmentGroup[], query: string) {
  const terms = fold(query).split(/\s+/).filter(Boolean);
  return groups
    .map((group) => ({
      ...group,
      options: group.options.filter((option) => {
        const text = fold(`${option.label} ${group.label} ${option.code ?? ""}`);
        return terms.every((term) => contains(text, term));
      }),
    }))
    .filter((group) => group.options.length > 0);
}

/** A product's render on a small light stage, or a whole system's icon. */
export function EquipmentThumb({
  option,
  className,
}: {
  option: EquipmentOption;
  className?: string;
}) {
  const Icon = SYSTEM_ICONS[option.value];
  return (
    <span
      aria-hidden
      className={cn(
        "relative flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-lg",
        option.image
          ? "ring-1 ring-black/5 bg-stage-cool ring-inset"
          : "bg-brand-500/12 text-brand-300 ring-1 ring-brand-400/30 ring-inset",
        className,
      )}
    >
      {option.image ? (
        <Image
          src={option.image}
          alt=""
          sizes="40px"
          className={cn("size-full", option.boxed ? "object-cover" : "object-contain p-1")}
        />
      ) : Icon ? (
        <Icon className="size-[45%]" strokeWidth={1.8} />
      ) : null}
    </span>
  );
}

/**
 * Equipment as a search with a list that opens on demand (a combobox): whole systems first, then
 * the catalogue family by family, each product with its render. Any number can be chosen; the
 * chosen ones sit under the field, ready to remove. Arrow keys move through the list, Enter
 * chooses, Escape closes, and Backspace in an empty field removes the last one chosen. On a phone
 * the list opens in the page's flow, under the field; from a small tablet up it opens over the form.
 */
export function EquipmentCombobox({
  id,
  labelledBy,
  describedBy,
  groups,
  selected,
  onChange,
}: {
  id: string;
  /** The question the field answers. */
  labelledBy: string;
  describedBy?: string;
  groups: readonly EquipmentGroup[];
  selected: readonly string[];
  onChange: (selected: readonly string[]) => void;
}) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  /** The option the arrow keys are on (focus stays in the field). */
  const [active, setActive] = useState<string | null>(null);
  const input = useRef<HTMLInputElement>(null);

  const visible = search(groups, query);
  const flat = visible.flatMap((group) => group.options);
  const searching = query.trim() !== "";
  const lookup = new Map(
    groups.flatMap((group) => group.options.map((option) => [option.value, option] as const)),
  );
  const chosen = selected.flatMap((value) => lookup.get(value) ?? []);
  const current = open && flat.some((option) => option.value === active) ? active : null;

  const listId = `${id}-list`;
  const optionId = (value: string) => `${id}-option-${value}`;

  const toggle = (value: string) =>
    onChange(
      selected.includes(value) ? selected.filter((item) => item !== value) : [...selected, value],
    );

  /** Puts the arrow keys on an option, scrolled into view in the list. */
  const activate = (value: string) => {
    flushSync(() => setActive(value));
    document.getElementById(optionId(value))?.scrollIntoView({ block: "nearest" });
  };

  const move = (step: 1 | -1) => {
    if (!flat.length) return;
    const index = flat.findIndex((option) => option.value === current);
    const next =
      index < 0 ? (step > 0 ? 0 : flat.length - 1) : (index + step + flat.length) % flat.length;
    activate(flat[next].value);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    switch (event.key) {
      case "ArrowDown":
      case "ArrowUp":
        event.preventDefault();
        if (!open) flushSync(() => setOpen(true));
        move(event.key === "ArrowDown" ? 1 : -1);
        break;
      case "Enter":
        // Enter chooses here; it never sends the form.
        event.preventDefault();
        if (current) toggle(current);
        break;
      case "Escape":
        if (open) {
          event.preventDefault();
          setOpen(false);
        } else if (query) {
          event.preventDefault();
          setQuery("");
        }
        break;
      case "Backspace":
        if (!query && chosen.length) toggle(chosen[chosen.length - 1].value);
        break;
    }
  };

  return (
    <div>
      <div className="relative">
        <Search
          aria-hidden
          className="pointer-events-none absolute top-6 left-4 size-4 -translate-y-1/2 text-steel-500"
        />
        <input
          ref={input}
          id={`${id}-search`}
          type="text"
          role="combobox"
          aria-expanded={open}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={current ? optionId(current) : undefined}
          aria-labelledby={labelledBy}
          aria-describedby={describedBy}
          value={query}
          onChange={(event) => {
            const value = event.target.value;
            setQuery(value);
            setOpen(true);
            // The best match is ready for Enter.
            setActive(search(groups, value)[0]?.options[0]?.value ?? null);
          }}
          onClick={() => {
            if (open) return;
            setActive(null);
            setOpen(true);
          }}
          onKeyDown={onKeyDown}
          onBlur={() => setOpen(false)}
          placeholder="Name or code"
          autoComplete="off"
          spellCheck={false}
          className={cn(fieldClass, "h-12 pr-12 pl-11")}
        />
        {/* Shows the whole list (the arrow keys do the same from the field). */}
        <button
          type="button"
          tabIndex={-1}
          aria-label={open ? "Hide the list" : "Show all products and systems"}
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => {
            if (!open) setActive(null);
            setOpen(!open);
            input.current?.focus();
          }}
          className="absolute top-2 right-2 flex size-8 items-center justify-center rounded-lg text-steel-400 transition-colors hover:bg-white/6 hover:text-white"
        >
          <ChevronDown
            aria-hidden
            className={cn("size-4 transition-transform duration-300", open && "rotate-180")}
          />
        </button>

        <div
          hidden={!open}
          // Pressing in the list keeps the field focused, so the list stays open.
          onMouseDown={(event) => event.preventDefault()}
          className="z-30 mt-2 animate-panel-in overflow-hidden rounded-2xl border border-white/12 bg-ink-900 shadow-[0_30px_80px_-24px_rgb(0_0_0/0.85)] motion-reduce:animate-none sm:absolute sm:inset-x-0 sm:top-full"
        >
          <ul
            id={listId}
            role="listbox"
            aria-multiselectable="true"
            aria-label="Products and systems"
            className="max-h-[min(22rem,55svh)] overflow-y-auto overscroll-contain pb-1.5"
          >
            {visible.map((group, index) => (
              <li key={group.label} role="presentation">
                <ul role="group" aria-labelledby={`${id}-group-${index}`}>
                  <li
                    role="presentation"
                    id={`${id}-group-${index}`}
                    className="sticky top-0 z-10 flex items-baseline justify-between bg-ink-900 px-4 pt-3.5 pb-2 font-mono text-[0.6rem] tracking-[0.16em] text-steel-400 uppercase"
                  >
                    {group.label}
                    <span aria-hidden className="text-steel-600">
                      {group.options.length}
                    </span>
                  </li>
                  {group.options.map((option) => {
                    const on = selected.includes(option.value);
                    return (
                      <li
                        key={option.value}
                        id={optionId(option.value)}
                        role="option"
                        aria-selected={on}
                        onClick={() => toggle(option.value)}
                        onMouseMove={() => {
                          if (active !== option.value) setActive(option.value);
                        }}
                        className={cn(
                          "mx-1 flex cursor-pointer items-center gap-2.5 rounded-xl px-2 py-2 transition-colors duration-150 sm:mx-1.5 sm:gap-3 sm:px-2.5",
                          option.value === current && "bg-white/7",
                        )}
                      >
                        <EquipmentThumb option={option} />
                        <span className="min-w-0 flex-1">
                          <span className="block text-[0.95rem] leading-snug text-pretty text-white">
                            {option.label}
                          </span>
                          <span className="mt-0.5 block font-mono text-[0.6rem] tracking-[0.12em] text-steel-500 uppercase">
                            {option.code ?? "Complete system"}
                          </span>
                        </span>
                        <span
                          aria-hidden
                          className={cn(
                            "mr-1 flex size-5 shrink-0 items-center justify-center rounded-md border transition-[background-color,border-color] duration-200",
                            on ? "border-brand-400 bg-brand-500" : "border-white/20",
                          )}
                        >
                          <Check
                            strokeWidth={3}
                            className={cn(
                              "size-3.5 text-white transition-opacity duration-200",
                              on ? "opacity-100" : "opacity-0",
                            )}
                          />
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </li>
            ))}
          </ul>
          {flat.length === 0 ? (
            <p className="px-6 pt-4 pb-9 text-center text-sm text-pretty text-steel-400">
              Nothing matches &ldquo;{query.trim()}&rdquo;. Describe it in your message instead.
            </p>
          ) : null}
          {/* Keys, where there's a keyboard and a pointer (not on a phone). */}
          <p
            aria-hidden
            className="hidden items-center gap-5 border-t border-white/8 px-4 py-2.5 font-mono text-[0.58rem] tracking-[0.14em] text-steel-500 uppercase sm:[@media(hover:hover)]:flex"
          >
            <span>
              <kbd className="font-mono text-steel-300">↑↓</kbd> Move
            </span>
            <span>
              <kbd className="font-mono text-steel-300">Enter</kbd> Choose
            </span>
            <span>
              <kbd className="font-mono text-steel-300">Esc</kbd> Close
            </span>
            <span className="ml-auto">{selected.length} chosen</span>
          </p>
        </div>
      </div>

      <p aria-live="polite" className="sr-only">
        {searching ? `${flat.length} ${flat.length === 1 ? "match" : "matches"}` : ""}
      </p>

      {chosen.length ? (
        <ul aria-label="Chosen" className="mt-3 flex flex-wrap gap-2">
          {chosen.map((option) => (
            <li
              key={option.value}
              className="max-w-full animate-chip-in motion-reduce:animate-none"
            >
              <button
                type="button"
                onClick={() => toggle(option.value)}
                className="group/chip inline-flex h-9 max-w-full items-center gap-2 rounded-full border border-white/12 bg-white/5 pr-3 pl-1.5 text-sm text-white transition-colors hover:border-white/25 hover:bg-white/9"
              >
                <EquipmentThumb option={option} className="size-6 rounded-full" />
                <span className="min-w-0 truncate">{option.label}</span>
                <X
                  aria-hidden
                  className="size-3.5 text-steel-400 transition-[rotate,color] duration-300 group-hover/chip:rotate-90 group-hover/chip:text-white"
                />
                <span className="sr-only">, remove</span>
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
