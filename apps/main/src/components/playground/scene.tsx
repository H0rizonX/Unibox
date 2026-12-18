"use client";

import { useCursor } from "@react-three/drei";
import { type ThreeEvent, useFrame, useThree } from "@react-three/fiber";
import {
  CuboidCollider,
  Physics,
  type RapierRigidBody,
  RigidBody,
  useRapier,
} from "@react-three/rapier";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { SnapRings, type SnapRingsHandle } from "@/components/lego/snap-rings";
import { StudioLighting } from "@/components/lego/studio-lighting";
import {
  DRAG_HEIGHT,
  type PlaygroundBrick,
  SOCKETS,
  SNAP_RADIUS,
  type Socket,
} from "@/lib/data/playground";
import { gsap } from "@/lib/gsap";
import { brickKey, getPieceDims, getPieceGeometry } from "@/lib/lego/geometry";
import { getBrickMaterial } from "@/lib/lego/materials";

const materialCache = new Map<string, THREE.MeshPhysicalMaterial>();

function materialFor(color: string) {
  const cached = materialCache.get(color);
  if (cached) return cached;
  const material = getBrickMaterial().clone();
  material.color.set(color);
  materialCache.set(color, material);
  return material;
}

interface SceneProps {
  bricks: PlaygroundBrick[];
  onProgress: (placed: number, total: number) => void;
}

interface DragState {
  id: string | null;
  offset: THREE.Vector3;
  target: THREE.Vector3;
  startX: number;
  startY: number;
  startTime: number;
  moved: number;
  hint: string | null;
}

function FitCamera() {
  const camera = useThree((state) => state.camera) as THREE.PerspectiveCamera;
  const size = useThree((state) => state.size);

  // 按画布宽高比反推机位：窄屏时拉远，保证积木区完整可见
  useEffect(() => {
    const aspect = size.width / Math.max(size.height, 1);
    const vFov = (camera.fov * Math.PI) / 180;
    const hFov = 2 * Math.atan(Math.tan(vFov / 2) * aspect);
    const fitWidth = aspect < 1 ? 17 : 23;
    const distance = Math.max(15, fitWidth / 2 / Math.tan(hFov / 2));
    camera.position.set(0, distance * 0.86, distance * 0.95);
    camera.lookAt(0, 0, -0.6);
    camera.updateProjectionMatrix();
  }, [camera, size]);

  return null;
}

