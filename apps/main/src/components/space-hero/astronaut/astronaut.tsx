"use client";

import { useEffect, useMemo, useRef } from "react";
import { type ThreeEvent, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { SCENE } from "../layout";
import { heroStore, setAnchor, useHeroStore } from "../store";
import { damp, lerp } from "../utils/math";
import { projectToScreen } from "../utils/screen";
import { createSparkleTexture } from "../utils/textures";

const TAIL_SEGMENTS = 4;
const TAIL_LENGTH = 0.3;

interface TailSegmentProps {
  index: number;
  refs: React.RefObject<(THREE.Group | null)[]>;
  material: THREE.Material;
}

/** 围巾飘带：由嵌套的方块串成，每一节带相位差地摆动 */
function TailSegment({ index, refs, material }: TailSegmentProps) {
  return (
    <group
      ref={(node) => {
        refs.current[index] = node;
      }}
    >
      <mesh position={[-TAIL_LENGTH / 2, 0, 0]} material={material} castShadow>
        <boxGeometry args={[TAIL_LENGTH, 0.17 - index * 0.015, 0.06]} />
      </mesh>
      {index < TAIL_SEGMENTS - 1 && (
        <group position={[-TAIL_LENGTH, 0, 0]}>
          <TailSegment index={index + 1} refs={refs} material={material} />
        </group>
      )}
    </group>
  );
}

/**
 * 右下角的可交互方块宇航员：
 * 悬停时转头看向镜头、面罩反光、挥手；点击弹出介绍气泡。
 */
export function Astronaut() {
  const root = useRef<THREE.Group>(null);
  const body = useRef<THREE.Group>(null);
  const head = useRef<THREE.Group>(null);
  const armWave = useRef<THREE.Group>(null);
  const forearm = useRef<THREE.Group>(null);
  const armIdle = useRef<THREE.Group>(null);
  const glint = useRef<THREE.Sprite>(null);
  const tail = useRef<(THREE.Group | null)[]>([]);
  const anim = useRef({ look: 0, wave: 0, turn: 0 });
  const hovered = useHeroStore((state) => state.hovered === "astronaut");
  const bubble = useHeroStore((state) => state.bubble);
  const { camera, size } = useThree();

  const { materials, temp } = useMemo(
    () => ({
      materials: {
        suit: new THREE.MeshStandardMaterial({
          color: "#f4f6fb",
          roughness: 0.55,
          metalness: 0.05,
        }),
        gray: new THREE.MeshStandardMaterial({ color: "#aab3cc", roughness: 0.6, metalness: 0.1 }),
        dark: new THREE.MeshStandardMaterial({ color: "#6f7896", roughness: 0.7 }),
        visor: new THREE.MeshStandardMaterial({
          color: "#1b3b86",
          emissive: "#2f7bff",
          emissiveIntensity: 1.1,
          roughness: 0.15,
          metalness: 0.6,
        }),
        scarf: new THREE.MeshStandardMaterial({ color: "#e23b3b", roughness: 0.85 }),
        light: new THREE.MeshStandardMaterial({
          color: "#bfe6ff",
          emissive: "#4fb0ff",
          emissiveIntensity: 3,
        }),
        glint: new THREE.SpriteMaterial({
          map: createSparkleTexture(128),
          color: "#dff0ff",
          transparent: true,
          opacity: 0,
          depthWrite: false,
          depthTest: false,
          blending: THREE.AdditiveBlending,
        }),
      },
      temp: { world: new THREE.Vector3(), screen: { x: 0, y: 0, visible: true }, yaw: 0 },
    }),
    [],
  );

  useEffect(() => {
    return () => {
      for (const material of Object.values(materials)) {
        if (material instanceof THREE.SpriteMaterial) material.map?.dispose();
        material.dispose();
      }
    };
  }, [materials]);

  useFrame((state, dt) => {
    const time = state.clock.elapsedTime;
    const a = anim.current;
    const active = hovered || bubble;
    a.look = damp(a.look, active ? 1 : 0, 4, dt);
    a.wave = damp(a.wave, hovered && !bubble ? 1 : 0, 5, dt);
    const { look, wave } = a;

    // 打招呼时整个身体一起转向镜头（头部只留一点余量），避免身体和脸朝向不一致
    if (root.current) {
      root.current.getWorldPosition(temp.world);
      const dx = camera.position.x - temp.world.x;
      const dz = camera.position.z - temp.world.z;
      // 模型正面是本地 +Z：先求朝向镜头的世界偏航角，再减去根节点的朝向
      const yaw = Math.atan2(dx, dz) - SCENE.astronaut.facing;
      // 归一化到 [-π, π]，保证走最短的转身方向
      temp.yaw = Math.atan2(Math.sin(yaw), Math.cos(yaw));
    }
    a.turn = damp(a.turn, active ? temp.yaw : 0, 4.5, dt);

    if (body.current) {
      body.current.rotation.y = a.turn;
      body.current.rotation.z = Math.sin(time * 0.9) * 0.015 * (1 - look);
      body.current.position.y = Math.sin(time * 1.8) * 0.012;
    }
    if (head.current) {
      // 身体已经正对镜头，头部只需要轻微的点头与歪头
      head.current.rotation.y = look * 0.1 + Math.sin(time * 0.7) * 0.06 * (1 - look);
      head.current.rotation.x = -look * 0.06 + Math.sin(time * 1.1) * 0.02;
      head.current.rotation.z = look * 0.1 + Math.sin(time * 0.9) * 0.02;
    }
    if (armWave.current) {
      armWave.current.rotation.z = lerp(0.12, 2.35 + Math.sin(time * 9) * 0.3, wave);
      armWave.current.rotation.x = lerp(Math.sin(time * 1.3) * 0.06, 0, wave);
    }
    if (forearm.current) {
      forearm.current.rotation.z = lerp(0, 0.5 + Math.sin(time * 9 + 0.9) * 0.4, wave);
    }
    if (armIdle.current) {
      armIdle.current.rotation.x = Math.sin(time * 1.3 + 1) * 0.08;
    }
    for (let i = 0; i < TAIL_SEGMENTS; i++) {
      const segment = tail.current[i];
      if (!segment) continue;
      segment.rotation.y = Math.sin(time * 2.4 - i * 0.8) * 0.28;
      segment.rotation.z = Math.sin(time * 1.9 - i * 0.6) * 0.14 - 0.04;
    }

    // 面罩反光
    materials.visor.emissiveIntensity = lerp(1.1, 2.3, look) + Math.sin(time * 3) * 0.1;
    materials.glint.opacity = look * (0.55 + 0.45 * Math.sin(time * 4.5));
    if (glint.current) {
      const scale = 0.42 + look * 0.2;
      glint.current.scale.set(scale, scale, 1);
    }

    if (root.current) {
      root.current.getWorldPosition(temp.world);
      temp.world.y += 2.6;
      projectToScreen(temp.world, camera, size.width, size.height, temp.screen);
      setAnchor("astronaut", temp.screen.x, temp.screen.y, temp.screen.visible);
    }
  });

  const handleOver = (event: ThreeEvent<PointerEvent>) => {
    event.stopPropagation();
    heroStore.set({ hovered: "astronaut" });
  };

  const handleOut = () => {
    if (heroStore.get().hovered === "astronaut") heroStore.set({ hovered: null });
  };

  const handleClick = (event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation();
    heroStore.set({ bubble: !heroStore.get().bubble });
  };

  const { suit, gray, dark, visor, scarf, light } = materials;

  return (
    <group
      ref={root}
      position={[SCENE.astronaut.position[0], 0.35, SCENE.astronaut.position[2]]}
      rotation={[0, SCENE.astronaut.facing, 0]}
    >
      <group ref={body}>
        {/* 腿与靴子 */}
        {[-1, 1].map((side) => (
          <group key={side} position={[side * 0.17, 0, 0]}>
            <mesh position={[0, 0.07, 0.03]} material={dark} castShadow>
              <boxGeometry args={[0.3, 0.14, 0.4]} />
            </mesh>
            <mesh position={[0, 0.32, 0]} material={suit} castShadow>
              <boxGeometry args={[0.26, 0.36, 0.3]} />
            </mesh>
          </group>
        ))}

        {/* 躯干 */}
        <mesh position={[0, 0.81, 0]} material={suit} castShadow>
          <boxGeometry args={[0.72, 0.62, 0.46]} />
        </mesh>
        <mesh position={[0, 0.56, 0]} material={gray}>
          <boxGeometry args={[0.74, 0.1, 0.48]} />
        </mesh>
        <mesh position={[0, 0.9, 0.24]} material={dark}>
          <boxGeometry args={[0.3, 0.2, 0.04]} />
        </mesh>
        <mesh position={[-0.07, 0.92, 0.265]} material={light}>
          <boxGeometry args={[0.06, 0.06, 0.02]} />
        </mesh>
        <mesh position={[0.07, 0.92, 0.265]} material={light}>
          <boxGeometry args={[0.06, 0.06, 0.02]} />
        </mesh>

        {/* 背部氧气设备 */}
        <mesh position={[0, 0.86, -0.34]} material={gray} castShadow>
          <boxGeometry args={[0.56, 0.6, 0.26]} />
        </mesh>
        {[-1, 1].map((side) => (
          <mesh key={side} position={[side * 0.16, 0.86, -0.5]} material={suit} castShadow>
            <cylinderGeometry args={[0.09, 0.09, 0.5, 12]} />
          </mesh>
        ))}
        <mesh position={[0, 0.98, -0.48]} material={light}>
          <boxGeometry args={[0.14, 0.14, 0.04]} />
        </mesh>

        {/* 颈环与围巾 */}
        <mesh position={[0, 1.14, 0]} material={gray}>
          <cylinderGeometry args={[0.3, 0.3, 0.08, 20]} />
        </mesh>
        <mesh position={[0, 1.17, 0]} rotation={[Math.PI / 2, 0, 0]} material={scarf} castShadow>
          <torusGeometry args={[0.3, 0.09, 10, 24]} />
        </mesh>
        <group position={[-0.2, 1.15, -0.22]} rotation={[0, 0.55, -0.12]}>
          <TailSegment index={0} refs={tail} material={scarf} />
        </group>

        {/* 头盔 */}
        <group ref={head} position={[0, 1.18, 0]}>
          <mesh position={[0, 0.5, 0]} material={suit} castShadow>
            <sphereGeometry args={[0.52, 32, 24]} />
          </mesh>
          {/* 发光面罩：贴在头盔正面的一块球面 */}
          <mesh position={[0, 0.5, 0]} material={visor}>
            <sphereGeometry args={[0.535, 32, 16, Math.PI / 2 - 1.05, 2.1, 0.85, 0.95]} />
          </mesh>
          {[-1, 1].map((side) => (
            <mesh
              key={side}
              position={[side * 0.52, 0.5, 0]}
              rotation={[0, 0, Math.PI / 2]}
              material={gray}
            >
              <cylinderGeometry args={[0.13, 0.13, 0.08, 16]} />
            </mesh>
          ))}
          <mesh position={[0.52, 0.72, 0]} material={dark}>
            <cylinderGeometry args={[0.015, 0.015, 0.4, 6]} />
          </mesh>
          <mesh position={[0.52, 0.94, 0]} material={light}>
            <sphereGeometry args={[0.04, 8, 8]} />
          </mesh>
          <sprite
            ref={glint}
            material={materials.glint}
            position={[-0.2, 0.74, 0.47]}
            scale={[0.42, 0.42, 1]}
          />
        </group>

        {/* 挥手的手臂 */}
        <group ref={armWave} position={[0.44, 1.05, 0]}>
          <mesh position={[0, -0.2, 0]} material={suit} castShadow>
            <boxGeometry args={[0.2, 0.42, 0.22]} />
          </mesh>
          <group ref={forearm} position={[0, -0.4, 0]}>
            <mesh position={[0, -0.12, 0]} material={suit} castShadow>
              <boxGeometry args={[0.19, 0.26, 0.2]} />
            </mesh>
            <mesh position={[0, -0.31, 0]} material={gray} castShadow>
              <boxGeometry args={[0.22, 0.16, 0.24]} />
            </mesh>
          </group>
        </group>

        {/* 另一侧手臂 */}
        <group ref={armIdle} position={[-0.44, 1.05, 0]} rotation={[0, 0, -0.12]}>
          <mesh position={[0, -0.2, 0]} material={suit} castShadow>
            <boxGeometry args={[0.2, 0.42, 0.22]} />
          </mesh>
          <mesh position={[0, -0.52, 0]} material={suit} castShadow>
            <boxGeometry args={[0.19, 0.26, 0.2]} />
          </mesh>
          <mesh position={[0, -0.71, 0]} material={gray} castShadow>
            <boxGeometry args={[0.22, 0.16, 0.24]} />
          </mesh>
        </group>
      </group>

      {/* 碰撞体 */}
      {/* biome-ignore lint/a11y/noStaticElementInteractions: R3F 网格不是 DOM 元素 */}
      <mesh
        position={[0, 1.15, 0]}
        onPointerOver={handleOver}
        onPointerOut={handleOut}
        onClick={handleClick}
      >
        <boxGeometry args={[1.4, 2.5, 1.4]} />
        <meshBasicMaterial visible={false} />
      </mesh>
    </group>
  );
}
