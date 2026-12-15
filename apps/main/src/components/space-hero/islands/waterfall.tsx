"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { mulberry32, range } from "../utils/math";
import type { WaterfallSpec } from "./island-builder";
import { createGlowTexture } from "../utils/textures";

const DROPLETS = 44;

interface WaterfallProps {
  spec: WaterfallSpec;
  voxelSize: number;
}

/** 小型瀑布：一根半透明水柱 + 循环下落的水滴实例 + 底部水雾 */
export function Waterfall({ spec, voxelSize }: WaterfallProps) {
  const mesh = useRef<THREE.InstancedMesh>(null);

  const { geometry, dropMaterial, columnGeometry, columnMaterial, mistMaterial, droplets, matrix } =
    useMemo(() => {
      const rng = mulberry32(Math.round(spec.x * 31 + spec.z * 17) + 5);
      const geometry = new THREE.BoxGeometry(1, 1, 1);
      const dropMaterial = new THREE.MeshBasicMaterial({
        color: "#cfeaff",
        transparent: true,
        opacity: 0.85,
      });
      const width = voxelSize * 2;
      const columnGeometry = new THREE.BoxGeometry(width, spec.height * voxelSize, voxelSize * 0.5);
      const columnMaterial = new THREE.MeshBasicMaterial({
        color: "#6fc0ff",
        transparent: true,
        opacity: 0.42,
        depthWrite: false,
      });
      const mistMaterial = new THREE.SpriteMaterial({
        map: createGlowTexture(128),
        color: "#cfe9ff",
        transparent: true,
        opacity: 0.55,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      const droplets = Array.from({ length: DROPLETS }, () => ({
        phase: rng(),
        speed: range(rng, 0.45, 0.7),
        offset: range(rng, -0.5, 0.5),
        depth: range(rng, 0, 0.3),
        scale: range(rng, 0.7, 1.25),
      }));
      return {
        geometry,
        dropMaterial,
        columnGeometry,
        columnMaterial,
        mistMaterial,
        droplets,
        matrix: new THREE.Matrix4(),
      };
    }, [spec, voxelSize]);

  useEffect(() => {
    return () => {
      geometry.dispose();
      dropMaterial.dispose();
      columnGeometry.dispose();
      columnMaterial.dispose();
      mistMaterial.map?.dispose();
      mistMaterial.dispose();
    };
  }, [geometry, dropMaterial, columnGeometry, columnMaterial, mistMaterial]);

  useFrame((state) => {
    const instanced = mesh.current;
    if (!instanced) return;
    const time = state.clock.elapsedTime;
    const height = spec.height * voxelSize;
    const baseX = spec.x * voxelSize;
    const baseY = spec.y * voxelSize;
    const baseZ = spec.z * voxelSize;
    // 垂直于水流方向的横向单位向量
    const sideX = -spec.nz;
    const sideZ = spec.nx;

    for (let i = 0; i < DROPLETS; i++) {
      const d = droplets[i];
      const progress = (time * d.speed + d.phase) % 1;
      const spread = 1 + progress * 0.5;
      const size = voxelSize * 0.34 * d.scale;
      matrix.makeScale(size, size * (1 + progress * 2.2), size);
      matrix.setPosition(
        baseX + sideX * d.offset * voxelSize * 2 * spread + spec.nx * d.depth * voxelSize,
        baseY - progress * height,
        baseZ + sideZ * d.offset * voxelSize * 2 * spread + spec.nz * d.depth * voxelSize,
      );
      instanced.setMatrixAt(i, matrix);
    }
    instanced.instanceMatrix.needsUpdate = true;
  });

  const height = spec.height * voxelSize;

  return (
    <group>
      <mesh
        geometry={columnGeometry}
        material={columnMaterial}
        position={[spec.x * voxelSize, spec.y * voxelSize - height / 2, spec.z * voxelSize]}
        rotation={[0, Math.atan2(-spec.nx, -spec.nz), 0]}
      />
      <instancedMesh ref={mesh} args={[geometry, dropMaterial, DROPLETS]} frustumCulled={false} />
      <sprite
        material={mistMaterial}
        position={[spec.x * voxelSize, spec.y * voxelSize - height, spec.z * voxelSize]}
        scale={[voxelSize * 5, voxelSize * 3.4, 1]}
      />
    </group>
  );
}
