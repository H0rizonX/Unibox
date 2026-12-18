"use client";

import { ContactShadows, Environment, Lightformer } from "@react-three/drei";
import { useLayoutEffect, useRef } from "react";
import type * as THREE from "three";

interface StudioLightingProps {
  /** 接触阴影所在高度 */
  shadowY?: number;
  /** 整个布光组跟随的 X 位置（多场景世界时使用） */
  shadowX?: number;
  shadowScale?: number;
  shadowOpacity?: number;
  shadowResolution?: number;
  /** 阴影贴图只渲染一次（静态场景） */
  shadowFrames?: number;
  /** 主光强度 */
  keyIntensity?: number;
  /** 环境贴图分辨率（小场景用 128 即可） */
  envResolution?: number;
}

/**
 * 摄影棚布光：柔和环境光 + 主光阴影 + 接触阴影。
 * 环境贴图完全由 Lightformer 本地生成，不依赖任何外部 HDR 资源。
 */
export function StudioLighting({
  shadowY = 0,
  shadowX = 0,
  shadowScale = 26,
  shadowOpacity = 0.34,
  shadowResolution = 512,
  shadowFrames = Number.POSITIVE_INFINITY,
  keyIntensity = 1.5,
  envResolution = 256,
}: StudioLightingProps) {
  const light = useRef<THREE.DirectionalLight>(null);
  const target = useRef<THREE.Object3D>(null);

  // 主光的目标点跟随布光组移动，保证光向与阴影范围在多场景世界里保持一致
  useLayoutEffect(() => {
    if (!light.current || !target.current) return;
    light.current.target = target.current;
    light.current.target.updateMatrixWorld();
  }, []);

  return (
    <group position={[shadowX, 0, 0]}>
      <ambientLight intensity={0.5} />
      <object3D ref={target} />
      <directionalLight
        castShadow
        intensity={keyIntensity}
        position={[9, 16, 11]}
        ref={light}
        shadow-bias={-0.0003}
        shadow-mapSize={[1024, 1024]}
        shadow-normalBias={0.02}
      >
        <orthographicCamera attach="shadow-camera" args={[-16, 16, 16, -16, 1, 60]} />
      </directionalLight>

      <Environment frames={1} resolution={envResolution}>
        <color attach="background" args={["#d9d9d5"]} />
        <Lightformer form="rect" intensity={3.2} position={[0, 8, -10]} scale={[18, 8, 1]} />
        <Lightformer
          form="rect"
          intensity={1.8}
          position={[-10, 5, 3]}
          rotation-y={Math.PI / 2}
          scale={[12, 10, 1]}
        />
        <Lightformer
          form="rect"
          intensity={1.4}
          position={[10, 4, 6]}
          rotation-y={-Math.PI / 2}
          scale={[12, 10, 1]}
        />
        <Lightformer
          form="ring"
          intensity={2.4}
          position={[0, 12, 0]}
          rotation-x={Math.PI / 2}
          scale={9}
        />
      </Environment>

      <ContactShadows
        blur={2.6}
        color="#141414"
        far={9}
        frames={shadowFrames}
        opacity={shadowOpacity}
        position={[0, shadowY, 0]}
        resolution={shadowResolution}
        scale={shadowScale}
      />
    </group>
  );
}
