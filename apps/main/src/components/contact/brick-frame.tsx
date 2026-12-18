"use client";

import { Environment, Lightformer } from "@react-three/drei";
import { useThree } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import type * as THREE from "three";
import { BrickField } from "@/components/lego/brick-field";
import { LazyCanvas } from "@/components/lego/lazy-canvas";
import { createAssembly } from "@/lib/lego/assembly";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { BRICK_COLORS as C } from "@/lib/lego/colors";
import { brickKey, tileKey } from "@/lib/lego/geometry";
import { type PieceDef, createPieceStates } from "@/lib/lego/pieces";

/** 按钮在积木世界中的宽度（世界单位），高度按真实按钮比例换算 */
const BUTTON_W = 14;

function buildFrame(buttonH: number): PieceDef[] {
  const pieces: PieceDef[] = [];
  const topColors = [C.white, C.white, C.red, C.white, C.white];
  const bottomColors = [C.white, C.blue, C.white, C.yellow, C.white];
  const rowY = buttonH / 2 + 0.72;

  for (let i = 0; i < 5; i++) {
    const x = -6 + i * 3;
    pieces.push({
      id: `frame-top-${i}`,
      geometry: brickKey(2, 1, 1),
      color: topColors[i],
      position: [x, rowY, 0],
      rotation: [0, 0, 0],
      scale: [1, 1, 1],
      group: "frame",
      order: i * 0.08,
    });
    pieces.push({
      id: `frame-bottom-${i}`,
      geometry: brickKey(2, 1, 1),
      color: bottomColors[i],
      position: [x, -rowY, 0],
      rotation: [0, 0, 0],
      scale: [1, 1, 1],
      group: "frame",
      order: 0.1 + i * 0.08,
    });
  }

  for (const side of [-1, 1]) {
    pieces.push({
      id: `frame-side-${side}`,
      geometry: tileKey(1, 1, 1),
      color: C.white,
      position: [side * (BUTTON_W / 2 + 0.78), 0, 0],
      rotation: [Math.PI / 2, 0, 0],
      scale: [1, 1, 1],
      group: "frame",
      order: side < 0 ? 0.5 : 0.56,
    });
  }

  return pieces;
}

function Frame({ width, height }: { width: number; height: number }) {
  const buttonH = BUTTON_W * (height / Math.max(width, 1));
  const pieces = useMemo(() => buildFrame(buttonH), [buttonH]);
  const states = useMemo(() => createPieceStates(pieces), [pieces]);
  const assembly = useMemo(
    () => createAssembly(pieces, states, { orderSpan: 0.7, pieceDuration: 0.9, seed: 23 }),
    [pieces, states],
  );
  const camera = useThree((state) => state.camera) as THREE.OrthographicCamera;
  const invalidate = useThree((state) => state.invalidate);

  useEffect(() => {
    camera.zoom = width / BUTTON_W;
    camera.position.set(0, 3.4, 14);
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
    invalidate();
  }, [camera, width, invalidate]);

  // 挂载即播放：提交后积木从四周飞来，拼成按钮的边框
  useEffect(() => {
    if (prefersReducedMotion()) {
      assembly.setProgress(1);
      invalidate();
      return;
    }
    const proxy = { p: 0 };
    const tween = gsap.to(proxy, {
      p: 1,
      duration: assembly.duration,
      ease: "none",
      onUpdate: () => {
        assembly.setProgress(proxy.p);
        invalidate();
      },
    });
    return () => {
      tween.kill();
    };
  }, [assembly, invalidate]);

  return (
    <>
      <ambientLight intensity={0.6} />
      <directionalLight intensity={1.6} position={[4, 9, 12]} />
      <Environment frames={1} resolution={64}>
        <color attach="background" args={["#e4e4e0"]} />
        <Lightformer form="rect" intensity={3} position={[0, 6, -8]} scale={[16, 8, 1]} />
        <Lightformer
          form="ring"
          intensity={2}
          position={[0, 10, 0]}
          rotation-x={Math.PI / 2}
          scale={8}
        />
      </Environment>
      <BrickField pickable={false} pieces={pieces} shadows={false} states={states} />
    </>
  );
}

/** 提交按钮周围的积木边框：提交时触发拼装动画 */
export default function BrickFrame({ width, height }: { width: number; height: number }) {
  return (
    <LazyCanvas
      camera={{ position: [0, 3.4, 14], zoom: 20, near: 0.1, far: 60 }}
      className="pointer-events-none absolute -inset-9"
      frameloop="demand"
      orthographic
      rootMargin="0px"
    >
      <Frame height={height} width={width} />
    </LazyCanvas>
  );
}
