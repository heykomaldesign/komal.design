"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Em, Lines } from "./ui";
import { getProject, slugify } from "@/lib/projects";

/** Case studies not live yet: set to true to bring back the "Read case study" links. */
const CASE_STUDIES_LIVE = false;

type Item = {
  brand: string;
  image: string;
  title: string;
  quote: string;
  name: string;
  role: string;
  tall?: boolean; // taller photo frame on mobile (narrow portrait whose logo would otherwise be cropped)
};

// Dummy copy for title/quote — swap with real testimonials later
const TITLE = "From startup to space";
// "\n" = line break on desktop (matches the Figma line breaks); a plain space on mobile
const QUOTE =
  "They’ve been incredible at capturing the\ncore of our mission and turning it into\na perfectly represented creative direction.";

const items: Item[] = [
  {
    brand: "Catalyx",
    image: "/images/clients/catalyx.jpg",
    title: TITLE,
    quote: QUOTE,
    name: "Rifath Shaarook",
    role: "Co-Founder & CEO",
  },
  {
    brand: "Culturex",
    image: "/images/clients/culturex.jpg",
    title: TITLE,
    quote: QUOTE,
    name: "Kashyap Sanghani",
    role: "Head of Marketing",
  },
  {
    brand: "Mecnex",
    image: "/images/clients/mecnex.jpg",
    title: TITLE,
    quote: QUOTE,
    name: "Bilal Ahmed",
    role: "Founder & CEO",
    tall: true,
  },
];

