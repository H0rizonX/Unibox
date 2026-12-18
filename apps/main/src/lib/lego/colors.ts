/**
 * 品牌色板：白色绝对主导，LEGO 四色只做局部点缀。
 * 3D 积木用色与 CSS token 保持同源。
 */
export const BRICK_COLORS = {
  white: "#F4F4F1",
  red: "#E3000B",
  yellow: "#FFD500",
  blue: "#0055BF",
  green: "#00852B",
  ink: "#171717",
  grey: "#D6D6D1",
  /** 经典人偶肤色（黄） */
  skin: "#FFD500",
} as const;

export type BrickColorName = keyof typeof BRICK_COLORS;

export const ACCENT_COLORS = [
  BRICK_COLORS.red,
  BRICK_COLORS.yellow,
  BRICK_COLORS.blue,
  BRICK_COLORS.green,
] as const;
