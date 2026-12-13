"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { Em, Lines } from "./ui";

// Letter-by-letter "train" reveal, tied to scroll while the section is pinned.
// A band of bright-orange letters travels through the text:
//   light orange (waiting) -> ramps up to bright orange -> holds -> trails off to black.
const COLOR_START = "#FCA182"; // light orange (not reached yet)
const COLOR_ACTIVE = "#FE4900"; // bright orange (the train)
const COLOR_DONE = "#000000"; // black (already passed)

const LEAD = 1.5; // letters over which light orange ramps up to bright orange (short, near-sharp front edge)
const HOLD = 6; // letters that stay fully bright orange
const TRAIL = 3; // letters over which bright orange fades to dark
const BUBBLE = 1.2; // how much a letter swells while the train is on it (1 = no swell)
const TILT = 9; // max random rotation (deg) of a letter while the train is on it
const JIT_Y = 0.07; // max random vertical shift (em)
const JIT_X = 0.025; // max random horizontal shift (em)
const PIN_LENGTH = 2.2; // how long the section stays pinned, in viewport heights

const hexToRgb = (h: string): [number, number, number] => [
  parseInt(h.slice(1, 3), 16),
  parseInt(h.slice(3, 5), 16),
  parseInt(h.slice(5, 7), 16),
];
const C_START = hexToRgb(COLOR_START);
const C_ACTIVE = hexToRgb(COLOR_ACTIVE);
const C_DONE = hexToRgb(COLOR_DONE);

const mix = (a: number[], b: number[], t: number) =>
  `rgb(${Math.round(a[0] + (b[0] - a[0]) * t)},${Math.round(a[1] + (b[1] - a[1]) * t)},${Math.round(a[2] + (b[2] - a[2]) * t)})`;

/** Colour of a letter that the train head has passed by `d` letters (negative = not yet reached). */
function colorAt(d: number) {
  if (d <= -LEAD) return COLOR_START;
  if (d < 0) return mix(C_START, C_ACTIVE, (d + LEAD) / LEAD);
  if (d < HOLD) return COLOR_ACTIVE;
  if (d < HOLD + TRAIL) return mix(C_ACTIVE, C_DONE, (d - HOLD) / TRAIL);
  return COLOR_DONE;
}

/**
 * How "active" a letter is (0–1) when the train head has passed it by `d` letters:
 * eases in as the band reaches it, stays 1 inside the band, eases back to 0 as it leaves.
 * Drives the swell and the random tilt/jitter so every letter returns to its place.
 */
function envAt(d: number) {
  let t = 0;
  if (d <= -LEAD) t = 0;
  else if (d < 0) t = (d + LEAD) / LEAD;
  else if (d < HOLD) t = 1;
  else if (d < HOLD + TRAIL) t = 1 - (d - HOLD) / TRAIL;
  return t * t * (3 - 2 * t); // smoothstep -> soft, bubble-like
}

// small seeded PRNG so each letter gets the same "random" wobble every time (reversible on scroll)
function seeded(seed: number) {
  let a = seed + 1;
  return () => {
    a = (a * 1664525 + 1013904223) % 4294967296;
    return a / 4294967296;
  };
}

/** Splits a string into words made of individual letters the scroll animation can colour. */
export function Words({ text }: { text: string }) {
  const words = text.split(" ").filter(Boolean);
  return (
    <>
      {words.map((w, i) => (
        <span key={i}>
          <span className="inline-block whitespace-nowrap">
            {Array.from(w).map((c, j) => (
              <span key={j} className="reveal-char inline-block" style={{ color: COLOR_START, transformOrigin: "50% 65%" }}>
                {c}
              </span>
            ))}
          </span>
          {i < words.length - 1 ? " " : null}
        </span>
      ))}
    </>
  );
}

/** The full stop that is also part of the reveal. */
export function RevealDot() {
  return (
    <span className="reveal-char inline-block" style={{ color: COLOR_START, transformOrigin: "50% 65%" }}>
      .
    </span>
  );
}

const HOME_ARIA =
  "Design on the web isn't static anymore. Today's brands need direction, energy, meaning and personality.";
const HOME_PARAGRAPH =
  "I bring strategy and creativity together to build digital experiences that connect\nwith people and move businesses forward.";

/**
 * Pinned scroll-reveal statement (orange "train" through the heading).
 * Without props it renders the home-page statement; pass `heading` (built from <Words/> + <RevealDot/>),
 * `ariaLabel` and `paragraph` to reuse the exact same animation elsewhere.
 */
