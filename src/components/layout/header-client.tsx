"use client";

import { ArrowRight, ArrowUpRight, ChevronDown, MessageCircle, Phone, Plus } from "lucide-react";
import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  type RefObject,
} from "react";

import logo from "@/assets/images/brand/logo.webp";
import { ButtonLink } from "@/components/ui/primitives";
import { routes } from "@/content/navigation";
import { site } from "@/content/site";
import { cn } from "@/lib/cn";

interface MenuItem {
  slug: string;
  label: string;
  href: string;
  image: StaticImageData;
}

interface MenuGroup {
  label: string;
  all: { label: string; href: string };
  items: readonly MenuItem[];
}

export interface HeaderMenus {
  products: MenuGroup;
  industries: MenuGroup;
}

type MenuKey = keyof HeaderMenus;
type DrawerState = "closed" | "open" | "closing";

/** Matches the .mobile-menu exit transition in globals.css. */
const DRAWER_EXIT_MS = 320;

const MENU_KEYS: readonly MenuKey[] = ["products", "industries"];

const PLAIN_LINKS = [
  { label: "Projects", href: routes.projects },
  { label: "About", href: routes.about },
  { label: "Contact", href: routes.contact },
] as const;

const navItem =
  "inline-flex h-10 items-center gap-1.5 rounded-full px-4 text-[0.9rem] font-medium text-steel-200 transition-colors hover:bg-white/[0.06] hover:text-white";
/** Marks the section of the site the visitor is in. */
const navCurrent = "text-white";

const subscribeNoop = () => () => {};

/**
 * The current pathname once hydrated, `null` before. Unknown addresses are served from the
 * prerendered not-found page, so reading the path during render there would not match the server HTML.
 */
function useCurrentPath(): string | null {
  const pathname = usePathname();
  const hydrated = useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false,
  );
  return hydrated ? pathname : null;
}

const isWithin = (path: string | null, href: string) =>
  path !== null && (path === href || path.startsWith(`${href}/`));

