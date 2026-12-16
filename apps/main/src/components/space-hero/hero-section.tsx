"use client";

import { PerformanceMonitor } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { resetZoom } from "./camera/camera-rig";
import {
  getForcedQuality,
  useInitQuality,
  useLockedTextureSize,
  useViewport,
} from "./hooks/use-quality";
import { getLayout } from "./layout";
import { Scene } from "./scene";
import { heroAnim, heroStore, useHeroStore } from "./store";
import "./styles.css";
import { HeroContent } from "./ui/hero-content";
import { Hud } from "./ui/hud";
import { ScrollHint } from "./ui/scroll-hint";

gsap.registerPlugin(ScrollTrigger);

/** 渲染器参数保持同一个引用，避免每次渲染都让 R3F 重新套用一遍 gl 配置 */
const GL_CONFIG = { antialias: true, powerPreference: "high-performance" } as const;

function supportsWebGL(): boolean {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(canvas.getContext("webgl2") || canvas.getContext("webgl"));
  } catch {
    return false;
  }
}

/**
 * Dreamy Voxel Universe 首屏：
 * 底层是 R3F Canvas 驱动的 3D 世界，上层是 HTML/CSS 实现的导航与标题。
 */
export function HeroSection() {
  const container = useRef<HTMLElement>(null);
  const { width, height, mounted } = useViewport();
  useInitQuality();
  const quality = useHeroStore((state) => state.quality);
  const dpr = useHeroStore((state) => state.dpr);
  const ready = useHeroStore((state) => state.ready);
  const [webgl, setWebgl] = useState(true);

  const layout = useMemo(() => getLayout(width, height, quality), [width, height, quality]);
  const camera = useMemo(
    () => ({ fov: layout.fov, near: 0.1, far: 1600, position: layout.camera }),
    [layout],
  );
  // 贴图分辨率只跟屏幕尺寸走，避免画质档位变化时重新生成贴图
  const textureSize = useLockedTextureSize(width, mounted);

  useEffect(() => {
    setWebgl(supportsWebGL());
  }, []);

  // store 是模块级单例，会跨路由保留状态。重新进入首页时必须先复位，
  // 否则 canvas 会在 WebGL 画出第一帧之前就以 opacity:1 把空白画布暴露出来。
  useLayoutEffect(() => {
    resetZoom();
    heroAnim.pointer.x = 0;
    heroAnim.pointer.y = 0;
    heroStore.set({ ready: false, hovered: null, bubble: false });
  }, []);

  const handlePointerMissed = useCallback(() => heroStore.set({ bubble: false }), []);

  // 鼠标位置 → 摄像机视差（归一化到 [-1, 1]）
  useEffect(() => {
    const handleMove = (event: PointerEvent) => {
      heroAnim.pointer.x = (event.clientX / window.innerWidth) * 2 - 1;
      heroAnim.pointer.y = -((event.clientY / window.innerHeight) * 2 - 1);
    };
    const handleLeave = () => {
      heroAnim.pointer.x = 0;
      heroAnim.pointer.y = 0;
    };
    window.addEventListener("pointermove", handleMove, { passive: true });
    document.addEventListener("mouseleave", handleLeave);
    return () => {
      window.removeEventListener("pointermove", handleMove);
      document.removeEventListener("mouseleave", handleLeave);
    };
  }, []);

  // 悬停可交互对象时切换指针
  const hovered = useHeroStore((state) => state.hovered);
  useEffect(() => {
    document.body.style.cursor = hovered ? "pointer" : "";
    return () => {
      document.body.style.cursor = "";
    };
  }, [hovered]);

  // 兜底：即使 3D 场景迟迟没有就绪，也按时展示 UI
  useEffect(() => {
    const timer = window.setTimeout(() => heroStore.set({ ready: true }), 5000);
    return () => window.clearTimeout(timer);
  }, []);

  // 入场动画：导航 → 标题两行 → 副标题 → 按钮 → 滚动提示，依次出现
  useEffect(() => {
    const root = container.current;
    if (!ready || !root) return;
    // 帧率很低时也按真实时间推进，避免入场动画被拖慢
    gsap.ticker.lagSmoothing(0);
    const ctx = gsap.context(() => {
      const targets = root.querySelectorAll("[data-vh-anim]");
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        gsap.set(targets, {
          opacity: 1,
          x: 0,
          y: 0,
          yPercent: 0,
          scale: 1,
          clearProps: "transform",
        });
        return;
      }
      gsap
        .timeline({ defaults: { ease: "power3.out" } })
        .fromTo(
          "[data-vh-anim='line1']",
          { yPercent: 110 },
          { yPercent: 0, opacity: 1, duration: 1.0 },
          0.45,
        )
        .fromTo(
          "[data-vh-anim='line2']",
          { yPercent: 110 },
          { yPercent: 0, opacity: 1, duration: 1.0 },
          0.6,
        )
        .fromTo(
          "[data-vh-anim='subtitle']",
          { opacity: 0, y: 18 },
          { opacity: 1, y: 0, duration: 0.8 },
          1.0,
        )
        .fromTo(
          "[data-vh-anim='play']",
          { opacity: 0, scale: 0.6 },
          { opacity: 1, scale: 1, duration: 0.6, ease: "back.out(1.8)" },
          1.3,
        )
        .fromTo(
          "[data-vh-anim='trailer']",
          { opacity: 0, x: -12 },
          { opacity: 1, x: 0, duration: 0.6 },
          1.42,
        )
        .fromTo(
          "[data-vh-anim='scroll']",
          { opacity: 0, y: 12 },
          { opacity: 1, y: 0, duration: 0.8 },
          1.9,
        )
        .fromTo("[data-vh-anim='dots']", { opacity: 0 }, { opacity: 1, duration: 0.8 }, 2.1);
    }, root);
    return () => {
      ctx.revert();
      gsap.ticker.lagSmoothing(500, 33);
    };
  }, [ready]);

  // 滚动视差：标题区更快上移并淡出，3D 画布缓慢下沉，形成纵深
  // 只作用于未被入场时间线接管的元素，避免两个补间争夺同一属性
  useEffect(() => {
    const root = container.current;
    if (!root) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      const range = { trigger: root, start: "top top", end: "bottom top", scrub: true };
      gsap.to(".vh-hero", { yPercent: -38, opacity: 0, ease: "none", scrollTrigger: range });
      gsap.to(".vh-canvas", { yPercent: 16, ease: "none", scrollTrigger: range });
      gsap.to(".vh-vignette", { opacity: 0.35, ease: "none", scrollTrigger: range });
    }, root);
    return () => ctx.revert();
  }, []);

  // 帧率持续偏低时自动降低渲染质量（手动指定档位时不干预）
  const handleDecline = () => {
    if (getForcedQuality()) return;
    const current = heroStore.get();
    if (current.dpr > 1) heroStore.set({ dpr: 1 });
    else if (current.quality !== "low") heroStore.set({ quality: "low" });
  };

  return (
    <section ref={container} className={`vh-root${ready ? " is-ready" : ""}`}>
      {mounted && webgl && (
        <Canvas
          className="vh-canvas"
          style={{ position: "absolute", inset: 0 }}
          // 阴影类型固定不变：切换 shadowMap 类型会让全部受光材质重新编译。
          // 是否投影交给 Lighting 里的 castShadow 控制。
          shadows="percentage"
          dpr={dpr}
          camera={camera}
          gl={GL_CONFIG}
          eventSource={container as React.RefObject<HTMLElement>}
          eventPrefix="client"
          onPointerMissed={handlePointerMissed}
        >
          <PerformanceMonitor flipflops={3} onDecline={handleDecline} />
          <Scene layout={layout} textureSize={textureSize} />
        </Canvas>
      )}

      <div className="vh-vignette" aria-hidden="true" />
      <HeroContent />
      <ScrollHint />
      <Hud />
    </section>
  );
}
