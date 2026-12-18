import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { BEVEL, EDGE_R, PITCH, PLATE_H, SEAM, STUD_H, STUD_R, STUD_SEGMENTS } from "./dimensions";

/**
 * 积木几何注册表。
 * 所有几何体都缓存复用，实例化渲染时只共享 BufferGeometry，不重复创建。
 *
 * key 约定：
 * - `brick:SXxSZxPLATES`  带颗粒的砖/板
 * - `tile:SXxSZxPLATES`   无颗粒的光面板
 * - `round:RxH[xSTUDS]`   圆柱（人偶头、圆砖）
 * - `slope:SXxSZxPLATES`  斜面砖（高边在 -Z）
 * - `dome:R`              半球
 */
export interface PieceGeometry {
  geometry: THREE.BufferGeometry;
  /** 拾取代理与物理碰撞使用的包围盒尺寸 [x, y, z] */
  dims: [number, number, number];
}

const cache = new Map<string, PieceGeometry>();

function roundedRectShape(w: number, d: number, r: number): THREE.Shape {
  const shape = new THREE.Shape();
  const x = -w / 2;
  const y = -d / 2;
  const radius = Math.min(r, w / 2, d / 2);
  shape.moveTo(x + radius, y);
  shape.lineTo(x + w - radius, y);
  shape.quadraticCurveTo(x + w, y, x + w, y + radius);
  shape.lineTo(x + w, y + d - radius);
  shape.quadraticCurveTo(x + w, y + d, x + w - radius, y + d);
  shape.lineTo(x + radius, y + d);
  shape.quadraticCurveTo(x, y + d, x, y + d - radius);
  shape.lineTo(x, y + radius);
  shape.quadraticCurveTo(x, y, x + radius, y);
  return shape;
}

/** 带圆角与上下倒角的砖体，原点位于砖体中心 */
function bodyGeometry(w: number, h: number, d: number): THREE.BufferGeometry {
  const bevel = Math.min(BEVEL, h / 4);
  const shape = roundedRectShape(w - bevel * 2, d - bevel * 2, EDGE_R);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: h - bevel * 2,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 2,
    curveSegments: 4,
    steps: 1,
  });
  // 挤出方向 Z → 向上 Y，并把砖体中心对齐原点
  geo.rotateX(-Math.PI / 2);
  geo.translate(0, -h / 2 + bevel, 0);
  return geo;
}

function studGeometry(): THREE.BufferGeometry {
  const geo = new THREE.CylinderGeometry(STUD_R - 0.008, STUD_R, STUD_H, STUD_SEGMENTS, 1, false);
  return geo.toNonIndexed();
}

function merge(parts: THREE.BufferGeometry[]): THREE.BufferGeometry {
  const merged = mergeGeometries(parts, false);
  if (!merged) throw new Error("Failed to merge brick geometry");
  for (const part of parts) part.dispose();
  merged.computeBoundingSphere();
  merged.computeBoundingBox();
  return merged;
}

function boxPiece(sx: number, sz: number, plates: number, studs: boolean): PieceGeometry {
  const w = sx * PITCH - SEAM;
  const d = sz * PITCH - SEAM;
  const h = plates * PLATE_H;
  const parts: THREE.BufferGeometry[] = [bodyGeometry(w, h, d)];

  if (studs) {
    const base = studGeometry();
    for (let i = 0; i < sx; i++) {
      for (let j = 0; j < sz; j++) {
        const stud = base.clone();
        stud.translate(
          (i - (sx - 1) / 2) * PITCH,
          h / 2 + STUD_H / 2 - 0.004,
          (j - (sz - 1) / 2) * PITCH,
        );
        parts.push(stud);
      }
    }
    base.dispose();
  }

  return { geometry: merge(parts), dims: [w, h, d] };
}

function roundPiece(radius: number, height: number, studs: boolean): PieceGeometry {
  const body = new THREE.CylinderGeometry(radius, radius, height, 28, 1, false).toNonIndexed();
  const parts: THREE.BufferGeometry[] = [body];
  if (studs) {
    const stud = studGeometry();
    stud.translate(0, height / 2 + STUD_H / 2 - 0.004, 0);
    parts.push(stud);
  }
  return { geometry: merge(parts), dims: [radius * 2, height, radius * 2] };
}