export function HeaderClient({ menus }: { menus: HeaderMenus }) {
  const [scrolled, setScrolled] = useState(false);
  const [openMenu, setOpenMenu] = useState<MenuKey | null>(null);
  const headerRef = useRef<HTMLElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeTimer = useRef<number | undefined>(undefined);
  /** Pointer type of the press behind the last trigger click ("" for keyboard activation). */
  const pressPointer = useRef("");
  const [drawer, setDrawer] = useState<DrawerState>("closed");
  const drawerTimer = useRef<number | undefined>(undefined);
  const currentPath = useCurrentPath();

  useEffect(() => () => window.clearTimeout(drawerTimer.current), []);

  const openDrawer = () => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    window.clearTimeout(drawerTimer.current);
    if (!dialog.open) dialog.showModal();
    // Let the closed styles paint for one frame so the entry transition runs in every browser.
    requestAnimationFrame(() => requestAnimationFrame(() => setDrawer("open")));
  };

  const closeDrawer = () => {
    const dialog = dialogRef.current;
    if (!dialog?.open) return;
    const instant = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setDrawer("closing");
    window.clearTimeout(drawerTimer.current);
    drawerTimer.current = window.setTimeout(
      () => {
        dialog.close();
        setDrawer("closed");
      },
      instant ? 0 : DRAWER_EXIT_MS,
    );
  };

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!openMenu) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpenMenu(null);
      document.getElementById(`nav-trigger-${openMenu}`)?.focus();
    };
    const onPointerDown = (event: PointerEvent) => {
      if (!headerRef.current?.contains(event.target as Node)) setOpenMenu(null);
    };
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [openMenu]);

  const cancelClose = () => window.clearTimeout(closeTimer.current);
  const scheduleClose = (event: ReactPointerEvent) => {
    if (event.pointerType !== "mouse") return;
    cancelClose();
    closeTimer.current = window.setTimeout(() => setOpenMenu(null), 200);
  };
  const hoverOpen = (key: MenuKey | null) => (event: ReactPointerEvent) => {
    if (event.pointerType !== "mouse") return;
    cancelClose();
    setOpenMenu(key);
  };
  const closeMenus = () => setOpenMenu(null);

  const solid = scrolled || openMenu !== null;

  return (
    <header
      ref={headerRef}
      onPointerEnter={cancelClose}
      onPointerLeave={scheduleClose}
      className={cn(
        "fixed inset-x-0 top-0 z-50 border-b transition-[background-color,border-color,box-shadow] duration-500 ease-out-expo",
        solid
          ? "border-white/10 bg-ink-950/90 shadow-[0_16px_40px_-24px_rgb(0_0_0/0.9)] backdrop-blur-xl backdrop-saturate-150"
          : "border-transparent",
      )}
    >
      <div
        className={cn(
          "mx-auto flex max-w-344 items-center justify-between gap-6 px-5 transition-[height] duration-500 ease-out-expo sm:px-8 lg:px-12",
          scrolled ? "h-16" : "h-18 lg:h-20",
        )}
      >
        <Link href={routes.home} className="shrink-0 rounded-md" aria-label={`${site.name} — home`}>
          <Image
            src={logo}
            alt={site.name}
            className="h-8 w-auto sm:h-9 lg:h-10"
            sizes="240px"
            preload
          />
        </Link>

        <nav aria-label="Main" className="relative hidden lg:block">
          <ul className="flex items-center gap-1">
            {MENU_KEYS.map((key) => (
              <li key={key}>
                <button
                  id={`nav-trigger-${key}`}
                  type="button"
                  aria-expanded={openMenu === key}
                  aria-controls={`nav-panel-${key}`}
                  onPointerDown={(event) => {
                    pressPointer.current = event.pointerType;
                  }}
                  onClick={() => {
                    // A mouse click lands right after hover has opened the panel, so it keeps it
                    // open; keyboard and touch activation toggle.
                    if (pressPointer.current === "mouse") {
                      cancelClose();
                      setOpenMenu(key);
                    } else {
                      setOpenMenu((current) => (current === key ? null : key));
                    }
                    pressPointer.current = "";
                  }}
                  onPointerEnter={hoverOpen(key)}
                  className={cn(
                    navItem,
                    isWithin(currentPath, menus[key].all.href) && navCurrent,
                    openMenu === key && "bg-white/[0.08] text-white",
                  )}
                >
                  {menus[key].label}
                  <ChevronDown
                    aria-hidden
                    className={cn(
                      "size-3.5 transition-transform duration-300",
                      openMenu === key && "rotate-180",
                    )}
                  />
                </button>
              </li>
            ))}
            {PLAIN_LINKS.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  onPointerEnter={hoverOpen(null)}
                  aria-current={isWithin(currentPath, link.href) ? "page" : undefined}
                  className={cn(navItem, isWithin(currentPath, link.href) && navCurrent)}
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>

          {openMenu ? (
            <MenuPanel
              key={openMenu}
              id={`nav-panel-${openMenu}`}
              group={menus[openMenu]}
              onNavigate={closeMenus}
            />
          ) : null}
        </nav>

        <div className="flex items-center gap-2">
          <ButtonLink href={routes.quote} className="hidden sm:inline-flex">
            Request a quote
            <ArrowUpRight
              aria-hidden
              className="size-4 transition-transform duration-300 group-hover/button:translate-x-0.5 group-hover/button:-translate-y-0.5"
            />
          </ButtonLink>
          <button
            type="button"
            onClick={openDrawer}
            className="group inline-flex size-11 flex-col items-center justify-center gap-[5px] rounded-full border border-white/15 bg-white/5 transition-colors hover:bg-white/10 lg:hidden"
            aria-label="Open menu"
            aria-haspopup="dialog"
          >
            <span aria-hidden className="block h-0.5 w-5 rounded-full bg-white" />
            <span
              aria-hidden
              className="block h-0.5 w-3 translate-x-1 rounded-full bg-brand-300 transition-[width,translate] duration-300 ease-out-expo group-hover:w-5 group-hover:translate-x-0"
            />
          </button>
        </div>
      </div>

      <MobileDrawer
        dialogRef={dialogRef}
        menus={menus}
        state={drawer}
        currentPath={currentPath}
        onClose={closeDrawer}
      />
    </header>
  );
}

