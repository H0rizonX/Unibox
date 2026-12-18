"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Magnetic } from "@/components/motion/magnetic";

const NAV_ITEMS = [
  { label: "Services", href: "#services" },
  { label: "Queue", href: "#orders" },
  { label: "Work", href: "#work" },
  { label: "Playground", href: "#playground" },
  { label: "About", href: "#about" },
];

const BrickMark = () => (
  <svg aria-hidden="true" className="size-5" fill="none" viewBox="0 0 24 24">
    <rect fill="currentColor" height="11" rx="1.5" width="20" x="2" y="9" />
    <rect fill="currentColor" height="4" rx="1.2" width="5" x="4.5" y="5" />
    <rect fill="currentColor" height="4" rx="1.2" width="5" x="14.5" y="5" />
  </svg>
);

export default function SiteNav() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 32);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-500 ${
        scrolled
          ? "border-b border-black/5 bg-white/80 backdrop-blur-md"
          : "border-b border-transparent bg-transparent"
      }`}
    >
      <div className="lc-container flex h-20 items-center justify-between">
        <Link className="flex items-center gap-2.5" href="#top">
          <BrickMark />
          <span className="text-sm font-semibold tracking-[0.14em]">LEGO CREATOR</span>
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-9 md:flex">
          {NAV_ITEMS.map((item) => (
            <Link
              className="text-sm text-[var(--ink-2)] transition-colors hover:text-[var(--ink)]"
              href={item.href}
              key={item.href}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <Magnetic>
          <Link className="lc-btn !px-5 !py-2.5 !text-sm" href="#contact">
            Start a Project
          </Link>
        </Magnetic>
      </div>
    </header>
  );
}
