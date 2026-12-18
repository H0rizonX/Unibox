"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Magnetic } from "@/components/motion/magnetic";
import { AVAILABILITY, CREATOR } from "@/lib/data/site";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { runtimeStore } from "@/lib/runtime";
import HeroScene from "./hero-scene";
import { heroStore, requestReplay, requestSkip, useHero } from "./store";
import XianyuModal from "./xianyu-modal";

const QUEUE_SLOTS = Array.from({ length: AVAILABILITY.queueLimit }, (_, index) => ({
  id: `slot-${index}`,
  position: index,
}));

/* 首屏文案：只服务「我在接单」这一屏，不改动其他区块共用的 AVAILABILITY 数据 */
const HERO_COPY = {
  eyebrow: "接单中 · 3D 打印",
  title: ["接定制，", "也接代打印。"],
  status: "接单中，定制和代打印都接",
  online: "开机",
  offline: "停机",
  queueLabel: "当前队列",
  responseLabel: "多久回话",
  response: "4 小时内",
  nextSlot: "下一个空档 · 两周后",
  cta: "联系我",
  secondary: "看看之前打的",
} as const;

function StatusPanel({ onContact }: { onContact: () => void }) {
  const filled = AVAILABILITY.queue;
  return (
    <div className="lc-card border border-white/70 bg-white/78 p-6 backdrop-blur-md">
      <div className="flex items-center justify-between">
        <p className="lc-eyebrow">接单状态</p>
        {AVAILABILITY.source === "demo" && <span className="lc-demo">DEMO</span>}
      </div>

      <div className="mt-5 flex items-center gap-3">
        <span className="lc-dot" />
        <p className="text-sm font-medium">{HERO_COPY.status}</p>
      </div>

      <dl className="mt-6 space-y-4 border-t border-black/6 pt-5">
        <div className="flex items-baseline justify-between">
          <dt className="lc-eyebrow">机器</dt>
          <dd className="text-sm font-medium">
            {AVAILABILITY.online ? HERO_COPY.online : HERO_COPY.offline}
          </dd>
        </div>

        <div>
          <div className="flex items-baseline justify-between">
            <dt className="lc-eyebrow">{HERO_COPY.queueLabel}</dt>
            <dd className="text-sm font-medium">
              {filled} <span className="text-[var(--ink-2)]">/ {AVAILABILITY.queueLimit}</span>
            </dd>
          </div>
          <div aria-hidden="true" className="mt-3 flex gap-1.5">
            {QUEUE_SLOTS.map((slot) => (
              <span
                className={`h-2.5 flex-1 rounded-[3px] ${
                  slot.position < filled
                    ? slot.position === filled - 1
                      ? "bg-[var(--color-lego-red)]"
                      : "bg-[var(--ink)]"
                    : "bg-black/8"
                }`}
                key={slot.id}
              />
            ))}
          </div>
        </div>

        <div className="flex items-baseline justify-between">
          <dt className="lc-eyebrow">{HERO_COPY.responseLabel}</dt>
          <dd className="text-sm font-medium">{HERO_COPY.response}</dd>
        </div>
      </dl>

      <Magnetic className="mt-6">
        <button className="lc-btn w-full" onClick={onContact} type="button">
          {HERO_COPY.cta}
        </button>
      </Magnetic>
      <p className="mt-3 text-center text-xs text-[var(--ink-2)]">{HERO_COPY.nextSlot}</p>
    </div>
  );
}

