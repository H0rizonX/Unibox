/**
 * LEGO 真实比例常量。
 * 约定：1 个场景单位 = 1 个颗粒间距（8mm），所有模型都按真实比例建模。
 */
export const PITCH = 1; // 颗粒间距 8.0mm
export const PLATE_H = 0.4; // 薄板高度 3.2mm
export const BRICK_H = 1.2; // 标准砖高度 9.6mm = 3 片薄板
export const STUD_R = 0.3; // 颗粒半径（直径 4.8mm）
export const STUD_H = 0.2125; // 颗粒高度 1.7mm
export const SEAM = 0.014; // 相邻积木之间的缝隙，让堆叠有真实的分件感
export const EDGE_R = 0.05; // 竖边圆角
export const BEVEL = 0.022; // 上下倒角
export const STUD_SEGMENTS = 16; // 颗粒圆周分段（面数与圆滑度的折中）
