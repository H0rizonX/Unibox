"use client";

import { type ReactNode, useEffect, useRef } from "react";
import { gsap, prefersReducedMotion } from "@/lib/gsap";

interface MagneticProps {
  children: ReactNode;
  className?: string;
  /** 吸附强度：越大越跟随指针 */
  strength?: number;
}

/** 磁吸按钮：指针靠近时元素被轻微吸引，离开后弹性回位 */
export function Magnetic({ children, className, strength = 0.32 }: MagneticProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node || prefersReducedMotion()) return;

    const xTo = gsap.quickTo(node, "x", { duration: 0.7, ease: "elastic.out(1, 0.4)" });
    const yTo = gsap.quickTo(node, "y", { duration: 0.7, ease: "elastic.out(1, 0.4)" });

    const onMove = (event: PointerEvent) => {
      const rect = node.getBoundingClientRect();
      xTo((event.clientX - (rect.left + rect.width / 2)) * strength);
      yTo((event.clientY - (rect.top + rect.height / 2)) * strength);
    };
    const onLeave = () => {
      xTo(0);
      yTo(0);
    };

    node.addEventListener("pointermove", onMove);
    node.addEventListener("pointerleave", onLeave);
    return () => {
      node.removeEventListener("pointermove", onMove);
      node.removeEventListener("pointerleave", onLeave);
      gsap.killTweensOf(node);
    };
  }, [strength]);

  return (
    <div className={className} ref={ref}>
      {children}
    </div>
  );
}
