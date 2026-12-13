"use client";

import { useEffect } from "react";
import { ScrollTrigger } from "@/lib/gsap";

/**
 * Keeps every pinned (GSAP ScrollTrigger) section measured correctly.
 *
 * Pins are measured once on load. If anything above them changes height
 * afterwards (fonts, images, text re-wrapping, the mobile address bar...) the
 * stored positions go stale and pinned sections overlap the next section until
 * the user scrolls enough to trigger a refresh. This re-measures whenever the
 * page height actually changes, and once everything has finished loading.
 */
export default function ScrollRefresh() {
  useEffect(() => {
    let timer: number | undefined;
    let refreshing = false;
    let lastH = document.body.offsetHeight;

    const schedule = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => ScrollTrigger.refresh(), 150);
    };

    const onInit = () => {
      refreshing = true;
    };
    const onDone = () => {
      refreshing = false;
      lastH = document.body.offsetHeight;
    };
    ScrollTrigger.addEventListener("refreshInit", onInit);
    ScrollTrigger.addEventListener("refresh", onDone);

    // page height changed for real (not because of our own refresh)
    const ro = new ResizeObserver(() => {
      if (refreshing) return;
      const h = document.body.offsetHeight;
      if (Math.abs(h - lastH) > 1) {
        lastH = h;
        schedule();
      }
    });
    ro.observe(document.body);

    window.addEventListener("load", schedule);
    window.addEventListener("pageshow", schedule);
    document.fonts?.ready.then(schedule);

    return () => {
      window.clearTimeout(timer);
      ro.disconnect();
      ScrollTrigger.removeEventListener("refreshInit", onInit);
      ScrollTrigger.removeEventListener("refresh", onDone);
      window.removeEventListener("load", schedule);
      window.removeEventListener("pageshow", schedule);
    };
  }, []);

  return null;
}
