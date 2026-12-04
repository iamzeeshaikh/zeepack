"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ChevronDown, Menu, PhoneCall, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { CartLink } from "@/components/cart/cart-link";
import { Container } from "@/components/ui/container";
import { Logo } from "@/components/ui/logo";
import { industryGroups, navigation, productMenuGroups, siteConfig } from "@/data/site";
import { cn } from "@/lib/utils";

type MenuKey = "products" | "industries" | "locations" | null;

/**
 * The nav only ever renders a name and a slug. Importing @/data/industries and
 * @/data/locations here pulled both files — 160KB of descriptions, image paths
 * and highlight copy — into the client bundle of every single page, because
 * this is a client component. The server derives these two lists instead and
 * passes them down, so only the ~68 pairs actually rendered cross the wire.
 */
export type NavLink = { name: string; slug: string };

export type HeaderProps = {
  /** Every location with type === "state", in source order. */
  states: NavLink[];
  /** name keyed by slug, for the slugs listed in industryGroups. */
  industryNames: Record<string, string>;
};

const MENU_CLOSE_DELAY = 180;

const featuredProducts = [
  {
    title: "Luxury Rigid Boxes",
    href: "/products/rigid-boxes",
    image: "/images/zee/rigid-lid-box.jpg",
    tag: "Best Seller",
  },
  {
    title: "Mailer Boxes",
    href: "/products/mailer-boxes",
    image: "/images/zee/mailer-blank.jpg",
    tag: "DTC Ready",
  },
  {
    title: "Candle Packaging",
    href: "/products/candle-boxes",
    image: "/images/zee/candle-window-box.jpg",
    tag: "Premium",
  },
];