export default function Statement({
  heading,
  ariaLabel = HOME_ARIA,
  paragraph = HOME_PARAGRAPH,
  plainOnMobile = false,
}: {
  heading?: ReactNode;
  ariaLabel?: string;
  paragraph?: string;
  /** Mobile only: drops the white card (bg + border) and left-aligns the text; desktop/tablet unchanged. */
  plainOnMobile?: boolean;
} = {}) {
  const sectionRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const paraRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const heading = headingRef.current;
    const para = paraRef.current;
    if (!section || !heading || !para) return;

    const chars = Array.from(heading.querySelectorAll<HTMLElement>(".reveal-char"));
    const N = chars.length;
    const headerH = () =>
      document.querySelector("header")?.getBoundingClientRect().height ?? 0;
    const mm = gsap.matchMedia();

    // Stable viewport height. On phones window.innerHeight changes every time the
    // browser's address bar shows/hides while scrolling, which made the pin
    // measurements go stale (section overlapping the next one until a scroll
    // "fixed" it). 100lvh (large viewport) never changes with the address bar,
    // and equals innerHeight on desktop, so desktop/laptop are unaffected.
    const probe = document.createElement("div");
    probe.setAttribute("aria-hidden", "true");
    probe.style.cssText =
      "position:fixed;left:0;top:0;width:0;height:100vh;height:100lvh;visibility:hidden;pointer-events:none";
    document.body.appendChild(probe);
    const vh = () => probe.offsetHeight || window.innerHeight;

    // The section fills the screen below the sticky header (so the white card
    // reaches the bottom while pinned, with no grey gap under it).
    const fit = () => {
      section.style.minHeight = `${Math.round(vh() - headerH())}px`;
    };
    fit();
    ScrollTrigger.addEventListener("refreshInit", fit);
    window.addEventListener("resize", fit);

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      // The section pins under the sticky header as soon as it arrives. While
      // pinned, the orange "train" travels letter by letter through the text,
      // then the paragraph fades up; afterwards the section is released and
      // scrolls away. Scrubbed, so it reverses on the way back up.
      const train = { pos: -LEAD };
      const last: string[] = new Array(N).fill("");
      const lastEnv: number[] = new Array(N).fill(0);
      // fixed random wobble per letter: rotation (deg), x / y shift (em)
      const wobble = chars.map((_, i) => {
        const rnd = seeded(i * 7919);
        return {
          r: (rnd() * 2 - 1) * TILT,
          x: (rnd() * 2 - 1) * JIT_X,
          y: (rnd() * 2 - 1) * JIT_Y,
        };
      });
      const render = () => {
        for (let i = 0; i < N; i++) {
          const d = train.pos - i;
          const c = colorAt(d);
          if (c !== last[i]) {
            chars[i].style.color = c;
            last[i] = c;
          }
          const e = Math.round(envAt(d) * 1000) / 1000;
          if (e !== lastEnv[i]) {
            const w = wobble[i];
            chars[i].style.transform =
              e === 0
                ? ""
                : `translate(${(w.x * e).toFixed(4)}em, ${(w.y * e).toFixed(4)}em) rotate(${(w.r * e).toFixed(2)}deg) scale(${(1 + (BUBBLE - 1) * e).toFixed(3)})`;
            lastEnv[i] = e;
          }
        }
      };
      render();

      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: section,
          start: () => `top ${headerH()}px`,
          end: () => `+=${Math.round(vh() * PIN_LENGTH)}`,
          pin: true,
          anticipatePin: 1,
          scrub: 0.5,
          invalidateOnRefresh: true,
        },
      });

      // head travels from "before the first letter" to "past the last letter + hold + trail"
      tl.fromTo(
        train,
        { pos: -LEAD },
        { pos: N - 1 + HOLD + TRAIL + 1, duration: 1, onUpdate: render }
      );
      // paragraph fades up as the train reaches the end
      tl.fromTo(
        para,
        { opacity: 0, y: 24 },
        { opacity: 1, y: 0, duration: 0.14, ease: "power2.out" },
        ">-0.08"
      );
      // short hold so the finished state is visible before the section is released
      tl.to({}, { duration: 0.06 });
    });

    mm.add("(prefers-reduced-motion: reduce)", () => {
      chars.forEach((c) => (c.style.color = COLOR_DONE));
    });

    document.fonts?.ready.then(() => ScrollTrigger.refresh());
    return () => {
      ScrollTrigger.removeEventListener("refreshInit", fit);
      window.removeEventListener("resize", fit);
      probe.remove();
      section.style.minHeight = "";
      mm.revert();
    };
  }, []);

  return (
    <section ref={sectionRef} className="flex flex-col px-5 py-8">
      <div className={`flex min-h-[350px] flex-1 flex-col items-center justify-center rounded-[18px] border border-line bg-white px-6 py-14 text-center tablet:min-h-[350px] tablet:py-24${plainOnMobile ? " max-tablet:items-start max-tablet:border-transparent max-tablet:bg-transparent max-tablet:px-0 max-tablet:text-left" : ""}`}>
        <h2
          ref={headingRef}
          aria-label={ariaLabel}
          className="t-h1 font-semibold min-[1024px]:whitespace-nowrap"
                 >
          {heading ?? (
            <>
              <Words text="Design on the web isn't static anymore." />{" "}
              <br className="max-tablet:hidden" />
              <Words text="Today's brands" />{" "}
              <Em weight={500}>
                <Words text="need direction, energy," />{" "}
                <br className="max-tablet:hidden" />
                <Words text="meaning and personality" />
              </Em>
              <span className="reveal-char inline-block" style={{ color: COLOR_START, transformOrigin: "50% 65%" }}>.</span>
            </>
          )}
        </h2>

        <p
          ref={paraRef}
          className="t-body mt-6 max-w-[430px] text-black/65 min-[1024px]:max-w-none"
        >
          <Lines text={paragraph} />
        </p>
      </div>
    </section>
  );
}
