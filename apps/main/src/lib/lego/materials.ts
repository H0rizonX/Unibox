import * as THREE from "three";

/**
 * 积木材质：ABS 塑料质感（低粗糙度 + 清漆层），全场景共用一个材质实例。
 * 颜色通过 InstancedMesh 的 instanceColor 注入，避免为每种颜色创建材质。
 */
let plastic: THREE.MeshPhysicalMaterial | null = null;
let glossy: THREE.MeshPhysicalMaterial | null = null;

export function getBrickMaterial(): THREE.MeshPhysicalMaterial {
  if (!plastic) {
    plastic = new THREE.MeshPhysicalMaterial({
      color: "#ffffff",
      roughness: 0.36,
      metalness: 0,
      clearcoat: 0.5,
      clearcoatRoughness: 0.22,
      envMapIntensity: 0.85,
    });
  }
  return plastic;
}

/** 屏幕、镜片等高光表面 */
export function getGlossMaterial(): THREE.MeshPhysicalMaterial {
  if (!glossy) {
    glossy = new THREE.MeshPhysicalMaterial({
      color: "#ffffff",
      roughness: 0.12,
      metalness: 0,
      clearcoat: 1,
      clearcoatRoughness: 0.06,
      envMapIntensity: 1.1,
    });
  }
  return glossy;
}
