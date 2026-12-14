import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Statement, { RevealDot, Words } from "@/components/Statement";
import Footer from "@/components/Footer";
import IntroReveal from "@/components/IntroReveal";
import LifeMarquee, { type Photo } from "@/components/LifeMarquee";
import CurvedRibbonCarousel from "@/components/CurvedRibbonCarousel";
import { Em, Lines } from "@/components/ui";
import KomalHighlight from "@/components/KomalHighlight";

export const metadata: Metadata = {
  title: "About — Komal.Design",
  description:
    "Komal — UX/UI & Product Designer based in New Delhi. Experience, tools and life behind the work.",
};

/* ---------- content ---------- */

// icon: file in /public/tools. `fill` = the icon is already a round badge (fills the 44px circle);
// otherwise it sits centred on a black circle at `w` px wide.
type Tool = { name: string; icon: string; w?: number; fill?: boolean; };
const toolRows: Tool[][] = [
  [
    { name: "Figma", icon: "figma", w: 15 },
    { name: "FigJam", icon: "figma", w: 15 },
    { name: "Miro", icon: "miro", fill: true },
    { name: "Css", icon: "tailwind", w: 24 },
    { name: "HTML", icon: "html", w: 20 },
  ],
  [
    { name: "Wordpress", icon: "wordpress", fill: true },
    { name: "Webflow", icon: "webflow", w: 24 },
    { name: "Framer", icon: "framer" },
    { name: "Canva", icon: "canva", fill: true },
    { name: "Google Analytics", icon: "google-analytics", w: 21 },
  ],
];

// Coin tucked behind the pill at rest; pops up above it on hover.
const COIN =
  "absolute left-1/2 top-0 z-0 flex h-[44px] w-[44px] -translate-x-1/2 translate-y-[34px] scale-90 items-center justify-center rounded-full transition-transform duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:translate-y-0 group-hover:scale-100 group-focus-within:translate-y-0 group-focus-within:scale-100 motion-reduce:transition-none min-[1920px]:h-[60px] min-[1920px]:w-[60px] min-[1920px]:translate-y-[46px]";

// Mobile: the coin sits inside the pill, on the left (no hover on touch screens).
const COIN_INLINE =
  "relative flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-full";

