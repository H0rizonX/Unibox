import * as THREE from "three";
import { clamp, mulberry32, pick, range } from "../utils/math";
import { fbm2 } from "../utils/noise";
import { type FloraBox, VoxelSet, type Voxel, shade } from "../utils/voxels";

/** 前景悬崖使用更大的方块，强化近景的体量感 */
export const CLIFF_VOXEL = 0.7;

const GRASS = [0x6ccf5f, 0x58bb52, 0x7fdc6c, 0x4aa648] as const;
const DIRT = [0x8c5c3e, 0x7b5036, 0x99684b] as const;
const STONE = [0x7d7f98, 0x6c6e88, 0x8a8ca6] as const;
const LEAVES = [0x3f9d55, 0x4fb562, 0x2f8048, 0x62c25c] as const;
const BLOSSOM = [0xf2a7d4, 0xe58fd0] as const;
const FLOWER = [0xffffff, 0xffe27a, 0xff9ec4, 0xa9d4ff] as const;

export interface CliffModel {
  terrain: Voxel[];
  windows: Voxel[];
  flora: FloraBox[];
  /** 灯笼落脚点（局部世界坐标） */
  lantern: [number, number, number];
}

const columnKey = (x: number, z: number) => (x + 512) * 1024 + (z + 512);

/**
 * 右下角的前景悬崖：宇航员站在它的边缘。
 * 地形向右、向后抬升，右侧边缘有亮着灯的小屋，右上角有树冠。
 */
