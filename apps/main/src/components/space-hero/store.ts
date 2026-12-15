"use client";

import { useSyncExternalStore } from "react";

export type QualityTier = "high" | "medium" | "low";

export interface HeroState {
  /** 3D 场景是否已经完成首帧渲染 */
  ready: boolean;
  /** 当前悬停的可交互对象："planet" | "astronaut" | 岛屿 id */
  hovered: string | null;
  /** 宇航员介绍气泡是否展开 */
  bubble: boolean;
  /** 星球推镜动画进行中 */
  zooming: boolean;
  quality: QualityTier;
  dpr: number;
}

let state: HeroState = {
  ready: false,
  hovered: null,
  bubble: false,
  zooming: false,
  quality: "high",
  dpr: 1.5,
};

const listeners = new Set<() => void>();

export const heroStore = {
  get: () => state,
  set: (patch: Partial<HeroState>) => {
    let changed = false;
    for (const key of Object.keys(patch) as (keyof HeroState)[]) {
      if (state[key] !== patch[key]) {
        changed = true;
        break;
      }
    }
    if (!changed) return;
    state = { ...state, ...patch };
    for (const listener of listeners) listener();
  },
  subscribe: (listener: () => void) => {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
};

/** 只支持返回原始值的 selector，避免 getSnapshot 每次返回新对象 */
export function useHeroStore<T extends string | number | boolean | null>(
  selector: (state: HeroState) => T,
): T {
  return useSyncExternalStore(
    heroStore.subscribe,
    () => selector(state),
    () => selector(state),
  );
}

/** 每帧变化的数据放在可变对象里，避免触发 React 重渲染 */
export const heroAnim = {
  /** 归一化指针位置，范围 [-1, 1] */
  pointer: { x: 0, y: 0 },
  /** 星球推镜进度 0 → 1 → 0，由 GSAP 驱动 */
  zoom: 0,
};

export interface Anchor {
  x: number;
  y: number;
  visible: boolean;
}

/** 3D 锚点投影到屏幕后的位置，供 HTML 提示层定位 */
export const heroAnchors: Record<string, Anchor> = {};

export function setAnchor(id: string, x: number, y: number, visible: boolean): void {
  let anchor = heroAnchors[id];
  if (!anchor) {
    anchor = { x: 0, y: 0, visible: false };
    heroAnchors[id] = anchor;
  }
  anchor.x = x;
  anchor.y = y;
  anchor.visible = visible;
}
