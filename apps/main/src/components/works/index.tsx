"use client";

import { ArrowUpRight, X } from "lucide-react";
import { useEffect, useRef } from "react";
import { Reveal } from "@/components/motion/reveal";
import { type Work, WORKS } from "@/lib/data/site";
import { ScrollTrigger, gsap, prefersReducedMotion } from "@/lib/gsap";
import WorldScene from "./world-scene";
import { focusFromProgress, useWorks, worksStore } from "./store";

function DetailPanel({ work, onClose }: { work: Work; onClose: () => void }) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const node = ref.current;
    if (node && !prefersReducedMotion()) {
      gsap.fromTo(
        node,
        { opacity: 0, x: 48 },
        { opacity: 1, x: 0, duration: 0.7, ease: "power3.out" },
      );
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <aside
      className="pointer-events-auto absolute right-4 bottom-4 z-20 w-[min(430px,calc(100vw-2rem))] lg:right-12 lg:bottom-12"
      ref={ref}
    >
      <div className="lc-card p-7" style={{ boxShadow: "var(--shadow-float)" }}>
        <div className="flex items-start justify-between gap-4">
          <p className="lc-eyebrow">
            {work.index} · {work.client} · {work.year}
          </p>
          <button
            aria-label="Close project"
            className="lc-tag cursor-pointer"
            onClick={onClose}
            type="button"
          >
            <X className="size-4" strokeWidth={1.6} />
          </button>
        </div>

        <h3 className="lc-h3 mt-4">{work.title}</h3>
        <p className="mt-3 text-sm leading-relaxed text-[var(--ink-2)]">{work.world}</p>
        <p className="mt-4 text-sm leading-relaxed">{work.summary}</p>

        <dl className="mt-6 grid grid-cols-3 gap-3 border-t border-black/6 pt-5">
          {work.results.map((result) => (
            <div key={result}>
              <dd className="text-sm font-semibold">{result}</dd>
            </div>
          ))}
        </dl>

        <ul className="mt-6 flex flex-wrap gap-2">
          {work.stack.map((item) => (
            <li className="lc-tag" key={item}>
              {item}
            </li>
          ))}
        </ul>

        {/* biome-ignore lint/a11y/useValidAnchor: 页内导航到联系表单，同时关闭详情面板 */}
        <a className="lc-btn mt-7 w-full" href="#contact" onClick={onClose}>
          Start a project like this
          <ArrowUpRight className="size-4" strokeWidth={1.6} />
        </a>
      </div>
    </aside>
  );
}

export default function WorksSection() {
  const pinRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const activeIndex = useWorks((state) =>
    Math.round(focusFromProgress(state.progress, WORKS.length)),
  );
  const detailId = useWorks((state) => state.detail);
  const hoveredId = useWorks((state) => state.hovered);

  const active = WORKS[activeIndex] ?? WORKS[0];
  const detail = WORKS.find((work) => work.id === detailId) ?? null;
  const hovered = WORKS.find((work) => work.id === hoveredId) ?? null;

  // 滚动驱动镜头在作品世界之间移动
  useEffect(() => {
    const node = pinRef.current;
    if (!node) return;
    const trigger = ScrollTrigger.create({
      trigger: node,
      start: "top top",
      end: "bottom bottom",
      scrub: true,
      onUpdate: (self) => worksStore.set({ progress: self.progress }),
    });
    return () => {
      trigger.kill();
    };
  }, []);

  // 作品切换时文字平滑转场
  // biome-ignore lint/correctness/useExhaustiveDependencies: 故意在作品切换时重新播放入场动画
  useEffect(() => {
    const node = overlayRef.current;
    if (!node || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        "[data-work-text]",
        { opacity: 0, y: 24 },
        { opacity: 1, y: 0, duration: 0.75, ease: "power3.out", stagger: 0.06 },
      );
    }, node);
    return () => ctx.revert();
  }, [activeIndex]);

  return (
    <section id="work">
      <div className="lc-container pt-[clamp(88px,11vw,176px)] pb-10">
        <Reveal>
          <p className="lc-eyebrow">Selected Works</p>
          <h2 className="lc-h2 mt-5 max-w-[16ch]">Explore My Creations.</h2>
          <p className="lc-lead mt-6 max-w-[46ch]">
            每个作品都是一个独立的积木世界。向下滚动，镜头会在世界之间移动；点击作品可以走近看。
          </p>
        </Reveal>
      </div>

      <div className="relative h-[380vh]" ref={pinRef}>
        <div className="sticky top-0 h-svh w-full overflow-hidden">
          <WorldScene activeKind={active.kind} />

          <div
            className="lc-container pointer-events-none relative z-10 flex h-full flex-col justify-between pt-28 pb-10"
            ref={overlayRef}
          >
            <p className="lc-eyebrow" data-work-text>
              {active.index} / {String(WORKS.length).padStart(2, "0")} — {active.client}
            </p>

            <div
              className={`flex flex-col gap-6 transition-opacity duration-500 md:flex-row md:items-end md:justify-between ${
                detail ? "opacity-0" : "opacity-100"
              }`}
            >
              <div className="max-w-md">
                <h3 className="lc-h2" data-work-text>
                  {active.title}
                </h3>
                <p className="lc-lead mt-4" data-work-text>
                  {active.summary}
                </p>
                <ul className="mt-5 flex flex-wrap gap-2" data-work-text>
                  {active.stack.map((item) => (
                    <li className="lc-tag" key={item}>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex items-center gap-3">
                {hovered ? (
                  <span className="lc-tag">Click to open · {hovered.title}</span>
                ) : (
                  <span className="lc-eyebrow">Scroll to travel · Click a world to explore</span>
                )}
              </div>
            </div>
          </div>

          {detail && <DetailPanel onClose={() => worksStore.set({ detail: null })} work={detail} />}
        </div>
      </div>
    </section>
  );
}
