import { createStore, useStore } from "@/lib/runtime";

export type HeroStatus = "idle" | "assembling" | "done";

interface HeroState {
  status: HeroStatus;
  /** 拼装进度 0..1 */
  progress: number;
  replayToken: number;
  skipToken: number;
}

export const heroStore = createStore<HeroState>({
  status: "idle",
  progress: 0,
  replayToken: 0,
  skipToken: 0,
});

export const requestReplay = () => heroStore.set({ replayToken: heroStore.get().replayToken + 1 });
export const requestSkip = () => heroStore.set({ skipToken: heroStore.get().skipToken + 1 });

export function useHero<S>(selector: (state: HeroState) => S): S {
  return useStore(heroStore, selector);
}
