"use client";

import { Fragment, useLayoutEffect, useRef } from "react";
import Link from "next/link";
import { gsap } from "@/lib/gsap";

// Desktop breakpoints at which Figma's exact line breaks kick in. Below them text wraps naturally.
const LINE_BP = {
  lg: { br: "hidden min-[1024px]:block", wrap: "min-[1024px]:whitespace-nowrap" },
  xl: { br: "hidden min-[1280px]:block", wrap: "min-[1280px]:whitespace-nowrap" },
  wide: { br: "hidden min-[1360px]:block", wrap: "min-[1360px]:whitespace-nowrap" },
} as const;

/**
 * Text with Figma's exact line breaks ("\n" in `text`). On wide screens each
 * line is forced (no extra wrapping), so the number of lines always matches
 * the design; on smaller screens it just wraps naturally.
 */
export function Lines({
  text,
  at = "lg",
  reveal = false,
}: {
  text: string;
  at?: keyof typeof LINE_BP;
  /** Wrap every line in a hidden span (data-intro-line) so IntroReveal can fade the lines in one by one */
  reveal?: boolean;
}) {
  const lines = text.split("\n");
  const bp = LINE_BP[at];
  return (
    <span className={lines.length > 1 ? bp.wrap : undefined}>
      {lines.map((l, i) => (
        <Fragment key={i}>
          {reveal ? (
            <span data-intro-line className="intro-hide">
              {l}
            </span>
          ) : (
            l
          )}
          {i < lines.length - 1 && (
            <>
              {" "}
              <br className={bp.br} />
            </>
          )}
        </Fragment>
      ))}
    </span>
  );
}

/** Italic IBM Plex Serif accent used inside Archivo headings. */
export function Em({
  children,
  className = "",
  weight,
  letterSpacing,
}: {
  children: React.ReactNode;
  className?: string;
  /** Optional letter-spacing override (e.g. "-1.8px"). Default -1.8px. */
  letterSpacing?: string;
  /** Italic weight. Default 500 (Medium) — matches the Figma heading weight; 600 = SemiBold. */
  weight?: number;
}) {
  return (
    <em
      style={{ fontWeight: weight ?? 500, letterSpacing: letterSpacing ?? "-1.8px" }}
      className={`font-serif font-normal italic [font-size:inherit] [line-height:inherit] ${className}`}
    >
      {children}
    </em>
  );
}

type PillProps = {
  href?: string;
  children: React.ReactNode;
  variant?: "dark" | "light" | "outline";
  className?: string;
};

export function Pill({
  href = "#",
  children,
  variant = "dark",
  className = "",
}: PillProps) {
  const styles = {
    dark: "bg-black text-white",
    light: "bg-white text-black",
    outline: "bg-white text-black border border-line",
  }[variant];
  // every CTA turns orange on hover (hover-capable devices only)
  const hover =
    "transition-colors duration-300 [@media(hover:hover)]:hover:border-[#FF5D37] [@media(hover:hover)]:hover:bg-[#FF5D37] [@media(hover:hover)]:hover:text-black";

  return (
    <Link
      href={href}
      className={`group t-cta inline-flex h-[2.4em] items-center rounded-full px-[1em] font-normal ${styles} ${hover} ${className}`}
    >
      {/* Double-text roll: label slides up and out, a copy slides up from below */}
      <span className="relative block h-[1.25em] overflow-hidden leading-[1.25]">
        <span className="flex flex-col transition-transform duration-[450ms] ease-[cubic-bezier(0.65,0,0.35,1)] [@media(hover:hover)]:group-hover:-translate-y-1/2 group-focus-visible:-translate-y-1/2">
          <span className="block h-[1.25em] whitespace-nowrap">{children}</span>
          <span className="block h-[1.25em] whitespace-nowrap" aria-hidden="true">
            {children}
          </span>
        </span>
      </span>
    </Link>
  );
}

/** 2×2 brand mark: three dark tiles + one orange diamond. */
export function LogoMark({
  className = "",
  muted = false,
}: {
  className?: string;
  muted?: boolean;
}) {
  const tile = muted ? "#5a5b60" : "#0a0a0a";
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      aria-hidden="true"
    >
      <rect x="1" y="1" width="10" height="10" rx="2.5" fill={tile} />
      <rect x="13" y="1" width="10" height="10" rx="2.5" fill={tile} />
      <rect x="1" y="13" width="10" height="10" rx="2.5" fill={tile} />
      <path
        d="M18 13.2c.3 0 .6.1.8.4l3.6 3.6c.5.5.5 1.2 0 1.7l-3.6 3.6a1.2 1.2 0 0 1-1.7 0l-3.6-3.6a1.2 1.2 0 0 1 0-1.7l3.6-3.6c.2-.3.5-.4.9-.4Z"
        fill="#f0542d"
      />
    </svg>
  );
}

