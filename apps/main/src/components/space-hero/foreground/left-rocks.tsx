"use client";

import { useEffect, useMemo } from "react";
import type { ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";
import { clamp, mulberry32, pick } from "../utils/math";
import { fbm2 } from "../utils/noise";
import { VoxelSet, shade } from "../utils/voxels";
import { VoxelMesh } from "../voxel-mesh";

const VOXEL = 0.8;
const ROCK = [0x2b2f63, 0x353a78, 0x444a8f] as const;
const ROCK_LIGHT = [0x7f83c9, 0x9a9ee0] as const;
const DARK_LEAVES = [0x1f4d4a, 0x2a6b5a, 0x1a3f47] as const;

/** 左下角的暗色方块岩石与树：作为画面左下角的压角前景 */
function buildLeftRocks() {
  const rng = mulberry32(3131);
  const set = new VoxelSet();

  for (let x = -10; x <= -3; x++) {
    for (let z = 1; z <= 9; z++) {
      // 越靠左越高，只占据画面左下角
      const height = (-5 - x) * 0.9 + (z - 4) * 0.15 + (fbm2(x * 0.45, z * 0.45, 22) - 0.5) * 1.6;
      const top = clamp(Math.round(height), 0, 4) - 6;
      for (let y = top - 5; y <= top; y++) {
        const light = y === top && rng() < 0.22;
        set.set(x, y, z, shade(light ? pick(rng, ROCK_LIGHT) : pick(rng, ROCK), rng, 0.05));
      }
    }
  }

  // 几丛低矮的暗色灌木
  for (const [tx, tz] of [
    [-7, 7],
    [-5, 5],
    [-9, 4],
  ]) {
    let top = -6;
    for (let y = 4; y >= -6; y--) {
      if (set.has(tx, y, tz)) {
        top = y;
        break;
      }
    }
    set.set(tx, top + 1, tz, shade(pick(rng, DARK_LEAVES), rng, 0.06));
    set.set(tx + 1, top + 1, tz, shade(pick(rng, DARK_LEAVES), rng, 0.06));
    set.set(tx, top + 1, tz + 1, shade(pick(rng, DARK_LEAVES), rng, 0.06));
    set.set(tx, top + 2, tz, shade(pick(rng, DARK_LEAVES), rng, 0.06));
  }

  set.cullHidden();
  return set.toArray();
}

export function LeftRocks() {
  const voxels = useMemo(() => buildLeftRocks(), []);
  const material = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        roughness: 0.95,
        metalness: 0,
        emissive: "#1a1f52",
        emissiveIntensity: 0.5,
      }),
    [],
  );

  useEffect(() => {
    return () => material.dispose();
  }, [material]);

  const block = (event: ThreeEvent<PointerEvent>) => {
    event.stopPropagation();
  };

  return (
    <group>
      <VoxelMesh voxels={voxels} size={VOXEL} material={material} />
      {/* biome-ignore lint/a11y/noStaticElementInteractions: R3F 网格不是 DOM 元素 */}
      <mesh
        position={[-4.8, -2.6, 4.5]}
        onPointerOver={block}
        onPointerMove={block}
        onClick={block}
      >
        <boxGeometry args={[4.6, 4.4, 7]} />
        <meshBasicMaterial visible={false} />
      </mesh>
    </group>
  );
}