const CORNERS = [
  "top-3 left-3 border-t border-l",
  "top-3 right-3 border-t border-r",
  "bottom-3 left-3 border-b border-l",
  "bottom-3 right-3 border-b border-r",
] as const;

/** Minimal dropdown: category names on the left, a live product preview on the right. */
function MenuPanel({
  id,
  group,
  onNavigate,
}: {
  id: string;
  group: MenuGroup;
  onNavigate: () => void;
}) {
  const [active, setActive] = useState(0);

  return (
    <div id={id} className="absolute top-full left-1/2 w-[42rem] -translate-x-1/2 pt-4">
      <div className="grid grid-cols-[1fr_1.05fr] gap-2 rounded-[1.5rem] border border-white/10 bg-ink-900/95 p-2 shadow-[0_40px_90px_-30px_rgb(0_0_0/0.9)] backdrop-blur-xl transition-[opacity,translate] duration-300 ease-out-expo starting:-translate-y-1.5 starting:opacity-0">
        <ul className="flex flex-col p-1.5">
          {group.items.map((item, index) => (
            <li key={item.slug}>
              <Link
                href={item.href}
                onClick={onNavigate}
                onPointerEnter={() => setActive(index)}
                onFocus={() => setActive(index)}
                className={cn(
                  "flex items-center justify-between gap-4 rounded-xl px-4 py-3.5 text-[0.95rem] font-medium transition-colors duration-200",
                  index === active ? "bg-white/[0.07] text-white" : "text-steel-300",
                )}
              >
                {item.label}
                <ArrowRight
                  aria-hidden
                  className={cn(
                    "size-4 shrink-0 text-brand-300 transition-[opacity,translate] duration-300",
                    index === active ? "translate-x-0 opacity-100" : "-translate-x-1.5 opacity-0",
                  )}
                />
              </Link>
            </li>
          ))}
          <li className="mt-auto pt-2">
            <Link
              href={group.all.href}
              onClick={onNavigate}
              className="flex items-center gap-2 rounded-xl border-t border-white/10 px-4 pt-4 pb-2.5 text-sm font-medium text-brand-300 transition-colors hover:text-white"
            >
              {group.all.label}
              <ArrowRight aria-hidden className="size-4" />
            </Link>
          </li>
        </ul>

        <div
          aria-hidden
          className="relative min-h-72 overflow-hidden rounded-[1.1rem] border border-white/10 bg-[radial-gradient(70%_65%_at_50%_42%,rgb(63_176_226/0.2),transparent_72%),linear-gradient(180deg,rgb(255_255_255/0.06),rgb(255_255_255/0.015))]"
        >
          {CORNERS.map((corner) => (
            <span key={corner} className={cn("absolute size-4 border-brand-400/50", corner)} />
          ))}
          {group.items.map((item, index) => (
            <Image
              key={item.slug}
              src={item.image}
              alt=""
              sizes="22rem"
              className={cn(
                "absolute inset-0 m-auto h-[70%] w-[80%] object-contain drop-shadow-[0_24px_24px_rgb(0_0_0/0.45)] transition-[opacity,scale] duration-500 ease-out-expo",
                index === active ? "scale-100 opacity-100" : "scale-95 opacity-0",
              )}
            />
          ))}
          <p className="absolute inset-x-0 bottom-4 text-center font-mono text-[0.65rem] tracking-[0.16em] text-steel-400 uppercase">
            {group.items[active].label}
          </p>
        </div>
      </div>
    </div>
  );
}

