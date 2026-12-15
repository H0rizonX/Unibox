import * as THREE from "three";
import { mulberry32, pick, range } from "../utils/math";
import { fbm2 } from "../utils/noise";
import { type FloraBox, VoxelSet, type Voxel, shade } from "../utils/voxels";
import { buildCastle } from "./castle-builder";

const GRASS = [0x62c25c, 0x52b054, 0x74d066, 0x4aa34e] as const;
const GRASS_EDGE = [0x3f9249, 0x388a44] as const;
const DIRT = [0x8c5c3e, 0x7b5036, 0x99684b] as const;
const STONE = [0x8f91a8, 0x7d7f98, 0x9c9eb8] as const;
const STONE_DEEP = [0x666882, 0x5a5c76] as const;
const TRUNK = 0x6f4b2f;
const LEAVES = [0x3f9d55, 0x4fb562, 0x2f8048] as const;
const BLOSSOM = [0xf2a7d4, 0xe58fd0, 0xc79cf5] as const;
const PINE = [0x2c7a5a, 0x256b52, 0x358a66] as const;
const FLOWER = [0xffffff, 0xffe27a, 0xff9ec4, 0xa9d4ff, 0xd6b0ff] as const;
const WATER = 0x58b6ff;
const LANTERN_POST = 0x4b3a33;

export interface IslandBlueprint {
  /** 岛屿半径（体素） */
  radius: number;
  /** 底部最大下垂深度（体素） */
  depth: number;
  /** 地形起伏高度（体素） */
  bump: number;
  seed: number;
  trees: number;
  rocks: number;
  flowers: number;
  /** 中心保持平坦的半径（城堡地基） */
  flatten?: number;
  castle?: boolean;
  house?: boolean;
  lantern?: boolean;
  /** 瀑布：angle 为绕岛中心的方位角，length 为落差（体素） */
  waterfall?: { angle: number; length: number };
}

export interface WaterfallSpec {
  x: number;
  y: number;
  z: number;
  height: number;
  nx: number;
  nz: number;
}

export interface IslandModel {
  terrain: Voxel[];
  windows: Voxel[];
  flora: FloraBox[];
  waterfall: WaterfallSpec | null;
  radius: number;
  top: number;
  bottom: number;
  /** 地表高度（不含树木与建筑） */
  surfaceTop: number;
  /** 建筑顶部（没有建筑时等于 surfaceTop） */
  structureTop: number;
  /** 建筑占地半径（没有建筑时为 0） */
  structureRadius: number;
}

const columnKey = (x: number, z: number) => (x + 512) * 1024 + (z + 512);

function addTree(set: VoxelSet, x: number, y: number, z: number, rng: () => number): void {
  const blossom = rng() < 0.28;
  const pine = !blossom && rng() < 0.3;
  const trunkHeight = 2 + Math.floor(rng() * 2);
  for (let i = 0; i < trunkHeight; i++) {
    set.set(x, y + i, z, shade(TRUNK, rng, 0.05));
  }

  if (pine) {
    const height = 4 + Math.floor(rng() * 2);
    for (let layer = 0; layer < height; layer++) {
      const r = Math.max(0, Math.round(2.3 - layer * 0.6));
      for (let dx = -r; dx <= r; dx++) {
        for (let dz = -r; dz <= r; dz++) {
          if (dx * dx + dz * dz > r * r + 0.5) continue;
          set.set(x + dx, y + trunkHeight + layer, z + dz, shade(pick(rng, PINE), rng, 0.07));
        }
      }
    }
    set.set(x, y + trunkHeight + height, z, shade(pick(rng, PINE), rng, 0.07));
    return;
  }

  const palette = blossom ? BLOSSOM : LEAVES;
  const radius = 1.7 + rng() * 0.8;
  const centerY = y + trunkHeight + Math.round(radius) - 1;
  const limit = Math.ceil(radius);
  for (let dx = -limit; dx <= limit; dx++) {
    for (let dy = -limit; dy <= limit; dy++) {
      for (let dz = -limit; dz <= limit; dz++) {
        const distance = dx * dx + dz * dz + dy * dy * 1.5;
        if (distance > radius * radius) continue;
        // 树冠边缘随机缺失一些方块，轮廓更自然
        if (distance > (radius - 0.7) * (radius - 0.7) && rng() < 0.35) continue;
        if (set.has(x + dx, centerY + dy, z + dz)) continue;
        set.set(x + dx, centerY + dy, z + dz, shade(pick(rng, palette), rng, 0.07));
      }
    }
  }
}

