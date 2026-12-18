"use client";

import { type ThreeEvent, useFrame } from "@react-three/fiber";
import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { getPieceGeometry } from "@/lib/lego/geometry";
import { getBrickMaterial } from "@/lib/lego/materials";
import { type PieceDef, type PieceState, damp, springStep } from "@/lib/lego/pieces";

export interface BrickFieldProps {
  pieces: PieceDef[];
  /** 与 pieces 一一对应的可变状态数组，由 GSAP 或物理逻辑写入 */
  states: PieceState[];
  onHover?: (index: number | null) => void;
  onSelect?: (index: number, event: ThreeEvent<PointerEvent>) => void;
  onGrab?: (index: number, event: ThreeEvent<PointerEvent>) => void;
  /** 是否驱动悬停上浮 / 旋转 / 弹跳弹簧 */
  spring?: boolean;
  shadows?: boolean;
  /** 拾取代理开关（只读展示时可关闭） */
  pickable?: boolean;
}

interface Group {
  key: string;
  indices: number[];
  geometry: THREE.BufferGeometry;
  dims: THREE.Vector3;
}

/**
 * 实例化积木渲染器。
 * - 相同几何的积木合并为一个 InstancedMesh，颜色走 instanceColor；
 * - 每帧从 states 写入矩阵，不创建/销毁任何 Mesh；
 * - 拾取用不可见的单位立方体代理（12 个三角面），避免对高面数积木做射线检测。
 */
export function BrickField({
  pieces,
  states,
  onHover,
  onSelect,
  onGrab,
  spring = true,
  shadows = true,
  pickable = true,
}: BrickFieldProps) {
  const groups = useMemo<Group[]>(() => {
    const map = new Map<string, number[]>();
    pieces.forEach((piece, index) => {
      const list = map.get(piece.geometry);
      if (list) list.push(index);
      else map.set(piece.geometry, [index]);
    });
    return [...map.entries()].map(([key, indices]) => {
      const piece = getPieceGeometry(key);
      return {
        key,
        indices,
        geometry: piece.geometry,
        dims: new THREE.Vector3(...piece.dims),
      };
    });
  }, [pieces]);

  const meshRefs = useRef<Array<THREE.InstancedMesh | null>>([]);
  const proxyRefs = useRef<Array<THREE.InstancedMesh | null>>([]);
  const material = useMemo(() => getBrickMaterial(), []);
  const proxyGeometry = useMemo(() => new THREE.BoxGeometry(1, 1, 1), []);
  const proxyMaterial = useMemo(() => new THREE.MeshBasicMaterial({ visible: false }), []);

  useLayoutEffect(() => {
    const color = new THREE.Color();
    groups.forEach((group, groupIndex) => {
      const mesh = meshRefs.current[groupIndex];
      if (!mesh) return;
      group.indices.forEach((pieceIndex, instanceIndex) => {
        mesh.setColorAt(instanceIndex, color.set(pieces[pieceIndex].color));
      });
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
      mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      // 实例每帧都在移动：手动给一个足够大的包围球，避免射线检测使用过期的缓存包围球
      mesh.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e5);
      const proxy = proxyRefs.current[groupIndex];
      if (proxy) {
        proxy.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
        proxy.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e5);
      }
    });
  }, [groups, pieces]);

  const scratch = useMemo(
    () => ({
      matrix: new THREE.Matrix4(),
      quaternion: new THREE.Quaternion(),
      euler: new THREE.Euler(),
      position: new THREE.Vector3(),
      scale: new THREE.Vector3(),
    }),
    [],
  );

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const { matrix, quaternion, euler, position, scale } = scratch;

    for (let i = 0; i < states.length; i++) {
      const state = states[i];
      if (!spring) continue;
      state.lift = damp(state.lift, state.liftTarget, 12, dt);
      state.spin = damp(state.spin, state.spinTarget, 9, dt);
      if (state.bounce !== 0 || state.bounceVel !== 0) {
        const [value, velocity] = springStep(state.bounce, state.bounceVel, 260, 13, dt);
        if (Math.abs(value) < 0.0008 && Math.abs(velocity) < 0.01) {
          state.bounce = 0;
          state.bounceVel = 0;
        } else {
          state.bounce = value;
          state.bounceVel = velocity;
        }
      }
    }

    for (let g = 0; g < groups.length; g++) {
      const group = groups[g];
      const mesh = meshRefs.current[g];
      const proxy = proxyRefs.current[g];
      if (!mesh) continue;

      for (let j = 0; j < group.indices.length; j++) {
        const state = states[group.indices[j]];
        euler.set(state.rx, state.ry + state.spin, state.rz);
        quaternion.setFromEuler(euler);
        position.set(state.x, state.y + state.lift + state.bounce, state.z);
        scale.set(state.sx, state.sy, state.sz);
        matrix.compose(position, quaternion, scale);
        mesh.setMatrixAt(j, matrix);

        if (proxy) {
          scale.multiply(group.dims);
          matrix.compose(position, quaternion, scale);
          proxy.setMatrixAt(j, matrix);
        }
      }

      mesh.instanceMatrix.needsUpdate = true;
      if (proxy) proxy.instanceMatrix.needsUpdate = true;
    }
  });

  const handleOver = (group: Group) => (event: ThreeEvent<PointerEvent>) => {
    if (!onHover || event.instanceId === undefined) return;
    event.stopPropagation();
    onHover(group.indices[event.instanceId]);
  };

  const handleOut = (event: ThreeEvent<PointerEvent>) => {
    if (!onHover) return;
    event.stopPropagation();
    onHover(null);
  };

  const handleClick = (group: Group) => (event: ThreeEvent<PointerEvent>) => {
    if (!onSelect || event.instanceId === undefined) return;
    event.stopPropagation();
    onSelect(group.indices[event.instanceId], event);
  };

  const handleDown = (group: Group) => (event: ThreeEvent<PointerEvent>) => {
    if (!onGrab || event.instanceId === undefined) return;
    event.stopPropagation();
    onGrab(group.indices[event.instanceId], event);
  };

  return (
    <group>
      {groups.map((group, index) => (
        <instancedMesh
          args={[group.geometry, material, group.indices.length]}
          castShadow={shadows}
          frustumCulled={false}
          key={group.key}
          receiveShadow={shadows}
          ref={(node) => {
            meshRefs.current[index] = node;
          }}
        />
      ))}

      {pickable &&
        groups.map((group, index) => (
          // biome-ignore lint/a11y/noStaticElementInteractions: 3D 拾取代理，键盘用户有 DOM 降级路径
          <instancedMesh
            args={[proxyGeometry, proxyMaterial, group.indices.length]}
            frustumCulled={false}
            key={`proxy-${group.key}`}
            onClick={onSelect ? handleClick(group) : undefined}
            onPointerDown={onGrab ? handleDown(group) : undefined}
            onPointerOut={onHover ? handleOut : undefined}
            onPointerOver={onHover ? handleOver(group) : undefined}
            ref={(node) => {
              proxyRefs.current[index] = node;
            }}
          />
        ))}
    </group>
  );
}
