"use client";

import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import SiteHeader from "@/components/site-header";
import { takers } from "@/lib/takers";

type Filter = "all" | "open" | "short";

const filters: Array<{ value: Filter; label: string }> = [
  { value: "all", label: "全部" },
  { value: "open", label: "正在接单" },
  { value: "short", label: "队列最短" },
];

const HomePage = () => {
  const [filter, setFilter] = useState<Filter>("all");

  const visibleTakers =
    filter === "open"
      ? takers.filter((taker) => taker.status === "接单中")
      : filter === "short"
        ? [...takers].sort((a, b) => a.queue.length - b.queue.length)
        : takers;

  return (
    <main className="min-h-svh bg-[var(--paper)] text-[var(--ink)]">
      <SiteHeader active="home" />

      {/* Current takers — avatar + queue state, no platform introduction */}
      <section className="border-b border-[var(--rule)] bg-[var(--surface)]" id="takers">
        <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8 sm:py-20">
          <div className="flex flex-wrap items-end justify-between gap-6 border-b border-[var(--rule-strong)] pb-6">
            <div>
              <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-[var(--ink-3)]">
                live / now
              </p>
              <h2 className="mt-3 font-serif text-3xl sm:text-4xl">当前接单</h2>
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

          <div className="divide-y divide-[var(--rule)]">
            {visibleTakers.map((taker, index) => {
              const printing = taker.queue.find((item) => item.status === "打印中");
              const queueRatio = Math.min((taker.queue.length / 5) * 100, 100);
              return (
                <Link
                  className="group grid grid-cols-[auto_1fr_auto] gap-4 py-6 sm:grid-cols-[64px_1.4fr_1fr_auto] sm:gap-8"
                  href={`/queue?taker=${taker.id}`}
                  key={taker.id}
                >
                  {/* avatar */}
                  <div className="relative">
                    <span className="flex size-12 items-center justify-center rounded-full border border-[var(--rule-strong)] bg-[var(--paper)] font-serif text-xl sm:size-14">
                      {taker.initial}
                    </span>
                    {taker.status === "接单中" && (
                      <span className="absolute right-0 bottom-0 size-2.5 rounded-full border-2 border-[var(--surface)] bg-[var(--ink)]" />
                    )}
                  </div>

                  {/* identity + current job */}
                  <div className="min-w-0">
                    <div className="flex items-baseline gap-3">
                      <span className="font-mono text-[9px] text-[var(--ink-3)]">
                        #{String(index + 1).padStart(2, "0")}
                      </span>
                      <h3 className="font-serif text-2xl sm:text-3xl">{taker.name}</h3>
                    </div>
                    <p className="mt-1 font-serif text-sm italic text-[var(--ink-3)]">
                      {taker.tagline}
                    </p>
                    <p className="mt-3 font-mono text-[9px] uppercase tracking-[0.14em] text-[var(--ink-3)]">
                      {taker.printers.join(" / ")} · {taker.materials.join(" / ")}
                    </p>
                    <p className="mt-1 truncate font-mono text-[9px] text-[var(--ink-2)]">
                      {printing
                        ? `打印中：${printing.modelName} · ${printing.eta}`
                        : `空闲 · 约 ${taker.avgWaitHours}h 可排`}
                    </p>
                  </div>

                  {/* queue state */}
                  <div className="hidden sm:block">
                    <div className="flex items-baseline justify-between border-b border-[var(--rule)] pb-2">
                      <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-[var(--ink-3)]">
                        排队
                      </span>
                      <span className="font-serif text-lg">
                        {taker.queue.length}
                        <span className="text-sm text-[var(--ink-3)]">/5</span>
                      </span>
                    </div>
                    <div className="mt-2 h-px w-full bg-[var(--rule)]">
                      <div className="h-px bg-[var(--ink)]" style={{ width: `${queueRatio}%` }} />
                    </div>
                    <p className="mt-2 font-mono text-[9px] text-[var(--ink-3)]">
                      约 {taker.avgWaitHours}h · 评分 {taker.rating}
                    </p>
                    <p className="mt-1 font-mono text-[9px] text-[var(--ink-3)]">
                      {taker.distanceKm}km · {taker.city}
                    </p>
                  </div>

                  <div className="flex items-center justify-end gap-4">
                    <span className="hidden font-mono text-[9px] uppercase tracking-[0.14em] text-[var(--ink-3)] sm:inline">
                      {taker.status}
                    </span>
                    <ArrowUpRight
                      className="size-5 text-[var(--ink-3)] transition-colors group-hover:text-[var(--ink)]"
                      strokeWidth={1.5}
                    />
                  </div>

                  <p className="col-span-3 font-mono text-[9px] text-[var(--ink-3)] sm:hidden">
                    排队 {taker.queue.length}/5 · 约 {taker.avgWaitHours}h · 评分 {taker.rating} ·{" "}
                    {taker.status}
                  </p>
                </Link>
              );
            })}
          </div>
          <p className="mt-4 font-mono text-[9px] text-[var(--ink-3)]">以上为演示数据</p>
        </div>
      </section>

      {/* Closing — a single link and a line, no site description */}
      <footer className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-24">
        <Link
          className="group flex items-end justify-between gap-6 border-b border-[var(--ink)] pb-6"
          href="/queue"
        >
          <span className="font-serif text-4xl italic sm:text-6xl">查看公开队列</span>
          <ArrowUpRight
            className="size-8 shrink-0 transition-transform group-hover:translate-x-1 sm:size-10"
            strokeWidth={1.2}
          />
        </Link>
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 font-mono text-[9px] uppercase tracking-[0.16em] text-[var(--ink-3)]">
          <p>© 2026 unibox</p>
          <Link className="editorial-link hover:text-[var(--ink)]" href="#takers">
            回到接单列表 ↑
          </Link>
        </div>
      </footer>
    </main>
  );
};

export default HomePage;
