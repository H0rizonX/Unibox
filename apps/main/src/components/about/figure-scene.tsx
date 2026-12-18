"use client";

import { useCursor } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { BrickField } from "@/components/lego/brick-field";
import { IsoScene, piecesToIso } from "@/components/lego/iso";
import { LazyCanvas } from "@/components/lego/lazy-canvas";
import { StudioLighting } from "@/components/lego/studio-lighting";
import { LookAt } from "@/components/services/model-stage";
import { createAssembly } from "@/lib/lego/assembly";
import { type MinifigPart, buildMinifig } from "@/lib/lego/models";
import { createPieceStates } from "@/lib/lego/pieces";
import { pointer } from "@/lib/runtime";
import { aboutStore } from "./store";

function Figure() {
  const pieces = useMemo(() => buildMinifig({ idPrefix: "about" }), []);
  const states = useMemo(() => createPieceStates(pieces), [pieces]);
  const assembly = useMemo(
    () => createAssembly(pieces, states, { orderSpan: 1.5, pieceDuration: 1.2, seed: 5 }),
    [pieces, states],
  );
  const headIndices = useMemo(
    () =>
      pieces
        .map((piece, index) => (piece.group === "head" ? index : -1))
        .filter((index) => index >= 0),
    [pieces],
  );
  const pivot = useMemo(() => new THREE.Vector3(0, 3.65, 0), []);
  const scratch = useMemo(
    () => ({
      follow: new THREE.Quaternion(),
      base: new THREE.Quaternion(),
      euler: new THREE.Euler(),
      vector: new THREE.Vector3(),
    }),
    [],
  );
  const progressRef = useRef(-1);
  const activeRef = useRef<MinifigPart | null>(null);
  const [hovered, setHovered] = useState(false);
  useCursor(hovered);

  useEffect(() => {
    assembly.setProgress(aboutStore.get().progress);
  }, [assembly]);

  useFrame(() => {
    const { progress, activePart } = aboutStore.get();

    if (progress !== progressRef.current) {
      progressRef.current = progress;
      assembly.setProgress(progress);
    }

    // 选中的技能对应的部件轻微上浮
    if (activePart !== activeRef.current) {
      activeRef.current = activePart;
      pieces.forEach((piece, index) => {
        states[index].liftTarget = piece.group === activePart ? 0.32 : 0;
      });
    }

    // 头部跟随指针（拼装完成后才生效）
    const follow = Math.min(1, Math.max(0, (progress - 0.9) / 0.1));
    if (follow <= 0) return;

    const { follow: followQuat, base, euler, vector } = scratch;
    followQuat.setFromEuler(euler.set(-pointer.ny * 0.22 * follow, pointer.nx * 0.6 * follow, 0));

    for (const index of headIndices) {
      const piece = pieces[index];
      vector
        .set(piece.position[0] - pivot.x, piece.position[1] - pivot.y, piece.position[2] - pivot.z)
        .applyQuaternion(followQuat)
        .add(pivot);
      states[index].x = vector.x;
      states[index].y = vector.y;
      states[index].z = vector.z;

      base.setFromEuler(euler.set(piece.rotation[0], piece.rotation[1], piece.rotation[2]));
      base.premultiply(followQuat);
      euler.setFromQuaternion(base);
      states[index].rx = euler.x;
      states[index].ry = euler.y;
      states[index].rz = euler.z;
    }
  });

  return (
    <>
      <StudioLighting
        envResolution={128}
        shadowOpacity={0.3}
        shadowResolution={256}
        shadowScale={16}
        shadowY={-0.01}
      />
      <LookAt y={2.7} />
      <BrickField
        onHover={(index) => {
          const part = index === null ? null : (pieces[index].group as MinifigPart);
          aboutStore.set({ hoveredPart: part });
          setHovered(part !== null);
        }}
        onSelect={(index) => {
          aboutStore.set({ activePart: pieces[index].group as MinifigPart });
        }}
        pieces={pieces}
        states={states}
      />
    </>
  );
}

function FigureFallback() {
  const bricks = useMemo(() => piecesToIso(buildMinifig({ idPrefix: "about" })), []);
  return (
    <div className="flex h-full w-full items-center justify-center">
      <IsoScene bricks={bricks} className="h-full w-full p-8" scale={18} />
    </div>
  );
}

export default function FigureScene() {
  return (
    <LazyCanvas
      camera={{ position: [0, 3.4, 13.5], fov: 30, near: 0.5, far: 80 }}
      className="h-full w-full"
      fallback={<FigureFallback />}
      rootMargin="300px"
    >
      <Figure />
    </LazyCanvas>
  );
}