export default function HeroSection() {
  const status = useHero((state) => state.status);
  const progress = useHero((state) => state.progress);
  const contentRef = useRef<HTMLDivElement>(null);
  const [forceReveal, setForceReveal] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);
  const revealed = status === "done" || forceReveal;
  const openContact = useCallback(() => setContactOpen(true), []);
  const closeContact = useCallback(() => setContactOpen(false), []);

  // 拼装只是开场演出：超过 4 秒仍未完成（慢设备）也直接揭示标题，不阻塞浏览
  useEffect(() => {
    if (status === "done") return;
    const timer = window.setTimeout(() => setForceReveal(true), 4200);
    return () => window.clearTimeout(timer);
  }, [status]);

  // WebGL 不可用、或 3D 场景迟迟未开始时，直接展示标题，绝不阻塞浏览
  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (heroStore.get().status === "idle") heroStore.set({ status: "done", progress: 1 });
    }, 6000);
    const unsubscribe = runtimeStore.subscribe(() => {
      if (runtimeStore.get().webgl === false && heroStore.get().status !== "done") {
        heroStore.set({ status: "done", progress: 1 });
      }
    });
    return () => {
      window.clearTimeout(timer);
      unsubscribe();
    };
  }, []);

  // 拼装完成后揭示标题与 CTA
  useEffect(() => {
    if (!revealed) return;
    const node = contentRef.current;
    if (!node) return;
    const targets = node.querySelectorAll("[data-hero-reveal]");
    if (prefersReducedMotion()) {
      gsap.set(targets, { opacity: 1, y: 0 });
      return;
    }
    const ctx = gsap.context(() => {
      gsap.fromTo(
        "[data-hero-reveal]",
        { opacity: 0, y: 40 },
        { opacity: 1, y: 0, duration: 1.1, ease: "power3.out", stagger: 0.1 },
      );
    }, node);
    return () => ctx.revert();
  }, [revealed]);

  return (
    <section className="relative flex min-h-svh w-full flex-col overflow-hidden lg:block" id="top">
      <div className="lc-container pointer-events-none relative z-10 flex min-h-svh flex-col justify-between gap-8 pt-28 pb-24 lg:grid lg:grid-cols-12 lg:items-center lg:gap-6 lg:pt-24 lg:pb-20">
        <div className="pointer-events-auto order-1 lg:col-span-4" ref={contentRef}>
          <p className="lc-eyebrow">{HERO_COPY.eyebrow}</p>
          <h1
            className={`lc-display lc-display--zh mt-6 transition-opacity ${revealed ? "" : "opacity-0"}`}
            data-hero-reveal
          >
            {HERO_COPY.title[0]}
            <br />
            {HERO_COPY.title[1]}
          </h1>
          <p
            className={`mt-6 max-w-[15em] text-lg leading-relaxed text-[var(--ink-2)] transition-opacity ${
              revealed ? "" : "opacity-0"
            }`}
            data-hero-reveal
          >
            {CREATOR.tagline}
          </p>

          <ul
            className={`mt-8 flex flex-wrap gap-2.5 transition-opacity ${
              revealed ? "" : "opacity-0"
            }`}
            data-hero-reveal
          >
            {CREATOR.skills.map((skill) => (
              <li className="lc-tag" key={skill}>
                {skill}
              </li>
            ))}
          </ul>

          <div
            className={`mt-10 flex flex-wrap items-center gap-3 transition-opacity ${
              revealed ? "" : "opacity-0"
            }`}
            data-hero-reveal
          >
            <Magnetic>
              <button
                className="lc-btn !px-6 !py-3.5 sm:!px-8 sm:!py-4"
                onClick={openContact}
                type="button"
              >
                {HERO_COPY.cta}
              </button>
            </Magnetic>
            <Magnetic>
              <a className="lc-btn lc-btn--ghost !px-6 !py-3.5 sm:!px-8 sm:!py-4" href="#work">
                {HERO_COPY.secondary}
              </a>
            </Magnetic>
          </div>
        </div>

        {/* 3D 世界：移动端在文字与状态面板之间独占一条，桌面端铺满首屏 */}
        <div className="pointer-events-auto order-2 h-[300px] w-full sm:h-[360px] lg:absolute lg:inset-0 lg:order-none lg:h-auto">
          <HeroScene />
        </div>

        <aside className="pointer-events-auto order-3 w-full max-w-[320px] lg:col-span-3 lg:col-start-10 lg:max-w-none lg:justify-self-end">
          <StatusPanel onContact={openContact} />
        </aside>
      </div>

      {/* 拼装进度与控制：可跳过、可重播，不阻塞页面 */}
      <div className="pointer-events-none absolute inset-x-0 bottom-6 z-10">
        <div className="lc-container flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="lc-eyebrow">
              {status === "assembling"
                ? `Assembling ${Math.round(progress * 100)}%`
                : status === "done"
                  ? "Assembled"
                  : "Loading bricks"}
            </span>
            <span className="h-[2px] w-24 overflow-hidden rounded-full bg-black/10">
              <span
                className="block h-full bg-[var(--ink)]"
                style={{ width: `${Math.round(progress * 100)}%` }}
              />
            </span>
          </div>

          <div className="pointer-events-auto flex items-center gap-2">
            {status === "assembling" ? (
              <button
                className="lc-tag cursor-pointer transition-colors hover:bg-black/5"
                onClick={requestSkip}
                type="button"
              >
                Skip
              </button>
            ) : (
              <button
                className="lc-tag cursor-pointer transition-colors hover:bg-black/5"
                onClick={requestReplay}
                type="button"
              >
                Replay assembly
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 闲鱼店铺弹窗：点「联系我」弹出 */}
      <XianyuModal onClose={closeContact} open={contactOpen} />
    </section>
  );
}
