"use client";

import { useCursor } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import type * as THREE from "three";
import { BrickField } from "@/components/lego/brick-field";
import { IsoScene, piecesToIso } from "@/components/lego/iso";
import { LazyCanvas } from "@/components/lego/lazy-canvas";
import { SnapRings, type SnapRingsHandle } from "@/components/lego/snap-rings";
import { StudioLighting } from "@/components/lego/studio-lighting";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { type Assembly, createAssembly } from "@/lib/lego/assembly";
import { getPieceDims } from "@/lib/lego/geometry";
import { buildHeroWorld } from "@/lib/lego/models";
import { createPieceStates, damp } from "@/lib/lego/pieces";
import { pointer } from "@/lib/runtime";
import { heroStore, useHero } from "./store";

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

/* ---------- 摄像机：鼠标视差 + 滚动推镜 ---------- */

function CameraRig() {
  const camera = useThree((state) => state.camera) as THREE.PerspectiveCamera;

  useFrame((frameState, delta) => {
    const dt = Math.min(delta, 0.05);
    const { width, height } = frameState.size;
    const aspect = width / Math.max(height, 1);
    const scroll = clamp01(window.scrollY / Math.max(window.innerHeight, 1));
    const eased = easeInOutCubic(scroll);

    // 按视口宽度反推机位：桌面端完整呈现世界，窄屏保证平台不被裁切
    const fov = (camera.fov * Math.PI) / 180;
    const fitWidth = aspect < 1 ? 15 : 34;
    const fitZ = Math.min(60, fitWidth / (2 * Math.tan(fov / 2) * aspect));
    // 桌面端把世界放在标题与状态面板之间的视觉中心
    const shift = aspect >= 1.2 ? -0.6 : 0;

    const baseX = lerp(shift, shift + 0.8, eased);
    const baseY = lerp(fitZ * 0.3, fitZ * 0.2, eased);
    const baseZ = lerp(fitZ, fitZ * 0.56, eased);

    camera.position.x = damp(camera.position.x, baseX + pointer.nx * 1.7, 3.2, dt);
    camera.position.y = damp(camera.position.y, baseY + pointer.ny * 0.9, 3.2, dt);
    camera.position.z = damp(camera.position.z, baseZ, 4, dt);
    camera.lookAt(shift + pointer.nx * 0.5, 4 + pointer.ny * 0.25, 0);
  });

  return null;
}

/* ---------- 世界 ---------- */

