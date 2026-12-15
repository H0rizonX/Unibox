import type { QualityTier } from "./store";

/** 场景的固定构图参数（桌面端 16:9 基准） */
export const SCENE = {
  planet: { position: [2, -30, -70] as [number, number, number], radius: 36 },
  /** 星球受光方向：来自左后上方，让朝向镜头的半球处于晨昏线之下 */
  sunDirection: [-0.3, 0.46, -0.84] as [number, number, number],
  /** 场景主光方向（指向光源） */
  keyLightDirection: [-0.48, 0.72, 0.5] as [number, number, number],
  astronaut: { position: [3.1, -2.1, 5.2] as [number, number, number], facing: Math.PI + 0.42 },
} as const;

export interface HeroLayout {
  fov: number;
  camera: [number, number, number];
  lookAt: [number, number, number];
  /** 鼠标视差幅度（世界单位） */
  parallax: number;
  /** 点击星球后镜头推近的偏移与注视点 */
  zoomOffset: [number, number, number];
  zoomLookAt: [number, number, number];
  zoomFov: number;
  /** 前景悬崖 + 宇航员整体位移（窄屏时向画面中心收拢） */
  foreground: [number, number, number];
  ringedPlanet: [number, number, number];
  leftRocks: boolean;
  extraIslands: boolean;
  ships: number;
  starCount: number;
  particleScale: number;
  shadows: boolean;
  bloom: boolean;
}

const DESKTOP: HeroLayout = {
  fov: 40,
  camera: [0, 0, 14],
  lookAt: [0, 0, 0],
  parallax: 1.6,
  zoomOffset: [-5, 1.5, -18],
  zoomLookAt: [-4, -12, -60],
  zoomFov: 38,
  foreground: [0, 0, 0],
  ringedPlanet: [-64, 31, -120],
  leftRocks: true,
  extraIslands: true,
  ships: 3,
  starCount: 3400,
  particleScale: 1,
  shadows: true,
  bloom: true,
};

const TABLET: HeroLayout = {
  ...DESKTOP,
  fov: 47,
  camera: [0, 0.6, 16.5],
  lookAt: [0, 0.6, 0],
  parallax: 1.2,
  foreground: [-1.1, -0.5, 0],
  ringedPlanet: [-44, 27, -120],
  ships: 2,
  starCount: 2400,
};

const MOBILE: HeroLayout = {
  ...DESKTOP,
  fov: 55,
  camera: [0, 1, 20],
  lookAt: [0, 1.3, 0],
  parallax: 0.7,
  zoomOffset: [-3, 0.5, -16],
  foreground: [-1.7, -0.9, 0],
  ringedPlanet: [26, 38, -120],
  leftRocks: false,
  extraIslands: false,
  ships: 1,
  starCount: 1400,
  particleScale: 0.5,
  shadows: false,
  bloom: true,
};

/** 根据视口宽高比与性能档位决定摄像机与装饰物 */
export function getLayout(width: number, height: number, tier: QualityTier): HeroLayout {
  const aspect = width / Math.max(1, height);
  const base = aspect >= 1.5 ? DESKTOP : aspect >= 0.9 ? TABLET : MOBILE;
  if (tier === "low") {
    return {
      ...base,
      starCount: Math.round(base.starCount * 0.5),
      particleScale: base.particleScale * 0.5,
      shadows: false,
      bloom: false,
      ships: Math.min(base.ships, 1),
    };
  }
  if (tier === "medium") {
    return { ...base, starCount: Math.round(base.starCount * 0.75) };
  }
  return base;
}
