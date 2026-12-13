"use client";

import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import CoverArt from "@/components/cover-art";
import SiteHeader from "@/components/site-header";
import { takers } from "@/lib/takers";

type Filter = "all" | "open" | "short";

const filters: Array<{ value: Filter; label: string }> = [
  { value: "all", label: "全部" },
  { value: "open", label: "正在接单" },
  { value: "short", label: "队列最短" },
];

const steps = [
  { title: "挑人", desc: "看设备、材料、评价和队列长度，先找到合适的人。" },
  { title: "传模型", desc: "上传 STL / OBJ / 3MF，填好材料、层高与数量。" },
  { title: "排队收货", desc: "位次和预计时间公开，收货后再评价。" },
];

const guarantees = [
  { label: "无店家", desc: "全是个人接单者，不强制派单。" },
  { label: "队列公开", desc: "前面几单、还要多久，都能看到。" },
  { label: "价格透明", desc: "费用在下单前一次列清。" },
  { label: "模型保密", desc: "履约期可见，完成后删除。" },
];

const stats = [
  ["06", "位接单者在线"],
  ["3.2", "平均排队单量"],
  ["100%", "队列公开"],
];

const HomePage = () => {
  const [filter, setFilter] = useState<Filter>("all");

  const visibleTakers =
    filter === "open"
      ? takers.filter((taker) => taker.status === "接单中")
      : filter === "short"
        ? [...takers].sort((a, b) => a.queue.length - b.queue.length)
        : takers;

  const featured = takers[0];

  return (
    <main className="min-h-svh bg-[var(--paper)] text-[var(--ink)]">
      <SiteHeader active="home" />

      {/* Hero — a headline and a column of facts, nothing else competing */}
      <section className="border-b border-[var(--rule)]">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="flex items-center justify-between border-b border-[var(--rule)] py-3 font-mono text-[9px] uppercase tracking-[0.2em] text-[var(--ink-3)]">
            <span>unibox / 接单广场</span>
            <span className="hidden sm:inline">— 演示数据 / open queue —</span>
          </div>

          <div className="grid gap-12 py-14 lg:grid-cols-[1.35fr_0.65fr] lg:gap-16 lg:py-20">
            <div>
              <h1 className="font-serif text-[clamp(2.75rem,7vw,6.25rem)] font-normal leading-[1.02] tracking-[-0.02em]">
                把模型，
                <br />
                交给<span className="italic">有机器的人</span>。
              </h1>
              <p className="mt-10 max-w-lg text-[15px] leading-[1.9] text-[var(--ink-2)]">
                像约稿一样挑人：看设备、看作品、看队列。选好之后上传 STL，剩下的让他来打。
              </p>
              <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4">
                <Link
                  className="editorial-link inline-flex items-center gap-2 border-b border-[var(--ink)] pb-1 text-sm"
                  href="#takers"
                >
                  浏览接单者
                  <ArrowUpRight className="size-4" strokeWidth={1.5} />
                </Link>
                <Link
                  className="editorial-link inline-flex items-center gap-2 pb-1 text-sm text-[var(--ink-3)] hover:text-[var(--ink)]"
                  href="/queue"
                >
                  查看公开队列
                </Link>
              </div>
            </div>

            <div className="self-end lg:pl-8">
              <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-[var(--ink-3)]">
                at a glance
              </p>
              <dl className="mt-5 divide-y divide-[var(--rule)] border-y border-[var(--rule)]">
                {stats.map(([value, label]) => (
                  <div className="flex items-baseline justify-between gap-4 py-3" key={label}>
                    <dt className="font-serif text-2xl">{value}</dt>
                    <dd className="text-xs text-[var(--ink-3)]">{label}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-3 font-mono text-[9px] text-[var(--ink-3)]">以上为演示数据</p>
            </div>
          </div>
        </div>
      </section>

      {/* One selected taker — the only illustrated object on the page */}
      <section className="mx-auto max-w-7xl px-5 py-14 sm:px-8 sm:py-20">
        <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
          <div>
            <CoverArt accent={featured.accent} className="aspect-[4/3] w-full" seed={1} />
            <p className="mt-3 font-mono text-[9px] uppercase tracking-[0.2em] text-[var(--ink-3)]">
              fig. 01 / selected printer
            </p>
          </div>

          <div className="lg:pt-4">
            <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-[var(--ink-3)]">
              本期精选 / 01
            </p>
            <h2 className="mt-4 font-serif text-4xl sm:text-5xl">{featured.name}</h2>
            <p className="mt-3 font-serif text-xl italic text-[var(--ink-2)]">{featured.tagline}</p>

            <dl className="mt-8 divide-y divide-[var(--rule)] border-y border-[var(--rule)]">
              {[
                ["设备", featured.printers.join(" · ")],
                ["材料", featured.materials.join(" · ")],
                ["评分", String(featured.rating)],
                ["队列", `${featured.queue.length} / 5 单 · 约 ${featured.avgWaitHours}h`],
              ].map(([label, value]) => (
                <div className="grid grid-cols-[72px_1fr] gap-4 py-3" key={label}>
                  <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--ink-3)]">
                    {label}
                  </dt>
                  <dd className="text-sm text-[var(--ink-2)]">{value}</dd>
                </div>
              ))}
            </dl>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
              <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-[var(--ink-3)]">
                {featured.status} · {featured.city}
              </span>
              <Link
                className="editorial-link inline-flex items-center gap-2 border-b border-[var(--ink)] pb-1 text-sm"
                href={`/queue?taker=${featured.id}`}
              >
                选这位接单者
                <ArrowUpRight className="size-4" strokeWidth={1.5} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Index — rows for scanning, not a wall of cards */}
      <section className="border-y border-[var(--rule)] bg-[var(--surface)]" id="takers">
        <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8 sm:py-20">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-[var(--ink-3)]">
                index / 01—06
              </p>
              <h2 className="mt-3 font-serif text-3xl sm:text-4xl">接单者索引</h2>
              <p className="mt-3 max-w-lg text-sm leading-7 text-[var(--ink-2)]">
                每个人都有自己的机器、材料和节奏。挑一个合适的，再把模型交给他。
              </p>
            </div>
            <div className="flex flex-wrap gap-6">
              {filters.map((item) => (
                <button
                  className={`editorial-link pb-1 font-mono text-[10px] uppercase tracking-[0.14em] ${
                    filter === item.value
                      ? "border-b border-[var(--ink)] text-[var(--ink)]"
                      : "text-[var(--ink-3)] hover:text-[var(--ink)]"
                  }`}
                  key={item.value}
                  onClick={() => setFilter(item.value)}
                  type="button"
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-10 border-t border-[var(--rule-strong)]">
            {visibleTakers.map((taker, index) => (
              <Link
                className="group grid grid-cols-[auto_1fr_auto] items-start gap-4 border-b border-[var(--rule)] py-5 sm:grid-cols-[52px_1.35fr_1fr_auto] sm:items-baseline sm:gap-8"
                href={`/queue?taker=${taker.id}`}
                key={taker.id}
              >
                <span className="font-mono text-[10px] text-[var(--ink-3)]">
                  #{String(index + 1).padStart(2, "0")}
                </span>
                <div>
                  <h3 className="font-serif text-xl sm:text-2xl">{taker.name}</h3>
                  <p className="mt-1 font-serif text-sm italic text-[var(--ink-3)]">
                    {taker.tagline}
                  </p>
                  <p className="mt-2 font-mono text-[9px] text-[var(--ink-3)] sm:hidden">
                    评分 {taker.rating} · 队列 {taker.queue.length} 单 · 约 {taker.avgWaitHours}h
                  </p>
                </div>
                <p className="hidden text-xs leading-6 text-[var(--ink-2)] sm:block">
                  {taker.printers.join(" / ")}
                  <br />
                  {taker.materials.join(" / ")}
                </p>
                <div className="flex items-center gap-5 text-right sm:gap-8">
                  <div className="hidden sm:block">
                    <p className="font-serif text-lg">{taker.rating}</p>
                    <p className="font-mono text-[9px] text-[var(--ink-3)]">评分</p>
                  </div>
                  <div className="hidden sm:block">
                    <p className="font-serif text-lg">{taker.queue.length}</p>
                    <p className="font-mono text-[9px] text-[var(--ink-3)]">队列</p>
                  </div>
                  <div className="hidden sm:block">
                    <p className="font-serif text-lg">~{taker.avgWaitHours}h</p>
                    <p className="font-mono text-[9px] text-[var(--ink-3)]">等待</p>
                  </div>
                  <ArrowUpRight
                    className="size-4 text-[var(--ink-3)] transition-colors group-hover:text-[var(--ink)]"
                    strokeWidth={1.5}
                  />
                </div>
              </Link>
            ))}
          </div>
          <p className="mt-4 font-mono text-[9px] text-[var(--ink-3)]">以上为演示数据</p>
        </div>
      </section>

      {/* A short note, set as prose rather than three equal cards */}
      <section className="mx-auto max-w-7xl px-5 py-14 sm:px-8 sm:py-20" id="how">
        <div className="grid gap-10 lg:grid-cols-[0.4fr_1fr] lg:gap-16">
          <div>
            <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-[var(--ink-3)]">
              a brief note
            </p>
            <h2 className="mt-3 font-serif text-3xl">怎么玩</h2>
            <p className="mt-4 max-w-xs text-sm leading-7 text-[var(--ink-3)]">
              平台不替你做选择，只把信息和队列摊开。
            </p>
          </div>
          <div className="border-t border-[var(--rule-strong)]">
            {steps.map((step, index) => (
              <div
                className="grid gap-2 border-b border-[var(--rule)] py-6 sm:grid-cols-[60px_180px_1fr] sm:items-baseline"
                key={step.title}
              >
                <span className="font-mono text-[10px] text-[var(--ink-3)]">0{index + 1}</span>
                <h3 className="font-serif text-xl">{step.title}</h3>
                <p className="text-sm leading-7 text-[var(--ink-2)]">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-y border-[var(--rule)]" id="why">
        <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8">
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {guarantees.map((item) => (
              <div className="border-t border-[var(--rule)] pt-4" key={item.label}>
                <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-[var(--ink-3)]">
                  {item.label}
                </p>
                <p className="mt-3 text-sm leading-7 text-[var(--ink-2)]">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Closing line, not a call-to-action panel */}
      <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-24">
        <div className="flex flex-wrap items-end justify-between gap-8 border-b border-[var(--rule-strong)] pb-10">
          <h2 className="max-w-2xl font-serif text-3xl italic leading-[1.25] sm:text-5xl">
            下一次打印，
            <br />
            别再自己找人问了。
          </h2>
          <Link
            className="editorial-link inline-flex items-center gap-2 border-b border-[var(--ink)] pb-1 text-sm"
            href="/queue"
          >
            开始找接单者
            <ArrowUpRight className="size-4" strokeWidth={1.5} />
          </Link>
        </div>
      </section>

      <footer className="border-t border-[var(--rule)]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-8 font-mono text-[9px] uppercase tracking-[0.16em] text-[var(--ink-3)] sm:px-8">
          <p>© 2026 unibox · personal 3d print match</p>
          <div className="flex flex-wrap gap-6">
            <Link className="editorial-link hover:text-[var(--ink)]" href="#takers">
              接单者
            </Link>
            <Link className="editorial-link hover:text-[var(--ink)]" href="/queue">
              公开队列
            </Link>
            <Link className="editorial-link hover:text-[var(--ink)]" href="#how">
              怎么玩
            </Link>
          </div>
        </div>
      </footer>
    </main>
  );
};

export default HomePage;
