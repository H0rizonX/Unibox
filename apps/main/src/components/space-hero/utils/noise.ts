/**
 * 轻量级 value noise —— 用于程序化生成地形、星球贴图与星云。
 * 纯函数、无依赖，保证同一种子得到同一结果。
 *
 * 噪声值来自一张预生成的 64³ 随机晶格表（查表比逐点哈希快数倍），
 * 不同 seed 通过坐标偏移访问表的不同区域。
 */

const LATTICE = 64;
const MASK = LATTICE - 1;
const TABLE = new Float32Array(LATTICE * LATTICE * LATTICE);

(() => {
  let s = 0x2f6e2b1;
  for (let i = 0; i < TABLE.length; i++) {
    s = (Math.imul(s, 1664525) + 1013904223) | 0;
    TABLE[i] = (s >>> 8) / 16777216;
  }
})();

/** 三维 value noise，返回 [0, 1] */
export function valueNoise3(x: number, y: number, z: number, seed = 0): number {
  const sx = x + seed * 19.19;
  const sy = y + seed * 7.31;
  const sz = z + seed * 3.77;
  const xi = Math.floor(sx);
  const yi = Math.floor(sy);
  const zi = Math.floor(sz);
  const xf = sx - xi;
  const yf = sy - yi;
  const zf = sz - zi;
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);
  const w = zf * zf * (3 - 2 * zf);

  const x0 = xi & MASK;
  const x1 = (xi + 1) & MASK;
  const y0 = (yi & MASK) << 6;
  const y1 = ((yi + 1) & MASK) << 6;
  const z0 = (zi & MASK) << 12;
  const z1 = ((zi + 1) & MASK) << 12;

  const a = TABLE[x0 + y0 + z0];
  const b = TABLE[x1 + y0 + z0];
  const c = TABLE[x0 + y1 + z0];
  const d = TABLE[x1 + y1 + z0];
  const e = TABLE[x0 + y0 + z1];
  const f = TABLE[x1 + y0 + z1];
  const g = TABLE[x0 + y1 + z1];
  const h = TABLE[x1 + y1 + z1];

  const x00 = a + (b - a) * u;
  const x10 = c + (d - c) * u;
  const x01 = e + (f - e) * u;
  const x11 = g + (h - g) * u;
  const y0v = x00 + (x10 - x00) * v;
  const y1v = x01 + (x11 - x01) * v;

  return y0v + (y1v - y0v) * w;
}

/** 分形布朗运动，返回约 [0, 1] */
export function fbm3(x: number, y: number, z: number, octaves = 4, seed = 0): number {
  let amp = 0.5;
  let freq = 1;
  let sum = 0;
  let norm = 0;
  for (let i = 0; i < octaves; i++) {
    sum += amp * valueNoise3(x * freq, y * freq, z * freq, seed + i * 17);
    norm += amp;
    amp *= 0.5;
    freq *= 2.03;
  }
  return sum / norm;
}

export function fbm2(x: number, y: number, seed = 0, octaves = 3): number {
  return fbm3(x, y, 0.5, octaves, seed);
}
