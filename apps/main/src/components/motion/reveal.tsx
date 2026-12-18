"use client";

import { type ReactNode, useEffect, useRef } from "react";
import { gsap, prefersReducedMotion } from "@/lib/gsap";

interface RevealProps {
  children: ReactNode;
  className?: string;
  /** 入场位移（像素） */
  y?: number;
  delay?: number;
}

/** 滚动触发入场：进入视口时上浮淡入，只播放一次 */
export function Reveal({ children, className, y = 32, delay = 0 }: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (prefersReducedMotion()) {
      gsap.set(node, { opacity: 1, y: 0 });
      return;
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        node,
        { opacity: 0, y },
        {
          opacity: 1,
          y: 0,
          duration: 1,
          delay,
          ease: "power3.out",
          scrollTrigger: { trigger: node, start: "top 86%", once: true },
        },
      );
    }, node);

    return () => ctx.revert();
  }, [y, delay]);

  return (
    <div className={className} ref={ref}>
      {children}
    </div>
  );
}
