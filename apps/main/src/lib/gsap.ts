import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export { gsap, ScrollTrigger };

/** 全站统一的动效语言：自然弹簧 + 三次缓动 */
export const EASE = {
  out: "power3.out",
  inOut: "power2.inOut",
  snap: "back.out(2.4)",
  spring: "elastic.out(1, 0.45)",
  soft: "expo.out",
} as const;

export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
