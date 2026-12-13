"use client";

import { useEffect, useRef } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { Em } from "./ui";

const steps = [
  {
    n: "Stage One",
    title: "Understand",
    desc: "Every good project starts with the right questions. I learn about your business, audience, goals, and challenges before jumping into solutions.",
  },
  {
    n: "Stage Two",
    title: "Strategy",
    desc: "Define the direction, establish priorities, and create a clear roadmap that connects the creative vision with your business objectives.",
  },
  {
    n: "Stage Three",
    title: "Design",
    desc: "Ideas take shape through research, exploration, wireframes, and visual design. Every decision is made with purpose.",
  },
  {
    n: "Stage Four",
    title: "Development",
    desc: "The approved designs are brought to life through responsive development, thoughtful interactions, and attention to detail.",
  },
  {
    n: "Stage Five",
    title: "Testing & Hand off",
    desc: "Refine, test, and review the experience to ensure everything works as intended before the final handoff.",
  },
];

// Padding above/below the stage label. The visible "strip" of a stacked card
// is label height + 2 * TITLE_PAD.
const TITLE_PAD = 14;
// Scroll distance (in viewport heights) it takes for ONE card to slide in.
const SCROLL_PER_CARD = 0.55;
// Hold (in "card units") while the section is frozen before the first card moves.
const HOLD = 0.5;

export default function Process() {
  const sectionRef = useRef<HTMLElement>(null);
  const listRef = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const list = listRef.current;
    if (!section || !list) return;

    const cards = Array.from(list.querySelectorAll<HTMLElement>("[data-card]"));
    const header = document.querySelector("header");

    const mm = gsap.matchMedia();

    // Pin on every screen size (short laptops, phones with browser toolbars,
    // landscape...). Short screens get compact cards so the section still fits.
    // Only users who asked the OS for reduced motion get a plain list.
    mm.add(
      "(prefers-reduced-motion: no-preference)",
      () => {
        const strip = () => {
          const label = list.querySelector<HTMLElement>("[data-stage]");
          return Math.ceil((label?.offsetHeight ?? 20) + TITLE_PAD * 2);
        };
        const cardH = () => Math.max(...cards.map((c) => c.offsetHeight));

        const place = () => {
          const st = strip();
          gsap.set(list, {
            position: "relative",
            height: (cards.length - 1) * st + cardH(),
            overflow: "hidden",
          });
          cards.forEach((c, i) => {
            gsap.set(c, {
              position: "absolute",
              left: 0,
              right: 0,
              top: i * st,
              zIndex: i + 1,
            });
          });
        };

        // Stack layout: every card absolutely positioned, each one `strip` lower.
        // If the pinned section is taller than the visible screen, drop the cards'
        // min-height so the whole stack fits.
        const layout = () => {
          gsap.set(cards, { clearProps: "minHeight" });
          place();
          const avail = window.innerHeight - (header?.offsetHeight ?? 64);
          if (section.offsetHeight > avail) {
            gsap.set(cards, { minHeight: 0 });
            place();
          }
        };
        layout();

        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: section,
            start: () => `top ${header?.offsetHeight ?? 64}px`,
            end: () =>
              `+=${(HOLD + cards.length - 1) * SCROLL_PER_CARD * window.innerHeight}`,
            pin: true,
            scrub: 0.5,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onRefreshInit: layout,
          },
        });

        // Frozen first: nothing moves for a moment
        tl.to({}, { duration: HOLD });

        cards.forEach((card, i) => {
          if (i === 0) return;
          const t = HOLD + (i - 1);
          // slide in from below the list
          tl.fromTo(
            card,
            { y: () => list.offsetHeight - i * strip() },
            { y: 0, duration: 1 },
            t
          );
        });
      }
    );

    document.fonts?.ready.then(() => ScrollTrigger.refresh());
    return () => mm.revert();
  }, []);

  return (
    <section ref={sectionRef} id="about" className="px-5 py-6">
      <div className="px-5 pb-8 pt-10 tablet:px-[30px]">
        <div className="flex flex-col justify-between gap-6 tablet:flex-row tablet:items-start">
          <h2 className="t-h2 font-semibold">
            You bring the vision.
            <br />
            <Em>I&apos;ll help bring it to life</Em>
          </h2>
        </div>

        <ol ref={listRef} className="mt-10 tablet:mt-14">
          {steps.map((s, i) => (
            <li
              key={s.n}
              data-card
              className="relative grid min-h-[150px] grid-cols-1 items-start gap-4 bg-canvas pb-6 tablet:min-h-[170px] tablet:grid-cols-[56fr_44fr] tablet:gap-0"
            >
              {/* static grey divider line */}
              <span
                aria-hidden
                className="absolute left-0 right-0 top-0 h-px bg-line"
              />

              {/* Heading: masked so it can pop up from below */}
              <div
                data-title
                className="overflow-hidden pb-[0.14em]"
                style={{ marginBottom: "-0.14em", paddingTop: TITLE_PAD }}
              >
                <span data-title-inner className="block">
                  <span data-stage className="t-body-sm block text-accent">{s.n}</span>
                  <h3 className="t-h2 mt-3 desktop:text-[60px] desktop:leading-[61px]">
                    <Em>{s.title}</Em>
                  </h3>
                </span>
              </div>

              <div
                data-body
                className="flex items-start tablet:pt-[58px]" // 58 = TITLE_PAD (14) + 44, desktop only
              >
                <p data-body-in className="t-body-sm max-w-[340px] text-black/75 tablet:max-w-[680px]">
                  {s.desc}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
