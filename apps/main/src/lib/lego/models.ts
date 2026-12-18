import * as THREE from "three";
import { BRICK_COLORS as C } from "./colors";
import { brickKey, domeKey, roundKey, slopeKey, tileKey } from "./geometry";
import type { PieceDef, Vec3 } from "./pieces";

const HALF_PI = Math.PI / 2;

interface AddOptions {
  rotation?: Vec3;
  scale?: Vec3 | number;
  group?: string;
  order?: number;
}

/** 建模小工具：按顺序追加积木，并统一分配拼装顺序 */
class Kit {
  readonly pieces: PieceDef[] = [];
  private index = 0;

  constructor(
    private readonly prefix: string,
    private readonly group: string,
    private readonly origin: Vec3 = [0, 0, 0],
  ) {}

  add(geometry: string, color: string, position: Vec3, options: AddOptions = {}): this {
    const scale = options.scale ?? 1;
    this.pieces.push({
      id: `${this.prefix}-${this.index++}`,
      geometry,
      color,
      position: [
        position[0] + this.origin[0],
        position[1] + this.origin[1],
        position[2] + this.origin[2],
      ],
      rotation: options.rotation ?? [0, 0, 0],
      scale: typeof scale === "number" ? [scale, scale, scale] : scale,
      group: options.group ?? this.group,
      order: options.order ?? -1,
    });
    return this;
  }

  /** 给未显式指定顺序的积木按追加顺序分配 order */
  finish(range: [number, number]): PieceDef[] {
    const pending = this.pieces.filter((piece) => piece.order < 0);
    pending.forEach((piece, i) => {
      piece.order = range[0] + ((i + 1) / pending.length) * (range[1] - range[0]);
    });
    return this.pieces;
  }
}

/** 竖直面板（屏幕、界面卡片）：w 宽、h 高、t 厚度，正面朝 +Z */
function panel(w: number, h: number, t: number) {
  return {
    geometry: tileKey(w, h, 1),
    rotation: [HALF_PI, 0, 0] as Vec3,
    scale: [1, t / 0.4, 1] as Vec3,
  };
}

function rotatedEnd(center: Vec3, rx: number, length: number): Vec3 {
  const v = new THREE.Vector3(0, -length, 0).applyEuler(new THREE.Euler(rx, 0, 0));
  return [center[0] + v.x, center[1] + v.y, center[2] + v.z];
}

export function offsetPieces(pieces: PieceDef[], offset: Vec3): PieceDef[] {
  return pieces.map((piece) => ({
    ...piece,
    position: [
      piece.position[0] + offset[0],
      piece.position[1] + offset[1],
      piece.position[2] + offset[2],
    ],
  }));
}

/* ------------------------------------------------------------------ */
/* 人偶                                                                */
/* ------------------------------------------------------------------ */

export interface MinifigOptions {
  origin?: Vec3;
  seated?: boolean;
  suit?: string;
  accent?: string;
  order?: [number, number];
  idPrefix?: string;
}

/** 人偶部件分组：与 About 区块的技能一一对应 */
export type MinifigPart = "legs" | "torso" | "head" | "arms" | "pack";