function slopePiece(sx: number, sz: number, plates: number): PieceGeometry {
  const w = sx * PITCH - SEAM;
  const d = sz * PITCH - SEAM;
  const h = plates * PLATE_H;
  const lip = Math.min(PLATE_H * 0.5, h * 0.3);

  // 侧面轮廓：-Z 为高边，+Z 为低边（保留一小段直边，和真实斜面砖一致）
  const shape = new THREE.Shape();
  shape.moveTo(-d / 2, -h / 2);
  shape.lineTo(d / 2, -h / 2);
  shape.lineTo(d / 2, -h / 2 + lip);
  shape.lineTo(-d / 2, h / 2);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: w - BEVEL * 2,
    bevelEnabled: true,
    bevelThickness: BEVEL,
    bevelSize: BEVEL,
    bevelSegments: 1,
    curveSegments: 1,
    steps: 1,
  });
  // 轮廓 X → 世界 Z，挤出方向 → 世界 X
  geo.rotateY(-Math.PI / 2);
  geo.translate(w / 2 - BEVEL, 0, 0);

  return { geometry: merge([geo]), dims: [w, h, d] };
}

function domePiece(radius: number): PieceGeometry {
  const geo = new THREE.SphereGeometry(radius, 28, 12, 0, Math.PI * 2, 0, Math.PI / 2);
  geo.translate(0, -radius / 2, 0);
  return { geometry: merge([geo.toNonIndexed()]), dims: [radius * 2, radius, radius * 2] };
}

export function getPieceGeometry(key: string): PieceGeometry {
  const cached = cache.get(key);
  if (cached) return cached;

  const [kind, rest = ""] = key.split(":");
  let piece: PieceGeometry;

  switch (kind) {
    case "brick": {
      const [sx, sz, plates] = rest.split("x").map(Number);
      piece = boxPiece(sx, sz, plates, true);
      break;
    }
    case "tile": {
      const [sx, sz, plates] = rest.split("x").map(Number);
      piece = boxPiece(sx, sz, plates, false);
      break;
    }
    case "round": {
      const [radius, height, studs] = rest.split("x");
      piece = roundPiece(Number(radius), Number(height), studs === "stud");
      break;
    }
    case "slope": {
      const [sx, sz, plates] = rest.split("x").map(Number);
      piece = slopePiece(sx, sz, plates);
      break;
    }
    case "dome": {
      piece = domePiece(Number(rest));
      break;
    }
    default:
      throw new Error(`Unknown piece geometry: ${key}`);
  }

  cache.set(key, piece);
  return piece;
}

/* ---------- key 构造助手 ---------- */

export const brickKey = (sx: number, sz: number, plates = 3) => `brick:${sx}x${sz}x${plates}`;
export const tileKey = (sx: number, sz: number, plates = 1) => `tile:${sx}x${sz}x${plates}`;
export const roundKey = (radius: number, height: number, stud = false) =>
  `round:${radius}x${height}${stud ? "xstud" : ""}`;
export const slopeKey = (sx: number, sz: number, plates = 3) => `slope:${sx}x${sz}x${plates}`;
export const domeKey = (radius: number) => `dome:${radius}`;

/**
 * 只解析 key 得到包围盒尺寸，不构建几何体。
 * 供 DOM 降级（等距 SVG）与物理碰撞体使用。
 */
export function getPieceDims(key: string): [number, number, number] {
  const [kind, rest = ""] = key.split(":");
  switch (kind) {
    case "brick":
    case "tile": {
      const [sx, sz, plates] = rest.split("x").map(Number);
      return [sx * PITCH - SEAM, plates * PLATE_H, sz * PITCH - SEAM];
    }
    case "round": {
      const [radius, height] = rest.split("x").map(Number);
      return [radius * 2, height, radius * 2];
    }
    case "slope": {
      const [sx, sz, plates] = rest.split("x").map(Number);
      return [sx * PITCH - SEAM, plates * PLATE_H, sz * PITCH - SEAM];
    }
    case "dome": {
      const radius = Number(rest);
      return [radius * 2, radius, radius * 2];
    }
    default:
      throw new Error(`Unknown piece geometry: ${key}`);
  }
}
