"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { mulberry32, range } from "../utils/math";

const vertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const fragmentShader = /* glsl */ `
  uniform float uOpacity;
  varying vec2 vUv;
  void main() {
    // 头部（uv.x = 1）最亮，向尾部渐隐
    float head = pow(vUv.x, 2.6);
    float across = 1.0 - abs(vUv.y - 0.5) * 2.0;
    float alpha = head * pow(across, 1.5) * uOpacity;
    vec3 color = mix(vec3(0.42, 0.62, 1.0), vec3(1.0), head);
    gl_FragColor = vec4(color, alpha);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

interface Meteor {
  active: boolean;
  t: number;
  duration: number;
  next: number;
  start: THREE.Vector3;
  dir: THREE.Vector3;
  speed: number;
  length: number;
  width: number;
}

const COUNT = 3;
const rng = mulberry32(977);

/** 随机划过夜空的流星：对象池复用，不在运行时创建几何体或材质 */
export function ShootingStars() {
  const refs = useRef<(THREE.Mesh | null)[]>([]);

  const { geometry, materials, meteors, temp } = useMemo(() => {
    const geometry = new THREE.PlaneGeometry(1, 1);
    const materials: THREE.ShaderMaterial[] = [];
    const meteors: Meteor[] = [];
    for (let i = 0; i < COUNT; i++) {
      materials.push(
        new THREE.ShaderMaterial({
          uniforms: { uOpacity: { value: 0 } },
          vertexShader,
          fragmentShader,
          transparent: true,
          depthWrite: false,
          side: THREE.DoubleSide,
          blending: THREE.AdditiveBlending,
        }),
      );
      meteors.push({
        active: false,
        t: 0,
        duration: 1.3,
        next: 2.5 + i * 3.2 + rng() * 3,
        start: new THREE.Vector3(),
        dir: new THREE.Vector3(),
        speed: 60,
        length: 26,
        width: 0.55,
      });
    }
    return {
      geometry,
      materials,
      meteors,
      temp: {
        head: new THREE.Vector3(),
        toCamera: new THREE.Vector3(),
        up: new THREE.Vector3(),
        normal: new THREE.Vector3(),
        basis: new THREE.Matrix4(),
      },
    };
  }, []);

  useEffect(() => {
    return () => {
      geometry.dispose();
      for (const material of materials) material.dispose();
    };
  }, [geometry, materials]);

  useFrame((state, dt) => {
    const time = state.clock.elapsedTime;
    for (let i = 0; i < COUNT; i++) {
      const meteor = meteors[i];
      const mesh = refs.current[i];
      if (!mesh) continue;

      if (!meteor.active) {
        if (time < meteor.next) {
          mesh.visible = false;
          continue;
        }
        // 在镜头上方的夜空随机位置生成
        const side = rng() < 0.5 ? -1 : 1;
        meteor.start.set(range(rng, -110, 70), range(rng, 34, 84), range(rng, -210, -130));
        meteor.dir.set(side * range(rng, 0.75, 1), -range(rng, 0.45, 0.75), 0.12).normalize();
        meteor.speed = range(rng, 52, 74);
        meteor.duration = range(rng, 1.0, 1.6);
        meteor.length = range(rng, 20, 34);
        meteor.width = range(rng, 0.4, 0.7);
        meteor.t = 0;
        meteor.active = true;
      }

      meteor.t += dt;
      const progress = meteor.t / meteor.duration;
      if (progress >= 1) {
        meteor.active = false;
        meteor.next = time + range(rng, 3.5, 9);
        mesh.visible = false;
        continue;
      }

      const { head, toCamera, up, normal, basis } = temp;
      head.copy(meteor.start).addScaledVector(meteor.dir, meteor.speed * meteor.t);
      toCamera.copy(state.camera.position).sub(head).normalize();
      up.crossVectors(meteor.dir, toCamera).normalize();
      normal.crossVectors(meteor.dir, up);
      basis.makeBasis(meteor.dir, up, normal);

      mesh.quaternion.setFromRotationMatrix(basis);
      mesh.position.copy(head).addScaledVector(meteor.dir, -meteor.length / 2);
      mesh.scale.set(meteor.length, meteor.width, 1);
      materials[i].uniforms.uOpacity.value = Math.sin(Math.PI * progress ** 0.6);
      mesh.visible = true;
    }
  });

  return (
    <group>
      {materials.map((material, i) => (
        <mesh
          key={material.uuid}
          ref={(mesh) => {
            refs.current[i] = mesh;
          }}
          geometry={geometry}
          material={material}
          visible={false}
          frustumCulled={false}
        />
      ))}
    </group>
  );
}