/** 由积木与圆柱件拼成的创作者/宇航员人偶，面朝 +Z */
export function buildMinifig(options: MinifigOptions = {}): PieceDef[] {
  const {
    origin = [0, 0, 0],
    seated = false,
    suit = C.white,
    accent = C.red,
    order = [0, 1],
    idPrefix = "figure",
  } = options;

  const kit = new Kit(idPrefix, "figure", origin);
  let torsoY: number;
  let torsoZ: number;

  if (seated) {
    kit.add(tileKey(1, 2, 3), suit, [-0.5, 0.6, 1.0], { group: "legs" });
    kit.add(tileKey(1, 2, 3), suit, [0.5, 0.6, 1.0], { group: "legs" });
    kit.add(tileKey(2, 1, 3), suit, [0, 0.6, -0.5], { group: "legs" });
    torsoY = 2.0;
    torsoZ = -0.5;
  } else {
    kit.add(tileKey(1, 1, 3), suit, [-0.5, 0.6, 0], { group: "legs" });
    kit.add(tileKey(1, 1, 3), suit, [0.5, 0.6, 0], { group: "legs" });
    kit.add(tileKey(2, 1, 1), suit, [0, 1.4, 0], { group: "legs" });
    torsoY = 2.4;
    torsoZ = 0;
  }

  kit.add(brickKey(2, 1, 4), suit, [0, torsoY, torsoZ], { group: "torso" });

  // 胸口三枚小面板：品牌色只在这里出现一次
  [C.red, C.yellow, C.blue].forEach((color, i) => {
    kit.add(tileKey(1, 1, 1), color, [-0.5 + i * 0.5, torsoY + 0.25, torsoZ + 0.576], {
      rotation: [HALF_PI, 0, 0],
      scale: 0.38,
      group: "torso",
    });
  });

  const headY = torsoY + 0.8 + 0.45;
  kit.add(roundKey(0.6, 0.9), C.skin, [0, headY, torsoZ], { group: "head" });
  kit.add(roundKey(0.74, 0.62), suit, [0, headY + 0.2, torsoZ], { group: "head" });
  kit.add(tileKey(1, 1, 1), C.ink, [0, headY + 0.05, torsoZ + 0.62], {
    rotation: [HALF_PI, 0, 0],
    scale: [0.78, 0.42, 0.5],
    group: "head",
  });

  const armRx = seated ? -0.45 : -0.18;
  for (const side of [-1, 1]) {
    const center: Vec3 = [side * 1.22, torsoY + 0.05, torsoZ + 0.1];
    kit.add(roundKey(0.24, 1.5), suit, center, {
      rotation: [armRx, 0, side * 0.06],
      group: "arms",
    });
    kit.add(roundKey(0.2, 0.32), C.skin, rotatedEnd(center, armRx, 0.86), {
      rotation: [armRx, 0, 0],
      group: "arms",
    });
  }

  kit.add(brickKey(2, 1, 3), accent, [0, torsoY, torsoZ - 1.0], { group: "pack" });

  return kit.finish(order);
}

/* ------------------------------------------------------------------ */
/* Hero 世界                                                           */
/* ------------------------------------------------------------------ */

function buildMiniHouse(origin: Vec3, group: string, order: [number, number]): PieceDef[] {
  const kit = new Kit("house", group, origin);
  const wall = C.grey;

  // 一层
  kit.add(brickKey(4, 1, 3), wall, [0, 0.6, -1.5]);
  kit.add(brickKey(1, 2, 3), wall, [-1.5, 0.6, 0]);
  kit.add(brickKey(1, 2, 3), wall, [1.5, 0.6, 0]);
  kit.add(brickKey(1, 1, 3), wall, [-1.5, 0.6, 1.5]);
  kit.add(brickKey(1, 1, 3), wall, [1.5, 0.6, 1.5]);
  kit.add(tileKey(2, 1, 3), C.yellow, [0, 0.6, 1.5]);
  // 二层
  kit.add(brickKey(4, 1, 3), wall, [0, 1.8, -1.5]);
  kit.add(brickKey(1, 2, 3), wall, [-1.5, 1.8, 0]);
  kit.add(brickKey(1, 2, 3), wall, [1.5, 1.8, 0]);
  kit.add(brickKey(4, 1, 3), wall, [0, 1.8, 1.5]);
  // 屋顶
  kit.add(brickKey(4, 4, 1), C.white, [0, 2.6, 0]);
  kit.add(slopeKey(4, 2, 3), C.red, [0, 3.4, -1]);
  kit.add(slopeKey(4, 2, 3), C.red, [0, 3.4, 1], { rotation: [0, Math.PI, 0] });

  return kit.finish(order);
}

