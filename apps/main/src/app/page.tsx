import HomePage from "@/components/home-page";
import { HeroSection } from "@/components/space-hero";

export default function Home() {
  return (
    <>
      {/* 首屏：Three.js 驱动的 Dreamy Voxel Universe */}
      <HeroSection />
      {/* 首屏以下：接单列表与页脚 */}
      <HomePage />
    </>
  );
}
