export type Vec3 = [number, number, number];

/** 一块积木（或人偶部件）的静态定义 */
export interface PieceDef {
  id: string;
  /** 几何 key，见 geometry.ts */
  geometry: string;
  color: string;
  position: Vec3;
  rotation: Vec3;
  scale: Vec3;
  group: string;
  /** 拼装顺序，0..1，越小越早拼装 */
  order: number;
}

/**
 * 一块积木的运行时状态。
 * 位置、旋转、缩放由 GSAP 时间线写入；
 * lift / spin / bounce 由交互弹簧逐帧驱动，叠加在基础变换之上。
 */
export interface PieceState {
  x: number;
  y: number;
  z: number;
  rx: number;
  ry: number;
  rz: number;
  sx: number;
  sy: number;
  sz: number;
  lift: number;
  liftTarget: number;
  spin: number;
  spinTarget: number;
  bounce: number;
  bounceVel: number;
}

export function createPieceStates(pieces: PieceDef[]): PieceState[] {
  return pieces.map((piece) => ({
    x: piece.position[0],
    y: piece.position[1],
    z: piece.position[2],
    rx: piece.rotation[0],
    ry: piece.rotation[1],
    rz: piece.rotation[2],
    sx: piece.scale[0],
    sy: piece.scale[1],
    sz: piece.scale[2],
    lift: 0,
    liftTarget: 0,
    spin: 0,
    spinTarget: 0,
    bounce: 0,
    bounceVel: 0,
  }));
}

/** 阻尼弹簧：把 current 拉向 target，返回是否仍在运动 */
export function damp(current: number, target: number, lambda: number, dt: number): number {
  return current + (target - current) * (1 - Math.exp(-lambda * dt));
}

/** 带速度的弹跳弹簧（点击反馈），返回 [位移, 速度] */
export function springStep(
  value: number,
  velocity: number,
  stiffness: number,
  damping: number,
  dt: number,
): [number, number] {
  const force = -stiffness * value - damping * velocity;
  const nextVelocity = velocity + force * dt;
  const nextValue = value + nextVelocity * dt;
  return [nextValue, nextVelocity];
}
