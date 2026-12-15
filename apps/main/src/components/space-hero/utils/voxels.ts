import * as THREE from "three";
import { clamp } from "./math";

export interface Voxel {
  x: number;
  y: number;
  z: number;
  color: THREE.Color;
}

/** 花草等非网格对齐的小方块 */
export interface FloraBox {
  x: number;
  y: number;
  z: number;
  sx: number;
  sy: number;
  sz: number;
  color: THREE.Color;
}

const OFFSET = 512;

/** 把体素坐标压成一个整数 key（坐标范围 ±512） */
function voxelKey(x: number, y: number, z: number): number {
  return ((x + OFFSET) << 20) | ((y + OFFSET) << 10) | (z + OFFSET);
}

/**
 * 体素集合：用于程序化搭建岛屿、城堡、悬崖。
 * 所有体素最终合并进同一个 InstancedMesh，一次 draw call。
 */
export class VoxelSet {
  private readonly map = new Map<number, Voxel>();

  set(x: number, y: number, z: number, color: THREE.Color): this {
    this.map.set(voxelKey(x, y, z), { x, y, z, color });
    return this;
  }

  get(x: number, y: number, z: number): Voxel | undefined {
    return this.map.get(voxelKey(x, y, z));
  }

  has(x: number, y: number, z: number): boolean {
    return this.map.has(voxelKey(x, y, z));
  }

  delete(x: number, y: number, z: number): this {
    this.map.delete(voxelKey(x, y, z));
    return this;
  }

  get size(): number {
    return this.map.size;
  }

  /** 剔除六个面都被遮挡的体素，实例数量通常能减少 50%~70% */
  cullHidden(): this {
    const hidden: Voxel[] = [];
    for (const v of this.map.values()) {
      const { x, y, z } = v;
      if (
        this.has(x + 1, y, z) &&
        this.has(x - 1, y, z) &&
        this.has(x, y + 1, z) &&
        this.has(x, y - 1, z) &&
        this.has(x, y, z + 1) &&
        this.has(x, y, z - 1)
      ) {
        hidden.push(v);
      }
    }
    for (const v of hidden) this.map.delete(voxelKey(v.x, v.y, v.z));
    return this;
  }

  toArray(): Voxel[] {
    return Array.from(this.map.values());
  }
}

/** 在基础色上叠加轻微的明度/色相抖动，避免方块颜色过于死板 */
export function shade(hex: number, rng: () => number, jitter = 0.06): THREE.Color {
  const color = new THREE.Color(hex);
  const hsl = { h: 0, s: 0, l: 0 };
  color.getHSL(hsl);
  color.setHSL(
    (hsl.h + (rng() - 0.5) * jitter * 0.5 + 1) % 1,
    clamp(hsl.s + (rng() - 0.5) * jitter, 0, 1),
    clamp(hsl.l + (rng() - 0.5) * jitter * 2, 0.02, 0.98),
  );
  return color;
}
