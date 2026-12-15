"use client";

import type { PointerEvent } from "react";

const LINKS = [
  { label: "Home", href: "#home" },
  { label: "Explore", href: "#explore" },
  { label: "About", href: "#about" },
  { label: "Contact", href: "#contact" },
] as const;

/** 阻止 UI 元素把指针事件冒泡给 3D 场景，避免在按钮上误触发悬停 */
const blockSceneEvents = (event: PointerEvent) => {
  event.stopPropagation();
};

export function Navigation() {
  return (
    <header className="vh-nav" data-vh-anim="nav">
      <a href="#home" className="vh-logo" onPointerOver={blockSceneEvents}>
        <svg viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <path
            d="M16 3 27 9.5v13L16 29 5 22.5v-13L16 3Z"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path
            d="M5 9.5 16 16l11-6.5M16 16v13"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          <path d="M16 6.6 21.4 9.7 16 12.8 10.6 9.7 16 6.6Z" fill="currentColor" />
        </svg>
        <span className="vh-sr-only">Home</span>
      </a>

      <nav className="vh-nav__links" aria-label="Primary">
        {LINKS.map((link, index) => (
          <a
            key={link.label}
            href={link.href}
            className={`vh-nav__link${index === 0 ? " is-active" : ""}`}
            onPointerOver={blockSceneEvents}
          >
            {link.label}
          </a>
        ))}
      </nav>

      <a href="#get-started" className="vh-nav__cta" onPointerOver={blockSceneEvents}>
        Get Started
        <span aria-hidden="true">→</span>
      </a>
    </header>
  );
}
