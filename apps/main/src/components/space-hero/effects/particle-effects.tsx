"use client";

import { useEffect, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { mulberry32, range } from "../utils/math";

const vertexShader = /* glsl */ `
  attribute vec3 aColor;
  attribute float aPhase;
  attribute float aSpeed;
  attribute float aSize;
  uniform float uTime;
  uniform float uPixelRatio;
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    // 每颗粒子沿各自的轨迹漂浮：横向摆动 + 缓慢上升
    vec3 p = position;
    p.x += sin(uTime * aSpeed + aPhase) * 1.6;
    p.z += cos(uTime * aSpeed * 0.8 + aPhase * 1.3) * 1.4;
    p.y += mod(uTime * aSpeed * 0.6 + aPhase * 3.0, 6.0) - 3.0;
    vec4 mvPosition = modelViewMatrix * vec4(p, 1.0);
    vAlpha = 0.35 + 0.65 * (0.5 + 0.5 * sin(uTime * aSpeed * 2.6 + aPhase * 5.0));
    vColor = aColor;
    gl_PointSize = aSize * uPixelRatio * (70.0 / max(1.0, -mvPosition.z));
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const fragmentShader = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    float d = length(gl_PointCoord - 0.5);
    float alpha = pow(smoothstep(0.5, 0.0, d), 1.7) * vAlpha;
    if (alpha < 0.01) discard;
    gl_FragColor = vec4(vColor, alpha);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

const PALETTE = ["#ffe2a0", "#9fd8ff", "#d8c4ff", "#ffffff"] as const;

/** 场景中少量漂浮的发光粒子：单个 Points，一次 draw call */
export function ParticleEffects({ count }: { count: number }) {
  const { geometry, material } = useMemo(() => {
    const rng = mulberry32(9090);
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const phases = new Float32Array(count);
    const speeds = new Float32Array(count);
    const sizes = new Float32Array(count);
    const color = new THREE.Color();
    for (let i = 0; i < count; i++) {
      positions[i * 3] = range(rng, -38, 38);
      positions[i * 3 + 1] = range(rng, -16, 22);
      positions[i * 3 + 2] = range(rng, -58, 4);
      color.set(PALETTE[Math.floor(rng() * PALETTE.length) % PALETTE.length]);
      colors[i * 3] = color.r;
      colors[i * 3 + 1] = color.g;
      colors[i * 3 + 2] = color.b;
      phases[i] = rng() * Math.PI * 2;
      speeds[i] = range(rng, 0.15, 0.5);
      sizes[i] = range(rng, 1.2, 3.4);
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute("aColor", new THREE.BufferAttribute(colors, 3));
    geometry.setAttribute("aPhase", new THREE.BufferAttribute(phases, 1));
    geometry.setAttribute("aSpeed", new THREE.BufferAttribute(speeds, 1));
    geometry.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
    const material = new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 }, uPixelRatio: { value: 1 } },
      vertexShader,
      fragmentShader,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    return { geometry, material };
  }, [count]);

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  useFrame((state) => {
    material.uniforms.uTime.value = state.clock.elapsedTime;
    material.uniforms.uPixelRatio.value = state.gl.getPixelRatio();
  });

  return <points geometry={geometry} material={material} frustumCulled={false} />;
}