export function Header({ states, industryNames }: HeaderProps) {
  const pathname = usePathname();
  // Top states for the mobile drawer (10 most commercially important)
  const mobileLocationLinks = useMemo(() => states.slice(0, 10), [states]);
  const closeTimerRef = useRef<number | null>(null);
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [openMenu, setOpenMenu] = useState<MenuKey>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    };
  }, []);

  const clearCloseTimer = () => {
    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  const openDesktopMenu = (menu: Exclude<MenuKey, null>) => {
    clearCloseTimer();
    setOpenMenu(menu);
  };

  const scheduleCloseMenu = () => {
    clearCloseTimer();
    closeTimerRef.current = window.setTimeout(() => setOpenMenu(null), MENU_CLOSE_DELAY);
  };

  const primaryNav = useMemo(
    () => navigation.filter((item) => !["/products", "/industries", "/custom-packaging-usa"].includes(item.href)),
    [],
  );

  return (
    <header className="sticky top-0 z-50">
      <div
        className={cn(
          "border-b border-[rgba(17,17,17,0.07)] bg-[rgba(253,251,247,0.88)] backdrop-blur-xl transition duration-300",
          scrolled && "bg-[rgba(253,251,247,0.97)] shadow-[0_1px_0_rgba(17,17,17,0.06),0_16px_40px_rgba(17,17,17,0.07)]",
        )}
      >
        <Container className="flex items-center justify-between gap-4 py-3.5">
          <Logo />

          {/* Desktop nav */}
          <nav className="hidden items-center gap-1 lg:flex xl:gap-1.5" aria-label="Primary navigation">
            {primaryNav.slice(0, 1).map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={cn(navLinkClasses, isActivePath(pathname, item.href) && "text-[var(--color-cta)]")}
              >
                {item.label}
              </Link>
            ))}

            <DesktopMenuTrigger
              label="Products"
              menuKey="products"
              isOpen={openMenu === "products"}
              isActive={pathname.startsWith("/products")}
              onOpen={openDesktopMenu}
              onClose={scheduleCloseMenu}
              onClearClose={clearCloseTimer}
            >
              <ProductsMenu />
            </DesktopMenuTrigger>

            <DesktopMenuTrigger
              label="Industries"
              menuKey="industries"
              isOpen={openMenu === "industries"}
              isActive={pathname.startsWith("/industries")}
              onOpen={openDesktopMenu}
              onClose={scheduleCloseMenu}
              onClearClose={clearCloseTimer}
              dropdownAlign="left"
            >
              <IndustriesMenu industryNames={industryNames} />
            </DesktopMenuTrigger>

            <DesktopMenuTrigger
              label="Locations"
              menuKey="locations"
              isOpen={openMenu === "locations"}
              isActive={pathname.startsWith("/custom-packaging-") || pathname.startsWith("/custom-boxes-")}
              onOpen={openDesktopMenu}
              onClose={scheduleCloseMenu}
              onClearClose={clearCloseTimer}
            >
              <LocationsMenu states={states} />
            </DesktopMenuTrigger>

            {primaryNav.slice(1).map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={cn(navLinkClasses, isActivePath(pathname, item.href) && "text-[var(--color-cta)]")}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {/* Desktop CTA */}
          <div className="hidden items-center gap-2 lg:flex xl:gap-2.5">
            <Link
              href={siteConfig.phoneHref}
              className="inline-flex items-center gap-2 rounded-full border border-[rgba(17,17,17,0.08)] bg-white px-3.5 py-2.5 text-[13px] font-semibold text-[var(--color-primary)] transition hover:border-[var(--color-cta)] hover:text-[var(--color-cta)] xl:px-4"
            >
              <PhoneCall className="size-4" />
              {siteConfig.phone}
            </Link>
            <Button href="/quote" variant="secondary" className="px-5 py-2.5 text-[13px]">
              Get a Quote
            </Button>
            <CartLink />
          </div>

          {/* Mobile burger */}
          <button
            type="button"
            className="inline-flex rounded-full border border-[rgba(17,17,17,0.08)] bg-white p-2.5 text-[var(--color-primary)] transition hover:bg-[var(--color-shell)] lg:hidden"
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? "Close menu" : "Open menu"}
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </Container>
      </div>

      {/* Mobile drawer */}
      {open ? (
        <div className="border-b border-[rgba(17,17,17,0.07)] bg-[var(--color-shell)] lg:hidden">
          <Container className="grid gap-3 py-5">
            {navigation.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className={cn(
                  "rounded-2xl border border-[rgba(17,17,17,0.07)] bg-white px-5 py-3.5 text-sm font-semibold text-[var(--color-primary)] transition hover:border-[var(--color-cta)] hover:text-[var(--color-cta)]",
                  isActivePath(pathname, item.href) && "border-[var(--color-cta)] text-[var(--color-cta)]",
                )}
              >
                {item.label}
              </Link>
            ))}

            {/* Mobile locations grid */}
            <div className="rounded-[24px] border border-[rgba(17,17,17,0.07)] bg-white p-4">
              <p className="px-1 text-[11px] font-semibold uppercase tracking-[0.24em] text-[var(--color-muted)]">
                Top Locations
              </p>
              <div className="mt-3 grid grid-cols-2 gap-2">
                {mobileLocationLinks.map((loc) => (
                  <Link
                    key={loc.slug}
                    href={`/${loc.slug}`}
                    onClick={() => setOpen(false)}
                    className="rounded-[14px] border border-[rgba(17,17,17,0.07)] px-3 py-2.5 text-[13px] font-medium text-[var(--color-primary)] transition hover:text-[var(--color-cta)]"
                  >
                    {loc.name}
                  </Link>
                ))}
                <Link
                  href="/custom-packaging-usa"
                  onClick={() => setOpen(false)}
                  className="col-span-2 rounded-[14px] border border-[var(--color-cta)] px-3 py-2.5 text-center text-[13px] font-semibold text-[var(--color-cta)] transition hover:bg-[var(--color-cta)] hover:text-white"
                >
                  View All 50 States →
                </Link>
              </div>
            </div>

            <div className="rounded-[24px] border border-[rgba(17,17,17,0.07)] bg-white p-4">
              <p className="px-1 text-[11px] font-semibold uppercase tracking-[0.24em] text-[var(--color-muted)]">
                Featured Products
              </p>
              <div className="mt-3 grid grid-cols-2 gap-3">
                {productMenuGroups.flatMap((g) => g.items).slice(0, 6).map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className="rounded-[16px] border border-[rgba(17,17,17,0.07)] px-3 py-2.5 text-[13px] font-medium text-[var(--color-primary)] transition hover:text-[var(--color-cta)]"
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <Link
                href={siteConfig.phoneHref}
                className="flex items-center justify-center gap-2 rounded-2xl border border-[rgba(17,17,17,0.08)] bg-white px-4 py-3 text-sm font-semibold text-[var(--color-primary)]"
              >
                <PhoneCall className="size-4" />
                Call
              </Link>
              <Button href="/quote" variant="secondary" className="justify-center py-3">
                Get Quote
              </Button>
            </div>
          </Container>
        </div>
      ) : null}
    </header>
  );
}

