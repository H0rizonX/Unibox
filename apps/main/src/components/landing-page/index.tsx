"use client";

import type React from "react";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";

// 各国语言的“你好”列表
const greetings = [
  "你好",
  "Hello",
  "Bonjour",
  "Hola",
  "こんにちは",
  "안녕하세요",
  "Ciao",
  "Hallo",
  "Olá",
  "Здравствуйте",
];

// Landing 展示时长与滑出时长
const LANDING_DURATION = 2000;
const EXIT_DURATION = 0.7;

interface LandingPageProps {
  /** 滑出动画结束后触发，由父组件切换到首页 */
  onComplete?: () => void;
}

const LandingPage: React.FC<LandingPageProps> = ({ onComplete }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const exitTweenRef = useRef<gsap.core.Tween | null>(null);

  useEffect(() => {
    // 问候语切换
    const interval = setInterval(() => {
      setCurrentIndex((prevIndex) => (prevIndex + 1) % greetings.length);
    }, 200);

    // 约 2 秒后整页向上滑出，露出首页
    const timer = window.setTimeout(() => {
      if (!containerRef.current) {
        onComplete?.();
        return;
      }

      exitTweenRef.current = gsap.to(containerRef.current, {
        yPercent: -100,
        duration: EXIT_DURATION,
        ease: "power3.inOut",
        onComplete: () => onComplete?.(),
      });
    }, LANDING_DURATION);

    return () => {
      clearInterval(interval);
      window.clearTimeout(timer);
      exitTweenRef.current?.kill();
    };
  }, [onComplete]);

  return (
    <div
      className="fixed inset-0 z-50 flex w-full items-center justify-center overflow-hidden bg-black text-white"
      ref={containerRef}
    >
      <div className="w-[320px] text-left md:w-[580px]">
        <h1 className="text-3xl font-extrabold tracking-widest md:text-6xl">
          <span className="drop-shadow-[0_0_20px_rgba(255,255,255,0.8)]">
            · {greetings[currentIndex]}
          </span>
        </h1>
      </div>
    </div>
  );
};

export default LandingPage;
