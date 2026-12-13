"use client";

import { useEffect, useRef } from "react";
import ImageWheel from "./ImageWheel";
import { Em, Lines, Pill, Wordmark } from "./ui";

export default function Hero() {
  const markRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);

  // Cover effect: the KOMAL.DESIGN wordmark stays put (CSS `position: sticky`)
  // while the hero card scrolls up over it. Pure CSS = nothing to get out of
  // sync on font load / resize. Only the sticky `top` (= the header's height,
  // i.e. where the wordmark naturally rests) is set from JS.
  useEffect(() => {
    const mark = markRef.current;
    const header = document.querySelector("header");
    if (!mark || !header) return;

    const setTop = () => {
      const mb = parseFloat(getComputedStyle(header).marginBottom) || 0;
      mark.style.top = `${header.offsetHeight + mb}px`;
      // Everything above the card (header + wordmark + gaps), so the card can
      // fill exactly the rest of the first screen — see .hero-card in globals.css
      const card = cardRef.current;
      if (card) {
        const top = card.getBoundingClientRect().top + window.scrollY;
        card.style.setProperty("--hero-top", `${top}px`);
      }
    };
    setTop();
    const ro = new ResizeObserver(setTop);
    ro.observe(header);
    ro.observe(mark);
    window.addEventListener("resize", setTop);
    document.fonts?.ready.then(setTop);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", setTop);
    };
  }, []);

  return (
    <section className="px-5">
      {/* Ghost wordmark (sticky — the card slides over it) */}
      <div ref={markRef} id="hero-wordmark" className="top-14 pt-7 motion-safe:sticky tablet:pt-4">
        <Wordmark className="text-ghost" dotClassName="bg-accent" syncHeader animate />
      </div>

      {/* Hero card — sits above the wordmark so it slides over it */}
      <div
        ref={cardRef}
        id="hero-card"
        className="hero-card relative z-10 mt-5 flex flex-col rounded-[18px] border border-line bg-white p-5 max-tablet:pt-10 tablet:mt-6 tablet:p-[clamp(20px,2.5vw,36px)]"
      >
        {/* Sizes below are Figma values, scaled with the viewport (1440px = Figma size) */}
        <div className="grid flex-1 content-end items-end gap-8 laptop:grid-cols-[minmax(0,1fr)_37.5%] laptop:gap-[1.7vw]">
          <div>
            <h1 className="t-h1 font-semibold min-[1024px]:whitespace-nowrap">
              Good design makes{" "}
              <br className="hidden min-[1024px]:block" />
              brands{" "}
              <br className="hidden tablet:max-laptop:block" />
              <Em>impossible to ignore.</Em>
            </h1>

            <p className="t-body mt-5 max-w-[350px] text-black/70 tablet:mt-[clamp(10px,1.1vw,16px)] tablet:max-laptop:max-w-[min(480px,100%)] laptop:max-w-[min(580px,45.3vw)]">
              <Lines
                text={"With 4 years of experience in UI/UX design, web design, and development, I\ncreate user-focused digital experiences that help businesses strengthen their\nbrands and achieve their goals."}
              />
            </p>

            <div className="mt-4 flex gap-2 tablet:mb-[90px] laptop:mb-[40px] desktop:mb-[90px] tablet:mt-[clamp(10px,1.1vw,16px)] tablet:gap-[10px]">
              <Pill href="/about">
                About me
              </Pill>
              <Pill
                href="/work"
                variant="outline"
              >
                Work
              </Pill>
            </div>
          </div>

          <div
            id="hero-video-slot"
            className="relative aspect-[1.362/1] w-full overflow-hidden rounded-[10px]"
          >
            {/* 3D image wheel (replaces the video): turns slowly, hover / tap reveals the front image. No scroll animation. */}
            <ImageWheel />
          </div>
        </div>
      </div>
    </section>
  );
}
