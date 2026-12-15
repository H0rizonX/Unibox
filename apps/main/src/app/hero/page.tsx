import type { Metadata } from "next";
import { HeroSection } from "@/components/space-hero";

export const metadata: Metadata = {
  title: "Dreamy Voxel Universe",
  description: "Explore a bigger world — 由 Three.js 驱动的沉浸式 3D 方块宇宙首屏",
};

export default function HeroPage() {
  return <HeroSection />;
}