function DesktopMenuTrigger({
  label,
  menuKey,
  isOpen,
  isActive,
  onOpen,
  onClose,
  onClearClose,
  dropdownAlign = "center",
  children,
}: {
  label: string;
  menuKey: Exclude<MenuKey, null>;
  isOpen: boolean;
  isActive: boolean;
  onOpen: (menu: Exclude<MenuKey, null>) => void;
  onClose: () => void;
  onClearClose: () => void;
  dropdownAlign?: "center" | "left";
  children: ReactNode;
}) {
  // Keep the dropdown panel inside the viewport. The panel is centred (or
  // left-aligned) on its trigger, which pushes wide menus past the left edge
  // when the trigger sits near the logo (Products at 1024-1440px). Measure the
  // panel's natural position and nudge it back in with a 16px gutter.
  const panelRef = useRef<HTMLDivElement>(null);
  const shiftRef = useRef(0);

  const fitToViewport = useCallback(() => {
    const el = panelRef.current;
    if (!el) return;
    const gutter = 16;
    const rect = el.getBoundingClientRect();
    const left = rect.left - shiftRef.current;
    const right = rect.right - shiftRef.current;
    const viewport = document.documentElement.clientWidth;
    let next = 0;
    if (left < gutter) next = gutter - left;
    else if (right > viewport - gutter) next = Math.max(gutter - left, viewport - gutter - right);
    next = Math.round(next);
    if (next !== shiftRef.current) {
      shiftRef.current = next;
      el.style.marginLeft = next ? `${next}px` : "";
    }
  }, []);

  useLayoutEffect(() => {
    fitToViewport();
  }, [fitToViewport, isOpen]);

  useEffect(() => {
    window.addEventListener("resize", fitToViewport);
    return () => window.removeEventListener("resize", fitToViewport);
  }, [fitToViewport]);

  return (
    <div
      className="relative inline-flex shrink-0"
      onMouseEnter={() => onOpen(menuKey)}
      onMouseLeave={onClose}
      onFocusCapture={() => onOpen(menuKey)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) onClose();
      }}
    >
      <button
        type="button"
        aria-expanded={isOpen}
        aria-haspopup="menu"
        className={cn(navLinkClasses, isActive && "text-[var(--color-cta)]")}
      >
        <span>{label}</span>
        <ChevronDown className={cn("size-4 transition duration-300", isOpen && "rotate-180")} />
      </button>

      <div
        ref={panelRef}
        className={cn(
          "absolute top-full z-50 w-max",
          dropdownAlign === "center" ? "left-1/2 -translate-x-1/2" : "left-0",
          isOpen ? "pointer-events-auto" : "pointer-events-none",
        )}
      >
        <div
          className={cn(
            "relative pt-3 transition duration-200 before:absolute before:left-0 before:right-0 before:top-0 before:h-3 before:content-['']",
            isOpen
              ? "pointer-events-auto translate-y-0 opacity-100"
              : "pointer-events-none -translate-y-2 opacity-0",
          )}
          onMouseEnter={onClearClose}
        >
          {children}
        </div>
      </div>
    </div>
  );
}

