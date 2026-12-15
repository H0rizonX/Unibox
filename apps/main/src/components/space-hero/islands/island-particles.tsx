"use client";

import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { mulberry32, range } from "../utils/math";

const vertexShader = /* glsl */ `
  attribute float aPhase;
  attribute float aSpeed;
  attribute float aSize;
  uniform float uTime;
  uniform float uIntensity;
  uniform float uPixelRatio;
  varying float vAlpha;

  void main() {
    // 每颗粒子沿各自的轨迹缓慢漂浮
    vec3 p = position;
    p.x += sin(uTime * aSpeed + aPhase) * 0.7;
    p.y += sin(uTime * aSpeed * 0.8 + aPhase * 1.7) * 0.6;
    p.z += cos(uTime * aSpeed * 0.9 + aPhase * 0.6) * 0.7;
    vec4 mvPosition = modelViewMatrix * vec4(p, 1.0);
    float pulse = 0.55 + 0.45 * sin(uTime * aSpeed * 2.3 + aPhase * 3.1);
    vAlpha = pulse * uIntensity;
    gl_PointSize = aSize * uPixelRatio * (0.6 + 0.4 * uIntensity) * (90.0 / max(1.0, -mvPosition.z));
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const fragmentShader = /* glsl */ `
  uniform vec3 uColor;
  varying float vAlpha;

  void main() {
    float d = length(gl_PointCoord - 0.5);
    float alpha = pow(smoothstep(0.5, 0.0, d), 1.6) * vAlpha;
    if (alpha < 0.01) discard;
    gl_FragColor = vec4(uColor, alpha);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

interface IslandParticlesProps {
  radius: number;
  height: number;
  count: number;
  seed: number;
  color: string;
  materialRef: React.RefObject<THREE.ShaderMaterial | null>;
}

/** 岛屿周围的漂浮光点：数量很少，悬停时通过 uIntensity 增强 */
export function IslandParticles({
  radius,
  height,
  count,
  seed,
  color,
  materialRef,
}: IslandParticlesProps) {
  const { geometry, material } = useMemo(() => {
    const rng = mulberry32(seed);
    const positions = new Float32Array(count * 3);
    const phases = new Float32Array(count);
    const speeds = new Float32Array(count);
    const sizes = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      const angle = rng() * Math.PI * 2;
      const r = radius * range(rng, 0.55, 1.45);
      positions[i * 3] = Math.cos(angle) * r;
      positions[i * 3 + 1] = range(rng, -height * 0.7, height * 0.45);
      positions[i * 3 + 2] = Math.sin(angle) * r;
      phases[i] = rng() * Math.PI * 2;
      speeds[i] = range(rng, 0.25, 0.7);
      sizes[i] = range(rng, 1.4, 3.2);
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute("aPhase", new THREE.BufferAttribute(phases, 1));
    geometry.setAttribute("aSpeed", new THREE.BufferAttribute(speeds, 1));
    geometry.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
    const material = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uIntensity: { value: 0.35 },
        uPixelRatio: { value: 1 },
        uColor: { value: new THREE.Color(color) },
      },
      vertexShader,
      fragmentShader,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    return { geometry, material };
  }, [count, radius, height, seed, color]);

  useEffect(() => {
    materialRef.current = material;
    return () => {
      materialRef.current = null;
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material, materialRef]);

  return <points geometry={geometry} material={material} frustumCulled={false} />;
}
