"use client";

import { useEffect, useMemo } from "react";
import type { ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";
import { FloraMesh, VoxelMesh } from "../voxel-mesh";
import { CLIFF_VOXEL, buildCliff } from "./cliff-builder";

interface ForegroundProps {
  position: [number, number, number];
  children?: React.ReactNode;
}

/**
 * 右下角前景：方块悬崖 + 亮灯的小屋 + 灯笼。
 * 带有两个不可见的遮挡体，阻止鼠标射线穿过前景命中后面的星球与岛屿。
 */
export function Foreground({ position, children }: ForegroundProps) {
  const model = useMemo(() => buildCliff(), []);

  const { terrainMaterial, windowMaterial, floraMaterial, postMaterial, lanternMaterial } = useMemo(
    () => ({
      terrainMaterial: new THREE.MeshStandardMaterial({ roughness: 0.92, metalness: 0 }),
      windowMaterial: new THREE.MeshStandardMaterial({
        color: "#ffffff",
        emissive: "#ffae45",
        emissiveIntensity: 2.6,
        roughness: 0.5,
      }),
      floraMaterial: new THREE.MeshStandardMaterial({ roughness: 0.95, metalness: 0 }),
      postMaterial: new THREE.MeshStandardMaterial({ color: "#4b3a33", roughness: 0.8 }),
      lanternMaterial: new THREE.MeshStandardMaterial({
        color: "#ffd28a",
        emissive: "#ffb04a",
        emissiveIntensity: 3.2,
        roughness: 0.4,
      }),
    }),
    [],
  );

  useEffect(() => {
    return () => {
      terrainMaterial.dispose();
      windowMaterial.dispose();
      floraMaterial.dispose();
      postMaterial.dispose();
      lanternMaterial.dispose();
    };
  }, [terrainMaterial, windowMaterial, floraMaterial, postMaterial, lanternMaterial]);

  const block = (event: ThreeEvent<PointerEvent>) => {
    event.stopPropagation();
  };

  return (
    <group position={position}>
      <VoxelMesh voxels={model.terrain} size={CLIFF_VOXEL} material={terrainMaterial} />
      <VoxelMesh
        voxels={model.windows}
        size={CLIFF_VOXEL}
        material={windowMaterial}
        castShadow={false}
        receiveShadow={false}
      />
      <FloraMesh boxes={model.flora} size={CLIFF_VOXEL} material={floraMaterial} />

      <group position={model.lantern}>
        <mesh position={[0, 0.45, 0]} material={postMaterial} castShadow>
          <boxGeometry args={[0.14, 0.9, 0.14]} />
        </mesh>
        <mesh position={[0, 0.86, 0]} material={postMaterial}>
          <boxGeometry args={[0.32, 0.06, 0.32]} />
        </mesh>
        <mesh position={[0, 1.08, 0]} material={lanternMaterial}>
          <boxGeometry args={[0.36, 0.4, 0.36]} />
        </mesh>
        <mesh position={[0, 1.32, 0]} material={postMaterial}>
          <boxGeometry args={[0.46, 0.08, 0.46]} />
        </mesh>
        <pointLight position={[0, 1.1, 0]} color="#ffb060" intensity={18} distance={9} decay={2} />
      </group>

      {/* 遮挡体：草地以下 */}
      {/* biome-ignore lint/a11y/noStaticElementInteractions: R3F 网格不是 DOM 元素 */}
      <mesh position={[8, -3.6, 2]} onPointerOver={block} onPointerMove={block} onClick={block}>
        <boxGeometry args={[13, 7.9, 18]} />
        <meshBasicMaterial visible={false} />
      </mesh>
      {/* 遮挡体：右侧的小屋与树 */}
      {/* biome-ignore lint/a11y/noStaticElementInteractions: R3F 网格不是 DOM 元素 */}
      <mesh position={[10.6, 3.4, -1]} onPointerOver={block} onPointerMove={block} onClick={block}>
        <boxGeometry args={[7, 6.4, 12]} />
        <meshBasicMaterial visible={false} />
      </mesh>

      {children}
    </group>
  );
}
