"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { createSparkleTexture } from "../utils/textures";

interface CastleGlowProps {
  /** 尖塔顶端高度（世界单位） */
  y: number;
  size: number;
}

/** 城堡顶部的发光装饰：脉动的星芒 + 暖色点光源 */
export function CastleGlow({ y, size }: CastleGlowProps) {
  const sprite = useRef<THREE.Sprite>(null);

  const material = useMemo(
    () =>
      new THREE.SpriteMaterial({
        map: createSparkleTexture(128),
        color: "#ffe2a0",
        transparent: true,
        opacity: 0.9,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    [],
  );

  useEffect(() => {
    return () => {
      material.map?.dispose();
      material.dispose();
    };
  }, [material]);

  useFrame((state) => {
    const time = state.clock.elapsedTime;
    const pulse = 0.5 + 0.5 * Math.sin(time * 2.1);
    const scale = size * (5.2 + pulse * 1.6);
    sprite.current?.scale.set(scale, scale, 1);
    material.opacity = 0.7 + pulse * 0.3;
    material.rotation = time * 0.25;
  });

  return (
    <>
      <sprite ref={sprite} material={material} position={[0, y, 0]} />
      {/* 暖色补光：让庭院与城墙被窗户的暖光染亮 */}
      <pointLight
        position={[0, y * 0.25, size * 7]}
        color="#ffb469"
        intensity={16}
        distance={18}
        decay={2}
      />
    </>
  );
}
