"use client";

import { useEffect, useState } from "react";
import { type QualityTier, heroStore } from "../store";

interface NavigatorWithMemory extends Navigator {
  deviceMemory?: number;
}

/** 根据设备能力粗略划分渲染档位，之后再由 PerformanceMonitor 动态降级 */
export function detectQualityTier(): QualityTier {
  if (typeof window === "undefined") return "medium";
  const coarse = window.matchMedia?.("(pointer: coarse)").matches ?? false;
  const small = Math.min(window.innerWidth, window.innerHeight) < 620;
  if (coarse || small) return "medium";
  const cores = navigator.hardwareConcurrency ?? 4;
  const memory = (navigator as NavigatorWithMemory).deviceMemory ?? 8;
  if (cores <= 4 || memory <= 4) return "medium";
  return "high";
}

export interface Viewport {
  width: number;
  height: number;
  mounted: boolean;
}

/** 视口尺寸 + 是否已在客户端挂载（避免 SSR 访问 window） */
export function useViewport(): Viewport {
  const [viewport, setViewport] = useState<Viewport>({ width: 1440, height: 810, mounted: false });

  useEffect(() => {
    let frame = 0;
    const read = () => {
      setViewport((previous) => {
        const width = window.innerWidth;
        const height = window.innerHeight;
        // 尺寸没变就复用旧对象，避免无谓的重渲染连带触发画布重设尺寸
        if (previous.mounted && previous.width === width && previous.height === height) {
          return previous;
        }
        return { width, height, mounted: true };
      });
    };
    // resize 一帧内可能触发多次（拖拽窗口、移动端地址栏收放），合并到下一帧再读
    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(read);
    };
    read();
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  return viewport;
}

/**
 * 星球贴图分辨率只在首次拿到真实视口时确定一次，之后窗口缩放不再换档。
 * 换档会按新尺寸生成另一份贴图 Promise，让星球在 Suspense 里整个消失再重新淡入。
 */
export function useLockedTextureSize(width: number, mounted: boolean): number {
  const [size, setSize] = useState<number | null>(null);
  if (mounted && size === null) {
    setSize(width < 900 ? 512 : width >= 1200 ? 2048 : 1024);
  }
  return size ?? 1024;
}

/** 初始化画质档位与 DPR 上限；?vh-quality=high|medium|low 可强制指定档位 */
export function useInitQuality(): void {
  useEffect(() => {
    const tier = getForcedQuality() ?? detectQualityTier();
    const dpr = Math.min(window.devicePixelRatio || 1, tier === "high" ? 1.75 : 1.5);
    heroStore.set({ quality: tier, dpr });
  }, []);
}

/** 调试用：通过 URL 参数固定画质档位 */
export function getForcedQuality(): QualityTier | null {
  if (typeof window === "undefined") return null;
  const forced = new URLSearchParams(window.location.search).get("vh-quality");
  return forced === "high" || forced === "medium" || forced === "low" ? forced : null;
}

/** 调试用：?vh-debug 时在控制台输出渲染统计 */
export function useDebugFlag(): boolean {
  const [enabled, setEnabled] = useState(false);
  useEffect(() => {
    setEnabled(new URLSearchParams(window.location.search).has("vh-debug"));
  }, []);
  return enabled;
}
