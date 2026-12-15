"use client";

import { useEffect, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { mulberry32 } from "../utils/math";

const vertexShader = /* glsl */ `
  attribute float aSize;
  attribute float aPhase;
  attribute float aSpeed;
  attribute float aSparkle;
  attribute vec3 aColor;
  uniform float uTime;
  uniform float uPixelRatio;
  varying vec3 vColor;
  varying float vSparkle;

  void main() {
    // 每颗星以自己的相位与速度缓慢闪烁
    float twinkle = 0.62 + 0.38 * sin(uTime * aSpeed + aPhase);
    vColor = aColor * twinkle;
    vSparkle = aSparkle;
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = aSize * uPixelRatio * (0.78 + 0.22 * twinkle);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const fragmentShader = /* glsl */ `
  varying vec3 vColor;
  varying float vSparkle;

  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float d = length(c);
    float core = pow(smoothstep(0.5, 0.0, d), 1.8);
    // 少数亮星带十字星芒
    float flare = max(0.0, 1.0 - abs(c.x) * 20.0) * max(0.0, 1.0 - abs(c.y) * 2.4)
                + max(0.0, 1.0 - abs(c.y) * 20.0) * max(0.0, 1.0 - abs(c.x) * 2.4);
    float alpha = mix(core, core * 0.7 + flare * 0.9, vSparkle);
    if (alpha < 0.01) discard;
    gl_FragColor = vec4(vColor, alpha);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

const PALETTE = ["#ffffff", "#ffffff", "#bcd6ff", "#9fc0ff", "#ffe4b8", "#d2bcff"] as const;

interface StarFieldProps {
  count: number;
}

/** 粒子系统实现的星空：单次 draw call，闪烁在顶点着色器里完成 */
export function StarField({ count }: StarFieldProps) {
  const { geometry, material } = useMemo(() => {
    const rng = mulberry32(20261215);
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const phases = new Float32Array(count);
    const speeds = new Float32Array(count);
    const sparkles = new Float32Array(count);
    const color = new THREE.Color();

    for (let i = 0; i < count; i++) {
      // 在球壳上均匀采样，只保留镜头前方与侧面的星空
      let x = 0;
      let y = 0;
      let z = 0;
      let length = 0;
      do {
        x = rng() * 2 - 1;
        y = rng() * 2 - 1;
        z = rng() * 2 - 1;
        length = x * x + y * y + z * z;
      } while (length > 1 || length < 0.01 || z / Math.sqrt(length) > 0.45);
      const radius = 430 + rng() * 140;
      const inv = radius / Math.sqrt(length);
      positions[i * 3] = x * inv;
      positions[i * 3 + 1] = y * inv;
      positions[i * 3 + 2] = z * inv;

      const sparkle = rng() < 0.045;
      sparkles[i] = sparkle ? 1 : 0;
      sizes[i] = sparkle ? 16 + rng() * 16 : 1.6 + rng() * rng() * 3.0;
      phases[i] = rng() * Math.PI * 2;
      speeds[i] = 0.5 + rng() * 2.4;

      const hex = PALETTE[Math.floor(rng() * PALETTE.length) % PALETTE.length];
      color.set(hex).multiplyScalar(sparkle ? 1.8 : 0.8 + rng() * 1.1);
      colors[i * 3] = color.r;
      colors[i * 3 + 1] = color.g;
      colors[i * 3 + 2] = color.b;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute("aColor", new THREE.BufferAttribute(colors, 3));
    geometry.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
    geometry.setAttribute("aPhase", new THREE.BufferAttribute(phases, 1));
    geometry.setAttribute("aSpeed", new THREE.BufferAttribute(speeds, 1));
    geometry.setAttribute("aSparkle", new THREE.BufferAttribute(sparkles, 1));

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
