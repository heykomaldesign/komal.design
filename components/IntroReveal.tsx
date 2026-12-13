"use client";

import { useEffect, useRef } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";

/**
 * Page-load intro for a hero section.
 *  1. [data-intro] elements (photo + heading) fade up together, after a short delay
 *  2. [data-intro-line] elements (sub-heading lines) fade in slowly, one after another
 * Everything starts hidden through the .intro-hide class, so nothing flashes before the animation.
 *
 * `scroll` mode (for sections further down the page): the same two-step reveal plays when each
 * [data-intro-group] scrolls into view (once), instead of on page load.
 */
export default function IntroReveal({
  children,
  className,
  scroll = false,
  id,
}: {
  children: React.ReactNode;
  className?: string;
  scroll?: boolean;
  id?: string;
}) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      if (scroll) {
        const groups = gsap.utils.toArray<HTMLElement>("[data-intro-group]", root);
        groups.forEach((g) => {
          const gBlocks = gsap.utils.toArray<HTMLElement>("[data-intro]", g);
          const gLines = gsap.utils.toArray<HTMLElement>("[data-intro-line]", g);
          const gt = gsap.timeline({
            defaults: { ease: "power3.out" },
            scrollTrigger: { trigger: g, start: "top 85%", once: true },
          });
          gt.fromTo(
            gBlocks,
            { opacity: 0, y: 28 },
            { opacity: 1, y: 0, duration: 0.7, clearProps: "transform" },
            0,
          );
          gt.fromTo(
            gLines,
            { opacity: 0 },
            { opacity: 1, duration: 1, stagger: 0.28, ease: "power1.inOut" },
            0.4,
          );
        });
        document.fonts?.ready.then(() => ScrollTrigger.refresh());
        return;
      }

      const blocks = gsap.utils.toArray<HTMLElement>("[data-intro]", root);
      const lines = gsap.utils.toArray<HTMLElement>("[data-intro-line]", root);

      const tl = gsap.timeline({ paused: true, defaults: { ease: "power3.out" } });
      tl.fromTo(
        blocks,
        { opacity: 0, y: 28 },
        { opacity: 1, y: 0, duration: 0.7, clearProps: "transform" },
        0.3,
      );
      tl.fromTo(
        lines,
        { opacity: 0 },
        { opacity: 1, duration: 1, stagger: 0.28, ease: "power1.inOut" },
        0.8,
      );

      // wait for the fonts so the text does not jump, but never wait longer than 600ms
      let started = false;
      const play = () => {
        if (started) return;
        started = true;
        tl.play();
      };
      const fallback = window.setTimeout(play, 600);
      document.fonts?.ready.then(() => {
        window.clearTimeout(fallback);
        play();
      }) ?? play();
    }, root);

    return () => ctx.revert();
  }, [scroll]);

  return (
    <section ref={ref} id={id} className={className}>
      {children}
    </section>
  );
}
