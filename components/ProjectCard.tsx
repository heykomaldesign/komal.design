"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import ProjectImage from "./ProjectImage";
import type { Project } from "@/lib/projects";

/**
 * Project card with the black-fill hover animation. Shared by the home page's
 * featured projects and the Work page so both behave identically.
 */
export default function ProjectCard({
  project,
  className = "",
  sizes,
  wrapTags = false,
  smallDesc = false,
  linked = true,
  badge = "Coming Soon",
}: {
  project: Project;
  /** Card sizing (width etc.) supplied by the page that uses it. */
  className?: string;
  sizes: string;
  wrapTags?: boolean;
  /** Desktop only: description at 75% size (used by the 4-column Work grid). */
  smallDesc?: boolean;
  /** false = card is not clickable (case study not published yet). Hover animation stays. */
  linked?: boolean;
  /** Pill shown on the image's top-left corner. false = no badge. */
  badge?: string | false;
}) {
  const { title, desc, tags, externalUrl } = project;
  const card = useRef<HTMLElement>(null);
  const img = useRef<HTMLDivElement>(null);

  /* The black starts as a line at the image's bottom edge (middle of the card) */
  useEffect(() => {
    const c = card.current;
    const i = img.current;
    if (!c || !i) return;
    const set = () =>
      c.style.setProperty("--y", `${i.offsetTop + i.offsetHeight}px`);
    set();
    const ro = new ResizeObserver(set);
    ro.observe(c);
    return () => ro.disconnect();
  }, []);

  return (
    <article
      ref={card}
      style={{ "--y": "72%" } as React.CSSProperties}
      className={`group relative overflow-hidden rounded-none ${className} border border-line bg-white p-[12px] max-tablet:rounded-[20px] [@media(hover:none)]:rounded-[20px] transition-[border-radius,border-color] duration-[700ms] ease-[cubic-bezier(0.65,0,0.35,1)] [@media(hover:hover)]:hover:rounded-[20px] [@media(hover:hover)]:hover:border-black`}
    >
      {/* One black surface: grows up and down from the image's bottom edge */}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-black transition-[clip-path] duration-[700ms] ease-[cubic-bezier(0.65,0,0.35,1)] [clip-path:inset(var(--y)_0_calc(100%_-_var(--y))_0)] [@media(hover:hover)]:group-hover:[clip-path:inset(0_0_0_0)]"
      />
      {/* whole card is the link to the live site or case study */}
      {linked && externalUrl && (
        <a
          href={externalUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${title} live website`}
          className="absolute inset-0 z-10"
        />
      )}
      {linked && !externalUrl && (
        <Link
          href={`/work/${project.slug}`}
          aria-label={`${title} case study`}
          className="absolute inset-0 z-10"
        />
      )}
      <div
        ref={img}
        data-card-img
        className="relative aspect-[421/384] overflow-hidden rounded-[15px] bg-ghost"
      >
        <ProjectImage project={project} sizes={sizes} />
        {badge && (
          <span className="soon-badge">
            <span className="soon-badge__dot" aria-hidden />
            {badge}
          </span>
        )}
      </div>

      <div className="relative flex h-full flex-1 flex-col px-[8px] pt-4">
        <h3 className="t-body-lg font-medium transition-colors duration-[700ms] ease-[cubic-bezier(0.65,0,0.35,1)] [@media(hover:hover)]:group-hover:text-white">
          {title}
        </h3>
        <p
          className={`t-body-sm mt-2 max-w-[300px] text-black/60 tablet:max-w-none ${
            smallDesc
              ? "min-[1920px]:!text-[20px] min-[1920px]:!leading-[30px]"
              : ""
          } transition-colors duration-[700ms] ease-[cubic-bezier(0.65,0,0.35,1)] [@media(hover:hover)]:group-hover:text-white/70`}
        >
          {desc}
        </p>
        <div className={`mt-auto flex gap-[6px] pt-4 ${wrapTags ? "flex-wrap" : ""}`}>
          {tags.map((t) => (
            <span
              key={t}
              className="rounded-full border border-line t-small px-[12px] py-[4px] text-black/70 tablet:px-[14px] tablet:py-[6px] transition-colors duration-[700ms] ease-[cubic-bezier(0.65,0,0.35,1)] [@media(hover:hover)]:group-hover:border-transparent [@media(hover:hover)]:group-hover:bg-white/10 [@media(hover:hover)]:group-hover:text-white/90"
            >
              {t}
            </span>
          ))}
        </div>
      </div>
    </article>
  );
}
