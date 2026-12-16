"use client";

import { Suspense, useEffect, useLayoutEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Astronaut } from "./astronaut/astronaut";
import { CameraRig } from "./camera/camera-rig";
import { ParticleEffects } from "./effects/particle-effects";
import { PostProcessing } from "./effects/post-processing";
import { VoxelClouds } from "./effects/voxel-clouds";
import { Lighting } from "./environment/lighting";
import { Nebula } from "./environment/nebula";
import { ShootingStars } from "./environment/shooting-stars";
import { StarField } from "./environment/star-field";
import { Foreground } from "./foreground/foreground";
import { LeftRocks } from "./foreground/left-rocks";
import { useDebugFlag } from "./hooks/use-quality";
import { Islands } from "./islands/islands";
import type { HeroLayout } from "./layout";
import { Planet } from "./planet/planet";
import { RingedPlanet } from "./planet/ringed-planet";
import { Spaceships } from "./ships/spaceship";
import { heroStore, useHeroStore } from "./store";

/** 星球贴图生成完成（Suspense 结束）并渲染几帧后，通知 UI 开始入场动画 */
function SceneReady() {
  const frames = useRef(0);
  useFrame(() => {
    if (frames.current >= 3) return;
    frames.current += 1;
    if (frames.current === 3) heroStore.set({ ready: true });
  });
  return null;
}

/**
 * 画布尺寸或像素比一变，R3F 就会重设 canvas 的宽高，绘图缓冲随之被清空。
 * 如果等到下一帧 rAF 才补绘，浏览器会先把清空的画布合成出来——这就是首屏偶尔闪黑的那一帧。
 * 这里在同一次提交里立刻补绘一帧，让空帧留在合成之前。
 */
function RedrawOnResize() {
  const advance = useThree((state) => state.advance);
  const width = useThree((state) => state.size.width);
  const height = useThree((state) => state.size.height);
  const dpr = useThree((state) => state.viewport.dpr);
  const applied = useRef({ width: -1, height: -1, dpr: -1 });

  useLayoutEffect(() => {
    const previous = applied.current;
    applied.current = { width, height, dpr };
    // 首帧交给 R3F 自己的帧循环，这里只补"已经画过、随后被清空"的情况
    if (previous.width < 0) return;
    if (previous.width === width && previous.height === height && previous.dpr === dpr) return;
    advance(performance.now(), false);
  }, [advance, dpr, height, width]);

  return null;
}

interface SceneProps {
  layout: HeroLayout;
  textureSize: number;
}

/** 调试用：?vh-debug 时在控制台输出每帧的 draw call 与三角形数量 */
function DebugStats() {
  const gl = useThree((state) => state.gl);
  useEffect(() => {
    const timer = window.setTimeout(() => {
      const info = gl.info;
      info.autoReset = false;
      info.reset();
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          console.info(
            `[space-hero] draw calls: ${info.render.calls}, triangles: ${info.render.triangles}, geometries: ${info.memory.geometries}, textures: ${info.memory.textures}`,
          );
          info.autoReset = true;
        });
      });
    }, 4000);
    return () => window.clearTimeout(timer);
  }, [gl]);
  return null;
}

/** 3D 场景：按远景 → 中景 → 近景的顺序组织 */
export function Scene({ layout, textureSize }: SceneProps) {
  const quality = useHeroStore((state) => state.quality);
  const debug = useDebugFlag();

  return (
    <>
      <color attach="background" args={["#04061a"]} />
      <RedrawOnResize />
      <CameraRig layout={layout} />
      <Lighting shadows={layout.shadows} shadowMapSize={quality === "high" ? 4096 : 2048} />

      {/* 远景：星云、星空、流星、带环行星 */}
      <Nebula />
      <StarField count={layout.starCount} />
      <ShootingStars />
      <RingedPlanet position={layout.ringedPlanet} />

      {/* 中景：星球、悬浮岛屿、云层、飞船 */}
      <SceneReady />
      <Suspense fallback={null}>
        <Planet textureSize={textureSize} />
      </Suspense>
      <Islands extra={layout.extraIslands} particleScale={layout.particleScale} />
      <VoxelClouds />
      <Spaceships count={layout.ships} />
      <ParticleEffects count={Math.round(150 * layout.particleScale)} />

      {/* 近景：悬崖、宇航员、左侧压角岩石 */}
      <Foreground
        position={[layout.foreground[0], layout.foreground[1] - 2.9, layout.foreground[2]]}
      >
        <Astronaut />
      </Foreground>
      {layout.leftRocks && <LeftRocks />}

      <PostProcessing enabled={layout.bloom} />
      {debug && <DebugStats />}
    </>
  );
}