function buildFloaters(): PieceDef[] {
  const kit = new Kit("float", "float");
  // 漂浮积木只出现在标题上方与平台周围，避开左侧文字与右侧状态面板
  kit.add(brickKey(2, 4, 3), C.red, [-9.5, 10.2, -2.5], { rotation: [0.5, 0.4, 0.25] });
  kit.add(brickKey(2, 3, 3), C.white, [-5.5, 11.0, -4.0], { rotation: [0.7, 0.2, -0.4] });
  kit.add(brickKey(1, 2, 3), C.yellow, [-2.4, 10.6, -3.0], { rotation: [0.9, 0.2, 0.3] });
  kit.add(brickKey(2, 2, 3), C.green, [0.8, 11.2, 1.5], { rotation: [-0.5, 0.4, 0.3] });
  kit.add(tileKey(2, 2, 1), C.red, [4.4, 10.0, 0.5], { rotation: [0.4, 0.3, 0.5] });
  kit.add(brickKey(2, 2, 3), C.blue, [6.4, 10.4, -4.0], { rotation: [0.2, 0.7, -0.5] });
  kit.add(brickKey(1, 4, 3), C.blue, [4.2, 6.8, 2.0], { rotation: [-0.4, 0.8, 0.2] });
  kit.add(brickKey(2, 2, 3), C.yellow, [-5.6, 7.2, 1.0], { rotation: [0.3, -0.5, 0.6] });
  kit.add(roundKey(0.48, 1.2, true), C.white, [3.6, 5.6, 3.2], { rotation: [0.3, 0.2, 0.4] });
  kit.add(brickKey(1, 1, 3), C.white, [-5.2, 4.8, 3.0], { rotation: [0.5, -0.3, 0.7] });
  return kit.finish([0.78, 1]);
}

/** 首屏世界：白色平台 + 坐姿人偶 + 小建筑 + 漂浮积木 */
export function buildHeroWorld(): PieceDef[] {
  const pieces: PieceDef[] = [];

  const platform = new Kit("platform", "platform");
  platform.add(tileKey(12, 12, 1), C.white, [0, 0.2, 0]);
  platform.add(tileKey(11, 11, 1), C.white, [0, 0.6, 0]);
  platform.add(brickKey(10, 10, 1), C.white, [0, 1.0, 0]);
  pieces.push(...platform.finish([0, 0.2]));

  const accents = new Kit("accent", "platform");
  accents.add(tileKey(2, 2, 1), C.red, [3.4, 1.4, 3.4]);
  accents.add(tileKey(1, 2, 1), C.yellow, [3.4, 1.4, 0.2], { rotation: [0, HALF_PI, 0] });
  accents.add(tileKey(2, 2, 1), C.blue, [3.2, 1.4, -3.4]);
  accents.add(tileKey(1, 1, 1), C.green, [-4.2, 1.4, 4.2]);
  pieces.push(...accents.finish([0.2, 0.3]));

  pieces.push(
    ...buildMinifig({
      origin: [0, 1.2, 1.2],
      seated: true,
      order: [0.3, 0.58],
      idPrefix: "figure",
    }),
  );

  pieces.push(...buildMiniHouse([-3.0, 1.2, -3.0], "house", [0.56, 0.8]));
  pieces.push(...buildFloaters());

  return pieces;
}

/* ------------------------------------------------------------------ */
/* 服务与作品模型                                                      */
/* ------------------------------------------------------------------ */

export type ModelKind =
  | "computer"
  | "interface"
  | "architecture"
  | "abstract"
  | "consulting"
  | "figure";

/** 乐高电脑：Web Development */
export function buildComputer(group = "model", order: [number, number] = [0, 1]): PieceDef[] {
  const kit = new Kit("computer", group);
  kit.add(tileKey(7, 5, 1), C.white, [0, 0.2, 0]);
  kit.add(roundKey(0.3, 1.0), C.grey, [0, 0.9, -0.8]);
  kit.add(tileKey(6, 1, 5), C.white, [0, 2.4, -0.8]);
  kit.add(tileKey(5, 4, 1), C.ink, [0, 2.4, -0.22], panel(5, 4, 0.16));

  // 屏幕上的“代码行”
  const lines: Array<[number, number, number, string]> = [
    [-0.5, 2.95, 3, C.red],
    [-0.9, 2.7, 2, C.yellow],
    [-0.2, 2.45, 4, C.blue],
    [-0.8, 2.2, 2.4, C.green],
    [-0.5, 1.95, 3, C.white],
  ];
  for (const [x, y, length, color] of lines) {
    kit.add(tileKey(4, 1, 1), color, [x, y, -0.12], {
      rotation: [HALF_PI, 0, 0],
      scale: [length / 4, 0.3, 0.14],
    });
  }

  kit.add(tileKey(5, 2, 1), C.grey, [0, 0.6, 1.3]);
  for (let i = 0; i < 5; i++) {
    kit.add(tileKey(1, 1, 1), i === 3 ? C.red : C.white, [-1.8 + i * 0.9, 0.9, 1.3], {
      scale: [0.7, 0.5, 1.3],
    });
  }
  kit.add(roundKey(0.4, 0.3), C.white, [2.7, 0.55, 1.3]);
  return kit.finish(order);
}

