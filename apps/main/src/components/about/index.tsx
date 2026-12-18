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
            <p className="lc-eyebrow">About</p>
            <h2 className="lc-h2 mt-5 max-w-[16ch]">The Mind Behind The Bricks.</h2>
            <p className="lc-lead mt-6">
              我是
              Horizon，一名独立创意开发者。八年时间，我一直在做同一件事：把复杂的想法拆成一块块可以
              拼装的小积木，再把它们拼成一个能上线、能被记住的产品。
            </p>
            <p className="lc-lead mt-4">
              设计、3D
              与工程由同一个人完成，这意味着想法不会在交接中走样，也意味着你可以直接和做东西的人沟通。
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
              <p className="lc-eyebrow mt-4">Click the bricks or the tags above</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
