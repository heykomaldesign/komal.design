"use client";

import { useEffect, useRef } from "react";
import ProjectCard from "./ProjectCard";
import type { Project } from "@/lib/projects";

const SPEED = 45; // px per second — same base speed as the photo marquee (LifeMarquee)
const REPEAT = 4; // one half of the track = the projects repeated 4x, so it always out-widths the screen

/**
 * "See other case studies" — cards drift on their own, left → right, forever.
 * The track holds two identical halves and slides by half its width, so the loop is seamless.
 * Pauses on hover; the second half is hidden from screen readers and can't be tabbed to.
 */
export default function OtherCases({ projects }: { projects: Project[] }) {
  const trackRef = useRef<HTMLDivElement>(null);

  // The track slides by one half of its width per loop, so duration = half width / speed.
  // Measured (and re-measured on resize) so the on-screen speed is the same at any width.
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const apply = () => {
      const half = track.firstElementChild?.getBoundingClientRect().width ?? 0;
      if (half > 0) track.style.animationDuration = `${half / SPEED}s`;
    };
    apply();
    const ro = new ResizeObserver(apply);
    ro.observe(track);
    return () => ro.disconnect();
  }, []);

  const half = (copy: number) => (
    <div
      className="flex shrink-0 gap-3 pr-3"
      aria-hidden={copy > 0 || undefined}
      {...(copy > 0 ? ({ inert: true } as object) : {})}
    >
      {Array.from({ length: REPEAT }).flatMap((_, r) =>
        projects.map((p) => (
          <ProjectCard
            key={`${r}-${p.slug}`}
            project={p}
            linked={false} // case studies not live yet: set to true (or remove) to re-enable links
            className="flex w-[80vw] shrink-0 flex-col tablet:w-[38vw] tablet:max-laptop:rounded-[20px] laptop:w-[28vw] min-[1920px]:w-[22vw]"
            wrapTags
            sizes="(min-width: 769px) 28vw, (min-width: 576px) 38vw, 80vw"
          />
        ))
      )}
    </div>
  );

  return (
    <div className="cases-marquee mt-6 overflow-hidden tablet:mt-8">
      <div ref={trackRef} className="cases-marquee-track flex w-max pl-5 tablet:pl-[2.7vw]">
        {half(0)}
        {half(1)}
      </div>
    </div>
  );
}