function addHouse(
  terrain: VoxelSet,
  windows: VoxelSet,
  cx: number,
  baseY: number,
  cz: number,
  rng: () => number,
): void {
  const roof = pick(rng, [0x4474e6, 0x8260e6, 0xd9584f]);
  for (let dx = -2; dx <= 2; dx++) {
    for (let dz = -2; dz <= 2; dz++) {
      const wall = Math.max(Math.abs(dx), Math.abs(dz)) === 2;
      for (let y = 1; y <= 3; y++) {
        if (!wall) continue;
        terrain.set(cx + dx, baseY + y, cz + dz, shade(0xefe6d6, rng, 0.05));
      }
    }
  }
  for (let layer = 0; layer < 4; layer++) {
    const r = 3 - layer;
    for (let dx = -r; dx <= r; dx++) {
      for (let dz = -r; dz <= r; dz++) {
        terrain.set(cx + dx, baseY + 4 + layer, cz + dz, shade(roof, rng, 0.06));
      }
    }
  }
  const windowColor = new THREE.Color(0xffd98a);
  for (const [dx, dz] of [
    [-1, 2],
    [1, 2],
    [2, 0],
    [-2, 0],
    [0, -2],
  ]) {
    terrain.delete(cx + dx, baseY + 2, cz + dz);
    windows.set(cx + dx, baseY + 2, cz + dz, windowColor);
  }
  terrain.delete(cx, baseY + 1, cz + 2);
  terrain.set(cx, baseY + 1, cz + 2, shade(0x5c3b28, rng, 0.03));
  terrain.set(cx + 1, baseY + 6, cz - 1, shade(0x8f91a8, rng, 0.05));
  terrain.set(cx + 1, baseY + 7, cz - 1, shade(0x8f91a8, rng, 0.05));
}

