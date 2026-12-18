"use client";

import { useEffect, useRef } from "react";
import { Reveal } from "@/components/motion/reveal";
import { EXPERIENCE, PRINCIPLES, SKILL_PARTS } from "@/lib/data/site";
import { ScrollTrigger } from "@/lib/gsap";
import FigureScene from "./figure-scene";
import { aboutStore, useAbout } from "./store";

export default function AboutSection() {
  const figureRef = useRef<HTMLDivElement>(null);
  const activePart = useAbout((state) => state.activePart);
  const hoveredPart = useAbout((state) => state.hoveredPart);
  const active =
    SKILL_PARTS.find((part) => part.id === (hoveredPart ?? activePart)) ?? SKILL_PARTS[0];

  // 滚动触发积木逐渐拼接
  useEffect(() => {
    const node = figureRef.current;
    if (!node) return;
    const trigger = ScrollTrigger.create({
      trigger: node,
      start: "top 88%",
      end: "top 30%",
      scrub: true,
      onUpdate: (self) => aboutStore.set({ progress: self.progress }),
    });
    return () => {
      trigger.kill();
    };
  }, []);

  return (
    <section className="lc-section" id="about">
      <div className="lc-container grid gap-14 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-6">
          <Reveal>
            <p className="lc-eyebrow">关于我</p>
            <h2 className="lc-h2 mt-5 max-w-[16ch]">一个人，几台机器。</h2>
            <p className="lc-lead mt-6">
              我是
              Horizon，自己开机器接单：建模、代打印、手办、外壳、零件都做。机器是我的，但每一件都要过我这双手。
            </p>
            <p className="lc-lead mt-4">
              从看文件、报价、修模型，到打印、打磨、寄出，都由同一个人完成——你不用和客服、工厂、快递三个人重复讲同一件事。
            </p>
          </Reveal>

          <div className="mt-10 grid gap-6 sm:grid-cols-3">
            {PRINCIPLES.map((principle, index) => (
              <Reveal delay={index * 0.06} key={principle.title}>
                <p className="text-sm font-semibold">{principle.title}</p>
                <p className="mt-2 text-sm leading-relaxed text-[var(--ink-2)]">
                  {principle.detail}
                </p>
              </Reveal>
            ))}
          </div>

          <ul className="mt-10 border-t border-black/8">
            {EXPERIENCE.map((item) => (
              <li
                className="flex flex-wrap items-baseline justify-between gap-2 border-b border-black/8 py-4"
                key={item.period}
              >
                <span className="text-sm font-medium">{item.role}</span>
                <span className="lc-eyebrow">
                  {item.company} · {item.period}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-6">
          <div className="lc-card p-6" ref={figureRef}>
            <div className="h-[440px] overflow-hidden rounded-[20px] bg-[var(--paper)]">
              <FigureScene />
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
              {SKILL_PARTS.map((part) => {
                const isActive = part.id === active.id;
                return (
                  <button
                    className={`lc-tag cursor-pointer transition-colors ${
                      isActive ? "!bg-[var(--ink)] !text-white" : ""
                    }`}
                    key={part.id}
                    onClick={() => aboutStore.set({ activePart: part.id as typeof activePart })}
                    onPointerEnter={() =>
                      aboutStore.set({ hoveredPart: part.id as typeof activePart })
                    }
                    onPointerLeave={() => aboutStore.set({ hoveredPart: null })}
                    type="button"
                  >
                    {part.part}
                  </button>
                );
              })}
            </div>

            <div className="mt-5 border-t border-black/6 pt-5">
              <p className="text-sm font-semibold">{active.title}</p>
              <p className="mt-2 text-sm leading-relaxed text-[var(--ink-2)]">{active.detail}</p>
              <p className="lc-eyebrow mt-4">点击积木或上方标签查看</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