function ProductsMenu() {
  return (
    <div className="w-[min(760px,calc(100vw-2rem))] rounded-[28px] border border-[rgba(17,17,17,0.07)] bg-[rgba(255,255,255,0.98)] p-5 shadow-[0_24px_80px_rgba(17,17,17,0.14)] backdrop-blur-2xl">
      {/* Header strip */}
      <div className="rounded-[20px] bg-[linear-gradient(145deg,rgba(248,245,239,0.96),rgba(238,230,218,0.88))] p-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[var(--color-taupe)]">
              Product Collection
            </p>
            <h3 className="mt-1 font-display text-[1.35rem] leading-[0.96] tracking-[-0.035em] text-[var(--color-primary)]">
              Premium packaging for every brand.
            </h3>
          </div>
          <Link
            href="/products"
            className="inline-flex shrink-0 items-center gap-2 rounded-full border border-[rgba(17,17,17,0.10)] bg-white px-4 py-2 text-[13px] font-semibold text-[var(--color-primary)] transition hover:text-[var(--color-cta)]"
          >
            View All Products
            <ArrowRight className="size-3.5" />
          </Link>
        </div>
      </div>

      {/* Featured products — horizontal strip */}
      <div className="mt-3 grid grid-cols-3 gap-2.5">
        {featuredProducts.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="group flex items-center gap-2.5 overflow-hidden rounded-[16px] border border-[rgba(17,17,17,0.07)] bg-[linear-gradient(145deg,rgba(248,245,239,0.80),rgba(238,230,218,0.96))] p-2.5 transition hover:border-[rgba(17,17,17,0.12)] hover:shadow-[0_8px_24px_rgba(17,17,17,0.07)]"
          >
            <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-[10px] bg-[var(--color-shell)]">
              <Image
                src={item.image}
                alt={item.title}
                fill
                sizes="44px"
                className="object-cover transition duration-300 group-hover:scale-105"
              />
            </div>
            <div className="min-w-0">
              <p className="truncate text-[13px] font-semibold leading-tight text-[var(--color-primary)] transition group-hover:text-[var(--color-cta)]">
                {item.title}
              </p>
              {item.tag ? (
                <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--color-taupe)]">
                  {item.tag}
                </span>
              ) : null}
            </div>
          </Link>
        ))}
      </div>

      {/* Category columns — full width */}
      <div className="mt-2.5 grid grid-cols-3 gap-2.5">
        {productMenuGroups.map((group) => (
          <div
            key={group.title}
            className="rounded-[18px] bg-[linear-gradient(160deg,rgba(255,255,255,0.82),rgba(248,245,239,0.68))] p-3.5"
          >
            <p className="px-1 text-[10.5px] font-semibold uppercase tracking-[0.22em] text-[var(--color-taupe)]">
              {group.title}
            </p>
            <div className="mt-2 space-y-px">
              {group.items.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="group block rounded-[10px] border border-transparent px-2 py-1.5 transition hover:border-[rgba(17,17,17,0.07)] hover:bg-white"
                >
                  <p className="whitespace-nowrap text-[13px] font-medium leading-5 text-[var(--color-primary)] transition group-hover:text-[var(--color-cta)]">
                    {item.label}
                  </p>
                </Link>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function IndustriesMenu({ industryNames }: { industryNames: Record<string, string> }) {

  return (
    <div className="w-[min(780px,calc(100vw-2rem))] rounded-[28px] border border-[rgba(17,17,17,0.07)] bg-[rgba(255,255,255,0.98)] p-5 shadow-[0_24px_80px_rgba(17,17,17,0.14)] backdrop-blur-2xl">
      {/* Header strip */}
      <div className="rounded-[20px] bg-[linear-gradient(145deg,rgba(248,245,239,0.96),rgba(238,230,218,0.88))] p-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[var(--color-taupe)]">
              Industry Solutions
            </p>
            <h3 className="mt-1 font-display text-[1.35rem] leading-[0.96] tracking-[-0.035em] text-[var(--color-primary)]">
              Packaging shaped around your category.
            </h3>
          </div>
          <Link
            href="/industries"
            className="inline-flex shrink-0 items-center gap-2 rounded-full border border-[rgba(17,17,17,0.10)] bg-white px-4 py-2 text-[13px] font-semibold text-[var(--color-primary)] transition hover:text-[var(--color-cta)]"
          >
            All 88 Industries
            <ArrowRight className="size-3.5" />
          </Link>
        </div>
      </div>

      {/* 3×2 grouped grid */}
      <div className="mt-3 grid grid-cols-3 gap-2.5">
        {industryGroups.map((group) => (
          <div
            key={group.label}
            className="rounded-[18px] bg-[linear-gradient(160deg,rgba(255,255,255,0.82),rgba(248,245,239,0.68))] p-3.5"
          >
            <p className="px-1 text-[10.5px] font-semibold uppercase tracking-[0.22em] text-[var(--color-taupe)]">
              {group.label}
            </p>
            <div className="mt-2 space-y-px">
              {group.slugs.map((slug) => {
                const name = industryNames[slug];
                if (!name) return null;
                return (
                  <Link
                    key={slug}
                    href={`/industries/${slug}`}
                    className="group block rounded-[10px] border border-transparent px-2 py-1.5 transition hover:border-[rgba(17,17,17,0.07)] hover:bg-white"
                  >
                    <p className="text-[13px] font-medium leading-5 text-[var(--color-primary)] transition group-hover:text-[var(--color-cta)]">
                      {name}
                    </p>
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function LocationsMenu({ states }: { states: NavLink[] }) {
  return (
    <div className="w-[min(680px,calc(100vw-2rem))] rounded-[28px] border border-[rgba(17,17,17,0.07)] bg-[rgba(255,255,255,0.98)] p-5 shadow-[0_24px_80px_rgba(17,17,17,0.14)] backdrop-blur-2xl">
      {/* Header strip */}
      <div className="rounded-[20px] bg-[linear-gradient(145deg,rgba(248,245,239,0.96),rgba(238,230,218,0.88))] p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-xs">
            <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[var(--color-taupe)]">
              Nationwide Packaging
            </p>
            <h3 className="mt-2 font-display text-[1.5rem] leading-[0.96] tracking-[-0.035em] text-[var(--color-primary)]">
              Custom packaging for every U.S. state.
            </h3>
          </div>
          <Link
            href="/custom-packaging-usa"
            className="inline-flex shrink-0 items-center gap-2 rounded-full border border-[rgba(17,17,17,0.10)] bg-white px-4 py-2.5 text-[13px] font-semibold text-[var(--color-primary)] transition hover:text-[var(--color-cta)]"
          >
            All 50 States
            <ArrowRight className="size-3.5" />
          </Link>
        </div>
      </div>

      {/* States grid */}
      <div className="mt-4 grid grid-cols-5 gap-1.5">
        {states.map((state) => (
          <Link
            key={state.slug}
            href={`/${state.slug}`}
            className="group rounded-[14px] border border-transparent px-2.5 py-2 transition hover:border-[rgba(17,17,17,0.07)] hover:bg-[rgba(248,245,239,0.80)]"
          >
            <p className="text-[12.5px] font-semibold leading-5 text-[var(--color-primary)] transition group-hover:text-[var(--color-cta)]">
              {state.name}
            </p>
          </Link>
        ))}
      </div>
    </div>
  );
}

function isActivePath(pathname: string, href: string) {
  const normalizedHref = href.replace(/\/$/, "") || "/";
  return pathname === normalizedHref;
}

const navLinkClasses =
  "inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-[13.5px] font-semibold text-[var(--color-primary)] transition hover:bg-[rgba(17,17,17,0.05)] hover:text-[var(--color-cta)]";
