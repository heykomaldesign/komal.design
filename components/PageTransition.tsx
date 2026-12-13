"use client";

import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { gsap, ScrollTrigger } from "@/lib/gsap";

const LABELS: Record<string, string> = {
  "/": "Home",
  "/work": "Works",
  "/about": "About",
  "/contact": "Contact",
};

/**
 * Page transition: a curtain rises from the bottom and covers the screen, the
 * new page loads underneath it, then the curtain keeps going up and off the top
 * to reveal the new page. Intercepts clicks on internal links (navbar, footer,
 * buttons, project cards) — no per-link changes needed. Skipped for
 * prefers-reduced-motion, new-tab / modified clicks and same-page links.
 */
export default function PageTransition() {
  const router = useRouter();
  const pathname = usePathname();

  const curtain = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);
  const busy = useRef(false);
  const waiting = useRef(false); // covered, waiting for the new route to render
  const fallback = useRef<number | undefined>(undefined);

  const reveal = () => {
    const el = curtain.current;
    if (!el || !waiting.current) return;
    waiting.current = false;
    window.clearTimeout(fallback.current);

    // new page is under the curtain: start at the top (or at its #hash section)
    const hash = window.location.hash;
    const target = hash.length > 1 ? document.getElementById(hash.slice(1)) : null;
    if (target) {
      const header = document.querySelector("header");
      const offset = header ? header.getBoundingClientRect().height : 64;
      const top = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top: Math.max(0, top), left: 0, behavior: "instant" as ScrollBehavior });
    } else {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
    }
    ScrollTrigger.refresh();

    // let the new page paint once, then lift the curtain off the top
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        if (label.current) {
          gsap.to(label.current, { opacity: 0, y: -24, duration: 0.35, ease: "power2.in" });
        }
        gsap.to(el, {
          y: -window.innerHeight * 1.15,
          duration: 0.9,
          ease: "power3.inOut",
          onComplete: () => {
            gsap.set(el, { display: "none" });
            busy.current = false;
          },
        });
      }),
    );
  };

  // new route rendered → lift the curtain
  useEffect(() => {
    reveal();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  useEffect(() => {
    const el = curtain.current;
    if (!el) return;

    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a");
      if (!a) return;
      if (a.target && a.target !== "_self") return;
      if (a.hasAttribute("download")) return;

      const raw = a.getAttribute("href");
      if (!raw || raw === "#") return;
      let url: URL;
      try {
        url = new URL(a.href, window.location.href);
      } catch {
        return;
      }
      if (url.origin !== window.location.origin) return; // mailto:, external…
      if (url.pathname === window.location.pathname) return; // same page → normal / SmoothAnchors
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      e.preventDefault(); // stops next/link from navigating on its own
      if (busy.current) return;
      busy.current = true;

      const to = url.pathname + url.search + url.hash;
      router.prefetch(url.pathname);
      if (label.current) {
        label.current.textContent = LABELS[url.pathname] ?? "";
        gsap.set(label.current, { opacity: 0, y: 24 });
      }

      gsap.set(el, { display: "block", y: window.innerHeight * 1.15 });
      const tl = gsap.timeline({
        onComplete: () => {
          waiting.current = true;
          router.push(to, { scroll: false });
          // safety net: never leave the screen covered
          fallback.current = window.setTimeout(reveal, 4000);
        },
      });
      tl.to(el, { y: 0, duration: 0.8, ease: "power3.inOut" }, 0);
      if (label.current) {
        tl.to(label.current, { opacity: 1, y: 0, duration: 0.5, ease: "power3.out" }, 0.35);
      }
    };

    document.addEventListener("click", onClick, true);
    return () => {
      document.removeEventListener("click", onClick, true);
      window.clearTimeout(fallback.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router]);

  return (
    <div
      ref={curtain}
      aria-hidden
      className="fixed inset-0 z-[100] hidden bg-[#FF5D37] will-change-transform"
    >
      {/* curved leading edges (top while rising, bottom while leaving) */}
      <div className="absolute inset-x-0 bottom-full h-[12vh] bg-[#FF5D37] [border-radius:50%_50%_0_0/100%_100%_0_0]" />
      <div className="absolute inset-x-0 top-full h-[12vh] bg-[#FF5D37] [border-radius:0_0_50%_50%/0_0_100%_100%]" />
      <div className="flex h-full items-center justify-center">
        <span
          ref={label}
          className="text-[clamp(40px,8vw,120px)] laptop:max-desktop:text-[40px] font-medium leading-none tracking-[-0.03em] text-black opacity-0"
        />
      </div>
    </div>
  );
}