export function buildCliff(): CliffModel {
  const rng = mulberry32(555);
  const terrain = new VoxelSet();
  const windows = new VoxelSet();
  const flora: FloraBox[] = [];
  const heights = new Map<number, number>();

  const X0 = -8;
  const X1 = 28;
  const Z0 = -14;
  const Z1 = 16;

  for (let x = X0; x <= X1; x++) {
    for (let z = Z0; z <= Z1; z++) {
      // 悬崖边缘：朝星球一侧的边界
      const edgeX = 2.4 + (fbm2(z * 0.3, 3.3, 9) - 0.5) * 3.2 + Math.max(0, z - 9) * 0.7;
      if (x < edgeX) continue;

      const rise = Math.max(0, (x - 9) * 0.2);
      const back = Math.max(0, (6 - z) * 0.1);
      let h = Math.floor(rise + back + (fbm2(x * 0.25, z * 0.25, 5) - 0.5) * 2.0);
      h = clamp(h, 0, 3);
      // 宇航员脚下保持平整
      if (Math.hypot(x - 4.4, z - 7.4) < 2.8) h = 0;
      heights.set(columnKey(x, z), h);

      for (let y = h; y >= -10; y--) {
        const fromTop = h - y;
        let hex: number;
        if (fromTop === 0) hex = pick(rng, GRASS);
        else if (fromTop <= 2) hex = pick(rng, DIRT);
        else hex = pick(rng, STONE);
        terrain.set(x, y, z, shade(hex, rng, 0.05));
      }
    }
  }

  const topAt = (x: number, z: number) => heights.get(columnKey(x, z));

  // 小屋（画面右缘，窗户亮着暖光）
  const hx = 13;
  const hz = 1;
  const base = topAt(hx, hz) ?? 1;
  const WALL = 0xefe6d6;
  const WALL_DARK = 0x8a6a4f;
  const ROOF = 0x3f3a8f;
  for (let dx = -2; dx <= 2; dx++) {
    for (let dz = -2; dz <= 2; dz++) {
      const x = hx + dx;
      const z = hz + dz;
      const ground = topAt(x, z) ?? base;
      // 用石头把地基垫平
      for (let y = Math.min(ground, base); y <= base; y++) {
        terrain.set(x, y, z, shade(pick(rng, STONE), rng, 0.05));
      }
      const wall = Math.max(Math.abs(dx), Math.abs(dz)) === 2;
      const corner = Math.abs(dx) === 2 && Math.abs(dz) === 2;
      if (wall) {
        for (let y = base + 1; y <= base + 3; y++) {
          terrain.set(x, y, z, shade(corner ? WALL_DARK : WALL, rng, 0.05));
        }
      }
    }
  }
  for (let layer = 0; layer < 3; layer++) {
    const r = 3 - layer;
    for (let dx = -r; dx <= r; dx++) {
      for (let dz = -r; dz <= r; dz++) {
        terrain.set(hx + dx, base + 4 + layer, hz + dz, shade(ROOF, rng, 0.06));
      }
    }
  }
  const windowColor = new THREE.Color(0xffd98a);
  for (const offset of [-1, 1]) {
    terrain.delete(hx - 2, base + 2, hz + offset);
    windows.set(hx - 2, base + 2, hz + offset, windowColor);
    terrain.delete(hx + offset, base + 2, hz + 2);
    windows.set(hx + offset, base + 2, hz + 2, windowColor);
  }
  terrain.delete(hx - 2, base + 1, hz);
  terrain.set(hx - 2, base + 1, hz, shade(0x5c3b28, rng, 0.03));
  terrain.set(hx + 1, base + 5, hz - 1, shade(0x7d7f98, rng, 0.05));
  terrain.set(hx + 1, base + 6, hz - 1, shade(0x7d7f98, rng, 0.05));

  // 右上角的大树
  const tx = 17;
  const tz = -6;
  const treeBase = topAt(tx, tz) ?? 3;
  for (let i = 1; i <= 4; i++) {
    terrain.set(tx, treeBase + i, tz, shade(0x6f4b2f, rng, 0.05));
  }
  const canopyY = treeBase + 7;
  const canopyRadius = 3.6;
  for (let dx = -4; dx <= 4; dx++) {
    for (let dy = -3; dy <= 3; dy++) {
      for (let dz = -4; dz <= 4; dz++) {
        const distance = dx * dx + dz * dz + dy * dy * 1.4;
        if (distance > canopyRadius * canopyRadius) continue;
        if (distance > (canopyRadius - 0.9) * (canopyRadius - 0.9) && rng() < 0.3) continue;
        const hex = rng() < 0.18 ? pick(rng, BLOSSOM) : pick(rng, LEAVES);
        terrain.set(tx + dx, canopyY + dy, tz + dz, shade(hex, rng, 0.07));
      }
    }
  }

  // 石头
  for (let i = 0; i < 6; i++) {
    const x = Math.round(range(rng, 3, 16));
    const z = Math.round(range(rng, -6, 12));
    const top = topAt(x, z);
    if (top === undefined) continue;
    if (Math.hypot(x - 4.4, z - 7.4) < 3) continue;
    if (Math.abs(x - hx) <= 4 && Math.abs(z - hz) <= 4) continue;
    const hex = pick(rng, STONE);
    terrain.set(x, top + 1, z, shade(hex, rng, 0.05));
    if (rng() < 0.5) terrain.set(x + 1, top + 1, z, shade(hex, rng, 0.05));
    if (rng() < 0.3) terrain.set(x, top + 2, z, shade(hex, rng, 0.05));
  }

  // 花草：宇航员附近更密
  for (let i = 0; i < 190; i++) {
    const near = i < 70;
    const x = near ? range(rng, 2.5, 9) : range(rng, 2, 20);
    const z = near ? range(rng, 3, 12) : range(rng, -8, 13);
    const top = topAt(Math.round(x), Math.round(z));
    if (top === undefined) continue;
    if (Math.abs(Math.round(x) - hx) <= 3 && Math.abs(Math.round(z) - hz) <= 3) continue;
    if (rng() < 0.62) {
      const height = range(rng, 0.3, 0.62);
      flora.push({
        x,
        y: top + 0.5 + height / 2,
        z,
        sx: 0.14,
        sy: height,
        sz: 0.14,
        color: shade(pick(rng, GRASS), rng, 0.08),
      });
    } else {
      flora.push({
        x,
        y: top + 0.5 + 0.18,
        z,
        sx: 0.1,
        sy: 0.36,
        sz: 0.1,
        color: shade(0x3f9d55, rng, 0.06),
      });
      flora.push({
        x,
        y: top + 0.5 + 0.44,
        z,
        sx: 0.3,
        sy: 0.2,
        sz: 0.3,
        color: shade(pick(rng, FLOWER), rng, 0.04),
      });
    }
  }

  terrain.cullHidden();

  const lanternX = 7;
  const lanternZ = 7;
  const lanternTop = topAt(lanternX, lanternZ) ?? 0;

  return {
    terrain: terrain.toArray(),
    windows: windows.toArray(),
    flora,
    lantern: [lanternX * CLIFF_VOXEL, (lanternTop + 0.5) * CLIFF_VOXEL, lanternZ * CLIFF_VOXEL],
  };
}
