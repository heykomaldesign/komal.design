"use client";

import { useEffect, useRef } from "react";
import ProjectCard from "./ProjectCard";
import { projects } from "@/lib/projects";
import { Em, Lines, Pill } from "./ui";

const featured = projects.slice(0, 5);

export default function Projects() {
  const sectionRef = useRef<HTMLElement>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const headRef = useRef<HTMLDivElement>(null);

  // Plain swipeable row on every screen (no pinning / scroll-driven animation).
  // Touch: native swipe. Mouse: click-and-drag to scroll. Trackpad / shift+wheel work natively.
  useEffect(() => {
    const section = sectionRef.current;
    const scroller = scrollerRef.current;
    const track = trackRef.current;
    if (!section || !scroller || !track) return;

    const header = document.querySelector("header");
    const headerH = () => header?.offsetHeight ?? 64;

    // Card width (laptop and up; mobile / tablet use the vw widths from the classes).
    const fit = () => {
      const head = headRef.current;
      const card = track.firstElementChild as HTMLElement | null;
      const imgEl = card?.querySelector<HTMLElement>("[data-card-img]");
      if (!head || !card || !imgEl) return;
      const cs = getComputedStyle(section);
      const fixed =
        parseFloat(cs.paddingTop) +
        parseFloat(cs.paddingBottom) +
        head.offsetHeight +
        parseFloat(getComputedStyle(scroller).marginTop);
      const vw = window.innerWidth;
      for (let pass = 0; pass < 2; pass++) {
        const text = card.offsetHeight - imgEl.offsetHeight; // card chrome + text + tags
        const imgH = window.innerHeight - headerH() - fixed - text;
        const fitW = (imgH * 421) / 384 + 26;
        // 1920px+: 3.5 cards in view (20px left padding + 3.5 cards + 3 gaps of 12px = viewport).
        // Laptop (769–1439px): exactly 3.5 cards in view.
        // 1440–1919px: 24vw–32vw.
        const w =
          vw >= 1920
            ? Math.min((vw - 20 - 36) / 3.5, Math.max(0.2 * vw, fitW))
            : vw < 1440
              ? (vw - 20 - 36) / 3.5
              : Math.min(0.32 * vw, Math.max(0.24 * vw, fitW));
        section.style.setProperty("--card-w", `${Math.round(w)}px`);
      }
    };
    const apply = () => {
      if (window.innerWidth >= 769) fit();
      else section.style.removeProperty("--card-w");
    };
    apply();
    window.addEventListener("resize", apply);
    document.fonts?.ready.then(apply);

    // Mouse click-and-drag scrolling (touch already swipes natively).
    let down = false;
    let moved = false;
    let suppressClick = false;
    let startX = 0;
    let startLeft = 0;

    // Mouse events (not pointer events): pressing on a link/image can start the browser's native
    // drag, which cancels pointer events and would let the click through to open the project.
    const onDown = (e: MouseEvent) => {
      if (e.button !== 0) return;
      e.preventDefault(); // no native link / image drag, no text selection
      suppressClick = false; // fresh press: forget any previous drag
      down = true;
      moved = false;
      startX = e.clientX;
      startLeft = scroller.scrollLeft;
    };
    const onMove = (e: MouseEvent) => {
      if (!down) return;
      const dx = e.clientX - startX;
      if (!moved && Math.abs(dx) > 5) {
        moved = true;
        scroller.style.scrollSnapType = "none"; // snapping would fight the drag
        scroller.style.cursor = "grabbing";
      }
      if (moved) scroller.scrollLeft = startLeft - dx;
    };
    const onUp = () => {
      if (!down) return;
      down = false;
      if (moved) {
        // The user was dragging: don't open the project. Stays set until the next press
        // (no timer: on slow devices the click can arrive later than any fixed delay).
        suppressClick = true;
        scroller.style.scrollSnapType = "";
        scroller.style.cursor = "";
      }
      moved = false;
    };
    // All pointer types (mouse, touch, pen): remember where the press started so a click that
    // follows a drag / swipe can be recognised by distance, whatever the device or timing.
    let pressed = false;
    let pressX = 0;
    let pressY = 0;
    let pressLeft = 0;
    const onPointerDown = (e: PointerEvent) => {
      pressed = true;
      pressX = e.clientX;
      pressY = e.clientY;
      pressLeft = scroller.scrollLeft;
    };
    const onClick = (e: MouseEvent) => {
      // detail === 0: keyboard activation (Enter on the link) - always allow
      const dragged =
        pressed &&
        e.detail !== 0 &&
        (Math.abs(e.clientX - pressX) > 6 ||
          Math.abs(e.clientY - pressY) > 6 ||
          Math.abs(scroller.scrollLeft - pressLeft) > 3);
      pressed = false;
      if (suppressClick || dragged) {
        e.preventDefault();
        e.stopPropagation();
        suppressClick = false;
      }
    };
    const onDragStart = (e: Event) => e.preventDefault();

    scroller.addEventListener("pointerdown", onPointerDown, true);
    scroller.addEventListener("mousedown", onDown);
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
    scroller.addEventListener("click", onClick, true);
    scroller.addEventListener("dragstart", onDragStart);

    return () => {
      window.removeEventListener("resize", apply);
      section.style.removeProperty("--card-w");
      scroller.removeEventListener("pointerdown", onPointerDown, true);
      scroller.removeEventListener("mousedown", onDown);
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
      scroller.removeEventListener("click", onClick, true);
      scroller.removeEventListener("dragstart", onDragStart);
    };
  }, []);

  return (
    <section ref={sectionRef} id="works" className="py-8">
      <div ref={headRef} className="flex flex-col gap-4 px-5 tablet:flex-row tablet:items-start tablet:justify-between laptop:items-end">
        <div>
          <h2 className="t-h2 font-semibold">
            Featured <Em>projects</Em>
          </h2>
          <p className="projects-sub t-body-lg mt-3 max-w-[360px] text-black/65 tablet:mt-4 tablet:max-w-[none]">
            <Lines
              at="xl"
              text={"Every project starts with a different challenge. Here's a look at how I approach\nproblems, explore possibilities, and turn ideas into purposeful design."}
            />
          </p>
        </div>
        <div className="tablet:flex tablet:h-[var(--t-h2-lh)] tablet:items-center laptop:h-[var(--t-lg-lh)]">
          <Pill href="/work">See all work</Pill>
        </div>
      </div>

      {/* scroll-px-5 keeps the first card aligned with the heading when the row snaps */}
      <div
        ref={scrollerRef}
        className="no-scrollbar mt-6 snap-x scroll-px-5 overflow-x-auto tablet:mt-8 tablet:cursor-grab"
      >
        <div ref={trackRef} className="flex w-max gap-3 px-5 will-change-transform">
          {featured.map((p) => (
            <ProjectCard
              key={p.title}
              project={p}
              linked={false} // case studies not live yet: set to true (or remove) to re-enable links
              className="w-[80vw] shrink-0 snap-start tablet:w-[44vw] laptop:w-[var(--card-w,30vw)]"
              sizes="(min-width: 769px) 32vw, (min-width: 576px) 44vw, 80vw"
            />
          ))}
        </div>
      </div>
    </section>
  );
}
