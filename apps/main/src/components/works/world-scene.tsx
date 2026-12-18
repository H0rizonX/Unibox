"use client";

import { useCursor } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useMemo, useRef, useState } from "react";
import type * as THREE from "three";
import { BrickField } from "@/components/lego/brick-field";
import { IsoScene, piecesToIso } from "@/components/lego/iso";
import { LazyCanvas } from "@/components/lego/lazy-canvas";
import { StudioLighting } from "@/components/lego/studio-lighting";
import { WORKS } from "@/lib/data/site";
import { type ModelKind, buildModel, offsetPieces } from "@/lib/lego/models";
import { type PieceDef, type Vec3, createPieceStates, damp } from "@/lib/lego/pieces";
import { pointer } from "@/lib/runtime";
import { worksStore, focusFromProgress } from "./store";

/** 作品世界之间的间距（世界单位） */
const SPACING = 20;

interface Range {
  id: string;
  start: number;
  end: number;
  center: Vec3;
}

function buildWorld() {
  const pieces: PieceDef[] = [];
  const ranges: Range[] = [];
  WORKS.forEach((work, index) => {
    const center: Vec3 = [index * SPACING, 0, 0];
    const model = offsetPieces(buildModel(work.kind, work.id), center);
    ranges.push({ id: work.id, start: pieces.length, end: pieces.length + model.length, center });
    pieces.push(...model);
  });
  return { pieces, ranges };
}

function World() {
  const { pieces, ranges } = useMemo(buildWorld, []);
  const states = useMemo(() => createPieceStates(pieces), [pieces]);
  const base = useMemo(
    () =>
      pieces.map((piece) => ({
        position: piece.position,
        rotation: piece.rotation,
        scale: piece.scale,
      })),
    [pieces],
  );
  const camera = useThree((state) => state.camera) as THREE.PerspectiveCamera;
  const lightGroup = useRef<THREE.Group>(null);
  const scales = useRef(ranges.map(() => 1));
  const explodes = useRef(ranges.map(() => 0));
  const detailBlend = useRef(0);
  const [hovered, setHovered] = useState(false);
  useCursor(hovered);

  useFrame((frameState, delta) => {
    const dt = Math.min(delta, 0.05);
    const { progress, detail } = worksStore.get();
    const focus = focusFromProgress(progress, WORKS.length);
    const detailIndex = detail ? WORKS.findIndex((work) => work.id === detail) : -1;

    // 镜头：沿世界移动 + 鼠标视差；打开详情时推进到作品跟前
    const { width, height } = frameState.size;
    const aspect = width / Math.max(height, 1);
    const fov = (camera.fov * Math.PI) / 180;
    const fitZ = Math.min(44, Math.max(16, 20 / (2 * Math.tan(fov / 2) * aspect)));

    detailBlend.current = damp(detailBlend.current, detailIndex >= 0 ? 1 : 0, 4, dt);
    const blend = detailBlend.current;
    const focusX = focus * SPACING;
    const detailX = detailIndex >= 0 ? detailIndex * SPACING : focusX;
    // 宽屏下把世界放到画面右侧，给左下角的文字留白
    const shift = aspect >= 1.2 ? -2.8 : 0;

    // 详情模式：镜头推进，并把作品移到详情面板左侧的可视区域中心
    const baseX = focusX + shift;
    const detailCamX = detailX + (aspect >= 1.2 ? 3 : 0);
    const targetX = baseX * (1 - blend) + detailCamX * blend + pointer.nx * 1.3;
    const targetY = (7.4 * (1 - blend) + 5.6 * blend) * (fitZ / 21) + pointer.ny * 0.6;
    const targetZ = fitZ * (1 - blend) + fitZ * 0.9 * blend;

    camera.position.x = damp(camera.position.x, targetX, 3.4, dt);
    camera.position.y = damp(camera.position.y, targetY, 3.4, dt);
    camera.position.z = damp(camera.position.z, targetZ, 3.4, dt);
    camera.lookAt(baseX * (1 - blend) + detailCamX * blend, 2.7, 0);
    if (lightGroup.current) {
      lightGroup.current.position.x = focusX * (1 - blend) + detailX * blend;
    }

    // 每个作品世界：进入视口时放大；打开详情时积木向外展开
    ranges.forEach((range, index) => {
      const distance = Math.min(1, Math.abs(focus - index));
      scales.current[index] = damp(scales.current[index], 1.06 - 0.26 * distance, 5, dt);
      explodes.current[index] = damp(explodes.current[index], detailIndex === index ? 1 : 0, 4, dt);

      const scale = scales.current[index];
      const explode = explodes.current[index];
      const spread = 1 + explode * 0.15;

      for (let k = range.start; k < range.end; k++) {
        const piece = base[k];
        const state = states[k];
        const dx = piece.position[0] - range.center[0];
        const dz = piece.position[2] - range.center[2];
        state.x = range.center[0] + dx * scale * spread;
        state.y = piece.position[1] * scale + (piece.position[1] - 2.2) * explode * 0.3;
        state.z = range.center[2] + dz * scale * spread;
        // 保留积木自身朝向，再叠加详情展开时的旋转
        state.rx = piece.rotation[0] + explode * 0.25 * (k % 2 === 0 ? 1 : -1);
        state.ry = piece.rotation[1] + explode * 0.5 * (k % 3 === 0 ? 1 : -1);
        state.rz = piece.rotation[2];
        state.sx = piece.scale[0] * scale;
        state.sy = piece.scale[1] * scale;
        state.sz = piece.scale[2] * scale;
      }
    });
  });

  const findRange = (index: number) =>
    ranges.find((range) => index >= range.start && index < range.end);

  return (
    <>
      <group ref={lightGroup}>
        <StudioLighting shadowScale={34} shadowY={-0.01} />
      </group>
      <BrickField
        onHover={(index) => {
          const range = index === null ? undefined : findRange(index);
          worksStore.set({ hovered: range?.id ?? null });
          setHovered(Boolean(range));
        }}
        onSelect={(index) => {
          const range = findRange(index);
          if (!range) return;
          const current = worksStore.get().detail;
          worksStore.set({ detail: current === range.id ? null : range.id });
        }}
        pieces={pieces}
        states={states}
      />
    </>
  );
}

/** 无 WebGL 时的降级：展示当前作品的等距积木场景 */
function WorldFallback({ kind }: { kind: ModelKind }) {
  const bricks = useMemo(() => piecesToIso(buildModel(kind, "model")), [kind]);
  return (
    <div className="flex h-full w-full items-center justify-center">
      <IsoScene bricks={bricks} className="h-full w-full max-w-[720px] p-8" scale={16} />
    </div>
  );
}

export default function WorldScene({ activeKind }: { activeKind: ModelKind }) {
  return (
    <LazyCanvas
      camera={{ position: [0, 7.4, 21], fov: 32, near: 0.5, far: 200 }}
      className="absolute inset-0"
      fallback={<WorldFallback kind={activeKind} />}
      rootMargin="400px"
    >
      <World />
    </LazyCanvas>
  );
}
