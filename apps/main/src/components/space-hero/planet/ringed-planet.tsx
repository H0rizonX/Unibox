"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { createGasGiantTexture } from "../utils/textures";

const ringVertex = /* glsl */ `
  varying vec3 vLocal;
  void main() {
    vLocal = position;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const ringFragment = /* glsl */ `
  uniform float uInner;
  uniform float uOuter;
  varying vec3 vLocal;

  void main() {
    float t = (length(vLocal.xy) - uInner) / (uOuter - uInner);
    // 多层环带 + 一条卡西尼缝
    float bands = 0.55 + 0.45 * sin(t * 34.0) * sin(t * 11.0 + 1.3);
    float edge = smoothstep(0.0, 0.08, t) * (1.0 - smoothstep(0.8, 1.0, t));
    float gap = 1.0 - smoothstep(0.035, 0.0, abs(t - 0.58)) * 0.85;
    float alpha = bands * edge * gap * 0.9;
    vec3 color = mix(vec3(0.9, 0.78, 0.66), vec3(0.66, 0.6, 0.84), t);
    gl_FragColor = vec4(color, alpha);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

const RADIUS = 11;
const RING_INNER = 13.5;
const RING_OUTER = 22.5;

interface RingedPlanetProps {
  position: [number, number, number];
}

/** 左上方带行星环的小行星 */
export function RingedPlanet({ position }: RingedPlanetProps) {
  const planet = useRef<THREE.Mesh>(null);

  const { planetGeometry, ringGeometry, planetMaterial, ringMaterial } = useMemo(() => {
    const planetGeometry = new THREE.SphereGeometry(RADIUS, 48, 32);
    const ringGeometry = new THREE.RingGeometry(RING_INNER, RING_OUTER, 96, 1);
    const planetMaterial = new THREE.MeshStandardMaterial({
      map: createGasGiantTexture(512),
      roughness: 0.95,
      metalness: 0,
    });
    const ringMaterial = new THREE.ShaderMaterial({
      uniforms: { uInner: { value: RING_INNER }, uOuter: { value: RING_OUTER } },
      vertexShader: ringVertex,
      fragmentShader: ringFragment,
      side: THREE.DoubleSide,
      transparent: true,
      depthWrite: false,
    });
    return { planetGeometry, ringGeometry, planetMaterial, ringMaterial };
  }, []);

  useEffect(() => {
    return () => {
      planetGeometry.dispose();
      ringGeometry.dispose();
      planetMaterial.map?.dispose();
      planetMaterial.dispose();
      ringMaterial.dispose();
    };
  }, [planetGeometry, ringGeometry, planetMaterial, ringMaterial]);

  useFrame((_, dt) => {
    if (planet.current) planet.current.rotation.y += dt * 0.03;
  });

  return (
    <group position={position} rotation={[0.12, 0, 0.36]}>
      <group rotation={[Math.PI / 2 - 0.3, 0, 0]}>
        <mesh
          ref={planet}
          rotation={[Math.PI / 2, 0, 0]}
          geometry={planetGeometry}
          material={planetMaterial}
        />
        <mesh geometry={ringGeometry} material={ringMaterial} />
      </group>
    </group>
  );
}