export default function Testimonials() {
  const [active, setActive] = useState(0);
  // On mobile every card is always open and stacked (CSS does the layout); this only fixes a11y attrs
  const [isMobile, setIsMobile] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 575.98px)");
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  const trackRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLElement | null)[]>([]);
  const first = useRef(true);
  // Mouse drag-to-scroll state (touch / trackpad already scroll natively)
  const drag = useRef({ down: false, moved: false, startX: 0, startLeft: 0 });

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    const track = trackRef.current;
    if (!track) return;
    drag.current = {
      down: true,
      moved: false,
      startX: e.clientX,
      startLeft: track.scrollLeft,
    };
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    const track = trackRef.current;
    if (!d.down || !track) return;
    const dx = e.clientX - d.startX;
    if (!d.moved && Math.abs(dx) > 5) {
      d.moved = true;
      track.setPointerCapture(e.pointerId);
      track.style.cursor = "grabbing";
    }
    if (d.moved) track.scrollLeft = d.startLeft - dx;
  };

  const endDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    const track = trackRef.current;
    if (!drag.current.down || !track) return;
    drag.current.down = false;
    track.style.cursor = "";
    if (track.hasPointerCapture(e.pointerId)) {
      track.releasePointerCapture(e.pointerId);
    }
  };

  // A drag should not count as a click on a card
  const onClickCapture = (e: React.MouseEvent<HTMLDivElement>) => {
    if (drag.current.moved) {
      e.preventDefault();
      e.stopPropagation();
      drag.current.moved = false;
    }
  };

  // After the card has finished growing, make sure it is fully in view
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const t = setTimeout(() => {
      const track = trackRef.current;
      const card = cardRefs.current[active];
      if (!track || !card) return;
      const pad = 24;
      const left = card.offsetLeft - pad;
      const right = card.offsetLeft + card.offsetWidth + pad;
      if (left < track.scrollLeft) {
        track.scrollTo({ left, behavior: "smooth" });
      } else if (right > track.scrollLeft + track.clientWidth) {
        track.scrollTo({
          left: right - track.clientWidth,
          behavior: "smooth",
        });
      }
    }, 520);
    return () => clearTimeout(t);
  }, [active]);

  return (
    <section className="py-8 [--ts:1] min-[1920px]:[--ts:1.2] min-[2560px]:[--ts:1.5]">
      <h2 className="t-h2 px-5 font-semibold">
        Meet the <Em>clients</Em>
      </h2>
      <p className="t-body-lg mt-3 max-w-[360px] px-5 text-black/65 tablet:mt-4 tablet:max-w-[none]">
        <Lines at="xl" text={"Brands and teams I have designed for: in-house, with\nagencies and as a freelancer."} />
      </p>

      <div
        ref={trackRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onClickCapture={onClickCapture}
        onDragStart={(e) => e.preventDefault()}
        className="no-scrollbar mt-8 flex select-none items-start gap-[6px] overflow-x-auto px-5 max-tablet:flex-col max-tablet:items-stretch max-tablet:gap-3 max-tablet:overflow-visible tablet:mt-10"
      >
        {items.map((it, i) => {
          const isOpen = active === i;
          return (
            <article
              key={i}
              ref={(el) => {
                cardRefs.current[i] = el;
              }}
              role={isMobile ? undefined : "button"}
              tabIndex={isMobile ? undefined : 0}
              aria-expanded={isMobile ? undefined : isOpen}
              aria-label={isMobile ? undefined : isOpen ? it.brand : `Show ${it.brand} testimonial`}
              onClick={() => setActive(i)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setActive(i);
                }
              }}
              className={`group flex shrink-0 overflow-hidden rounded-[20px] border border-line bg-white p-[12px] transition-[flex] max-tablet:h-auto max-tablet:w-full max-tablet:flex-col duration-500 ease-out tablet:h-[calc(400px*var(--ts))] ${
                isOpen
                  ? "tablet:flex-[1_0_min(calc(813px*var(--ts)),calc(100vw_-_40px))]"
                  : "tablet:flex-[0_0_calc(315px*var(--ts)_+_26px)] tablet:cursor-pointer"
              }`}
            >
              {/* Image — same size open or closed. Plain black when closed; a red glow fades in when open */}
              <div
                className={`relative shrink-0 overflow-hidden rounded-[15px] bg-black ${it.tall ? "max-tablet:aspect-[4/5]" : "max-tablet:aspect-[555/550]"} max-tablet:w-full tablet:h-full tablet:w-[calc(315px*var(--ts))]`}
              >
                <Image
                  src={it.image}
                  alt={it.name}
                  fill
                  sizes="(min-width: 1920px) 480px, (min-width: 576px) 320px, 92vw"
                  className="object-cover object-[50%_75%]"
                />
                <Image
                  src="/images/clients/glow-red.jpg"
                  alt=""
                  aria-hidden
                  fill
                  sizes="(min-width: 576px) 320px, 92vw"
                  className={`pointer-events-none z-[5] object-cover mix-blend-screen transition-opacity duration-500 ${
                    isOpen
                      ? "opacity-100"
                      : "max-tablet:opacity-100 tablet:opacity-0 [@media(hover:hover)]:tablet:group-hover:opacity-100"
                  }`}
                />
              </div>

              {/* Details — revealed as the card grows right to left */}
              <div
                className={`flex shrink-0 flex-col transition-opacity duration-500 tablet:ml-[calc(43px*var(--ts))] tablet:min-w-[min(calc(410px*var(--ts)),calc(100vw_-_100px_-_315px*var(--ts)))] tablet:flex-1 tablet:pb-[calc(14px*var(--ts))] tablet:pr-[calc(27px*var(--ts))] tablet:pt-[calc(78px*var(--ts))] ${
                  isOpen
                    ? "opacity-100 delay-150"
                    : "max-tablet:opacity-100 tablet:opacity-0"
                } max-tablet:w-full max-tablet:px-1 max-tablet:pb-2 max-tablet:pt-5`}
                aria-hidden={!isOpen && !isMobile}
              >
                <p className="t-h3 font-medium max-tablet:!text-[16px] tablet:!text-[length:calc(28px*var(--ts))] tablet:!leading-[1.15]">{it.title}</p>

                <blockquote className="t-body-lg mt-2 font-normal max-tablet:!text-[16px] max-tablet:!leading-[1.4] tablet:mt-[calc(24px*var(--ts))] tablet:!text-[length:calc(20px*var(--ts))] tablet:!leading-[1.3]">
                  <span className="mr-1 align-top text-[0.7em] leading-none text-[#FF5D37]">“</span>
                  {it.quote.split("\n").map((line, j, arr) => (
                    <span key={j}>
                      {line}
                      {j < arr.length - 1 && (
                        <>
                          <br className="max-tablet:hidden" />
                          <span className="tablet:hidden"> </span>
                        </>
                      )}
                    </span>
                  ))}
                </blockquote>

                <div className="mt-auto flex items-end justify-between pt-6 max-tablet:pt-8">
                  <div className="t-small">
                    <p className="font-medium max-tablet:!text-[14px] tablet:!text-[length:calc(18px*var(--ts))] tablet:!leading-[1.3]">{it.name}</p>
                    <p className="mt-0.5 text-black/60 max-tablet:!text-[14px] tablet:!text-[length:calc(14px*var(--ts))] tablet:!leading-[1.3]">{it.role}</p>
                  </div>
                  {CASE_STUDIES_LIVE && getProject(slugify(it.brand)) && (
                    <Link
                      href={`/work/${slugify(it.brand)}`}
                      tabIndex={isOpen || isMobile ? 0 : -1}
                      className="t-small underline underline-offset-2 max-tablet:!text-[16px] max-tablet:!leading-[1.3] tablet:!text-[length:calc(16px*var(--ts))] tablet:!leading-[1.3]"
                    >
                      Read case study
                    </Link>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Pagination dots */}
      <div className="mt-5 flex items-center justify-end gap-[5px] px-5 max-tablet:hidden">
        {items.map((it, i) => (
          <button
            key={i}
            type="button"
            aria-label={`Show ${it.brand}`}
            onClick={() => setActive(i)}
            className={`h-[4px] rounded-full transition-all duration-500 ${
              active === i ? "w-[14px] bg-black" : "w-[4px] bg-black/20"
            }`}
          />
        ))}
      </div>
    </section>
  );
}
