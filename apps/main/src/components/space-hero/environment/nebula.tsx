"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { createNebulaTexture } from "../utils/textures";

/** 淡淡的蓝紫色星云：贴在天球内壁，随镜头产生极小的视差 */
export function Nebula() {
  const ref = useRef<THREE.Mesh>(null);
  const { geometry, material } = useMemo(() => {
    const geometry = new THREE.SphereGeometry(620, 48, 32);
    const material = new THREE.MeshBasicMaterial({
      map: createNebulaTexture(1024),
      side: THREE.BackSide,
      depthWrite: false,
      toneMapped: false,
    });
    return { geometry, material };
  }, []);

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.map?.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  useFrame((_, dt) => {
    if (ref.current) ref.current.rotation.y += dt * 0.0016;
  });

  return <mesh ref={ref} geometry={geometry} material={material} renderOrder={-10} />;
}
