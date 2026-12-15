import * as THREE from "three";

const projected = new THREE.Vector3();

export interface ScreenPoint {
  x: number;
  y: number;
  visible: boolean;
}

/** 把世界坐标投影到屏幕像素坐标，写入 out 以避免每帧分配对象 */
export function projectToScreen(
  world: THREE.Vector3,
  camera: THREE.Camera,
  width: number,
  height: number,
  out: ScreenPoint,
): void {
  projected.copy(world).project(camera);
  out.x = (projected.x * 0.5 + 0.5) * width;
  out.y = (-projected.y * 0.5 + 0.5) * height;
  out.visible = projected.z > -1 && projected.z < 1;
}