/** Four-square glyph used on service / process rows. */
export function GridGlyph({
  className = "",
  color = "currentColor",
  accent = false,
}: {
  className?: string;
  color?: string;
  accent?: boolean;
}) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <rect x="2" y="2" width="9" height="9" rx="2" fill={color} />
      <rect x="13" y="2" width="9" height="9" rx="2" fill={color} />
      <rect x="2" y="13" width="9" height="9" rx="2" fill={color} />
      <path
        d="M17.5 13.5 22 18l-4.5 4.5L13 18l4.5-4.5Z"
        fill={accent ? "#f0542d" : color}
      />
    </svg>
  );
}

/**
 * "KOMAL.DESIGN" wordmark that always fits exactly the width of its container.
 * The font-size is measured and adjusted on mount / resize, so the text can
 * never overflow, and the accent dot can never be squeezed out.
 */
export function Wordmark({
  className = "",
  dotClassName = "bg-accent",
  syncHeader = false,
  animate = false,
}: {
  className?: string;
  dotClassName?: string;
  /** Page-load intro: letters rise one by one from the bottom (hero wordmark only). */
  animate?: boolean;
  /** Publish the K / N ink edges so the header can line up with them (hero wordmark only). */
  syncHeader?: boolean;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const kRef = useRef<HTMLSpanElement>(null); // first letter ("K")
  const nRef = useRef<HTMLSpanElement>(null); // last letter ("N")

  useLayoutEffect(() => {
    const wrap = wrapRef.current;
    const inner = innerRef.current;
    if (!wrap || !inner) return;

    const fit = () => {
      const BASE = 100; // measure at a known size, then scale
      inner.style.fontSize = `${BASE}px`;
      const natural = inner.getBoundingClientRect().width;
      const available = wrap.clientWidth;
      if (natural > 0 && available > 0) {
        inner.style.fontSize = `${(BASE * available) / natural}px`;
      }
      if (syncHeader) publishInk();
    };

    // The header lines up with the wordmark's visible letters: the logo with the
    // left edge of the "K", the CTA with the right edge of the "N". We find those
    // ink edges (letter box + glyph side bearing) and publish them as CSS variables
    // the header reads (--ink-l / --ink-r, px from the viewport edges).
    const ctx = document.createElement("canvas").getContext("2d");
    const root = document.documentElement;
    const publishInk = () => {
      const kEl = kRef.current;
      const nEl = nRef.current;
      if (!kEl || !nEl) return;
      const size = parseFloat(inner.style.fontSize);
      if (!(size > 0)) return;
      const REF = 1000; // canvas bounding boxes are whole px, so measure big for sub-pixel accuracy
      let l = 0.075; // fallback bearings in em (Archivo Medium)
      let abr: number | null = null;
      if (ctx) {
        const cs = getComputedStyle(inner);
        ctx.font = `${cs.fontWeight} ${REF}px ${cs.fontFamily}`;
        const ml = -ctx.measureText("K").actualBoundingBoxLeft / REF;
        const mr = ctx.measureText("N").actualBoundingBoxRight / REF;
        if (Number.isFinite(ml) && ml > -0.05 && ml < 0.2) l = ml;
        if (Number.isFinite(mr) && mr > 0.2 && mr < 1.2) abr = mr;
      }
      const k = kEl.getBoundingClientRect();
      const n = nEl.getBoundingClientRect();
      const left = k.left + l * size;
      const right = abr !== null ? n.left + abr * size : n.right - 0.075 * size;
      const vw = root.clientWidth;
      if (left < 0 || right > vw + 1 || right <= left) return;
      const padL = `${left.toFixed(2)}px`;
      const padR = `${Math.max(0, vw - right).toFixed(2)}px`;
      root.style.setProperty("--ink-l", padL);
      root.style.setProperty("--ink-r", padR);
      // also set directly on the header (inline style always wins, and is visible in DevTools)
      const header = document.querySelector("header");
      if (header) {
        header.style.paddingLeft = padL;
        header.style.paddingRight = padR;
        header.setAttribute("data-ink-aligned", `${padL} / ${padR}`);
      }
    };

    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(wrap);
    // re-fit once the web font has actually loaded
    document.fonts?.ready.then(fit);
    window.addEventListener("resize", fit);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", fit);
      if (syncHeader) {
        root.style.removeProperty("--ink-l");
        root.style.removeProperty("--ink-r");
        const header = document.querySelector("header");
        if (header) {
          header.style.paddingLeft = "";
          header.style.paddingRight = "";
          header.removeAttribute("data-ink-aligned");
        }
      }
    };
  }, [syncHeader]);

  // Page-load intro: letters and dot emerge one by one from behind #hero-card below,
  // glowing orange as each letter rises into place and settling back to ghost grey.
  useLayoutEffect(() => {
    if (!animate) return;
    const inner = innerRef.current;
    if (!inner) return;
    const letters = Array.from(inner.querySelectorAll<HTMLElement>("[data-wm-letter]"));
    const dotEl = inner.querySelector<HTMLElement>("[data-wm-dot]");
    const reveal = () => {
      letters.forEach((l) => {
        l.style.transform = "";
        l.style.color = "";
      });
      if (dotEl) {
        dotEl.style.transform = "";
      }
    };
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      reveal();
      return;
    }

    const baseColor = getComputedStyle(inner).color || "#dcdcdc";
    const ORANGE = "#f0542d";
    const STAGGER = 0.09;
    const START_DELAY = 0.15;
    const startOffset = () => Math.max(80, Math.ceil(inner.offsetHeight * 1.45));

    const tl = gsap.timeline({ paused: true });
    letters.forEach((el, i) => {
      const idx = i >= 5 ? i + 1 : i; // leave one beat for the dot between L and D
      const t = START_DELAY + idx * STAGGER;

      tl.fromTo(
        el,
        { y: startOffset, color: ORANGE },
        {
          y: 0,
          duration: 0.6,
          ease: "power3.out",
          clearProps: "transform",
        },
        t,
      );
      tl.to(
        el,
        {
          color: baseColor,
          duration: 0.38,
          ease: "power2.out",
          clearProps: "color",
        },
        t + 0.28,
      );
    });

    if (dotEl) {
      tl.fromTo(
        dotEl,
        { y: startOffset },
        {
          y: 0,
          duration: 0.6,
          ease: "power3.out",
          clearProps: "transform",
        },
        START_DELAY + 5 * STAGGER,
      );
    }

    // wait for the font so the letters do not jump, but never longer than 600ms
    let started = false;
    const play = () => {
      if (started) return;
      started = true;
      tl.play();
    };
    const fallback = window.setTimeout(play, 600);
    document.fonts?.ready.then(() => {
      window.clearTimeout(fallback);
      play();
    }) ?? play();
    return () => {
      window.clearTimeout(fallback);
      tl.kill();
      reveal();
    };
  }, [animate]);

  const letter = (ch: string, ref?: React.Ref<HTMLSpanElement>, i = 0) => (
    <span
      key={`${ch}-${i}`}
      className="inline-block px-[0.06em] -mx-[0.06em]"
    >
      <span
        ref={ref}
        data-wm-letter
        className="inline-block"
        style={animate ? { transform: "translateY(1.45em)" } : undefined}
      >
        {ch}
      </span>
    </span>
  );

  return (
    <div
      ref={wrapRef}
      className={`w-full select-none overflow-x-clip ${className}`}
      aria-label="Komal.Design"
    >
      <div
        ref={innerRef}
        // rough first-paint size (before JS measures), avoids a big jump
        style={{ fontSize: "13vw" }}
        className="flex w-max items-baseline whitespace-nowrap font-sans font-medium uppercase leading-[0.85] tracking-[-0.04em]"
        aria-hidden="true"
      >
        <span>
          {letter("K", kRef)}
          {"omal".split("").map((c, i) => letter(c, undefined, i))}
        </span>
        <span
          data-wm-dot
          className={`ml-[0.145em] mr-[0.045em] inline-block h-[0.11em] w-[0.11em] shrink-0 rounded-full ${dotClassName}`}
          style={animate ? { transform: "translateY(1.45em)" } : undefined}
        />
        <span>
          {"Desig".split("").map((c, i) => letter(c, undefined, i))}
          {letter("n", nRef)}
        </span>
      </div>
    </div>
  );
}
