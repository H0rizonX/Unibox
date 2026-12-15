"use client";

import type { PointerEvent } from "react";

const blockSceneEvents = (event: PointerEvent) => {
  event.stopPropagation();
};

export function HeroContent() {
  return (
    <div className="vh-hero">
      <h1 className="vh-title">
        <span className="vh-title__line">
          <span className="vh-title__inner" data-vh-anim="line1">
            Explore
          </span>
        </span>
        <span className="vh-title__line">
          <span className="vh-title__inner vh-title__inner--accent" data-vh-anim="line2">
            A Bigger World
          </span>
        </span>
      </h1>

      <p className="vh-subtitle" data-vh-anim="subtitle">
        Build. Play. Discover.
      </p>

      <div className="vh-actions">
        <button
          type="button"
          className="vh-play"
          data-vh-anim="play"
          aria-label="Watch trailer"
          onPointerOver={blockSceneEvents}
        >
          <svg viewBox="0 0 14 14" aria-hidden="true">
            <path d="M3 1.5v11l9-5.5-9-5.5Z" fill="currentColor" />
          </svg>
        </button>
        <button
          type="button"
          className="vh-trailer"
          data-vh-anim="trailer"
          onPointerOver={blockSceneEvents}
        >
          Watch Trailer
        </button>
      </div>
    </div>
  );
}
