"use client";

import { useEffect, useRef } from "react";

/**
 * 3D image wheel for the hero's right-hand slot (#hero-video-slot).
 *
 * Motion model ported from the reference wheel:
 * - The front slot is ALWAYS open. The card in it faces you, grows and leans; its neighbours part around it.
 *   Because the slot never opens/closes, cards hand over to each other continuously (no pop-in).
 * - Wheel / trackpad / drag move a target; the wheel glides to it (exponential follow-through).
 * - While the cursor is over the wheel the page does NOT scroll. Move off it and the page scrolls normally.
 * - Click a card to bring it to the front. Vertical touch swipes still scroll the page.
 *
 * Images: /public/images/wheel/01.webp … 22.webp (840×720, rounded corners baked in).
 */
const COUNT = 22;
const IMAGES = Array.from({ length: COUNT }, (_, i) => `/images/wheel/${String(i + 1).padStart(2, "0")}.webp`);

const CONFIG = {
  cardSize: 130,        // card HEIGHT, px at design scale
  cardAspect: 1400 / 1200,
  radius: 280,          // ring radius, px at design scale
  tilt: 20,             // elevation tilt, deg
  centerGap: 0.44,      // how far neighbours part around the front card
  centerScale: 1.5,     // size of the front card
  depthShade: 0.16,     // darkening toward the back
  speed: 1.2,           // auto-rotate, cards per second (0 = off). Keeps going while the cursor is on the wheel; pauses only while dragging / scrolling.
  direction: 1,         // 1 = front travels left → right, -1 = right → left
  dragSpeed: 0.26,      // cards per 100px of drag (lower = slower)
  scrollSpeed: 0.12,    // cards per 100px of wheel / trackpad
  glide: 4,             // follow-through smoothness (lower = heavier)
  friction: 40,         // inertia carry on release (higher = flings less)
};
const OPEN = 1.0;       // travel (in cards) over which a card opens/closes — wide, so two cards are part-open at once during a handover

