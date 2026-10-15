"use client";

import type React from "react";
import { useState, useEffect } from "react";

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

const LandingPage: React.FC = () => {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex((prevIndex) => (prevIndex + 1) % greetings.length);
    }, 200);

    return () => clearInterval(interval);
  }, []);

  return (
    // 1. 外层容器：让整个文本块在屏幕正中心（总体居中）
    <div className="w-full h-screen bg-black text-white flex items-center justify-center overflow-hidden">
      {/* 2. 内层容器：固定宽度并左对齐，确保圆点起始位置绝对稳定，文字向右延伸 */}
      <div className="w-[320px] md:w-[580px] text-left">
        <h1 className="text-3xl md:text-6xl font-extrabold tracking-widest">
          <span className="drop-shadow-[0_0_20px_rgba(255,255,255,0.8)]">
            · {greetings[currentIndex]}
          </span>
        </h1>
      </div>
    </div>
  );
};

export default LandingPage;
