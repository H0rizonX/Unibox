"use client";

import { useEffect, useMemo, useRef } from "react";
import { type ThreeEvent, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { heroStore, setAnchor, useHeroStore } from "../store";
import { damp } from "../utils/math";
import { projectToScreen } from "../utils/screen";
import { FloraMesh, VoxelMesh } from "../voxel-mesh";
import type { IslandModel } from "./island-builder";
import { IslandParticles } from "./island-particles";
import { Waterfall } from "./waterfall";

export interface IslandOrbit {
  center: [number, number, number];
  radius: number;
  speed: number;
  phase: number;
  tilt: number;
}

interface FloatingIslandProps {
  id: string;
  model: IslandModel;
  voxelSize: number;
  position: [number, number, number];
  bob: { amplitude: number; speed: number; phase: number };
  /** 悬停时抬起的高度 */
  lift?: number;
  sway?: number;
  orbit?: IslandOrbit;
  particles?: number;
  particleColor?: string;
  children?: React.ReactNode;
}

/**
 * 悬浮岛屿：漂浮 / 悬停抬升 / 亮度提升 / 窗户增亮 / 粒子增强。
 * 交互通过 R3F 事件系统 + 低面数碰撞体完成，不对上千个体素做射线检测。
 */
export function FloatingIsland({
  id,
  model,
  voxelSize,
  position,
  bob,
  lift = 0.7,
  sway = 0.02,
  orbit,
  particles = 40,
  particleColor = "#ffe7b0",
  children,
}: FloatingIslandProps) {
  const group = useRef<THREE.Group>(null);
  const particleMaterial = useRef<THREE.ShaderMaterial | null>(null);
  const anim = useRef({ hover: 0, bounce: 0, bounceTime: 0 });
  const hovered = useHeroStore((state) => state.hovered === id);
  const { camera, size } = useThree();

  const { terrainMaterial, windowMaterial, floraMaterial, temp } = useMemo(
    () => ({
      terrainMaterial: new THREE.MeshStandardMaterial({ roughness: 0.9, metalness: 0 }),
      windowMaterial: new THREE.MeshStandardMaterial({
        color: "#ffffff",
        emissive: "#ffae45",
        emissiveIntensity: 2.4,
        roughness: 0.5,
      }),
      floraMaterial: new THREE.MeshStandardMaterial({ roughness: 0.95, metalness: 0 }),
      temp: { anchor: new THREE.Vector3(), screen: { x: 0, y: 0, visible: true } },
    }),
    [],
  );

  useEffect(() => {
    return () => {
      terrainMaterial.dispose();
      windowMaterial.dispose();
      floraMaterial.dispose();
    };
  }, [terrainMaterial, windowMaterial, floraMaterial]);

  useFrame((state, dt) => {
    const node = group.current;
    if (!node) return;
    const time = state.clock.elapsedTime;
    const a = anim.current;
    a.hover = damp(a.hover, hovered ? 1 : 0, 5, dt);
    a.bounce = damp(a.bounce, 0, 3.2, dt);
    a.bounceTime += dt;
    const hover = a.hover;

    let x = position[0];
    let y = position[1];
    let z = position[2];
    if (orbit) {
      const angle = orbit.phase + time * orbit.speed;
      x = orbit.center[0] + Math.cos(angle) * orbit.radius;
      z = orbit.center[2] + Math.sin(angle) * orbit.radius * Math.cos(orbit.tilt);
      y = orbit.center[1] + Math.sin(angle) * orbit.radius * Math.sin(orbit.tilt);
    }
    y +=
      Math.sin(time * bob.speed + bob.phase) * bob.amplitude +
      hover * lift +
      Math.sin(a.bounceTime * 13) * 0.28 * a.bounce;

    node.position.set(x, y, z);
    node.rotation.y = Math.sin(time * 0.21 + bob.phase) * 0.06;
    node.rotation.z = Math.sin(time * 0.33 + bob.phase * 1.7) * sway;

    // 整体提亮 + 轻微自发光
    terrainMaterial.color.setScalar(1 + hover * 0.2);
    terrainMaterial.emissive.setRGB(0.02 * hover, 0.04 * hover, 0.12 * hover);
    windowMaterial.emissiveIntensity = 2.4 * (1 + hover * 1.4);
    if (particleMaterial.current) {
      particleMaterial.current.uniforms.uTime.value = time;
      particleMaterial.current.uniforms.uIntensity.value = 0.35 + hover * 1.5;
      particleMaterial.current.uniforms.uPixelRatio.value = state.gl.getPixelRatio();
    }

    temp.anchor.set(x, y + (model.structureTop + 3.5) * voxelSize, z);
    projectToScreen(temp.anchor, camera, size.width, size.height, temp.screen);
    setAnchor(id, temp.screen.x, temp.screen.y, temp.screen.visible);
  });

  const handleOver = (event: ThreeEvent<PointerEvent>) => {
    event.stopPropagation();
    heroStore.set({ hovered: id });
  };

  const handleOut = () => {
    if (heroStore.get().hovered === id) heroStore.set({ hovered: null });
  };

  const handleClick = (event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation();
    anim.current.bounce = 1;
    anim.current.bounceTime = 0;
  };

  const radius = model.radius * voxelSize;
  const terrainHeight = (model.surfaceTop - model.bottom + 1) * voxelSize;
  const terrainCenterY = ((model.surfaceTop + model.bottom) / 2) * voxelSize;
  const structureHeight = (model.structureTop - model.surfaceTop + 1) * voxelSize;

  return (
    <group ref={group} position={position}>
      <VoxelMesh voxels={model.terrain} size={voxelSize} material={terrainMaterial} />
      {model.windows.length > 0 && (
        <VoxelMesh
          voxels={model.windows}
          size={voxelSize}
          material={windowMaterial}
          castShadow={false}
          receiveShadow={false}
        />
      )}
      {model.flora.length > 0 && (
        <FloraMesh boxes={model.flora} size={voxelSize} material={floraMaterial} />
      )}
      {model.waterfall && <Waterfall spec={model.waterfall} voxelSize={voxelSize} />}
      {particles > 0 && (
        <IslandParticles
          radius={radius}
          height={terrainHeight}
          count={particles}
          seed={Math.round(position[0] * 13 + position[2] * 7) + 99}
          color={particleColor}
          materialRef={particleMaterial}
        />
      )}
      {children}

      {/* 碰撞体：地形 */}
      {/* biome-ignore lint/a11y/noStaticElementInteractions: R3F 网格不是 DOM 元素 */}
      <mesh
        position={[0, terrainCenterY, 0]}
        onPointerOver={handleOver}
        onPointerOut={handleOut}
        onClick={handleClick}
      >
        <cylinderGeometry args={[radius, radius * 0.55, terrainHeight, 20]} />
        <meshBasicMaterial visible={false} />
      </mesh>
      {/* 碰撞体：建筑 */}
      {model.structureRadius > 0 && structureHeight > 0 && (
        // biome-ignore lint/a11y/noStaticElementInteractions: R3F 网格不是 DOM 元素
        <mesh
          position={[0, model.surfaceTop * voxelSize + structureHeight / 2, 0]}
          onPointerOver={handleOver}
          onPointerOut={handleOut}
          onClick={handleClick}
        >
          <cylinderGeometry
            args={[
              model.structureRadius * voxelSize,
              model.structureRadius * voxelSize,
              structureHeight,
              12,
            ]}
          />
          <meshBasicMaterial visible={false} />
        </mesh>
      )}
    </group>
  );
}
