import * as THREE from "three";
import { mulberry32, pick } from "../utils/math";
import { type VoxelSet, shade } from "../utils/voxels";

/**
 * 方块风格的童话城堡：城墙 + 四角塔楼 + 主楼 + 中央尖塔 + 角楼。
 * 所有体素写入岛屿的同一个 VoxelSet，窗户单独写入发光集合。
 */

const WALL = 0xefe6d6;
const WALL_DARK = 0xd3c7b6;
const TOWER = 0xdbd6f0;
const STONE = 0xb6b0cc;
const ROOF_BLUE = 0x4474e6;
const ROOF_BLUE_DARK = 0x2c4fbd;
const ROOF_PURPLE = 0x8260e6;
const ROOF_PURPLE_DARK = 0x5c40b4;
const FLAG = 0xe8546e;
const DOOR = 0x5c3b28;
const WINDOW = new THREE.Color(0xffd98a);
const GOLD = new THREE.Color(0xffe9a8);

export interface CastleInfo {
  /** 城堡最高点（体素 y） */
  top: number;
  /** 城堡占地半径（体素） */
  radius: number;
}

export function buildCastle(terrain: VoxelSet, windows: VoxelSet, seed: number): CastleInfo {
  const rng = mulberry32(seed);

  const fill = (
    x0: number,
    x1: number,
    y0: number,
    y1: number,
    z0: number,
    z1: number,
    hex: number,
    jitter = 0.05,
  ) => {
    for (let x = x0; x <= x1; x++) {
      for (let y = y0; y <= y1; y++) {
        for (let z = z0; z <= z1; z++) {
          terrain.set(x, y, z, shade(hex, rng, jitter));
        }
      }
    }
  };

  const light = (x: number, y: number, z: number, color: THREE.Color = WINDOW) => {
    terrain.delete(x, y, z);
    windows.set(x, y, z, color);
  };

  /** 在四个立面上各开一扇窗 */
  const windowsOnFaces = (cx: number, cz: number, half: number, y: number) => {
    light(cx, y, cz + half);
    light(cx, y, cz - half);
    light(cx + half, y, cz);
    light(cx - half, y, cz);
  };

  // 地基
  fill(-10, 10, 0, 0, -10, 10, STONE, 0.04);

  // 外墙 + 垛口
  for (let x = -10; x <= 10; x++) {
    for (let z = -10; z <= 10; z++) {
      if (Math.max(Math.abs(x), Math.abs(z)) !== 10) continue;
      fill(x, x, 1, 4, z, z, WALL);
      if ((x + z) % 2 === 0) fill(x, x, 5, 5, z, z, WALL_DARK);
    }
  }

  // 四角塔楼
  for (const cx of [-10, 10]) {
    for (const cz of [-10, 10]) {
      fill(cx - 2, cx + 2, 1, 2, cz - 2, cz + 2, STONE);
      fill(cx - 2, cx + 2, 3, 9, cz - 2, cz + 2, TOWER);
      fill(cx - 3, cx + 3, 10, 10, cz - 3, cz + 3, ROOF_BLUE);
      fill(cx - 2, cx + 2, 11, 11, cz - 2, cz + 2, ROOF_BLUE);
      fill(cx - 1, cx + 1, 12, 12, cz - 1, cz + 1, ROOF_BLUE_DARK);
      fill(cx, cx, 13, 13, cz, cz, ROOF_BLUE_DARK);
      windowsOnFaces(cx, cz, 2, 5);
      windowsOnFaces(cx, cz, 2, 6);
      light(cx, 14, cz, GOLD);
    }
  }

  // 正门（朝向镜头的一侧）+ 门洞内的暖光
  for (let x = -1; x <= 1; x++) {
    for (let y = 1; y <= 4; y++) {
      terrain.delete(x, y, 10);
      windows.set(x, y, 9, WINDOW);
    }
  }
  fill(-2, -2, 1, 5, 10, 10, WALL_DARK);
  fill(2, 2, 1, 5, 10, 10, WALL_DARK);

  // 主楼
  fill(-5, 5, 1, 1, -5, 5, WALL_DARK);
  fill(-5, 5, 2, 6, -5, 5, WALL);
  fill(-5, 5, 7, 7, -5, 5, WALL_DARK);
  for (let x = -5; x <= 5; x++) {
    for (let z = -5; z <= 5; z++) {
      if (Math.max(Math.abs(x), Math.abs(z)) !== 5) continue;
      if ((x + z) % 2 === 0) fill(x, x, 8, 8, z, z, WALL_DARK);
    }
  }
  // 主楼窗户：前后立面各三列，两侧立面各一列
  for (const offset of [-3, 0, 3]) {
    for (const y of [3, 4, 6]) {
      light(offset, y, 5);
      light(offset, y, -5);
    }
  }
  for (const y of [3, 4, 6]) {
    light(5, y, 0);
    light(-5, y, 0);
  }
  // 正门
  terrain.delete(0, 1, 5);
  terrain.delete(0, 2, 5);
  terrain.set(0, 1, 5, shade(DOOR, rng, 0.03));
  terrain.set(0, 2, 5, shade(DOOR, rng, 0.03));

  // 主楼角楼
  for (const cx of [-5, 5]) {
    for (const cz of [-5, 5]) {
      fill(cx - 1, cx + 1, 8, 11, cz - 1, cz + 1, TOWER);
      fill(cx - 1, cx + 1, 12, 12, cz - 1, cz + 1, ROOF_BLUE);
      fill(cx, cx, 13, 13, cz, cz, ROOF_BLUE_DARK);
      windowsOnFaces(cx, cz, 1, 10);
      light(cx, 14, cz, GOLD);
    }
  }

  // 中央尖塔
  fill(-2, 2, 8, 13, -2, 2, TOWER);
  windowsOnFaces(0, 0, 2, 10);
  windowsOnFaces(0, 0, 2, 11);
  windowsOnFaces(0, 0, 2, 13);
  fill(-3, 3, 14, 14, -3, 3, ROOF_PURPLE);
  fill(-2, 2, 15, 15, -2, 2, ROOF_PURPLE);
  fill(-1, 1, 16, 16, -1, 1, ROOF_PURPLE_DARK);
  fill(0, 0, 17, 18, 0, 0, ROOF_PURPLE_DARK);
  light(0, 19, 0, GOLD);
  // 旗帜
  terrain.set(1, 18, 0, shade(FLAG, rng, 0.03));
  terrain.set(2, 18, 0, shade(FLAG, rng, 0.03));
  terrain.set(1, 17, 0, shade(FLAG, rng, 0.03));

  // 城墙上点缀几面小旗
  for (const x of [-6, 6]) {
    terrain.set(x, 6, 10, shade(pick(rng, [ROOF_PURPLE, ROOF_BLUE]), rng, 0.03));
  }

  return { top: 19, radius: 13 };
}
