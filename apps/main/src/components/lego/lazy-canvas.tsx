"use client";

import { Canvas, type CanvasProps } from "@react-three/fiber";
import { type ReactNode, useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { useRuntime } from "@/lib/runtime";

interface LazyCanvasProps extends Omit<CanvasProps, "children" | "fallback"> {
  children: ReactNode;
  /** WebGL 不可用或尚未就绪时的 DOM 降级内容 */
  fallback?: ReactNode;
  /** 距离视口多远时开始挂载 / 卸载画布 */
  rootMargin?: string;
  className?: string;
}

/**
 * 按需挂载的 WebGL 画布：
 * - 进入视口附近才创建 WebGL 上下文，离开后释放，避免同时存在过多上下文；
 * - WebGL 不可用时渲染 DOM 降级内容，页面浏览与接单流程不受影响。
 */
export function LazyCanvas({
  children,
  fallback = null,
  rootMargin = "300px",
  className,
  ...canvasProps
}: LazyCanvasProps) {
  const runtime = useRuntime();
  const hostRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = hostRef.current;
    if (!node) return;
    if (typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) setVisible(entry.isIntersecting);
      },
      { rootMargin },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [rootMargin]);

  const supported = runtime.webgl !== false;

  return (
    <div className={className} ref={hostRef}>
      {supported ? (
        visible ? (
          <Canvas
            dpr={[1, 1.75]}
            gl={{
              antialias: true,
              alpha: true,
              powerPreference: "high-performance",
              toneMapping: THREE.NeutralToneMapping,
            }}
            shadows
            {...canvasProps}
          >
            {children}
          </Canvas>
        ) : (
          fallback
        )
      ) : (
        fallback
      )}
    </div>
  );
}
