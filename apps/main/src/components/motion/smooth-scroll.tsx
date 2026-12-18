"use client";

import Lenis from "lenis";
import { type ReactNode, useEffect } from "react";
import { ScrollTrigger } from "@/lib/gsap";
import { bindPointer, initRuntime } from "@/lib/runtime";
import "lenis/dist/lenis.css";

/**
 * 全站滚动与运行时初始化：
 * - Lenis 平滑滚动 + GSAP ScrollTrigger 联动；
 * - 关闭动效偏好时保留浏览器原生滚动；
 * - 初始化 WebGL / 设备检测与全局指针状态。
 */
export default function SmoothScroll({ children }: { children: ReactNode }) {
  useEffect(() => {
    const stopRuntime = initRuntime();
    const stopPointer = bindPointer();
    return () => {
      stopRuntime();
      stopPointer();
    };
  }, []);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const lenis = new Lenis({
      lerp: 0.09,
      smoothWheel: true,
      wheelMultiplier: 0.95,
    });

    lenis.on("scroll", ScrollTrigger.update);

    let frame = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      frame = requestAnimationFrame(raf);
    };
    frame = requestAnimationFrame(raf);

    const refresh = window.setTimeout(() => ScrollTrigger.refresh(), 400);

    return () => {
      window.clearTimeout(refresh);
      cancelAnimationFrame(frame);
      lenis.destroy();
    };
  }, []);

  return <>{children}</>;
}