/** 乐高界面工作台：UI / UX Design */
export function buildInterface(group = "model", order: [number, number] = [0, 1]): PieceDef[] {
  const kit = new Kit("interface", group);
  kit.add(tileKey(8, 6, 1), C.white, [0, 0.2, 0]);

  kit.add(tileKey(8, 6, 1), C.grey, [0, 3.3, -1.6], panel(8, 6, 0.3));
  kit.add(tileKey(8, 1, 1), C.ink, [0, 5.75, -1.4], panel(7.2, 0.6, 0.12));

  const cards = [-2.3, 0, 2.3];
  cards.forEach((x, i) => {
    kit.add(tileKey(2, 3, 1), C.white, [x, 3.9, -1.4], panel(2, 2.8, 0.14));
    kit.add(
      tileKey(2, 1, 1),
      [C.red, C.blue, C.yellow][i],
      [x, 3.0, -1.32],
      panel(1.5, 0.55, 0.16),
    );
  });

  // 悬浮在前的卡片与光标
  kit.add(tileKey(3, 2, 1), C.white, [1.6, 1.7, 0.8], panel(3, 2, 0.22));
  kit.add(tileKey(1, 1, 1), C.red, [0.9, 1.9, 0.95], panel(0.7, 0.7, 0.12));
  kit.add(tileKey(2, 1, 1), C.grey, [1.9, 1.45, 0.95], panel(1.6, 0.3, 0.1));
  kit.add(roundKey(0.3, 1.1), C.yellow, [2.9, 2.5, 1.5], { rotation: [0.9, 0, -0.6] });
  return kit.finish(order);
}

/** 乐高建筑：3D Modeling */
export function buildArchitecture(group = "model", order: [number, number] = [0, 1]): PieceDef[] {
  const kit = new Kit("architecture", group);
  kit.add(tileKey(10, 8, 1), C.white, [0, 0.2, 0]);
  kit.add(tileKey(6, 5, 1), C.white, [0, 0.6, 0]);

  for (const y of [1.4, 2.6]) {
    kit.add(brickKey(6, 1, 3), C.white, [0, y, -2.0]);
    kit.add(brickKey(1, 4, 3), C.white, [-2.5, y, -0.5]);
    kit.add(brickKey(1, 4, 3), C.white, [2.5, y, -0.5]);
    kit.add(brickKey(2, 1, 3), C.white, [-2, y, 2.0]);
    kit.add(brickKey(2, 1, 3), C.white, [2, y, 2.0]);
    kit.add(tileKey(2, 1, 3), y === 1.4 ? C.ink : C.white, [0, y, 2.0]);
  }

  kit.add(brickKey(6, 5, 1), C.white, [0, 3.4, 0]);
  kit.add(slopeKey(6, 2, 3), C.red, [0, 4.2, -1.25]);
  kit.add(slopeKey(6, 2, 3), C.red, [0, 4.2, 1.25], { rotation: [0, Math.PI, 0] });
  kit.add(brickKey(1, 1, 3), C.white, [1.8, 4.9, -1.2]);

  kit.add(roundKey(0.25, 1.2), C.grey, [4.2, 1.0, 1.6]);
  kit.add(domeKey(1.1), C.green, [4.2, 2.15, 1.6]);
  kit.add(tileKey(2, 1, 1), C.grey, [-0.5, 0.6, 3.4]);
  kit.add(tileKey(2, 1, 1), C.grey, [1.6, 0.6, 3.4]);
  return kit.finish(order);
}

