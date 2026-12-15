"use client";

import { useMemo } from "react";
import { OrbitRings } from "../effects/orbit-rings";
import { CastleGlow } from "./castle";
import { FloatingIsland, type IslandOrbit } from "./floating-island";
import { buildIsland, type IslandBlueprint } from "./island-builder";

interface IslandConfig {
  id: string;
  position: [number, number, number];
  voxelSize: number;
  blueprint: IslandBlueprint;
  bob: { amplitude: number; speed: number; phase: number };
  lift?: number;
  sway?: number;
  orbit?: IslandOrbit;
  particles?: number;
  particleColor?: string;
  /** 窄屏 / 低性能设备上隐藏 */
  extra?: boolean;
  castle?: boolean;
}

const PLANET_ORBIT_CENTER: [number, number, number] = [2, -16, -70];

const ISLANDS: IslandConfig[] = [
  {
    // 视觉焦点：带童话城堡的主岛
    id: "castle",
    position: [5.5, 3.4, -31],
    voxelSize: 0.5,
    blueprint: {
      radius: 22,
      depth: 11,
      bump: 2,
      seed: 11,
      trees: 13,
      rocks: 6,
      flowers: 120,
      flatten: 15,
      castle: true,
      waterfall: { angle: 2.45, length: 8 },
    },
    bob: { amplitude: 0.26, speed: 0.42, phase: 0 },
    lift: 0.9,
    sway: 0.01,
    particles: 80,
    particleColor: "#ffe7b0",
    castle: true,
  },
  {
    id: "isle-b",
    position: [-10.9, 8.5, -46],
    voxelSize: 0.5,
    blueprint: {
      radius: 10,
      depth: 7,
      bump: 2,
      seed: 23,
      trees: 5,
      rocks: 3,
      flowers: 45,
      house: true,
      waterfall: { angle: 1.15, length: 6 },
    },
    bob: { amplitude: 0.4, speed: 0.55, phase: 1.4 },
    lift: 0.8,
    particles: 36,
  },
  {
    id: "isle-c",
    position: [20, 5.1, -36],
    voxelSize: 0.5,
    blueprint: { radius: 7, depth: 5, bump: 1, seed: 31, trees: 3, rocks: 2, flowers: 26 },
    bob: { amplitude: 0.5, speed: 0.62, phase: 2.6 },
    lift: 0.7,
    particles: 28,
    particleColor: "#bfe2ff",
  },
  {
    id: "isle-d",
    position: [2.1, -6, -26],
    voxelSize: 0.5,
    blueprint: {
      radius: 11,
      depth: 8,
      bump: 2,
      seed: 43,
      trees: 6,
      rocks: 4,
      flowers: 55,
      lantern: true,
      waterfall: { angle: 2.2, length: 9 },
    },
    bob: { amplitude: 0.34, speed: 0.48, phase: 3.9 },
    lift: 0.8,
    particles: 40,
  },
  {
    id: "isle-e",
    position: [-13.4, -11.1, -31],
    voxelSize: 0.5,
    blueprint: {
      radius: 8,
      depth: 6,
      bump: 1,
      seed: 57,
      trees: 4,
      rocks: 3,
      flowers: 30,
      house: true,
    },
    bob: { amplitude: 0.42, speed: 0.58, phase: 5.1 },
    lift: 0.7,
    particles: 30,
  },
  {
    id: "isle-f",
    position: [22, 2, -41],
    voxelSize: 0.5,
    blueprint: { radius: 9, depth: 6, bump: 2, seed: 61, trees: 4, rocks: 2, flowers: 36 },
    bob: { amplitude: 0.38, speed: 0.5, phase: 0.8 },
    lift: 0.75,
    particles: 32,
    particleColor: "#bfe2ff",
    extra: true,
  },
  {
    id: "isle-far",
    position: [-24, 15, -78],
    voxelSize: 0.5,
    blueprint: { radius: 8, depth: 6, bump: 1, seed: 71, trees: 4, rocks: 2, flowers: 24 },
    bob: { amplitude: 0.45, speed: 0.4, phase: 2.2 },
    lift: 0.9,
    particles: 24,
    extra: true,
  },
  {
    // 围绕星球缓慢公转的小岛
    id: "orbit-a",
    position: [17.9, 0.7, -32.6],
    voxelSize: 0.5,
    blueprint: { radius: 7, depth: 5, bump: 1, seed: 83, trees: 3, rocks: 2, flowers: 22 },
    bob: { amplitude: 0.3, speed: 0.6, phase: 1.3 },
    orbit: { center: PLANET_ORBIT_CENTER, radius: 44, speed: 0.04, phase: 1.2, tilt: 0.42 },
    lift: 0.7,
    particles: 24,
    extra: true,
  },
  {
    id: "orbit-b",
    position: [-32.3, -4, -53.2],
    voxelSize: 0.5,
    blueprint: { radius: 6, depth: 5, bump: 1, seed: 97, trees: 2, rocks: 2, flowers: 18 },
    bob: { amplitude: 0.3, speed: 0.66, phase: 4.2 },
    orbit: { center: PLANET_ORBIT_CENTER, radius: 40, speed: -0.03, phase: 2.6, tilt: 0.62 },
    lift: 0.7,
    particles: 20,
    particleColor: "#bfe2ff",
    extra: true,
  },
];

function IslandItem({ config, particleScale }: { config: IslandConfig; particleScale: number }) {
  const model = useMemo(() => buildIsland(config.blueprint), [config.blueprint]);
  const particles = Math.max(8, Math.round((config.particles ?? 40) * particleScale));

  return (
    <FloatingIsland
      id={config.id}
      model={model}
      voxelSize={config.voxelSize}
      position={config.position}
      bob={config.bob}
      lift={config.lift}
      sway={config.sway}
      orbit={config.orbit}
      particles={particles}
      particleColor={config.particleColor}
    >
      {config.castle && (
        <>
          <group position={[0, 1.4, 0]}>
            <OrbitRings radius={15} />
          </group>
          <CastleGlow y={(model.structureTop + 0.6) * config.voxelSize} size={config.voxelSize} />
        </>
      )}
    </FloatingIsland>
  );
}

interface IslandsProps {
  /** 是否显示次要岛屿 */
  extra: boolean;
  particleScale: number;
}

export function Islands({ extra, particleScale }: IslandsProps) {
  const list = useMemo(() => (extra ? ISLANDS : ISLANDS.filter((item) => !item.extra)), [extra]);
  return (
    <>
      {list.map((config) => (
        <IslandItem key={config.id} config={config} particleScale={particleScale} />
      ))}
    </>
  );
}

export const ISLAND_LABELS: Record<string, string> = {
  castle: "Castle Isle",
  "isle-b": "Waterfall Isle",
  "isle-c": "Blossom Rock",
  "isle-d": "Cascade Isle",
  "isle-e": "Lantern Cottage",
  "isle-f": "Cloud Drift",
  "isle-far": "Far Haven",
  "orbit-a": "Wanderer",
  "orbit-b": "Little Orbit",
};
