"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { mulberry32 } from "../utils/math";
import { fbm3 } from "../utils/noise";
import { VoxelSet, shade } from "../utils/voxels";
import { VoxelMesh } from "../voxel-mesh";

interface CloudCluster {
  center: [number, number, number];
  size: [number, number, number];
  seed: number;
}

const CLUSTERS: CloudCluster[] = [
  { center: [-13, -15, -38], size: [11, 3.5, 5], seed: 3 },
  { center: [5, -17, -44], size: [13, 4, 6], seed: 7 },
  { center: [17, -9, -26], size: [9, 3.5, 5], seed: 13 },
  { center: [24, -2, -32], size: [8, 3, 5], seed: 19 },
  { center: [-27, -9, -46], size: [9, 3, 5], seed: 23 },
  { center: [-7, -13, -24], size: [7, 2.5, 4], seed: 29 },
  { center: [11, -15, -22], size: [8, 3, 4], seed: 31 },
];

function buildClouds() {
  const rng = mulberry32(808);
  const set = new VoxelSet();
  const top = 0xffffff;
  const middle = 0xe4eaff;
  const bottom = 0xb4c0f0;

  for (const cluster of CLUSTERS) {
    const [cx, cy, cz] = cluster.center;
    const [sx, sy, sz] = cluster.size;
    const rx = Math.ceil(sx);
    const ry = Math.ceil(sy);
    const rz = Math.ceil(sz);
    for (let x = -rx; x <= rx; x++) {
      for (let y = -ry; y <= ry; y++) {
        for (let z = -rz; z <= rz; z++) {
          const nx = x / sx;
          const ny = y / sy;
          const nz = z / sz;
          const falloff = 1 - Math.sqrt(nx * nx + ny * ny + nz * nz);
          if (falloff <= 0) continue;
          const noise = fbm3((cx + x) * 0.22, (cy + y) * 0.35, (cz + z) * 0.22, 3, cluster.seed);
          if (falloff * 0.9 + noise * 0.75 < 0.62) continue;
          const hex = ny > 0.25 ? top : ny > -0.3 ? middle : bottom;
          set.set(
            Math.round(cx) + x,
            Math.round(cy) + y,
            Math.round(cz) + z,
            shade(hex, rng, 0.03),
          );
        }
      }
    }
  }

  set.cullHidden();
  return set.toArray();
}

/** 星球下方的方块云层：单一 InstancedMesh，整体缓慢漂移 */
export function VoxelClouds() {
  const group = useRef<THREE.Group>(null);
  const voxels = useMemo(() => buildClouds(), []);
  const material = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        roughness: 1,
        metalness: 0,
        emissive: "#7f95ff",
        emissiveIntensity: 0.3,
      }),
    [],
  );

  useEffect(() => {
    return () => material.dispose();
  }, [material]);

  useFrame((state) => {
    const node = group.current;
    if (!node) return;
    const time = state.clock.elapsedTime;
    node.position.x = Math.sin(time * 0.05) * 1.6;
    node.position.y = Math.sin(time * 0.11 + 1.2) * 0.45;
  });

  return (
    <group ref={group}>
      <VoxelMesh
        voxels={voxels}
        size={1}
        material={material}
        castShadow={false}
        receiveShadow={false}
      />
    </group>
  );
}
