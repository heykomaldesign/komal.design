import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Em } from "@/components/ui";
import ProjectCard from "@/components/ProjectCard";
import { projects } from "@/lib/projects";

export default function WorkPage() {
  return (
    <main className="relative tablet:[--gutter:2.7vw]">
      <Navbar />

      <section className="px-5 pb-16 pt-12 tablet:px-[2.7vw] tablet:pb-24 tablet:pt-[72px]">
        <div className="grid items-center gap-6 laptop:grid-cols-[59%_1fr]">
          <h1 className="t-h1 font-medium">
            Here are few projects
            <br className="hidden tablet:block" /> <Em>to brag</Em> about
          </h1>
          <p className="t-body-lg text-black/90 laptop:max-w-[640px]">
            I design SaaS products, apps, websites and brands,
            <br className="hidden min-[1440px]:block" /> from the first flow to the
            design system developers
            <br className="hidden min-[1440px]:block" /> build on.
          </p>
        </div>

        <div className="mt-14 grid gap-4 tablet:grid-cols-2 tablet:mt-[120px] tablet:max-laptop:mt-[60px] laptop:grid-cols-3 laptop:gap-[1.3vw] min-[1920px]:grid-cols-4">
          {projects.map((p) => (
            <ProjectCard
              key={p.title}
              project={p}
              linked={false} // case studies not live yet: set to true (or remove) to re-enable links
              className="flex w-full flex-col"
              wrapTags
              smallDesc
              sizes="(min-width: 1920px) 25vw, (min-width: 769px) 33vw, (min-width: 576px) 50vw, 100vw"
            />
          ))}
        </div>
      </section>

      <Footer />
    </main>
  );
}
