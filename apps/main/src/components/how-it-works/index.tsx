"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useRef } from "react";
import "./styles.css";

gsap.registerPlugin(ScrollTrigger);

const STEPS = [
  {
    no: "01",
    title: "挑一个接单者",
    desc: "看设备、材料、评分和当前队列长度，选一个此刻有空的人。不派单，选谁由你决定。",
  },
  {
    no: "02",
    title: "上传模型",
    desc: "STL / OBJ / 3MF 直接上传，设置材料、层高、填充和颜色，价格在入队前就清楚。",
  },
  {
    no: "03",
    title: "排队等打印",
    desc: "支付入队后实时查看位次与预计完成时间，打印完成寄送到手，确认收货后再结算。",
  },
];

const TRUST = ["担保支付", "履约后结算", "模型文件履约期后删除", "打印失败可重打"];

/** 「怎么玩」：三步流程 + 一行信任背书，对应导航的 /#how 锚点 */
const HowItWorks = () => {
  const section = useRef<HTMLElement>(null);

  // 滚动视差：标题上浮，三步依次浮现，序号以不同速度上移形成纵深
  useEffect(() => {
    const root = section.current;
    if (!root) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".hw-head",
        { y: 56, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          ease: "none",
          scrollTrigger: { trigger: root, start: "top 88%", end: "top 50%", scrub: true },
        },
      );
      gsap.fromTo(
        ".hw-step",
        { y: 72, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          ease: "none",
          stagger: 0.12,
          scrollTrigger: { trigger: ".hw-steps", start: "top 88%", end: "top 42%", scrub: true },
        },
      );
      gsap.to(".hw-no", {
        yPercent: -24,
        ease: "none",
        scrollTrigger: { trigger: root, start: "top bottom", end: "bottom top", scrub: true },
      });
      gsap.fromTo(
        ".hw-trust span",
        { y: 24, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          ease: "none",
          stagger: 0.08,
          scrollTrigger: { trigger: ".hw-trust", start: "top 92%", end: "top 62%", scrub: true },
        },
      );
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section className="hw-section" id="how" ref={section}>
      <div className="hw-head">
        <p className="night-meta">怎么玩 · 三步</p>
        <h2 className="hw-title">
          先选人，再上传模型，
          <br />
          然后<span className="night-gradient-text">排队</span>。
        </h2>
      </div>

      <div className="hw-steps">
        {STEPS.map((step) => (
          <article className="hw-step" key={step.no}>
            <span className="hw-no night-gradient-text">{step.no}</span>
            <h3 className="hw-step__title">{step.title}</h3>
            <p className="hw-step__desc">{step.desc}</p>
          </article>
        ))}
      </div>

      <div className="hw-trust">
        {TRUST.map((item) => (
          <span key={item}>{item}</span>
        ))}
      </div>
    </section>
  );
};

export default HowItWorks;
