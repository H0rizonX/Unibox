"use client";

import { type ReactNode, useEffect, useRef } from "react";
import { gsap, prefersReducedMotion } from "@/lib/gsap";

interface TiltCardProps {
  children: ReactNode;
  className?: string;
  /** 最大倾斜角度（度） */
  max?: number;
}

/** 3D 卡片倾斜：指针移动时卡片轻微跟随旋转，离开后回正 */
export function TiltCard({ children, className, max = 5 }: TiltCardProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node || prefersReducedMotion()) return;

    const rotateX = gsap.quickTo(node, "rotationX", { duration: 0.6, ease: "power3.out" });
    const rotateY = gsap.quickTo(node, "rotationY", { duration: 0.6, ease: "power3.out" });

    const onMove = (event: PointerEvent) => {
      const rect = node.getBoundingClientRect();
      const px = (event.clientX - rect.left) / rect.width - 0.5;
      const py = (event.clientY - rect.top) / rect.height - 0.5;
      rotateY(px * max * 2);
      rotateX(-py * max * 2);
    };
    const onLeave = () => {
      rotateX(0);
      rotateY(0);
    };

    node.addEventListener("pointermove", onMove);
    node.addEventListener("pointerleave", onLeave);
    return () => {
      node.removeEventListener("pointermove", onMove);
      node.removeEventListener("pointerleave", onLeave);
      gsap.killTweensOf(node);
    };
  }, [max]);

  return (
    <div className={className} style={{ perspective: "1400px" }}>
      <div ref={ref} style={{ transformStyle: "preserve-3d", willChange: "transform" }}>
        {children}
      </div>
    </div>
  );
}
