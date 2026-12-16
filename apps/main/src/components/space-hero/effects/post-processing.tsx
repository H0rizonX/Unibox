"use client";

import { Bloom, EffectComposer, ToneMapping, Vignette } from "@react-three/postprocessing";
import { ToneMappingMode } from "postprocessing";

interface PostProcessingProps {
  enabled: boolean;
}

/**
 * 后期处理：泛光让窗户、星星、大气与引擎产生柔和的梦幻光晕。
 *
 * composer 必须全程保持挂载：它靠 renderPriority 接管渲染，并持有 gl.autoClear / gl.toneMapping
 * 两个全局开关。一旦按档位整体卸载，重建期间既没有 composer 也不由 R3F 自己渲染，
 * 画布会直接空一帧；开关被还原又重新接管还会再闪一次。
 * 因此低性能设备上只摘掉最贵的 Bloom，其余管线保持不变。
 */
export function PostProcessing({ enabled }: PostProcessingProps) {
  return (
    <EffectComposer multisampling={0} enableNormalPass={false}>
      {enabled && (
        <Bloom
          mipmapBlur
          intensity={0.85}
          luminanceThreshold={0.82}
          luminanceSmoothing={0.25}
          radius={0.72}
        />
      )}
      <Vignette offset={0.28} darkness={0.6} />
      <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
    </EffectComposer>
  );
}
