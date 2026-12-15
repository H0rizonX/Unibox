"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { createGlowTexture } from "../utils/textures";

const trailVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const trailFragment = /* glsl */ `
  uniform vec3 uColor;
  uniform float uOpacity;
  varying vec2 vUv;

  void main() {
    // 靠近引擎一端（uv.y = 1）最亮，向尾部渐隐
    float along = pow(vUv.y, 2.2);
    float across = 1.0 - abs(vUv.x - 0.5) * 2.0;
    gl_FragColor = vec4(uColor, along * pow(across, 1.4) * uOpacity);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

export interface ShipPath {
  center: [number, number, number];
  radius: [number, number, number];
  tilt: number;
  speed: number;
  phase: number;
  scale: number;
}

const SHIP_PATHS: ShipPath[] = [
  // 左下方近距离掠过的主飞船
  { center: [-14, -3, -9], radius: [8, 0.6, 5], tilt: 0.15, speed: 0.16, phase: 0.93, scale: 1.15 },
  // 远景：星球左上方的微型飞船
  { center: [-26, 12, -70], radius: [16, 1, 8], tilt: -0.1, speed: 0.1, phase: 2.0, scale: 1.7 },
  // 远景：右侧的微型飞船
  { center: [27, 9, -62], radius: [14, 1.2, 9], tilt: 0.2, speed: -0.09, phase: 0.5, scale: 1.5 },
];

function samplePath(path: ShipPath, angle: number, out: THREE.Vector3): void {
  const x = Math.cos(angle) * path.radius[0];
  const y = Math.sin(angle * 2) * path.radius[1];
  const z = Math.sin(angle) * path.radius[2];
  const cos = Math.cos(path.tilt);
  const sin = Math.sin(path.tilt);
  out.set(
    path.center[0] + x,
    path.center[1] + y * cos - z * sin,
    path.center[2] + y * sin + z * cos,
  );
}

function Spaceship({ path }: { path: ShipPath }) {
  const group = useRef<THREE.Group>(null);
  const bank = useRef<THREE.Group>(null);

  const { materials, temp } = useMemo(
    () => ({
      materials: {
        hull: new THREE.MeshStandardMaterial({ color: "#c9d4ea", roughness: 0.5, metalness: 0.3 }),
        dark: new THREE.MeshStandardMaterial({ color: "#4a5fa8", roughness: 0.6, metalness: 0.2 }),
        cockpit: new THREE.MeshStandardMaterial({
          color: "#bff3ff",
          emissive: "#5fd8ff",
          emissiveIntensity: 1.8,
          roughness: 0.2,
        }),
        engine: new THREE.MeshStandardMaterial({
          color: "#cfe6ff",
          emissive: "#5aa8ff",
          emissiveIntensity: 3.4,
        }),
        glow: new THREE.SpriteMaterial({
          map: createGlowTexture(128),
          color: "#6fb8ff",
          transparent: true,
          opacity: 0.9,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        }),
        trail: new THREE.ShaderMaterial({
          uniforms: { uColor: { value: new THREE.Color("#6fb8ff") }, uOpacity: { value: 0.8 } },
          vertexShader: trailVertex,
          fragmentShader: trailFragment,
          transparent: true,
          depthWrite: false,
          side: THREE.DoubleSide,
          blending: THREE.AdditiveBlending,
        }),
      },
      temp: { next: new THREE.Vector3() },
    }),
    [],
  );

  useEffect(() => {
    return () => {
      materials.glow.map?.dispose();
      for (const material of Object.values(materials)) material.dispose();
    };
  }, [materials]);

  useFrame((state) => {
    const node = group.current;
    if (!node) return;
    const time = state.clock.elapsedTime;
    const angle = path.phase + time * path.speed;
    samplePath(path, angle, node.position);
    samplePath(path, angle + Math.sign(path.speed) * 0.04, temp.next);
    node.lookAt(temp.next);
    if (bank.current) bank.current.rotation.z = Math.sin(angle) * 0.35;
    const flicker = 0.85 + Math.sin(time * 14 + path.phase * 10) * 0.15;
    materials.trail.uniforms.uOpacity.value = 0.75 * flicker;
  });

  const { hull, dark, cockpit, engine, glow, trail } = materials;

  return (
    <group ref={group} scale={path.scale}>
      <group ref={bank}>
        <mesh material={hull}>
          <boxGeometry args={[0.5, 0.34, 1.6]} />
        </mesh>
        <mesh position={[0, 0, 0.95]} material={dark}>
          <boxGeometry args={[0.36, 0.24, 0.4]} />
        </mesh>
        <mesh position={[0, 0.24, 0.2]} material={cockpit}>
          <boxGeometry args={[0.34, 0.2, 0.5]} />
        </mesh>
        <mesh position={[0, -0.04, -0.25]} material={dark}>
          <boxGeometry args={[1.5, 0.06, 0.6]} />
        </mesh>
        {[-1, 1].map((side) => (
          <group key={side}>
            <mesh position={[side * 0.75, 0.02, -0.25]} material={hull}>
              <boxGeometry args={[0.1, 0.2, 0.3]} />
            </mesh>
            <mesh position={[side * 0.17, 0, -0.9]} material={engine}>
              <boxGeometry args={[0.2, 0.2, 0.3]} />
            </mesh>
            <sprite position={[side * 0.17, 0, -1.15]} material={glow} scale={[1.1, 1.1, 1]} />
          </group>
        ))}
        <mesh position={[0, 0.3, -0.6]} material={dark}>
          <boxGeometry args={[0.06, 0.34, 0.4]} />
        </mesh>
        {/* 尾焰：两片交叉的平面，从任何角度都能看到 */}
        <mesh position={[0, 0, -2.9]} rotation={[Math.PI / 2, 0, 0]} material={trail}>
          <planeGeometry args={[0.5, 3.6]} />
        </mesh>
        <mesh position={[0, 0, -2.9]} rotation={[0, Math.PI / 2, Math.PI / 2]} material={trail}>
          <planeGeometry args={[0.5, 3.6]} />
        </mesh>
      </group>
    </group>
  );
}

/** 沿弧形轨迹缓慢巡航的微型飞船 */
export function Spaceships({ count }: { count: number }) {
  const ships = useMemo(() => SHIP_PATHS.slice(0, Math.max(0, count)), [count]);
  return (
    <>
      {ships.map((path) => (
        <Spaceship key={path.phase} path={path} />
      ))}
    </>
  );
}
