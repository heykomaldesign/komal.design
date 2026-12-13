import Image from "next/image";
import type { Project } from "@/lib/projects";

/**
 * Blurred backdrop + inset screenshot that slides up when the parent `.group`
 * is hovered. Render it inside a `relative overflow-hidden` box.
 */
export default function ProjectImage({
  project: p,
  sizes,
}: {
  project: Project;
  sizes: string;
}) {
  return (
    <>
      <Image
        src={p.bg}
        alt=""
        fill
        sizes={sizes}
        className="scale-[1.04] object-cover"
      />
      <div className="absolute left-[16.8%] top-[20%] h-full w-[66.3%] translate-y-0 overflow-hidden rounded-t-[3px] bg-white shadow-[0_10px_30px_rgba(0,0,0,0.22)] transition-transform duration-[700ms] ease-[cubic-bezier(0.65,0,0.35,1)] will-change-transform [@media(hover:hover)]:group-hover:-translate-y-[10.6%]">
        {p.shot ? (
          <Image
            src={p.shot}
            alt={`${p.title} website`}
            fill
            sizes="(min-width: 576px) 24vw, 70vw"
            className="object-cover object-top"
          />
        ) : (
          /* placeholder until the real screenshot is added */
          <div aria-hidden className="flex flex-col gap-3 p-4">
            <div className="h-2 w-1/3 rounded-full bg-black/10" />
            <div className="mt-4 h-4 w-4/5 rounded-full bg-black/10" />
            <div className="h-4 w-3/5 rounded-full bg-black/10" />
            <div className="mt-3 h-24 w-full rounded-md bg-black/[0.06]" />
          </div>
        )}
      </div>
    </>
  );
}