function Scene({ bricks, onProgress }: SceneProps) {
  const { rapier } = useRapier();
  const bodies = useRef<Record<string, RapierRigidBody | null>>({});
  const rings = useRef<SnapRingsHandle>(null);
  const [dragging, setDragging] = useState(false);
  const [hintId, setHintId] = useState<string | null>(null);
  const [placedIds, setPlacedIds] = useState<string[]>([]);
  const [hovered, setHovered] = useState(false);
  useCursor(hovered || dragging, dragging ? "grabbing" : "grab");

  const placed = useRef(new Set<string>());
  const snapped = useRef(new Set<string>());
  const hoveredId = useRef<string | null>(null);
  const hoverBaseY = useRef<Record<string, number>>({});
  const cursor = useRef(new THREE.Vector3());
  const cursorMovedAt = useRef(0);
  const drag = useRef<DragState>({
    id: null,
    offset: new THREE.Vector3(),
    target: new THREE.Vector3(),
    startX: 0,
    startY: 0,
    startTime: 0,
    moved: 0,
    hint: null,
  });

  const brickById = useMemo(
    () => Object.fromEntries(bricks.map((brick) => [brick.id, brick])),
    [bricks],
  );

  const ground = useMemo(() => getPieceGeometry(brickKey(20, 14, 1)), []);
  const groundMaterial = useMemo(() => materialFor("#F4F4F1"), []);
  const levelRotation = useMemo(() => new THREE.Quaternion(), []);

  const findSocket = (geometry: string, point: THREE.Vector3): Socket | null => {
    let best: Socket | null = null;
    let bestDistance = SNAP_RADIUS;
    for (const socket of SOCKETS) {
      if (placed.current.has(socket.id) || socket.geometry !== geometry) continue;
      const distance = Math.hypot(socket.position[0] - point.x, socket.position[2] - point.z);
      if (distance < bestDistance) {
        best = socket;
        bestDistance = distance;
      }
    }
    return best;
  };

  const endDrag = () => {
    const state = drag.current;
    const id = state.id;
    if (!id) return;
    const body = bodies.current[id];
    state.id = null;
    setDragging(false);

    const brick = brickById[id];
    const socket = state.hint ? SOCKETS.find((item) => item.id === state.hint) : null;
    state.hint = null;
    setHintId(null);

    if (!body || !brick) return;

    // 点击（没有明显拖动）：弹跳
    if (state.moved < 6 && performance.now() - state.startTime < 320) {
      body.setBodyType(rapier.RigidBodyType.Dynamic, true);
      body.setGravityScale(1, true);
      body.applyImpulse({ x: 0, y: body.mass() * 6.5, z: 0 }, true);
      body.applyTorqueImpulse(
        { x: (Math.random() - 0.5) * 0.4, y: (Math.random() - 0.5) * 0.4, z: 0 },
        true,
      );
      return;
    }

    // 匹配到拼接位：吸附并固定
    if (socket) {
      const from = body.translation();
      const proxy = { t: 0 };
      gsap.to(proxy, {
        t: 1,
        duration: 0.32,
        ease: "power3.out",
        onUpdate: () => {
          body.setNextKinematicTranslation({
            x: from.x + (socket.position[0] - from.x) * proxy.t,
            y: from.y + (socket.position[1] - from.y) * proxy.t,
            z: from.z + (socket.position[2] - from.z) * proxy.t,
          });
          body.setNextKinematicRotation(levelRotation);
        },
        onComplete: () => {
          body.setBodyType(rapier.RigidBodyType.Fixed, true);
          body.setTranslation(
            { x: socket.position[0], y: socket.position[1], z: socket.position[2] },
            true,
          );
          body.setRotation(levelRotation, true);
          snapped.current.add(id);
          placed.current.add(socket.id);
          setPlacedIds([...placed.current]);
          rings.current?.emit(socket.position[0], socket.position[1] - 0.6, socket.position[2]);
          const total = SOCKETS.length;
          onProgress(placed.current.size, total);

          // 全部拼装完成：剩余积木一起跳一下
          if (placed.current.size === total) {
            for (const other of bricks) {
              const otherBody = bodies.current[other.id];
              if (!otherBody || snapped.current.has(other.id)) continue;
              otherBody.applyImpulse({ x: 0, y: otherBody.mass() * 5, z: 0 }, true);
            }
          }
        },
      });
      return;
    }

    // 普通松手：恢复物理，交回重力
    body.setBodyType(rapier.RigidBodyType.Dynamic, true);
    body.setGravityScale(1, true);
  };

  // 松手可能发生在画布之外，用全局监听兜底
  // biome-ignore lint/correctness/useExhaustiveDependencies: endDrag 读取的都是 ref 与稳定回调
  useEffect(() => {
    if (!dragging) return;
    const onUp = () => endDrag();
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    return () => {
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
    };
  }, [dragging]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const state = drag.current;
    const now = performance.now();

    // 拖拽：运动学刚体跟随指针，并检测是否靠近匹配的拼接位
    if (state.id) {
      const body = bodies.current[state.id];
      if (body) {
        state.target.y = THREE.MathUtils.damp(state.target.y, DRAG_HEIGHT, 12, dt);
        body.setNextKinematicTranslation(state.target);
        body.setNextKinematicRotation(levelRotation);
        const brick = brickById[state.id];
        const socket = brick ? findSocket(brick.geometry, state.target) : null;
        const nextHint = socket?.id ?? null;
        if (nextHint !== state.hint) {
          state.hint = nextHint;
          setHintId(nextHint);
        }
      }
    }

    for (const brick of bricks) {
      const body = bodies.current[brick.id];
      if (!body || snapped.current.has(brick.id) || state.id === brick.id) continue;
      const isHovered = hoveredId.current === brick.id;

      // 悬停：上浮并轻微旋转
      if (isHovered) {
        const baseY = hoverBaseY.current[brick.id] ?? body.translation().y;
        const translation = body.translation();
        body.setGravityScale(0, true);
        body.setLinvel({ x: 0, y: (baseY + 0.9 - translation.y) * 8, z: 0 }, true);
        body.setAngvel({ x: 0.25, y: 1.3, z: 0.15 }, true);
        continue;
      }

      // 指针靠近：轻微避让
      if (now - cursorMovedAt.current < 140) {
        const translation = body.translation();
        const dx = translation.x - cursor.current.x;
        const dz = translation.z - cursor.current.z;
        const distance = Math.hypot(dx, dz);
        if (distance < 2.2 && distance > 0.05 && translation.y < 2.4) {
          const strength = (1 - distance / 2.2) * 0.5 * body.mass();
          body.applyImpulse(
            { x: (dx / distance) * strength, y: strength * 0.25, z: (dz / distance) * strength },
            true,
          );
        }
      }
    }
  });

  const handleGrab = (brick: PlaygroundBrick) => (event: ThreeEvent<PointerEvent>) => {
    if (snapped.current.has(brick.id)) return;
    event.stopPropagation();
    const body = bodies.current[brick.id];
    if (!body) return;

    const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -DRAG_HEIGHT);
    const hit = new THREE.Vector3();
    if (!event.ray.intersectPlane(plane, hit)) return;

    const translation = body.translation();
    drag.current = {
      id: brick.id,
      offset: new THREE.Vector3(translation.x - hit.x, 0, translation.z - hit.z),
      target: new THREE.Vector3(translation.x, translation.y, translation.z),
      startX: event.clientX,
      startY: event.clientY,
      startTime: performance.now(),
      moved: 0,
      hint: null,
    };
    hoveredId.current = null;
    body.setBodyType(rapier.RigidBodyType.KinematicPositionBased, true);
    body.setGravityScale(0, true);
    body.setLinvel({ x: 0, y: 0, z: 0 }, true);
    body.setAngvel({ x: 0, y: 0, z: 0 }, true);
    setDragging(true);
  };

  return (
    <>
      <FitCamera />
      <StudioLighting shadowOpacity={0.26} shadowScale={26} shadowY={0.01} />

      {/* 地面：固定刚体 + 四周隐形围栏，积木不会掉出画面 */}
      <RigidBody colliders={false} type="fixed">
        <CuboidCollider args={[10, 0.25, 7]} position={[0, -0.25, 0]} />
        <CuboidCollider args={[10, 3, 0.25]} position={[0, 3, -7.25]} />
        <CuboidCollider args={[10, 3, 0.25]} position={[0, 3, 7.25]} />
        <CuboidCollider args={[0.25, 3, 7]} position={[-10.25, 3, 0]} />
        <CuboidCollider args={[0.25, 3, 7]} position={[10.25, 3, 0]} />
        <mesh
          geometry={ground.geometry}
          material={groundMaterial}
          position={[0, -0.2, 0]}
          receiveShadow
        />
      </RigidBody>

      {/* 拼接位提示：匹配时高亮 */}
      {SOCKETS.map((socket) => {
        if (placedIds.includes(socket.id)) return null;
        const piece = getPieceGeometry(socket.geometry);
        const hinted = hintId === socket.id;
        return (
          <mesh
            geometry={piece.geometry}
            key={socket.id}
            position={socket.position}
            scale={hinted ? 1.04 : 1}
          >
            <meshBasicMaterial
              color={hinted ? "#E3000B" : "#111111"}
              opacity={hinted ? 0.32 : 0.1}
              transparent
            />
          </mesh>
        );
      })}

      {bricks.map((brick) => {
        const piece = getPieceGeometry(brick.geometry);
        const [w, h, d] = getPieceDims(brick.geometry);
        return (
          <RigidBody
            angularDamping={0.6}
            canSleep
            colliders={false}
            friction={0.8}
            key={brick.id}
            linearDamping={0.2}
            position={brick.position}
            ref={(node) => {
              bodies.current[brick.id] = node;
            }}
            restitution={0.32}
          >
            <CuboidCollider args={[w / 2, h / 2, d / 2]} />
            <mesh
              castShadow
              geometry={piece.geometry}
              material={materialFor(brick.color)}
              onPointerDown={handleGrab(brick)}
              onPointerOut={() => {
                if (hoveredId.current === brick.id) {
                  hoveredId.current = null;
                  delete hoverBaseY.current[brick.id];
                  const body = bodies.current[brick.id];
                  body?.setGravityScale(1, true);
                  setHovered(false);
                }
              }}
              onPointerOver={(event) => {
                event.stopPropagation();
                if (drag.current.id || snapped.current.has(brick.id)) return;
                const body = bodies.current[brick.id];
                if (!body) return;
                hoveredId.current = brick.id;
                hoverBaseY.current[brick.id] = body.translation().y;
                setHovered(true);
              }}
              receiveShadow
            />
          </RigidBody>
        );
      })}

      {/* 拖拽平面：只在拖拽时接收指针移动 */}
      <mesh
        onPointerMove={(event) => {
          const state = drag.current;
          if (!state.id) return;
          state.moved = Math.max(
            state.moved,
            Math.abs(event.clientX - state.startX) + Math.abs(event.clientY - state.startY),
          );
          state.target.set(
            event.point.x + state.offset.x,
            DRAG_HEIGHT,
            event.point.z + state.offset.z,
          );
        }}
        position={[0, DRAG_HEIGHT, 0]}
        rotation-x={-Math.PI / 2}
        visible={dragging}
      >
        <planeGeometry args={[80, 80]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>

      {/* 地面指针平面：用于避让计算 */}
      <mesh
        onPointerMove={(event) => {
          cursor.current.copy(event.point);
          cursorMovedAt.current = performance.now();
        }}
        position={[0, 0.02, 0]}
        rotation-x={-Math.PI / 2}
      >
        <planeGeometry args={[40, 30]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>

      <SnapRings ref={rings} />
    </>
  );
}

export default function PlaygroundScene({ bricks, onProgress }: SceneProps) {
  return (
    <Physics gravity={[0, -14, 0]} timeStep={1 / 60}>
      <Scene bricks={bricks} onProgress={onProgress} />
    </Physics>
  );
}
