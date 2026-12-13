import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Em, Pill } from "@/components/ui";
import OtherCases from "@/components/OtherCases";
import CaseStudyBody from "@/components/CaseStudyBody";
import { getProject, projects } from "@/lib/projects";
import { getCaseStudy } from "@/lib/caseStudy";

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const p = getProject((await params).slug);
  return p ? { title: `${p.title} — Case study | Komal.Design`, description: p.desc } : {};
}

/* Bento collage under the navbar (mobile: plain 2-column grid, last odd tile full width): [className for the grid cell, label] */
const HERO_TILES = [
  "col-span-1 row-span-2 tablet:col-span-1 tablet:row-span-3 tablet:col-start-1 tablet:row-start-1",
  "col-span-1 row-span-2 tablet:col-span-1 tablet:row-span-3 tablet:col-start-1 tablet:row-start-4",
  "col-span-1 row-span-2 tablet:col-span-1 tablet:row-span-3 tablet:col-start-2 tablet:row-start-1",
  "col-span-1 row-span-2 tablet:col-span-1 tablet:row-span-3 tablet:col-start-3 tablet:row-start-1",
  "col-span-1 row-span-2 tablet:col-span-2 tablet:row-span-3 tablet:col-start-2 tablet:row-start-4",
  "col-span-1 row-span-2 tablet:col-span-1 tablet:row-span-4 tablet:col-start-4 tablet:row-start-1",
  "col-span-2 row-span-2 tablet:col-span-1 tablet:row-span-2 tablet:col-start-4 tablet:row-start-5",
];

export default async function CaseStudyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const project = getProject((await params).slug);
  if (!project) notFound();
  const cs = getCaseStudy(project);
  const others = projects.filter((p) => p.slug !== project.slug);

  return (
    <main className="relative tablet:[--gutter:2.7vw]">
      <Navbar />

      {/* Hero collage (grey placeholders until the real images are added) */}
      <section className="px-5 pt-8 tablet:px-[2.7vw] tablet:pt-12">
        <div className="grid auto-rows-[56px] grid-cols-2 gap-[3px] bg-white p-[3px] tablet:aspect-[1281/660] tablet:auto-rows-auto tablet:grid-cols-[1fr_1.85fr_1.7fr_1fr] tablet:grid-rows-[repeat(6,minmax(0,1fr))]">
          {HERO_TILES.map((c, i) => (
            <div
              key={i}
              className={`flex items-center justify-center overflow-hidden rounded-[8px] bg-ghost t-small text-black/35 ${c}`}
            >
              Image {i + 1}
            </div>
          ))}
        </div>
      </section>

      {/* Title + meta */}
      <section className="grid gap-10 px-5 pb-16 pt-14 laptop:grid-cols-[1fr_33%] laptop:gap-x-[2.5%] tablet:px-[2.7vw] tablet:pb-[140px] tablet:max-laptop:pb-[70px] tablet:pt-[86px]">
        <div className="flex items-center gap-[12px] self-start tablet:gap-[18px] min-[1920px]:gap-[22px] min-[2560px]:gap-[29px]">
          {/* Same logo as the About page "My experience so far" */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/logos/company.svg"
            alt=""
            aria-hidden
            className="h-[44px] w-[44px] shrink-0 rounded-full tablet:h-[clamp(52px,4.72vw,68px)] tablet:w-[clamp(52px,4.72vw,68px)] min-[1920px]:h-[85px] min-[1920px]:w-[85px] min-[2560px]:h-[109px] min-[2560px]:w-[109px]"
          />
          <h1 className="text-[36px] font-semibold leading-none tracking-[-0.04em] tablet:text-[clamp(40px,3.82vw,55px)] min-[1920px]:text-[69px] min-[2560px]:text-[88px]">
            {project.title}
          </h1>
        </div>

        <div className="text-[length:var(--cs-body)] [--m:14px] tablet:[--m:clamp(14px,1.11vw,16px)] min-[1920px]:[--m:20px] min-[2560px]:[--m:26px] laptop:w-full laptop:justify-self-end">
          <p className="leading-[1.4] text-black/70 tablet:max-laptop:max-w-[600px]">{cs.summary}</p>
          <dl className="mt-[calc(var(--m)*1.5)] border-t border-black/10 tablet:mt-[calc(var(--m)*1.75)]">
            {cs.meta.map((m) => (
              <div key={m.label} className="grid grid-cols-2 pt-[calc(var(--m)*0.8)] leading-[1.4] first:pt-[calc(var(--m)*2)] tablet:grid-cols-[52%_48%]">
                <dt className="text-black/55">{m.label}</dt>
                <dd className="font-medium">
                  {Array.isArray(m.value)
                    ? m.value.map((v) => <span key={v} className="block">{v}</span>)
                    : m.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <div className="mx-5 border-t border-black/10 tablet:mx-[2.7vw]" />
      <div className="h-12 tablet:h-[84px]" />

      <CaseStudyBody cs={cs} />
      {/* Gap between the left column (Visit live website) and the CTA card */}
      <div aria-hidden className="hidden tablet:block tablet:h-[2.5vw]" />

      {/* Closing CTA */}
      <section className="px-5 tablet:px-[2.7vw]">
        <div className="rounded-[14px] border border-line bg-white px-5 py-20 text-left tablet:py-[140px] tablet:text-center">
          <p className="t-h2 font-semibold max-tablet:!text-[26px] max-tablet:!leading-[1.15]">
            You’re building something great.{" "}
            <br className="max-tablet:hidden" />
            <Em>Let’s talk about your project</Em>
          </p>
          <div className="mt-6 flex justify-start tablet:justify-center">
            <Pill href="/contact">Connect Now</Pill>
          </div>
        </div>
      </section>

      {/* Other case studies */}
      <section className="pb-16 pt-14 tablet:pb-[100px] tablet:pt-[72px]">
        <h2 className="px-5 t-h2 font-semibold tablet:px-[2.7vw]">
          See Other <Em>Case Studies</Em>
        </h2>
        <OtherCases projects={others} />
      </section>

      <Footer showCta={false} />
    </main>
  );
}
