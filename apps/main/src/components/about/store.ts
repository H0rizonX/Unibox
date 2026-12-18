import type { MinifigPart } from "@/lib/lego/models";
import { createStore, useStore } from "@/lib/runtime";

interface AboutState {
  /** 滚动驱动的拼装进度 0..1 */
  progress: number;
  activePart: MinifigPart;
  hoveredPart: MinifigPart | null;
}

export const aboutStore = createStore<AboutState>({
  progress: 0,
  activePart: "torso",
  hoveredPart: null,
});

export function useAbout<S>(selector: (state: AboutState) => S): S {
  return useStore(aboutStore, selector);
}