/** 抽象装置：Creative Coding */
export function buildAbstract(group = "model", order: [number, number] = [0, 1]): PieceDef[] {
  const kit = new Kit("abstract", group);
  kit.add(tileKey(8, 8, 1), C.white, [0, 0.2, 0]);

  const palette = [C.red, C.white, C.yellow, C.blue, C.white];
  palette.forEach((color, i) => {
    const angle = i * 0.62;
    kit.add(
      brickKey(2, 2, 3),
      color,
      [Math.cos(angle) * 0.7, 1.0 + i * 1.2, Math.sin(angle) * 0.7],
      {
        rotation: [0, angle, 0],
      },
    );
  });

  kit.add(roundKey(0.4, 0.4), C.yellow, [2.8, 3.0, 0.6]);
  kit.add(domeKey(0.75), C.blue, [-2.6, 1.15, 1.9]);
  kit.add(tileKey(2, 2, 1), C.red, [2.0, 5.4, -1.6], { rotation: [0.6, 0.4, 0.2] });
  kit.add(tileKey(2, 2, 1), C.green, [-2.4, 4.6, -1.2], { rotation: [-0.5, 0.3, 0.4] });
  return kit.finish(order);
}

/** 阶梯与蓝图：Technical Consulting */
export function buildConsulting(group = "model", order: [number, number] = [0, 1]): PieceDef[] {
  const kit = new Kit("consulting", group);
  kit.add(tileKey(8, 6, 1), C.white, [0, 0.2, 0]);

  for (let i = 0; i < 5; i++) {
    kit.add(brickKey(1, 1, 3 * (i + 1)), i === 4 ? C.red : C.white, [
      -2.8 + i * 1.4,
      0.4 + 0.6 * (i + 1),
      0.6,
    ]);
  }
  kit.add(roundKey(0.32, 0.32), C.yellow, [2.8, 0.4 + 6.0 + 0.16, 0.6]);

  kit.add(tileKey(7, 4, 1), C.white, [0, 2.7, -2.2], panel(7, 3.6, 0.2));
  kit.add(tileKey(6, 1, 1), C.blue, [-0.3, 3.6, -2.05], panel(5.4, 0.3, 0.1));
  kit.add(tileKey(6, 1, 1), C.grey, [-0.9, 3.1, -2.05], panel(3.6, 0.3, 0.1));
  kit.add(tileKey(6, 1, 1), C.grey, [-0.6, 2.6, -2.05], panel(4.2, 0.3, 0.1));
  kit.add(tileKey(1, 1, 1), C.red, [2.4, 2.2, -2.05], panel(0.7, 0.7, 0.12));
  return kit.finish(order);
}

/** 展示台上的手办：手办与摆件 */
export function buildFigure(group = "model", order: [number, number] = [0, 1]): PieceDef[] {
  const span = order[1] - order[0];
  const kit = new Kit(`figure-${group}`, group);

  // 展台：白色底板 + 灰色台座，四色只做点缀（摆件都落在底板边缘，不与台座穿插）
  kit.add(tileKey(9, 7, 1), C.white, [0, 0.2, 0]);
  kit.add(tileKey(5, 4, 1), C.grey, [0, 0.6, 0]);
  kit.add(roundKey(0.3, 0.3), C.yellow, [3.5, 0.55, 2.7]);
  kit.add(domeKey(0.7), C.blue, [-3.5, 0.75, -2.7]);
  kit.add(tileKey(1, 1, 1), C.red, [3.5, 0.6, -2.6], { scale: [0.9, 1, 0.9] });

  const pieces = kit.finish([order[0], order[0] + span * 0.3]);
  pieces.push(
    ...buildMinifig({
      origin: [0, 0.8, 0],
      suit: C.blue,
      accent: C.yellow,
      idPrefix: `figure-mini-${group}`,
      order: [order[0] + span * 0.3, order[1]],
    }),
  );
  return pieces;
}

export function buildModel(kind: ModelKind, group = "model", order: [number, number] = [0, 1]) {
  switch (kind) {
    case "computer":
      return buildComputer(group, order);
    case "interface":
      return buildInterface(group, order);
    case "architecture":
      return buildArchitecture(group, order);
    case "abstract":
      return buildAbstract(group, order);
    case "consulting":
      return buildConsulting(group, order);
    case "figure":
      return buildFigure(group, order);
  }
}
