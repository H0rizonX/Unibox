import { createStore, useStore } from "@/lib/runtime";

interface WorksState {
  /** 滚动进度 0..1 */
  progress: number;
  /** 打开详情的作品 id */
  detail: string | null;
  /** 悬停中的作品 id */
  hovered: string | null;
}

export const worksStore = createStore<WorksState>({
  progress: 0,
  detail: null,
  hovered: null,
});

export function useWorks<S>(selector: (state: WorksState) => S): S {
  return useStore(worksStore, selector);
}

const smoothstep = (t: number) => t * t * (3 - 2 * t);

/**
 * 把滚动进度换算成镜头焦点（0..n-1）。
 * 每个作品先停留，再快速移动到下一个，避免镜头长时间停在两个世界之间的空白处。
 */
export function focusFromProgress(progress: number, count: number): number {
  if (count <= 1) return 0;
  const t = Math.min(1, Math.max(0, progress)) * (count - 1);
  const index = Math.min(count - 2, Math.floor(t));
  const local = t - index;
  return index + smoothstep(Math.min(1, Math.max(0, (local - 0.6) / 0.4)));
}