/** 程序化生成一座悬浮岛屿：草/土/石分层、倒锥形不规则底部、树木花草与建筑 */
export function buildIsland(blueprint: IslandBlueprint): IslandModel {
  const rng = mulberry32(blueprint.seed);
  const terrain = new VoxelSet();
  const windows = new VoxelSet();
  const flora: FloraBox[] = [];
  const R = blueprint.radius;
  const flatten = blueprint.flatten ?? 0;
  const heights = new Map<number, number>();
  let surfaceTop = 0;

  for (let x = -R; x <= R; x++) {
    for (let z = -R; z <= R; z++) {
      const d = Math.hypot(x, z) / R;
      if (d > 1) continue;
      const edge = 1 - d + (fbm2(x * 0.17, z * 0.17, blueprint.seed) - 0.5) * 0.85;
      if (edge <= 0.04) continue;

      let top = Math.round(
        edge * blueprint.bump * 2.4 +
          (fbm2(x * 0.31 + 40, z * 0.31, blueprint.seed + 7) - 0.5) * blueprint.bump * 1.2,
      );
      top = Math.max(0, top);
      if (Math.hypot(x, z) <= flatten) top = 0;
      heights.set(columnKey(x, z), top);
      if (top > surfaceTop) surfaceTop = top;

      let depth = Math.max(
        1,
        Math.round(
          edge ** 1.2 *
            blueprint.depth *
            (0.5 + fbm2(x * 0.23 + 9, z * 0.23 + 3, blueprint.seed + 13)),
        ),
      );
      // 少量钟乳石状的垂坠体素
      if (edge > 0.35 && rng() < 0.07) depth += 1 + Math.floor(rng() * 3);

      for (let y = top; y >= top - depth; y--) {
        const fromTop = top - y;
        let hex: number;
        if (fromTop === 0) {
          hex = edge < 0.22 ? pick(rng, GRASS_EDGE) : pick(rng, GRASS);
        } else if (fromTop <= 2 + (rng() < 0.3 ? 1 : 0)) {
          hex = pick(rng, DIRT);
        } else {
          hex = fromTop > blueprint.depth * 0.6 ? pick(rng, STONE_DEEP) : pick(rng, STONE);
        }
        terrain.set(x, y, z, shade(hex, rng, 0.05));
      }
    }
  }

  const topAt = (x: number, z: number) => heights.get(columnKey(x, z));
  const taken = new Set<number>();

  // 建筑
  let structureTop = 0;
  let structureRadius = 0;
  if (blueprint.castle) {
    const castle = buildCastle(terrain, windows, blueprint.seed + 101);
    structureTop = castle.top;
    structureRadius = castle.radius;
  } else if (blueprint.house) {
    const hx = Math.round(range(rng, -R * 0.3, R * 0.3));
    const hz = Math.round(range(rng, -R * 0.3, R * 0.3));
    const base = topAt(hx, hz) ?? 0;
    addHouse(terrain, windows, hx, base, hz, rng);
    for (let dx = -4; dx <= 4; dx++) {
      for (let dz = -4; dz <= 4; dz++) taken.add(columnKey(hx + dx, hz + dz));
    }
    structureTop = base + 7;
    structureRadius = 4;
  }

  // 瀑布：沿指定方位找到岛屿边缘
  let waterfall: WaterfallSpec | null = null;
  if (blueprint.waterfall) {
    const { angle, length } = blueprint.waterfall;
    const dirX = Math.cos(angle);
    const dirZ = Math.sin(angle);
    let ex = 0;
    let ez = 0;
    for (let r = 0; r <= R + 2; r += 0.5) {
      const x = Math.round(dirX * r);
      const z = Math.round(dirZ * r);
      if (topAt(x, z) !== undefined) {
        ex = x;
        ez = z;
      }
    }
    const top = topAt(ex, ez) ?? 0;
    waterfall = {
      x: ex + dirX * 0.9,
      y: top - 0.2,
      z: ez + dirZ * 0.9,
      height: length,
      nx: dirX,
      nz: dirZ,
    };
    // 源头的小水池
    for (let step = 0; step < 3; step++) {
      const x = Math.round(ex - dirX * step);
      const z = Math.round(ez - dirZ * step);
      const y = topAt(x, z);
      if (y === undefined) continue;
      terrain.set(x, y, z, shade(WATER, rng, 0.04));
      taken.add(columnKey(x, z));
    }
  }

  // 树
  for (let i = 0; i < blueprint.trees; i++) {
    for (let attempt = 0; attempt < 14; attempt++) {
      const x = Math.round(range(rng, -R, R));
      const z = Math.round(range(rng, -R, R));
      const top = topAt(x, z);
      if (top === undefined) continue;
      if (Math.hypot(x, z) < flatten + 3) continue;
      const key = columnKey(x, z);
      if (taken.has(key)) continue;
      taken.add(key);
      taken.add(columnKey(x + 1, z));
      taken.add(columnKey(x - 1, z));
      taken.add(columnKey(x, z + 1));
      taken.add(columnKey(x, z - 1));
      addTree(terrain, x, top + 1, z, rng);
      break;
    }
  }

  // 石头
  for (let i = 0; i < blueprint.rocks; i++) {
    for (let attempt = 0; attempt < 10; attempt++) {
      const x = Math.round(range(rng, -R, R));
      const z = Math.round(range(rng, -R, R));
      const top = topAt(x, z);
      if (top === undefined || taken.has(columnKey(x, z))) continue;
      if (Math.hypot(x, z) < flatten + 1) continue;
      taken.add(columnKey(x, z));
      const hex = pick(rng, STONE);
      terrain.set(x, top + 1, z, shade(hex, rng, 0.05));
      if (rng() < 0.6) terrain.set(x + 1, top + 1, z, shade(hex, rng, 0.05));
      if (rng() < 0.4) terrain.set(x, top + 1, z + 1, shade(hex, rng, 0.05));
      if (rng() < 0.3) terrain.set(x, top + 2, z, shade(hex, rng, 0.05));
      break;
    }
  }

  // 灯笼
  if (blueprint.lantern) {
    for (let attempt = 0; attempt < 12; attempt++) {
      const x = Math.round(range(rng, -R * 0.5, R * 0.5));
      const z = Math.round(range(rng, -R * 0.5, R * 0.5));
      const top = topAt(x, z);
      if (top === undefined || taken.has(columnKey(x, z))) continue;
      taken.add(columnKey(x, z));
      terrain.set(x, top + 1, z, shade(LANTERN_POST, rng, 0.03));
      terrain.set(x, top + 2, z, shade(LANTERN_POST, rng, 0.03));
      windows.set(x, top + 3, z, new THREE.Color(0xffd98a));
      break;
    }
  }

  // 花草
  for (let i = 0; i < blueprint.flowers; i++) {
    const x = range(rng, -R, R);
    const z = range(rng, -R, R);
    const top = topAt(Math.round(x), Math.round(z));
    if (top === undefined) continue;
    if (Math.hypot(x, z) < flatten - 1) continue;
    if (rng() < 0.6) {
      const height = range(rng, 0.28, 0.6);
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
        sx: 0.28,
        sy: 0.2,
        sz: 0.28,
        color: shade(pick(rng, FLOWER), rng, 0.04),
      });
    }
  }

  terrain.cullHidden();
  const voxels = terrain.toArray();
  const windowVoxels = windows.toArray();

  let top = -Infinity;
  let bottom = Infinity;
  for (const v of voxels) {
    if (v.y > top) top = v.y;
    if (v.y < bottom) bottom = v.y;
  }
  for (const v of windowVoxels) {
    if (v.y > top) top = v.y;
  }
  if (!Number.isFinite(top)) {
    top = 0;
    bottom = -1;
  }

  return {
    terrain: voxels,
    windows: windowVoxels,
    flora,
    waterfall,
    radius: R,
    top,
    bottom,
    surfaceTop,
    structureTop: Math.max(structureTop, surfaceTop),
    structureRadius,
  };
}
