"use client";

import { ArrowUpRight, Check } from "lucide-react";
import { useState } from "react";
import { Reveal } from "@/components/motion/reveal";
import { type Service, SERVICES } from "@/lib/data/site";
import { ModelStage } from "./model-stage";

interface ServiceCardProps {
  service: Service;
  active: boolean;
  open: boolean;
  onToggle: () => void;
  onHover: (id: string | null) => void;
}

function ServiceCard({ service, active, open, onToggle, onHover }: ServiceCardProps) {
  return (
    <article
      className="lc-card h-full p-6 transition-transform duration-500 ease-out hover:-translate-y-1.5"
      onPointerEnter={() => onHover(service.id)}
      onPointerLeave={() => onHover(null)}
    >
      <div className="relative h-[220px] overflow-hidden rounded-[20px] bg-[var(--paper)]">
        <ModelStage active={active} className="h-full w-full" kind={service.model} />
      </div>

      <div className="mt-6 flex items-start justify-between gap-4">
        <h3 className="lc-h3">{service.title}</h3>
        <span className="lc-eyebrow shrink-0 pt-1">{service.timeline}</span>
      </div>

      <p className="mt-3 text-sm leading-relaxed text-[var(--ink-2)]">{service.summary}</p>

      <button
        aria-expanded={open}
        className="mt-5 inline-flex cursor-pointer items-center gap-1.5 text-sm font-medium"
        onClick={onToggle}
        type="button"
      >
        {open ? "Hide details" : "View details"}
        <ArrowUpRight
          className={`size-4 transition-transform duration-300 ${open ? "rotate-90" : ""}`}
          strokeWidth={1.6}
        />
      </button>

      <div
        className={`grid transition-[grid-template-rows] duration-500 ease-out ${
          open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
        }`}
      >
        <div className="overflow-hidden">
          <ul className="mt-5 space-y-2.5 border-t border-black/6 pt-5">
            {service.deliverables.map((item) => (
              <li className="flex items-center gap-2.5 text-sm" key={item}>
                <Check className="size-3.5 shrink-0 text-[var(--ink-2)]" strokeWidth={2} />
                {item}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </article>
  );
}

export default function ServicesSection() {
  const [hovered, setHovered] = useState<string | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);

  return (
    <section className="lc-section" id="services">
      <div className="lc-container">
        <Reveal>
          <p className="lc-eyebrow">Services</p>
          <h2 className="lc-h2 mt-5 max-w-[14ch]">What I Can Build.</h2>
          <p className="lc-lead mt-6 max-w-[48ch]">
            五个方向，一套方法：从想法到上线，由同一个人负责设计与实现。点击卡片查看交付内容。
          </p>
        </Reveal>

        <div className="mt-16 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-6">
          {SERVICES.map((service, index) => (
            <Reveal
              className={index < 3 ? "lg:col-span-2" : "lg:col-span-3"}
              delay={index * 0.05}
              key={service.id}
            >
              <ServiceCard
                active={hovered === service.id}
                onHover={setHovered}
                onToggle={() => setOpenId(openId === service.id ? null : service.id)}
                open={openId === service.id}
                service={service}
              />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
