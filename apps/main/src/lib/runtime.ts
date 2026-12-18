"use client";

import { useSyncExternalStore } from "react";

/* ---------- 极简 store（不引入额外依赖） ---------- */

export interface Store<T> {
  get: () => T;
  set: (patch: Partial<T>) => void;
  subscribe: (listener: () => void) => () => void;
}

export function createStore<T extends object>(initial: T): Store<T> {
  let state = initial;
  const listeners = new Set<() => void>();
  return {
    get: () => state,
    set: (patch) => {
      state = { ...state, ...patch };
      for (const listener of listeners) listener();
    },
    subscribe: (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}

export function useStore<T extends object, S>(store: Store<T>, selector: (state: T) => S): S {
  return useSyncExternalStore(
    store.subscribe,
    () => selector(store.get()),
    () => selector(store.get()),
  );
}

/* ---------- 运行时环境：WebGL / 动效偏好 / 设备 ---------- */

export interface RuntimeState {
  /** null = 尚未检测 */
  webgl: boolean | null;
  reducedMotion: boolean;
  coarsePointer: boolean;
  mobile: boolean;
}

export const runtimeStore = createStore<RuntimeState>({
  webgl: null,
  reducedMotion: false,
  coarsePointer: false,
  mobile: false,
});

export function detectWebGL(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    const gl =
      canvas.getContext("webgl2") ||
      canvas.getContext("webgl") ||
      canvas.getContext("experimental-webgl");
    return Boolean(gl);
  } catch {
    return false;
  }
}

let initialized = false;

/** 在客户端初始化一次环境检测，返回清理函数 */
export function initRuntime(): () => void {
  if (initialized || typeof window === "undefined") return () => {};
  initialized = true;

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const coarse = window.matchMedia("(pointer: coarse)");
  const mobileQuery = window.matchMedia("(max-width: 767px)");

  const sync = () => {
    runtimeStore.set({
      webgl: detectWebGL(),
      reducedMotion: reduced.matches,
      coarsePointer: coarse.matches,
      mobile: mobileQuery.matches,
    });
  };
  sync();

  reduced.addEventListener("change", sync);
  coarse.addEventListener("change", sync);
  mobileQuery.addEventListener("change", sync);

  return () => {
    reduced.removeEventListener("change", sync);
    coarse.removeEventListener("change", sync);
    mobileQuery.removeEventListener("change", sync);
    initialized = false;
  };
}

export function useRuntime(): RuntimeState {
  return useStore(runtimeStore, (state) => state);
}

/* ---------- 指针与滚动：给 3D 场景逐帧读取，不触发 React 重渲染 ---------- */

export const pointer = { x: 0, y: 0, nx: 0, ny: 0 };

export const scrollState = { hero: 0, page: 0 };

let pointerBound = false;

export function bindPointer(): () => void {
  if (pointerBound || typeof window === "undefined") return () => {};
  pointerBound = true;

  const onMove = (event: PointerEvent) => {
    pointer.x = event.clientX;
    pointer.y = event.clientY;
    pointer.nx = (event.clientX / window.innerWidth) * 2 - 1;
    pointer.ny = -((event.clientY / window.innerHeight) * 2 - 1);
  };
  window.addEventListener("pointermove", onMove, { passive: true });
  return () => {
    window.removeEventListener("pointermove", onMove);
    pointerBound = false;
  };
}
