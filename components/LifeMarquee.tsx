"use client";

import { useEffect, useRef } from "react";

export type Photo = { src: string; alt: string; w: number; h: number };

// Two rows of photos that drift sideways on their own.
//  - scrolling DOWN (the default): top row moves right → left, bottom row left → right
//  - scrolling UP: both rows reverse; scroll down again and they go back to the start direction
// Intrinsic sizes are only used for the aspect ratio, every tile has the same height.
const top: Photo[] = [
  { src: "/images/life/cat.jpg", alt: "Orange cat lounging on a black sofa", w: 308, h: 308 },
  { src: "/images/life/lamp.jpg", alt: "A drink next to a small lamp", w: 308, h: 308 },
  { src: "/images/life/park.jpg", alt: "Walking through a green park with a stage in the background", w: 308, h: 308 },
  { src: "/images/life/building.jpg", alt: "Green glass building facade at sunset", w: 308, h: 308 },
  { src: "/images/life/car.jpg", alt: "Red sports car on a screen", w: 308, h: 308 },
  { src: "/images/life/coffee.jpg", alt: "Cappuccino with leaf latte art", w: 308, h: 308 },
  { src: "/images/life/gym.jpg", alt: "Mirror selfie at the gym", w: 308, h: 308 },
];
const bottom: Photo[] = [
  { src: "/images/life/street.jpg", alt: "Cobbled street with stone statues", w: 308, h: 308 },
  { src: "/images/life/laptop.jpg", alt: "Team working on a laptop over snacks", w: 308, h: 308 },
  { src: "/images/life/monitor.jpg", alt: "Design work on a monitor", w: 308, h: 308 },
  { src: "/images/life/pool.jpg", alt: "Poolside under a cloudy sky", w: 308, h: 308 },
  { src: "/images/life/mirror.jpg", alt: "Mirror selfie in a navy top", w: 297, h: 308 },
  { src: "/images/life/cafe.jpg", alt: "Cafe tables on a patterned floor", w: 308, h: 308 },
  { src: "/images/life/eyes.jpg", alt: "Pen sketch of eyes", w: 308, h: 308 },
];

const COPIES = 3; // enough copies that a row never runs out of photos while it wraps
const BASE_SPEED = 45; // px per second
const SCROLL_BOOST = 0.12; // extra px/s per px/s of scroll speed
const MAX_BOOST = 420;

function Group({
  photos,
  hidden,
  heightClass,
}: {
  photos: Photo[];
  hidden?: boolean;
  heightClass: string;
}) {
  return (
    <div
      className="flex shrink-0 gap-[10px] pr-[10px] tablet:gap-[12px] tablet:pr-[12px]"
      aria-hidden={hidden || undefined}
    >
      {photos.map((p) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={p.src}
          src={p.src}
          alt={hidden ? "" : p.alt}
          draggable={false}
          style={{ aspectRatio: `${p.w} / ${p.h}` }}
          className={`${heightClass} w-auto shrink-0 rounded-[10px] object-cover`}
        />
      ))}
    </div>
  );
}

function Row({
  photos,
  trackRef,
  heightClass,
}: {
  photos: Photo[];
  trackRef: React.RefObject<HTMLDivElement | null>;
  heightClass: string;
}) {
  return (
    <div className="overflow-hidden">
      <div ref={trackRef} className="flex w-max will-change-transform">
        {Array.from({ length: COPIES }, (_, i) => (
          <Group key={i} photos={photos} hidden={i > 0} heightClass={heightClass} />
        ))}
      </div>
    </div>
  );
}

// Reusable marquee: one row (right → left) or two rows (second one left → right).
// Same speed and scroll behaviour everywhere it is used.
export function PhotoMarquee({
  top: topPhotos,
  bottom: bottomPhotos,
  heightClass = "h-[44vw] tablet:h-[18.2vw]",
  className = "",
}: {
  top: Photo[];
  bottom?: Photo[];
  heightClass?: string;
  className?: string;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const topRef = useRef<HTMLDivElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const topEl = topRef.current;
    const botEl = bottomRef.current; // null when there is only one row
    if (!wrap || !topEl) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let dir = 1; // 1 = start direction (scrolling down), -1 = reversed (scrolling up)
    let speed = BASE_SPEED; // current signed speed, eased towards the target
    let boost = 0;
    let pos = 0; // distance travelled; the top row uses it as is, the bottom row mirrors it
    let lastY = window.scrollY;
    let lastScrollT = performance.now();
    let lastT = performance.now();
    let visible = true;
    let raf = 0;

    const onScroll = () => {
      const now = performance.now();
      const y = window.scrollY;
      const dy = y - lastY;
      if (dy !== 0) {
        dir = dy > 0 ? 1 : -1;
        const v = (Math.abs(dy) / Math.max(1, now - lastScrollT)) * 1000; // px/s
        boost = Math.min(v * SCROLL_BOOST, MAX_BOOST);
      }
      lastY = y;
      lastScrollT = now;
    };

    const apply = () => {
      const wt = topEl.firstElementChild?.getBoundingClientRect().width ?? 0;
      if (!wt) return;
      const a = ((pos % wt) + wt) % wt;
      topEl.style.transform = `translate3d(${-a}px,0,0)`; // right → left
      if (botEl) {
        const wb = botEl.firstElementChild?.getBoundingClientRect().width ?? 0;
        if (!wb) return;
        const b = ((pos % wb) + wb) % wb;
        botEl.style.transform = `translate3d(${-wb + b}px,0,0)`; // left → right
      }
    };

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - lastT) / 1000);
      lastT = now;
      if (visible) {
        boost *= Math.pow(0.04, dt); // the boost fades out quickly after scrolling stops
        const target = dir * (BASE_SPEED + boost);
        speed += (target - speed) * (1 - Math.pow(0.001, dt)); // eased direction flip
        pos += speed * dt;
        apply();
      }
      raf = requestAnimationFrame(loop);
    };

    apply();
    if (!reduced) {
      window.addEventListener("scroll", onScroll, { passive: true });
      raf = requestAnimationFrame(loop);
    }
    const io = new IntersectionObserver(
      ([e]) => {
        visible = e.isIntersecting;
      },
      { threshold: 0 },
    );
    io.observe(wrap);
    const ro = new ResizeObserver(apply);
    ro.observe(wrap);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      io.disconnect();
      ro.disconnect();
    };
  }, []);

  return (
    <div ref={wrapRef} className={`flex flex-col gap-[10px] tablet:gap-[12px] ${className}`}>
      <Row photos={topPhotos} trackRef={topRef} heightClass={heightClass} />
      {bottomPhotos && <Row photos={bottomPhotos} trackRef={bottomRef} heightClass={heightClass} />}
    </div>
  );
}

export default function LifeMarquee() {
  return <PhotoMarquee top={top} bottom={bottom} className="mt-10 tablet:mt-14" />;
}
