"use client";

import { Bloom, EffectComposer, ToneMapping, Vignette } from "@react-three/postprocessing";
import { ToneMappingMode } from "postprocessing";

interface PostProcessingProps {
  enabled: boolean;
}

/**
 * 后期处理：泛光让窗户、星星、大气与引擎产生柔和的梦幻光晕。
 * 低性能设备上整组关闭，由渲染器自带的 ACES 色调映射兜底。
 */
export function PostProcessing({ enabled }: PostProcessingProps) {
  if (!enabled) return null;
  return (
    <EffectComposer multisampling={0} enableNormalPass={false}>
      <Bloom
        mipmapBlur
        intensity={0.85}
        luminanceThreshold={0.82}
        luminanceSmoothing={0.25}
        radius={0.72}
      />
      <Vignette offset={0.28} darkness={0.6} />
      <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
    </EffectComposer>
  );
}
