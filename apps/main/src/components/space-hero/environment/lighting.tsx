"use client";

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { SCENE } from "../layout";

interface LightingProps {
  shadows: boolean;
  shadowMapSize: number;
}

/** 阴影相机需要同时覆盖中央城堡岛与前景悬崖 */
const SHADOW_TARGET = new THREE.Vector3(4.7, 1.7, -13);
const SHADOW_EXTENT = 34;
const SHADOW_DISTANCE = 62;

/**
 * 电影感布光：半球环境光 + 主光（带阴影）+ 逆光轮廓 + 星球蓝色反照。
 * 全部使用方向光，避免点光源随距离衰减导致的曝光不均。
 */
export function Lighting({ shadows, shadowMapSize }: LightingProps) {
  const light = useRef<THREE.DirectionalLight>(null);

  const { target, position } = useMemo(() => {
    const target = new THREE.Object3D();
    target.position.copy(SHADOW_TARGET);
    const [dx, dy, dz] = SCENE.keyLightDirection;
    const length = Math.hypot(dx, dy, dz);
    const position: [number, number, number] = [
      SHADOW_TARGET.x + (dx / length) * SHADOW_DISTANCE,
      SHADOW_TARGET.y + (dy / length) * SHADOW_DISTANCE,
      SHADOW_TARGET.z + (dz / length) * SHADOW_DISTANCE,
    ];
    return { target, position };
  }, []);

  useEffect(() => {
    const directional = light.current;
    if (!directional) return;
    directional.target = target;
    const camera = directional.shadow.camera;
    camera.left = -SHADOW_EXTENT;
    camera.right = SHADOW_EXTENT;
    camera.top = SHADOW_EXTENT;
    camera.bottom = -SHADOW_EXTENT;
    camera.near = 1;
    camera.far = 150;
    camera.updateProjectionMatrix();
  }, [target]);

  return (
    <>
      <hemisphereLight args={["#a9c2ff", "#1a1446", 0.9]} />
      <directionalLight
        ref={light}
        castShadow={shadows}
        position={position}
        intensity={2.3}
        color="#e8edff"
        shadow-mapSize-width={shadowMapSize}
        shadow-mapSize-height={shadowMapSize}
        shadow-bias={-0.0004}
        shadow-normalBias={0.05}
      />
      <primitive object={target} />
      {/* 逆光：给岛屿与城堡勾出冷蓝色轮廓 */}
      <directionalLight position={[40, 26, -60]} intensity={1.5} color="#6f8cff" />
      {/* 星球反照：从下方打亮岛屿底部 */}
      <directionalLight position={[2, -60, -10]} intensity={0.75} color="#3f6dff" />
    </>
  );
}
