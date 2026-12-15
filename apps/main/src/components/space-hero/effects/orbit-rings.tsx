"use client";

import { useEffect, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { mulberry32, range } from "../utils/math";

const vertexShader = /* glsl */ `
  attribute float aAngle;
  attribute float aRadius;
  attribute float aSpeed;
  attribute float aSize;
  uniform float uTime;
  uniform float uPixelRatio;
  varying float vAlpha;

  void main() {
    float angle = aAngle + uTime * aSpeed;
    vec3 p = vec3(cos(angle) * aRadius, sin(angle) * aRadius, 0.0);
    vec4 mvPosition = modelViewMatrix * vec4(p, 1.0);
    vAlpha = 0.5 + 0.5 * sin(uTime * 2.6 + aAngle * 9.0);
    gl_PointSize = aSize * uPixelRatio * (90.0 / max(1.0, -mvPosition.z));
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const fragmentShader = /* glsl */ `
  varying float vAlpha;

  void main() {
    float d = length(gl_PointCoord - 0.5);
    float alpha = pow(smoothstep(0.5, 0.0, d), 1.5) * vAlpha;
    if (alpha < 0.01) discard;
    gl_FragColor = vec4(vec3(0.82, 0.9, 1.0), alpha);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

interface OrbitRingsProps {
  radius: number;
  count?: number;
}

/** 环绕中央岛屿的光环与流动星点 */
export function OrbitRings({ radius, count = 90 }: OrbitRingsProps) {
  const { ringGeometryA, ringGeometryB, bandGeometry, ringMaterial, bandMaterial, points } =
    useMemo(() => {
      const rng = mulberry32(4242);
      const ringGeometryA = new THREE.TorusGeometry(radius, 0.035, 6, 180);
      const ringGeometryB = new THREE.TorusGeometry(radius * 1.24, 0.022, 6, 180);
      const bandGeometry = new THREE.TorusGeometry(radius, 0.16, 6, 180);
      const ringMaterial = new THREE.MeshBasicMaterial({
        color: "#a9c9ff",
        transparent: true,
        opacity: 0.6,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      const bandMaterial = new THREE.MeshBasicMaterial({
        color: "#5f8dff",
        transparent: true,
        opacity: 0.1,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });

      const positions = new Float32Array(count * 3);
      const angles = new Float32Array(count);
      const radii = new Float32Array(count);
      const speeds = new Float32Array(count);
      const sizes = new Float32Array(count);
      for (let i = 0; i < count; i++) {
        const inner = i % 2 === 0;
        angles[i] = rng() * Math.PI * 2;
        radii[i] = (inner ? radius : radius * 1.24) * range(rng, 0.985, 1.015);
        speeds[i] = (inner ? 0.12 : -0.08) * range(rng, 0.85, 1.15);
        sizes[i] = range(rng, 1.2, 3.4);
      }
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
      geometry.setAttribute("aAngle", new THREE.BufferAttribute(angles, 1));
      geometry.setAttribute("aRadius", new THREE.BufferAttribute(radii, 1));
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
      return {
        ringGeometryA,
        ringGeometryB,
        bandGeometry,
        ringMaterial,
        bandMaterial,
        points: { geometry, material },
      };
    }, [radius, count]);

  useEffect(() => {
    return () => {
      ringGeometryA.dispose();
      ringGeometryB.dispose();
      bandGeometry.dispose();
      ringMaterial.dispose();
      bandMaterial.dispose();
      points.geometry.dispose();
      points.material.dispose();
    };
  }, [ringGeometryA, ringGeometryB, bandGeometry, ringMaterial, bandMaterial, points]);

  useFrame((state) => {
    points.material.uniforms.uTime.value = state.clock.elapsedTime;
    points.material.uniforms.uPixelRatio.value = state.gl.getPixelRatio();
  });

  return (
    <group rotation={[Math.PI / 2 + 0.3, 0, -0.16]}>
      <mesh geometry={ringGeometryA} material={ringMaterial} />
      <mesh geometry={ringGeometryB} material={ringMaterial} />
      <mesh geometry={bandGeometry} material={bandMaterial} />
      <points geometry={points.geometry} material={points.material} frustumCulled={false} />
    </group>
  );
}