const pad = (value: number) => String(value).padStart(2, "0");
const stagger = (index: number) => ({ ["--i" as string]: index }) as CSSProperties;

function MobileDrawer({
  dialogRef,
  menus,
  state,
  currentPath,
  onClose,
}: {
  dialogRef: RefObject<HTMLDialogElement | null>;
  menus: HeaderMenus;
  state: DrawerState;
  currentPath: string | null;
  /** Animated close (also used for Escape and link taps). */
  onClose: () => void;
}) {
  const [expanded, setExpanded] = useState<MenuKey | null>(null);

  return (
    <dialog
      ref={dialogRef}
      aria-label="Site menu"
      data-state={state}
      onCancel={(event) => {
        // Escape: run the animated close instead of the instant native one.
        event.preventDefault();
        onClose();
      }}
      onClose={() => setExpanded(null)}
      className="mobile-menu fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none overflow-hidden bg-ink-950 p-0 text-white backdrop:bg-transparent open:flex open:flex-col"
    >
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-48 -right-40 size-[34rem] rounded-full bg-[radial-gradient(circle,rgb(24_152_208/0.3),transparent_65%)]" />
        <div className="absolute inset-0 bg-grid-dark [mask-image:radial-gradient(ellipse_90%_55%_at_85%_0%,black,transparent)]" />
      </div>

      <div className="relative flex h-18 shrink-0 items-center justify-between px-5 sm:px-8">
        <Image src={logo} alt="" className="h-8 w-auto sm:h-9" sizes="240px" />
        <button
          type="button"
          onClick={onClose}
          aria-label="Close menu"
          className="relative inline-flex size-11 items-center justify-center rounded-full border border-white/15 bg-white/5 transition-colors hover:bg-white/10"
        >
          <span aria-hidden className="absolute h-0.5 w-5 rotate-45 rounded-full bg-white" />
          <span aria-hidden className="absolute h-0.5 w-5 -rotate-45 rounded-full bg-white" />
        </button>
      </div>

      <nav
        aria-label="Mobile"
        className="relative flex-1 [scrollbar-width:none] overflow-y-auto px-5 pt-2 pb-8 sm:px-8"
      >
        <ul className="flex flex-col">
          {MENU_KEYS.map((key, index) => {
            const isOpen = expanded === key;
            return (
              <li
                key={key}
                className="mobile-menu-item border-b border-white/10"
                style={stagger(index)}
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={`mobile-menu-${key}`}
                  onClick={() => setExpanded(isOpen ? null : key)}
                  className="flex w-full items-center justify-between gap-4 py-5 text-left"
                >
                  <span className="flex items-baseline gap-4">
                    <span className="font-mono text-xs text-brand-300">{pad(index + 1)}</span>
                    <span
                      className={cn(
                        "font-display text-[1.85rem] leading-none font-semibold tracking-tight [font-stretch:110%]",
                        isWithin(currentPath, menus[key].all.href) && "text-brand-300",
                      )}
                    >
                      {menus[key].label}
                    </span>
                  </span>
                  <span
                    className={cn(
                      "flex size-9 shrink-0 items-center justify-center rounded-full border transition-[rotate,background-color,border-color] duration-500 ease-out-expo",
                      isOpen ? "rotate-45 border-brand-600 bg-brand-600" : "border-white/15",
                    )}
                  >
                    <Plus aria-hidden className="size-4" />
                  </span>
                </button>
                <div
                  id={`mobile-menu-${key}`}
                  className={cn(
                    "grid transition-[grid-template-rows] duration-500 ease-out-expo",
                    isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
                  )}
                >
                  <div className="min-h-0 overflow-hidden" inert={!isOpen}>
                    <ul className="grid grid-cols-2 gap-2.5 pb-6">
                      {menus[key].items.map((item) => (
                        <li key={item.slug}>
                          <Link
                            href={item.href}
                            onClick={onClose}
                            className="flex h-full flex-col gap-2.5 rounded-2xl border border-white/10 bg-white/[0.04] p-2.5 transition-colors hover:border-brand-400/40"
                          >
                            <span className="flex aspect-[4/3] items-center justify-center rounded-xl bg-[radial-gradient(circle_at_50%_45%,rgb(63_176_226/0.22),transparent_70%)] p-2.5">
                              <Image
                                src={item.image}
                                alt=""
                                sizes="10rem"
                                className="h-auto max-h-full w-auto max-w-full object-contain"
                              />
                            </span>
                            <span className="px-1 pb-1 text-[0.8rem] leading-snug font-medium text-steel-200">
                              {item.label}
                            </span>
                          </Link>
                        </li>
                      ))}
                      <li className="col-span-2">
                        <Link
                          href={menus[key].all.href}
                          onClick={onClose}
                          className="flex items-center justify-between rounded-2xl border border-white/10 px-4 py-3.5 text-sm font-medium text-brand-300"
                        >
                          {menus[key].all.label}
                          <ArrowRight aria-hidden className="size-4" />
                        </Link>
                      </li>
                    </ul>
                  </div>
                </div>
              </li>
            );
          })}
          {PLAIN_LINKS.map((link, index) => (
            <li
              key={link.href}
              className="mobile-menu-item border-b border-white/10"
              style={stagger(MENU_KEYS.length + index)}
            >
              <Link
                href={link.href}
                onClick={onClose}
                aria-current={isWithin(currentPath, link.href) ? "page" : undefined}
                className="group flex items-center justify-between gap-4 py-5"
              >
                <span className="flex items-baseline gap-4">
                  <span className="font-mono text-xs text-brand-300">
                    {pad(MENU_KEYS.length + index + 1)}
                  </span>
                  <span className="font-display text-[1.85rem] leading-none font-semibold tracking-tight [font-stretch:110%] group-aria-[current=page]:text-brand-300">
                    {link.label}
                  </span>
                </span>
                <ArrowUpRight
                  aria-hidden
                  className="size-5 text-steel-500 transition-[rotate,color] duration-300 group-hover:rotate-45 group-hover:text-white"
                />
              </Link>
            </li>
          ))}
        </ul>

        <div
          className="mobile-menu-item mt-8 grid grid-cols-2 gap-2.5"
          style={stagger(MENU_KEYS.length + PLAIN_LINKS.length)}
        >
          <a
            href={site.phones[0].href}
            className="flex flex-col rounded-2xl border border-white/10 bg-white/[0.04] p-4"
          >
            <Phone aria-hidden className="size-4 text-brand-300" />
            <span className="mt-4 text-[0.7rem] text-steel-500">Call sales</span>
            <span className="mt-0.5 text-sm font-medium">{site.phones[0].display}</span>
          </a>
          <a
            href={site.whatsapp.href}
            target="_blank"
            rel="noopener noreferrer"
            className="flex flex-col rounded-2xl border border-white/10 bg-white/[0.04] p-4"
          >
            <MessageCircle aria-hidden className="size-4 text-[#4ade80]" />
            <span className="mt-4 text-[0.7rem] text-steel-500">WhatsApp</span>
            <span className="mt-0.5 text-sm font-medium">Message us</span>
          </a>
        </div>
      </nav>

      <div
        className="mobile-menu-item relative shrink-0 border-t border-white/10 px-5 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:px-8"
        style={stagger(MENU_KEYS.length + PLAIN_LINKS.length + 1)}
      >
        <ButtonLink href={routes.quote} size="lg" onClick={onClose} className="w-full">
          Request a quote
          <ArrowUpRight aria-hidden className="size-4" />
        </ButtonLink>
      </div>
    </dialog>
  );
}
