"use client";

import { useEffect } from "react";

/**
 * Smooth-scrolls in-page nav links (#works, #services, … and Home "/") and
 * lands the section just under the sticky navbar instead of hard-jumping.
 */
export default function SmoothAnchors() {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a");
      if (!a) return;
      const href = a.getAttribute("href") || "";
      const onHome = window.location.pathname === "/";
      // "/#works" while already on the home page behaves like "#works"
      const hash = href.startsWith("/#") && onHome ? href.slice(1) : href;
      const isHome = href === "/" && onHome;
      const isHash = hash.length > 1 && hash.startsWith("#");
      if (!isHome && !isHash) return;

      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const behavior: ScrollBehavior = reduce ? "auto" : "smooth";
      e.preventDefault();

      if (isHome) {
        window.scrollTo({ top: 0, behavior });
        history.pushState(null, "", "/");
        return;
      }

      const target = document.getElementById(hash.slice(1));
      if (!target) return;
      const header = document.querySelector("header");
      let offset = header ? header.getBoundingClientRect().height : 64;
      // mobile: clear the black pill (it is taller while it shows the section links)
      const pill = document.getElementById("mobile-menu");
      if (pill && window.innerWidth < 769) offset = Math.max(offset, 12 + 84 + 12);
      const top = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top: Math.max(0, top), behavior });
      history.pushState(null, "", hash);
    };

    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  return null;
}