function HeroWorld() {
  const pieces = useMemo(() => buildHeroWorld(), []);
  const states = useMemo(() => createPieceStates(pieces), [pieces]);
  const rings = useRef<SnapRingsHandle>(null);
  const idleRef = useRef(false);
  const hoveredRef = useRef<number | null>(null);
  const [hovered, setHovered] = useState(false);
  const status = useHero((state) => state.status);
  const replayToken = useHero((state) => state.replayToken);
  const skipToken = useHero((state) => state.skipToken);
  useCursor(hovered);

  const control = useRef<{
    timeline: gsap.core.Timeline | null;
    assembly: Assembly | null;
    finish: () => void;
  }>({ timeline: null, assembly: null, finish: () => {} });

  // 主拼装时间线：GSAP 只驱动一个全局进度，轨迹由拼装系统逐块计算
  useEffect(() => {
    const assembly = createAssembly(pieces, states, {
      onLand: (index) => {
        const piece = pieces[index];
        const [x, y, z] = piece.position;
        const half = (getPieceDims(piece.geometry)[1] * piece.scale[1]) / 2;
        rings.current?.emit(x, y - half, z);
      },
    });

    const finish = () => {
      idleRef.current = true;
      heroStore.set({ status: "done", progress: 1 });
    };

    control.current = { timeline: null, assembly, finish };

    if (prefersReducedMotion()) {
      assembly.setProgress(1);
      finish();
      return;
    }

    const proxy = { p: 0 };
    const timeline = gsap.timeline({
      paused: true,
      onUpdate: () => heroStore.set({ progress: proxy.p }),
      onComplete: finish,
    });
    timeline.to(
      proxy,
      {
        p: 1,
        duration: assembly.duration,
        ease: "none",
        onUpdate: () => assembly.setProgress(proxy.p),
      },
      0,
    );

    control.current.timeline = timeline;
    assembly.reset();
    heroStore.set({ status: "assembling", progress: 0 });
    timeline.play(0);

    return () => {
      timeline.kill();
      control.current.timeline = null;
      idleRef.current = false;
    };
  }, [pieces, states]);

  // 重播
  useEffect(() => {
    if (replayToken === 0) return;
    const { timeline, assembly } = control.current;
    if (!timeline || !assembly) return;
    idleRef.current = false;
    assembly.reset();
    timeline.restart();
    heroStore.set({ status: "assembling", progress: 0 });
  }, [replayToken]);

  // 跳过：直接落位，不阻塞任何交互
  useEffect(() => {
    if (skipToken === 0) return;
    const { timeline, assembly, finish } = control.current;
    if (!timeline || !assembly) return;
    timeline.pause();
    assembly.setProgress(1);
    finish();
  }, [skipToken]);

  // 拼装完成后：小建筑周期性拆解再拼回
  useEffect(() => {
    if (status !== "done" || prefersReducedMotion()) return;
    const house = pieces
      .map((piece, index) => (piece.group === "house" ? index : -1))
      .filter((index) => index >= 0);

    const timeline = gsap.timeline({ repeat: -1, repeatDelay: 5.5, delay: 3.5 });
    house.forEach((index, n) => {
      const state = states[index];
      const [tx, ty, tz] = pieces[index].position;
      const [trx, try_] = pieces[index].rotation;
      const at = n * 0.11;
      timeline
        .to(
          state,
          {
            y: ty + 2.1,
            rx: trx + (n % 2 === 0 ? 0.5 : -0.5),
            ry: try_ + 0.7,
            duration: 0.55,
            ease: "power2.inOut",
          },
          at,
        )
        .to(state, { y: ty, rx: trx, ry: try_, duration: 0.42, ease: "power3.in" }, at + 0.8)
        .call(
          () => {
            const half = (getPieceDims(pieces[index].geometry)[1] * pieces[index].scale[1]) / 2;
            rings.current?.emit(tx, ty - half, tz);
          },
          [],
          at + 1.22,
        );
    });

    return () => {
      timeline.kill();
    };
  }, [status, pieces, states]);

  // 漂浮积木：待机浮动 + 随鼠标位置的差异化视差
  useFrame((frameState) => {
    if (!idleRef.current) return;
    const time = frameState.clock.elapsedTime;
    for (let i = 0; i < pieces.length; i++) {
      const piece = pieces[i];
      if (piece.group !== "float") continue;
      const state = states[i];
      const phase = i * 1.7;
      const depth = 0.22 + (i % 4) * 0.12;
      state.x = piece.position[0] + pointer.nx * depth * 1.5;
      state.y = piece.position[1] + Math.sin(time * 0.7 + phase) * 0.26 + pointer.ny * depth * 0.9;
      state.z = piece.position[2] + Math.cos(time * 0.5 + phase) * 0.2;
      state.rx = piece.rotation[0] + Math.sin(time * 0.4 + phase) * 0.08;
      state.ry = piece.rotation[1] + time * 0.1 + pointer.nx * 0.35;
    }
  });

  const handleHover = (index: number | null) => {
    const previous = hoveredRef.current;
    if (previous !== null && previous !== index) {
      states[previous].liftTarget = 0;
      states[previous].spinTarget = 0;
    }
    hoveredRef.current = index;
    // 平台底板不参与悬停反馈，避免鼠标经过时整块平台跟着动
    const isPlatform = index !== null && pieces[index].group === "platform";
    setHovered(index !== null && !isPlatform);
    if (index === null) return;
    states[index].liftTarget = isPlatform ? 0 : 0.42;
    states[index].spinTarget = isPlatform ? 0 : 0.45;
  };

  const handleSelect = (index: number) => {
    states[index].bounceVel = 7.5;
  };

  return (
    <>
      <StudioLighting shadowScale={30} shadowY={-0.01} />
      <CameraRig />
      <BrickField onHover={handleHover} onSelect={handleSelect} pieces={pieces} states={states} />
      <SnapRings ref={rings} />
    </>
  );
}

/* ---------- 画布与降级 ---------- */

export function HeroFallback() {
  const bricks = useMemo(() => piecesToIso(buildHeroWorld()), []);
  return (
    <div className="flex h-full w-full items-center justify-center">
      <IsoScene bricks={bricks} className="h-full w-full max-w-[900px]" scale={13} />
    </div>
  );
}

export default function HeroScene() {
  return (
    <LazyCanvas
      camera={{ position: [0, 9, 30], fov: 32, near: 0.5, far: 160 }}
      className="h-full w-full"
      fallback={<HeroFallback />}
      rootMargin="200px"
    >
      <HeroWorld />
    </LazyCanvas>
  );
}
