"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import type * as THREE from "three";
import { BrickField } from "@/components/lego/brick-field";
import { IsoScene, piecesToIso } from "@/components/lego/iso";
import { LazyCanvas } from "@/components/lego/lazy-canvas";
import { StudioLighting } from "@/components/lego/studio-lighting";
import { fitPieces } from "@/lib/lego/measure";
import { type ModelKind, buildModel } from "@/lib/lego/models";
import { createPieceStates, damp } from "@/lib/lego/pieces";

interface StageProps {
  kind: ModelKind;
  active: boolean;
  fitWidth: number;
  fitHeight: number;
}

const REST_ANGLE = 0.55;
const QUARTER = Math.PI / 2;

export function LookAt({ y }: { y: number }) {
  const camera = useThree((state) => state.camera);
  useEffect(() => {
    camera.lookAt(0, y, 0);
  }, [camera, y]);
  return null;
}

function Stage({ kind, active, fitWidth, fitHeight }: StageProps) {
  const pieces = useMemo(() => buildModel(kind, "model"), [kind]);
  const states = useMemo(() => createPieceStates(pieces), [pieces]);
  const { scale, center, minY } = useMemo(
    () => fitPieces(pieces, fitWidth, fitHeight),
    [pieces, fitWidth, fitHeight],
  );
  const group = useRef<THREE.Group>(null);
  const angle = useRef(REST_ANGLE);
  const target = useRef(REST_ANGLE);
  const lift = useRef(0);
  const invalidate = useThree((state) => state.invalidate);

  // 悬停时才旋转（按需渲染：没有运动就不产生帧）
  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    if (active) {
      target.current += dt * 1.5;
    } else {
      target.current = Math.round((target.current - REST_ANGLE) / QUARTER) * QUARTER + REST_ANGLE;
    }
    const nextAngle = damp(angle.current, target.current, 6, dt);
    const nextLift = damp(lift.current, active ? 0.35 : 0, 6, dt);
    const moving =
      Math.abs(nextAngle - angle.current) > 0.0004 || Math.abs(nextLift - lift.current) > 0.0004;

    if (!moving) return;
    angle.current = nextAngle;
    lift.current = nextLift;
    if (group.current) {
      group.current.rotation.y = angle.current;
      group.current.position.y = lift.current;
    }
    invalidate();
  });

  return (
    <>
      <StudioLighting
        envResolution={128}
        shadowOpacity={0.3}
        shadowResolution={256}
        shadowScale={Math.max(fitWidth, fitHeight) * 1.7}
        shadowY={-0.01}
      />
      <LookAt y={fitHeight * 0.42} />
      <group ref={group}>
        <group position={[-center.x * scale, -minY * scale, -center.z * scale]} scale={scale}>
          <BrickField pickable={false} pieces={pieces} states={states} />
        </group>
      </group>
    </>
  );
}

interface ModelStageProps {
  kind: ModelKind;
  /** 是否处于悬停/激活状态：只有激活时才旋转 */
  active?: boolean;
  className?: string;
  fitWidth?: number;
  fitHeight?: number;
}

/** 独立渲染的小型 3D 积木模型（服务卡片、订单缩略图共用） */
export function ModelStage({
  kind,
  active = false,
  className,
  fitWidth = 9,
  fitHeight = 6.4,
}: ModelStageProps) {
  const bricks = useMemo(() => piecesToIso(buildModel(kind, "model")), [kind]);

  return (
    <LazyCanvas
      camera={{ position: [0, fitHeight * 0.62, 17], fov: 30, near: 0.5, far: 80 }}
      className={className}
      fallback={<IsoScene bricks={bricks} className="h-full w-full p-6" scale={16} />}
      frameloop="demand"
      rootMargin="250px"
    >
      <Stage active={active} fitHeight={fitHeight} fitWidth={fitWidth} kind={kind} />
    </LazyCanvas>
  );
}
