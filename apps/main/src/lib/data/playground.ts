import { BRICK_COLORS as C } from "@/lib/lego/colors";
import { brickKey } from "@/lib/lego/geometry";
import type { Vec3 } from "@/lib/lego/pieces";

export interface PlaygroundBrick {
  id: string;
  geometry: string;
  color: string;
  position: Vec3;
}

export interface Socket {
  id: string;
  geometry: string;
  position: Vec3;
}

/** 拼装目标：一座小拱门，四块积木即可完成 */
export const SOCKETS: Socket[] = [
  { id: "s1", geometry: brickKey(2, 4, 3), position: [0, 0.6, -3.2] },
  { id: "s2", geometry: brickKey(2, 2, 3), position: [-1, 1.8, -3.2] },
  { id: "s3", geometry: brickKey(2, 2, 3), position: [1, 1.8, -3.2] },
  { id: "s4", geometry: brickKey(2, 4, 3), position: [0, 3.0, -3.2] },
];

export const PLAYGROUND_BRICKS: PlaygroundBrick[] = [
  { id: "b1", geometry: brickKey(2, 4, 3), color: C.white, position: [-5, 0.7, 2.2] },
  { id: "b2", geometry: brickKey(2, 4, 3), color: C.red, position: [4.4, 0.7, 2.6] },
  { id: "b3", geometry: brickKey(2, 2, 3), color: C.white, position: [-2, 0.7, 3.4] },
  { id: "b4", geometry: brickKey(2, 2, 3), color: C.white, position: [1.8, 0.7, 0.6] },
  { id: "b5", geometry: brickKey(1, 4, 3), color: C.blue, position: [-6.4, 0.7, -1.2] },
  { id: "b6", geometry: brickKey(2, 3, 3), color: C.yellow, position: [6.2, 0.7, -1] },
  { id: "b7", geometry: brickKey(1, 2, 3), color: C.white, position: [0, 0.7, 4.4] },
  { id: "b8", geometry: brickKey(1, 1, 3), color: C.green, position: [-3.6, 0.7, 0.4] },
  { id: "b9", geometry: brickKey(2, 2, 3), color: C.yellow, position: [5.2, 0.7, -3.6] },
  { id: "b10", geometry: brickKey(1, 4, 3), color: C.white, position: [-7.4, 0.7, 3.4] },
];

/** 移动端减少积木数量，降低物理计算量 */
export const MOBILE_BRICK_COUNT = 7;

/** 吸附判定半径（水平距离） */
export const SNAP_RADIUS = 1.9;

/** 拖拽时积木悬浮的高度 */
export const DRAG_HEIGHT = 2.6;