function ToolIcon({ tool, coin = COIN }: { tool: Tool; coin?: string }) {
  if (tool.icon === "framer") {
    // Framer mark (the supplied file was blank), drawn as SVG
    return (
      <span className={`${coin} bg-black`}>
        <svg viewBox="0 0 14 21" className="h-[20px] w-auto min-[1920px]:h-[27px]" aria-hidden="true">
          <path d="M14 0v7H7L0 0h14ZM0 7h7l7 7H7v7l-7-7V7Z" fill="#fff" />
        </svg>
      </span>
    );
  }
  return (
    <span
      className={`${coin} overflow-hidden ${
        tool.fill ? "" : "bg-black min-[1920px]:[&_img]:scale-[1.36]"
      }`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={`/tools/${tool.icon}.png`}
        alt=""
        aria-hidden
        draggable={false}
        style={{ width: tool.fill ? "100%" : tool.w, height: "auto" }}
      />
    </span>
  );
}

const roles = [
  {
    title: "Lead UI/UX & Product Designer",
    years: "2023–Present",
    company: "Bin Khalid Enterprise- Banglore",
    points: [
      "Lead UI/UX design projects, translating business requirements into user-centred\nthrough user research, competitor analysis, and user journey mapping.",
      "Design and redesign responsive websites and web applications, improving\ninformation architecture, navigation, usability, accessibility, and visual\nconsistency.",
      "Collaborate with developers and stakeholders on design handoff, front-end\nimplementation, usability testing, and design optimisation",
    ],
  },
  {
    title: "Junior UI/UX Designer",
    years: "2022–2024",
    company: "Bin Khalid Enterprise- Banglore",
    points: [
      "Create user flows, wireframes, interactive prototypes, and high-fidelity\nUI designs using Figma, following established UX principles and\ndesign systems.",
    ],
  },
  {
    title: "Front-end Developer Intern",
    years: "2022–2023",
    company: "Bin Khalid Enterprise- Banglore",
    points: [
      "Developed responsive front-end components, carrying design\ndecisions into implementation.",
    ],
  },
];

const freelanceClients = [
  { name: "Ermazd", src: "/logos/ermazd.jpg", h: 13 },
  { name: "FeedU Welfare Foundation", src: "/logos/feedu.jpg", h: 41 },
  { name: "Gradehood", src: "/logos/gradehood.jpg", h: 13 },
  { name: "Studio 32 Digital Marketing", src: "/logos/studio32.jpg", h: 31 },
];

const facts: { label: string; value: React.ReactNode }[] = [
  { label: "Based in", value: "New Delhi, India (Asia)" },
  { label: "Focus", value: "Product design, UI/UX, websites, and no-code development" },
  {
    label: "Now",
    value: (
      <span className="flex items-center gap-2">
        <span className="status-dot" /> Open to new projects.
      </span>
    ),
  },
  {
    label: "Email me at",
    value: (
      <a href="mailto:hey.komaldesign@gmail.com" className="hover:text-black">
        hey.komaldesign@gmail.com
      </a>
    ),
  },
];

/* ---------- sections ---------- */

function AboutHero() {
  return (
    <IntroReveal className="px-5 pb-16 pt-10 tablet:pb-24 tablet:pt-[6vw]">
      <div className="grid gap-8 tablet:grid-cols-[29fr_17.5fr_3fr_50.5fr] tablet:gap-0">
        <div className="hidden tablet:block" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/komal-portrait.jpg"
          alt="Komal"
          data-intro
          className="intro-hide aspect-[275/312] w-full max-w-[240px] rounded-[8px] object-cover tablet:max-w-none"
        />
        <div className="hidden tablet:block" />
        <div>
          <h1 data-intro className="intro-hide text-[clamp(38px,4.3vw,76px)] font-medium leading-[1.05] tracking-[-0.03em] tablet:mt-[3.8vw] min-[1024px]:whitespace-nowrap">
            Hey I’m <KomalHighlight /> UI/UX
            <br className="hidden min-[1024px]:block" />{" "}
            &amp; Product <Em>Designer</Em>
          </h1>
          <p className="mt-8 max-w-[640px] text-[clamp(18px,1.6vw,28px)] leading-[1.3] tracking-[-0.01em] text-black/85 tablet:mt-[9vw] min-[1024px]:max-w-none">
            <Lines
              reveal
              text={"Based in New Delhi, My journey started in front-end\ndevelopment and evolved into UI/UX and product\ndesign, leading me to become a Lead UI/UX Designer.\nI combine technical expertise, design thinking, and\ncreativity to build user-focused websites and products."}
            />
          </p>
        </div>
      </div>
    </IntroReveal>
  );
}

/** Photo strip: one row of equal-height tiles drifting right → left (same marquee + speed as "Life behind the work"). */
const stripPhotos: Photo[] = [
  { src: "/images/strip-1.jpg", alt: "Dates on blue shelves against a yellow floral wall", w: 420, h: 397 },
  { src: "/images/strip-2.jpg", alt: "AI interview interface with a candidate", w: 420, h: 397 },
  { src: "/images/strip-3.jpg", alt: "Woman in a green sweatshirt looking at her phone", w: 420, h: 397 },
  { src: "/images/strip-4.jpg", alt: "Satellite orbiting Earth", w: 420, h: 397 },
  { src: "/images/strip-5.jpg", alt: "Space capsule re-entering Earth's atmosphere", w: 420, h: 397 },
  { src: "/images/strip-6.jpg", alt: "Man carrying pizza boxes through a wooden doorway", w: 420, h: 397 },
  { src: "/images/strip-7.jpg", alt: "Woman in cream sweatshirt and sunglasses riding a bicycle", w: 420, h: 397 },
  { src: "/images/strip-8.jpg", alt: "Black-and-white car driving down a highway at night", w: 420, h: 397 },
  { src: "/images/strip-9.jpg", alt: "Man beside a glowing torch flame in the dark", w: 420, h: 397 },
  { src: "/images/strip-10.jpg", alt: "Brown dress with gold heart-charm waist chain", w: 420, h: 397 },
  { src: "/images/strip-11.jpg", alt: "Minimalist living room interior with sofa and arc lamp", w: 420, h: 397 },
  { src: "/images/strip-12.jpg", alt: "Portrait in burgundy leather jacket against forest branches", w: 420, h: 397 },
  { src: "/images/strip-13.jpg", alt: "Warm-lit portrait in tinted sunglasses", w: 420, h: 397 },
  { src: "/images/strip-14.jpg", alt: "Man in patchwork denim jacket on a pink picnic blanket", w: 420, h: 397 },
];
function PhotoStrip() {
  return (
    <section className="py-4 tablet:py-6">
      <CurvedRibbonCarousel photos={stripPhotos} />
    </section>
  );
}

function Tools() {
  return (
    <section className="px-5 py-16 text-center tablet:py-[88px]">
      <h2 className="t-h2 font-medium">The tools behind my work.</h2>
      {/* Mobile + tablet: wrapped pills with the icon inside, on the left */}
      <ul className="mt-8 flex flex-wrap justify-center gap-[8px] laptop:hidden">
        {toolRows.flat().map((t) => (
          <li
            key={t.name}
            className="flex max-w-full items-center gap-[10px] rounded-full border border-black/80 bg-canvas p-[3px] pr-[14px]"
          >
            <ToolIcon tool={t} coin={COIN_INLINE} />
            <span className="whitespace-nowrap font-serif text-[18px] italic leading-[1.1] text-black/55">
              {t.name}
            </span>
          </li>
        ))}
      </ul>

      {/* Laptop / desktop (769px+): pills with the icon popping up on hover */}
      <div className="mt-10 hidden flex-col items-center gap-[5px] laptop:flex">
        {toolRows.map((row, r) => (
          <ul key={r} className="flex flex-wrap justify-center gap-x-[8px] gap-y-[5px]">
            {row.map((t) => (
              <li key={t.name} className="group relative pt-[31px] min-[1920px]:pt-[42px]" tabIndex={0}>
                <ToolIcon tool={t} />
                <span
                  className="relative z-10 block rounded-full border border-black/80 bg-canvas px-[18px] py-[6px] font-serif text-[28px] italic leading-[1.2] min-[1920px]:px-[26px] min-[1920px]:py-[9px] min-[1920px]:text-[40px] text-black/45 transition-colors duration-300 group-hover:text-black group-focus-within:text-black"
                >
                  {t.name}
                </span>
              </li>
            ))}
          </ul>
        ))}
      </div>
    </section>
  );
}

function Experience() {
  return (
    <IntroReveal scroll className="px-5 py-12 tablet:py-[60px]">
      <div className="grid gap-10 laptop:grid-cols-[51fr_49fr] laptop:gap-0 min-[1920px]:grid-cols-[64fr_36fr]">
        <div data-intro-group>
          <h2 data-intro className="intro-hide t-h2 font-semibold">My experience so far.</h2>
        </div>

        <div className="laptop:mt-[3.6vw]">
          {roles.map((r, i) => (
            <article
              key={r.title}
              data-intro-group
              className={`pb-8 ${i > 0 ? "pt-6" : ""} border-b border-line`}
            >
              <div data-intro className="intro-hide flex items-start gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/logos/company.svg"
                  alt=""
                  aria-hidden
                  className="h-[66px] w-[66px] shrink-0 rounded-full"
                />
                <div>
                  <h3 className="text-[clamp(20px,1.9vw,30px)] font-medium leading-tight tracking-[-0.02em]">
                    {r.title}
                  </h3>
                  <p className="t-body-sm mt-2 font-semibold text-black/60">{r.years}</p>
                  <p className="t-body-sm mt-2 text-black/60">{r.company}</p>
                </div>
              </div>
              <div className="mt-6 max-w-[580px] space-y-3 min-[1024px]:max-w-none">
                {r.points.map((p) => (
                  <p key={p} className="t-body-sm text-black/65">
                    <Lines reveal text={p} />
                  </p>
                ))}
              </div>
            </article>
          ))}

          <div data-intro-group className="pt-8">
            <p data-intro className="intro-hide t-body-sm font-medium">As a freelancer I worked with</p>
            <ul data-intro-line className="intro-hide mt-5 flex items-center gap-x-[10px] [--lg:0.75] max-tablet:flex-nowrap tablet:flex-wrap tablet:gap-x-6 tablet:gap-y-3 tablet:[--lg:1]">
              {freelanceClients.map((c) => (
                <li key={c.name} className="flex items-center">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={c.src}
                    alt={c.name}
                    style={{ height: `calc(${c.h}px * var(--lg))`, width: "auto", mixBlendMode: "multiply" }}
                    draggable={false}
                  />
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </IntroReveal>
  );
}

function StatementCard() {
  return (
    <>
      {/* Same pinned orange letter-by-letter reveal as the home page */}
      <Statement
        plainOnMobile
        ariaLabel="Great websites don't just attract customers. They keep them coming back."
        paragraph={"I create user-focused sites that simplify user flows , strengthen brand credibility,\nand help businesses which turn clicks into conversions."}
        heading={
          <>
            <Words text="Great websites don't just attract" />{" "}
            <br className="max-tablet:hidden" />
            <Words text="customers. They keep them" />{" "}
            <br className="max-tablet:hidden" />
            <Em weight={500}>
              <Words text="coming back" />
              <RevealDot />
            </Em>
          </>
        }
      />

      <section className="px-5 pb-6 tablet:max-laptop:pb-0">
      <dl className="mt-6 grid grid-cols-1 gap-x-6 gap-y-8 px-1 tablet:max-laptop:-mt-2 tablet:max-laptop:gap-y-5 tablet:grid-flow-col tablet:grid-cols-2 tablet:grid-rows-[auto_auto] tablet:px-[0.6vw] laptop:grid-flow-row laptop:grid-cols-4 laptop:grid-rows-1">
        {facts.map((f) => (
          <div key={f.label}>
            <dt className="t-body">{f.label}</dt>
            <dd className="t-body-sm mt-2 max-w-[300px] text-black/55">{f.value}</dd>
          </div>
        ))}
      </dl>
      </section>
    </>
  );
}

function LifeBehindTheWork() {
  return (
    <section className="overflow-hidden py-16 tablet:py-[88px] tablet:max-laptop:pt-12">
      <h2 className="t-h2 px-5 text-center font-semibold">
        <Em>Life</Em> Behind the work
      </h2>
      {/* Two auto-moving rows; direction follows the page scroll (see LifeMarquee) */}
      <LifeMarquee />
    </section>
  );
}

export default function AboutPage() {
  return (
    <main className="relative w-full max-w-full overflow-x-clip">
      <Navbar />
      <AboutHero />
      <PhotoStrip />
      <Tools />
      <Experience />
      <StatementCard />
      <LifeBehindTheWork />
      <Footer secondaryCta={{ label: "Explore work", href: "/work" }} />
    </main>
  );
}
