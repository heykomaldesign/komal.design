"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Pill } from "./ui";

const links = [
  { label: "Works", href: "/work" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

const EASE = "ease-[cubic-bezier(0.65,0,0.35,1)]";
const LINK_TEXT = "text-[32px] font-medium leading-[1.15] tracking-[-0.02em]";

export default function Navbar() {
  // Desktop / laptop / tablet: the header is always visible (sticky). Once the page is
  // scrolled it condenses into a floating dark pill, and expands back at the very top.
  const [compact, setCompact] = useState(false);
  // Mobile pill: full width at the top, shrinks to the compact pill once scrolled
  const [scrolling, setScrolling] = useState(false);
  // True whenever the floating header pill sits over a dark section (e.g. Services, Footer)
  const [onDark, setOnDark] = useState(false);
  // Mobile menu: the floating pill expands into a full-screen cover
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const pillRef = useRef<HTMLDivElement>(null);
  // Case study sections shown inside the pill (mobile only)
  const [cs, setCs] = useState<{ show: boolean; active: number; sections: { id: string; label: string }[] }>({
    show: false,
    active: 0,
    sections: [],
  });
  const rowRef = useRef<HTMLDivElement>(null);
  const rowRef2 = useRef<HTMLDivElement>(null); // same links, inside the tablet pill
  const showSections = cs.show && cs.sections.length > 0 && !open;

  useEffect(() => {
    const onCs = (e: Event) => setCs((e as CustomEvent).detail);
    window.addEventListener("cs-nav", onCs);
    return () => window.removeEventListener("cs-nav", onCs);
  }, []);

  // keep the active section link in view inside the horizontally scrolling rows
  useEffect(() => {
    if (!showSections) return;
    [rowRef.current, rowRef2.current].forEach((row) => {
      const el = row?.children[cs.active] as HTMLElement | undefined;
      if (!row || !el) return;
      row.scrollTo({ left: el.offsetLeft - row.clientWidth / 2 + el.clientWidth / 2, behavior: "smooth" });
    });
  }, [cs.active, showSections]);

  // close on navigation
  useEffect(() => setOpen(false), [pathname]);

  // while open: Escape closes it, the page behind can't scroll, pill never auto-hides
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open]);

  useEffect(() => {
    const checkDark = () => {
      const rect = pillRef.current?.getBoundingClientRect();
      const probeY = rect && rect.height > 0 ? rect.top + rect.height / 2 : 38;
      const darkEls = document.querySelectorAll<HTMLElement>("[data-dark-section], .services-box");
      let over = false;
      for (const el of darkEls) {
        const r = el.getBoundingClientRect();
        if (r.top <= probeY && r.bottom >= probeY) {
          over = true;
          break;
        }
      }
      setOnDark(over);
    };

    const onScroll = () => {
      const y = window.scrollY;
      // desktop pill: follows the scroll position (never hides)
      setCompact(y > 16);
      // mobile pill: shrinks once scrolled and stays shrunk; expands only back at the top
      setScrolling(y > 8);
      checkDark();
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", checkDark, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", checkDark);
    };
  }, [pathname]);

  return (
    <>
      {/* Header. On desktop it is a sticky bar that condenses into a floating dark pill
          once the page is scrolled (and expands back at the top). On mobile it only keeps
          its place in the layout (its contents are invisible) — the floating pill below
          replaces it. The header keeps a fixed height so the page never jumps while the
          bar morphs into the pill. */}
      <header
        className={`sticky top-0 z-30 -mb-3 pb-3 pt-4 max-tablet:pt-6 pl-[var(--ink-l,20px)] pr-[var(--ink-r,20px)] transition-[background-color,backdrop-filter] duration-500 max-tablet:bg-transparent tablet:flow-root tablet:pointer-events-none tablet:h-[72px] tablet:pb-0 tablet:pt-0 tablet:pl-[var(--ink-l,var(--gutter,20px))] tablet:pr-[var(--ink-r,var(--gutter,20px))] tablet:ease-[cubic-bezier(0.65,0,0.35,1)] ${
          compact ? "tablet:bg-canvas/0 tablet:backdrop-blur-[0px]" : "tablet:bg-canvas/90 tablet:backdrop-blur-md"
        }`}
      >
        <div
          ref={pillRef}
          className={`flex flex-col tablet:pointer-events-auto tablet:mx-auto tablet:max-w-full tablet:rounded-[28px] tablet:transition-[width,margin,padding,background-color,box-shadow,color] tablet:duration-[600ms] tablet:ease-[cubic-bezier(0.65,0,0.35,1)] motion-reduce:transition-none ${
            compact
              ? onDark
                ? "tablet:mt-3 tablet:w-[900px] tablet:bg-white tablet:px-[10px] tablet:py-[10px] tablet:text-ink tablet:shadow-[0_10px_30px_rgba(0,0,0,0.18)]"
                : "tablet:mt-3 tablet:w-[900px] tablet:bg-black tablet:px-[10px] tablet:py-[10px] tablet:text-white tablet:shadow-[0_10px_30px_rgba(0,0,0,0.18)]"
              : "tablet:mt-5 tablet:w-full tablet:bg-black/0 tablet:px-0 tablet:py-0 tablet:text-ink tablet:shadow-[0_10px_30px_rgba(0,0,0,0)]"
          }`}
        >
          <div className="flex w-full items-center justify-between">
          <div className="flex items-center gap-6 max-tablet:invisible tablet:gap-8">
            <Link
              href="/"
              aria-label="Komal.Design home"
              className={`flex h-[35px] w-[35px] items-center justify-center rounded-[7px] text-[20px] font-medium leading-none text-accent transition-colors duration-500 ${
                compact ? "tablet:bg-[#1c1d21]/0" : "bg-[#1c1d21]"
              }`}
            >
              K
            </Link>

            <nav className="hidden items-center gap-4 t-cta tablet:flex">
              {links.map((l) => (
                <Link key={l.label} href={l.href} className="hover:opacity-60">
                  {l.label}
                </Link>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-4 max-tablet:invisible tablet:gap-6">
            <span
              className={`hidden items-center gap-[6px] t-small transition-colors duration-500 tablet:flex ${
                compact && !onDark ? "text-white/70" : "text-black/70"
              }`}
            >
              <span className="status-dot" />
              Available For Projects
            </span>
            <Pill
              href="/contact"
              className={`transition-colors duration-500 tablet:!h-10 tablet:!px-5 ${
                compact ? "tablet:!bg-accent tablet:!text-black [@media(hover:hover)]:hover:!bg-[#FF5D37]" : ""
              }`}
            >
              Lets Talk
            </Pill>
          </div>
          </div>

          {/* Tablet only: case study section links, tucked into the pill under the main row
              (same idea as the mobile pill). Laptop / desktop use the left column instead. */}
          <div
            aria-hidden={!(showSections && compact)}
            className={`grid transition-[grid-template-rows,opacity] duration-500 ease-out max-tablet:hidden laptop:hidden ${
              showSections && compact ? "grid-rows-[1fr] opacity-100 delay-150" : "pointer-events-none grid-rows-[0fr] opacity-0"
            }`}
          >
            <div className="overflow-hidden">
              <div ref={rowRef2} className="no-scrollbar flex items-center gap-6 overflow-x-auto px-3 pb-1 pt-1">
                {cs.sections.map((x, i) => (
                  <a
                    key={x.id}
                    href={`#${x.id}`}
                    tabIndex={showSections && compact ? 0 : -1}
                    className={`relative shrink-0 whitespace-nowrap py-2 text-[13px] leading-none transition-colors duration-200 ${
                      onDark
                        ? i === cs.active ? "font-medium text-ink" : "text-black/55 hover:text-black"
                        : i === cs.active ? "font-medium text-white" : "text-white/55 hover:text-white"
                    }`}
                  >
                    {x.label}
                    {i === cs.active && <span aria-hidden className="absolute inset-x-0 bottom-0 h-px bg-accent" />}
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile menu — a dark floating pill (logo left, open/close right) that grows
          into a full-screen cover and shrinks back when closed. */}
      <div
        id="mobile-menu"
        className={`fixed z-[60] flex flex-col overflow-hidden transition-[top,left,right,height,border-radius,background-color,color] duration-[450ms] ${EASE} motion-reduce:transition-none tablet:hidden ${
          open
            ? "inset-x-0 top-0 h-dvh rounded-none bg-black text-white"
            : `top-3 ${scrolling ? "left-[16%] right-[16%]" : "left-5 right-5"} ${showSections ? "h-[86px] rounded-[16px]" : "h-[52px] rounded-[26px]"} ${
                onDark ? "bg-white text-ink shadow-[0_10px_30px_rgba(0,0,0,0.18)]" : "bg-black text-white"
              }`
        }`}
      >
        <div
          className={`flex shrink-0 items-center justify-between transition-[height,padding] duration-[650ms] ${EASE} motion-reduce:transition-none ${
            open ? "h-[76px] pl-[9vw] pr-[calc(9vw-7px)]" : "h-[52px] pl-4 pr-3"
          }`}
        >
          <Link
            href="/"
            aria-label="Komal.Design home"
            onClick={() => setOpen(false)}
            className="flex h-[30px] items-center text-[22px] font-medium leading-none text-accent"
          >
            K
          </Link>

          <button
            type="button"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="mobile-menu-list"
            onClick={() => setOpen((v) => !v)}
            className="relative flex h-[32px] w-[32px] shrink-0 items-center justify-center"
          >
            <span
              className={`absolute h-[1.5px] w-[18px] rounded-full transition-transform duration-300 ease-out ${
                !open && onDark ? "bg-black" : "bg-white"
              } ${
                open ? "rotate-45" : "-translate-y-[4px]"
              }`}
            />
            <span
              className={`absolute h-[1.5px] w-[18px] rounded-full transition-transform duration-300 ease-out ${
                !open && onDark ? "bg-black" : "bg-white"
              } ${
                open ? "-rotate-45" : "translate-y-[4px]"
              }`}
            />
          </button>
        </div>

        {/* Section links — slide in under the logo row once the case study content is reached */}
        <div
          ref={rowRef}
          aria-hidden={!showSections}
          className={`no-scrollbar relative flex shrink-0 items-center gap-5 overflow-x-auto px-4 transition-opacity duration-300 ${
            showSections ? "opacity-100 delay-150" : "pointer-events-none absolute inset-x-0 top-[52px] opacity-0"
          }`}
        >
          {cs.sections.map((x, i) => (
            <a
              key={x.id}
              href={`#${x.id}`}
              tabIndex={showSections ? 0 : -1}
              className={`relative shrink-0 whitespace-nowrap py-2 text-[12px] leading-none transition-colors duration-200 ${
                i === cs.active ? "font-medium text-white" : "text-white/55"
              }`}
            >
              {x.label}
              {i === cs.active && <span aria-hidden className="absolute inset-x-0 bottom-0 h-px bg-accent" />}
            </a>
          ))}
        </div>

        <nav
          id="mobile-menu-list"
          aria-label="Main"
          aria-hidden={!open}
          className={`px-[9vw] pt-7 transition-opacity motion-reduce:transition-none ${
            open ? "opacity-100 delay-200 duration-300" : "pointer-events-none opacity-0 duration-150"
          }`}
        >
          <ul className="flex flex-col border-t border-white/20">
            {links.map((l, i) => {
              const active =
                pathname === l.href || (l.href !== "/" && pathname.startsWith(l.href));
              return (
                <li
                  key={l.label}
                  className={`border-b border-white/20 transition-[opacity,transform] ${
                    open
                      ? "translate-y-0 opacity-100 duration-500"
                      : "translate-y-3 opacity-0 duration-150"
                  } motion-reduce:transition-none`}
                  style={{ transitionDelay: open ? `${320 + i * 80}ms` : "0ms" }}
                >
                  <Link
                    href={l.href}
                    tabIndex={open ? 0 : -1}
                    onClick={() => setOpen(false)}
                    className="flex items-start gap-5 py-[14px]"
                  >
                    <span
                      aria-hidden
                      className={`mt-[6px] w-[22px] shrink-0 text-[11px] font-normal leading-none ${
                        active ? "text-white" : "text-white/60"
                      }`}
                    >
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className={`${LINK_TEXT} ${active ? "text-white" : "text-[#a3a6ae]"}`}>
                      {l.label}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Lets Talk — sits at the bottom of the cover */}
        <div
          className={`mt-auto px-[9vw] pb-[max(24px,env(safe-area-inset-bottom))] transition-[opacity,transform] motion-reduce:transition-none ${
            open
              ? "translate-y-0 opacity-100 delay-500 duration-500"
              : "pointer-events-none translate-y-3 opacity-0 duration-150"
          }`}
        >
          <Link
            href="/contact"
            tabIndex={open ? 0 : -1}
            onClick={() => setOpen(false)}
            className="flex h-[56px] items-center justify-between rounded-full bg-accent pl-6 pr-[11px] text-[17px] font-medium leading-none tracking-[-0.01em] text-black"
          >
            Lets Talk
            <span
              aria-hidden
              className="flex h-[34px] w-[34px] items-center justify-center rounded-full border border-black/80"
            >
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 8h10M9 4l4 4-4 4" />
              </svg>
            </span>
          </Link>
        </div>
      </div>
    </>
  );
}
