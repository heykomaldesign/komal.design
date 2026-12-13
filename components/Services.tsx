"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "@/lib/gsap";
import { Em, Lines, Pill } from "./ui";

const services = [
  {
    title: "UI/UX & Product Design",
    desc: "Designing intuitive digital products that balance user needs with business goals.",
    tags: [
      ["Website design", "App UI/UX", "Design systems", "Wireframes"],
      ["User flows", "Design handoff", "Prototypes"],
    ],
  },
  {
    title: "No-Code Development",
    desc: "We build pixel-perfect Webflow and Framer sites that are fast, animated, SEO-ready and fully editable by your team, with no developer bottleneck to slow you down.",
    tags: [
      ["Webflow development", "Framer development", "CMS & integrations"],
      ["Animations", "Performance & SEO", "A/B testing", "Maintenance"],
    ],
  },
  {
    title: "Branding & packaging",
    desc: "From moodboards that set direction to a full identity system, we make something distinct, scalable and built for traction.",
    tags: [
      ["Moodboards", "Brand identity", "Visual systems", "Brand guidelines"],
      ["Brand rollout", "Brand guidelines"],
    ],
  },
];

export default function Services() {
  const [open, setOpen] = useState(0);
  const cardsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = cardsRef.current;
    if (!container) return;

    const cards = gsap.utils.toArray<HTMLElement>("[data-service-card]", container);
    if (!cards.length) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    gsap.set(cards, { x: 96, opacity: 0 });

    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        gsap.to(cards, {
          x: 0,
          opacity: 1,
          duration: 0.75,
          stagger: 0.22,
          ease: "power3.out",
          clearProps: "transform,opacity",
        });
      },
      { threshold: 0.25, rootMargin: "0px 0px -10% 0px" },
    );

    io.observe(container);

    return () => {
      io.disconnect();
      gsap.killTweensOf(cards);
      gsap.set(cards, { clearProps: "transform,opacity" });
    };
  }, []);

  return (
    <section id="services" className="px-5 py-6">
      <div data-dark-section className="services-box grid gap-8 rounded-[18px] bg-black p-5 py-10 text-white laptop:grid-cols-[1fr_1.02fr] tablet:p-[30px] tablet:pt-[60px] tablet:pb-10 min-[1920px]:grid-cols-[1fr_clamp(460px,42%,680px)] min-[1920px]:px-[30px] min-[1920px]:py-[80px]">
        <div>
          <h2 className="t-h2 font-semibold">
            How i can help <Em>you</Em>
          </h2>
        </div>

        <div ref={cardsRef} className="services-cards flex flex-col gap-2 overflow-hidden">
          {services.map((s, i) => {
            const isOpen = open === i;
            return (
              <div
                key={s.title}
                data-service-card
                className="overflow-hidden rounded-[8px] bg-panel"
              >
                <button
                  type="button"
                  onClick={() => setOpen(i)}
                  aria-expanded={isOpen}
                  className="flex w-full items-start justify-between px-4 pb-0 pt-4 text-left min-[1920px]:px-6 min-[1920px]:pt-8"
                >
                  <span
                    className={`pb-4 t-h3 font-medium transition-colors duration-300 ${
                      isOpen ? "text-[#FF5D37] min-[1920px]:pb-6" : "text-white min-[1920px]:pb-8"
                    }`}
                  >
                    {s.title}
                  </span>
                </button>

                <div
                  className={`grid transition-[grid-template-rows] duration-500 ease-out ${
                    isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                  }`}
                >
                  <div className="overflow-hidden">
                    <div className="px-4 pb-4 min-[1920px]:px-6 min-[1920px]:pb-10">
                      <p className="t-body-sm max-w-[360px] text-white/70 tablet:max-w-[520px]">
                        <Lines at="xl" text={s.desc} />
                      </p>
                      <ul className="mt-8 flex flex-wrap gap-[6px] tablet:mt-10">
                        {s.tags.flat().map((t, k) => (
                          <li
                            key={`${t}-${k}`}
                            className="rounded-[4px] border border-white/10 bg-white/[0.08] t-small px-[10px] py-[6px] text-white/85 tablet:px-[12px] tablet:py-[8px]"
                          >
                            {t}
                          </li>
                        ))}
                      </ul>
                      <div className="mt-8 tablet:mt-10">
                        <Pill href="/contact" variant="light">
                          Let’s build together
                        </Pill>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
