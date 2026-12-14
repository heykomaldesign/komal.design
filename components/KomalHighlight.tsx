"use client";

import { useEffect, useRef } from "react";

export default function KomalHighlight() {
  const boxRef = useRef<HTMLSpanElement>(null);
  const badgeRef = useRef<HTMLSpanElement>(null);
  const targetRef = useRef(100);
  const currentRef = useRef(100);
  const hoveringRef = useRef(false);
  const rafRef = useRef(0);

  useEffect(() => {
    return () => {
      cancelAnimationFrame(rafRef.current);
    };
  }, []);

  function animateTo(nextTarget: number, isHovering: boolean) {
    targetRef.current = nextTarget;
    hoveringRef.current = isHovering;
    if (rafRef.current) return;

    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;

      const diff = targetRef.current - currentRef.current;
      if (Math.abs(diff) < 0.05) {
        currentRef.current = targetRef.current;
        badgeRef.current?.style.setProperty("--k-left", `${currentRef.current}%`);
        rafRef.current = 0;
        return;
      }

      // Snappy smooth follow while cursor is present; calm return when cursor leaves
      const rate = hoveringRef.current ? 18 : 6;
      currentRef.current += diff * (1 - Math.exp(-dt * rate));
      badgeRef.current?.style.setProperty("--k-left", `${currentRef.current.toFixed(2)}%`);
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
  }

  function onPointerMove(e: React.PointerEvent<HTMLSpanElement>) {
    if (e.pointerType === "touch") return;
    const el = boxRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (!rect.width) return;
    const next = Math.min(100, Math.max(0, ((e.clientX - rect.left) / rect.width) * 100));
    animateTo(next, true);
  }

  return (
    <span
      ref={boxRef}
      className="relative mx-[0.04em] inline-block px-[0.1em] py-[0.02em]"
    >
      {/* Hover zone above the "komal" word (covering the top border, arrow, and badge) */}
      <span
        aria-hidden="true"
        onPointerMove={onPointerMove}
        onPointerLeave={() => animateTo(100, false)}
        className="absolute bottom-full -mb-[6px] -left-[20px] -right-[170px] h-[104px] max-tablet:right-[-20px]"
      />
      komal
      {/* Figma-style selection frame */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 border-[1.5px] border-[#0D99FF]"
      >
        {/* 4 corner handles */}
        <span className="absolute -left-[4px] -top-[4px] h-[7px] w-[7px] bg-[#0D99FF]" />
        <span className="absolute -right-[4px] -top-[4px] h-[7px] w-[7px] bg-[#0D99FF]" />
        <span className="absolute -bottom-[4px] -left-[4px] h-[7px] w-[7px] bg-[#0D99FF]" />
        <span className="absolute -bottom-[4px] -right-[4px] h-[7px] w-[7px] bg-[#0D99FF]" />

        {/* Rounded badge over the top of the orange arrow, floating above the top border line */}
        <span
          ref={badgeRef}
          className="absolute bottom-full mb-[8px] -ml-[2px] flex flex-col items-start gap-[4px] max-tablet:right-0 tablet:left-[var(--k-left,100%)]"
        >
          <span
            style={{ fontFamily: "var(--font-inter), sans-serif" }}
            className="inline-flex items-center whitespace-nowrap rounded-full bg-[#f0542d] px-[12px] py-[7px] text-[14px] font-normal leading-none tracking-normal text-white shadow-sm"
          >
            Rukhsar in disguise
          </span>
          <svg
            viewBox="0 0 18 18"
            className="h-[16px] w-[16px]"
            fill="none"
          >
            <path
              d="M2.5 2.5L15.5 7.2L9.4 9.5L7.1 15.6L2.5 2.5Z"
              fill="#f0542d"
            />
          </svg>
        </span>
      </span>
    </span>
  );
}
