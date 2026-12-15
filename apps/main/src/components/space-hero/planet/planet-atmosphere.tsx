"use client";

import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { SCENE } from "../layout";

const vertexShader = /* glsl */ `
  uniform vec3 uSunDir;
  varying float vFacing;
  varying float vSun;

  void main() {
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vec3 normalWorld = normalize(mat3(modelMatrix) * normal);
    vFacing = dot(normalWorld, normalize(cameraPosition - worldPosition.xyz));
    vSun = dot(normalWorld, uSunDir);
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

const fragmentShader = /* glsl */ `
  uniform vec3 uColor;
  uniform float uIntensity;
  uniform float uLimb;
  varying float vFacing;
  varying float vSun;

  void main() {
    // 背面渲染：外轮廓处为 0，贴近星球边缘处为 1
    float t = clamp(-vFacing / uLimb, 0.0, 1.0);
    float glow = pow(t, 2.4);
    float sun = 0.3 + 0.7 * smoothstep(-0.45, 0.75, vSun);
    vec3 color = mix(uColor, vec3(0.78, 0.9, 1.0), pow(t, 6.0));
    gl_FragColor = vec4(color, glow * sun * uIntensity);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

interface PlanetAtmosphereProps {
  radius: number;
  /** 由父组件在 useFrame 中更新悬停增强系数 */
  materialRef: React.RefObject<THREE.ShaderMaterial | null>;
}

const ATMOSPHERE_SCALE = 1.14;

/** 星球大气辉光：略大于星球的背面球壳，叠加混合 */
export function PlanetAtmosphere({ radius, materialRef }: PlanetAtmosphereProps) {
  const { geometry, material } = useMemo(() => {
    const geometry = new THREE.SphereGeometry(radius * ATMOSPHERE_SCALE, 64, 48);
    const material = new THREE.ShaderMaterial({
      uniforms: {
        uColor: { value: new THREE.Color("#3f7dff") },
        uSunDir: { value: new THREE.Vector3(...SCENE.sunDirection).normalize() },
        uIntensity: { value: 1 },
        uLimb: { value: Math.sqrt(1 - 1 / (ATMOSPHERE_SCALE * ATMOSPHERE_SCALE)) },
      },
      vertexShader,
      fragmentShader,
      side: THREE.BackSide,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    return { geometry, material };
  }, [radius]);

  useEffect(() => {
    materialRef.current = material;
    return () => {
      materialRef.current = null;
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material, materialRef]);

  return <mesh geometry={geometry} material={material} />;
}
