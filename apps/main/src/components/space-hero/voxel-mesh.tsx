"use client";

import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import type { FloraBox, Voxel } from "./utils/voxels";

interface VoxelMeshProps {
  voxels: Voxel[];
  /** 单个体素的边长 */
  size: number;
  material: THREE.Material;
  castShadow?: boolean;
  receiveShadow?: boolean;
}

/**
 * 把体素数组渲染成一个 InstancedMesh：无论多少方块都只有一次 draw call。
 * 矩阵与颜色只在数据变化时写入一次，不会在每帧重新创建。
 */
export function VoxelMesh({
  voxels,
  size,
  material,
  castShadow = true,
  receiveShadow = true,
}: VoxelMeshProps) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const geometry = useMemo(() => new THREE.BoxGeometry(1, 1, 1), []);

  useEffect(() => {
    return () => geometry.dispose();
  }, [geometry]);

  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const matrix = new THREE.Matrix4();
    for (let i = 0; i < voxels.length; i++) {
      const v = voxels[i];
      matrix.makeScale(size, size, size);
      matrix.setPosition(v.x * size, v.y * size, v.z * size);
      mesh.setMatrixAt(i, matrix);
      mesh.setColorAt(i, v.color);
    }
    mesh.count = voxels.length;
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.computeBoundingSphere();
    mesh.computeBoundingBox();
  }, [voxels, size]);

  return (
    <instancedMesh
      ref={ref}
      args={[geometry, material, Math.max(1, voxels.length)]}
      castShadow={castShadow}
      receiveShadow={receiveShadow}
    />
  );
}

interface FloraMeshProps {
  boxes: FloraBox[];
  size: number;
  material: THREE.Material;
  castShadow?: boolean;
}

/** 花草等不规则小方块，同样合并进一个 InstancedMesh */
export function FloraMesh({ boxes, size, material, castShadow = false }: FloraMeshProps) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const geometry = useMemo(() => new THREE.BoxGeometry(1, 1, 1), []);

  useEffect(() => {
    return () => geometry.dispose();
  }, [geometry]);

  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const matrix = new THREE.Matrix4();
    const position = new THREE.Vector3();
    const scale = new THREE.Vector3();
    const rotation = new THREE.Quaternion();
    for (let i = 0; i < boxes.length; i++) {
      const b = boxes[i];
      position.set(b.x * size, b.y * size, b.z * size);
      scale.set(b.sx * size, b.sy * size, b.sz * size);
      matrix.compose(position, rotation, scale);
      mesh.setMatrixAt(i, matrix);
      mesh.setColorAt(i, b.color);
    }
    mesh.count = boxes.length;
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [boxes, size]);

  return (
    <instancedMesh
      ref={ref}
      args={[geometry, material, Math.max(1, boxes.length)]}
      castShadow={castShadow}
      receiveShadow
    />
  );
}
