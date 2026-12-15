"use client";

import { useEffect, useRef } from "react";
import { ISLAND_LABELS } from "../islands/islands";
import { heroAnchors, heroStore, useHeroStore } from "../store";

/**
 * 跟随 3D 锚点的 HTML 提示层：
 * 星球 "Explore"、宇航员互动提示与介绍气泡、岛屿名称，以及右侧分页圆点。
 */
export function Hud() {
  const hovered = useHeroStore((state) => state.hovered);
  const bubble = useHeroStore((state) => state.bubble);
  const planetAnchor = useRef<HTMLDivElement>(null);
  const astronautAnchor = useRef<HTMLDivElement>(null);
  const islandAnchor = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let frame = 0;
    const place = (node: HTMLDivElement | null, id: string, minY = 0) => {
      const anchor = heroAnchors[id];
      if (!node || !anchor) return;
      const y = Math.max(anchor.y, minY);
      node.style.transform = `translate3d(${anchor.x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
    };
    const update = () => {
      place(planetAnchor.current, "planet");
      place(astronautAnchor.current, "astronaut");
      // 岛屿标签不要被顶部导航栏遮挡
      place(islandAnchor.current, hovered ?? "", 118);
      frame = requestAnimationFrame(update);
    };
    frame = requestAnimationFrame(update);
    return () => cancelAnimationFrame(frame);
  }, [hovered]);

  const islandLabel = hovered ? ISLAND_LABELS[hovered] : undefined;

  return (
    <>
      <div className="vh-anchor" ref={planetAnchor}>
        <div className={`vh-tip${hovered === "planet" ? " is-visible" : ""}`}>
          <span className="vh-tip__dot" />
          Explore
        </div>
      </div>

      <div className="vh-anchor" ref={astronautAnchor}>
        <div className={`vh-tip${hovered === "astronaut" && !bubble ? " is-visible" : ""}`}>
          <span className="vh-tip__dot" />
          Click to say hi
        </div>
        <output className={`vh-bubble${bubble ? " is-visible" : ""}`}>
          <button
            type="button"
            className="vh-bubble__close"
            aria-label="Close"
            onClick={() => heroStore.set({ bubble: false })}
          >
            ×
          </button>
          <p className="vh-bubble__title">Hi, I&apos;m Nova</p>
          <p className="vh-bubble__text">
            A tiny explorer drifting through the Dreamy Voxel Universe. Hover an island, or click
            the planet to take a closer look.
          </p>
        </output>
      </div>

      <div className="vh-anchor" ref={islandAnchor}>
        <div className={`vh-tip vh-tip--island${islandLabel ? " is-visible" : ""}`}>
          {islandLabel}
        </div>
      </div>

      <div className="vh-dots" data-vh-anim="dots" aria-hidden="true">
        {[0, 1, 2, 3].map((index) => (
          <span key={index} className={index === 1 ? "is-active" : undefined} />
        ))}
      </div>
    </>
  );
}
