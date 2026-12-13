"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import type { CaseStudy, CsPara, CsSection } from "@/lib/caseStudy";
import { Pill } from "./ui";
import IntroReveal from "./IntroReveal";

function Media({ kind, src, label }: { kind: "wide" | "half"; src?: string; label: string }) {
  const ratio = kind === "wide" ? "aspect-[950/557]" : "aspect-[467/376]";
  return (
    <div
      className={`relative overflow-hidden rounded-[10px] bg-ghost ${ratio} ${
        kind === "wide" ? "col-span-2" : "col-span-2 tablet:col-span-1"
      }`}
    >
      {src ? (
        <Image src={src} alt="" fill sizes="(min-width: 576px) 50vw, 100vw" className="object-cover" />
      ) : (
        <div aria-hidden className="flex h-full items-center justify-center t-small text-black/35">
          {label}
        </div>
      )}
    </div>
  );
}

function Para({ p }: { p: CsPara }) {
  // data-intro-line + intro-hide: faded in one after another by IntroReveal (same as About > experience)
  return typeof p === "string" ? (
    <p>
      <span data-intro-line className="intro-hide">{p}</span>
    </p>
  ) : (
    <p>
      <span data-intro-line className="intro-hide">
        <strong className="font-medium text-black">{p.lead}</strong> - {p.text}
      </span>
    </p>
  );
}

function Section({ s, i, last = false }: { s: CsSection; i: number; last?: boolean }) {
  return (
    <IntroReveal scroll id={s.id} className={`pb-14 ${last ? "tablet:pb-0" : "tablet:pb-[72px]"}`}>
      <div data-intro-group className="grid gap-4 laptop:grid-cols-[45fr_55fr] laptop:gap-x-6">
        <h2 data-intro className="intro-hide cs-sub max-w-[360px] font-medium laptop:max-desktop:text-[28px] laptop:max-desktop:leading-[32px] desktop:text-[35px] desktop:leading-[38px]">
          {s.heading}
        </h2>
        <div className="cs-desc flex flex-col gap-4 text-black/65">
          {s.body.map((p, k) => (
            <Para key={k} p={p} />
          ))}
        </div>
      </div>
      <div className="mt-8 grid grid-cols-2 gap-3 tablet:mt-10 tablet:gap-4">
        {s.media.map((m, k) => (
          <Media key={k} kind={m} src={s.images?.[k]} label={`${s.label} · image ${k + 1}`} />
        ))}
      </div>
    </IntroReveal>
  );
}

function VisitButton({ href }: { href?: string }) {
  return (
    <Pill href={href ?? "#"} variant="outline" className="!flex !h-[42px] w-full justify-center !text-[length:var(--cs-small)] desktop:!h-10 desktop:!px-5">
      Visit live website
    </Pill>
  );
}

/**
 * Two-column case study body. The left column (index + Visit live website button) is frozen
 * (sticky) while the right column scrolls; the highlighted index item follows
 * whichever section is currently on screen.
 */
export default function CaseStudyBody({ cs }: { cs: CaseStudy }) {
  const [active, setActive] = useState(0);

  useEffect(() => {
    let raf = 0;
    const calc = () => {
      raf = 0;
      const line = window.innerHeight * 0.35;
      let idx = 0;
      cs.sections.forEach((s, i) => {
        const el = document.getElementById(s.id);
        if (el && el.getBoundingClientRect().top <= line) idx = i;
      });
      setActive(idx);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(calc);
    };
    calc();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [cs.sections]);

  // Mobile: the sections live inside the black navbar pill. Tell the navbar which
  // sections exist, which one is active, and whether the first section has been reached.
  const [reached, setReached] = useState(false);
  useEffect(() => {
    const first = document.getElementById(cs.sections[0]?.id);
    const last = document.getElementById(cs.sections[cs.sections.length - 1]?.id);
    const calc = () => {
      if (!first || !last) return;
      // links show from the moment the first section reaches the top ...
      const started = first.getBoundingClientRect().top <= 140;
      // ... until the last section's content has scrolled away (its bottom padding is ~56px,
      // so 160 ≈ the content ending just under the pill) -> back to the normal menu
      const finished = last.getBoundingClientRect().bottom <= 160;
      setReached(started && !finished);
    };
    calc();
    window.addEventListener("scroll", calc, { passive: true });
    window.addEventListener("resize", calc);
    return () => {
      window.removeEventListener("scroll", calc);
      window.removeEventListener("resize", calc);
    };
  }, [cs.sections]);

  useEffect(() => {
    window.dispatchEvent(
      new CustomEvent("cs-nav", {
        detail: {
          show: reached,
          active,
          sections: cs.sections.map((x) => ({ id: x.id, label: x.label })),
        },
      })
    );
  }, [reached, active, cs.sections]);

  useEffect(
    () => () => {
      window.dispatchEvent(new CustomEvent("cs-nav", { detail: { show: false, active: 0, sections: [] } }));
    },
    []
  );

  const item = (s: CsSection, i: number) => {
    const on = i === active;
    return (
      <a
        key={s.id}
        href={`#${s.id}`}
        aria-current={on ? "true" : undefined}
        className={`block w-fit whitespace-nowrap rounded-full cs-index transition-[padding,color,background-color] duration-300 ${
          on ? "px-[19px] py-2" : "px-0 py-0"
        } ${on ? "bg-black/[0.09] text-black" : "text-black/60 hover:text-black"}`}
      >
        <span className={`transition-colors duration-300 ${on ? "text-accent" : ""}`}>
          {String(i + 1).padStart(2, "0")}
        </span>{" "}
        - {s.label}
      </a>
    );
  };

  return (
    <div className="px-5 tablet:px-[2.7vw] laptop:grid laptop:grid-cols-[24%_1fr] laptop:gap-x-[2.1%]">
      {/* Laptop / desktop (769px+): frozen left column. Mobile + tablet: sections live in the navbar pill. */}
      <aside className="hidden laptop:block">
        <div className="sticky top-[96px] flex h-[calc(100dvh-96px-20px)] flex-col justify-between">
          <nav aria-label="Case study sections" className="ml-3 flex flex-col items-start gap-[10px]">
            {cs.sections.map((s, i) => item(s, i))}
          </nav>
          <div className="flex flex-col gap-3">
            <VisitButton href={cs.liveUrl} />
          </div>
        </div>
      </aside>

      {/* Right column: scrolls */}
      <div className="pt-2 laptop:pt-0">
        {cs.sections.map((s, i) => (
          <Section key={s.id} s={s} i={i} last={i === cs.sections.length - 1} />
        ))}

        <div className="mb-14 flex flex-col gap-3 laptop:hidden">
          <VisitButton href={cs.liveUrl} />
        </div>
      </div>
    </div>
  );
}
