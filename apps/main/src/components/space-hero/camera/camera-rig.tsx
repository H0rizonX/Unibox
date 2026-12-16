"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import gsap from "gsap";
import * as THREE from "three";
import type { HeroLayout } from "../layout";
import { heroAnim, heroStore } from "../store";
import { damp, lerp } from "../utils/math";

let zoomTimeline: gsap.core.Timeline | null = null;

/** 点击星球：镜头推近 → 停留 → 平滑回到初始视角 */
export function zoomToPlanet(): void {
  if (heroStore.get().zooming) return;
  zoomTimeline?.kill();
  heroStore.set({ zooming: true, hovered: null, bubble: false });
  zoomTimeline = gsap
    .timeline({ onComplete: () => heroStore.set({ zooming: false }) })
    .to(heroAnim, { zoom: 1, duration: 1.9, ease: "power2.inOut" })
    .to(heroAnim, { zoom: 0, duration: 2.4, ease: "power2.inOut" }, "+=1.5");
}

/** 首屏重新挂载时复位：离开页面时镜头可能停在推近状态，模块级时间线也要一并收掉 */
export function resetZoom(): void {
  zoomTimeline?.kill();
  zoomTimeline = null;
  heroAnim.zoom = 0;
  heroStore.set({ zooming: false });
}

interface CameraRigProps {
  layout: HeroLayout;
}

/**
 * 摄像机视差：鼠标位置先经过 damp 平滑，再驱动摄像机平移与注视点。
 * 因为是真实的摄像机位移，近景（宇航员、悬崖）移动幅度大，远景（星球、星空）移动幅度小。
 */
export function CameraRig({ layout }: CameraRigProps) {
  const smoothed = useRef({ x: 0, y: 0 });
  const lookAt = useMemo(() => new THREE.Vector3(), []);

  useFrame(({ camera }, dt) => {
    const perspective = camera as THREE.PerspectiveCamera;
    const zoom = heroAnim.zoom;
    const amplitude = layout.parallax * (1 - zoom * 0.65);

    smoothed.current.x = damp(smoothed.current.x, heroAnim.pointer.x * amplitude, 2.6, dt);
    smoothed.current.y = damp(smoothed.current.y, heroAnim.pointer.y * amplitude * 0.62, 2.6, dt);
    const { x, y } = smoothed.current;

    perspective.position.set(
      layout.camera[0] + x + layout.zoomOffset[0] * zoom,
      layout.camera[1] + y + layout.zoomOffset[1] * zoom,
      layout.camera[2] + layout.zoomOffset[2] * zoom,
    );

    lookAt.set(
      lerp(layout.lookAt[0], layout.zoomLookAt[0], zoom) + x * 0.12,
      lerp(layout.lookAt[1], layout.zoomLookAt[1], zoom) + y * 0.12,
      lerp(layout.lookAt[2], layout.zoomLookAt[2], zoom),
    );
    perspective.lookAt(lookAt);

    const fov = lerp(layout.fov, layout.zoomFov, zoom);
    if (Math.abs(perspective.fov - fov) > 0.001) {
      perspective.fov = fov;
      perspective.updateProjectionMatrix();
    }
  });

  return null;
}
