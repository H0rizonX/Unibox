"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef } from "react";
import "./styles.css";

gsap.registerPlugin(ScrollTrigger);

interface SiteFooterProps {
  backHref?: string;
  backLabel?: string;
}

/** 页脚：大号链接随滚动上浮出现 */
const SiteFooter = ({ backHref = "#takers", backLabel = "回到接单者 ↑" }: SiteFooterProps) => {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const node = root.current;
    if (!node) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".nf__cta",
        { y: 72, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          ease: "none",
          scrollTrigger: { trigger: node, start: "top 92%", end: "top 55%", scrub: true },
        },
      );
      gsap.fromTo(
        ".nf__meta",
        { opacity: 0 },
        {
          opacity: 1,
          ease: "none",
          scrollTrigger: { trigger: node, start: "top 75%", end: "top 45%", scrub: true },
        },
      );
    }, node);
    return () => ctx.revert();
  }, []);

  return (
    <footer className="nf" ref={root}>
      <Link className="nf__cta" href="/queue">
        <span>查看公开队列</span>
        <ArrowUpRight className="size-8 sm:size-10" strokeWidth={1.2} />
      </Link>
      <div className="nf__meta night-meta">
        <p>© 2026 unibox · 个人 3D 打印接单撮合</p>
        <Link href={backHref}>{backLabel}</Link>
      </div>
    </footer>
  );
};

export default SiteFooter;
