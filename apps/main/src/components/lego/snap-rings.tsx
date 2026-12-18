"use client";

import { forwardRef, useImperativeHandle, useMemo, useRef } from "react";
import * as THREE from "three";
import { gsap } from "@/lib/gsap";

export interface SnapRingsHandle {
  /** 在指定位置触发一次“吸附”扩散环 */
  emit: (x: number, y: number, z: number) => void;
}

const POOL = 10;

/**
 * 吸附反馈：积木落位时在底部扩散一圈细环。
 * 使用固定对象池循环复用，不在动画过程中创建/销毁 Mesh。
 */
export const SnapRings = forwardRef<SnapRingsHandle>(function SnapRings(_, ref) {
  const meshes = useRef<Array<THREE.Mesh | null>>([]);
  const cursor = useRef(0);
  const rings = useMemo(
    () =>
      Array.from({ length: POOL }, (_, index) => ({
        id: `ring-${index}`,
        material: new THREE.MeshBasicMaterial({
          color: "#111111",
          transparent: true,
          opacity: 0,
          depthWrite: false,
        }),
      })),
    [],
  );
  const materials = useMemo(() => rings.map((ring) => ring.material), [rings]);
  const geometry = useMemo(() => new THREE.RingGeometry(0.82, 1, 48), []);

  useImperativeHandle(ref, () => ({
    emit(x, y, z) {
      const index = cursor.current++ % POOL;
      const mesh = meshes.current[index];
      const material = materials[index];
      if (!mesh) return;
      mesh.position.set(x, y + 0.02, z);
      gsap.killTweensOf(mesh.scale);
      gsap.killTweensOf(material);
      mesh.scale.setScalar(0.35);
      material.opacity = 0.3;
      gsap.to(mesh.scale, { x: 1.5, y: 1.5, z: 1.5, duration: 0.7, ease: "power2.out" });
      gsap.to(material, { opacity: 0, duration: 0.7, ease: "power2.out" });
    },
  }));

  return (
    <>
      {rings.map((ring, index) => (
        <mesh
          geometry={geometry}
          key={ring.id}
          material={ring.material}
          ref={(node) => {
            meshes.current[index] = node;
          }}
          rotation-x={-Math.PI / 2}
        />
      ))}
    </>
  );
});
