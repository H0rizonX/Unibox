"use client";

import { useCallback, useEffect, useState } from "react";
import HomePage from "@/components/home-page";
import LandingPage from "@/components/landing-page";

export default function Home() {
  const [showLanding, setShowLanding] = useState(true);

  const handleLandingComplete = useCallback(() => {
    setShowLanding(false);
  }, []);

  // Landing 显示期间锁定页面滚动
  useEffect(() => {
    document.body.style.overflow = showLanding ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [showLanding]);

  return (
    <>
      <HomePage />
      {showLanding && <LandingPage onComplete={handleLandingComplete} />}
    </>
  );
}
