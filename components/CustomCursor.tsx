"use client";

import { useEffect, useRef } from "react";

/**
 * Viewfinder cursor: an orange dot sits exactly on the pointer while a
 * bracket frame trails behind it (eased) and settles around the dot.
 * Over links/buttons the frame expands. Mouse devices only; touch devices
 * keep the normal behaviour.
 */
const FRAME = 44; // px, resting size of the bracket frame
const FRAME_HOVER = 64; // px, size over clickable elements
const EASE = 0.16; // 0–1, lower = more lag

const CLICKABLE =
  'a[href], button, [role="button"], [role="tab"], summary, select, label[for], input[type="submit"], input[type="checkbox"]';

export default function CustomCursor() {
  const dot = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    if (!fine.matches) return;

    const root = document.documentElement;
    root.classList.add("has-custom-cursor");

    let mx = 0, my = 0; // pointer
    let fx = 0, fy = 0; // frame (eased)
    let size = FRAME, targetSize = FRAME;
    let shown = false;
    let raf = 0;

    const onMove = (e: MouseEvent) => {
      mx = e.clientX;
      my = e.clientY;
      if (!shown) {
        shown = true;
        fx = mx;
        fy = my;
        dot.current?.style.setProperty("opacity", "1");
        frame.current?.style.setProperty("opacity", "1");
      }
      const t = e.target as Element | null;
      targetSize = t && t.closest?.(CLICKABLE) ? FRAME_HOVER : FRAME;
    };
    const onLeave = () => {
      shown = false;
      dot.current?.style.setProperty("opacity", "0");
      frame.current?.style.setProperty("opacity", "0");
    };

    const tick = () => {
      fx += (mx - fx) * EASE;
      fy += (my - fy) * EASE;
      size += (targetSize - size) * 0.2;
      if (dot.current)
        dot.current.style.transform = `translate3d(${mx}px, ${my}px, 0) translate(-50%, -50%)`;
      if (frame.current) {
        frame.current.style.width = frame.current.style.height = `${size}px`;
        frame.current.style.transform = `translate3d(${fx}px, ${fy}px, 0) translate(-50%, -50%)`;
      }
      raf = requestAnimationFrame(tick);
    };

    window.addEventListener("mousemove", onMove, { passive: true });
    document.addEventListener("mouseleave", onLeave);
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseleave", onLeave);
      root.classList.remove("has-custom-cursor");
    };
  }, []);

  const corner = "absolute h-[26%] w-[26%] border-white";
  return (
    <>
      {/* bracket frame: white + difference blend = black on light, white on dark */}
      <div
        ref={frame}
        aria-hidden
        className="pointer-events-none fixed left-0 top-0 z-[9999] opacity-0 mix-blend-difference transition-opacity duration-300"
        style={{ width: FRAME, height: FRAME }}
      >
        <span className={`${corner} left-0 top-0 border-l-[2px] border-t-[2px]`} />
        <span className={`${corner} right-0 top-0 border-r-[2px] border-t-[2px]`} />
        <span className={`${corner} bottom-0 left-0 border-b-[2px] border-l-[2px]`} />
        <span className={`${corner} bottom-0 right-0 border-b-[2px] border-r-[2px]`} />
      </div>
      {/* dot: site orange, stays on the pointer */}
      <div
        ref={dot}
        aria-hidden
        className="pointer-events-none fixed left-0 top-0 z-[10000] h-[6px] w-[6px] rounded-full bg-accent opacity-0 transition-opacity duration-300"
      />
    </>
  );
}
