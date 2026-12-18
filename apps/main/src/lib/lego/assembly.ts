import type { PieceDef, PieceState } from "./pieces";

/* ---------- 缓动 ---------- */

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const easeOutCubic = (t: number) => 1 - (1 - t) ** 3;
const easeInCubic = (t: number) => t ** 3;
const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

function mulberry32(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** 归一化时间：此刻落位 */
export const LANDING = 0.92;
/** 归一化时间：回弹结束 */
export const SETTLE_END = 1.18;

export interface Scatter {
  x: number;
  y: number;
  z: number;
  rx: number;
  ry: number;
  rz: number;
  arcX: number;
  arcZ: number;
  arc: number;
  hover: number;
}

/** 每块积木的独立起点：散落在空中，并带一条弧线轨迹 */
export function scatterPieces(pieces: PieceDef[], seed = 11): Scatter[] {
  const random = mulberry32(seed);
  return pieces.map((piece) => {
    const angle = random() * Math.PI * 2;
    const radius = 8 + random() * 9;
    return {
      x: piece.position[0] + Math.cos(angle) * radius,
      y: piece.position[1] + 8 + random() * 9,
      z: piece.position[2] + Math.sin(angle) * radius * 0.7 - 2,
      rx: (random() - 0.5) * Math.PI * 2.4,
      ry: (random() - 0.5) * Math.PI * 2.4,
      rz: (random() - 0.5) * Math.PI * 2.4,
      arcX: Math.cos(angle + 1.2),
      arcZ: Math.sin(angle + 1.2),
      arc: 1.2 + random() * 1.8,
      hover: 0.9 + random() * 0.9,
    };
  });
}

/**
 * 按归一化时间 t 计算一块积木的位姿。
 * 独立轨迹：弧线接近 → 旋转对齐 → 垂直落下 → 挤压回弹。
 * 漂浮件（group === "float"）只做缓出飞行，不吸附。
 */
export function applyPiece(piece: PieceDef, state: PieceState, from: Scatter, t: number) {
  const [tx, ty, tz] = piece.position;
  const [trx, try_, trz] = piece.rotation;
  state.sx = piece.scale[0];
  state.sz = piece.scale[2];

  if (piece.group === "float") {
    const e = easeOutCubic(clamp01(t));
    state.x = lerp(from.x, tx, e);
    state.y = lerp(from.y, ty, e);
    state.z = lerp(from.z, tz, e);
    state.rx = lerp(from.rx, trx, e);
    state.ry = lerp(from.ry, try_, e);
    state.rz = lerp(from.rz, trz, e);
    state.sy = piece.scale[1];
    return;
  }

  const travel = clamp01(t / 0.72);
  const e = easeOutCubic(travel);
  const arc = Math.sin(travel * Math.PI) * from.arc;
  state.x = lerp(from.x, tx, e) + arc * from.arcX;
  state.z = lerp(from.z, tz, e) + arc * from.arcZ;

  const hoverY = ty + from.hover;
  state.y =
    t <= 0.72
      ? lerp(from.y, hoverY, easeOutCubic(travel))
      : lerp(hoverY, ty, easeInCubic(clamp01((t - 0.72) / (LANDING - 0.72))));

  const rotT = easeInOutCubic(clamp01(t / 0.8));
  state.rx = lerp(from.rx, trx, rotT);
  state.ry = lerp(from.ry, try_, rotT);
  state.rz = lerp(from.rz, trz, rotT);

  const settle = clamp01((t - LANDING) / (SETTLE_END - LANDING));
  const squash = t > LANDING ? Math.exp(-5 * settle) * Math.cos(settle * Math.PI * 2.4) * 0.07 : 0;
  state.sy = piece.scale[1] * (1 - squash);
}

export interface Assembly {
  scatter: Scatter[];
  /** 总时长（秒），用于把全局进度换算成单块积木的归一化时间 */
  duration: number;
  /** 设置单块积木的归一化时间 */
  apply: (index: number, t: number) => void;
  /** 按全局进度 0..1 驱动整场拼装 */
  setProgress: (progress: number) => void;
  /** 是否刚刚落位（用于触发吸附反馈） */
  landed: (index: number) => boolean;
  reset: () => void;
}

export interface AssemblyOptions {
  /** 按 order 错开的时间窗（秒） */
  orderSpan?: number;
  /** 单块积木从散落到落位回弹的时长（秒） */
  pieceDuration?: number;
  seed?: number;
  onLand?: (index: number) => void;
}

/**
 * 积木拼装系统：每块积木拥有独立的起点、弧线轨迹与落位时刻。
 * 既可以由 GSAP 时间线驱动（Hero），也可以由滚动进度驱动（About）。
 */
export function createAssembly(
  pieces: PieceDef[],
  states: PieceState[],
  options: AssemblyOptions = {},
): Assembly {
  const { orderSpan = 2.1, pieceDuration = 1.3, seed = 11, onLand } = options;
  const scatter = scatterPieces(pieces, seed);
  const duration = orderSpan + pieceDuration;
  const landedFlags = pieces.map(() => false);

  const apply = (index: number, t: number) => {
    applyPiece(pieces[index], states[index], scatter[index], t);
    if (!landedFlags[index] && t >= LANDING && pieces[index].group !== "float") {
      landedFlags[index] = true;
      onLand?.(index);
    }
  };

  return {
    scatter,
    duration,
    apply,
    setProgress: (progress) => {
      const time = clamp01(progress) * duration;
      for (let i = 0; i < pieces.length; i++) {
        const local = clamp01((time - pieces[i].order * orderSpan) / pieceDuration);
        apply(i, local * SETTLE_END);
      }
    },
    landed: (index) => landedFlags[index],
    reset: () => {
      landedFlags.fill(false);
      for (let i = 0; i < pieces.length; i++) apply(i, 0);
    },
  };
}
