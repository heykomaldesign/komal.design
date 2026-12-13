"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

// Single place to register GSAP plugins — import { gsap, ScrollTrigger } from "@/lib/gsap"
// in every component that animates, so all future animations share one setup.
if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
  // Phones: the address bar showing/hiding changes the viewport height while
  // scrolling; don't re-measure every pin because of it (causes jumps / broken pins).
  ScrollTrigger.config({ ignoreMobileResize: true });
}

export { gsap, ScrollTrigger };