export default function ImageWheel() {
  const stageRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const floorRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const imgRefs = useRef<(HTMLImageElement | null)[]>([]);

  useEffect(() => {
    const stage = stageRef.current;
    const ring = ringRef.current;
    const floor = floorRef.current;
    if (!stage || !ring || !floor) return;

    const N = COUNT;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const idle = reduce ? 0 : CONFIG.speed;

    type CardState = { el: HTMLDivElement; img: HTMLImageElement; w: number; h: number; sh: number; b: number };
    const cards: CardState[] = [];
    for (let i = 0; i < N; i++) {
      const el = cardRefs.current[i];
      const img = imgRefs.current[i];
      if (!el || !img) return;
      cards.push({ el, img, w: 0, h: 0, sh: -1, b: -1 });
    }

    /* ---------- responsive: sized from the slot itself ---------- */
    let S = 1;
    let RM = 1;
    const resize = () => {
      const w = stage.clientWidth || 1;
      const h = stage.clientHeight || 1;
      let Wd: number;
      if (w < 420) { Wd = 620; RM = 0.82; } else { Wd = 760; RM = 1; }
      S = Math.max(0.2, Math.min(w / Wd, h / 460, 1.6));
      stage.style.perspective = `${2400 * S}px`;
    };
    const ro = new ResizeObserver(resize);
    ro.observe(stage);
    resize();

    /* ---------- motion state (units = cards) ---------- */
    let pos = 0, target = 0, vel = 0;
    let dragging = false, lastX = 0, lastT = 0, downX = 0, moved = false;
    let hovering = false, wheelTimer = 0, visible = true;

    const mod = (a: number, n: number) => ((a % n) + n) % n;
    const wrapD = (d: number) => mod(d + N / 2, N) - N / 2;
    const smooth = (t: number) => t * t * (3 - 2 * t);
    const snap = (v: number) => Math.round(v);

    /* ---------- render ---------- */
    const render = () => {
      const R = CONFIG.radius * S * RM;
      const size = CONFIG.cardSize * S;
      const sideDeg = CONFIG.centerGap * 127;
      const tilt = CONFIG.tilt;
      const parkStep = (180 - sideDeg) / (N / 2 - 1);
      ring.style.transform = `translateY(${-50 * S}px) rotateX(${-tilt}deg)`;

      let wMax = 0;
      for (let i = 0; i < N; i++) {
        const c = cards[i];
        const d = wrapD(i - pos), ad = Math.abs(d), sg = d < 0 ? -1 : 1;
        const u = smooth(Math.min(1, ad / OPEN));      // 0 = in the front slot, 1 = parked
        const w = 1 - u;                                // openness

        const ang = sg * (sideDeg * u + parkStep * Math.max(0, ad - 1));
        const yaw = -sg * 90 * u;

        const H = size * (1 + (CONFIG.centerScale - 1) * w);
        const W = H * CONFIG.cardAspect;
        if (c.w !== W || c.h !== H) {
          c.w = W; c.h = H;
          c.el.style.width = `${W}px`; c.el.style.height = `${H}px`;
        }
        const cos = Math.cos((ang * Math.PI) / 180);
        c.el.style.transform =
          `translate(${-W / 2}px,${-H / 2}px) rotateY(${ang}deg) translateZ(${R + 40 * S * w}px) ` +
          `rotateY(${yaw}deg) rotateX(${tilt * w}deg)`;
        c.el.style.zIndex = String(Math.round(1000 - ad * 10));

        // depth shading — only touch the filter when the value really changes (cheap)
        const b = Math.round((1 - Math.max(0, CONFIG.depthShade * (1 - cos)) * (1 - w)) * 100) / 100;
        if (b !== c.b) { c.b = b; c.img.style.filter = b >= 1 ? "none" : `brightness(${b})`; }
        if (c.sh !== S) { c.sh = S; c.el.style.filter = `drop-shadow(0 ${3 * S}px ${8 * S}px rgba(0,0,0,0.14))`; }
        if (w > wMax) wMax = w;
      }
      const fw = 446 * S * (0.5 + 0.5 * RM), fh = 108 * S;
      floor.style.width = `${fw}px`; floor.style.height = `${fh}px`;
      floor.style.transform = `translate(${-fw / 2}px, ${179 * S * (0.45 + 0.55 * RM) - fh / 2}px)`;
      floor.style.opacity = String(wMax);
    };

    /* ---------- loop ---------- */
    let prev = performance.now();
    let raf = 0;
    let shown = false;
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (now - prev) / 1000);
      prev = now;
      if (!visible) return;
      if (!dragging) {
        if (idle && !wheelTimer && Math.abs(target - pos) < 0.02) target += -CONFIG.direction * idle * dt;
        const k = reduce ? 1 : 1 - Math.exp(-dt * CONFIG.glide);
        pos += (target - pos) * k;
        if (Math.abs(target - pos) < 0.0005) pos = target;
      }
      render();
      if (!shown) { shown = true; ring.style.opacity = "1"; }
    };
    raf = requestAnimationFrame(frame);

    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; prev = performance.now(); });
    io.observe(stage);

    /* ---------- input ---------- */
    const onEnter = (e: PointerEvent) => { if (e.pointerType === "mouse") hovering = true; };
    const onLeave = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      hovering = false;
      if (!dragging) target = pos;                       // resume drift from where it is
    };
    const onDown = (e: PointerEvent) => {
      dragging = true; moved = false; vel = 0;
      downX = lastX = e.clientX; lastT = performance.now();
      target = pos;
      try { stage.setPointerCapture(e.pointerId); } catch {}
      stage.style.cursor = "grabbing";
    };
    const onMove = (e: PointerEvent) => {
      if (!dragging) return;
      const now = performance.now(), dx = e.clientX - lastX;
      if (Math.abs(e.clientX - downX) > 5) moved = true;
      const dp = (-dx / S) * CONFIG.dragSpeed / 100;
      pos += dp; target = pos;
      const dt = Math.max(1, now - lastT) / 1000;
      vel = vel * 0.6 + (dp / dt) * 0.4;
      lastX = e.clientX; lastT = now;
    };
    const release = (e: PointerEvent) => {
      if (!dragging) return;
      dragging = false; stage.style.cursor = "grab";
      if (!moved) {                                      // click → bring that card to the front
        const el = (document.elementFromPoint(e.clientX, e.clientY) as HTMLElement | null)?.closest?.("[data-card]") as HTMLElement | null;
        if (el) target = pos + wrapD(Number(el.dataset.i) - pos);
        else target = snap(pos);
        return;
      }
      const carry = reduce ? 0 : vel / CONFIG.friction;
      target = snap(pos + Math.max(-2, Math.min(2, carry)));
    };
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();                                // cursor is on the wheel → page must not scroll
      const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      const unit = e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? 400 : 1;
      const dc = Math.max(-120, Math.min(120, delta * unit));
      target += (dc / 100) * CONFIG.scrollSpeed;
      window.clearTimeout(wheelTimer);
      wheelTimer = window.setTimeout(() => { wheelTimer = 0; target = snap(target); }, 260);
    };
    stage.addEventListener("wheel", onWheel, { passive: false });
    stage.addEventListener("pointerdown", onDown);
    stage.addEventListener("pointermove", onMove);
    stage.addEventListener("pointerup", release);
    stage.addEventListener("pointercancel", release);
    stage.addEventListener("pointerenter", onEnter);
    stage.addEventListener("pointerleave", onLeave);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.clearTimeout(wheelTimer);
      stage.removeEventListener("wheel", onWheel);
      stage.removeEventListener("pointerdown", onDown);
      stage.removeEventListener("pointermove", onMove);
      stage.removeEventListener("pointerup", release);
      stage.removeEventListener("pointercancel", release);
      stage.removeEventListener("pointerenter", onEnter);
      stage.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <div
      ref={stageRef}
      role="img"
      aria-label="Selected work — a rotating 3D wheel of project images"
      className="absolute inset-0 select-none"
      style={{ touchAction: "pan-y", cursor: "grab", userSelect: "none", WebkitUserSelect: "none" }}
    >
      <div
        ref={floorRef}
        aria-hidden="true"
        style={{
          position: "absolute", left: "50%", top: "50%", pointerEvents: "none", opacity: 0,
          background: "radial-gradient(ellipse at center, rgba(0,0,0,.30) 0%, rgba(0,0,0,.14) 38%, rgba(0,0,0,0) 70%)",
        }}
      />
      <div
        ref={ringRef}
        style={{ position: "absolute", left: "50%", top: "50%", width: 0, height: 0, transformStyle: "preserve-3d", opacity: 0 }}
      >
        {IMAGES.map((src, i) => (
          <div
            key={src}
            data-card=""
            data-i={i}
            ref={(el) => { cardRefs.current[i] = el; }}
            style={{ position: "absolute", left: 0, top: 0, willChange: "transform" }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              ref={(el) => { imgRefs.current[i] = el; }}
              src={src}
              alt=""
              draggable={false}
              decoding="async"
              style={{ width: "100%", height: "100%", objectFit: "cover", display: "block", pointerEvents: "none" }}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
