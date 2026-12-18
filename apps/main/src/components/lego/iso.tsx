import { getPieceDims } from "@/lib/lego/geometry";
import type { PieceDef } from "@/lib/lego/pieces";

/**
 * 等距（isometric）SVG 积木。
 * WebGL 不可用或 3D 场景尚未挂载时，用它提供不依赖 WebGL 的降级画面。
 */
export interface IsoBrick {
  x: number;
  y: number;
  z: number;
  sx: number;
  sz: number;
  h: number;
  color: string;
  studs: boolean;
}

const COS = Math.cos(Math.PI / 6);
const SIN = 0.5;

function project(x: number, y: number, z: number, scale: number): [number, number] {
  return [(x - z) * COS * scale, (x + z) * SIN * scale - y * scale];
}

function shade(hex: string, factor: number): string {
  const clean = hex.replace("#", "");
  const value = Number.parseInt(clean, 16);
  const channel = (shift: number) => {
    const part = (value >> shift) & 255;
    return Math.max(0, Math.min(255, Math.round(part * factor)));
  };
  return `rgb(${channel(16)}, ${channel(8)}, ${channel(0)})`;
}

function points(list: Array<[number, number]>): string {
  return list.map(([x, y]) => `${x.toFixed(2)},${y.toFixed(2)}`).join(" ");
}

/** 把 3D 模型定义降级成等距积木（忽略旋转，保留位置、尺寸与颜色） */
export function piecesToIso(pieces: PieceDef[]): IsoBrick[] {
  return pieces.map((piece) => {
    const [w, h, d] = getPieceDims(piece.geometry);
    const sx = w * piece.scale[0];
    const sy = h * piece.scale[1];
    const sz = d * piece.scale[2];
    return {
      x: piece.position[0] - sx / 2,
      y: piece.position[1] - sy / 2,
      z: piece.position[2] - sz / 2,
      sx,
      sz,
      h: sy,
      color: piece.color,
      studs: piece.geometry.startsWith("brick") || piece.geometry.startsWith("round"),
    };
  });
}

interface IsoSceneProps {
  bricks: IsoBrick[];
  className?: string;
  /** 每 1 个积木单位的像素长度 */
  scale?: number;
  padding?: number;
}

export function IsoScene({ bricks, className, scale = 14, padding = 12 }: IsoSceneProps) {
  if (bricks.length === 0) return null;

  const sorted = [...bricks].sort(
    (a, b) =>
      a.x + a.sx / 2 + a.z + a.sz / 2 + a.y * 2 - (b.x + b.sx / 2 + b.z + b.sz / 2 + b.y * 2),
  );

  let minX = Number.POSITIVE_INFINITY;
  let maxX = Number.NEGATIVE_INFINITY;
  let minY = Number.POSITIVE_INFINITY;
  let maxY = Number.NEGATIVE_INFINITY;
  for (const brick of sorted) {
    for (const [x, y, z] of [
      [brick.x, brick.y, brick.z],
      [brick.x + brick.sx, brick.y, brick.z],
      [brick.x, brick.y, brick.z + brick.sz],
      [brick.x + brick.sx, brick.y + brick.h, brick.z + brick.sz],
    ]) {
      const [px, py] = project(x, y, z, scale);
      minX = Math.min(minX, px);
      maxX = Math.max(maxX, px);
      minY = Math.min(minY, py);
      maxY = Math.max(maxY, py);
    }
  }

  const width = Number((maxX - minX + padding * 2).toFixed(2));
  const height = Number((maxY - minY + padding * 2).toFixed(2));

  return (
    <svg
      aria-hidden="true"
      className={className}
      viewBox={`${(minX - padding).toFixed(2)} ${(minY - padding).toFixed(2)} ${width} ${height}`}
    >
      {sorted.map((brick, index) => {
        const { x, y, z, sx, sz, h, color } = brick;
        const top = points([
          project(x, y + h, z, scale),
          project(x + sx, y + h, z, scale),
          project(x + sx, y + h, z + sz, scale),
          project(x, y + h, z + sz, scale),
        ]);
        const left = points([
          project(x, y, z + sz, scale),
          project(x + sx, y, z + sz, scale),
          project(x + sx, y + h, z + sz, scale),
          project(x, y + h, z + sz, scale),
        ]);
        const right = points([
          project(x + sx, y, z, scale),
          project(x + sx, y, z + sz, scale),
          project(x + sx, y + h, z + sz, scale),
          project(x + sx, y + h, z, scale),
        ]);

        const studRx = 0.3 * scale * Math.sqrt(1.5);
        const studRy = 0.3 * scale * Math.SQRT1_2;
        const studH = 0.2 * scale;
        const studs: Array<[string, string]> = [];
        if (brick.studs) {
          const countX = Math.max(1, Math.round(sx));
          const countZ = Math.max(1, Math.round(sz));
          for (let i = 0; i < countX; i++) {
            for (let j = 0; j < countZ; j++) {
              const [px, py] = project(
                x + ((i + 0.5) / countX) * sx,
                y + h,
                z + ((j + 0.5) / countZ) * sz,
                scale,
              );
              studs.push([px.toFixed(2), py.toFixed(2)]);
            }
          }
        }

        return (
          <g key={`brick-${index}-${x}-${z}`}>
            <polygon fill={shade(color, 0.78)} points={left} />
            <polygon fill={shade(color, 0.64)} points={right} />
            <polygon fill={color} points={top} />
            {studs.map(([px, py], studIndex) => (
              <g key={`stud-${studIndex}-${px}`}>
                <ellipse
                  cx={px}
                  cy={py}
                  fill={shade(color, 0.7)}
                  rx={studRx.toFixed(2)}
                  ry={studRy.toFixed(2)}
                />
                <ellipse
                  cx={px}
                  cy={(Number(py) - studH).toFixed(2)}
                  fill={shade(color, 1.04)}
                  rx={studRx.toFixed(2)}
                  ry={studRy.toFixed(2)}
                />
              </g>
            ))}
          </g>
        );
      })}
    </svg>
  );
}
