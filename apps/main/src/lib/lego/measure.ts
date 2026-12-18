import * as THREE from "three";
import { getPieceDims } from "./geometry";
import type { PieceDef } from "./pieces";

/** 模型的近似包围盒（忽略旋转，足够用于取景与缩放） */
export function measurePieces(pieces: PieceDef[]): THREE.Box3 {
  const box = new THREE.Box3();
  const center = new THREE.Vector3();
  const half = new THREE.Vector3();

  for (const piece of pieces) {
    const [w, h, d] = getPieceDims(piece.geometry);
    half.set((w * piece.scale[0]) / 2, (h * piece.scale[1]) / 2, (d * piece.scale[2]) / 2);
    center.set(piece.position[0], piece.position[1], piece.position[2]);
    box.expandByPoint(center.clone().sub(half));
    box.expandByPoint(center.clone().add(half));
  }

  return box;
}

/** 让模型在给定宽高内等比缩放所需的缩放系数与居中偏移 */
export function fitPieces(pieces: PieceDef[], width: number, height: number) {
  const box = measurePieces(pieces);
  const size = box.getSize(new THREE.Vector3());
  const center = box.getCenter(new THREE.Vector3());
  const scale = Math.min(width / Math.max(size.x, 0.001), height / Math.max(size.y, 0.001));
  return { scale, center, size, minY: box.min.y };
}
