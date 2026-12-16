"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import "./styles.css";

export type NavKey = "home" | "explore" | "about" | "contact";

const NAV_ITEMS: Array<{ label: string; href: string; key: NavKey }> = [
  { label: "Home", href: "/", key: "home" },
  { label: "Explore", href: "/#takers", key: "explore" },
  { label: "About", href: "/#how", key: "about" },
  { label: "Contact", href: "/queue", key: "contact" },
];

interface SiteNavProps {
  active?: NavKey;
}

const CubeMark = () => (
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
);

/**
 * 全站唯一的导航：首屏导航的样式，固定在视口顶部。
 * 位于首屏之上时保持透明，滚动后变为深空玻璃吸顶。
 */
export function SiteNav({ active }: SiteNavProps) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const current = active ?? (pathname === "/queue" ? "contact" : "home");

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 48);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  return (
    <header className={`sn-nav sn-nav--fixed${scrolled ? " is-scrolled" : ""}`}>
      <Link className="sn-logo" href="/">
        <CubeMark />
        <span className="sn-logo__word">UNIBOX</span>
        <span className="sn-logo__tag">3d print match</span>
      </Link>

      <nav className="sn-links" aria-label="Primary">
        {NAV_ITEMS.map((item) => (
          <Link
            className={`sn-link${item.key === current ? " is-active" : ""}`}
            href={item.href}
            key={item.key}
          >
            {item.label}
          </Link>
        ))}
      </nav>

      <div className="sn-actions">
        <Link className="sn-cta" href="/queue">
          Get Started
          <span aria-hidden="true">→</span>
        </Link>
      </div>
    </header>
  );
}
