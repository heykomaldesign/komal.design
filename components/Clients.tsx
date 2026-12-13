import Image from "next/image";
import { Em } from "./ui";

// Grey SVGs in /public/logos (exported from Figma at ~0.71x). `w`/`h` are the display size in CSS px; height follows the aspect ratio.
const clients = [
  { name: "Samiah", src: "/logos/samiah.svg", w: 144, h: 44 },
  { name: "Flowdit", src: "/logos/flowdit.svg", w: 135, h: 27 },
  { name: "Mimber Academy", src: "/logos/mimber.svg", w: 165, h: 61 },
  { name: "Navjyoti India Foundation", src: "/logos/navjyoti.svg", w: 109, h: 41 },
  { name: "Coralis", src: "/logos/coralis.svg", w: 102, h: 32 },
  { name: "Catalyx", src: "/logos/catalyx.svg", w: 131, h: 55 },
  { name: "Culturex", src: "/logos/culturex.svg", w: 135, h: 28 },
  { name: "Mecnex", src: "/logos/mecnex.svg", w: 97, h: 35 },
];

const cornerCls =
  "pointer-events-none absolute h-[5px] w-[5px] bg-[#b0b0b0] transition-colors duration-200 group-hover:bg-[#f0542d]";

function LogoRow({ hidden = false }: { hidden?: boolean }) {
  return (
    <ul
      className="flex shrink-0 items-center gap-10 pr-10 tablet:gap-14 tablet:pr-14"
      aria-hidden={hidden || undefined}
    >
      {clients.map((c) => (
        <li key={c.name} className="shrink-0">
          <div className="group relative flex h-[32px] w-[78px] items-center justify-center border border-[#b0b0b0] px-2 py-1.5 transition-colors duration-200 hover:border-[#f0542d] tablet:h-[38px] tablet:w-[92px] tablet:px-2.5 tablet:py-1.5 min-[1920px]:h-[46px] min-[1920px]:w-[112px] min-[2560px]:h-[56px] min-[2560px]:w-[140px]">
            <span aria-hidden="true" className={`${cornerCls} -left-[3px] -top-[3px]`} />
            <span aria-hidden="true" className={`${cornerCls} -right-[3px] -top-[3px]`} />
            <span aria-hidden="true" className={`${cornerCls} -bottom-[3px] -left-[3px]`} />
            <span aria-hidden="true" className={`${cornerCls} -bottom-[3px] -right-[3px]`} />
            <Image
              src={c.src}
              alt={hidden ? "" : c.name}
              width={c.w}
              height={c.h}
              className="h-full w-full select-none object-contain"
              draggable={false}
              unoptimized
            />
          </div>
        </li>
      ))}
    </ul>
  );
}

export default function Clients() {
  return (
    <section className="clients-section pb-12 pt-24 text-center">
      <h2 className="mx-auto px-5 t-h2 font-semibold">
        More than <Em>15+ brands</Em> have
        <br />
        already trusted
      </h2>

      {/* Marquee: the row is rendered twice and slides by exactly one row width */}
      <div className="marquee mx-auto mt-8 max-w-[1000px] overflow-hidden px-0 py-2 min-[1920px]:max-w-[1300px] min-[2560px]:max-w-[1700px]">
        <div className="marquee-track flex w-max">
          <LogoRow />
          <LogoRow hidden />
        </div>
      </div>
    </section>
  );
}
