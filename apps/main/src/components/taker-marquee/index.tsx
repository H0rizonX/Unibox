"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { type CSSProperties, useEffect, useRef, useState } from "react";
import type { Taker } from "@/lib/takers";
import "./styles.css";

gsap.registerPlugin(ScrollTrigger);

type Filter = "all" | "open" | "short";

const FILTERS: Array<{ value: Filter; label: string }> = [
  { value: "all", label: "全部" },
  { value: "open", label: "正在接单" },
  { value: "short", label: "队列最短" },
];

const QUEUE_LIMIT = 5;

const TakerCard = ({ taker, tabIndex }: { taker: Taker; tabIndex?: number }) => {
  const open = taker.status === "接单中";
  const ratio = Math.min((taker.queue.length / QUEUE_LIMIT) * 100, 100);
  const printing = taker.queue.find((item) => item.status === "打印中");

  return (
    <Link
      className="tk-card night-glass"
      href={`/queue?taker=${taker.id}`}
      style={{ "--accent": taker.accent } as CSSProperties}
      tabIndex={tabIndex}
    >
      <div className="tk-card__head">
        <span className="tk-avatar">{taker.initial}</span>
        <div>
          <p className="tk-name">{taker.name}</p>
          <p className="tk-tagline">{taker.tagline}</p>
        </div>
      </div>

      <span className="tk-status">
        <span className={`tk-dot${open ? " is-open" : ""}`} />
        {taker.status} · 约 {taker.avgWaitHours}h 可排
      </span>

      <p className="tk-now">
        {printing ? (
          <>
            打印中：<b>{printing.modelName}</b> · {printing.eta}
          </>
        ) : (
          <>空闲中 · 现在下单可直接排上</>
        )}
      </p>

      <div>
        <div className="tk-queue__row">
          <span className="night-meta">排队</span>
          <span className="tk-queue__num">
            {taker.queue.length}
            <em>/{QUEUE_LIMIT}</em>
          </span>
        </div>
        <div className="tk-bar">
          <span style={{ width: `${ratio}%` }} />
        </div>
      </div>

      <dl className="tk-specs">
        <div>
          <dt>设备</dt>
          <dd>{taker.printers.join(" / ")}</dd>
        </div>
        <div>
          <dt>材料</dt>
          <dd>{taker.materials.join(" / ")}</dd>
        </div>
        <div>
          <dt>单价</dt>
          <dd>{taker.pricePerGram}</dd>
        </div>
      </dl>

      <div className="tk-foot">
        <span className="night-meta">
          {taker.city} · 评分 {taker.rating}
        </span>
        <span className="tk-go">
          查看队列
          <ArrowUpRight className="size-3.5" strokeWidth={1.5} />
        </span>
      </div>
    </Link>
  );
};

/** 接单者跑马灯：两段完全相同的卡片组成无缝循环，悬停暂停；滚动时标题与卡片带视差 */
const TakerMarquee = ({ takers }: { takers: Taker[] }) => {
  const [filter, setFilter] = useState<Filter>("all");
  const section = useRef<HTMLElement>(null);

  const visible =
    filter === "open"
      ? takers.filter((taker) => taker.status === "接单中")
      : filter === "short"
        ? [...takers].sort((a, b) => a.queue.length - b.queue.length)
        : takers;

  // 滚动视差：标题上浮入场，卡片奇偶交错上下漂移，形成纵深
  // biome-ignore lint/correctness/useExhaustiveDependencies: 筛选变化会重建卡片 DOM，需要重新绑定 ScrollTrigger
  useEffect(() => {
    const root = section.current;
    if (!root) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".tk-head",
        { y: 56, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          ease: "none",
          scrollTrigger: { trigger: root, start: "top 88%", end: "top 45%", scrub: true },
        },
      );
      gsap.fromTo(
        ".tk-marquee",
        { y: 80, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          ease: "none",
          scrollTrigger: { trigger: root, start: "top 80%", end: "top 35%", scrub: true },
        },
      );
      gsap.to(".tk-item", {
        y: (index: number) => (index % 2 === 0 ? -44 : 44),
        ease: "none",
        scrollTrigger: { trigger: root, start: "top bottom", end: "bottom top", scrub: true },
      });
    }, root);
    return () => ctx.revert();
  }, [filter]);

  return (
    <section className="tk-section" id="takers" ref={section}>
      <div className="tk-head">
        <div>
          <p className="night-meta">实时 · {visible.length} 位接单者</p>
          <h2 className="tk-title">正在接单的人</h2>
        </div>
        <div className="tk-filters">
          {FILTERS.map((item) => (
            <button
              className={`tk-filter${filter === item.value ? " is-active" : ""}`}
              key={item.value}
              onClick={() => setFilter(item.value)}
              type="button"
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div className="tk-marquee">
        <div
          className="marquee-track marquee-track--forward tk-track"
          key={filter}
          style={{ "--marquee-duration": "42s" } as CSSProperties}
        >
          {[0, 1].map((half) => (
            <div aria-hidden={half === 1} className="tk-half" key={half}>
              {visible.map((taker) => (
                <div className="tk-item" key={`${half}-${taker.id}`}>
                  <TakerCard taker={taker} tabIndex={half === 1 ? -1 : undefined} />
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>

      <p className="night-meta tk-note">以上为演示数据 · 点击卡片查看该接单者的公开队列</p>
    </section>
  );
};

export default TakerMarquee;
